/* TƯ VẤN LỘ TRÌNH TRÊN WEB VỪA MỘT KHUNG HÌNH (anh, 30/12/2026; docs/10 mục 71 repo app; bài cùng tên bên app: mot-khung-test.js).
   Cỡ đo = phần trang còn thấy sau khi trừ thanh trình duyệt, 100%. Khung tư vấn cộng thanh menu phải nằm trọn trong màn, giá và nút chính luôn thấy, chữ không quá nhỏ.
   Chạy: máy chủ 8799 rồi node scripts/kiem-tra-khung.js [cỡ]   (~40 giây). ANH=thư mục chụp từng màn, BANG=1 in số đo */
const { chromium } = require('playwright'), fs = require('fs');
const B = process.env.BASE || 'http://localhost:8799', ANH = process.env.ANH, BANG = process.env.BANG, ONLY = process.argv[2];
const CO = [[1920, 950], [1440, 780], [1366, 650], [390, 664], [360, 560]];
/* mục tiêu, trình độ, ngày thi (tuần), giờ mỗi ngày */
const CA = { 'chưa kịp': ['B1', 'A1', '8', '1'], 'vừa kịp': ['B1', 'A1', '26', '1.5'], 'chưa có lịch': ['B2', 'A2', 'none', '1.5'], 'đường dài': ['B2', 'A1', 'none', '0.5'], 'đã có B1, thi gấp': ['B2', 'B1', '13', '2'] };
let loi = 0, so = 0;
async function run(b, B) {
  if (ANH) fs.mkdirSync(ANH, { recursive: true });
  for (const [w, h] of CO.filter((c) => !ONLY || c.join('x') === ONLY)) for (const trang of ['vstep', 'aptis']) {
    const dt = w < 700, c = await b.newContext({ viewport: { width: w, height: h }, isMobile: dt, hasTouch: dt }), p = await c.newPage(), er = []; p.on('pageerror', (e) => er.push(e.message));
    await p.route(/googletagmanager|google-analytics|facebook|youtube/, (r) => r.abort()); await p.addInitScript(() => { try { localStorage.setItem('itts-ck', 'n'); } catch (e) { /* bỏ qua */ } });
    const soat = async (ten, gia, doc) => { so++;
      await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; const e = document.querySelector('[data-planner]'), H = document.querySelector('header'); scrollTo(0, e.getBoundingClientRect().top + scrollY - (H ? H.offsetHeight : 0) - 6); }); await p.waitForTimeout(120);
      const r = await p.evaluate(() => { const e = document.querySelector('[data-planner]'), R = e.getBoundingClientRect(), hien = (x) => x && x.offsetParent, n = [...e.querySelectorAll('[data-pl=cta]')].find(hien), g = [...e.querySelectorAll('[data-pl=pk-price]')].find(hien), trong = (x) => { const q = x.getBoundingClientRect(); return q.top >= 0 && q.bottom <= innerHeight + 1; };
        return { du: Math.round(R.bottom - innerHeight), nut: !!n && trong(n), gia: !!g && !!g.textContent.trim() && trong(g), ngang: document.documentElement.scrollWidth - innerWidth, nho: [...e.querySelectorAll('*')].filter((x) => hien(x) && !x.closest('[aria-hidden=true],.vh') && [...x.childNodes].some((t) => t.nodeType === 3 && t.nodeValue.trim()) && parseFloat(getComputedStyle(x).fontSize) < 12).map((x) => x.textContent.trim().slice(0, 24)) }; });
      const L = []; if (r.du > 1 && !doc) L.push(`tràn ${r.du}px`); if (gia && !(r.nut && r.gia)) L.push('không thấy giá hoặc nút chính'); if (r.ngang > 1) L.push('tràn ngang'); if (r.nho.length) L.push('chữ quá nhỏ: ' + r.nho.join(' / ')); if (er.length) L.push('lỗi JS: ' + er.splice(0).join('; '));
      if (L.length) { loi++; console.log(`LỖI ${w}x${h} /${trang}/, ${ten}: ${L.join('; ')}`); } else if (BANG) console.log(`OK ${w}x${h} /${trang}/, ${ten}: ${r.du}`);
      if (ANH) await p.screenshot({ path: `${ANH}/${trang}-${w}-${ten.replace(/[ ,:]+/g, '-')}.png` }); };
    for (const [ten, A] of Object.entries(CA)) {
      await p.goto(`${B}/${trang}/`); await p.waitForSelector('[data-planner] [data-k=goal]'); await p.waitForTimeout(300);
      const chon = async (s, cau) => { if (dt && ten === 'chưa kịp') await soat('câu ' + cau); await p.evaluate((s) => document.querySelector('[data-planner] ' + s).click(), s); await p.waitForTimeout(80); };
      if (!dt && ten === 'chưa kịp') await soat('chưa chọn trình độ');
      await chon(`[data-k=goal][data-v="${A[0]}"]`, 1); await chon(`[data-lv="${A[1]}"]`, 2); await chon(`[data-k=when][data-v="${A[2]}"]`, 3); await chon(`[data-k=hpd][data-v="${A[3]}"]`, 4);
      if (dt && (await p.getAttribute('[data-planner]', 'data-cau')) !== 'xong') { loi++; console.log(`LỖI ${w}x${h} /${trang}/, ${ten}: trả lời đủ mà chưa tới kết quả`); continue; }
      for (const t of await p.evaluate(() => [...document.querySelectorAll('[data-planner] [data-pltab]')].filter((e) => e.offsetParent).map((e) => e.dataset.pltab))) { await p.click(`[data-planner] [data-pltab=${t}]`); await soat(`${ten}, thẻ ${t}`, 1, t === 'ct'); }
    }
    await c.close();
  }
  console.log(loi ? `LỖI  tư vấn vừa một khung hình: ${loi} lỗi / ${so} màn (kiem-tra-khung.js)` : `ok   ${so} màn tư vấn vừa một khung hình (kiem-tra-khung.js)`); return { fail: loi };
}
module.exports = { run };
if (require.main === module) (async () => { const b = await chromium.launch(), r = await run(b, B); await b.close(); process.exit(r.fail ? 1 : 0); })();
