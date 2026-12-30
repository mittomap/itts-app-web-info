#!/usr/bin/env node
/* Ảnh chia sẻ link 1200 × 630 (Facebook, Zalo, Messenger, Google) cho trang chủ, trang VSTEP, APTIS và từng landing.
   Chữ trên ảnh sửa trong Quản trị web (thẻ "Chia sẻ link ..." của từng trang, landing; kiểu ảnh ở Trang chủ › Chia sẻ link trang chủ),
   lấy qua render(...).og nên dùng đúng chữ, biến {…} như trang. Bố cục ảnh: render.ogHtml (dùng chung với ô xem trước trong Quản trị web).
   Ảnh điện thoại là ảnh chụp thật của app (sync-from-app.js).
   Chạy: node scripts/og-image.js            dựng mọi ảnh theo kiểu đang chọn (workflow chạy mỗi lần dựng, trước build.js)
         node scripts/og-image.js --thu DIR  dựng ảnh trang chủ ở cả 3 kiểu vào DIR để so sánh (không đụng assets/) */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const render = require('./render.js');
const C = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/noi-dung.json'), 'utf8'));
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/app-data.json'), 'utf8'));
const b64 = (f) => 'data:image/' + path.extname(f).slice(1) + ';base64,' + fs.readFileSync(path.join(ROOT, f)).toString('base64');
/* Phông Plus Jakarta Sans lấy từ assets/fonts (tự host), không gọi Google Fonts: dịch vụ ngoài đổi hay chặn thì ảnh vẫn dựng được */
const FONTS = render.ogFonts((f) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(ROOT, 'assets/fonts', f)).toString('base64'));
const SHOTS = new Set(fs.readdirSync(path.join(ROOT, 'assets/img/app/dien-thoai')).filter((f) => /^[a-z-]+\.webp$/.test(f) && !/-\d+\.webp$/.test(f)).map((f) => f.replace(/\.webp$/, '')));
const A = { D, fonts: FONTS, logo: b64('assets/img/logo.png'), logoWhite: b64('assets/img/logo-white.png'), shot: (n) => b64('assets/img/app/dien-thoai/' + (SHOTS.has(n) ? n : 'trang-chu') + '.webp') };

/* Cùng hàm k1* như build.js: thiếu thì trang chính sách không dựng được, cả lượt đăng web dừng ở bước này (30/12/2026) */
const K1W = { App: {} }; new Function('window', fs.readFileSync(path.join(ROOT, 'assets/js/goal-calc.js'), 'utf8'))(K1W);

(async () => {
  const thu = process.argv.indexOf('--thu');
  const all = render(C, D, { V: 'og', today: new Date().toISOString().slice(0, 10), clips: [], hashes: {}, k1: K1W.App }).og || [];
  if (process.argv.includes('--kiem')) { console.log(all.length + ' ảnh chia sẻ dựng được'); process.exit(all.length ? 0 : 1); } /* kiem-tra.js gọi: chỉ thử dựng, không chụp */
  { const x = all.find((o) => o.file === 'og-trang-chu') || {}, T = (C.taiTro || {}).text || {}, G = require('../src/tai-tro-chu.js'), t = (k) => T[k] || G[k]; all.push({ file: 'og-voucher', look: x.look, tag: '', h: t('ogH'), sub: t('ogP'), shot: 'trang-chu', shot2: 'buoi-hoc', title: t('ogTitle'), desc: t('ogDesc') }); } /* link voucher câu lạc bộ (docs/luong/tai-tro.md) */
  const jobs = thu > -1
    ? Object.keys(render.OG_LOOKS).map((k) => Object.assign({}, all.find((x) => x.file === 'og-trang-chu'), { look: k, out: path.resolve(process.argv[thu + 1] || '_og-thu', 'og-trang-chu-' + k + '.jpg') }))
    : all.map((x) => Object.assign({}, x, { out: path.join(ROOT, 'assets/img', x.file + '.jpg') }));
  if (thu < 0) { /* ảnh landing đã xóa hoặc đổi đường dẫn: bỏ file cũ */
    const keep = new Set(jobs.map((j) => path.basename(j.out)));
    fs.readdirSync(path.join(ROOT, 'assets/img')).filter((f) => /^og-.*\.jpg$/.test(f) && !keep.has(f)).forEach((f) => { fs.unlinkSync(path.join(ROOT, 'assets/img', f)); console.log('  bỏ assets/img/' + f); });
  }
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const j of jobs) {
    fs.mkdirSync(path.dirname(j.out), { recursive: true });
    await page.setContent(render.ogHtml(Object.assign({ shot2: 'buoi-hoc' }, j), A), { waitUntil: 'networkidle' });
    await page.waitForSelector('body[data-ok]'); /* đã có phông, đã thu cỡ chữ lớn */
    await page.screenshot({ path: j.out, type: 'jpeg', quality: 86 });
    console.log('  ' + path.relative(process.cwd(), j.out));
  }
  await browser.close();
})();
