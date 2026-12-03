// Post-build checks, zero dependencies: `node scripts/check.mjs` (run after the build).
// Fails on: broken internal links or images, pages without <title> or lang,
// leftover template text ("undefined", "[object Object]", "{{"), or duplicate ids.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = join(fileURLToPath(new URL('..', import.meta.url)), 'dist');
const BASE = (process.env.SITE_BASE || '').replace(/\/+$/, '');
const problems = [];
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.html')) files.push(p);
  }
})(DIST);

/** Resolves a site path the way GitHub Pages does (dir → index.html). */
function exists(path) {
  if (BASE && !path.startsWith(`${BASE}/`)) return false;
  const clean = decodeURI(path.slice(BASE.length).split('#')[0].split('?')[0]);
  if (clean === '' || clean === '/') return existsSync(join(DIST, 'index.html'));
  const p = join(DIST, clean);
  if (clean.endsWith('/')) return existsSync(join(p, 'index.html'));
  return existsSync(p) || existsSync(`${p}.html`) || existsSync(join(p, 'index.html'));
}

let links = 0;
for (const file of files) {
  const rel = '/' + relative(DIST, file);
  const html = readFileSync(file, 'utf8');
  if (!/<html lang="[a-z-]+/i.test(html)) problems.push(`${rel}: missing <html lang>`);
  if (!/<title>[^<]+<\/title>/.test(html)) problems.push(`${rel}: missing <title>`);
  const refresh = html.match(/http-equiv="refresh" content="0; url=([^"]+)"/);
  if (refresh) {
    links++;
    if (!exists(refresh[1])) problems.push(`${rel}: redirect to missing "${refresh[1]}"`);
    continue;
  }
  for (const bad of ['undefined', '[object Object]', '{{', 'NaN']) {
    const text = html.replace(/<script[\s\S]*?<\/script>/g, '');
    if (text.includes(bad)) problems.push(`${rel}: contains "${bad}"`);
  }
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) problems.push(`${rel}: duplicate id(s) ${[...new Set(dup)].join(', ')}`);
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const target = m[1];
    if (/^(https?:|mailto:|tel:|data:|#)/.test(target)) continue;
    links++;
    if (!target.startsWith('/')) problems.push(`${rel}: relative URL "${target}"`);
    else if (!exists(target)) problems.push(`${rel}: broken link/image "${target}"`);
  }
}

if (problems.length) {
  console.error(`✗ ${problems.length} problem(s):\n` + problems.slice(0, 50).join('\n'));
  process.exit(1);
}
console.log(`✓ ${files.length} pages, ${links} internal links and images checked, no problems.`);
