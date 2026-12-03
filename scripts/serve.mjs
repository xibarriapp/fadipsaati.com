// Zero-dependency local server for the manual check: `pnpm preview` → http://localhost:4321
// Serves ./dist under SITE_BASE, like GitHub Pages does (folders → index.html, 404.html).
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = join(fileURLToPath(new URL('..', import.meta.url)), 'dist');
const BASE = (process.env.SITE_BASE || '').replace(/\/+$/, '');
const PORT = Number(process.env.PORT || 4321);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.woff': 'font/woff', '.xml': 'application/xml', '.txt': 'text/plain' };

createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (BASE && !path.startsWith(BASE)) path = '/404.html';
  else path = path.slice(BASE.length) || '/';
  let file = normalize(join(DIST, path));
  if (!file.startsWith(DIST)) file = join(DIST, '404.html');
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith('/')) {
      res.writeHead(301, { Location: `${BASE}${path}/` });
      return res.end();
    }
    file = join(file, 'index.html');
  }
  const found = existsSync(file);
  if (!found) file = join(DIST, '404.html');
  res.writeHead(found ? 200 : 404, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
}).listen(PORT, () => console.log(`Serving dist/ at http://localhost:${PORT}${BASE}/`));
