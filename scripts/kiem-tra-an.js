/* ẨN, MỞ LẠI MỘT KỲ THI (30/12/2026 anh cho ẩn TOEIC). Công tắc ở admin app › Kỳ thi › Hiện trên app, trang bán; web đọc src/app-data.json › examsOff.
   Đang ẩn: không trang nào còn chữ, link, SEO, mục sitemap của kỳ thi đó; địa chỉ cũ chuyển tạm về trang chủ.
   Đang hiện: có trang, có link trong menu, có trong sitemap, không còn chuyển hướng tạm.
   Chạy: node scripts/kiem-tra-an.js (vài giây, kiem-tra.js tự gọi). Thử trước lúc mở lại: node scripts/sync-from-app.js ../itts-appweb --chi-du-lieu --xem-mo && npm run build && node scripts/kiem-tra-an.js,
   xong chạy lại sync không có --xem-mo và build. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), doc = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), co = (f) => fs.existsSync(path.join(ROOT, f));
/* Dòng ngành nghề trong giấy đăng ký doanh nghiệp: nguyên văn giấy tờ, không phải lời mời học */
const GIAY = /Luyện thi IELTS(<br>|\s|\/)*Luyện thi TOEIC/g;
function run(log = console.log) {
  let fail = 0; const ok = (v, t, x) => { if (!v) fail++; log((v ? 'ok   ' : 'LỖI  ') + t + (!v && x ? ': ' + x : '')); };
  const OFF = JSON.parse(doc('src/app-data.json')).examsOff || [], V = JSON.parse(doc('vercel.json')).redirects, SM = doc('sitemap.xml');
  const trang = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? trang(path.join(d, e.name)) : /\.html$/.test(e.name) ? [path.join(d, e.name)] : []));
  const TR = ['index.html', '404.html', ...['vstep', 'aptis', 'toeic', 'landing', 'thanh-vien-dac-biet', ...require('./chinh-sach-ds.js').slugs()].filter(co).flatMap(trang)];
  for (const e of ['VSTEP', 'APTIS', 'TOEIC']) {
    const s = e.toLowerCase(), chuyen = V.filter((r) => r.permanent === false && r.destination === '/' && [`/${s}`, `/${s}/`].includes(r.source)).length;
    if (!OFF.includes(e)) {
      if ((JSON.parse(doc('src/noi-dung.json')).exams[e] || {}).on === false) continue;
      ok(co(s + '/index.html') && SM.includes(`/${s}/`) && doc('index.html').includes(`href="${s}/`), `${e} đang hiện: có trang, có link ở trang chủ, có trong sitemap`); ok(!chuyen, `${e} đang hiện: không còn chuyển hướng tạm`); continue; }
    ok(!co(s + '/index.html') && !SM.includes(`/${s}/`), `${e} đang ẩn: không có trang, không có trong sitemap`); ok(chuyen === 2, `${e} đang ẩn: /${s}/ chuyển tạm về trang chủ`);
    const loi = [];
    for (const f of TR) { const h = doc(f), chu = h.replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/\sdata-[\w-]+=("[^"]*"|'[^']*')/g, ' ').replace(GIAY, ' ');
      const m = chu.match(new RegExp(`.{0,60}(${e}|[/"]${s}[/"#]).{0,40}`)); if (m) loi.push(`${f}: …${m[0]}…`); }
    ok(!loi.length, `${e} đang ẩn: ${TR.length} trang không còn chữ, link, SEO nhắc tới`, loi.slice(0, 6).join(' | '));
  }
  return { fail };
}
module.exports = { run };
if (require.main === module) process.exit(run().fail ? 1 : 0);
