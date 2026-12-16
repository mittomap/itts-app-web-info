#!/usr/bin/env node
/* =========================================================
   Dựng website tĩnh từ:
   - src/noi-dung.json  nội dung web (sửa trong Quản trị web rồi xuất bản)
   - src/app-data.json  dữ liệu lấy từ app (scripts/sync-from-app.js), KHÔNG sửa tay
   Cách dựng HTML nằm ở scripts/render.js (dùng chung với khung xem trước của trang quản trị).
   Ra: index.html, vstep/, aptis/, chinh-sach-bao-mat/, 404.html, sitemap.xml, robots.txt, quan-tri/
   ========================================================= */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const render = require('./render.js');
const C = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/noi-dung.json'), 'utf8'));
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/app-data.json'), 'utf8'));

const V = Date.now().toString(36); /* số phiên bản cho css/js để không dính bộ nhớ đệm */
const today = new Date().toISOString().slice(0, 10);
const vdir = path.join(ROOT, 'assets/video');
const clips = fs.existsSync(vdir) ? fs.readdirSync(vdir).filter((f) => f.endsWith('.mp4')).map((f) => f.replace(/\.mp4$/, '')) : [];

const { pages, site, domain } = render(C, D, { V, today, clips });
const out = (rel, data) => { const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); console.log('  ' + rel); };
console.log('Dựng trang:');
Object.entries(pages).forEach(([rel, html]) => out(rel, html));
out('.nojekyll', '');
/* CNAME cho tên miền riêng (GitHub Pages) */
if (domain) out('CNAME', domain + '\n'); else if (fs.existsSync(path.join(ROOT, 'CNAME'))) fs.unlinkSync(path.join(ROOT, 'CNAME'));

/* ---------- Gói trang quản trị (thư mục quan-tri/) ----------
   Trang nạp sẵn nội dung đang chạy + dữ liệu app + bộ dựng trang, sửa và xem trước ngay trên trình duyệt.
   Trên web thật thư mục này KHÔNG đăng công khai: máy chủ (server/app.js) trả các file này ở đường dẫn bí mật đặt trong Quản trị web,
   nên mọi file của trang quản trị nằm chung một thư mục (đường dẫn tương đối) và không nằm trong assets/ công khai. Xem docs/bao-mat.md. */
/* Danh sách ảnh chụp app có bản nhỏ (srcset), cho khung xem trước của Quản trị web (trình duyệt không đọc được thư mục) */
const small = []; ['may-tinh', 'dien-thoai'].forEach((k) => { const d = path.join(__dirname, '..', 'assets/img/app', k); if (fs.existsSync(d)) fs.readdirSync(d).filter((f) => /-\d+\.webp$/.test(f)).forEach((f) => small.push(k + '/' + f)); });
out('quan-tri/du-lieu.js', `window.ITTS_WEB=${JSON.stringify({ C, D, clips, V, today, small }).replace(/</g, '\\u003c')};\n`);
out('quan-tri/render.js', fs.readFileSync(path.join(__dirname, 'render.js'), 'utf8'));
out('quan-tri/index.html', `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Quản trị website · App ITTs</title>
<link rel="icon" type="image/png" href="../assets/img/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="admin.css?v=${V}">
<link rel="stylesheet" href="web-admin.css?v=${V}">
</head>
<body class="ad">
<div id="admin"><p style="padding:24px">Đang mở trang quản trị…</p></div>
<script>/* Mã trang quản trị không tải được (mạng, file lỗi) thì sau 25 giây nói rõ thay vì đứng ở màn chờ */setTimeout(function(){var a=document.getElementById('admin');if(a&&/^Đang mở trang quản trị/.test(a.textContent.trim()))a.innerHTML='<p style="padding:24px;font-family:sans-serif">Chưa mở được trang quản trị. <a href="'+location.pathname.replace(/[/]?$/,'/')+'">Tải lại trang</a>. Vẫn vậy thì chụp màn này gửi kỹ thuật.</p>';},25000);</script>
<noscript><p style="padding:24px">Trang quản trị cần bật JavaScript.</p></noscript>
<script src="du-lieu.js?v=${V}"></script>
<script src="render.js?v=${V}"></script>
<script src="admin.js?v=${V}"></script>
</body>
</html>
`);
['admin.js', 'admin.css', 'web-admin.css'].forEach((f) => out('quan-tri/' + f, fs.readFileSync(path.join(ROOT, 'assets/admin', f))));
console.log('Địa chỉ web:', site, '· Quản trị: đường dẫn bí mật đặt trong Quản trị web (máy dev: /quan-tri/)');
