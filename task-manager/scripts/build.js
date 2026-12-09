// Static app: "build" = validate that every file referenced by index.html exists.
import { readFileSync, existsSync } from 'node:fs';
const html = readFileSync('src/index.html', 'utf8');
const refs = [...html.matchAll(/(?:href|src)="([^"#]+)"/g)].map((m) => m[1]).filter((r) => !r.startsWith('http'));
const missing = refs.filter((r) => !existsSync(`src/${r}`));
if (missing.length) { console.error('Missing files:', missing); process.exit(1); }
console.log('Build OK. Assets:', refs.join(', '));
