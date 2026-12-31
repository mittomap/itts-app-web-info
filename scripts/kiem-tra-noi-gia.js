/* Giá, giờ trực, thời hạn, tài khoản nhận tiền phải tự theo admin app ở MỌI trang (anh 31/12/2026: "nhớ tạo liên kết động, ko để chỗ nào bị lỗi thời"; bố cục còn đổi nhiều).
   Cách kiểm không phụ thuộc bố cục: đổi hết các số trong bộ nhớ thành số lạ, dựng lại mọi trang, rồi tìm số cũ. Còn số cũ là có chỗ chép tay; mất số mới là thiết kế lại làm rơi chỗ nối.
   Chỉ dựng trong bộ nhớ, không ghi file (~2 giây). kiem-tra.js tự gọi. */
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), doc = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const tien = (n) => Number(n).toLocaleString('de-DE') + 'đ', chu = (h) => h.replace(/<(style)[\s\S]*?<\/\1>|<script(?![^>]*json)[\s\S]*?<\/script>/g, ' ').replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|\s/g, ' ').replace(/ +/g, ' ');
/* Việc hợp lệ admin hay làm (xóa trống một ô, tắt một nhóm, kỳ thi vắng) không được làm web đứng; số hỏng không được ra chính sách */
function bien(ok, { D0, dung, k1, NOI }) {
  const chep = () => JSON.parse(JSON.stringify(D0)), CU = { ngay: '', bien: dung(chep()).policies.bien }, T = Date.UTC(2026, 11, 31, 3, 0), ca = (ten, sua, xem) => { const d = chep(); try { sua(d); let r = NOI.tinhBien(CU, dung(d).policies.bien, T); d.bienGiu = r.giu; d.ngayCS = r.ngay; const h = dung(d), g = NOI.giaNiemYet(d, k1, h.policies.bien); ok(!/NaN|undefined/.test(JSON.stringify(g)) && !h.policies.pages.some((p) => /\b0đ|NaN|undefined|\{\w+\}/.test(chu(p.html))), `ca "${ten}": chính sách hoặc giá niêm yết ra số hỏng`); ok(xem(g, r), `ca "${ten}" sai kết quả`, JSON.stringify([g.thang.slice(0, 5), g.buoi, r.doi, r.giu]).slice(0, 400)); } catch (e) { ok(0, `ca "${ten}" làm vỡ lượt dựng`, e.message); } };
  ca('xóa trống ô giá 5 tháng', (d) => { d.goal.G.mTable.VSTEP[4] = ''; }, (g, r) => g.thang[4][1] > 0 && !r.doi.length);
  ca('tắt Mentor theo tháng', (d) => { d.ban.units.month.on = false; }, (g, r) => g.thang.length === 12 && g.thang.every((x) => x[1] > 0 && !x[3]) && !r.doi.length);
  ca('bán tối đa 1 tháng', (d) => { d.goal.G.mMax = 1; }, (g) => g.thang[0][1] > 0 && g.thang.slice(1).every((x) => !x[1]));
  ca('xóa giá 1 buổi Giáo viên', (d) => { d.ban.tutor.gia[0].gv = 0; }, (g, r) => !r.doi.length && r.giu.gia1 === CU.bien.gia1);
  ca('tắt nhóm Giáo viên, Mentor 1-1', (d) => { d.ban.tutor = null; }, (g, r) => !g.buoi.length && !r.doi.length);
  ca('TOEIC vắng', (d) => { delete d.goal.G.mTable.TOEIC; delete d.goal.G.mPrice.TOEIC; }, (g) => g.thang.every((x) => x[1] > 0 && !x[2]));
  /* Đổi nhiều lần trong ngày: mỗi lần một bản riêng, bản sau xếp sau, khách ký giữa chừng mở đúng bản */
  const a = NOI.tinhBien(CU, Object.assign({}, CU.bien, { hoanNgay: '5' }), T), b = NOI.tinhBien(a, Object.assign({}, CU.bien, { hoanNgay: '7' }), T + 5 * 36e5), b2 = NOI.tinhBien(a, Object.assign({}, CU.bien, { hoanNgay: '7' }), T + 1000), c = NOI.tinhBien(b, b.bien, T + 9 * 36e5), V = ['2026-12-30', a.ban, b.ban], luc = (x) => V.filter((v) => v <= x).pop();
  ok(a.ban === '2026-12-31-1000' && b.ban === '2026-12-31-1500' && b2.ban > a.ban && c.ban === b.ban && a.ngay === '31/12/2026' && luc('2026-12-31-0800') === '2026-12-30' && luc('2026-12-31-1200') === a.ban && luc('2026-12-31-1501') === b.ban, 'đổi thời hạn nhiều lần trong ngày làm lẫn bản chính sách', [a.ban, b.ban, b2.ban, c.ban]);
  /* Đọc file của admin app: cụt, lạ thì báo, không chạy mã, không lấy bài học */
  const XB = require('./app-xuat-ban.js'), tach = (t) => { try { return XB.tach(t); } catch (e) { return null; } }, t = 'window.ITTS_CONTENT_ID = 9;\nwindow.ITTS_CONTENT = {"GOAL":{"a":1},"SESSIONS":[1]};\nwindow.ITTS_BAI = {};';
  ok(tach(t).id === 9 && tach(t).data.GOAL && !tach(t).data.SESSIONS && !tach(t.slice(0, 50)) && !tach('<html>') && !tach('window.ITTS_CONTENT = {"a":window.x};') && tach('window.ITTS_CONTENT = {};').id === 0, 'đọc bản admin app xuất bản sai');
  ok(!XB.DUOC('http://thetutors.edu.vn') && !XB.DUOC('https://thetutors.edu.vn.xau.com') && !XB.DUOC('https://a@thetutors.edu.vn') && XB.DUOC(XB.GOC), 'địa chỉ admin app phải thuộc tên miền của trung tâm');
}
function run(log = console.log) {
  let fail = 0; const ok = (d, t, x) => { if (d) return; fail++; log('FAIL nối giá: ' + t + (x ? '\n       ' + [].concat(x).slice(0, 10).join('\n       ') : '')); };
  const render = require('./render.js'), W = { App: {} }; new Function('window', doc('assets/js/goal-calc.js'))(W); const k1 = W.App, C = JSON.parse(doc('src/noi-dung.json')), D0 = JSON.parse(doc('src/app-data.json')), D = JSON.parse(doc('src/app-data.json'));
  const dung = (d) => render(JSON.parse(JSON.stringify(C)), d, { V: '1', today: '2026-12-31', clips: [], phim: {}, hashes: {}, k1 });
  /* Mỗi giá cộng thêm 1.000đ tới 9.000đ lẻ, nên không số nào trùng số cũ */
  const G = D.goal.G, T = D.ban.tutor, U = D.ban.units || {}, le = (n) => (n ? n + 7300 : n);
  Object.keys(G.mTable || {}).forEach((e) => { G.mTable[e] = G.mTable[e].map(le); }); Object.keys(G.mPrice || {}).forEach((e) => { G.mPrice[e] = le(G.mPrice[e]); });
  [U, G.mu, (D.goal.D || {}).MENTOR_UNITS].forEach((u) => u && ['day', 'month'].forEach((k) => { if (u[k]) { u[k].table = (u[k].table || []).map(le); u[k].price = le(u[k].price); } }));
  ((D.mentor || {}).rows || []).forEach((r) => { r.price = le(r.price); }); if ((D.goal.D || {}).MENTOR_PRICE) { const M = D.goal.D.MENTOR_PRICE; Object.keys(M).forEach((k) => { if (typeof M[k] === 'number') M[k] = le(M[k]); }); }
  if (T) { T.gia = T.gia.map((r) => Object.assign({}, r, { mentor: le(r.mentor), gv: le(r.gv) })); }
  D.mentorRoom.slots = [{ name: 'Tối', from: '19:15', to: '21:45' }]; D.mentorRoom.turnMins = 13; D.mentorRoom.validMonths = 8; D.pay = { bankName: 'Ngân hàng Thử', accountNo: '123123123' }; D.contact = Object.assign({}, D.contact, { hotline: '0900 111 222', zalo: '0900 333 444' });
  D.han = Object.assign({}, D.han, { phutBuoi: 55, buoiMax: 23, hanBuoi: 9, doiGio: 47, hoanThang: 4, hoanNgay: 5, doiNgay: 11, doiBai: 6, luuNgay: 41, duoiHoan: '1 tháng, 2 tháng, 3 tháng' });
  const cu = dung(D0), moi = dung(D), gop = (r) => Object.fromEntries(Object.entries(r.pages).filter(([f]) => /\.html$/.test(f)).map(([f, h]) => [f, chu(h)])), A = gop(cu), B = gop(moi);
  /* Số cũ: giá trong bảng giá, giờ trực, số máy, số tài khoản */
  const g0 = D0.goal.G, gia = [...new Set([...Object.values(g0.mTable || {}).flat(), ...['day', 'month'].flatMap((k) => ((D0.ban.units || {})[k] || {}).table || []), ...((D0.ban.tutor || {}).gia || []).flatMap((r) => [r.mentor, r.gv])].filter(Boolean))].map(tien);
  const so = [...(D0.mentorRoom.slots || []).map((x) => x.from), D0.pay.accountNo, D0.contact.hotline, D0.contact.zalo].filter(Boolean), sot = [];
  Object.entries(B).forEach(([f, t]) => { gia.concat(so).forEach((x) => { for (let i = t.indexOf(x); i >= 0; i = t.indexOf(x, i + 1)) if (!/[\d.]/.test(t[i - 1] || '')) { sot.push(`${f}: …${t.slice(Math.max(0, i - 40), i + x.length + 12)}…`); break; } }); });
  ok(!sot.length, 'đổi giá ở admin app mà trang vẫn hiện số cũ (đang chép tay, thay bằng biến lấy từ app)', sot);
  { const may = [D0.contact.hotline, D0.contact.zalo].map((x) => String(x || '').replace(/\D/g, '')).filter(Boolean), L = []; Object.entries(moi.pages).forEach(([f, h]) => { if (!/\.html$/.test(f)) return; may.forEach((x) => { const i = h.search(new RegExp('(tel:|zalo\\.me/)(\\+84|0)' + x.replace(/^0/, ''))); if (i >= 0) L.push(`${f}: ${h.slice(i, i + 40)}`); }); });
    ok(!L.length, 'đổi hotline, Zalo ở admin app mà nút gọi, nút Zalo vẫn số cũ', L); }
  /* Trang bán hàng phải còn hiện giá sau khi thiết kế lại */
  const mot = tien(G.mTable.VSTEP[0]); ['index.html', 'vstep/index.html', 'aptis/index.html'].filter((f) => B[f]).forEach((f) => ok(B[f].includes(mot), f + ' không còn hiện giá 1 tháng lấy từ app', mot));
  const P = moi.policies.pages.map((p) => chu(p.html)).join(' ');
  [['tài khoản nhận tiền', '123123123'], ['giờ trực Mentor', '19:15 đến 21:45'], ['mỗi buổi mấy phút', 'mỗi buổi 55 phút'], ['số buổi mua', '1 đến 23 buổi'], ['hạn dùng buổi', '9 tháng'], ['dời lịch', '47 giờ'], ['hoàn tiền từ mấy tháng', 'Gói từ 4 tháng'], ['báo hoàn tiền', 'trong 5 ngày'], ['đổi gói', 'trong 11 ngày'], ['đổi gói, số bài', 'quá 6 bài'], ['bảo lưu', '41 ngày'], ['Mentor theo ngày', 'Dùng trong 8 tháng'], ['giá 1 buổi', tien(T.gia[0].gv)]].forEach(([t, x]) => ok(P.includes(x), `chính sách không theo app: ${t}`, x));
  ok(Object.keys(A).length === Object.keys(B).length, 'đổi giá làm mất trang');
  /* Chữ sửa trong Quản trị web cũng không được gõ thẳng giá, giờ trực */
  const tay = []; const di = (x, k) => { if (typeof x === 'string') { const m = x.match(/\b\d{2,3}(?:\.\d{3})+ ?(?:đ|đồng)|\b\d{2,4}k\b|\b1[5-9]:00\b|\b2[0-2]:00\b/); if (m && !/\.game\./.test(k) /* câu hỏi tiếng Anh */) tay.push(`${k}: ${m[0]} trong "${x.slice(Math.max(0, m.index - 30), m.index + 30)}"`); } else if (x && typeof x === 'object') Object.entries(x).forEach(([a, b]) => di(b, k ? k + '.' + a : a)); }; di(C, '');
  ok(!tay.length, 'chữ trong Quản trị web gõ thẳng giá hay giờ (dùng biến {gia1}, {giaThang}, {mentorHours}...)', tay);
  /* Bảng giá của sale (/ban-gia/): giá niêm yết đọc file này, chỉ để xem */
  const NOI = require('./noi-gia.js'), N = JSON.parse(doc('assets/data/gia-niem-yet.json')), X = doc('ban-gia/xem.js');
  ok(JSON.stringify(N) === JSON.stringify(NOI.giaNiemYet(D0, k1, dung(Object.assign({}, D0, { bienGiu: NOI.tinhBien(JSON.parse(doc('src/chinh-sach-bien.json')), cu.policies.bien).giu })).policies.bien)), 'gia-niem-yet.json (bảng giá của sale) khác giá app, chạy lại build.js');
  ok(/gia-niem-yet\.json/.test(X) && !/\b\d{2,3}(?:\.\d{3}|000)\b/.test(X.replace(/setTimeout\([^)]*\)|timeout\(\d+\)|maxLength = \d+|1000/g, '').replace(/\/\*[\s\S]*?\*\/|'[^']*ví dụ[^']*'/g, '').replace(/, \d+000\)/g, '')), 'ban-gia/xem.js phải đọc giá niêm yết từ gia-niem-yet.json, không gõ số');
  /* Khối vẽ bằng JS đọc JSON nhúng trong trang */
  { const bang = [...Object.values(g0.mTable), ((D0.ban.units || {}).month || {}).table, ((D0.ban.units || {}).day || {}).table].filter((x) => x && x.length > 2).map((x) => JSON.stringify(x).slice(1, -1)), L = []; Object.entries(moi.pages).forEach(([f, h]) => { if (/\.html$/.test(f)) bang.forEach((x) => { if (h.includes(x)) L.push(`${f}: ${x.slice(0, 40)}`); }); }); ok(!L.length, 'dữ liệu nhúng trong trang còn bảng giá cũ', L); }
  bien(ok, { D0, dung, k1, NOI });
  if (!fail) log(`✓ Nối giá: đổi thử mọi giá, giờ trực, thời hạn, tài khoản, số máy thì cả ${Object.keys(B).length} trang đều theo, không còn số chép tay`);
  return { fail };
}
module.exports = { run };
if (require.main === module) process.exit(run().fail ? 1 : 0);
