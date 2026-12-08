// Prosty serwer statyczny public/ (podgląd lokalny). Użycie: node scripts/serve.mjs [port]
import { createServer } from 'node:http';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { OUT } from './lib/util.mjs';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
  '.pdf': 'application/pdf', '.xml': 'application/xml', '.txt': 'text/plain',
};

export function serve(port = 8080, { inject = '' } = {}) {
  const server = createServer(async (req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = path.join(OUT, url);
    if (!file.startsWith(OUT)) return res.writeHead(403).end();
    try {
      if ((await fs.stat(file)).isDirectory()) {
        if (!url.endsWith('/')) return res.writeHead(301, { Location: url + '/' }).end();
        file = path.join(file, 'index.html');
      }
      let body = await fs.readFile(file);
      if (inject && file.endsWith('.html') && !url.startsWith('/_frag/')) body = body.toString().replace('</body>', inject + '</body>');
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' }).end(body);
    } catch {
      const nf = await fs.readFile(path.join(OUT, '404.html')).catch(() => 'Not found');
      res.writeHead(404, { 'Content-Type': TYPES['.html'] }).end(nf);
    }
  });
  server.listen(port, () => console.log(`Podgląd: http://localhost:${port}`));
  return server;
}

if (import.meta.url === `file://${process.argv[1]}`) serve(Number(process.argv[2] ?? 8080));
