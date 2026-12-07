// Serves the extracted v21 reference (read-only) on 127.0.0.1 for visual comparison and Playwright.
import { createReadStream, existsSync, readdirSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Finds the extracted v21 site (…/NASP-simulator/dist) inside the local, untracked .nasp-import folder. */
function findReference() {
  const search = folder => {
    if (!existsSync(folder) || !statSync(folder).isDirectory()) return null;
    const candidate = join(folder, 'NASP-simulator', 'dist');
    if (existsSync(candidate)) return candidate;
    for (const entry of readdirSync(folder)) {
      const found = search(join(folder, entry));
      if (found) return found;
    }
    return null;
  };
  const found = search(fileURLToPath(new URL('../.nasp-import', import.meta.url)));
  if (!found) throw new Error('No v21 reference found in .nasp-import; pass a folder as the first argument.');
  return found;
}

const root = resolve(process.argv[2] ?? findReference());
const port = Number(process.argv[3] ?? 8091);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.mjs': 'text/javascript',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json'
};

createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url ?? '/', 'http://x').pathname)).replace(/^([/\\])+/, '');
  const requested = join(root, path || 'index.html');
  // Like GitHub Pages and most static hosts, a directory URL serves its index.html.
  const file = existsSync(requested) && statSync(requested).isDirectory() ? join(requested, 'index.html') : requested;
  if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
  createReadStream(file).pipe(response);
}).listen(port, '127.0.0.1', () => console.log(`v21 reference on http://127.0.0.1:${port}`));
