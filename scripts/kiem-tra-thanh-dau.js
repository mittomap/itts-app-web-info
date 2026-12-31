/* Thanh đầu trang không ngợp (docs/10 mục 87 của repo app; anh 31/12/2026: "navbar của web ngợp quá"). Thước, con số: thanh-dau-do.js (chép từ app qua sync-from-app.js, sửa ở repo app).
   Đo mọi kiểu trang, từng tầng, 6 bề rộng, khách lẫn người quản trị (thêm nút bánh răng), cỡ hiển thị 90 và 100%.
   Chạy riêng:  node scripts/kiem-tra-thanh-dau.js [địa chỉ]   (kiem-tra.js tự gọi, ~15 giây) */
const { doThanh, soi, thuThuoc } = require('./thanh-dau-do.js');
const TRANG = ['/', '/vstep/', '/chinh-sach-bao-mat/', '/landing/v1/'], CHON = { thanh: '.top .wrap', menu: '.nav', logo: '.logo' };
/* Hai tầng (anh chọn 31/12/2026): đo riêng từng tầng, và tầng dưới lúc đã cuộn (hiện thêm Học thử, Zalo) */
const CHO = null, T2 = { thanh: '.t2 .w2', menu: '.nav2', logo: '.t2-di .logo' };
async function run(b, B, log = console.log) {
  const L = []; let man = 0, cho = new Set();
  { const p = await b.newPage(), e = await thuThuoc(p); if (e) L.push(e); await p.close(); }
  /* Máy làm tròn bề rộng từng chữ (máy GitHub, nhiều máy Windows) có chữ rộng hơn khoảng 12px cả hàng: đo thêm bằng một trình duyệt vẽ kiểu đó (31/12/2026 tràn 13px, dừng cả lượt đồng bộ) */
  /* Bấm nhảy ngược quãng dài: tầng trên không bung ra che tiêu đề; mục Mentor, Giáo viên sáng theo tab đang mở; điện thoại cuộn xuống vẫn thấy Học thử (người duyệt bắt 31/12/2026) */
  for (const w of [360, 1280]) { const p = await b.newPage({ viewport: { width: w, height: 740 } }); await p.goto(B + '/vstep/'); await p.waitForTimeout(500); man++;
    const xem = () => p.evaluate(() => { const c = document.querySelector('.nav2 [aria-current]'), h = [...document.querySelectorAll('.t2 .hth, .t2 .hth-m')].find((x) => x.checkVisibility({ visibilityProperty: true })), D = document.querySelector('.t2-d'); return { an: document.querySelector('.top').classList.contains('an'), sang: c ? c.getAttribute('href') : '', thu: !!h, dau: D.clientWidth >= D.firstElementChild.offsetWidth - 1 && /VSTEP/.test(D.innerText) }; });
    for (const h of ['#hoi-dap', '#lap-lo-trinh', '#giao-vien-1-1']) { if (!await p.evaluate((h) => { const a = document.querySelector('.nav2 a[href="' + h + '"]'); if (a) a.click(); return !!a; }, h)) continue; await p.waitForTimeout(2600); const x = await xem(); if (!x.an || x.sang !== h || !x.thu || !x.dau) L.push(`/vstep/ ${w}px bấm ${h}: ${JSON.stringify(x)}`); }
    if (await p.evaluate(() => { const x = document.querySelector('[data-k1="ai:mentor"]'); if (x) x.click(); return !!x; })) { await p.waitForTimeout(300); const x = await xem(); if (x.sang !== '#hoc-cung-mentor') L.push(`/vstep/ ${w}px đổi tab sang Mentor mà thanh sáng ${x.sang}`); }
    if (w < 761) { /* menu mở: mọi điểm trên bảng menu phải là của menu, không bị chữ tầng dưới đè */
      await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 0); }); await p.waitForTimeout(400); await p.click('.mnav summary'); await p.waitForTimeout(300);
      const de = await p.evaluate(() => { const m = document.querySelector('.mnav .menu'), r = m.getBoundingClientRect(); let n = 0; for (let x = r.left + 12; x < r.right - 8; x += 20) for (let y = r.top + 12; y < r.bottom - 8; y += 10) { const e = document.elementFromPoint(x, y); if (e && !m.contains(e)) n++; } return n; }); if (de) L.push(`/vstep/ ${w}px mở menu: ${de} điểm bị thứ khác đè lên`); }
    await p.close(); }
  const b2 = await b.browserType().launch({ ignoreDefaultArgs: ['--font-render-hinting=none'], args: ['--font-render-hinting=full'] });
  await Promise.all([[b, 1024], [b, 1100], [b, 1280], [b, 1366], [b, 1440], [b, 1920], [b2, 1024], [b2, 1200], [b2, 1280]].map(async ([b, w]) => { const c = await b.newContext({ viewport: { width: w, height: 800 }, reducedMotion: 'reduce', locale: 'vi-VN' }), p = await c.newPage(); await p.route((u) => !u.href.startsWith(B), (r) => r.abort());
    for (const t of TRANG) { await p.goto(B + t); await p.evaluate(() => document.fonts.ready);
      for (const qt of [0, 1]) for (const z of [90, 100]) {
        await p.evaluate(([qt, z]) => { window.ITTS_ZOOM(z); document.querySelectorAll('.nav-gear').forEach((g) => g.classList.toggle('on', !!qt)); window.dispatchEvent(new Event('resize')); }, [qt, z]); await p.waitForTimeout(60); man++;
        let m, r; for (let i = 0; i < 6; i++) { m = await p.evaluate(doThanh, CHON); r = soi(m, CHO); if (!r.loi.length) break; await p.waitForTimeout(300); } /* máy bận thì site.js thu menu chậm: chờ trang ổn rồi mới kết luận, lỗi thật thì vẫn còn */
        const o = `${t} ${w}px, cỡ ${z}%${qt ? ', người quản trị' : ''}${b === b2 ? ', chữ làm tròn' : ''}`;
        if (process.env.SO) log(o, JSON.stringify(m));
        if (/^\/(vstep\/)?$/.test(t)) { /* cuộn xuống: tầng trên trượt lên, tầng dưới đứng sát mép, đủ chỗ cho hai nút; cuộn lên: hiện lại */
          const h = await p.evaluate(async (w) => { const cho = (n) => new Promise((r) => setTimeout(r, n)), toi = async (dk) => { for (let i = 0; i < 40 && !dk(); i++) await cho(50); } /* đợi tới khi đúng, tối đa 2 giây: máy bận thì hiệu ứng chạy chậm */, T = document.querySelector('.top'), day = () => Math.round(T.getBoundingClientRect().bottom); document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 0); await cho(80); const a = day(); scrollTo(0, 900); await toi(() => day() < a - 60); const c = day(), n = document.querySelector('.t2-n').checkVisibility({ visibilityProperty: true }); scrollTo(0, 700); await toi(() => day() === a); const l = day(); scrollTo(0, 1200); await toi(() => day() < a - 60); return { a, c, l, n }; }, w);
          const m2 = await p.evaluate(doThanh, T2); soi(m2, null).loi.forEach((x) => L.push(`${o}, tầng dưới lúc cuộn: ${x}`)); { const du = await p.evaluate(() => { const w = document.querySelector('.w2'), n = document.querySelector('.nav2'), r = w.getBoundingClientRect().right - parseFloat(getComputedStyle(w).paddingRight) * (+document.documentElement.style.zoom || 1); return Math.max(document.querySelector('.t2-n').getBoundingClientRect().right - r, n.scrollWidth - n.clientWidth); }); if (du > 1.5) L.push(`${o}, tầng dưới lúc cuộn: thiếu chỗ ${Math.round(du)}px`); }
          /* tầng dưới lúc cuộn: có logo; trang khóa có tên khóa, trang chủ chỉ logo; không phần nào bị cắt (anh 31/12/2026) */
          const g = await p.evaluate(() => { const D = document.querySelector('.t2-d'), i = D.querySelector('.t2-di'), k = D.querySelector('.t2-k'), z = document.querySelector('.t2-n .zl .t'), v = (e) => !!e && e.checkVisibility({ visibilityProperty: true }); return { logo: v(D.querySelector('.logo')), khoa: v(k) ? k.innerText.trim() : '', zalo: v(z), cat: Math.round(i.offsetWidth - D.clientWidth) }; });
          if (!g.logo || g.cat > 1 || (w >= 1280 && !g.zalo) || (t === '/' ? g.khoa : !/VSTEP/.test(g.khoa))) L.push(`${o}, tầng dưới lúc cuộn: logo, tên khóa sai ${JSON.stringify(g)}`);
          if (h.l !== h.a || h.c >= h.a - 50 || !h.n) L.push(`${o}: cuộn xuống còn ${h.c}px, cuộn lên ${h.l}px, đầu trang ${h.a}px, nút khi cuộn ${h.n ? 'có' : 'mất'}`); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(60); } r.loi.forEach((x) => L.push(`${o}: ${x}`)); r.cho.forEach((x) => cho.add(x));
        if (!(CHO && qt) && w >= 1200 && !t.startsWith('/landing') && !m.muc) L.push(`${o}: hàng menu bị thu vào nút menu dù màn đủ rộng`); } }
    await c.close(); })); await b2.close();
  L.slice(0, 12).forEach((x) => log('FAIL thanh đầu trang: ' + x)); if (cho.size) log('     chờ quyết: ' + [...cho].join('; '));
  log(L.length ? `FAIL thanh đầu trang: ${L.length} chỗ, đã đo ${man} lượt` : `ok   thanh đầu trang không ngợp thêm, đã đo ${man} lượt (kiem-tra-thanh-dau.js)`); return { fail: L.length ? 1 : 0 };
}
module.exports = { run };
if (require.main === module) (async () => { const b = await require('playwright').chromium.launch(), r = await run(b, (process.argv[2] || 'http://localhost:8799').replace(/\/$/, '')); await b.close(); process.exit(r.fail); })();
