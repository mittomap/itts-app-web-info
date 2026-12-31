/* Thanh đầu trang không ngợp (docs/10 mục 87 của repo app; anh 31/12/2026: "navbar của web ngợp quá"). Thước, con số: thanh-dau-do.js (chép từ app qua sync-from-app.js, sửa ở repo app).
   Đo mọi kiểu trang, 6 bề rộng, khách lẫn người quản trị (thêm nút bánh răng), cỡ hiển thị 90 và 100%.
   Chạy riêng:  node scripts/kiem-tra-thanh-dau.js [địa chỉ]   (kiem-tra.js tự gọi, ~15 giây) */
const { doThanh, soi, thuThuoc } = require('./thanh-dau-do.js');
const TRANG = ['/', '/vstep/', '/chinh-sach-bao-mat/', '/landing/v1/'], CHON = { thanh: '.top .wrap', menu: '.nav', logo: '.logo' };
/* CHỜ QUYẾT: anh tạm ngưng để cân nhắc cách gọn (31/12/2026). Số dưới là mức thanh cũ, chỉ được tốt hơn; anh chọn xong thì xóa */
const CHO = { muc: 7, tong: 9, ke: 20, logo: 21, tran: 2 };
async function run(b, B, log = console.log) {
  const L = []; let man = 0, cho = new Set();
  { const p = await b.newPage(), e = await thuThuoc(p); if (e) L.push(e); await p.close(); }
  /* Máy làm tròn bề rộng từng chữ (máy GitHub, nhiều máy Windows) có chữ rộng hơn khoảng 12px cả hàng: đo thêm bằng một trình duyệt vẽ kiểu đó (31/12/2026 tràn 13px, dừng cả lượt đồng bộ) */
  const b2 = await b.browserType().launch({ ignoreDefaultArgs: ['--font-render-hinting=none'], args: ['--font-render-hinting=full'] });
  await Promise.all([[b, 1024], [b, 1100], [b, 1280], [b, 1366], [b, 1440], [b, 1920], [b2, 1024], [b2, 1200], [b2, 1280]].map(async ([b, w]) => { const c = await b.newContext({ viewport: { width: w, height: 800 }, reducedMotion: 'reduce', locale: 'vi-VN' }), p = await c.newPage(); await p.route((u) => !u.href.startsWith(B), (r) => r.abort());
    for (const t of TRANG) { await p.goto(B + t); await p.evaluate(() => document.fonts.ready);
      for (const qt of [0, 1]) for (const z of [90, 100]) {
        await p.evaluate(([qt, z]) => { window.ITTS_ZOOM(z); document.querySelectorAll('.nav-gear').forEach((g) => g.classList.toggle('on', !!qt)); window.dispatchEvent(new Event('resize')); }, [qt, z]); await p.waitForTimeout(60); man++;
        let m, r; for (let i = 0; i < 6; i++) { m = await p.evaluate(doThanh, CHON); r = soi(m, CHO); if (!r.loi.length) break; await p.waitForTimeout(300); } /* máy bận thì site.js thu menu chậm: chờ trang ổn rồi mới kết luận, lỗi thật thì vẫn còn */
        const o = `${t} ${w}px, cỡ ${z}%${qt ? ', người quản trị' : ''}${b === b2 ? ', chữ làm tròn' : ''}`;
        if (process.env.SO) log(o, JSON.stringify(m)); r.loi.forEach((x) => L.push(`${o}: ${x}`)); r.cho.forEach((x) => cho.add(x));
        if (!(CHO && qt) && w >= 1200 && !t.startsWith('/landing') && !m.muc) L.push(`${o}: hàng menu bị thu vào nút menu dù màn đủ rộng`); } }
    await c.close(); })); await b2.close();
  L.slice(0, 12).forEach((x) => log('FAIL thanh đầu trang: ' + x)); if (cho.size) log('     chờ quyết: ' + [...cho].join('; '));
  log(L.length ? `FAIL thanh đầu trang: ${L.length} chỗ, đã đo ${man} lượt` : `ok   thanh đầu trang không ngợp thêm, đã đo ${man} lượt (kiem-tra-thanh-dau.js)`); return { fail: L.length ? 1 : 0 };
}
module.exports = { run };
if (require.main === module) (async () => { const b = await require('playwright').chromium.launch(), r = await run(b, (process.argv[2] || 'http://localhost:8799').replace(/\/$/, '')); await b.close(); process.exit(r.fail); })();
