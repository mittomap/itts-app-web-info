/* Chữ xuống dòng cho đúng (anh 24/12/2026: "khả năng đạt / B1" rớt một chữ; "thừa chỗ nhưng vẫn bị cắt dòng"; docs/10 mục 62 của repo app).
   Mở mọi trang ở máy tính, máy tính bảng, điện thoại, mở hết khối gập rồi đo chỗ xuống dòng thật (scripts/ngat-dong-do.js, chép từ app):
   chữ rớt lẻ, cụm bị tách (30 / phút, VSTEP / B1), xuống dòng khi còn chỗ, chữ tràn khung. Chữ tự dính là việc của assets/js/ngat-dong.js.
   Chạy riêng:  node scripts/kiem-tra-ngat-dong.js [địa chỉ]   (kiem-tra.js tự gọi, ~25 giây) */
const DO = require('./ngat-dong-do.js');
const TRANG = ['/', '/vstep/', '/aptis/', '/toeic/', '/landing/v1/', '/landing/v2/', '/landing/v3/', '/landing/v4/', '/landing/v5/', ...require('./chinh-sach-ds.js').slugs().map((x) => '/' + x + '/'), '/thanh-vien-dac-biet/', '/404.html'].filter((t) => !/^\/(vstep|aptis|toeic)\/$/.test(t) || require('fs').existsSync(require('path').join(__dirname, '..', t))) /* kỳ thi app đang ẩn thì không có trang */;
const CO = [[1920, 950], [1366, 768], [820, 1100], [390, 844], [360, 740]];
/* Chỗ đã xem tận mắt và để nguyên: ghi lý do */
const BO_QUA = [];
async function run(b, B, log = console.log) {
  const TH = new Map(); let man = 0; const V = CO.flatMap((co) => TRANG.map((t) => [co, t]));
  const lam = async () => { while (V.length) { const [[w, h], t] = V.shift(), c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700, reducedMotion: 'reduce', locale: 'vi-VN' }), p = await c.newPage();
    await p.route((u) => !u.href.startsWith(B), async (r) => { const u = new URL(r.request().url()); if (/^\/assets\//.test(u.pathname) && !/github\.io$/.test(u.host)) return r.fulfill({ response: await c.request.get(B + u.pathname) }).catch(() => {}); /* 404.html gọi file theo địa chỉ đầy đủ của web */ return r.abort(); }); const r = await p.goto(B + t, { waitUntil: 'load' }).catch(() => null); if (!r || r.status() >= 400 && t !== '/404.html') { await c.close(); continue; }
    await p.evaluate(() => Promise.race([document.fonts.ready, new Promise((x) => setTimeout(x, 4000))])); await p.waitForTimeout(250);
    for (const mo of [0, 1]) { if (mo) { await p.evaluate(() => { document.querySelectorAll('details').forEach((d) => { d.open = true; }); document.querySelectorAll('.m-fold').forEach((x) => x.classList.add('m-open')); }); await p.waitForTimeout(450); }
      man++; for (const x of await p.evaluate(DO)) { if (BO_QUA.some((q) => q.test(x.ten + ' ' + x.chu))) continue; const k = [x.loai, x.ten, x.cho, x.chu].join('|'); if (!TH.has(k)) TH.set(k, Object.assign(x, { o: [] })); TH.get(k).o.push(`${t} ${w}px`); } }
    await c.close(); } };
  await Promise.all([0, 1, 2, 3].map(lam)); const L = [...TH.values()].sort((x, y) => x.loai.localeCompare(y.loai) || y.o.length - x.o.length);
  if (process.env.GHI) require('fs').writeFileSync(process.env.GHI, JSON.stringify(L, null, 1));
  L.slice(0, 40).forEach((x) => log(`LỖI ${x.loai}: "${x.chu}" [${x.cho}] ${x.ten} · ${x.o.slice(0, 3).join(', ')}`));
  log(L.length ? `LỖI  chữ xuống dòng: ${L.length} chỗ, đã đo ${man} lượt` : `ok   chữ xuống dòng đúng chỗ, đã đo ${man} lượt (kiem-tra-ngat-dong.js)`); return { fail: L.length ? 1 : 0 };
}
module.exports = { run };
if (require.main === module) (async () => { const b = await require('playwright').chromium.launch(), r = await run(b, (process.argv[2] || 'http://localhost:8799').replace(/\/$/, '')); await b.close(); process.exit(r.fail); })();
