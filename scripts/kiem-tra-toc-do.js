/* CHƯƠNG TRÌNH THEO TỐC ĐỘ trên web (23/12/2026): nút Xem N bài học, So sánh ở Chọn lộ trình mở đúng danh sách buổi của từng tốc độ, chọn được tốc độ ngay trong hộp, Quay lại đóng hộp.
   Chạy: node scripts/build.js; python3 -m http.server 8799 & node scripts/kiem-tra-toc-do.js   (~10 giây; ảnh: ANH=/thu/muc) */
const { chromium } = require('./chu-thuong.js'), path = require('path');
const O = process.env.BASE || 'http://localhost:8799/', ANH = process.env.ANH, C = (require(path.join(__dirname, '../src/app-data.json')).curricula || {}).c || {};
let bad = 0; const check = (ok, t, x) => { if (!ok) { bad++; console.log('LỖI  ' + t + (x !== undefined ? ' · ' + JSON.stringify(x).slice(0, 300) : '')); } else console.log('ok   ' + t); };
const len = (id) => C[id].gd.reduce((n, g) => n + g.length, 0);
const chay = async (br, w, trang, ex) => {
  const t = `${ex} ${w}: `, c = await br.newContext({ viewport: { width: w, height: w < 500 ? 844 : 860 }, isMobile: w < 500, hasTouch: w < 500 }), p = await c.newPage(), er = []; p.setDefaultTimeout(10000); p.on('pageerror', (e) => er.push(e.message));
  await p.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort()); const shot = (n) => (ANH ? p.screenshot({ path: `${ANH}/web-${ex}-${w}-${n}.png` }) : null);
  await p.goto(O + trang); await p.addStyleTag({ content: '[data-ck-bar]{display:none!important}' }); await p.waitForSelector('[data-planner]');
  /* tìm chặng của trang có từ 2 tốc độ; không có thì chỉ kiểm nút xem buổi học */
  const nhieu = Object.entries(C).find(([, x]) => x.exam === ex && x.sp !== 'mid'), base0 = nhieu ? nhieu[1].base : Object.keys(C).find((id) => C[id].exam === ex), muc = C[base0].chang.split(' → ');
  await p.locator('[data-planner]').scrollIntoViewIfNeeded(); /* chặng giữa đường (APTIS A1 → A2) không phải đầu ra bán riêng: chọn đầu ra gần nhất đi qua chặng đó */ await p.locator(`[data-planner] [data-k=goal][data-v="${muc[1]}"]`).or(p.locator('[data-planner] [data-k=goal]').first()).first().click(); await (nhieu ? p.click(`[data-planner] [data-lv="${muc[0].replace('+', '')}"]`) : p.locator('[data-planner] [data-lv]:visible').first().click());
  /* điện thoại hỏi từng câu: trả lời nốt ngày thi, giờ học thì mới có kết quả */ if (w < 500) { await p.click('[data-planner] [data-k=when][data-v=none]'); await p.waitForTimeout(150); await p.locator('[data-planner] [data-k=hpd]:visible').first().click(); await p.waitForTimeout(200); }
  /* kết quả chia thẻ cho vừa một khung hình: mở đúng thẻ trước khi bấm (30/12/2026) */ const the = async (k) => { const b = p.locator(`[data-planner] [data-pltab="${k}"]:visible`); if (await b.count()) { await b.first().click(); await p.waitForTimeout(150); } };
  /* tốc độ chọn sẵn là thẻ App gợi ý (28/12/2026): bài này bắt đầu từ chương trình Bình thường, tự bấm */ if (nhieu) { await the('td'); const m = p.locator('[data-planner] [data-k=pace][data-v=mid]:not([disabled])'); if (await m.count()) { await m.first().click(); await p.waitForTimeout(200); } }
  const cur = () => p.evaluate(() => ({ n: document.querySelectorAll('.cur-st li').length, b1: (document.querySelector('.cur-st li b') || {}).textContent, s: (document.querySelector('.cur-sum') || {}).innerText }));
  await p.evaluate(() => document.querySelectorAll('[data-pl=xem]').forEach((x) => { x.open = true; })); /* chặng, bài học nằm trong Xem chi tiết lộ trình */
  await the('ct'); const base = await p.getAttribute('[data-pl=path] [data-cur]', 'data-cur'); check(!nhieu || base === base0, t + 'chặng đầu đúng lộ trình', base);
  await p.click('[data-pl=path] [data-cur]'); await p.waitForSelector('.cur-st li'); await p.waitForTimeout(400); const M = await cur(); check(M.n === len(base) && M.b1 === C[base].gd[0][0][1], t + 'nút ở chặng mở đúng ' + len(base) + ' buổi', M); await shot('mo');
  await p.waitForFunction(() => document.querySelector('.dlg-cur').getBoundingClientRect().bottom <= innerHeight + 1, null, { timeout: 5000 }).catch(() => {}); /* chờ hộp trượt lên xong, máy bận thì lâu hơn 0,4 giây */
  const v = await p.evaluate(() => { const d = document.querySelector('.dlg-cur').getBoundingClientRect(), s = document.querySelector('.cur-st').getBoundingClientRect(); return [d.bottom <= innerHeight + 1, s.height > 150, document.documentElement.scrollWidth <= innerWidth + 1]; }); check(v.every(Boolean), t + 'hộp nằm gọn trong màn', v);
  await p.goBack(); await p.waitForTimeout(250); check(await p.evaluate(() => document.querySelector('[data-cur-pop]').hidden && !!document.querySelector('[data-pl=path] [data-cur]')), t + 'Quay lại đóng hộp, kết quả còn nguyên');
  if (nhieu) { const [id, x] = nhieu;
    await p.click('[data-pl=curcmp]'); await p.click(`[data-cur-go="${id}"]`); const F = await cur(); check(F.n === len(id) && F.b1 !== M.b1 && (x.lop ? /Lớp/.test(F.s) : !/Lớp/.test(F.s)), t + 'đổi tốc độ trong hộp: đúng ' + len(id) + ' buổi của tốc độ đó', F); await shot('nhanh');
    await p.click('[data-cur-pick]'); await p.waitForTimeout(500); if (await p.isVisible('[data-pace-ok="1"]')) { await shot('hoi'); await p.click('[data-pace-ok="1"]'); }
    /* chương trình lớp có giáo viên không thay số bài tự học: chỉ cần tốc độ đổi theo (28/12/2026) */ check(x.lop ? await p.locator(`[data-planner] [data-k=pace][data-v=${x.sp}][aria-checked=true]`).count() === 1 : new RegExp(' ' + len(id) + ' bài học').test(await p.innerText('[data-pl=path]')), t + 'chọn trong hộp: lộ trình đổi theo'); await shot('kq'); }
  check(!er.length, t + 'không lỗi mã', er); await c.close();
};
(async () => {
  const br = await chromium.launch(), L = [];
  [['vstep/', 'VSTEP'], ['aptis/', 'APTIS'], ['toeic/', 'TOEIC']].filter(([, e]) => Object.values(C).some((x) => x.exam === e)).forEach(([u, e]) => [1366, 390].forEach((w) => L.push(chay(br, w, u, e).catch((x) => { bad++; console.log(`LỖI  ${e} ${w}: ${x.message.slice(0, 300)}`); }))));
  await Promise.all(L); await br.close(); console.log(bad ? bad + ' lỗi' : 'Chương trình theo tốc độ trên web: đạt'); process.exit(bad ? 1 : 0);
})();
