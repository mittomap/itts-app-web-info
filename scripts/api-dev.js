/* Chạy thử API và web trên máy:  URL_DATABASE=postgres://... node scripts/api-dev.js [cổng]
   Mở http://localhost:8787/quan-tri/ (web tĩnh và /api cùng một cổng, giống thetutors.edu.vn). */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { migrate } = require('../server/migrate');
const { handler } = require('../server/app');
const port = +process.argv[2] || 8787;
const root = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.xml': 'text/xml', '.txt': 'text/plain' };
migrate().then(() => http.createServer((req, res) => {
  if (req.url.startsWith('/api/')) return handler(req, res);
  req.url = req.url.replace(/^(\/[a-z0-9-]+\/)(tv-?[a-z0-9]+|tn-[a-z0-9-]+|truong-nhom)(?=$|\?)/i, '$1'); /* giống rewrite của trang tài trợ thành viên trong vercel.json */
  let f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(root)) { res.statusCode = 403; return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  const up = /^\/assets\/img\/up\/([^/?]+)/.exec(req.url); /* ảnh tải lên chưa chép vào repo: máy chủ trả từ database (giống rewrite trong vercel.json) */
  if (up && !fs.existsSync(f)) { req.url = '/api/index?__p=__anh&f=' + encodeURIComponent(up[1]); return handler(req, res); }
  if (!fs.existsSync(f)) { res.statusCode = 404; return res.end('404'); }
  res.setHeader('Content-Type', TYPES[path.extname(f)] || 'application/octet-stream');
  fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log('Web + API: http://localhost:' + port + '/quan-tri/')))
  .catch((e) => { console.error(e.message); process.exit(1); });
