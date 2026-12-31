/* Tài trợ thành viên (luồng [afi], mô hình và bảng quyền: docs/luong/tai-tro.md): máy chủ giữ DANH SÁCH MÃ DUY NHẤT, web và app cùng hỏi ở đây.
   Chuyển từ Google Sheet của app (scripts/apps-script/afi.gs) sang ngày 22/12/2026.

   T trường · C câu lạc bộ · L trưởng nhóm (người) · A phân công (người nào phụ trách câu lạc bộ nào, từ lúc nào đến lúc nào) · P đợt tài trợ · G mã.
   Ba vai:
   - Quản trị: POST /api/tai-tro/quan-tri, cần phiên Quản trị web vai trò Quản trị (server/app.js kiểm).
   - Trưởng nhóm: POST /api/tai-tro kèm tok (mã TN-...). Máy chủ chỉ giữ bản băm. Chỉ đọc được câu lạc bộ mình đang phụ trách.
   - Thành viên: POST /api/tai-tro kèm mã TV-... Kích hoạt trên web (hold): giữ mã cho một số điện thoại và khóa đã chọn; tạo tài khoản trên app xong (act) thì mới tính là đã dùng.

   Tham số giữ như máy chủ cũ (action=mentor_afi_<việc>) để app đang mở không phải đổi cách gọi.
   Mọi thay đổi chạy trong một giao dịch có khóa chung (pg_advisory_xact_lock) nên hai người bấm cùng lúc không vượt trần, không dùng trùng mã. */
const crypto = require('crypto');
const db = require('./db');

const LOCK = 724601, BATCH = 50, ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', DAY = 864e5, HOLD = 3 * DAY;
const SHEET = process.env.SHEET_API || 'https://script.google.com/macros/s/AKfycbyb1NDmhkjAStIghZ2erJeifrQPQtnjHZua6WvPskKqfblc41vWR8cm_XHBYREFnGvUlg/exec'; /* máy chủ cũ, địa chỉ công khai (có trong app) */
const err = (error, more) => Object.assign({ ok: false, error }, more);
const str = (v, n) => String(v == null ? '' : v).replace(/[<>\u0000]/g, '').trim().slice(0, n);
const int = (v, a, b, d) => { v = Math.round(+v); return isNaN(v) ? d : Math.max(a, Math.min(b, v)); };
const dayOf = (v) => { v = String(v || '').trim(); return /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v)) ? v : ''; };
const endOf = (d) => (d ? Date.parse(d + 'T23:59:59+07:00') : 0);
const phoneOf = (v) => { let d = String(v || '').replace(/\D/g, ''); if (/^84\d{9}$/.test(d)) d = '0' + d.slice(2); return /^0\d{9}$/.test(d) ? d : ''; };
const rand = (n) => { let s = ''; for (let i = 0; i < n; i++) s += ABC[crypto.randomInt(ABC.length)]; return s; };
const codeOf = (v) => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^TV/, '');
const sha = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const tokHash = (t) => sha('itts-mt|afi|' + t), devHash = (d) => (String(d || '').length < 16 ? '' : sha(String(d))); /* cùng cách băm với máy chủ cũ */
const json = (v) => { if (v && typeof v === 'object') return v; try { return JSON.parse(v || 'null'); } catch (e) { return null; } };
const tokIn = (v) => { const t = String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return /^TN[A-Z0-9]{12}$/.test(t) ? 'TN-' + t.slice(2, 6) + '-' + t.slice(6, 10) + '-' + t.slice(10) : String(v || '').trim().toUpperCase(); };
const newTok = () => { const s = rand(12); return 'TN-' + s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8); };
const pkOf = (v) => { v = String(v || ''); return /^[a-z0-9]{4,16}$/.test(v) ? v : ''; };
const get = (L, id) => L.find((x) => x.id === id);
const clone = (o) => JSON.parse(JSON.stringify(o));
const nameKey = (s) => String(s).toLowerCase().replace(/\s+/g, ' ').trim();

/* ---------- Trạng thái mã ----------
   new: chưa kích hoạt · claim: đã nhận mức giảm, chưa trả phần còn lại · act: đã mở khóa · exp: quá hạn mà chưa dùng · off: đã thu hồi.
   held (trong khi còn là new): đã giữ cho một số điện thoại. acc: số đó đã tạo tài khoản. Chưa tạo tài khoản mà quá 3 ngày thì mã tự nhả cho người khác dùng */
const st = (g, now) => { if (g.offAt) return 'off'; if (g.actAt && (g.snap.pct >= 100 || g.paidAt)) return 'act'; if (g.snap.until && now > g.snap.until) return 'exp'; return g.actAt ? 'claim' : 'new'; };
const held = (g, now) => !!g.held && !g.actAt && (!!g.acc || now < g.held + HOLD);
const bound = (g, now) => (g.ph && (g.actAt || !g.held || held(g, now)) ? g.ph : ''); /* số điện thoại đang giữ mã này */
const free = (g, now) => st(g, now) === 'new' && !held(g, now);
const own = (g) => g.o || g.l; /* người đang giữ mã (tính vào trần của họ); bàn giao thì đổi o, l vẫn là người đã cấp */
/* Người nhận mức giảm mà trả tiền trễ vẫn được mở khóa, nên quá hạn vẫn tính vào trần cho tới khi thu hồi */
const live = (g, now) => !g.offAt && (!!g.actAt || st(g, now) === 'new');
const used = (D, q, now) => D.G.filter((g) => g.p === q.p && (!q.l || own(g) === q.l) && (!q.c || g.cl === q.c) && live(g, now)).length;

/* ---------- Gói của một mã ----------
   Gói = khóa (cids), số tháng, add-on kèm theo: [{ k, n, gia }]. k: md ngày Mentor, mm tháng Mentor, m1 buổi Mentor 1-1, g1 buổi Giáo viên 1-1 (cùng tiền tố với app).
   gia: giá trị tính bằng đồng, Quản trị web điền theo bảng giá của app lúc lưu và sửa được; chép vào mã lúc lấy nên giá đổi sau này không làm đổi mã cũ */
const ADD = { md: 60, mm: 24, m1: 60, g1: 60 };
const addIn = (L) => Object.keys(ADD).map((k) => { const x = (Array.isArray(L) ? L : []).find((y) => y && y.k === k), n = x ? int(x.n, 0, ADD[k], 0) : 0; return n ? { k, n, gia: int(x.gia, 0, 1e9, 0) } : null; }).filter(Boolean);
const addOf = (o) => (o && o.add) || [];
/* Đổi gói của một mã. Mã đã có người nhận hay đang giữ số thì chỉ thêm, không bớt. Mã giảm một phần đã nhận thì chỉ thêm add-on: thêm khóa, tháng là đổi số tiền học viên phải trả */
function setGoi(D, g, v, now) {
  const s0 = st(g, now); if (/^(off|exp)$/.test(s0)) return 'Mã đã thu hồi hoặc hết hạn nên không đổi gói được.';
  const had = cidsOf(g), cids = [...new Set((Array.isArray(v.cids) ? v.cids : had).map(String).filter((c) => /^[\w-]{1,40}$/.test(c)))].filter((c) => onCids(D, [c]).length || had.includes(c) || g.snap.cids.includes(c)).slice(0, 30), months = int(v.months, 1, 36, g.snap.months), add = addIn(v.add), old = addOf(g.snap);
  if (!cids.length) return 'Chọn ít nhất một khóa.';
  if (g.actAt || held(g, now)) { if (g.actAt && g.snap.pct < 100 && (months !== g.snap.months || had.length !== cids.length || had.some((c) => !cids.includes(c)))) return 'Mã giảm một phần đã có người nhận nên chỉ thêm được phần kèm theo. Muốn thêm khóa hay tháng thì cấp mã mới.'; if (had.some((c) => !cids.includes(c)) || months < g.snap.months || old.some((x) => ((add.find((y) => y.k === x.k) || {}).n || 0) < x.n)) return 'Học viên đã nhận gói này nên chỉ thêm được, không bớt. Muốn bỏ thì thu hồi mã.'; }
  const same = cids.slice().sort().join() === g.snap.cids.slice().sort().join(); if (!same || g.pick) { g.snap.pick = same && !g.pick ? g.snap.pick : 'all'; } if (g.pick) g.pick = cids.slice(); else if (g.want && !cids.includes(g.want)) g.want = cids[0];
  Object.assign(g.snap, { cids, months, add }); g.v = (g.v || 0) + 1; return '';
}

/* ---------- Đợt, trần, phân công ---------- */
const EX0 = ['VSTEP', 'APTIS'];
const exams = (D) => (Array.isArray(D.S.exams) && D.S.exams.length ? D.S.exams : EX0);
const exOf = (cid) => String(cid).replace(/^lt-/, '').split('-')[0].toUpperCase();
const onCids = (D, cids) => (cids || []).filter((c) => exams(D).includes(exOf(c)));
const cidsOf = (g) => g.pick || g.snap.cids;
const noEx = (cids) => 'Đợt này không tặng ' + [...new Set(cids.map(exOf))].join(', ') + '.';
const shut = (D, p, now) => (!p.on ? 'Đợt này đang tạm dừng cấp mã.' : p.from && now < Date.parse(p.from + 'T00:00:00+07:00') ? 'Đợt này chưa tới ngày bắt đầu.' : p.to && now > endOf(p.to) ? 'Đợt này đã kết thúc.' : !onCids(D, p.cids).length ? noEx(p.cids) : '');
const fits = (p, c) => !!c && ((p.ts || []).length ? p.ts.includes(c.t) : !DEMO[c.t]); /* đợt "mọi trường" không tính trường demo, để xóa demo không đụng đợt thật */
const isOn = (a, now) => a.from <= now && (!a.to || now < a.to);
const clubsOf = (D, lid, now) => D.C.filter((c) => D.A.some((a) => a.l === lid && a.c === c.id && isOn(a, now)));
const clubShut = (D, c) => { const t = get(D.T, c.t); return !c.on ? 'Nơi này đang tạm ngừng lấy mã.' : t && !t.on ? 'Đơn vị này đang tạm ngừng lấy mã.' : ''; };
/* Còn lấy được bao nhiêu mã: mức nhỏ nhất của trần người, giới hạn câu lạc bộ, trần cả đợt (hai cái sau trống là không giới hạn) */
const leftOf = (D, l, c, p, now) => { if (!fits(p, c)) return 0; let n = ((l.caps || {})[p.id] || 0) - used(D, { p: p.id, l: l.id }, now); const m = (c.caps || {})[p.id];
  if (m > 0) n = Math.min(n, m - used(D, { p: p.id, c: c.id }, now)); if (p.cap) n = Math.min(n, p.cap - used(D, { p: p.id }, now)); return Math.max(0, n); };
const choose = (g) => g.snap.pick === 'one' && !g.pick && cidsOf(g).length > 1;
const grantOut = (g, now) => { const h = held(g, now); return { heldTo: h && !g.acc ? g.held + HOLD : 0, id: g.id, c: g.c, l: g.l, o: own(g), cl: g.cl, p: g.p, n: g.n || '', ph: bound(g, now), nt: g.nt || '', sent: g.sent ? 1 : 0, at: g.at, st: st(g, now), until: g.snap.until, actAt: g.actAt || 0, paidAt: g.paidAt || 0, offAt: g.offAt || 0, pct: g.snap.pct, months: g.snap.months,
  cids: h && g.want ? [g.want] : cidsOf(g), one: choose(g) && !(h && g.want), held: h ? 1 : 0, acc: h && g.acc ? 1 : 0, offBy: g.offBy ? (g.offBy === 'admin' ? 'admin' : 'lead') : '', ord: g.ord || '', devs: (g.devs || []).length, maxDevs: g.snap.devs, add: addOf(g.snap), v: g.v || 0 }; };
/* Tên hiện cho người nhận mã: kèm trường, để không nhầm với câu lạc bộ trùng tên ở trường khác */
const fullName = (D, c) => { const t = c && get(D.T, c.t), s = t && t.id !== 'khac' ? t.name.replace(/^(Trường )?Đại học /i, 'ĐH ') : ''; return !c ? '' : t && t.tt ? t.name /* trung tâm tặng học viên của mình: voucher chỉ ghi tên trung tâm, không ghi phòng */ : !s || c.name.includes(s) ? c.name : c.name + ' - ' + s; };
/* Người mở mã thấy: không có họ tên, số điện thoại, chỉ 3 số cuối. ve: đúng vé của người đã kích hoạt trên web thì trả thêm số điện thoại, khóa đã chọn để app điền sẵn */
const isVe = (g, ve) => !!ve && !!g.ve && g.ve === sha(ve);
const memberOut = (D, g, dev, now, ve) => { const c = get(D.C, g.cl) || {}, p = get(D.P, g.p) || {};
  return Object.assign({ code: g.c, st: st(g, now), any: !!DEMO[c.t] || (c.t === ITTS.id && !!D.S.itts_mo), club: fullName(D, get(D.C, g.cl)), prog: p.name || '', note: p.note || '', pct: g.snap.pct, cids: cidsOf(g), pick: g.snap.pick, got: g.pick || null, months: g.snap.months, add: addOf(g.snap), v: g.v || 0, until: g.snap.until || 0, held: held(g, now) ? 1 : 0, acc: held(g, now) && g.acc ? 1 : 0,
    tail: bound(g, now).slice(-3), mine: !!dev && (g.devs || []).includes(dev), devs: (g.devs || []).length, maxDevs: g.snap.devs, start: g.snap.pct >= 100 ? g.actAt || 0 : g.paidAt || 0 }, isVe(g, ve) && !g.actAt ? { ve: 1, ph: g.ph || '', want: g.want || '' } : {}); };

/* ---------- Hai trường có sẵn (anh dặn 22/12/2026: "2 trường demo đi cho dễ: Văn Hiến, Văn Lang") ----------
   Chạy đúng như thật. Tên người, số điện thoại đều đặt ra. Mã trưởng nhóm đầu tiên của mỗi trường cố ý để lộ (nút bấm là điền),
   nên phải xóa hai trường này trước khi mở bán: Quản trị web › Tài trợ thành viên › Cài đặt.
   Văn Hiến: mỗi câu lạc bộ một người. Văn Lang: Linh phụ trách hai câu lạc bộ, câu lạc bộ Tiếng Anh có hai người.
   C [mã, tên] · L [mã, tên, trần, [câu lạc bộ]] · G [câu lạc bộ, người cấp, tên người nhận, phát cách đây mấy ngày, V/A đã kích hoạt | new đã gửi | moi chưa gửi | giu đang tạo tài khoản | acc có tài khoản, chưa chọn khóa | off thu hồi, ghi chú].
   G2: phần thêm 23/12/2026 cho trang trưởng nhóm có đủ mọi tình huống (hết hạn học, sắp hết hạn học, mã sắp hết hạn, mã hết hạn...) */
const DOT = 'Suất học VSTEP, APTIS 2026';
const DEMO = {
  'van-hien': { add: [{ k: 'md', n: 3, gia: 320000 }], name: 'Đại học Văn Hiến', tok: 'TN-SMVH-2026-SAOM', ph: '09000001', C: [['vh-c-saomai', 'Câu lạc bộ tiếng Anh Sao Mai'], ['vh-c-dulich', 'Khoa Du lịch'], ['vh-c-hoisv', 'Hội Sinh viên']],
    L: [['vh-saomai', 'Nguyễn Hoàng Nam', 50, [0]], ['vh-dulich', 'Trần Bảo Ngọc', 15, [1]], ['vh-hoisv', 'Lê Quốc Huy', 10, [2]]],
    G: [[0, 0, 'Phạm Gia Hân', 24, 'V', 'đợt 1'], [0, 0, 'Võ Minh Khôi', 24, 'V', 'đợt 1'], [0, 0, 'Đặng Thảo Vy', 24, 'A', 'đợt 1'], [0, 0, 'Hồ Ngọc Mai', 24, 'A', 'đợt 1'], [0, 0, '', 28, 'new', 'đợt 1'], [0, 0, '', 40, 'new', 'đợt 1'], [0, 0, '', 20, 'off', 'gửi nhầm'], [0, 0, 'Đỗ Quang Vinh', 6, 'V', 'đợt 2'], [0, 0, 'Lý Kim Ngân', 6, 'A', 'đợt 2'], [0, 0, '', 6, 'new', 'đợt 2'], [0, 0, '', 6, 'new', 'đợt 2'],
      [1, 1, 'Mai Phương Anh', 12, 'V', 'năm nhất'], [1, 1, 'Cao Thành Đạt', 12, 'A', 'năm nhất'], [1, 1, '', 3, 'new', ''], [1, 1, '', 3, 'new', '']],
    G2: [[0, 0, 'Bùi Thanh Tâm', 196, 'V', 'đợt tháng 6'], [0, 0, 'Phan Nhật Linh', 190, 'A', 'đợt tháng 6'], [0, 0, 'Trương Gia Bảo', 172, 'V', 'đợt tháng 7'], [0, 0, 'Nguyễn Thu Hà', 60, 'A', 'đợt tháng 10'], [0, 0, 'Lê Anh Tuấn', 60, 'V', 'đợt tháng 10'], [0, 0, '', 45, 'new', 'đợt tháng 11'], [0, 0, '', 45, 'new', 'đợt tháng 11'], [0, 0, '', 28, 'new', 'đợt 1'], [0, 0, '', 28, 'new', 'đợt 1'], [0, 0, '', 5, 'off', 'đã nghỉ câu lạc bộ'],
      [0, 0, 'Huỳnh Mỹ Linh', 3, 'V', 'đợt 3'], [0, 0, 'Đoàn Khánh An', 2, 'A', 'đợt 3'], [0, 0, '', 2, 'new', 'đợt 3'], [0, 0, '', 2, 'new', 'đợt 3'], [0, 0, 'Tạ Minh Nhật', 1, 'acc', 'đợt 3'], [0, 0, '', 1, 'giu', 'đợt 3'], [0, 0, '', 0, 'moi', 'đợt 3'], [0, 0, '', 0, 'moi', 'đợt 3'], [0, 0, '', 0, 'moi', 'đợt 3'],
      [1, 1, '', 40, 'new', 'ngày hội'], [1, 1, 'Giang Bảo Châu', 7, 'V', 'năm hai'], [2, 2, 'Kiều Đức Long', 9, 'V', 'ban truyền thông'], [2, 2, '', 9, 'new', 'ban truyền thông'], [2, 2, '', 0, 'moi', '']] },
  'van-lang': { name: 'Đại học Văn Lang', tok: 'TN-VLUV-2026-CLBA', ph: '09000002', C: [['vl-c-anh', 'Câu lạc bộ Tiếng Anh'], ['vl-c-tn', 'Câu lạc bộ Tình nguyện'], ['vl-c-hoisv', 'Hội Sinh viên']],
    L: [['vl-linh', 'Phan Khánh Linh', 50, [0, 1]], ['vl-minh', 'Dương Nhật Minh', 15, [0]], ['vl-thu', 'Đinh Anh Thư', 20, [2]]],
    G: [[0, 0, 'Lâm Bảo Trân', 15, 'V', 'đợt 1'], [0, 0, 'Ngô Đức Thịnh', 15, 'A', 'đợt 1'], [0, 0, '', 15, 'new', 'đợt 1'], [0, 0, '', 4, 'new', 'đợt 2'], [0, 0, '', 9, 'off', 'gửi nhầm'], [0, 1, 'Tô Hà My', 13, 'V', 'năm nhất'], [0, 1, '', 5, 'new', 'năm nhất'], [0, 1, '', 5, 'new', 'năm nhất'],
      [1, 0, 'Trịnh Gia Bảo', 8, 'A', 'mùa hè xanh'], [1, 0, '', 8, 'new', 'mùa hè xanh'], [1, 0, '', 8, 'new', 'mùa hè xanh'], [2, 2, 'Vũ Thiên Ân', 10, 'V', 'ngày hội'], [2, 2, 'Châu Mỹ Duyên', 10, 'A', 'ngày hội'], [2, 2, '', 10, 'new', 'ngày hội'], [2, 2, '', 2, 'new', '']],
    G2: [[0, 0, 'Đỗ Phương Uyên', 188, 'V', 'đợt tháng 6'], [0, 0, 'Hà Quốc Đạt', 45, 'A', 'đợt tháng 11'], [0, 0, '', 38, 'new', 'đợt tháng 11'], [0, 0, '', 28, 'new', 'đợt 1'], [0, 0, 'Lương Gia Huy', 4, 'V', 'đợt 2'], [0, 0, '', 1, 'giu', 'đợt 2'], [0, 0, '', 0, 'moi', 'đợt 3'], [0, 0, '', 0, 'moi', 'đợt 3'], [0, 1, '', 36, 'new', 'năm nhất'], [0, 1, 'Thái Ngọc Hân', 6, 'A', 'năm nhất'],
      [1, 0, '', 35, 'new', 'mùa hè xanh'], [1, 0, 'Quách Minh Thư', 20, 'V', 'mùa hè xanh'], [1, 0, 'Ngụy Hoài Nam', 3, 'A', 'tiếp sức mùa thi'], [1, 0, 'Đinh Tường Vy', 1, 'acc', 'tiếp sức mùa thi'], [1, 0, '', 0, 'moi', 'tiếp sức mùa thi'], [2, 2, '', 37, 'new', 'ngày hội'], [2, 2, 'Tăng Hải Yến', 5, 'V', 'ngày hội']] }
};
/* ITTs: Trưởng Phòng Tư vấn của trung tâm tặng khóa cho học viên của mình (anh giao 23/12/2026). Đơn vị DÙNG THẬT, không có dữ liệu đặt ra, giữ lại khi mở bán: sửa, xóa như mọi đơn vị khác.
   Đang trong lúc xem thử nên mã trưởng nhóm cũng hiện ở nút bấm là điền. Tạo mã mới ở Quản trị web là mã này hết dùng và nút tự mất (cài đặt itts_mo = 0) */
const ITTS = { id: 'itts', name: 'IELTS The Tutors', nut: 'ITTs', tok: 'TN-ITTS-2026-TUVA', clb: 'Phòng Tư vấn', lead: 'Trưởng Phòng Tư vấn', suat: 100, cids: ['lt-VSTEP', 'lt-APTIS'] };
const ittsMo = (D, l) => !!l && !!D.S.itts_mo && l.h === tokHash(ITTS.tok);
function seedItts(D, now) {
  const id = ITTS.id, cl = 'itts-c-tuvan', lid = 'itts-tuvan'; if (get(D.T, id)) return;
  D.add('T', { id, at: now, name: ITTS.name, on: true, tt: 1 }); D.add('C', { id: cl, at: now, t: id, name: ITTS.clb, on: true, caps: {} });
  D.add('P', { id, at: now, name: 'Tặng học viên', on: true, ts: [id], pct: 100, cids: ITTS.cids, pick: 'all', months: 6, codeDays: 30, devs: 3, cap: 0, from: '', to: '', note: '' });
  D.add('L', { id: lid, at: now, name: ITTS.lead, phone: '', on: true, vn: 0, vdue: '', caps: { [id]: ITTS.suat }, ...(ITTS.tok ? { tok: ITTS.tok } : {}), h: tokHash(ITTS.tok || newTok()), tokAt: now }); D.add('A', { id: 'a-' + lid, l: lid, c: cl, from: now, to: 0 }); D.set('itts_mo', ITTS.tok ? 1 : 0); /* tok trống: phải tạo mã trong Quản trị web mới đăng nhập được */
}
const demoTok = (l) => Object.keys(DEMO).find((id) => l && l.tok === DEMO[id].tok);
function seed(D, id, now) {
  const X = DEMO[id]; if (!X || (get(D.T, id) && D.S['seed_' + id] !== 0)) return; const add = (k, x) => { if (!get(D[k], x.id)) D.add(k, x); }; /* xóa rồi tạo lại mà còn dữ liệu thật thì chỉ thêm phần thiếu */
  add('T', { id, at: now, name: X.name, on: true });
  const P = { id, at: now, name: DOT, on: true, ts: [id], pct: 100, cids: exams(D).map((e) => 'lt-' + e), pick: exams(D).length > 1 ? 'one' : 'all', months: 6, codeDays: 30, devs: 3, cap: 0, from: '', to: '', note: '', add: clone(X.add || []) }; P.demo = 1; add('P', P);
  X.C.forEach((v) => add('C', { id: v[0], at: now, t: id, name: v[1], on: true, caps: {}, demo: 1 }));
  X.L.forEach((v, i) => { const t = i ? newTok() : X.tok; add('L', { id: v[0], at: now, name: v[1], phone: '', on: true, vn: 0, vdue: '', caps: { [id]: v[2] }, tok: t, h: tokHash(t), tokAt: now, demo: id }); v[3].forEach((c) => add('A', { id: 'a-' + v[0] + c, l: v[0], c: X.C[c][0], from: now - 200 * DAY, to: 0 })); });
  seedG(D, id, X.G.concat(X.G2), 0, now);
}
/* Mã demo chưa ai đụng tới thì mỗi ngày dời mốc theo ngày thật, để trang luôn có đủ tình huống (sắp hết hạn, đang tạo tài khoản...). Có người dùng, gửi, thu hồi thì dấu khác đi, không dời nữa */
const dauMau = (g) => [g.l, g.cl, g.ph || '', g.n || '', g.actAt ? 1 : 0, g.sent ? 1 : 0, g.offAt ? 1 : 0, g.acc ? 1 : 0, g.want || '', (g.devs || []).join()].join('|');
const ngayVN = (t) => Math.floor((t + 7 * 36e5) / DAY);
function doiMau(D, n) {
  if (n > 0) D.G.filter((g) => g.demo && g.mau && g.mau === dauMau(g)).forEach((g) => { ['at', 'sent', 'actAt', 'offAt', 'held'].forEach((k) => { if (g[k]) g[k] += n * DAY; }); g.snap.until += n * DAY; D.save('G', g); });
}
/* Văn Hiến chuyển từ Google Sheet sang có mã câu lạc bộ dạng c-<trưởng nhóm> */
const clbDemo = (D, id, v) => { const X = DEMO[id], a = X.C[v[0]][0], b = 'c-' + X.L[v[1]][0]; return get(D.C, a) ? a : get(D.C, b) ? b : ''; };
function seedG(D, id, L, i0, now) {
  const X = DEMO[id], P = get(D.P, id); if (!P) return;
  L.forEach((v, k) => { const i = i0 + k, c = newCode(), at = now - v[3] * DAY - (99 - i) * 6e4;
    const g = { id: 'g' + c.toLowerCase(), c, l: X.L[v[1]][0], cl: clbDemo(D, id, v), p: id, n: v[2], ph: v[2] ? X.ph + (10 + i) : '', nt: v[5], rid: '', at, sent: v[4] === 'moi' ? 0 : at, demo: 1, snap: { pct: 100, cids: P.cids, pick: P.pick, months: 6, devs: 3, until: at + 30 * DAY, add: clone(addOf(P)) } };
    if (/^[VA]$/.test(v[4])) { g.actAt = at + 6e7; g.pick = [v[4] === 'V' ? 'lt-VSTEP' : 'lt-APTIS']; g.devs = [id + i]; } if (v[4] === 'off') { g.offAt = at + DAY; g.offBy = g.l; } if (/^(giu|acc)$/.test(v[4])) { g.ph = X.ph + (10 + i); g.held = now - 36e5; if (v[4] === 'acc') g.acc = 1; else g.want = P.cids[0]; } g.mau = dauMau(g); D.add('G', g); });
}
/* Trường demo tạo trước 23/12/2026: thêm phần G2, chạy một lần. Chỉ thêm khi câu lạc bộ, trưởng nhóm demo còn nguyên; mã đang có không đổi trạng thái */
function seedThem(D, id, now) {
  const X = DEMO[id]; if (!get(D.P, id)) return;
  D.G.filter((g) => g.demo && g.p === id && g.sent === g.at && !g.mau && !g.held && !g.ph === !g.actAt && (!g.actAt || g.actAt === g.at + 6e7)).forEach((g) => { g.mau = dauMau(g); D.save('G', g); }); /* mã demo cũ còn nguyên cũng dời ngày theo */
  seedG(D, id, X.G2.filter((v) => clbDemo(D, id, v) && get(D.L, X.L[v[1]][0])), X.G.length, now);
  X.L.forEach((v) => { const l = get(D.L, v[0]); if (l && (l.caps[id] || 0) < v[2]) { l.caps[id] = v[2]; D.save('L', l); } D.A.filter((a) => [''].concat(v[3]).some((c) => a.id === 'a-' + v[0] + c) && !a.to && a.from > now - 200 * DAY).forEach((a) => { a.from = now - 200 * DAY; D.save('A', a); }); });
}
/* 30/12/2026: đợt demo Văn Hiến kèm 3 ngày Mentor để xem gói có add-on. Chỉ đổi đợt chưa đặt add-on và mã demo chưa ai đụng */
function seedAdd(D, id) { const X = DEMO[id], P = get(D.P, id); if (!P || !X.add || P.add) return; P.add = clone(X.add); D.save('P', P); D.G.filter((g) => g.demo && g.p === id && g.mau && g.mau === dauMau(g) && !g.snap.add).forEach((g) => { g.snap.add = clone(X.add); D.save('G', g); }); }
/* Xóa dữ liệu demo của một trường: CHỈ bản ghi mang dấu demo (đặt lúc tạo, và trên mọi mã do trưởng nhóm demo lấy). Câu lạc bộ, người, mã thật lỡ tạo trong trường này thì giữ nguyên, trường cũng ở lại.
   Mã đã kích hoạt ghi vào gone để app trên máy đã dùng thử đóng khóa */
function seedDel(D, id) {
  D.backup(); const cs = D.C.filter((c) => c.t === id && c.demo), inn = (g) => g.demo && (cs.some((c) => c.id === g.cl) || g.p === id), G = D.G.filter(inn);
  const gone = G.filter((g) => g.actAt && (g.devs || []).length).map((g) => g.c); G.forEach((g) => D.del('G', g));
  D.L.filter((l) => l.demo === id && !D.G.some((g) => g.l === l.id || own(g) === l.id)).forEach((l) => { D.A.filter((a) => a.l === l.id).forEach((a) => D.del('A', a)); D.del('L', l); });
  D.L.filter((l) => l.demo === id).forEach((l) => { l.on = false; D.save('L', l); }); /* còn giữ mã thật: khóa lại, vì mã trưởng nhóm này ai cũng thấy */
  cs.filter((c) => !D.G.some((g) => g.cl === c.id) && !D.A.some((a) => a.c === c.id)).forEach((c) => D.del('C', c));
  const p = get(D.P, id), t = get(D.T, id); if (p && !D.G.some((g) => g.p === id)) { D.del('P', p); D.L.forEach((l) => { if (l.caps[id]) { delete l.caps[id]; D.save('L', l); } }); }
  if (t && !D.C.some((c) => c.t === id)) { D.P.forEach((q) => { if ((q.ts || []).includes(id)) { q.ts = q.ts.filter((x) => x !== id); if (!q.ts.length) q.on = false; /* trống nghĩa là mọi trường: tắt, không tự nới */ D.save('P', q); } }); D.del('T', t); }
  D.set('gone', (D.S.gone || []).concat(gone).slice(-800)); D.set('seed_' + id, 0);
}
const newCode = () => { let c = rand(8); while (/^TV/.test(c)) c = rand(8); return c; }; /* bắt đầu bằng TV sẽ lẫn với tiền tố TV- */

/* ---------- Quản trị ---------- */
const ADM = /^(admin|truong|truongdel|clb|clbdel|nhanh|bangiao|prog|progdel|lead|leadtok|leaddel|leadoff|revoke|goi|doi|resetdev|recv|vidset|exams|vhdel|vhnew|nhatky)$/;
function adminView(D, now) {
  return { ok: true, now, exams: exams(D), demo: Object.keys(DEMO).map((id) => ({ id, name: DEMO[id].name, on: get(D.T, id) && D.S['seed_' + id] !== 0 ? 1 : 0 })), truong: D.T, clb: D.C, pc: D.A,
    progs: D.P.map((x) => Object.assign(clone(x), { used: used(D, { p: x.id }, now), all: D.G.filter((g) => g.p === x.id).length, shut: shut(D, x, now) })),
    leads: D.L.map((x) => { const o = clone(x); delete o.h; o.demo = demoTok(x) || ''; o.mo = ittsMo(D, x) ? 1 : 0; o.used = {}; D.P.forEach((q) => { o.used[q.id] = used(D, { p: q.id, l: x.id }, now); }); o.all = D.G.filter((g) => g.l === x.id || own(g) === x.id).length; return o; }),
    grants: D.G.slice(-5000).reverse().map((g) => Object.assign(grantOut(g, now), { amt: g.amt || 0, rec: g.rec || 0, recAt: g.recAt || 0 })), total: D.G.length };
}
const key = (o) => o.cids.slice().sort().join() + (o.cids.length > 1 ? '|' + o.pick : '');
/* Đổi kỳ thi được tặng: đợt đang tặng đủ các kỳ thi cũ thì theo đủ kỳ thi mới; cố ý tặng ít hơn thì giữ phần còn được tặng.
   Mã chưa ai nhận theo đợt của nó: chỉ đổi khóa, còn link, mức giảm, số tháng, hạn giữ nguyên. Mã đã nhận, đã kích hoạt, hết hạn, thu hồi không đụng */
function move(D, now, old, E, codes, dry) {
  const next = {}; D.P.forEach((x) => { const lt = x.cids.every((c) => /^lt-/.test(c)), on = x.cids.filter((c) => E.includes(exOf(c))), all = E.map((e) => 'lt-' + e);
    const n = !lt ? (on.length ? on : x.cids) : !on.length || x.cids.map(exOf).sort().join() === old.slice().sort().join() ? all : on; next[x.id] = { cids: n, pick: n.length < 2 ? 'all' : x.cids.length > 1 ? x.pick : 'one' }; });
  const P = D.P.filter((x) => key(next[x.id]) !== key(x)), G = !codes ? [] : D.G.filter((g) => next[g.p] && free(g, now) && key(next[g.p]) !== key(g.snap));
  if (!dry) { if (P.length || G.length) D.backup(); P.forEach((x) => { Object.assign(x, next[x.id]); D.save('P', x); }); G.forEach((g) => { Object.assign(g.snap, next[g.p]); D.save('G', g); }); }
  return { n: G.length, p: P.length, ok: 1 };
}
/* Người dùng mã TN ai cũng thấy chỉ được ở trường demo của mình */
const demoBad = (D, l, cs, caps) => { if (ittsMo(D, l)) return cs.some((c) => c.t !== ITTS.id) || Object.keys(caps || {}).some((p) => caps[p] > 0 && (get(D.P, p) || { ts: [] }).ts.join() !== ITTS.id) ? 'Mã của người này đang hiện công khai để xem thử. Bạn bấm Tạo mã mới trước, rồi giao thêm nhé.' : ''; const id = demoTok(l); if (!id) return ''; return cs.some((c) => c.t !== id) || Object.keys(caps || {}).some((p) => caps[p] > 0 && (get(D.P, p) || { ts: [] }).ts.join() !== id) ? 'Trưởng nhóm này dùng mã ai cũng thấy nên chỉ ở trong ' + DEMO[id].name + '. Bạn thêm người khác nhé.' : ''; };
const NOLEAD = 'Không tìm thấy trưởng nhóm này.', NOCLUB = 'Không tìm thấy câu lạc bộ này.';
/* Tạo người mới từ {name, phone}. Số điện thoại không được trùng: một người chỉ một mã đăng nhập dù phụ trách nhiều nơi */
function person(D, v, now, self) {
  const who = str(v.name, 60), has = String(v.phone || '').trim(), ph = has ? phoneOf(v.phone) : ''; if (who.length < 2) return 'Nhập tên trưởng nhóm.'; if (has && !ph) return 'Số điện thoại cần đủ 10 số và bắt đầu bằng 0.';
  const same = ph && D.L.find((x) => x !== self && x.phone === ph); if (same) return 'Số này là của ' + same.name + '. Bạn chọn ' + same.name + ' trong danh sách thay vì thêm mới nhé.';
  if (self) { self.name = who; self.phone = ph; return self; }
  const tok = newTok(), l = { id: 'l' + rand(6).toLowerCase(), at: now, name: who, phone: ph, on: true, vn: 0, vdue: '', caps: {}, h: tokHash(tok), tokAt: now }; D.add('L', l); D.newTok = tok; return l;
}
function setClubs(D, l, ids, now) { /* đặt đúng danh sách câu lạc bộ đang phụ trách; bỏ ra thì kết thúc phân công từ bây giờ */
  D.A.forEach((a) => { if (a.l === l.id && (!a.to || a.to > now) && !ids.includes(a.c)) { a.to = now; D.save('A', a); D.log('phan-cong-ket-thuc', { l: l.id, c: a.c }); } });
  ids.forEach((c) => { if (!D.A.some((a) => a.l === l.id && a.c === c && (!a.to || a.to > now))) { D.add('A', { id: 'a' + rand(8).toLowerCase(), l: l.id, c, from: now, to: 0 }); D.log('phan-cong', { l: l.id, c }); } });
}
const capsIn = (D, v) => { const o = {}; D.P.forEach((q) => { const n = int((v || {})[q.id], 0, 100000, 0); if (n > 0) o[q.id] = n; }); return o; };
/* Chuyển mã chưa ai nhận sang câu lạc bộ khác (cấp nhầm). ok(g): người bấm có quyền với mã này không */
function toClub(D, ids, c, now, ok) {
  if (!c) return NOCLUB; const L = D.G.filter((g) => ids.includes(g.id) && g.cl !== c.id); if (!L.length) return 'Chọn ít nhất một mã để chuyển.'; if (L.some((g) => !ok(g))) return 'Có mã không thuộc phần của bạn.';
  if (L.some((g) => !free(g, now))) return 'Chỉ chuyển được mã chưa ai nhận.'; const why = clubShut(D, c); if (why) return why;
  const n = {}; L.forEach((g) => { n[g.p] = (n[g.p] || 0) + 1; });
  for (const p of Object.keys(n)) { const q = get(D.P, p); if (!fits(q, c)) return 'Đợt ' + q.name + ' không dành cho ' + c.name + '.'; const m = (c.caps || {})[p]; if (m > 0 && used(D, { p, c: c.id }, now) + n[p] > m) return c.name + ' chỉ còn nhận được ' + Math.max(0, m - used(D, { p, c: c.id }, now)) + ' mã.'; }
  L.forEach((g) => { D.log('chuyen-clb', { g: g.c, p: g.p, c: c.id, ct: { tu: g.cl } }); g.cl = c.id; D.save('G', g); }); return L.length;
}
const undo = (D, g, now, by) => { g.offAt = now; g.offBy = by; D.save('G', g); D.log('thu-hoi', { g: g.c, p: g.p, c: g.cl, l: own(g) }); };
function admin(act, p, D, now) {
  let v = json(p.v), x, extra = {}; if (/^(truong|clb|nhanh|bangiao|prog|lead)$/.test(act) && !v) return err('Dữ liệu gửi lên không đọc được.');
  const find = (k) => (v.id ? get(D[k], String(v.id)) : null);
  if (act === 'truong') {
    x = find('T'); if (v.id && !x) return err('Không tìm thấy trường này.'); const name = str(v.name, 80); if (name.length < 2) return err('Nhập tên trường.');
    if (D.T.some((t) => t !== x && nameKey(t.name) === nameKey(name))) return err('Trường này đã có rồi.');
    const isNew = !x; if (isNew) x = { id: 't' + rand(6).toLowerCase(), at: now }; Object.assign(x, { name, on: v.on !== false }); if (isNew) D.add('T', x); else D.save('T', x); D.log('truong', { ct: { ten: name, on: x.on } }); extra.id = x.id;
  } else if (act === 'truongdel') {
    x = get(D.T, p.id); if (!x) return err('Không tìm thấy trường này.'); if (DEMO[x.id]) return err('Trường có sẵn thì xóa ở Cài đặt.'); if (D.C.some((c) => c.t === x.id)) return err('Trường còn câu lạc bộ nên chưa xóa được. Bạn tắt Đang hợp tác để ngừng.');
    D.P.forEach((q) => { if ((q.ts || []).includes(x.id)) { q.ts = q.ts.filter((t) => t !== x.id); if (!q.ts.length) q.on = false; D.save('P', q); } }); D.del('T', x); D.log('truong-xoa', { ct: { ten: x.name } });
  } else if (act === 'clb') {
    x = find('C'); if (v.id && !x) return err(NOCLUB); const name = str(v.name, 80), t = String(v.t || ''); if (name.length < 2) return err('Nhập tên câu lạc bộ.'); if (!get(D.T, t)) return err('Chọn trường.');
    if (D.C.some((c) => c !== x && c.t === t && nameKey(c.name) === nameKey(name))) return err('Câu lạc bộ này đã có ở trường đó rồi.');
    if (x && x.t !== t && D.G.some((g) => g.cl === x.id)) return err('Câu lạc bộ đã có mã nên không đổi trường được.');
    const isNew = !x; if (isNew) x = { id: 'c' + rand(6).toLowerCase(), at: now }; Object.assign(x, { t, name, on: v.on !== false, caps: capsIn(D, v.caps) }); if (isNew) D.add('C', x); else D.save('C', x); D.log('clb', { c: x.id, ct: { ten: name, on: x.on, gioiHan: x.caps } }); extra.id = x.id;
  } else if (act === 'clbdel') {
    x = get(D.C, p.id); if (!x) return err(NOCLUB); if (D.G.some((g) => g.cl === x.id)) return err('Câu lạc bộ đã có mã nên không xóa được. Bạn tắt Đang hoạt động để ngừng.');
    D.A.filter((a) => a.c === x.id).forEach((a) => D.del('A', a)); D.del('C', x); D.log('clb-xoa', { ct: { ten: x.name } });
  } else if (act === 'nhanh') { /* một ô nhập: trường, câu lạc bộ, trưởng nhóm, số suất. t, c, l là id có sẵn hoặc trống kèm tên mới */
    let t = get(D.T, String(v.t || '')); if (!t) { const r = admin('truong', { v: { name: v.tname } }, D, now); if (!r.ok) return r; t = get(D.T, r.id); }
    let c = get(D.C, String(v.c || '')); if (!c) { const r = admin('clb', { v: { t: t.id, name: v.cname } }, D, now); if (!r.ok) return r; c = get(D.C, r.id); }
    let l = get(D.L, String(v.l || '')); if (!l) { l = person(D, v, now); if (typeof l === 'string') return err(l); }
    const n = int(v.n, 0, 100000, 0), q = n ? get(D.P, String(v.p || '')) : null; if (n && (!q || !fits(q, c))) return err('Chọn đợt tài trợ dành cho trường này.');
    const caps = Object.assign({}, l.caps); if (q) caps[q.id] = (caps[q.id] || 0) + n; const bad = demoBad(D, l, [c], caps); if (bad) return err(bad);
    l.caps = caps; D.save('L', l); setClubs(D, l, [...new Set(clubsOf(D, l.id, now).map((k) => k.id).concat(c.id))], now); if (q) D.log('tran', { l: l.id, p: q.id, ct: { them: n, tran: caps[q.id] } }); extra = { id: l.id, cid: c.id };
  } else if (act === 'bangiao') { /* đổi người phụ trách một câu lạc bộ. Mã chưa kích hoạt người cũ đang giữ ở đây chuyển sang người mới, trần đi theo đúng số đó nên tổng không đổi */
    const a = get(D.A, String(v.a || '')), c = a && get(D.C, a.c), from = a && get(D.L, a.l); if (!a || !c || !from) return err('Không tìm thấy phân công này.');
    let to = get(D.L, String(v.l || '')); if (!to) { to = person(D, v, now); if (typeof to === 'string') return err(to); } if (to === from) return err('Chọn người khác với người đang phụ trách.');
    let m = 0, mv = 0; const caps = Object.assign({}, to.caps), fc = Object.assign({}, from.caps);
    D.P.filter((q) => fits(q, c)).forEach((q) => { const L = D.G.filter((g) => g.p === q.id && g.cl === c.id && own(g) === from.id && st(g, now) === 'new'); L.forEach((g) => { g.o = to.id; D.save('G', g); }); const k = Math.min(L.length, fc[q.id] || 0); m += L.length; caps[q.id] = (caps[q.id] || 0) + k; fc[q.id] = (fc[q.id] || 0) - k;
      const left = Math.max(0, fc[q.id] - used(D, { p: q.id, l: from.id }, now)); if (v.left === 'move') { caps[q.id] += left; mv += left; } if (v.left !== 'keep') fc[q.id] -= left; });
    [caps, fc].forEach((o) => Object.keys(o).forEach((k) => { if (!o[k]) delete o[k]; })); const bad = demoBad(D, to, [c], caps); if (bad) return err(bad);
    to.caps = caps; from.caps = fc; D.save('L', to); D.save('L', from); setClubs(D, from, clubsOf(D, from.id, now).map((k) => k.id).filter((k) => k !== c.id), now); setClubs(D, to, [...new Set(clubsOf(D, to.id, now).map((k) => k.id).concat(c.id))], now);
    D.log('ban-giao', { c: c.id, l: to.id, ct: { tu: from.id, ma: m, suat: mv, conLai: v.left === 'move' ? 'chuyen' : v.left === 'keep' ? 'giu' : 'thu-ve' } }); extra = { id: to.id, m, mv };
  } else if (act === 'prog') {
    x = find('P'); if (v.id && !x) return err('Không tìm thấy đợt này.');
    const name = str(v.name, 80), ask = [...new Set((Array.isArray(v.cids) ? v.cids : []).map(String).filter((c) => /^[\w-]{1,40}$/.test(c)))].slice(0, 30), had = x ? x.cids : [], cids = ask.filter((c) => onCids(D, [c]).length || had.includes(c)); /* sửa đợt cũ: giữ kỳ thi đang tạm không tặng, bật lại là có */
    if (name.length < 2) return err('Đặt tên cho đợt tài trợ.');
    if (!cids.length) return err(ask.length ? noEx(ask) + ' Muốn tặng thì chọn thêm ở Cài đặt.' : 'Chọn ít nhất một khóa được tài trợ.');
    const from = dayOf(v.from), to = dayOf(v.to); if (from && to && to < from) return err('Ngày kết thúc phải sau ngày bắt đầu.');
    const ts = [...new Set((Array.isArray(v.ts) ? v.ts : []).map(String).filter((t) => get(D.T, t)))], isNew = !x; if (isNew) x = { id: 'p' + rand(6).toLowerCase(), at: now };
    if (!isNew && D.G.some((g) => g.p === x.id && !fits({ ts }, get(D.C, g.cl)))) return err('Có trường đã lấy mã của đợt này nên không bỏ ra được.');
    Object.assign(x, { name, on: v.on !== false, ts, pct: int(v.pct, 1, 100, 100), cids, pick: v.pick === 'one' && cids.length > 1 ? 'one' : 'all', months: int(v.months, 1, 36, 6), codeDays: int(v.codeDays, 0, 365, 30), devs: int(v.devs, 1, 5, 3), cap: int(v.cap, 0, 100000, 0), from, to, note: str(v.note, 400), add: addIn(v.add) });
    if (isNew) D.add('P', x); else D.save('P', x);
    if (v.copy && get(D.P, String(v.copy)) && String(v.copy) !== x.id) D.L.forEach((l) => { const n = l.caps[v.copy]; if (n && !l.caps[x.id] && !demoBad(D, l, [], { [x.id]: n }) && clubsOf(D, l.id, now).some((c) => fits(x, c))) { l.caps[x.id] = n; D.save('L', l); D.log('tran', { l: l.id, p: x.id, ct: { tran: n, chepTu: v.copy } }); } });
    D.log('dot', { p: x.id, ct: { ten: name, on: x.on, giam: x.pct, thang: x.months, tran: x.cap, add: x.add } }); extra.id = x.id;
    if (v.ma === true) { let n = 0; D.backup(); D.G.forEach((g) => { if (g.p !== x.id || !free(g, now)) return; Object.assign(g.snap, { cids: onCids(D, x.cids).length ? onCids(D, x.cids) : x.cids, pick: x.pick, months: x.months, add: clone(x.add) }); g.v = (g.v || 0) + 1; D.save('G', g); n++; }); D.log('doi-goi', { p: x.id, ct: { so: n } }); extra.ma = n; } /* đổi cả mã chưa ai nhận: khóa, số tháng, add-on; mức giảm và hạn giữ nguyên */
  } else if (act === 'progdel') {
    x = get(D.P, p.id); if (!x) return err('Không tìm thấy đợt này.'); if (D.G.some((g) => g.p === x.id)) return err('Đợt này đã có mã nên không xóa được. Bạn tắt Đang chạy để dừng.');
    D.L.forEach((l) => { if (l.caps[x.id]) { delete l.caps[x.id]; D.save('L', l); } }); D.C.forEach((c) => { if (c.caps && c.caps[x.id]) { delete c.caps[x.id]; D.save('C', c); } }); D.del('P', x); D.log('dot-xoa', { ct: { ten: x.name } });
  } else if (act === 'exams') {
    v = [...new Set((Array.isArray(v) ? v : []).map((e) => String(e).toUpperCase()).filter((e) => /^[A-Z0-9]{2,20}$/.test(e)))].slice(0, 12); if (!v.length) return err('Chọn ít nhất một kỳ thi được tặng.');
    const dry = p.dry === '1', mv = move(D, now, exams(D), v, dry || p.all === '1', dry); if (dry) return { ok: true, n: mv.n, p: mv.p }; D.set('exams', v); D.log('ky-thi', { ct: { exams: v, ma: mv.n } }); extra.mv = mv;
  } else if (act === 'vhdel') { if (!DEMO[p.id]) return err('Không tìm thấy trường này.'); seedDel(D, p.id); D.log('demo-xoa', { ct: { truong: p.id } });
  } else if (act === 'vhnew') { if (!DEMO[p.id]) return err('Không tìm thấy trường này.'); seed(D, p.id, now); D.set('seed_' + p.id, 1); D.log('demo-tao', { ct: { truong: p.id } });
  } else if (act === 'lead') { /* thêm, sửa một người: tên, số, câu lạc bộ đang phụ trách (cls), trần từng đợt (caps), ngày nghỉ (ends: {câu lạc bộ: ngày}) */
    x = find('L'); if (v.id && !x) return err(NOLEAD); const cls = [...new Set((Array.isArray(v.cls) ? v.cls : []).map(String))].map((id) => get(D.C, id)); if (cls.includes(undefined)) return err(NOCLUB); if (!x && !cls.length) return err('Chọn ít nhất một câu lạc bộ.');
    const caps = capsIn(D, v.caps), lost = Object.keys(caps).find((k) => cls.length && !cls.some((c) => fits(get(D.P, k), c)) && caps[k] !== ((x || {}).caps || {})[k]); if (lost) return err('Đợt ' + get(D.P, lost).name + ' không dành cho trường của người này.');
    const bad = demoBad(D, x, cls, caps); if (bad) return err(bad); const l = person(D, v, now, x); if (typeof l === 'string') return err(l);
    const was = JSON.stringify(l.caps); Object.assign(l, { on: v.on !== false, vn: int(v.vn, 0, 10, 0), vdue: dayOf(v.vdue), caps }); D.save('L', l); setClubs(D, l, cls.map((c) => c.id), now);
    if (v.ends) D.A.forEach((a) => { if (a.l === l.id && (!a.to || a.to > now) && a.c in v.ends) { const e = dayOf(v.ends[a.c]), to = e ? Date.parse(e + 'T00:00:00+07:00') + DAY : 0; if (to !== (a.to || 0)) { a.to = to && to <= now ? now : to; D.save('A', a); D.log('phan-cong-ngay', { l: l.id, c: a.c, ct: { den: e } }); } } });
    if (was !== JSON.stringify(caps)) D.log('tran', { l: l.id, ct: { tran: caps } }); D.log('nhom', { l: l.id, ct: { ten: l.name, on: l.on } }); extra.id = l.id;
  } else if (act === 'leadtok') {
    x = get(D.L, p.id); if (!x) return err(NOLEAD); if (demoTok(x)) return err('Mã của người này là mã cố định, không đổi được.');
    const t = newTok(); if (ittsMo(D, x)) D.set('itts_mo', 0); x.h = tokHash(t); x.tokAt = now; delete x.tok; /* chỉ giữ bản băm */ D.save('L', x); D.newTok = t; D.log('doi-ma-tn', { l: x.id }); extra.id = x.id;
  } else if (act === 'leaddel') {
    x = get(D.L, p.id); if (!x) return err(NOLEAD); if (D.G.some((g) => g.l === x.id || own(g) === x.id)) return err('Người này đã cấp mã nên không xóa được. Bạn tắt Được lấy mã để ngừng.');
    D.A.filter((a) => a.l === x.id).forEach((a) => D.del('A', a)); D.del('L', x); if (ittsMo(D, x)) D.set('itts_mo', 0); D.log('nhom-xoa', { ct: { ten: x.name } });
  } else if (act === 'leadoff') { /* lộ mã trưởng nhóm, cấp nhầm: thu hồi một lượt mã CHƯA AI NHẬN người này đang giữ */
    x = get(D.L, p.id); if (!x) return err(NOLEAD); let hit = 0; D.G.forEach((g) => { if (own(g) === x.id && free(g, now)) { undo(D, g, now, 'admin'); hit++; } }); extra.hit = hit;
  } else if (act === 'doi') { const r = toClub(D, String(p.ids || '').split(',').slice(0, 500), get(D.C, p.clb), now, () => true); if (typeof r === 'string') return err(r); extra.hit = r;
  } else if (act === 'recv') { /* xác nhận đã nhận tiền; 0 = không nhận được tiền; trống = bỏ xác nhận */
    x = get(D.G, p.id); if (!x) return err('Không tìm thấy mã này.');
    if (String(p.amt == null ? '' : p.amt).trim() === '') { delete x.rec; delete x.recAt; } else {
      if (x.snap.pct >= 100 || !x.paidAt) return err('Mã này chưa có đơn thanh toán.');
      if (x.recAt) return err('Mã này đã được xác nhận trước đó. Bạn bấm Tải lại để xem số mới nhất.');
      const a = Math.round(+p.amt); if (!(a >= 0 && a <= 1e9)) return err('Số tiền đã nhận chưa đúng.');
      x.rec = a; x.recAt = now; }
    D.save('G', x); D.log('nhan-tien', { g: x.c, p: x.p, ct: { so: x.rec == null ? null : x.rec } });
  } else if (act === 'vidset') {
    x = get(D.L, p.id); const vd = x && get(x.vids || [], p.vid); if (!vd) return err('Không tìm thấy video này. Bạn bấm Tải lại nhé.');
    vd.st = /^(ok|no|new)$/.test(p.st) ? p.st : 'new'; vd.why = vd.st === 'no' ? str(p.why, 200) : ''; D.save('L', x); D.log('duyet-video', { l: x.id, ct: { kq: vd.st } });
  } else if (act === 'goi') { x = get(D.G, p.id); if (!x) return err('Không tìm thấy mã này.'); v = v || {}; const cu = { khoa: cidsOf(x), thang: x.snap.months, add: addOf(x.snap) }, bad = setGoi(D, x, v, now); if (bad) return err(bad); D.save('G', x); D.log('doi-goi', { g: x.c, p: x.p, c: x.cl, ct: { cu, moi: { khoa: cidsOf(x), thang: x.snap.months, add: x.snap.add } } });
  } else if (act === 'revoke') { x = get(D.G, p.id); if (!x) return err('Không tìm thấy mã này.'); if (!x.offAt) undo(D, x, now, 'admin');
  } else if (act === 'resetdev') { /* đổi máy, quên mật khẩu; ph=1: gõ nhầm số, gỡ ra để gắn số khác */
    x = get(D.G, p.id); if (!x) return err('Không tìm thấy mã này.');
    x.old = (x.old || []).concat(x.devs || []).slice(-20); x.devs = []; x.pk = ''; x.pf = 0; if (p.ph === '1') unHold(x); D.save('G', x); D.log(p.ph === '1' ? 'go-so' : 'doi-may', { g: x.c, p: x.p, c: x.cl });
  }
  if (D.newTok) extra.tok = D.newTok;
  return Object.assign(adminView(D, now), extra);
}
const unHold = (g) => { g.ph = ''; g.n = ''; ['held', 'acc', 'want', 've'].forEach((k) => delete g[k]); };

/* ---------- Trưởng nhóm ---------- */
function leaderView(D, l, now) {
  const cs = clubsOf(D, l.id, now), nm = (id) => (get(D.L, id) || {}).name || '';
  const ps = D.P.filter((q) => l.caps[q.id] > 0 && cs.some((c) => fits(q, c)));
  return { ok: true, now, batch: BATCH,
    me: { id: l.id, name: l.name, club: cs.map((c) => c.name).join(', '), vn: l.vn || 0, vdue: l.vdue || '', vids: (l.vids || []).map((y) => ({ id: y.id, u: y.u, at: y.at, st: y.st, why: y.why || '' })) },
    clubs: cs.map((c) => { const a = D.A.find((k) => k.l === l.id && k.c === c.id && isOn(k, now)); return { id: c.id, name: c.name, full: fullName(D, c), truong: (get(D.T, c.t) || {}).name || '', shut: clubShut(D, c), to: a.to || 0, co: D.A.filter((k) => k.c === c.id && k.l !== l.id && isOn(k, now)).map((k) => nm(k.l)), left: Object.fromEntries(ps.filter((q) => fits(q, c)).map((q) => [q.id, leftOf(D, l, c, q, now)])) }; }),
    progs: ps.map((q) => { const on = onCids(D, q.cids), n = used(D, { p: q.id, l: l.id }, now), cap = l.caps[q.id];
      return { id: q.id, name: q.name, pct: q.pct, cids: on.length ? on : q.cids, pick: q.pick, months: q.months, add: addOf(q), codeDays: q.codeDays, from: q.from, to: q.to, note: q.note, cap, used: n, left: Math.max(0, cap - n), shut: shut(D, q, now) }; }),
    /* Mã người cùng phụ trách cấp: thấy trạng thái và 4 ký tự cuối, không thấy trọn mã (thấy là đem phát được, mà suất tính cho người kia) */
    grants: D.G.filter((g) => cs.some((c) => c.id === g.cl)).slice(-1000).sort((a, b) => b.at - a.at).map((g) => { const o = grantOut(g, now), mine = own(g) === l.id; if (o.ph) o.ph = '•••' + o.ph.slice(-3); o.mine = mine ? 1 : 0; o.by = nm(mine ? g.l : own(g)); if (!mine) { o.c = '••••' + g.c.slice(-4); o.id = 'x' + sha(g.id).slice(0, 12); } /* id suy ra từ mã nên cũng phải che */ delete o.o; delete o.l; return o; }) };
}
function leader(act, p, D, now, l) {
  if (!l.on) return err('locked'); const cs = clubsOf(D, l.id, now); if (!cs.length) return err('ended');
  const mine = (id) => { const g = get(D.G, id); return g && own(g) === l.id && cs.some((c) => c.id === g.cl) ? g : null; };
  if (act === 'give') { /* rid: bấm lại sau khi rớt mạng thì trả đúng lô cũ, không trừ suất lần nữa */
    const rid = /^[a-z0-9]{8,40}$/i.test(p.rid || '') ? p.rid : '', same = rid ? D.G.filter((x) => x.l === l.id && x.rid === rid) : [];
    if (same.length) return Object.assign(leaderView(D, l, now), { added: same.map((x) => x.id) });
    const c = p.clb ? get(cs, p.clb) : cs.length === 1 ? cs[0] : null; if (!c) return err('Chọn câu lạc bộ nhận mã.');
    const q = get(D.P, p.prog); if (!q || !(l.caps[q.id] > 0) || !fits(q, c)) return err('Bạn chưa được cấp suất ở đợt này.');
    const why = clubShut(D, c) || shut(D, q, now); if (why) return err(why);
    const n = Math.floor(+p.n); if (!(n >= 1)) return err('Nhập số mã cần lấy, từ 1 trở lên.'); if (n > BATCH) return err('Mỗi lần lấy tối đa ' + BATCH + ' mã.');
    const left = leftOf(D, l, c, q, now); if (n > left) return err(left ? 'Bạn còn ' + left + ' suất. Bạn giảm số mã rồi lấy lại nhé.' : 'Bạn đã dùng hết số suất của đợt này.');
    let until = q.codeDays ? now + q.codeDays * DAY : 0; if (q.to && (!until || endOf(q.to) < until)) until = endOf(q.to);
    const nt = str(p.note, 60), add = [];
    for (let i = 0; i < n; i++) { const k = newCode(), g = { id: 'g' + k.toLowerCase(), c: k, l: l.id, cl: c.id, p: q.id, n: '', ph: '', nt, rid, at: now, snap: { pct: q.pct, cids: onCids(D, q.cids), pick: q.pick, months: q.months, devs: q.devs, until, add: clone(addOf(q)) } }; if (l.demo) g.demo = 1; D.add('G', g); add.push(g.id); }
    D.log('lay-ma', { p: q.id, c: c.id, l: l.id, ct: { so: n } }); return Object.assign(leaderView(D, l, now), { added: add });
  }
  if (act === 'vid') {
    const u = String(p.url || '').trim(); l.vids = l.vids || [];
    if (!/^https:\/\/[^\s"'<>\\]{4,400}$/i.test(u)) return err('Link cần bắt đầu bằng https:// nhé.');
    if (p.agree !== '1') return err('Bạn cần đồng ý cho trung tâm dùng video trước khi gửi.');
    if (l.vids.some((y) => y.u === u)) return err('Link này đã được gửi rồi.'); if (l.vids.length >= 10) return err('Mỗi người gửi tối đa 10 video. Bạn xóa bớt link chưa duyệt nhé.');
    l.vids.push({ id: 'v' + rand(6).toLowerCase(), u, at: now, okAt: now, st: 'new' }); D.save('L', l);
  }
  if (act === 'viddel') { const x = get(l.vids || [], p.vid); if (!x) return err('Không tìm thấy video này.'); if (x.st === 'ok') return err('Video đã duyệt thì bạn liên hệ trung tâm để gỡ nhé.'); l.vids = l.vids.filter((y) => y !== x); D.save('L', l); }
  if (act === 'sent') String(p.ids || '').split(',').slice(0, BATCH).forEach((id) => { const g = mine(id); if (g && !g.sent) { g.sent = now; D.save('G', g); } });
  if (act === 'doi') { const r = toClub(D, String(p.ids || '').split(',').slice(0, BATCH), get(cs, p.clb), now, (g) => !!mine(g.id)); if (typeof r === 'string') return err(r); return Object.assign(leaderView(D, l, now), { hit: r }); }
  if (act === 'goso') { const g = mine(p.id); if (!g) return err('Không tìm thấy mã này.'); if (!held(g, now) || st(g, now) !== 'new') return err('Mã này không còn giữ cho ai.'); if (g.acc) return err('Người nhận đã tạo tài khoản. Bạn liên hệ trung tâm để đổi nhé.'); unHold(g); D.save('G', g); D.log('go-so', { g: g.c, p: g.p, c: g.cl, l: l.id }); }
  if (act === 'drop') {
    const g = mine(p.id); if (!g) return err('Không tìm thấy mã này.'); const s = st(g, now); if (g.actAt) return err('Mã đã có người nhận nên chỉ quản trị thu hồi được.'); if (held(g, now) && s === 'new') return err('Mã này đã có người nhận nên chỉ quản trị thu hồi được.'); if (s !== 'new' && s !== 'exp') return err('Mã đã kích hoạt thì chỉ quản trị thu hồi được.'); undo(D, g, now, l.id);
  }
  return leaderView(D, l, now);
}

/* ---------- Thành viên ---------- */
function use(act, p, D, now) {
  const dev = devHash(p.dev), byCode = (c) => D.G.find((x) => x.c === c), ve = /^[\w-]{20,60}$/.test(p.ve || '') ? p.ve : '';
  if (act === 'check') { /* app hỏi các mã đã mở trên máy này còn hiệu lực không; pk đúng thì máy mới của cùng tài khoản tự được ghi nhận nếu còn chỗ */
    if (!dev) return err('dev'); const out = {}, pk = pkOf(p.pk), ph = phoneOf(p.phone), C = codesIn(p.codes);
    if (pk) C.forEach((c) => { const x = byCode(c); if (!x) return; const devs = x.devs || [], in1 = devs.includes(dev);
      if (in1 && x.pk !== pk) { x.pk = pk; D.save('G', x); } else if (!in1 && (x.pk === pk || (!x.pk && x.ph && x.ph === ph)) && x.actAt && !x.offAt && !(x.old || []).includes(dev) && devs.length < x.snap.devs) { x.pk = pk; x.devs = devs.concat(dev); D.save('G', x); } });
    C.forEach((c) => { const x = byCode(c); if (!x) { if ((D.S.gone || []).includes(c)) out[c] = 'off'; return; }
      if ((x.devs || []).includes(dev)) out[c] = st(x, now); else if ((x.old || []).includes(dev)) out[c] = x.offAt ? 'off' : 'moved'; else if (x.offAt && x.ph && x.ph === ph) out[c] = 'off'; else if (pk && x.pk === pk && x.actAt && (x.devs || []).length >= x.snap.devs) out[c] = 'devs'; });
    const goi = {}; C.forEach((c) => { const x = byCode(c); if (x && /^(act|claim)$/.test(out[c])) goi[c] = { v: x.v, cids: cidsOf(x), months: x.snap.months, add: addOf(x.snap), start: x.snap.pct >= 100 ? x.actAt || 0 : x.paidAt || 0 }; }); /* gói vừa được thêm ở Quản trị web */
    return { ok: true, st: out, goi };
  }
  const g = byCode(codeOf(p.code)); if (!g) return err('code');
  const me = () => memberOut(D, g, dev, now, ve), ref = { g: g.c, p: g.p, c: g.cl };
  if (act === 'look') return { ok: true, g: me() };
  const s = st(g, now), cur = bound(g, now), mineVe = isVe(g, ve) && !g.actAt; g.devs = g.devs || [];
  /* Kích hoạt trên web, TRƯỚC khi có tài khoản: giữ mã 3 ngày cho số điện thoại này và khóa đã chọn. Thoát giữa chừng thì mở lại link, nhập đúng số là làm tiếp.
     Trả vé (ve) để app nhận ra người vừa kích hoạt, điền sẵn số và khóa; cầm vé thì sửa được số gõ nhầm */
  if (act === 'hold') {
    if (s === 'off' || s === 'exp') return err(s, { g: me() }); if (g.actAt) return err('used', { g: me() });
    const ph = phoneOf(p.phone); if (!ph) return err('needphone', { g: me() }); if (cur && cur !== ph && !(mineVe && !g.acc)) return err('phone', { g: me() });
    const can = cidsOf(g), many = choose(g), cid = many ? String(p.cid || (cur === ph ? g.want : '') || '') : can.length === 1 ? can[0] : ''; if (many && !can.includes(cid)) return err('cid', { g: me() });
    if (cur !== ph) { delete g.acc; g.n = ''; } const t = crypto.randomBytes(24).toString('base64url'); g.ph = ph; g.held = now; g.want = cid; g.ve = sha(t); D.save('G', g); D.log('giu-cho', ref);
    return { ok: true, ve: t, g: memberOut(D, g, dev, now, t) };
  }
  if (!dev) return err('dev');
  const late = act === 'paid' && s === 'exp' && g.devs.includes(dev); /* đã trả tiền nhưng lúc đó mất mạng: báo lại sau hạn vẫn nhận */
  if ((s === 'off' || s === 'exp') && !late) return err(s, { g: me() });
  if (act === 'act') {
    const ph = phoneOf(p.phone); if (!ph) return err('needphone', { g: me() });
    if (cur && ph !== cur && !(mineVe && !g.acc)) return err('phone', { g: me() });
    const pk = pkOf(p.pk);
    /* Số này đã là của thành viên khác (mật khẩu khác): gõ nhầm số thì báo ngay chứ không mất một suất */
    if (!g.actAt && !g.acc && pk && D.G.some((x) => x !== g && x.p === g.p && x.ph === ph && x.pk && x.pk !== pk && !x.offAt && st(x, now) !== 'exp')) return err('dup', { g: me() });
    if (!g.devs.includes(dev)) {
      /* Suất đã có chủ: máy mới phải đúng mật khẩu của chủ suất, biết mã và số điện thoại thôi thì chưa đủ */
      if (g.pk && cur && (g.pf || 0) >= 10) return err('passlock', { g: me() });
      if (g.pk && cur && g.pk !== pk) { if (pk) { g.pf = (g.pf || 0) + 1; D.save('G', g); } return err('pass', { g: me() }); }
      if (g.devs.length >= g.snap.devs) return err('devs', { g: me() });
      const can = cidsOf(g), cid = p.cid || (!g.actAt && cur ? g.want : '') || ''; if (!g.actAt && cid && !can.includes(cid)) return err('cid', { g: me() });
      g.pf = 0; if (pk) g.pk = pk;
      if (choose(g)) { if (!cid) { /* có tài khoản mà chưa chọn khóa: giữ mã cho số này, chưa mở khóa nào */ if (!g.acc || g.ph !== ph) { g.held = now; g.acc = 1; g.ph = ph; g.n = str(p.name, 60); D.log('giu-cho', ref); } D.save('G', g); return { ok: true, g: me() }; } g.pick = [cid]; } else if (g.snap.pick === 'one' && !g.pick) g.pick = can.slice();
      g.ph = ph; g.n = str(p.name, 60) || g.n || ''; g.devs = g.devs.concat(dev); g.old = (g.old || []).filter((o) => o !== dev); if (!g.actAt) { g.actAt = now; D.log('kich-hoat', Object.assign({ ct: { khoa: cidsOf(g) } }, ref)); } delete g.want; delete g.ve; D.save('G', g);
    }
  } else if (act === 'paid') {
    if (!g.devs.includes(dev)) return err('dev');
    if (g.snap.pct < 100 && !g.paidAt) { g.paidAt = now; g.ord = str(p.ord, 20); g.amt = int(p.amt, 0, 1e9, 0); D.save('G', g); D.log('da-tra-tien', Object.assign({ ct: { don: g.ord, so: g.amt } }, ref)); }
  }
  return { ok: true, g: me() };
}
const codesIn = (v) => [...new Set(String(v || '').split(',').slice(0, 20).map(codeOf).filter((c) => c.length === 8))];

/* ---------- Đọc, ghi ---------- */
const TB = { T: 'web_tt_truong', C: 'web_tt_cau_lac_bo', L: 'web_tt_truong_nhom', A: 'web_tt_phan_cong', P: 'web_tt_dot', G: 'web_tt_ma' }, KS = Object.keys(TB);
async function open(c, ai, where, args) { /* where: null không đọc mã, '' đọc hết */
  const rows = async (t, w, a) => (await c.query(`select data from ${TB[t]}${w ? ' where ' + w : ''} order by stt`, a)).rows.map((r) => r.data);
  const S = {}; (await c.query('select khoa, gia_tri from web_tt_cai_dat where khoa <> \'sao_luu\'')).rows.forEach((r) => { S[r.khoa] = r.gia_tri; });
  const D = { S }, up = new Map(), rm = new Map(), set = {}, logs = []; let bk = false;
  for (const k of KS) D[k] = k !== 'G' ? await rows(k) : where === null ? [] : await rows('G', where, args);
  D.save = (k, x) => up.set(x, k); D.add = (k, x) => { D[k].push(x); up.set(x, k); }; D.del = (k, x) => { D[k] = D[k].filter((y) => y !== x); up.delete(x); rm.set(x, k); }; D.set = (k, v) => { D.S[k] = v; set[k] = v; }; D.backup = () => { bk = true; };
  D.log = (viec, o) => logs.push({ ai, viec, dot: o.p || null, clb: o.c || null, nhom: o.l || null, ma: o.g || null, ct: o.ct || null });
  D.flush = async () => {
    if (bk) set.sao_luu = { luc: Date.now(), P: await rows('P'), G: await rows('G') }; /* bản trước khi đổi, giữ lần gần nhất; ngoài ra database có sao lưu mỗi đêm */
    for (const t of KS) {
      const del = [...rm].filter(([, k]) => k === t).map(([x]) => x.id); if (del.length) await c.query(`delete from ${TB[t]} where id = any($1)`, [del]);
      const L = [...up].filter(([, k]) => k === t).map(([x]) => x); if (!L.length) continue; const J = JSON.stringify(L);
      if (t === 'G') await c.query(`insert into ${TB.G} (id, ma, dot, clb, giu, sdt, data) select x->>'id', x->>'c', x->>'p', x->>'cl', coalesce(x->>'o', x->>'l'), coalesce(x->>'ph', ''), x from jsonb_array_elements($1::jsonb) x on conflict (id) do update set data = excluded.data, sdt = excluded.sdt, clb = excluded.clb, giu = excluded.giu`, [J]);
      else await c.query(`insert into ${TB[t]} (id, data) select x->>'id', x from jsonb_array_elements($1::jsonb) x on conflict (id) do update set data = excluded.data`, [J]);
    }
    for (const k of Object.keys(set)) await c.query('insert into web_tt_cai_dat (khoa, gia_tri) values ($1, $2) on conflict (khoa) do update set gia_tri = excluded.gia_tri, luc = now()', [k, JSON.stringify(set[k])]);
    if (logs.length) await c.query('insert into web_tt_nhat_ky (ai, viec, dot, clb, nhom, ma, ct) select ai, viec, dot, clb, nhom, ma, ct from jsonb_to_recordset($1::jsonb) as x(ai text, viec text, dot text, clb text, nhom text, ma text, ct jsonb)', [JSON.stringify(logs)]);
  };
  return D;
}

/* ---------- Chuyển danh sách mã cũ từ Google Sheet sang (một lần) ----------
   Web gọi máy chủ cũ kèm một số ngẫu nhiên (n); máy chủ cũ gửi toàn bộ dữ liệu tới đúng địa chỉ thetutors.edu.vn kèm lại số đó. Chỉ hai bên biết n
   nên người ngoài không lấy được dữ liệu, không gửi dữ liệu giả được. Xong thì n thành khóa riêng để máy chủ cũ báo việc (quen: học viên được cấp lại mật khẩu). */
let ready = false, importing = null;
const SEEDS = Object.keys(DEMO).map((id) => 'seed_' + id).concat('seed_itts', 'itts_mo'), cfg = async (keys) => { const s = {}; (await db.q('select khoa, gia_tri from web_tt_cai_dat where khoa = any($1)', [keys])).rows.forEach((r) => { s[r.khoa] = r.gia_tri; }); return s; };
async function askSheet() {
  const n = crypto.randomBytes(24).toString('hex');
  await db.q(`insert into web_tt_cai_dat (khoa, gia_tri) values ('cho_nhap', jsonb_build_array($1::text)) on conflict (khoa) do update set gia_tri = (select jsonb_agg(v) from (select v from jsonb_array_elements(web_tt_cai_dat.gia_tri || jsonb_build_array($1::text)) with ordinality t(v, i) order by i desc limit 5) z), luc = now()`, [n]);
  try { const r = await fetch(SHEET, { method: 'POST', body: new URLSearchParams({ action: 'mentor_afi_chuyen', n }), signal: AbortSignal.timeout(12000) }); const j = await r.json(); return !!j.ok; } catch (e) { return false; }
}
async function prepare(now = Date.now()) {
  const nay = ngayVN(now); if (ready === nay) return true; let s = await cfg(['nhap', 'demo_ban', 'demo_ngay', ...SEEDS]);
  if (!s.nhap && process.env.VERCEL_ENV === 'production') { importing = importing || askSheet().finally(() => { importing = null; }); await importing; s = await cfg(['nhap', 'demo_ban', 'demo_ngay', ...SEEDS]); if (!s.nhap) return false; }
  if (s.demo_ban !== 3 || !s.seed_itts || (s.demo_ngay || 0) < nay || Object.keys(DEMO).some((id) => s['seed_' + id] === undefined)) await locked(async (c) => { const D = await open(c, 'he-thong', ''); if (D.S.demo_ngay) doiMau(D, nay - D.S.demo_ngay); Object.keys(DEMO).forEach((id) => { if (D.S['seed_' + id] === 1 && !(D.S.demo_ban >= 2)) seedThem(D, id, now); if (D.S['seed_' + id] === 1 && D.S.demo_ban !== 3) seedAdd(D, id); if (D.S['seed_' + id] === undefined) { seed(D, id, now); D.set('seed_' + id, 1); D.log('demo-tao', { ct: { truong: id } }); } }); if (!D.S.seed_itts) { seedItts(D, now); D.set('seed_itts', 1); } D.set('demo_ban', 3); if ((D.S.demo_ngay || 0) < nay) D.set('demo_ngay', nay); await D.flush(); });
  ready = nay; return true;
}
/* Dữ liệu cũ mỗi trưởng nhóm là một câu lạc bộ: tách thành câu lạc bộ, người, phân công. Mã, link, mã trưởng nhóm giữ nguyên */
async function nhap(p) {
  const d = json(p.data), n = String(p.n || ''); if (!d || n.length < 40) return err('action');
  return locked(async (c) => {
    const D = await open(c, 'he-thong', null); if (!(D.S.cho_nhap || []).includes(n)) return err('action'); if (D.S.nhap) return err('done');
    const L = (k, ok) => (Array.isArray(d[k]) ? d[k] : []).filter((x) => x && typeof x.id === 'string' && ok(x)), G = L('G', (x) => /^[A-Z0-9]{8}$/.test(x.c || '') && x.snap), VH = 'van-hien', now = Date.now(), S = d.S || {};
    if (G.length !== (d.G || []).length) return err('data');
    L('P', (x) => Array.isArray(x.cids)).forEach((x) => { x.ts = x.id === VH ? [VH] : []; if (x.id === VH) { x.name = DOT; x.demo = 1; } D.add('P', x); }); if (get(D.P, VH)) D.add('T', { id: VH, at: now, name: DEMO[VH].name, on: true });
    L('L', () => true).forEach((x) => { const vh = /^vh-/.test(x.id), cid = 'c-' + x.id; if (!vh && !get(D.T, 'khac')) D.add('T', { id: 'khac', at: now, name: 'Trường khác', on: true });
      D.add('C', { id: cid, at: x.at || now, t: vh ? VH : 'khac', name: String(x.club || x.name).replace(vh ? / - ĐH Văn Hiến$/ : /$^/, ''), on: true, caps: {}, demo: vh ? 1 : undefined });
      if (vh) x.demo = VH; D.add('A', { id: 'a-' + x.id, l: x.id, c: cid, from: x.at || now, to: x.until ? endOf(x.until) + 1000 : 0 }); x.caps = x.caps || {}; delete x.club; delete x.until; D.add('L', x); });
    G.forEach((g) => { g.cl = 'c-' + g.l; if (/^vh-/.test(g.l)) g.demo = 1; if (g.held && !g.actAt) g.acc = 1; D.add('G', g); });
    if (Array.isArray(S.exams)) D.set('exams', S.exams); if (Array.isArray(S.gone)) D.set('gone', S.gone); if (S.seed === 0 || S.seed === 1) D.set('seed_' + VH, S.seed);
    D.set('nhap', { luc: now, dot: D.P.length, nhom: D.L.length, ma: G.length }); D.set('khoa_sheet', sha(n)); D.set('cho_nhap', []); D.log('nhap-cu', { ct: D.S.nhap }); await D.flush();
    const k = (await c.query('select count(*)::int as n from web_tt_ma where ma = any($1)', [G.map((g) => g.c)])).rows[0].n; if (k !== G.length) throw new Error('nhập thiếu mã'); return { ok: true, n: k };
  });
}

/* ---------- Chuyển về app (31/12/2026) ----------
   Máy chủ app gọi xuat (đúng khóa riêng): từ lúc đó web thôi ghi, rồi gửi hết. App ghi, đối chiếu xong gọi xong: mọi yêu cầu tới đây được chuyển tiếp sang app. Hỏng thì gọi thoi, web ghi lại như cũ.
   Khóa ghi kiểm lại trong locked(), nên lệnh nào đang chờ khóa lúc xuất cũng không ghi được nữa. */
const chuyenOf = async (c) => (((await c.query(`select gia_tri from web_tt_cai_dat where khoa = 'chuyen'`)).rows[0] || {}).gia_tri || {}).st || '';
const datChuyen = (c, st) => c.query(`insert into web_tt_cai_dat (khoa, gia_tri) values ('chuyen', $1) on conflict (khoa) do update set gia_tri = excluded.gia_tri, luc = now()`, [JSON.stringify({ st, luc: Date.now() })]);
async function chuyen(act, p) {
  const k = (await cfg(['khoa_sheet'])).khoa_sheet; if (!k || k !== sha(String(p.k || ''))) return err('action');
  return locked(async (c) => {
    const st = await chuyenOf(c); if (act === 'thoi') { if (st !== 'xong') await datChuyen(c, ''); return { ok: st !== 'xong' }; }
    if (act === 'xong') { if (!st) return err('action'); await datChuyen(c, 'xong'); return { ok: true }; }
    if (st === 'xong') return err('done'); await datChuyen(c, 'khoa'); const D = await open(c, 'chuyen', ''), S = {}; Object.keys(D.S).filter((x) => !/^(sao_luu|khoa_sheet|cho_nhap|nhap|chuyen)$/.test(x)).forEach((x) => { S[x] = D.S[x]; });
    const L = (await c.query('select (extract(epoch from luc) * 1000)::bigint::text as luc, ai, viec, dot, clb, nhom, ma, ct from web_tt_nhat_ky order by id')).rows.map((x) => ({ luc: +x.luc, ai: x.ai, viec: x.viec, dot: x.dot || '', clb: x.clb || '', nhom: x.nhom || '', ma: x.ma || '', ct: x.ct || null }));
    /* đếm thẳng từ bảng, để app biết nhận đủ */
    const so = (await c.query(`select (select count(*) from web_tt_truong)::int "T", (select count(*) from web_tt_cau_lac_bo)::int "C", (select count(*) from web_tt_truong_nhom)::int "L", (select count(*) from web_tt_phan_cong)::int "A", (select count(*) from web_tt_dot)::int "P", (select count(*) from web_tt_ma)::int "G", (select count(*) from web_tt_nhat_ky)::int logs`)).rows[0];
    return { ok: true, T: D.T, C: D.C, L: D.L, A: D.A, P: D.P, G: D.G, S, logs: L, so };
  }, true);
}
async function sangApp(act, p) {
  const q = {}; Object.keys(p).forEach((k) => { if (!/^(key|k|act|action)$/.test(k)) q[k] = p[k] && typeof p[k] === 'object' ? JSON.stringify(p[k]) : String(p[k]); });
  try { return await (await fetch(SHEET, { method: 'POST', body: new URLSearchParams({ ...q, action: 'mentor_afi_' + act, qua: '1' }), signal: AbortSignal.timeout(13000) })).json(); } catch (e) { return err('net'); }
}

/* ---------- Cửa vào ---------- */
const PUB = /^(ping|look|hold|act|paid|check|me|give|drop|sent|doi|goso|vid|viddel)$/, LEAD = /^(me|give|drop|sent|doi|goso|vid|viddel)$/;
/* Công khai (web, app, máy chủ cũ gọi): không cần đăng nhập, quyền nằm ở mã trưởng nhóm / mã thành viên. ip để chặn dò mã */
async function congKhai(p, ip) {
  const act = String(p.action || p.act || '').replace(/^mentor_afi_/, ''), now = Date.now();
  if (/^(xuat|thoi|xong)$/.test(act)) return chuyen(act, p);
  if (await chuyenOf({ query: db.q }) === 'xong') return !PUB.test(act) ? err('moved') : p.qua === '1' ? err('net') /* app cũng chưa giữ mã: dừng, không gọi vòng */ : sangApp(act, p);
  if (act === 'nhap') return nhap(p);
  if (act === 'quen') { const k = (await cfg(['khoa_sheet'])).khoa_sheet, ph = phoneOf(p.phone); if (!k || k !== sha(String(p.k || '')) || !ph) return err('action'); return locked(async (c) => { await c.query(`update web_tt_ma set data = data || '{"pk":"","pf":0}' where sdt = $1`, [ph]); return { ok: true }; }); }
  if (!PUB.test(act)) return err(ADM.test(act) ? 'moved' : 'action');
  if (!(await prepare(now))) return err('old');
  if (act === 'ping') { const s = await cfg(['nhap', ...SEEDS]);
    /* nút ITTs chỉ hiện khi mã đó còn lấy được mã: người chưa khóa, còn phụ trách, đơn vị còn cấp mã */
    const mo = s.itts_mo && (await db.q(`select 1 from web_tt_truong_nhom l join web_tt_phan_cong a on a.data->>'l' = l.id join web_tt_cau_lac_bo c on c.id = a.data->>'c' join web_tt_truong t on t.id = c.data->>'t' where l.data->>'h' = $1 and l.data->>'on' = 'true' and c.data->>'on' = 'true' and t.data->>'on' = 'true' and coalesce((a.data->>'to')::numeric, 0) in (0, greatest(coalesce((a.data->>'to')::numeric, 0), $2)) limit 1`, [tokHash(ITTS.tok), now])).rows.length; return { ok: true, afi: 2, web: 1, nhap: s.nhap || null, vh: s['seed_van-hien'] !== 0, demo: Object.keys(DEMO).filter((id) => s['seed_' + id] !== 0).concat(mo ? ITTS.id : []) }; }
  const code = codeOf(p.code), tok = tokIn(p.tok), needCode = /^(look|hold|act|paid)$/.test(act);
  if (needCode && !new RegExp('^[' + ABC + ']{8}$').test(code)) return err('code');
  if (LEAD.test(act) && !/^TN(-[A-Z0-9]{4}){3}$/.test(tok)) return err('tok');
  /* Sai mã 200 lần trong 15 phút từ một mạng thì tạm dừng (cả trường dùng chung một mạng wifi nên để ngưỡng cao) */
  if (ip && (needCode || LEAD.test(act)) && (await db.q(`select count(*)::int as n from web_tt_sai where ip = $1 and luc > now() - interval '15 minutes'`, [ip])).rows[0].n >= 200) return err('cham');
  /* Sai số điện thoại 10 lần trong một giờ ở cùng một mã: tạm dừng mã đó, để không dò ra số của người nhận */
  if (/^(hold|act)$/.test(act) && (await db.q(`select count(*)::int as n from web_tt_sai where ip = $1 and luc > now() - interval '1 hour'`, ['ma:' + code])).rows[0].n >= 10) return err('cham');
  const run = async (c) => {
    if (LEAD.test(act)) {
      const l0 = (await c.query(`select data from web_tt_truong_nhom where data->>'h' = $1`, [tokHash(tok)])).rows[0]; if (!l0) return err('tok'); const id = l0.data.id;
      const D = await open(c, 'nhom:' + id, `clb in (select data->>'c' from web_tt_phan_cong where data->>'l' = $1) or giu = $1 or data->>'l' = $1 or dot = any($2)`, [id, Object.keys(l0.data.caps || {})]), r = leader(act, p, D, now, get(D.L, id)); if (r.ok) await D.flush(); return r;
    }
    const D = act === 'check' ? await open(c, 'may', 'ma = any($1)', [codesIn(p.codes)]) : await open(c, 'thanh-vien', act === 'act' ? 'ma = $1 or (sdt <> \'\' and sdt = $2)' : 'ma = $1', act === 'act' ? [code, phoneOf(p.phone)] : [code]);
    const r = use(act, p, D, now); await D.flush(); /* sai mật khẩu cũng phải ghi số lần sai */ return r;
  };
  const r = /^(look|me)$/.test(act) || (act === 'check' && !pkOf(p.pk)) ? await run({ query: db.q }) : await locked(run);
  if (ip && (r.error === 'code' || r.error === 'tok')) { await db.q('insert into web_tt_sai (ip) values ($1)', [ip]); if (Math.random() < 0.02) await db.q(`delete from web_tt_sai where luc < now() - interval '1 day'`); }
  if (r.error === 'phone') await db.q('insert into web_tt_sai (ip) values ($1)', ['ma:' + code]);
  return r;
}
async function locked(run, qua) {
  for (let i = 0; ; i++) { try { return await db.tx(async (c) => { await c.query(`set local lock_timeout = '6s'; set local statement_timeout = '9s'; set local idle_in_transaction_session_timeout = '12s'`); await c.query('select pg_advisory_xact_lock($1)', [LOCK]); if (!qua && (await chuyenOf(c))) return err('cham'); /* đang chuyển về app */ return run(c); }); } catch (e) { if (/^(55P03|57014)$/.test(e.code)) return err('cham'); /* quá đông, chờ lâu: báo thử lại thay vì treo */ if (e.code !== '23505' || i >= 3) throw e; } } /* trùng mã ngẫu nhiên: làm lại */
}
/* Quản trị web: app.js đã kiểm phiên và vai trò. ai: tên người đang đăng nhập, ghi vào nhật ký */
async function quanTri(p, ai) {
  const act = String(p.act || ''), now = Date.now(); if (!ADM.test(act)) return err('action'); if (await chuyenOf({ query: db.q })) return err('Phần tài trợ đã chuyển về app. Bạn mở trang quản trị app, mục Tài trợ thành viên.'); if (!(await prepare(now))) return err('old');
  if (act === 'nhatky') { const w = codeOf(p.code), r = await db.q(`select id, (extract(epoch from luc) * 1000)::bigint::text as luc, ai, viec, dot, clb, nhom, ma, ct from web_tt_nhat_ky where ($1 = '' or ma = $1) and id < $2 order by id desc limit 100`, [w, int(p.truoc, 1, 1e15, 1e15)]); return { ok: true, rows: r.rows.map((x) => Object.assign(x, { luc: +x.luc, id: +x.id })) }; }
  const run = async (c) => { const D = await open(c, 'admin:' + ai, ''), r = admin(act, p, D, now); if (r.ok && act !== 'admin' && !(act === 'exams' && p.dry === '1')) await D.flush(); return r; };
  return act === 'admin' ? run({ query: db.q }) : locked(run);
}

module.exports = { congKhai, quanTri, DEMO, ITTS, _moi: () => { ready = false; } };
