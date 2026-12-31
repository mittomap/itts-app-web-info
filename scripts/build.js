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

/* Video giới thiệu (scripts/video/, docs/video.md): chỉ đưa lên trang video có đủ file trong assets/video/gt/ (scripts/video/tai.js tải về) */
const phim = {}; let phimTin = {};
try { phimTin = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/video.json'), 'utf8')); } catch (e) { /* chưa có video */ }
for (const [id, p] of Object.entries(phimTin.phim || {})) if (['ngang', 'doc'].every((k) => p[k] && [p[k].tep, p[k].bia, p[k].biaNho].every((f) => fs.existsSync(path.join(vdir, 'gt', f))))) phim[id] = p;

/* Số phiên bản theo nội dung (8 ký tự đầu của sha1) cho css, js, ảnh app, clip: file không đổi thì địa chỉ không đổi, trình duyệt và Vercel giữ cache được lâu */
const crypto = require('crypto');
const hashes = {};
const walk = (rel) => { const d = path.join(ROOT, rel); if (!fs.existsSync(d)) return; fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const r = rel + '/' + e.name; if (e.isDirectory()) walk(r); else if (/\.(css|js|webp|mp4|png|jpg|woff2)$/.test(e.name)) hashes[r] = crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, r))).digest('hex').slice(0, 8); }); };
['assets/css', 'assets/js', 'assets/img', 'assets/video'].forEach(walk);
/* Cỡ ảnh thẻ cắt cận (mỗi thẻ một chiều cao) đi kèm trong hashes dưới khóa "<file>#wh" để render.js ghi width/height, trang không nhảy khi ảnh tải xong. WebP VP8 / VP8L / VP8X */
const wh = (f) => { const b = fs.readFileSync(f), t = b.toString('latin1', 12, 16); if (t === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1]; if (t === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3FFF) + 1, ((v >> 14) & 0x3FFF) + 1]; } return [b.readUInt16LE(26) & 0x3FFF, b.readUInt16LE(28) & 0x3FFF]; };
Object.keys(hashes).filter((f) => /^assets\/img\/app\/the\/.*\.webp$/.test(f)).forEach((f) => { hashes[f + '#wh'] = wh(path.join(ROOT, f)).join('x'); });
/* Ngày sửa từng trang cho sitemap: dựng lần 1 để lấy HTML, so dấu nội dung (bỏ số phiên bản ?v=, mã chống cache) với lần trước ghi ở src/sitemap-ngay.json;
   trang đổi thì ghi ngày hôm nay, không đổi thì giữ ngày cũ. Rồi dựng lại có ngày. */
const SMF = path.join(ROOT, 'src/sitemap-ngay.json');
let SM = {}; try { SM = JSON.parse(fs.readFileSync(SMF, 'utf8')); } catch (e) { /* lần đầu */ }
/* Công thức chung với app (goal-calc.js): render.js dùng để in khối Học 1 kèm 1 */
const K1W = { App: {} }; new Function('window', fs.readFileSync(path.join(ROOT, 'assets/js/goal-calc.js'), 'utf8'))(K1W); const k1 = K1W.App;
const first = render(C, D, { V, today, clips, phim, hashes, k1 }).pages;
const sitemapDates = {}, SM2 = {};
Object.keys(first).filter((f) => /(^|\/)index\.html$/.test(f)).forEach((f) => {
  const u = f.replace(/index\.html$/, '');
  const h = crypto.createHash('sha1').update(first[f].replace(/\?v=[\w.-]+/g, '').replace(/[\d]{4}-[\d]{2}-[\d]{2}T[\d:.]+Z?/g, '')).digest('hex').slice(0, 12);
  const old = SM[u];
  SM2[u] = old && old.h === h ? old : { h, d: today };
  sitemapDates[u] = SM2[u].d;
});
if (JSON.stringify(SM2) !== JSON.stringify(SM)) fs.writeFileSync(SMF, JSON.stringify(SM2, null, 1) + '\n');
/* Giá, giờ trực, thời hạn trong 7 trang chính sách tự theo app: số đổi thì ngày hiệu lực tự thành hôm nay, số trống thì giữ số cũ (scripts/noi-gia.js) */
const NOI = require('./noi-gia.js'); let BAN_CS = '';
{ const F = path.join(ROOT, 'src/chinh-sach-bien.json'); let cu = {}; try { cu = JSON.parse(fs.readFileSync(F, 'utf8')); } catch (e) { /* lần đầu */ }
  const r = NOI.tinhBien(cu, render(C, D, { V, today, clips, phim, hashes, k1 }).policies.bien); D.ngayCS = r.ngay; D.bienGiu = r.giu; BAN_CS = r.ban;
  if (r.doi.length) console.log('  Chính sách đổi theo app, hiệu lực ' + r.ngay + ': ' + r.doi.map((k) => `${k} ${cu.bien[k]} → ${r.bien[k]}`).join(', '));
  if (Object.keys(r.giu).length) console.log('::warning::Admin app đang để trống, chính sách giữ số cũ: ' + Object.entries(r.giu).map(([k, x]) => `${k} ${x}`).join(', '));
  const moi = JSON.stringify({ ngay: r.ngay, ban: r.ban, bien: r.bien }, null, 1) + '\n'; if (moi !== JSON.stringify(cu, null, 1) + '\n') fs.writeFileSync(F, moi); }
const { pages, site, domain, policies, chan, lienHe } = render(C, D, { V, today, clips, phim, hashes, sitemapDates, k1 });
const out = (rel, data) => { const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); console.log('  ' + rel); };
/* Landing quảng cáo: xóa thư mục landing/ cũ trước khi dựng, để landing đã xóa hoặc tắt trong Quản trị web không còn trên web */
if (Array.isArray(C.landings)) fs.rmSync(path.join(ROOT, 'landing'), { recursive: true, force: true }); /* chưa có danh sách (bản cũ): giữ nguyên */
['vstep', 'aptis', 'toeic'].forEach((k) => { if (!pages[k + '/index.html']) fs.rmSync(path.join(ROOT, k), { recursive: true, force: true }); }); /* kỳ thi đang ẩn: bỏ trang cũ */
/* Địa chỉ trang của kỳ thi đang ẩn đưa về trang chủ, chuyển TẠM (307) để lúc mở lại máy người xem không nhớ nhầm. Mở lại kỳ thi thì tự gỡ */
{ const VF = path.join(ROOT, 'vercel.json'), raw = fs.readFileSync(VF, 'utf8'), v = JSON.parse(raw), laAn = (r) => r.permanent === false && /^\/(vstep|aptis|toeic)\/?$/.test(r.source) && r.destination === '/';
  const an = ['vstep', 'aptis', 'toeic'].filter((k) => !pages[k + '/index.html']).flatMap((k) => ['/' + k, '/' + k + '/'].map((source) => ({ source, destination: '/', permanent: false })));
  const L = v.redirects.filter((r) => !laAn(r)), i = L.findIndex((r) => /^\/:dir\(/.test(r.source)); L.splice(i < 0 ? L.length : i, 0, ...an); v.redirects = L;
  const next = JSON.stringify(v, null, 2) + '\n'; if (next !== raw) { fs.writeFileSync(VF, next); console.log('  vercel.json: ' + (an.length ? 'địa chỉ kỳ thi đang ẩn về trang chủ: ' + an.map((r) => r.source).join(' ') : 'gỡ chuyển hướng kỳ thi đã mở lại')); } }
console.log('Dựng trang:');
Object.entries(pages).forEach(([rel, html]) => out(rel, html));
/* Đề kiểm tra trình độ (popup ở Chọn lộ trình): file riêng, trang chỉ tải khi khách mở bài */
if (D.goalTest) out('assets/data/kiem-tra-trinh-do.json', JSON.stringify(D.goalTest));
/* Chương trình từng tốc độ (hộp Xem buổi học ở Chọn lộ trình): file riêng, chỉ tải khi khách mở */
/* Nguyên văn các trang chính sách cho hợp đồng tải về trong app (repo app: src/js/hop-dong.js). Mỗi ngày hiệu lực một file, file cũ giữ lại: hợp đồng cũ luôn mở đúng bản lúc mua */
{ const iso = policies.date.split('/').reverse().join('-'); if (!/^\d{4}-\d\d-\d\d$/.test(iso)) throw new Error('Ngày hiệu lực chính sách phải có dạng 01/01/2027: ' + policies.date);
  const dir = path.join(ROOT, 'assets/data'), cu = fs.existsSync(dir) ? fs.readdirSync(dir).map((f) => (f.match(/^chinh-sach-(\d{4}-\d\d-\d\d(?:-\d{4,})?)\.json$/) || [])[1]).filter(Boolean) : [];
  const ban = NOI.maBan(iso, BAN_CS); /* id = mã bản đang áp dụng; hop-dong.js của app chọn bản theo giờ phút khách đồng ý */
  const J = JSON.stringify({ date: iso, id: ban, versions: [...new Set(cu.concat(ban))].filter((x) => x <= ban).sort() /* file ngày sau ngày hiệu lực đang ghi là bản nháp chưa từng áp dụng (01/01/2027), hợp đồng không được mở nhầm */, pages: policies.pages }); out('assets/data/chinh-sach.json', J); out(`assets/data/chinh-sach-${ban}.json`, J); }
/* Chữ chân trang: app học đọc file này để chân trang trang khách luôn giống web (repo app: next/man/nen/ChanTrang.tsx) */
out('assets/data/chan-trang.json', JSON.stringify(chan));
/* Giá niêm yết đang bán (theo admin app) cho trang bảng giá của sale (ban-gia/xem.js): trang đó chỉ hiện giá này, không chép tay. c1 = cấp 1, c2 = TOEIC */
out('assets/data/gia-niem-yet.json', JSON.stringify(NOI.giaNiemYet(D, k1, policies.bien)));
if (D.curricula) out('assets/data/chuong-trinh.json', JSON.stringify(D.curricula.c));
/* Trang tài trợ thành viên (docs/luong/tai-tro.md) */
require('./tai-tro-dung.js').dung(C, D, ROOT, out, { chan, lienHe });
out('.nojekyll', '');
/* CNAME cho tên miền riêng (GitHub Pages) */
if (domain) out('CNAME', domain + '\n'); else if (fs.existsSync(path.join(ROOT, 'CNAME'))) fs.unlinkSync(path.join(ROOT, 'CNAME'));

/* ---------- Gói trang quản trị (thư mục quan-tri/) ----------
   Trang nạp sẵn nội dung đang chạy + dữ liệu app + bộ dựng trang, sửa và xem trước ngay trên trình duyệt.
   Trên web thật thư mục này KHÔNG đăng công khai: máy chủ (server/app.js) trả các file này ở đường dẫn bí mật đặt trong Quản trị web,
   nên mọi file của trang quản trị nằm chung một thư mục (đường dẫn tương đối) và không nằm trong assets/ công khai. Xem docs/bao-mat.md. */
/* Danh sách ảnh chụp app có bản nhỏ (srcset), cho khung xem trước của Quản trị web (trình duyệt không đọc được thư mục) */
const small = []; ['may-tinh', 'dien-thoai'].forEach((k) => { const d = path.join(__dirname, '..', 'assets/img/app', k); if (fs.existsSync(d)) fs.readdirSync(d).filter((f) => /-\d+\.webp$/.test(f)).forEach((f) => small.push(k + '/' + f)); });
if (fs.existsSync(vdir)) fs.readdirSync(vdir).filter((f) => /-\d+\.webp$/.test(f)).forEach((f) => small.push('video/' + f)); /* ảnh chờ clip bản nhỏ */
/* Thời điểm commit gần nhất của src/noi-dung.json (ms): Quản trị web so với lúc bản xuất bản lên web để biết dev có sửa chữ sau đó không (admin.js › applyContent).
   Dùng giờ commit chứ không dùng giờ dựng để dựng lại không làm đổi file. */
let builtAt = 0;
try { builtAt = 1000 * +require('child_process').execSync('git log -1 --format=%ct -- src/noi-dung.json', { cwd: ROOT, encoding: 'utf8' }).trim() || 0; } catch (e) { /* không có git */ }
out('quan-tri/du-lieu.js', `window.ITTS_WEB=${JSON.stringify({ C, D, clips, phim, phimTin: { canh: phimTin.canh, ket: phimTin.ket }, V, today, small, hashes, builtAt }).replace(/</g, '\\u003c')};\nwindow.TT_DATA=${JSON.stringify(require('./tai-tro-dung.js').data(C, D)).replace(/</g, '\\u003c')};\n`);
out('quan-tri/render.js', fs.readFileSync(path.join(__dirname, 'render.js'), 'utf8'));
out('quan-tri/index.html', `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#F2F3F6">
<meta name="color-scheme" content="only light">
<meta name="darkreader-lock">
<title>Quản trị web · The Tutors</title>
<link rel="icon" type="image/png" href="../assets/img/favicon.png">
<link rel="stylesheet" href="trang.css?v=${V}">
</head>
<body class="qt">
<div id="admin"><p style="padding:24px">Đang mở trang quản trị…</p></div>
<script>${fs.readFileSync(path.join(ROOT, 'assets/admin/canh-gac.js'), 'utf8').replace(/<\/script/gi, '<\\/script')}</script>
<noscript><p style="padding:24px">Trang quản trị cần bật JavaScript.</p></noscript>
<script src="du-lieu.js?v=${V}"></script>
<script src="render.js?v=${V}"></script>
<script src="trang.js?v=${V}"></script>
</body>
</html>
`);
/* Tiện ích chặn quảng cáo (AdBlock, uBlock...) ẩn mọi phần tử có class bắt đầu bằng "ad-" (nút, khung trang quản trị bị ẩn, trang trắng).
   Mã nguồn assets/admin/ (admin.js, web-admin.css) giữ tiền tố ad-; bản đăng đổi sang qt- và gộp thành trang.css, trang.js.
   assets/admin/admin.css chép từ app (scripts/sync-from-app.js): từ 16/12/2026 app đã đổi ad- thành qtr- ngay trong mã nguồn,
   nên CSS đổi cả .ad- lẫn .qtr- về .qt- (thiếu bước này thì lần đồng bộ sau Quản trị web mất hết kiểu). */
const AD_CSS = (t) => t.replace(/([.#])(?:ad|qtr)(?=[-{\s.,:\[>)~+])/g, '$1qt');
const AD_JS = (t) => t.replace(/(?<![-\w])ad-(?=[a-z0-9])/g, 'qt-');
const rd = (f) => fs.readFileSync(path.join(ROOT, 'assets/admin', f), 'utf8');
/* Tài trợ thành viên dùng chung mã với trang /thanh-vien-dac-biet/ (assets/tai-tro/): hộp thoại, voucher, QR, luật mã (docs/luong/tai-tro.md) */
const TT = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
out('quan-tri/trang.css', AD_CSS((TT('assets/css/site.css').match(/\/\* o-chon:dau[\s\S]*?o-chon:cuoi \*\//) || [''])[0] /* ô chọn, cùng kiểu với app */ + '\n' + rd('admin.css') + '\n' + rd('web-admin.css') + '\n' + require('./tai-tro-css.js').quanTri() + '\n' + rd('tai-tro.css')));
out('quan-tri/trang.js', AD_JS(['assets/js/ngat-dong.js', 'assets/js/o-chon.js', 'assets/js/goal-calc.js', 'assets/tai-tro/chung.js', 'assets/tai-tro/qr.js', 'assets/tai-tro/voucher.js'].map(TT).concat(rd('tai-tro.js'), rd('admin.js')).join('\n')));
['tai-tro.js', 'tai-tro.css', 'admin.js', 'admin.css', 'web-admin.css'].forEach((f) => { const o = path.join(ROOT, 'quan-tri', f); if (fs.existsSync(o)) fs.unlinkSync(o); });
console.log('Địa chỉ web:', site, '· Quản trị: đường dẫn bí mật đặt trong Quản trị web (máy dev: /quan-tri/)');
/* Địa chỉ app (settings.appUrl) là ô DUY NHẤT: trang web tải content-data.js của app (Early bird theo giá đang chạy), nên gốc của địa chỉ app
   phải nằm trong CSP script-src. Ở đây ghi gốc đó vào vercel.json (thay gốc app cũ); các máy chủ đo lường khác giữ nguyên.
   Gốc app cũ nhận ra nhờ dấu CSP_APP_HOSTS: muốn thêm máy chủ đo lường mới thì thêm vào vercel.json, KHÔNG cần sửa ở đây. */
{
  const CSP_APP_HOSTS = /^https:\/\/([a-z0-9-]+\.github\.io|app\.[a-z0-9.-]+)$/i; /* gốc app cũ có thể gặp: GitHub Pages, app.<tên miền> */
  let origin = ''; try { origin = new URL(String(C.settings.appUrl || '').trim()).origin; } catch (e) { /* ô trống hoặc sai */ }
  if (!/^https:\/\//.test(origin)) console.warn('CẢNH BÁO: Địa chỉ app học (settings.appUrl) không phải https://…, không cập nhật CSP.');
  else {
    const VF = path.join(ROOT, 'vercel.json'), raw = fs.readFileSync(VF, 'utf8');
    const next = raw.replace(/(script-src )([^;"]*)/, (m, a, list) => a + list.split(/\s+/).filter((t) => t && !CSP_APP_HOSTS.test(t) && t !== origin).concat(origin).join(' '));
    if (next !== raw) { fs.writeFileSync(VF, next); console.log('  vercel.json: CSP script-src cho app ' + origin); }
  }
}
/* Sơ đồ trang cho người tra (docs/so-do-trang.md). Lỗi ở đây không được chặn dựng web: so-do-test.js mới là chỗ báo */
try { fs.writeFileSync(path.join(ROOT, 'docs/so-do-trang.md'), require('./so-do-trang.js').viet()); } catch (e) { console.warn('Sơ đồ trang chưa dựng được: ' + e.message); }
