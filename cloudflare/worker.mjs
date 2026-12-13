// Cloudflare Worker version of server-app.mjs. Static files in dist/ are served by
// Workers Static Assets; this Worker handles /api/* with the same routes, rules and
// responses, storing profiles and login sessions in a D1 database instead of
// data/profiles/*.json and server memory. The browser code (dist/profile-sync.js)
// is unchanged.
import {freshState, validateState} from '../dist/core.js';

const SESSION_DAYS = 30;
const MAX_BODY = 1_900_000; // D1 rows are capped at 2,000,000 bytes
const KEEP_HISTORY = 10;    // previous copies kept per profile

const fail = (status, message) => Object.assign(Error(message), {status});
const json = (status, data, extra = {}) => new Response(JSON.stringify(data), {
  status,
  headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra},
});

export async function normalizeName(value) {
  if (typeof value !== 'string') throw fail(400, 'Enter a login name.');
  const name = value.normalize('NFKC').trim().replace(/\s+/g, ' ');
  if (name.length < 1 || name.length > 48 || !/^[\p{L}\p{N} ._-]+$/u.test(name)) throw fail(400, 'Use 1–48 letters, numbers, spaces, dots, underscores or hyphens.');
  // Same key as the home server: sha256 of the lower-cased name, so migrated profiles match.
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(name.toLocaleLowerCase('en-US')));
  return {name, key: [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('')};
}

async function body(request) {
  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_BODY) throw fail(413, 'Progress is too large to save online. Download a backup from the app.');
  try { return JSON.parse(text); } catch { throw fail(400, 'Invalid JSON.'); }
}

async function readProfile(db, profile) {
  const row = await db.prepare('SELECT name, revision, state, updated FROM profiles WHERE key = ?').bind(profile.key).first();
  if (!row) return {name: profile.name, revision: 0, state: freshState(), updated: null};
  try { return {name: row.name, revision: row.revision, state: validateState(JSON.parse(row.state)), updated: row.updated}; }
  catch { throw fail(500, 'Saved profile cannot be read. Its copy has been preserved; contact the site owner.'); }
}

async function api(request, env, url) {
  const db = env.DB;
  if (request.headers.get('origin')) {
    let same = false; try { same = new URL(request.headers.get('origin')).host === url.host; } catch {}
    if (!same) return json(403, {error: 'Use this server’s own website to access profiles.'});
  }
  if (request.headers.get('sec-fetch-site') === 'cross-site') return json(403, {error: 'Cross-site request rejected.'});
  if (request.method === 'GET' && url.pathname === '/api/health') return json(200, {app: 'gisprep-lab', version: '2.0.0', host: 'cloudflare'});

  if (request.method === 'POST' && url.pathname === '/api/login') {
    const profile = await normalizeName((await body(request)).name);
    const record = await readProfile(db, profile);
    const token = [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join('');
    const now = Date.now();
    await db.batch([
      db.prepare('INSERT INTO sessions (token, key, name, expires) VALUES (?, ?, ?, ?)').bind(token, profile.key, profile.name, now + SESSION_DAYS * 86400000),
      db.prepare('DELETE FROM sessions WHERE expires < ?').bind(now),
    ]);
    return json(200, record, {'Set-Cookie': `gisprep_session=${token}; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age=${SESSION_DAYS * 86400}`});
  }

  const token = String(request.headers.get('cookie') || '').split(';').map(x => x.trim()).find(x => x.startsWith('gisprep_session='))?.slice(16);
  const profile = token ? await db.prepare('SELECT key, name, expires FROM sessions WHERE token = ?').bind(token).first() : null;
  if (!profile || profile.expires < Date.now()) return json(401, {error: 'Open your login name to access server progress.'});
  const claimed = request.headers.get('x-gisprep-profile');
  if (url.pathname === '/api/state' && claimed && (await normalizeName(decodeURIComponent(claimed))).key !== profile.key)
    return json(409, {error: 'The browser profile changed in another tab. Reopen your login name before saving.'});

  if (request.method === 'POST' && url.pathname === '/api/logout') {
    await db.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
    return json(200, {ok: true}, {'Set-Cookie': 'gisprep_session=; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age=0'});
  }
  if (request.method === 'GET' && url.pathname === '/api/state') return json(200, await readProfile(db, profile));

  if (request.method === 'PUT' && url.pathname === '/api/state') {
    const input = await body(request);
    let clean; try { clean = validateState(input.state); } catch (error) { return json(400, {error: error.message}); }
    if (!Number.isSafeInteger(input.revision) || input.revision < 0) return json(400, {error: 'Invalid revision.'});
    const old = await db.prepare('SELECT name, revision, state, updated FROM profiles WHERE key = ?').bind(profile.key).first();
    const current = old ? old.revision : 0;
    if (input.revision !== current) return json(409, {error: 'Another device saved newer progress. Download your local backup, then load the latest server copy.', revision: current});
    const record = {name: old ? old.name : profile.name, revision: current + 1, updated: new Date().toISOString()};
    const state = JSON.stringify(clean);
    // Conditional write: only succeeds if no other device saved in between (same guarantee
    // as the home server's per-profile lock).
    const write = old
      ? db.prepare('UPDATE profiles SET revision = ?, state = ?, updated = ? WHERE key = ? AND revision = ?').bind(record.revision, state, record.updated, profile.key, current)
      : db.prepare('INSERT INTO profiles (key, name, revision, state, updated) VALUES (?, ?, ?, ?, ?) ON CONFLICT(key) DO NOTHING').bind(profile.key, record.name, record.revision, state, record.updated);
    const [result] = await db.batch([write]);
    if (!result.meta.changes) {
      const now = await db.prepare('SELECT revision FROM profiles WHERE key = ?').bind(profile.key).first();
      return json(409, {error: 'Another device saved newer progress. Download your local backup, then load the latest server copy.', revision: now ? now.revision : 0});
    }
    if (old) await db.batch([
      db.prepare('INSERT INTO history (key, revision, state, updated) VALUES (?, ?, ?, ?)').bind(profile.key, old.revision, old.state, old.updated),
      db.prepare('DELETE FROM history WHERE key = ? AND revision <= ?').bind(profile.key, old.revision - KEEP_HISTORY),
    ]);
    return json(200, record);
  }
  return json(404, {error: 'Unknown API route.'});
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/') return env.ASSETS.fetch(new Request(new URL('/index.html', url), request));
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    try { return await api(request, env, url); }
    catch (error) { return json(error.status || 500, {error: error.status ? error.message : 'Could not save progress. Your browser copy is retained; try again.'}); }
  },
};
