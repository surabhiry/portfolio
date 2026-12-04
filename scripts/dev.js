// Local dev server with live reload. Edit anything, the browser refreshes itself.
const http = require('http'), fs = require('fs'), path = require('path');
const { root, scan, readJSON } = require('./lib');
const PORT = process.env.PORT || 3000;
const MIME = { '.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.avif':'image/avif','.gif':'image/gif' };
const clients = new Set();

function signature(target) {
  let s = '';
  (function walk(p) {
    let st; try { st = fs.statSync(p); } catch { return; }
    if (st.isDirectory()) { for (const n of fs.readdirSync(p)) walk(path.join(p, n)); }
    else s += p + st.mtimeMs + st.size;
  })(target);
  return s;
}
const snapshot = () => ['src', 'photos', 'site.config.json'].map(n => signature(path.join(root, n))).join('|');
let last = snapshot();
setInterval(() => { const now = snapshot(); if (now !== last) { last = now; clients.forEach(r => r.write('data: reload\n\n')); } }, 400);

function send(res, code, body, type) { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(body); }
function serveFile(res, file) {
  fs.readFile(file, (err, buf) => {
    if (err) return send(res, 404, 'Not found', 'text/plain');
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    if (type.startsWith('text/html')) buf = Buffer.from(buf.toString().replace('</body>', "<script>new EventSource('/__reload').onmessage=()=>location.reload()</script></body>"));
    send(res, 200, buf, type);
  });
}
http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/__reload') { res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' }); res.write('\n'); clients.add(res); req.on('close', () => clients.delete(res)); return; }
  if (p === '/photos.json') return send(res, 200, JSON.stringify(scan()), MIME['.json']);
  if (p === '/site.json') return send(res, 200, JSON.stringify(readJSON('site.config.json', {})), MIME['.json']);
  const base = p.startsWith('/photos/') ? root : path.join(root, 'src');
  const file = path.normalize(path.join(base, p === '/' ? 'index.html' : p));
  if (!file.startsWith(base)) return send(res, 403, 'Forbidden', 'text/plain');
  serveFile(res, file);
}).listen(PORT, () => console.log(`\n  Portfolio running -> http://localhost:${PORT}\n  Edit files or drop photos in /photos. The page refreshes automatically.\n`));
