// One-step Cloudflare deployment for GISPrep Lab (run "Deploy to Cloudflare.cmd").
// 1. log in to Cloudflare (browser opens the first time)
// 2. create the free D1 database once and record its id in wrangler.jsonc
// 3. create tables, copy home-server profiles that are not online yet
// 4. publish the site and print its address
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
process.chdir(root);
const WRANGLER = 'wrangler@4.166.0';
const env = {...process.env, WRANGLER_SEND_METRICS: 'false'};
const run = (args, {capture = false} = {}) => {
  const r = spawnSync('npx', ['--yes', WRANGLER, ...args], {stdio: capture ? ['inherit', 'pipe', 'inherit'] : 'inherit', shell: process.platform === 'win32', env, encoding: 'utf8'});
  return {ok: r.status === 0, out: r.stdout || ''};
};
const stop = message => { console.error('\n' + message); process.exit(1); };
const step = text => console.log(`\n=== ${text}`);

step('1/4 Cloudflare login');
if (!run(['whoami', '--json'], {capture: true}).ok) {
  console.log('A browser window will open. Log in to Cloudflare and click "Allow", then come back here.');
  if (!run(['login']).ok) stop('Login did not finish. Run this file again.');
} else console.log('Already logged in.');

step('2/4 Database');
const configPath = path.join(root, 'wrangler.jsonc');
let config = fs.readFileSync(configPath, 'utf8');
const idMatch = /"database_id":\s*"([^"]*)"/.exec(config);
const findId = () => {
  const list = run(['d1', 'list', '--json'], {capture: true});
  try { return (JSON.parse(list.out.slice(list.out.search(/^\s*\[/m))) || []).find(d => d.name === 'gisprep')?.uuid; } catch { return undefined; }
};
let id = idMatch && /^[0-9a-f-]{36}$/.test(idMatch[1]) && !/^0{8}-/.test(idMatch[1]) ? idMatch[1] : findId();
if (!id) {
  if (!run(['d1', 'create', 'gisprep', '--location', 'wnam']).ok) stop('Could not create the database. Check the message above.');
  id = findId();
}
if (!id) stop('Could not find the database id. Run this file again.');
config = config.replace(/"database_id":\s*"[^"]*"/, `"database_id": "${id}"`);
fs.writeFileSync(configPath, config);
console.log('Database ready:', id);

step('3/4 Tables and existing progress');
const schema = fs.readFileSync(path.join(root, 'cloudflare', 'schema.sql'), 'utf8').replace(/\s+/g, ' ').trim();
if (!run(['d1', 'execute', 'gisprep', '--remote', '--yes', '--command', process.platform === 'win32' ? `"${schema}"` : schema]).ok) stop('Could not create tables. Run this file again.');
spawnSync(process.execPath, [path.join(root, 'cloudflare', 'export-profiles.mjs')], {stdio: 'inherit'});
const sql = path.join(root, 'cloudflare', 'import-profiles.sql');
if (fs.statSync(sql).size > 1) {
  console.log('Copying profiles that are not online yet (profiles already online are left unchanged).');
  if (!run(['d1', 'execute', 'gisprep', '--remote', '--yes', '--file', 'cloudflare/import-profiles.sql']).ok) stop('Could not copy profiles. Run this file again; it never overwrites online progress.');
}

step('4/4 Publish');
console.log('If asked to register a workers.dev subdomain, answer yes and type a short name (for example your family name).');
const deploy = run(['deploy']);
if (!deploy.ok) stop('Publishing failed. Check the message above.');
console.log('\n========================================');
console.log('GISPrep is online. Its address is the https://gisprep.<your-subdomain>.workers.dev line printed above.');
console.log('Open it on the phone and the PC, then open the same name in Login / sync.');
console.log('========================================');
