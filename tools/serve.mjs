// A small, steady web server for playing and testing the game on this computer: node tools/serve.mjs [port]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = process.cwd(), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };
http.createServer((q, a) => {
  let f = path.normalize(path.join(root, decodeURIComponent(q.url.split('?')[0]))); if (!f.startsWith(root)) { a.writeHead(403); return a.end(); }
  try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch { }
  fs.readFile(f, (e, d) => { if (e) { a.writeHead(404); return a.end('not found'); } a.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); a.end(d); });
}).listen(+process.argv[2] || 8769, '127.0.0.1', () => console.log('ready'));
