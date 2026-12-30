/* Bố cục có tổ chức (docs/10 mục 66 của repo app; anh 30/12/2026, ảnh phần Học phí: "thiếu cân đối và thiếu tổ chức chặt, sau này không được áp dụng lại").
   Mở mọi trang ở ba cỡ máy tính và máy tính bảng, đo bằng can-doi-do.js (chép từ app qua sync-from-app.js, sửa ở repo app): khối lệch trục, nhãn xa nút, thẻ rỗng ruột, trộn canh lề.
   Chạy riêng:  node scripts/kiem-tra-can-doi.js [địa chỉ]   (kiem-tra.js tự gọi, ~15 giây) */
const DO = require('./can-doi-do.js');
const TRANG = ['/', '/vstep/', '/aptis/', '/toeic/', '/landing/v1/', '/landing/v2/', '/landing/v3/', '/landing/v4/', '/landing/v5/', ...require('./chinh-sach-ds.js').slugs().map((x) => '/' + x + '/'), '/thanh-vien-dac-biet/', '/404.html'];
const CO = [[1184, 800], [1366, 768], [1920, 950], [820, 1100]];
/* Đã xem tận mắt và để nguyên. cho: 1 là chỗ BIẾT LÀ SAI, đang chờ màn mới thay; thay xong thì xóa dòng (bài này in nhắc) */
const BO_QUA = [
  { ten: 'gm-pick', loai: 'thẻ rỗng ruột', vi: 'cột chọn bộ câu cạnh hộp câu hỏi, kéo tới đáy cho hai cột bằng nhau' },
  { ten: 'gm-box', loai: 'thẻ rỗng ruột', vi: 'hộp câu hỏi giữ chiều cao để đổi câu không nhảy trang' },
  { ten: 'div.phone', loai: 'lệch trục', vi: 'hình điện thoại minh họa trên máy tính bảng, đứng giữa dưới hàng thẻ trượt' },
  { ten: 'mo-simple', cho: 1, vi: 'thẻ giá app ở Học phí, anh chê 30/12/2026, thread gói Mentor đang thay' },
  { ten: 'k1-r', cho: 1, vi: 'Kỳ thi, Mục tiêu ở Học 1 kèm 1, như trên' },
  { ten: 'k1-k', cho: 1, vi: 'thẻ gói ở Học 1 kèm 1, như trên' }
];
async function run(b, B, log = console.log) {
  const TH = new Map(), gap = new Set(); let man = 0; const V = CO.flatMap((co) => TRANG.map((t) => [co, t]));
  const lam = async () => { while (V.length) { const [[w, h], t] = V.shift(), c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', locale: 'vi-VN' }), p = await c.newPage();
    await p.route((u) => !u.href.startsWith(B), (r) => r.abort()); await p.goto(B + t); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(350); man++;
    for (const x of await p.evaluate(DO)) { const q = BO_QUA.find((k) => x.ten.includes(k.ten) && (!k.loai || k.loai === x.loai)); if (q) { gap.add(q); continue; } const k = x.loai + '|' + x.ten; if (!TH.has(k)) TH.set(k, { ...x, o: [] }); TH.get(k).o.push(`${t} ${w}px`); }
    await c.close(); } };
  await Promise.all([0, 1, 2, 3].map(lam)); const L = [...TH.values()];
  L.forEach((x) => log(`LỖI ${x.loai}: ${x.cho} · ${x.ten} "${x.chu}" · ${x.o.slice(0, 3).join(', ')}`));
  BO_QUA.filter((q) => q.cho).forEach((q) => log(gap.has(q) ? `     chờ thay: .${q.ten} (${q.vi})` : `     .${q.ten} đã hết lỗi: xóa dòng này ở BO_QUA của kiem-tra-can-doi.js`));
  log(L.length ? `LỖI  bố cục cân đối: ${L.length} chỗ, đã đo ${man} lượt` : `ok   bố cục cân đối, đã đo ${man} lượt (kiem-tra-can-doi.js)`); return { fail: L.length ? 1 : 0 };
}
module.exports = { run };
if (require.main === module) (async () => { const b = await require('playwright').chromium.launch(), r = await run(b, (process.argv[2] || 'http://localhost:8799').replace(/\/$/, '')); await b.close(); process.exit(r.fail); })();
