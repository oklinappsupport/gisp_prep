// Writes cloudflare/import-profiles.sql from data/profiles/*.json so existing home-server
// progress can be copied into the Cloudflare database. INSERT OR IGNORE: a profile that
// already exists online is never overwritten.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateState} from '../dist/core.js';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dir = path.join(root, 'data', 'profiles');
const out = path.join(root, 'cloudflare', 'import-profiles.sql');
const q = s => s === null || s === undefined ? 'NULL' : `'${String(s).replace(/'/g, "''")}'`;
const lines = [], names = [];
for (const file of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
  const m = /^([0-9a-f]{64})\.json$/.exec(file);
  if (!m) continue;
  try {
    const record = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    const state = JSON.stringify(validateState(record.state));
    lines.push(`INSERT OR IGNORE INTO profiles (key, name, revision, state, updated) VALUES (${q(m[1])}, ${q(record.name)}, ${Number(record.revision) || 0}, ${q(state)}, ${q(record.updated)});`);
    names.push(record.name);
  } catch (error) {
    console.log(`Skipped ${file}: ${error.message}`);
  }
}
fs.writeFileSync(out, lines.join('\n') + '\n');
console.log(`Prepared ${names.length} profile(s) for upload: ${names.join(', ') || 'none'}`);
