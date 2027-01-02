/* Phần tính của trang Chọn lộ trình theo mục tiêu: HÀM THUẦN, không đụng DOM, localStorage hay A.* khác.
   Web giới thiệu chép nguyên file này khi đồng bộ (sync-from-app.js) để ra đúng cùng kết quả với app. Đổi tên hàm / hình dạng kết quả thì báo repo web.
   A.goalCalc(ans, G, D):
     ans = { exam, goal, now, weeks (0 = chưa có lịch), hpd (giờ tối đa mỗi ngày), pace: auto (theo gợi ý app) | mid (Bình thường) | fast (Nhanh) | rush (Cấp tốc, lớp có giáo viên), focus: app|addon, picks: [mã addon] | null (null = theo gợi ý app), qty: { mã addon Mentor: số ngày, tuần, tháng }, plan: mã gói | null }
     G   = A.GOAL (src/js/data/goal.js)
     D   = { EXAMS_ORDER (thứ tự kỳ thi, A.examList()), COURSES, PATHS, APP_PLANS (giá theo priceBy[kỳ thi]), MENTOR_UNITS (Mentor theo ngày, tuần, tháng) }
     Kết quả có speeds = [{ id, cid, sessions, cls, weeks }]: các tốc độ ĐÃ CÓ chương trình cho chặng này (anh duyệt 23/12/2026). Chỉ một tốc độ thì không hỏi; pace không có trong speeds thì tính theo mid.
     App không tự chuyển sang Nhanh khi trễ ngày thi: tốc độ này đòi đầu vào riêng (GOAL.paceNeed) nên chỉ gợi ý ở R.alt, học viên tự chọn.
   A.goalSay(R, G): MỌI câu khuyến nghị (gợi ý tốc độ, số giờ của chương trình, chưa kịp thì cần ít nhất mấy giờ). App và web cùng gọi hàm này nên không lệch nhau.
   A.goalRun(ans) = A.goalCalc(ans, A.GOAL, dữ liệu đang chạy trên window.App). A.goalExams / A.goalLadder / A.goalGoals: danh sách lựa chọn cho câu hỏi. */
(function (A) {
  /* Số ngày của m tháng lịch tính từ hôm nay (gói tháng cộng theo tháng lịch, checkout.js addM): dùng chung cho số tháng gợi ý, câu A.moFit, ngày hết hạn */
  /* Hạn gói tháng (vòng chấm 2, 22/12/2026): một tháng bán ra = tháng lịch nhưng không ngắn hơn 30,44 ngày (365,25 / 12), để "3 tháng" luôn phủ đủ 13 tuần như mọi chỗ khác
     (Tư vấn, Học phí, Lộ trình đều đổi tuần ra tháng theo 4,35 tuần). Một hàm cho mọi nơi: số tháng gợi ý, câu vừa / thiếu, ngày hết hạn hiện trước khi mua, hạn thật khi mua (checkout.js, account.js) */
  A.moAdd = (d, m) => { const x = new Date(d), day = x.getDate(), c = new Date(x); c.setDate(1); c.setMonth(c.getMonth() + m); c.setDate(Math.min(day, new Date(c.getFullYear(), c.getMonth() + 1, 0).getDate()));
    const f = new Date(+x + Math.ceil(m * 365.25 / 12) * 864e5); return m > 0 && f > c ? f : c; };
  /* Lộ trình sát mốc tháng (anh đồng ý 24/12/2026: 9 tuần thì gợi ý 2 tháng, không đẩy lên 3). Đếm theo đúng thứ trong tuần kể từ hôm nay (wd: các thứ học, 0 = Chủ nhật).
     moHoc: số ngày học trong d ngày tới. moNeedDays: nat = số ngày ít nhất chứa đủ n ngày học (tuần cuối xong là xong); min = như trên nhưng được bớt vài ngày nghỉ, cứ 3 tuần học 1 ngày, nhiều nhất cut (GOAL.moRestCut) */
  A.moHoc = (d, wd) => { const t = new Date().getDay(); let k = Math.floor(d / 7) * wd.length; for (let i = 0; i < d % 7; i++) if (wd.includes((t + i) % 7)) k++; return k; };
  A.moNeedDays = (n, wd, cut) => { const bot = Math.min(Math.max(0, cut), Math.floor(n / (wd.length * 3) + 0.05)), tim = (k, d) => { while (A.moHoc(d, wd) < k) d++; return d; }; return { nat: tim(n, n), min: tim(n - bot, n) }; };
  /* days ngày hạn đủ mà ít hơn số tuần đang ghi: 'early' = tuần cuối xong sớm, 'rest' = bớt bot ngày nghỉ; '' = không có gì phải nói. N: { nw số tuần, nc số ngày học, nm = R.needMin, wd } */
  A.moTight = (days, N) => { if (!N || !N.nm || !N.nc || days >= N.nw * 7 || days < N.nm) return { k: '', bot: 0 }; const bot = Math.max(0, N.nc - A.moHoc(days, N.wd)); return { k: bot ? 'rest' : 'early', bot }; };
  A.moDays = (m, from) => { const a = from ? new Date(from) : new Date(); a.setHours(0, 0, 0, 0); return Math.round((A.moAdd(a, m) - a) / 864e5); };
  A.moEnd = (m, from) => { const a = from ? new Date(from) : new Date(); a.setHours(0, 0, 0, 0); return A.moAdd(a, m); };
  const MW = 52.18 / 12; /* tuần mỗi tháng: 13 tuần = 3 tháng, 26 tuần = 6 tháng */
  const num = (v, d) => (isFinite(+v) && v !== '' && v != null ? +v : d);
  /* Giờ mỗi buổi của một khóa: ACA nhập tổng số giờ thiết kế (COURSES[].hours, admin › Soạn › khóa) thì chia đều cho số buổi, để trống thì lấy số chung hoursPerSession */
  const sesH = (c, hb) => (c && +c.hours > 0 && +c.sessions > 0 ? +c.hours / +c.sessions : hb);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const findC = (D, id) => (D.COURSES || []).find((c) => c && c.id === id);
  const pathOf = (D, exam) => ((D.PATHS || {})[exam] || []).map((id) => findC(D, id)).filter(Boolean);
  const exams = (G, D) => (D.EXAMS_ORDER || Object.keys(D.PATHS || {})).filter((e) => pathOf(D, e).length);
  /* Thang trình độ: khai trong G.ladders, hoặc tự dựng từ target của lộ trình (kỳ thi mới) */
  const ladder = (G, D, exam) => {
    const L = ((G.ladders || {})[exam] || []).filter((x) => x && x[0] != null).map((x) => [String(x[0]), x[1] || String(x[0]), x[2] ? String(x[2]) : '']);
    if (L.length) return L;
    const t = []; pathOf(D, exam).forEach((c) => { if (c.target && !t.includes(String(c.target))) t.push(String(c.target)); });
    return [['0', 'Mới bắt đầu']].concat(t.slice(0, -1).map((x) => [x, 'Đạt khoảng ' + x]));
  };
  const ranks = (G, D, exam) => { const r = ladder(G, D, exam).map((x) => x[0]); pathOf(D, exam).forEach((c) => { const t = String(c.target); if (!r.includes(t)) r.push(t); }); return r; };
  const goals = (G, D, exam) => {
    const t = []; pathOf(D, exam).forEach((c) => { const x = String(c.target); if (!t.includes(x)) t.push(x); });
    const L = ((G.goals || {})[exam] || []).filter((x) => x && t.includes(String(x[0]))).map((x) => [String(x[0]), x[1] || '']);
    return L.length ? L : t.filter((x) => x !== 'A2').map((x) => [x, '']);
  };

  /* Bán theo tháng (anh chốt 22/12/2026): mua N tháng cho cả lộ trình một kỳ thi. Giá = giá 1 tháng × N, mỗi tháng thêm giảm thêm mStep %, tối đa mMaxOff %,
     làm tròn nghìn. Giá 1 tháng theo kỳ thi (G.mPrice.VSTEP), riêng một đầu ra thì thêm khóa "VSTEP B2". G.mOn === false thì quay về gói Khóa lẻ / Trọn bộ */
  const mOn = (G) => !!(G && G.mOn !== false && G.mPrice && typeof G.mPrice === 'object');
  const mBase = (G, exam, goal) => { const P = G.mPrice || {}, K = A.goalPack(G, exam); if (K.length > 1) { exam = K.find((e) => P[e] != null && P[e] !== '') || K[0]; goal = null; } const v = goal != null && P[exam + ' ' + goal] != null && P[exam + ' ' + goal] !== '' ? P[exam + ' ' + goal] : P[exam] != null && P[exam] !== '' ? P[exam] : P.all; return Math.max(0, num(v, 0)); };
  /* Bảng giá (sale chốt, anh duyệt 28/12/2026): G.mTable.VSTEP = [giá 1 tháng, 2 tháng, ...]. Có số trong bảng thì lấy đúng số đó, kể cả khi 5 tháng cao hơn 6 tháng (cố ý);
     ô trống thì tính theo giá 1 tháng (mPrice) và mức giảm mStep. Kỳ thi chung gói thì theo kỳ thi đứng đầu có bảng */
  const oBang = (T, G, exam, n) => { const L = T && typeof T === 'object' ? A.goalPack(G, exam).map((e) => T[e]).find((x) => Array.isArray(x) && x.some((v) => num(v, 0) > 0)) : null; return L ? Math.max(0, num(L[n - 1], 0)) : 0; };
  const mOff = (G, n) => clamp(num(G.mStep, 2) * (n - 1), 0, Math.min(45, num(G.mMaxOff, 30))) / 100;
  A.goalMonthsOn = mOn;
  /* Các kỳ thi dùng chung MỘT học phí, một thời hạn (anh 23/12/2026: mua khóa app là học được mọi đầu ra của VSTEP và APTIS, đổi mục tiêu tự do; TOEIC tạm thời mua riêng).
     Chỗ khai DUY NHẤT: G.mPacks (admin › Tư vấn đạt mục tiêu › Bán theo tháng), vd 'VSTEP, APTIS'; nhiều nhóm thì ngăn bằng dấu chấm phẩy. Kỳ thi đứng đầu nhóm quyết định giá 1 tháng */
  A.goalPack = (G, exam) => { const e = String(exam || '').toUpperCase(), P = mOn(G) ? String(G.mPacks || '').toUpperCase().split(';').map((x) => [...new Set(x.split(/[\s,]+/).filter(Boolean))]) : []; return P.find((x) => x.includes(e)) || [exam]; };
  A.goalMonthMax = (G) => clamp(Math.round(num(G && G.mMax, 12)), 1, 36);
  /* Mua nhiều đơn vị (tháng học, ngày / tuần / tháng Mentor): giá một đơn vị × n, bớt off(n), làm tròn nghìn. Mua nhiều hơn không bao giờ có tổng thấp hơn mua ít hơn, dù admin đặt mức giảm lớn */
  const lenDan = (b, n, off) => { let v = 0; for (let i = 1; i <= n; i++) v = Math.max(v, Math.round(b * i * (1 - off(i)) / 1000) * 1000); return v; };
  /* Mentor theo ngày, tuần, tháng (anh 23/12/2026): U = { table: [giá 1, giá 2, ...] theo bảng giá; ô trống thì tính theo price: giá một đơn vị, step: % giảm thêm cho mỗi đơn vị mua thêm, maxOff: giảm tối đa, max: mua nhiều nhất } */
  A.unitMax = (U) => clamp(Math.round(num((U || {}).max, 12)), 1, 60);
  A.unitPrice = (U, n) => num(((U || {}).table || [])[clamp(Math.round(num(n, 1)), 1, A.unitMax(U)) - 1], 0) > 0 ? num(U.table[clamp(Math.round(num(n, 1)), 1, A.unitMax(U)) - 1], 0) : lenDan(Math.max(0, num((U || {}).price, 0)), clamp(Math.round(num(n, 1)), 1, A.unitMax(U)), (i) => clamp(num(U.step, 0) * (i - 1), 0, clamp(num(U.maxOff, 30), 0, 90)) / 100);
  /* Chiến dịch ưu đãi (anh 23/12/2026): trong khoảng from tới hết ngày to (giờ Việt Nam), mua ĐÚNG số tháng trong marks thì học phí = số tháng × giá tháng đầu, giảm pct %, THAY cho mức giảm
     mỗi tháng thêm (không cộng dồn). Số tháng khác giữ giá thường: chênh lệch quanh mốc là cố ý (anh). Danh sách: A.CAMPS (admin › Chiến dịch ưu đãi; web nhận qua sync-from-app.js).
     at: lúc tính giá; bỏ trống = A.priceAt (giờ chốt đơn) hoặc bây giờ; 0 = giá thường, bỏ qua chiến dịch */
  const ngayVN = (at) => new Date(at + 7 * 36e5).toISOString().slice(0, 10), laNgay = (x) => /^\d{4}-\d{2}-\d{2}$/.test(String(x || '').trim());
  const mocs = (c) => [...new Set(String(c.marks == null ? '' : c.marks).split(/[^\d]+/).map(Number).filter((m) => m > 0))].sort((a, b) => a - b);
  A.campMarks = mocs;
  /* Mốc giảm sâu (dấu ★ trong bảng giá của sale, anh 28/12/2026): x = GOAL (mStars) hoặc một đơn vị của MENTOR_UNITS (stars) */
  A.starList = (x) => mocs({ marks: x && (x.mStars != null ? x.mStars : x.stars) });
  /* Vạch dưới mọi thanh trượt mua: MỘT kiểu. moc: các mốc của thanh; dv: đơn vị; sao: các mốc giảm sâu; ghi: mốc ghi số thêm (bỏ trống = ghi hết khi thanh không có mốc sao). Mốc sao luôn được ghi */
  A.vachMoc = (moc, dv, sao, ghi) => { const mx = Math.max(...moc); return moc.filter((v) => v === moc[0] || v === mx || sao.includes(v) || !ghi || ghi.includes(v)).map((v) => [v, v + (v === mx && moc.length > 1 ? ' ' + dv : '') + (sao.includes(v) ? ' ★' : '')]); };
  A.campLive = (exam, at) => { if (at === 0) return []; const d = ngayVN(at || A.priceAt || Date.now()); return (A.CAMPS || []).filter((c) => c && c.on !== false && laNgay(c.from) && laNgay(c.to) && d >= c.from.trim() && d <= c.to.trim() && num(c.pct, 0) > 0 && mocs(c).length && !(c.renew === false && exam && typeof A.campGh === 'function' && A.campGh(exam)) && (!exam || !String(c.exams || '').trim() || String(c.exams).toUpperCase().split(/[\s,;]+/).some((e) => A.goalPack(A.GOAL || {}, exam).includes(e) || e === String(exam).toUpperCase()))); };
  /* price: giá bán lúc at (đã gồm chiến dịch nếu đúng mốc); was: giá thường; camp: chiến dịch đang áp cho số tháng này. Ưu đãi chỉ áp khi thật sự thấp hơn giá thường; nhiều chiến dịch trùng ngày thì lấy giá thấp nhất */
  /* Kịp hay chưa kịp: MỘT phép tính cho Tư vấn (app, web), trang Lộ trình và Trang chủ (audit 23/12/2026: ba màn nói ba kiểu vì chỗ đếm tuần chẵn, chỗ đếm ngày).
     goalStudy: các ngày học từ hôm nay tới trước ngày thi (wd: thứ học, 0 = Chủ nhật); từ 4 ngày học trở lên thì hôm sát ngày thi để ôn nhẹ (rest), không tính vào giờ học. */
  A.goalWd = (n) => [1, 2, 3, 4, 5, 6, 0].slice(0, clamp(Math.round(num(n, 6)), 1, 7));
  A.goalStudy = (examDays, wd, from) => { const D = [], t = from ? new Date(from) : new Date(); t.setHours(0, 0, 0, 0); let rest = null; for (let i = 0; i < examDays; i++) { const d = new Date(t); d.setDate(d.getDate() + i); if (wd.includes(d.getDay())) D.push(d); }
    if (D.length >= 4) { const e = new Date(t); e.setDate(e.getDate() + examDays - 1); if (+D[D.length - 1] === +e) rest = D.pop(); } return { days: D, rest }; };
  /* Số tuần để học h giờ, x giờ mỗi ngày, dpw ngày mỗi tuần. Còn N ngày học, W tuần tới ngày thi: đủ giờ thì không vượt W, thiếu giờ thì luôn hơn W, nên số tuần nêu ra không bao giờ trái với chữ Kịp, Chưa kịp */
  A.goalWks = (h, x, dpw, N, W) => { const c = Math.ceil(h / (x * dpw) - 1e-9); return !W ? c : h <= N * x + 0.1 ? Math.min(c, W) : Math.max(c, W + 1); };
  A.goalFit = (w, W, buf, du) => (!W ? 'free' : w > W ? 'late' : (du == null ? W - w : du) < Math.min(buf, Math.floor(W / 4)) ? 'tight' : 'ok');
  /* Học xong còn dư mấy tuần tới ngày thi, tính theo NGÀY rồi mới ra tuần (28/12/2026: làm tròn tuần hai đầu thì dư 2,4 tuần bị ghi thành 1). h số giờ phải học, x giờ mỗi ngày, dpw số ngày học mỗi tuần, ngay số ngày tới ngày thi */
  A.goalDu = (h, x, dpw, ngay) => Math.max(0, Math.floor((ngay - h / Math.max(0.25, x) * 7 / Math.max(1, dpw)) / 7 + 0.35));

  A.goalMonthPrice = (G, n, exam, goal, at) => { n = Math.max(1, Math.round(num(n, 1))); G = G || {}; const b = oBang(G.mTable, G, exam, 1) || mBase(G, exam, goal), was = oBang(G.mTable, G, exam, n) || lenDan(b, n, (i) => mOff(G, i)); let price = was, camp = null;
    A.campLive(exam, at).forEach((c) => { if (!mocs(c).includes(n)) return; const v = Math.round(b * n * (1 - clamp(num(c.pct, 0), 0, 90) / 100) / 100) * 100; if (v < price) { price = v; camp = c; } });
    return { months: n, base: b, full: b * n, off: Math.round(mOff(G, n) * 100), price, was, camp }; };
  /* Mức tài trợ thành viên: giảm trên giá thường, không cộng dồn chiến dịch; chiến dịch mà thấp hơn thì lấy giá chiến dịch, người có mã không phải trả hơn người không có */
  A.goalCutPrice = (G, n, exam, pct) => { const q = A.goalMonthPrice(G, n, exam), full = q.was, cut = Math.floor(full * (100 - Math.max(1, Math.min(100, +pct || 0))) / 100 / 1000) * 1000; return { full, price: Math.min(cut, q.price) }; };
  /* Đang chọn n tháng mà mốc dài hơn thấp tiền hơn hoặc bằng tiền (bảng giá: 6 tháng thấp hơn 5, 9 tháng bằng 8; hoặc mốc ưu đãi): trả mốc gần nhất { m, price }. pr(m): giá màn hình đang hiện cho m tháng */
  A.campBetter = (n, exam, pr, max) => { const p0 = pr(n), mx = max || A.goalMonthMax(A.GOAL); let M = 0; for (let m = n + 1; m <= mx && !M; m++) if (pr(m) > 0 && pr(m) <= p0) M = m; return M ? { m: M, price: pr(M) } : null; };

  A.goalExams = (G, D) => exams(G, D);
  A.goalLadder = (G, D, exam) => ladder(G, D, exam);
  A.goalGoals = (G, D, exam) => goals(G, D, exam);

  /* Số tạm của một tốc độ chưa có chương trình riêng ở chặng c (anh 28/12/2026; bảng các dòng còn tạm: docs/04). Số bài = % số bài của bản Bình thường (GOAL.paceTam, sửa ở admin), giờ mỗi bài = tốc độ đã có gần nhất (gan: bản Nhanh thật, không có thì chính bản Bình thường).
     Tỷ lệ suy từ APTIS: Nhanh 24 trên 36 bài, tức hai phần ba; Cấp tốc bớt thêm một nấc hai phần ba nữa. Đổi tốc độ giữa chặng thì học chương trình mới từ Bài 1 */
  A.goalTam = (G, c, sp, hb, gan) => { const T = num(((G || {}).paceTam || {})[sp], sp === 'rush' ? 44 : 67), n0 = +c.sessions || 0, n = Math.max(1, Math.round(n0 * clamp(T, 1, 100) / 100)), g = gan || c;
    return Object.assign({}, c, { tam: sp, sessions: n, hours: Math.round(n * sesH(g, num(hb, 2))), perDay: 0, why: '', doneN: 0 }); };
  const calc = (ans, G, D) => {
    const O = Object.assign({ base: 75, min: 25, max: 95, jump: 5, shortK: 55, extraK: 15, extraMax: 0, classBonus: 5, noDate: 1 }, G.odds || {});
    const HB = num(G.hoursPerSession, 2), HD = num(G.hoursPerMock, 3), MI = ans.mine || null, DAYS = clamp(num(MI && MI.dpw, num(G.daysPerWeek, 6)), 1, 7), BUF = Math.max(0, num(G.bufferWeeks, 2)), PW = Math.max(1, num(G.classPerWeek, 3));
    const EX = exams(G, D), exam = EX.includes(ans.exam) ? ans.exam : EX[0];
    if (!exam) return { ok: false };
    /* Giá theo kỳ thi (priceBy, như A.planFor trong account.js): hàm thuần nên tự tính, web chép file này vẫn đúng giá */
    const EPL = (D.APP_PLANS || []).map((p) => { const v = p && p.priceBy ? p.priceBy[exam] : null; return v == null || v === '' || !(+v >= 0) ? p : Object.assign({}, p, { price: +v }); });
    const R = ranks(G, D, exam), GL = goals(G, D, exam), LD = ladder(G, D, exam);
    const rk = (x) => R.indexOf(String(x));
    let now = rk(ans.now) >= 0 ? String(ans.now) : (LD[1] || LD[0])[0]; /* chưa chọn: tạm từ bậc thứ 2 (vd. có nền A2) */
    let goal = GL.some((g) => g[0] === String(ans.goal)) ? String(ans.goal) : (GL[0] || [''])[0];
    if (rk(goal) <= rk(now)) { const up = GL.find((g) => rk(g[0]) > rk(now)); if (up) goal = up[0]; }
    const want = ans.focus === 'class' && !ans.pace ? 'lop' : ['fast', 'rush', 'lop'].includes(ans.pace) ? ans.pace : 'mid'; /* lop: lớp Cấp tốc có giáo viên, mua thêm ở mục Thêm để học hiệu quả hơn; "Chậm mà chắc" = Bình thường */
    const focus = ans.focus === 'addon' ? 'addon' : 'app';
    const hpd = Math.max(0.25, num(ans.hpd, 1)), W = Math.max(0, Math.round(num(ans.weeks, 0)));
    /* ans.mine (app, học viên đang học kỳ thi này; A.goalMine ở plan.js): nhịp học thật, số ngày mỗi tuần, giờ còn lại đúng như trang Lộ trình. Web, khách: không có, tính theo số thiết kế */
    const RATE = MI ? clamp(num(MI.rate, 1), 0.5, 2) : 1, eDay = Math.round(num(ans.examDays, 0)), NS = !W ? 0 : eDay > 0 ? A.goalStudy(eDay, (MI && MI.wd) || A.goalWd(DAYS)).days.length : W * DAYS, wks = (h, x) => A.goalWks(h, x, DAYS, NS, W);
    const CL = (G.classes || []).filter((x) => x && findC(D, x.cid));
    const HTRAN = Math.max(num(G.mHpdCap, 3), num(G.mHpdMax, 6)); /* số giờ mỗi ngày nhiều nhất app còn nhận; trên các nút chọn (mHpdCap) thì chỉ có khi học viên bấm lời khuyên "Học N giờ mỗi ngày" */
    const clsOf = (id) => CL.find((x) => x.cid === id);

    /* Lộ trình thường: các khóa trong PATHS có target cao hơn trình độ hiện tại, không vượt đầu ra */
    const route = pathOf(D, exam).filter((c) => !c.altOf && rk(c.target) > rk(now) && rk(c.target) <= rk(goal));
    /* Ba tốc độ ở mọi chặng (anh 28/12/2026: "mặc định là đã có đủ các nhịp, chỉ khác nhau khung chương trình và thời gian"): chặng đã có khóa riêng cho tốc độ đó (altOf) thì lấy số của khóa;
       chưa có thì dùng SỐ TẠM suy từ bản Bình thường theo GOAL.paceTam (A.goalTam). ACA điền chương trình thật ở admin thì mọi nơi tự đổi. Lớp Cấp tốc có giáo viên (GOAL.classes) là món mua thêm, không phải một tốc độ */
    const spOf = (c) => (['fast', 'rush'].includes(c.speed) ? c.speed : clsOf(c.id) ? 'lop' : 'fast'), near0 = !!route.length && rk(now) === rk(route[0].target) - 1;
    const banCua = (c, sp) => (near0 || sp !== 'lop' ? (D.COURSES || []).find((x) => x && x.exam === exam && x.altOf === c.id && x.cur !== false && (clsOf(x.id) ? 'lop' : spOf(x)) === sp) : null); /* cur false: tốc độ chưa đủ chương trình (A.curReady) thì chưa cho chọn */
    const lopC = route.length === 1 ? banCua(route[0], 'lop') : null;
    /* Chặng đã học xong hết buổi thì thôi không tính, không đếm, không bán lại (người duyệt 23/12/2026); xong cả lộ trình thì giữ chặng cuối để còn chỗ luyện đề */
    const leftOf = (c) => (+c.sessions > 0 ? Math.max(0, 1 - (+c.doneN || 0) / +c.sessions) : 1), xong = (c) => !(leftOf(c) > 0) || ['fast', 'rush'].some((sp) => { const x = banCua(c, sp); return x && !(leftOf(x) > 0); }) /* học xong chặng bằng tốc độ nào cũng là xong chặng */, live = route.filter((c) => !xong(c)), RT = live.length ? live : route.slice(-1), gone = route.length - RT.length;
    const banNhip = (sp) => { const L = RT.map((c) => banCua(c, sp) || A.goalTam(G, c, sp, HB, sp === 'rush' ? banCua(c, 'fast') : null)), con = L.filter((c) => leftOf(c) > 0); return con.length ? con : L.slice(-1); };
    const mocks = (Array.isArray(G.noMock) && G.noMock.includes(exam)) ? 0 : (goal === 'B1' ? num(G.mocksB1, 3) : goal === 'B2' ? num(G.mocksB2, 4) : num(G.mocksOther, 3));

    const build = (cs) => {
      const cl = cs.map((c) => clsOf(c.id)).find(Boolean);
      let appH = 0, gvH = 0, doneH = 0, doneN = 0; /* doneN của khóa: số buổi học viên đã học xong, chỉ tính giờ phần còn lại (vòng chấm 10, 23/12/2026) */
      cs.forEach((c) => { const k = clsOf(c.id); if (k) { gvH += c.sessions * HB; appH += Math.ceil(c.sessions / PW) * DAYS * num(k.selfMin, 45) / 60; } else { const n = Math.min(+c.doneN || 0, +c.sessions || 0); doneN += n; const h = sesH(c, HB); doneH += n * h; appH += ((+c.sessions || 0) - n) * h; } });
      const allH = appH + gvH + doneH + mocks * HD; /* giờ tối thiểu theo thiết kế: không đổi theo nhịp của từng người */
      const same = MI && !cl && MI.sesH != null && String(MI.goal) === goal && cs.every((c) => !c.tam /* nhịp số tạm mang mã chặng gốc, không phải lộ trình đang học */ && MI.legs.includes(c.id)) && MI.legs.every((id) => cs.some((c) => c.id === id) || !leftOf(findC(D, id) || {}));
      return { cs, cl, cc: cl ? findC(D, cl.cid) : null, appH: same ? MI.sesH : cl ? appH : appH * RATE, gvH, doneH, allH, doneN, same: !!same, mockH: same && MI.mockH != null ? MI.mockH : Math.max(0, mocks - num(MI && MI.de, 0)) * HD };
    };
    const normal = build(RT), SPD = { mid: normal, fast: build(banNhip('fast')), rush: build(banNhip('rush')), lop: lopC ? build([lopC]) : null }, pace = SPD[want] ? want : 'mid', B = SPD[pace];

    /* Gói: Khóa lẻ (giá × số khóa) hoặc Trọn bộ; lớp có giáo viên thì học phí lớp */
    const plansFor = (B, needW) => {
      if (B.cl) return [{ id: 'class', cls: true, price: Math.max(0, num(B.cl.fee, 0)), months: 0 }];
      const n = B.cs.filter((c) => !c.owned).length, P = EPL; /* khóa đã có (còn hạn) không tính tiền lại */
      if (!n || !(B.appH + B.mockH > 0)) return []; /* đã học hết, không còn gì phải học: không gợi ý mua */
      /* Bán theo tháng: mỗi số tháng là một gói 'mo:N' mở cả lộ trình kỳ thi (bundle) */
      if (mOn(G)) { const out = []; for (let m = 1; m <= A.goalMonthMax(G); m++) { const q = A.goalMonthPrice(G, m, exam, goal), eb = typeof A.earlyBundle === 'function' ? A.earlyBundle({ mo: m, price: q.price, camp: q.camp }) : null; out.push({ id: 'mo:' + m, mo: m, bundle: true, months: m, price: eb != null ? eb : q.price, pre: q.price, was: q.was, camp: q.camp, early: eb != null, full: q.full, off: q.off }); } /* Early bird (app: A.earlyBundle, % EARLY.moPct): cùng giá với giỏ hàng */ return out; }
      const single = P.filter((p) => !p.bundle && !p.mentorMonths).map((p) => ({ id: p.id, n, price: (+p.price || 0) * n, months: +p.months || 12, unit: +p.price || 0, name: p.name }));
      const bundle = n > 1 ? P.filter((p) => p.bundle && !p.mentorMonths).map((p) => ({ id: p.id, bundle: true, price: +p.price || 0, months: +p.months || 12, name: p.name })) : [];
      const all = single.concat(bundle), maxM = Math.max(...all.map((p) => p.months), 0);
      const minB = bundle.length ? Math.min(...bundle.map((p) => p.price)) : Infinity;
      return all.filter((p) => (p.months * MW >= needW || p.months === maxM) && !(n > 1 && !p.bundle && p.price > minB));
    };
    const pickPlan = (L, needW) => { const fit = L.filter((p) => p.cls || p.months * MW >= needW); const S = (fit.length ? fit : L).slice().sort((a, b) => a.price - b.price || (b.bundle ? 1 : 0) - (a.bundle ? 1 : 0)); return S[0] || null; };

    const unitOf = (a) => { const k = (a.buy || {}).unit, U = k && (D.MENTOR_UNITS || {})[k]; return U && U.on !== false && num(U.price, 0) > 0 ? U : null; };
    const addonList = (B, planId) => {
      const AD = (G.addons || []).filter((a) => a && a.on !== false && a.id && !(Array.isArray(a.notFor) && a.notFor.includes(exam)) && !((a.buy || {}).unit && !unitOf(a)) /* cách mua Mentor đang tắt hoặc chưa có giá thì không chào */), ord = ((G.order || {})[B.cl ? 'class' : focus] || AD.map((a) => a.id)).slice();
      AD.forEach((a) => { if (!ord.includes(a.id)) ord.push(a.id); });
      let L = ord.map((id) => AD.find((a) => a.id === id)).filter(Boolean);
      if (B.cl) L = L.filter((a) => !a.soon || a.id !== 'tutor');
      /* Đang Trọn bộ: gói có bundlePlan (vd. lên Trọn bộ + Mentor) rẻ hơn mua riêng nên đứng trước gói cùng nhóm */
      const bp = EPL.find((p) => p.id === planId);
      if (bp && bp.bundle) { L.sort((a, b) => (a.grp && a.grp === b.grp ? (b.bundlePlan ? 1 : 0) - (a.bundlePlan ? 1 : 0) : 0)); }
      return L;
    };
    /* Mentor theo ngày, tháng (buy.unit): số lượng học viên kéo (ans.qty), công dụng tính theo phần a.per ngày, tháng.
       Mentor theo ngày, tháng cần có gói app (anh 30/12/2026): có mua gói app thì Mentor theo tháng đi cùng gói đó, đúng số tháng (KEM); đã đủ hạn, không mua app thì Mentor không dài hơn hạn app còn lại (MMAX) */
    let KEM = 0, MMAX = 0;
    const qtyOf = (a) => { const U = unitOf(a); if (U && a.buy.unit === 'month' && KEM) return KEM; if (U && a.buy.unit === 'month' && MMAX) return clamp(Math.round(num((ans.qty || {})[a.id], num(a.buy.qty, 1))), 1, Math.min(MMAX, A.unitMax(U))); return U ? clamp(Math.round(num((ans.qty || {})[a.id], num(a.buy.qty, 1))), 1, A.unitMax(U)) : num((a.buy || {}).qty, 1); }, partOf = (a) => (a.per ? Math.min(1, qtyOf(a) / Math.max(1, num(a.per, 1))) : 1);
    const nameOf = (a) => String(a.name || '').replace(/\{n\}/g, qtyOf(a)), modeOf = (a) => (a.buy || {}).unit || '';
    const addonPrice = (a, planId, planPrice) => {
      const bp = EPL.find((p) => p.id === planId), up = a.bundlePlan && bp && bp.bundle ? EPL.find((p) => p.id === a.bundlePlan) : null;
      if (up) return { price: Math.max(0, (+up.price || 0) - planPrice), up: up.id };
      const b = a.buy || {};
      if (b.unit) return { price: !unitOf(a) ? 0 : A.unitPrice(unitOf(a), qtyOf(a)) };
      return { price: Math.max(0, num(a.price, 0)), consult: !num(a.price, 0) };
    };

    /* Khung học WS: có ngày thi thì bằng số tuần tới ngày thi; bán theo tháng mà gói xong trước ngày thi thì bằng hạn gói (Fable 22/12/2026: nhịp khuyến nghị phải khớp số tháng gợi ý) */
    let WS = W;
    /* Giờ, tuần, khả năng đạt cho một tập addon */
    const run = (B, picks, hp) => {
      const AD = (G.addons || []), on = picks.map((id) => AD.find((a) => a.id === id)).filter(Boolean);
      const cut = on.reduce((m, a) => m * (1 - clamp(num(a.cut, 0) * partOf(a), 0, 0.9)), 1);
      const selfH = (B.appH + B.mockH) * cut, total = selfH + B.gvH, free = Math.max(1, WS - Math.min(BUF, Math.floor(WS / 4))), freeW = Math.max(1, W - Math.min(BUF, Math.floor(W / 4))) /* tới ngày thi, không theo hạn gói: học nhiều giờ hơn không bao giờ ra tỷ lệ thấp hơn */; /* lịch ngắn thì chừa ít tuần ôn hơn */
      const self = B.cl ? num(B.cl.selfMin, 45) / 60 : 0;
      const recD = B.cl ? self : WS ? clamp(Math.ceil(selfH / (free * DAYS) * 4) / 4, 0.25, 24) : Math.min(hp, 1.5);
      const useD = B.cl ? self : WS ? Math.min(recD, hp) : recD;
      const weeks = B.cl ? Math.ceil(B.cc.sessions / PW) + Math.ceil(B.mockH * cut / (Math.max(useD, 0.5) * DAYS)) : wks(selfH, useD);
      const cover = B.cl ? 1 : W ? hp * DAYS * freeW / selfH : num(O.noDate, 1.1);
      const lv = Math.max(1, rk(goal) - rk(now) - gone);
      let p = O.base - O.jump * (lv - 1) + (cover < 1 ? -O.shortK * (1 - cover) : Math.min(O.extraMax, (cover - 1) * O.extraK)) + (B.cl ? O.classBonus : 0);
      if (B.cl && hp < self) p -= O.shortK * (1 - hp / self); /* lớp: không đủ giờ tự học ngoài lớp */
      p += on.reduce((s, a) => s + num(a.gain, 0) * partOf(a), 0);
      if (B.cl && W && weeks > W) p = Math.min(p, O.base - 30); /* lớp chạy theo lịch cố định: trễ lịch thì thêm gì cũng không kịp */
      return { selfH, total, recD, useD, weeks, cut, pct: Math.round(clamp(p, O.min, O.max)) };
    };

    /* Gợi ý kèm (R.alt): đang Bình thường thì mời Nhanh, hoặc Cấp tốc khi Bình thường trễ ngày thi; đang Nhanh, Cấp tốc thì mời Bình thường */
    const spdW = (X) => { const r = run(X, [], hpd); return X.cl ? r.weeks : wks(r.total, hpd); }; /* số tuần ở đúng số giờ học viên có */
    const alt = pace !== 'mid' ? normal : SPD.fast;
    /* Khuyến nghị tốc độ (anh 28/12/2026: "với ngày thi, số giờ học, đầu ra, đầu vào thì nên chọn nhịp nào là tối ưu; mỗi nhịp có thời gian tối thiểu, so sánh để khuyến nghị"). TỐC ĐỘ = loại chương trình, tổng số giờ cố định; NGÀY XONG = tổng giờ chia giờ học mỗi ngày.
       Thứ tự: chưa có ngày thi thì Bình thường; tốc độ kỹ nhất (Bình thường, Nhanh, Cấp tốc) học hết trước ngày thi ở đúng số giờ đang có; không có thì tốc độ gần khả năng nhất (cần ít giờ nhất mỗi ngày). Đang học dở tốc độ nào thì học tiếp tốc độ đó.
       kind: more = thêm giờ (còn trong các nút chọn) là học hết; none, short = giờ cần quá mọi nút hoặc ngày thi quá gần, A.goalAdvise nêu các cách */
    const CAP = num(G.mHpdCap, 3) > 0 ? num(G.mHpdCap, 3) : 24, STOPS = (G.hpdOptions || [0.5, 1, 1.5, 2, 3]).map(Number).filter((x) => x > 0 && x <= CAP).sort((a, b) => a - b), ADM = Math.min(CAP, num(G.advMaxH, 2)), floorW = Math.ceil(Math.max(0, num(G.advMinWeeks, 4)) * (route.length ? RT.reduce((t, c) => t + leftOf(c), 0) : 1) - 1e-9) /* theo phần còn phải học */, tooShort = !!W && W < floorW;
    const RUN0 = {}, r0Of = (k) => RUN0[k] || (RUN0[k] = run(SPD[k], [], hpd)), wkAt = (k, x) => (SPD[k].cl ? r0Of(k).weeks : wks(r0Of(k).total, Math.min(x, HTRAN)));
    const needOf = (k) => (SPD[k].cl ? (SPD[k].gvH + SPD[k].appH) / (Math.ceil(SPD[k].cc.sessions / PW) * DAYS) : 0); /* lớp: giờ mỗi ngày trong các tuần có lớp (giờ trên lớp + tự học), không chia đều sang tuần luyện đề */
    /* Giờ tối thiểu mỗi ngày của từng tốc độ (anh 30/12/2026: "cần học tối thiểu bao nhiêu tiếng mỗi ngày, khác nhau chỗ đó"; GOAL.paceMinH). Nhanh, Cấp tốc: chưa đủ mức này thì app không khuyên; Bình thường chỉ ghi mức nên có; đang học dở thì không chặn */
    const itNhat = (k) => (SPD[k].cl ? 0 : A.paceMin(G, k)), chan = (k) => (k === 'mid' || SPD[k].doneN > 0 ? 0 : itNhat(k));
    const fitAt = (k, x) => (!W || wkAt(k, x) <= W) && x >= needOf(k) - 1e-9 && x >= chan(k) - 1e-9, waitOk = (k) => !W || !SPD[k].cl || r0Of(k).weeks + Math.max(0, num(G.classWaitWeeks, 1)) <= W /* lớp: chừa tuần chờ khai giảng mới gợi ý */, minOf = (k) => (tooShort ? 0 : STOPS.find((x) => fitAt(k, x)) || 0);
    const KS = ['mid', 'fast', 'rush'].filter((k) => SPD[k] && SPD[k].cs.length), own1 = KS.find((k) => fitAt(k, hpd) && waitOk(k)), daHoc = (k) => (SPD[k].doneN || 0) / Math.max(1, SPD[k].cs.reduce((t, c) => t + (+c.sessions || 0), 0)), dangSp = KS.slice().sort((a, b) => daHoc(b) - daHoc(a)).filter((k) => daHoc(k) > 0)[0] || '' /* tốc độ học viên đang học dở */,
      /* Đã học nhiều (quá GOAL.dkNhieu % chương trình): giữ tốc độ đang học, chỉ khuyên đổi khi giữ thì không tới được ngày thi. Mốc 33%: Nhanh bằng hai phần ba số bài của Bình thường, học quá một phần ba thì học tiếp còn ít bài hơn đổi sang Nhanh từ Bài 1. Học ít hơn mốc thì khuyên như người mới, nhưng tốc độ đang học vẫn đứng trước khi còn kịp */
      nhieu = !!dangSp && daHoc(dangSp) * 100 >= num(G.dkNhieu, 33), hard1 = KS.filter((k) => minOf(k) && waitOk(k)).sort((a, b) => minOf(a) - minOf(b))[0],
      /* Chỉ Cấp tốc mới vừa số giờ đang có, mà thêm nhiều nhất 30 phút mỗi ngày là học được tốc độ kỹ hơn: khuyên tốc độ kỹ hơn, không đẩy người còn nhiều thời gian sang chương trình rút gọn nhất (hội đồng 28/12/2026) */
      kyHon = own1 === 'rush' && W > num(G.advRushWeeks, 8) ? [dangSp /* đang học dở thì xét tốc độ đó trước */, 'mid', 'fast'].find((k) => KS.includes(k) && minOf(k) && minOf(k) <= Math.min(ADM, hpd + 0.5) + 1e-9) : '';
    const adv = !B.cl && B.doneN > 0 && !(B.appH + B.mockH > 0) ? { pace: '', kind: 'done' } : !W ? { pace: dangSp || 'mid', kind: 'free' } : tooShort && !own1 ? { pace: '', kind: 'short' }
      : dangSp && fitAt(dangSp, hpd) && (nhieu || KS.indexOf(own1) >= KS.indexOf(dangSp) /* mới học ít mà đủ thời gian học tốc độ kỹ hơn thì khuyên tốc độ kỹ hơn */) ? { pace: dangSp, kind: 'ok' } : nhieu && minOf(dangSp) && minOf(dangSp) <= ADM ? { pace: dangSp, kind: 'more' } /* đang học dở thì học tiếp chương trình đó, thêm giờ mà không quá nặng thì không mời đổi sang chương trình khác phải học lại từ đầu */
      : kyHon ? { pace: kyHon, kind: 'more' } : own1 ? { pace: own1, kind: own1 === 'mid' ? 'ok' : 'faster' } : hard1 ? { pace: hard1, kind: 'more' } : { pace: '', kind: 'none' };
    adv.tight = adv.kind === 'ok' && wkAt('mid', hpd) > W - Math.min(BUF, Math.floor(W / 4));
    /* Tốc độ chọn sẵn, có nhãn App gợi ý: luôn có một (anh 28/12/2026: "chọn mặc định ở app khuyên"). Không tốc độ nào học hết trước ngày thi thì lấy tốc độ ít giờ nhất, không quay về Bình thường */
    adv.tu = adv.kind === 'done' ? '' : adv.pace || KS.slice().sort((a, b) => r0Of(a).total - r0Of(b).total)[0] || '';
    adv.h = adv.pace ? minOf(adv.pace) : 0; adv.min = !!adv.pace && adv.kind === 'more' && (!W || wkAt(adv.pace, hpd) <= W) /* đủ giờ để học hết, chỉ chưa đủ mức tối thiểu của tốc độ */; adv.midH = KS.includes('mid') ? minOf('mid') : 0; adv.midOk = KS.includes('mid') && fitAt('mid', hpd); adv.maxH = ADM; adv.cap = STOPS[STOPS.length - 1] || CAP; adv.floorW = floorW;
    /* Kịp ngày thi hay không, từng tốc độ ở đúng số giờ đang chọn. MỘT cách tính cho thẻ tốc độ, nhãn ở kết quả, app, khách, web: free (chưa có ngày thi), ok, tight (chừa chưa đủ tuần ôn), late, low (lớp cần nhiều giờ hơn) */
    const duOf = (k) => A.goalDu(r0Of(k).total, Math.min(hpd, HTRAN), DAYS, eDay > 0 ? eDay : W * 7);
    const fitOf = (k) => { const f = A.goalFit(wkAt(k, hpd), W, BUF, SPD[k].cl ? null : duOf(k)); return f !== 'late' && SPD[k].cl && hpd < needOf(k) - 1e-9 ? 'low' : f; };
    const speeds = (pace === 'lop' ? ['mid', 'fast', 'rush', 'lop'] : ['mid', 'fast', 'rush']).filter((k) => SPD[k] && SPD[k].cs.length).map((k) => ({ id: k, gio: r0Of(k).total, tam: SPD[k].cs.some((c) => c.tam) /* có chặng còn là số tạm */, total: Math.round(SPD[k].allH), conN: SPD[k].doneN > 0 && !SPD[k].cl ? Math.max(0, SPD[k].cs.reduce((t, c) => t + (+c.sessions || 0) - (c.doneN || 0), 0)) : 0, conH: SPD[k].doneN > 0 && !SPD[k].cl ? Math.round(r0Of(k).total) : 0 /* đang học dở: phần còn lại, theo nhịp học thật */, fee: SPD[k].cl ? num(SPD[k].cl.fee, 0) : 0, cid: SPD[k].cs[0].id, cids: SPD[k].cs.map((c) => c.id), sessions: SPD[k].cs.reduce((t, c) => t + (+c.sessions || 0), 0), cls: !!SPD[k].cl, itNhat: SPD[k].doneN > 0 ? 0 : itNhat(k) /* đang học dở thì tính theo phần còn lại */, chan: chan(k), why: (k !== 'mid' && SPD[k].cs[0].why) || (G.paceWhy || {})[k] || '', weeks: SPD[k].cl ? Math.ceil(SPD[k].cc.sessions / PW) : spdW(SPD[k]), fit: fitOf(k), minH: SPD[k].cl ? STOPS.find((x) => x >= needOf(k) - 1e-9) || 0 : minOf(k),
      needH: SPD[k].cl ? STOPS.find((x) => x >= needOf(k) - 1e-9) || Math.ceil(needOf(k) * 4) / 4 : W ? (eDay > 0 && eDay < 7 ? 0 : Math.ceil(r0Of(k).total / Math.max(1, NS) * 6 - 1e-6) / 6) : 0 /* số thật, làm tròn lên 10 phút; số giờ cần mỗi ngày ở tốc độ này (anh 23/12/2026): cùng số với nút chọn giờ; quá mọi nút thì ghi số thật */ }));

    const base0 = run(B, [], hpd), need0 = W ? Math.max(base0.weeks, W) : base0.weeks + BUF; /* có ngày thi: tuần ôn đã nằm trong W */
    const PL = plansFor(B, need0), MO = PL.length && PL[0].mo;
    /* Số tháng gợi ý (web 22/12/2026): tháng = 52,18/12 = 4,348 tuần (13 tuần ra đúng 3 tháng, không 4); chỉ đủ học hết lộ trình + tuần ôn, không kéo tới ngày thi xa
       (thi sau 1 năm mà 3 tháng là xong thì gợi ý 3 tháng); có ngày thi gần hơn thì lấy tới ngày thi */
    /* Tuần học thật ở đúng số giờ học viên chọn: base0.weeks đã giãn theo ngày thi xa nên không dùng (Fable soát 22/12/2026).
       Một nguồn số (anh 22/12/2026: trang khách ghi 15 tuần, 1,25 giờ, 4 tháng mà nút chọn 2 giờ): số tuần hiện cho học viên (R.ownW), số tháng gợi ý, câu A.moFit cùng tính từ số này.
       GOAL.mHpdCap (trần giờ/ngày) chỉ còn tác dụng khi admin đặt nhỏ hơn mức giờ cao nhất; mặc định 3 = không giới hạn với các nút hiện có */
    const wkOwn = wks(base0.total || 0, Math.max(0.25, Math.min(hpd, HTRAN))) || base0.weeks;
    /* Hạn gói tháng đang có của kỳ thi (ngày): gói mới cộng sau hạn này, nên số tháng gợi ý trừ phần còn hạn (Fable soát chéo 22/12/2026) */
    const haveD = Math.max(0, ...pathOf(D, exam).map((c) => +c.left || 0));
    /* Số tuần gói tháng cần phủ = đúng số tuần lộ trình hiện cho học viên (không cộng tuần dự phòng: khách kỹ tính đọc ra hai số tuần, Fable soát 22/12/2026).
       Số tháng gợi ý = số tháng lịch nhỏ nhất (A.moDays) cộng hạn còn lại đủ số ngày đó; A.moFit dùng đúng quy tắc này nên số gợi ý luôn là số "vừa" */
    const needW = wkOwn, eD = Math.round(num(ans.examDays, 0)), REV = Math.max(0, num(G.advReview, 8)), toExam = W ? (eD > 0 ? eD : W * 7) : 0, late = !!W && wkOwn > W, xa = !!W && !late && W - wkOwn > REV;
    /* Gói phải phủ tới đâu (3 chuyên gia cân 28/12/2026, thay luật "đủ học hết, kể cả khi quá ngày thi"):
       chưa có ngày thi: đủ học hết (được bớt vài ngày nghỉ, GOAL.moRestCut); chưa kịp ngày thi: chỉ tới ngày thi, không bán dài hơn (dời thi thì A.goalAdvise có phương án riêng);
       kịp và thi trong vòng advReview tuần sau khi học xong: tới ngày thi, vì còn cần đề để ôn; thi xa hơn: học hết cộng tuần ôn.
       lesD: số ngày ít nhất để học hết; needMin: số ngày ít nhất gói phải phủ */
    const nDay = Math.ceil((base0.total || 0) / Math.max(0.25, Math.min(hpd, HTRAN)) - 1e-9), wdN = (MI && MI.wd) || A.goalWd(DAYS), ND = nDay > 0 ? A.moNeedDays(nDay, wdN, num(G.moRestCut, 3)) : null, lesD = ND ? Math.min(needW * 7, W ? ND.nat : ND.min) : needW * 7;
    const needDays = !W ? needW * 7 : xa ? (needW + BUF) * 7 : toExam, needMin = !W ? lesD : xa ? lesD + BUF * 7 : !late && toExam - lesD >= BUF * 7 ? Math.max(lesD, toExam - num(G.moRestCut, 3)) /* học xong trước ngày thi đủ tuần ôn thì hạn lệch vài ngày vẫn được: 276 ngày nữa thi, 9 tháng là 274 ngày, không bắt mua tháng thứ 10 vì 2 ngày */ : toExam;
    const thangCan = (min, max) => { let n = max; for (let m = 1; m <= max; m++) if (A.moDays(m) + haveD >= min) { n = m; break; } return n; };
    const needM = MO ? thangCan(needMin, PL.length) : 0;
    /* Số tháng cần của từng tốc độ, chỉ khi chưa có ngày thi, chưa có hạn: A.lauR kẹp theo số này, nên hàng nào ở bảng so tốc độ cũng làm tròn giống hàng đang chọn */
    speeds.forEach((s) => { const d = Math.ceil((s.gio || 0) / Math.max(0.25, Math.min(hpd, HTRAN)) - 1e-9); s.needM = s.cls || !MO || W || haveD ? 0 : s.id === pace ? needM : thangCan(d > 0 ? Math.min(s.weeks * 7, A.moNeedDays(d, wdN, num(G.moRestCut, 3)).min) : s.weeks * 7, A.goalMonthMax(G)); });
    /* Gợi ý của app: tích sẵn theo cách học (auto), dừng khi tới autoTo; không tự thêm thứ chưa có, không thêm mục không làm tăng khả năng đạt */
    const autoN = num((G.auto || {})[B.cl ? 'class' : focus], 0), autoTo = num(G.autoTo, 90);
    const autoOf = (L) => { const auto = [], m0 = !B.cl && focus === 'addon' && autoN > 0 ? L.find((a) => !a.soon && unitOf(a)) : null; if (m0) auto.push(m0.id); /* học viên đã nói muốn có Mentor kèm: luôn tích, không xét tỷ lệ */
      for (const a of L) {
        if (auto.length >= autoN || run(B, auto, hpd).pct >= autoTo) break;
        if (a.soon || (a.grp && auto.some((id) => (L.find((x) => x.id === id) || {}).grp === a.grp))) continue;
        if (run(B, auto.concat(a.id), hpd).pct <= run(B, auto, hpd).pct) continue;
        auto.push(a.id);
      } return auto; };
    /* Gói gợi ý chọn theo TỔNG tiền sau khi cộng phần thêm (vd. Trọn bộ + Mentor có thể rẻ hơn 2 khóa lẻ + Mentor riêng) */
    const costOf = (p, picks) => { const L = addonList(B, p.id); return p.price + picks.map((id) => L.find((a) => a.id === id)).filter((a) => a && !a.soon).reduce((t, a) => t + addonPrice(a, p.id, p.price).price, 0); };
    const fitPL = PL.filter((p) => p.cls || p.months * MW >= need0);
    /* Đang có chiến dịch mà mốc dài hơn lại rẻ hơn số tháng cần học: gợi ý thẳng mốc đó (23/12/2026). needMonths vẫn là số tháng cần, sugMonths là số tháng app gợi ý mua */
    const giaM = (m) => (typeof A.moPay === 'function' ? A.moPay(A.goalMonthPrice(G, m, exam, goal)) /* web: giá đã trừ Early bird như trên màn */ : (PL[m - 1] || {}).price);
    const upM = MO && needM ? A.campBetter(needM, exam, giaM, PL.length) : null, sugM = upM ? upM.m : needM;
    const sug = MO ? PL[sugM - 1] : (fitPL.length ? fitPL : PL).map((p) => { const pk = Array.isArray(ans.picks) ? ans.picks : autoOf(addonList(B, p.id)); return { p, t: costOf(p, pk) }; })
      .sort((a, b) => a.t - b.t || (b.p.bundle ? 1 : 0) - (a.p.bundle ? 1 : 0)).map((x) => x.p)[0] || pickPlan(PL, need0);
    const plan = PL.find((p) => p.id === ans.plan) || sug;
    if (MO && plan) KEM = plan.months; else if (haveD > 0) { while (MMAX < 36 && A.moDays(MMAX + 1) <= haveD) MMAX++; if (D.mentorCap >= 0) MMAX = Math.min(MMAX, D.mentorCap); /* đang còn Mentor: phần mua thêm cộng sau, vẫn không dài hơn app */ }
    if (MO && W && plan && plan.months) WS = Math.min(W, Math.max(A.moDays(needM) + haveD >= needMin ? wkOwn : 0, Math.floor(Math.max(plan.months, needM) * MW + haveD / 7))); /* gói gợi ý luôn phủ hết lộ trình, kể cả khi ngắn hơn số tuần vài ngày */
    const L = addonList(B, plan && plan.id).filter((a) => modeOf(a) !== 'month' || KEM || MMAX || !mOn(G)); /* app còn dưới một tháng: chỉ mua Mentor theo ngày */
    const auto = autoOf(L);
    const same = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
    const own = (Array.isArray(ans.picks) && !same(ans.picks.filter((id) => L.some((a) => a.id === id)), auto)) || (!!ans.plan && !!plan && !!sug && plan.id !== sug.id); /* đúng bằng gợi ý thì vẫn là "đang theo gợi ý" */
    const chosen = (Array.isArray(ans.picks) ? ans.picks : auto).filter((id) => L.some((a) => a.id === id));
    const real = chosen.filter((id) => !(L.find((a) => a.id === id) || {}).soon), soonOn = chosen.filter((id) => !real.includes(id));
    const P = run(B, real, hpd), Ps = soonOn.length ? run(B, chosen, hpd) : null;
    const maxD = Math.min(Math.max(...(G.hpdOptions || [3]).map(Number), 1), num(G.mHpdCap, 3) > 0 ? num(G.mHpdCap, 3) : 24); /* mốc cao nhất học viên chọn được (thanh giờ học bỏ mốc trên trần mHpdCap) */
    const best = run(B, L.filter((a) => !a.soon).reduce((acc, a) => (a.grp && acc.some((id) => (L.find((x) => x.id === id) || {}).grp === a.grp) ? acc : acc.concat(a.id)), []), maxD);
    const hopeless = !!W && (B.cl ? P.weeks > W : best.recD > maxD && P.weeks > W); /* học vừa hết đúng ngày thi (chỉ thiếu tuần ôn) là sát giờ, không phải chưa kịp: bài quét của web bắt được 22/12/2026 */
    const ifMore = !B.cl && W && P.recD > hpd && P.recD <= maxD ? { d: P.recD, pct: run(B, real, P.recD).pct } : null;

    const planPrice = plan ? plan.price : 0;
    const rows = L.map((a) => {
      const on = chosen.includes(a.id), b0 = on ? real.filter((x) => x !== a.id) : real.filter((x) => !a.grp || (L.find((y) => y.id === x) || {}).grp !== a.grp);
      const with1 = a.soon ? run(B, b0.concat(a.id), hpd) : run(B, b0.concat(a.id), hpd), r0 = run(B, b0, hpd), pr = addonPrice(a, plan && plan.id, planPrice);
      return { id: a.id, name: nameOf(a), desc: a.desc || '', grp: a.grp || '', mode: modeOf(a), mid: unitOf(a) ? { day: 'md', week: 'mw', month: 'mm' }[a.buy.unit] + ':' + qtyOf(a) : '', max: unitOf(a) ? A.unitMax(unitOf(a)) : 0, per: !!a.per, qty: qtyOf(a), on, soon: !!a.soon, gain: with1.pct - r0.pct, to: with1.pct, saveW: Math.max(0, r0.weeks - with1.weeks), price: pr.price, was: pr.was || 0, up: pr.up || '', consult: !!pr.consult };
    });
    const ich = (r) => r.on || r.soon || r.gain > 0 || r.saveW > 0, giu = rows.filter(ich); /* gói Mentor giữ hoặc bỏ cả nhóm, để thanh Theo ngày / Theo tuần / Theo tháng không thiếu dòng */
    for (let i = rows.length - 1; i >= 0; i--) if (!ich(rows[i]) && !(rows[i].grp && giu.some((r) => r.grp === rows[i].grp))) rows.splice(i, 1); /* không chào mục không giúp gì */
    const steps = [{ name: '', pct: base0.pct }];
    { let acc = []; L.forEach((a) => { if (a.soon) return; if (a.grp && acc.some((id) => (L.find((x) => x.id === id) || {}).grp === a.grp)) return; acc = acc.concat(a.id); steps.push({ id: a.id, name: nameOf(a), soon: !!a.soon, pct: run(B, acc, hpd).pct }); }); }
    const addCost = rows.filter((r) => r.on && !r.soon).reduce((s, r) => s + r.price, 0);

    /* Đơn hàng cho trang thanh toán (A.checkout) */
    const cart = { items: [], mentor: '' };
    if (plan && !plan.cls) {
      const up = rows.find((r) => r.on && r.up), first = B.cs.find((c) => !c.owned) || B.cs[0];
      if (plan.bundle) cart.items = [{ cid: first.id, plan: up ? up.up : plan.id }];
      else cart.items = B.cs.filter((c) => !c.owned).map((c) => ({ cid: c.id, plan: plan.id }));
    }
    rows.filter((r) => r.on && !r.soon && !r.up).forEach((r) => { const a = L.find((x) => x.id === r.id), b = a.buy || {}; if (b.unit) cart.mentor = r.mid; });

    /* Kết luận */
    let kind = B.cl && W && P.weeks > W ? 'classLate' : B.cl && hpd < needOf(pace) - 1e-9 ? 'classLow' : !W ? 'free' : B.cl ? (P.weeks + BUF <= W ? 'classOk' : P.weeks <= W ? 'classTight' : 'classLate') : hopeless ? 'hopeless' : P.weeks > W ? 'late' : P.recD <= hpd && P.weeks + BUF <= W ? 'ok' : 'tight';
    const tag = { free: 'grn', ok: 'grn', classOk: 'grn', classTight: 'amb', classLow: 'amb', tight: 'amb', late: 'red', hopeless: 'red', classLate: 'red' }[kind];
    let fitW = 0; if (kind === 'hopeless') fitW = Math.ceil(base0.selfH / (Math.max(hpd, 1) * DAYS)) + BUF;

    return {
      ok: true, du: !W ? 0 : B.cl ? Math.max(0, W - wkOwn) : A.goalDu(base0.total, Math.min(hpd, HTRAN), DAYS, eDay > 0 ? eDay : W * 7), WS, exD: W ? toExam : 0, haveD, needW, needD: needDays, needMin, lesD, xa, needDay: ND ? nDay : 0, wd: wdN, ownW: wkOwn, exam, goal, now, done: !B.cl && B.doneN > 0 && !(B.appH + B.mockH > 0), nowFrom: gone ? '' : (LD.find((x) => x[0] === now) || [])[2] || '', pace, focus, hpd, W, days: DAYS, buffer: BUF, hb: HB, hbs: [...new Set(B.cs.filter((c) => !clsOf(c.id)).map((c) => Math.round(sesH(c, HB) * 10) / 10))].sort((a, b) => a - b) /* số giờ mỗi bài của các chặng trong lộ trình, vd [2, 3] */, hd: HD, perWeek: PW,
      dangSp, nhieu, doneN: B.doneN, courses: B.cs.map((c) => ({ id: c.id, sessions: +c.sessions || 0, hb: sesH(c, HB), perDay: +c.perDay || 0, doneN: Math.min(+c.doneN || 0, +c.sessions || 0), cls: !!clsOf(c.id), tam: c.tam || '', content: !c.tam && (!!c.content || !!c.owned || !!c.ready), owned: !!c.owned })),
      cls: B.cl ? { cid: B.cl.cid, selfMin: num(B.cl.selfMin, 45), fee: num(B.cl.fee, 0) } : null,
      alt: alt && (() => { const w = spdW(alt); return !W || w <= W ? { pace: alt === normal ? 'mid' : 'fast', sessions: alt.cs.reduce((t, c) => t + (+c.sessions || 0), 0), courses: alt.cs.map((c) => c.id), cls: !!alt.cl, weeks: w, fast: alt !== normal, owned: alt.cs.every((c) => c.owned) } : null; })(),
      adv, minH: !B.cs.length ? 0 : B.cl ? STOPS.find((x) => x >= needOf(pace) - 1e-9) || CAP : minOf(pace), speeds, lop: lopC && (pace === 'lop' || !W || Math.ceil(lopC.sessions / PW) + Math.max(0, num(G.classWaitWeeks, 1)) <= W) /* lớp xong sau ngày thi thì không mời */ && !(B.doneN > 0 && nhieu) ? { cid: lopC.id, fee: num(SPD.lop.cl.fee, 0), sessions: +lopC.sessions || 0, weeks: Math.ceil(lopC.sessions / PW), selfMin: num(SPD.lop.cl.selfMin, 45) } : null /* lớp có giáo viên của chặng này: món mua thêm */, mocks, mockH: B.mockH * P.cut, appH: B.appH * P.cut, gvH: B.gvH,
      total: P.total, weeks: P.weeks, recD: P.recD, useD: P.useD, pct: P.pct, pctSoon: Ps ? Ps.pct : null, pct0: base0.pct, ifMore, hopeless, fitW, rate: B.cl ? 1 : RATE, same: B.same, lesH: B.appH, studyN: NS,
      plans: PL, plan, suggestedPlan: sug && sug.id, planPrice, addons: rows, steps, picks: chosen, auto, own: own || !!(ans.plan && sug && plan && plan.id !== sug.id) || (!!adv.pace && adv.kind !== 'free' && adv.pace !== pace && speeds.length > 1) /* đang chọn tốc độ khác tốc độ app gợi ý thì không phải đang theo gợi ý */,
      totalPrice: planPrice + addCost, soonOn, cart, kind, tag, byMonth: !!MO, needMonths: needM, sugMonths: sugM, mentorMax: MMAX,
      planShort: plan && !plan.cls && plan.months && P.weeks + (W ? 0 : BUF) > plan.months * MW ? Math.ceil((P.weeks + (W ? 0 : BUF)) / MW - plan.months) : 0 /* lộ trình dài hơn hạn gói: số tháng phải gia hạn thêm */
    };
  };
  /* Khóa đã có nhưng hết hạn trước khi học xong lộ trình (hoặc trước ngày thi) thì không coi là "đã có": tính lại như phải mua (gia hạn).
     D.COURSES[i].left = số ngày còn hạn (A.goalData điền từ tài khoản; không có thì coi như đủ hạn) */
  A.goalCalc = (ans, G, D) => {
    if (ans && ans.pace === 'auto') { /* học viên chưa tự chọn tốc độ: lấy tốc độ app gợi ý, đổi giờ học hay ngày thi thì đổi theo */ const R0 = A.goalCalc(Object.assign({}, ans, { pace: 'mid' }), G, D), p = R0.ok && (R0.adv || {}).tu; return p && p !== R0.pace ? A.goalCalc(Object.assign({}, ans, { pace: p }), G, D) : R0; }
    G = G || {}; D = D || {};
    const R1 = calc(ans, G, D); if (!R1.ok) return R1;
    const needD = R1.needMin || R1.needD || (R1.W || R1.weeks) * 7, renew = R1.courses.filter((c) => c.owned).map((c) => findC(D, c.id)).filter((c) => c && c.left != null && +c.left < needD);
    if (!renew.length) return R1;
    const ids = renew.map((c) => c.id), D2 = Object.assign({}, D, { COURSES: (D.COURSES || []).map((c) => (c && ids.includes(c.id) ? Object.assign({}, c, { owned: false }) : c)) });
    return Object.assign(calc(ans, G, D2), { renew: renew.map((c) => ({ id: c.id, left: +c.left })) });
  };

  /* Giờ viết như app: 1,25 → 1 giờ 15 phút */
  A.goalHm = (h) => { const m = Math.round(h * 60); return m < 60 ? m + ' phút' : Math.floor(m / 60) + ' giờ' + (m % 60 ? ' ' + (m % 60) + ' phút' : ''); };
  /* Câu khuyến nghị. Trả { rec (mã tốc độ gợi ý, '' = không gợi ý), recWhy, recAll (thêm học phí, đầu vào của lớp: web dùng vì không có thẻ tốc độ), note (thay cho gợi ý khi không tốc độ nào hợp), sug (đang chọn tốc độ khác với gợi ý), hours, late, minH, minBtn } */
  A.goalSay = (R, G) => {
    const X = (G || {}).text || {}, hm = A.goalHm, V0 = {}, f = (k, v) => A.dien(X[k], Object.assign({}, V0, v)), a = R.adv || {}, S = R.speeds || [];
    const nm = (id) => String((((G || {}).paceOptions || []).find((o) => o[0] === id) || [id, id])[1]), at = (id) => S.find((s) => s.id === id) || {}, need = (id) => ((G || {}).paceNeed || {})[at(id).cid];
    const far = Math.max((R.cls || R.hpd >= 1 ? R.ownW || R.weeks : Math.ceil(R.total / (R.days || 6) - 1e-9)) + (R.buffer || 0), a.floorW || 0) /* học dưới 1 giờ mỗi ngày: tính ở 1 giờ, không nêu tháng thi mấy năm sau */, d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + far * 7);
    Object.assign(V0, { co: hm(R.hpd), con: A.goalWhenTx(R.W), tuan: A.lauR(R), dau: R.exam + ' ' + R.goal, ngay: R.days, max: hm(a.cap || 3), thang: (d.getMonth() + 1) + '/' + d.getFullYear(), thuong: nm('mid'), nhip: nm(a.pace || R.pace).toLowerCase(), toithieu: hm(a.h || 0) });
    const J = (L) => L.filter(Boolean).join(' '), heavy = (h) => (h > a.maxH ? f('advHeavy') : '');
    const why = (or, full) => (!a.pace ? '' : J([a.kind === 'free' ? f('advFree') : a.kind === 'ok' ? f(a.tight ? 'advTight' : 'advOk') : a.kind === 'faster' ? f('advFaster') : f(a.min ? 'advMin' : 'advMore'), a.kind === 'more' ? heavy(a.h) : '',
      a.pace !== 'mid' && need(a.pace) ? f('advNeed') + (a.midH ? ' ' + f('advNeedElse', { toithieu: hm(a.midH) }) : '') : or && a.pace !== 'mid' && a.midH ? f('advOr', { toithieu: hm(a.midH) }) : ''])), recWhy = why(1);
    const note = R.same && R.lesH < 0.01 && (a.kind === 'short' || a.kind === 'none') && X.advMock ? f('advMock') : a.kind === 'short' ? f('advShort') : a.kind === 'none' ? f('advNone') : '';
    const lateNow = !!R.W && (R.cls ? R.weeks : R.ownW || R.weeks) > R.W, low = R.kind === 'classLow';
    const NH = R.cls ? 0 : Math.max(0, ...R.courses.map((c) => c.perDay || 0)); /* nhịp chương trình khuyên (COURSES[].perDay, ACA nhập); chưa có thì không nói số */
    const HV = { tong: at(R.pace).total || Math.round(R.total), buoi: R.courses.reduce((t, c) => t + c.sessions, 0), kem: R.mocks > 0 && !R.cls ? f('hoursMock', { de: R.mocks }) : '' };
    return { rec: a.pace || a.tu || '', recWhy, recBelow: (a.kind === 'more' || (a.kind === 'ok' && !a.tight)) && a.pace === R.pace && !R.cls ? (a.pace !== 'mid' && need(a.pace) ? f('advNeed') : '') : recWhy /* câu dưới 3 thẻ tốc độ: đầu kết quả đã nói kịp hay số giờ ít nhất thì không nói lại */, recAll: recWhy, note, sug: a.pace && a.kind !== 'free' && a.pace !== R.pace && S.length > 1 ? J([f('advSug', { ten: nm(a.pace).toLowerCase() }), why(R.pace !== 'mid' || !(R.minH > R.hpd), 1)]) : '',
      hours: R.done ? f('doneT') : !R.cls && R.doneN && X.hoursLeft ? f('hoursLeft', Object.assign({}, HV, { hoc: R.doneN, tong: Math.round(R.total), bai: R.courses.reduce((t, c) => t + (c.sessions - (c.doneN || 0)), 0), kem: R.mockH > 0 ? f('hoursDe', { de: Math.round(R.mockH / R.hd) }) : '', nhip: R.rate !== 1 ? f('hoursRate', { gio: hm(Math.round((+(R.courses[0] || {}).hb || R.hb) * R.rate * 12) / 12) }) : '' })) : f(R.cls ? 'hoursCls' : 'hoursApp', HV) + (NH ? ' ' + f('hoursPer', { nhip: A.goalHm(NH) }) : ''),
      late: low ? f('classLowMin', { toithieu: hm(R.minH) }) : !lateNow || R.cls ? '' : note || (R.minH ? J([f('lateGap'), f('lateMin', { toithieu: hm(R.minH) }), heavy(R.minH)]) : f('advNone')), minH: (low || (lateNow && !R.cls)) && R.minH ? R.minH : 0, lateWhy: lateNow && !R.cls && R.minH ? J([f('lateGap'), heavy(R.minH)]) : '' /* dưới tiêu đề đã nói số giờ ít nhất */, minBtn: f('minBtn', { toithieu: hm(R.minH) }) };
  };

  /* THỜI GIAN HỌC GHI THEO THÁNG (anh 28/12/2026: "thống nhất chọn theo tháng cho dễ hình dung"): phép tính vẫn theo ngày, tuần, chỉ chỗ hiện cho người đọc đổi ra tháng, làm tròn nửa tháng; dưới 4 tuần thì ghi tuần.
     lauTx(w): thời gian CẦN học w tuần, làm tròn lên (trừ mấy ngày cuối tuần cuối) để không bao giờ ngắn hơn số tháng nên đăng ký quá nửa tháng; lauTx(w, 'du'): thời gian còn dư, làm tròn xuống.
     lauTx(w, 'con'): làm tròn gần nhất, dùng cho từng chặng và thời gian tới ngày thi. lauNgay(d): một khoảng d ngày. goalWhenTx(w): còn bao lâu nữa thi, cùng chữ với nút chọn ngày thi.
     lauR(R): thời gian học của cả lộ trình, kẹp cho khớp hai số đứng cạnh nó: số tháng nên đăng ký (không ghi "xong sau 6,5 tháng, gói 6 tháng là đủ") và ngày thi (chưa kịp thì thời gian cần luôn dài hơn thời gian còn) */
  const soT = (v) => String(v).replace('.', ',') + ' tháng', nuaT = (d, k) => k(d / 30.44 * 2) / 2;
  A.lauSo = (w, kieu) => (kieu === 'du' ? nuaT(w * 7 + 3, Math.floor) : kieu === 'con' ? nuaT(w * 7, Math.round) : nuaT(w * 7 - 4, Math.ceil));
  A.lauTx = (w, kieu) => (!(w >= 4) ? Math.max(0, Math.round(w) || 0) + ' tuần' : soT(A.lauSo(w, kieu)));
  /* Dòng dưới thanh số tháng: học được tới ngày nào; hết hạn trước ngày thi thì nói rõ mấy ngày (mẫu: UI_TEXT.gxMoEnd, gxMoEndT). App và web dùng chung */
  A.moHet = (R, m, tx, txT) => { const end = A.moEnd(m, (R.haveD || 0) > 0 ? Date.now() + R.haveD * 864e5 : undefined), con = R.W ? R.exD - (R.haveD || 0) - A.moDays(m) : 0; return A.dien(con > 0 && !R.cls ? txT || tx : tx, { ngay: String(end.getDate()).padStart(2, '0') + '/' + String(end.getMonth() + 1).padStart(2, '0') + '/' + end.getFullYear(), kythi: R.exam, truoc: con < 14 ? con + ' ngày' : A.lauNgay(con) }); };
  A.lauNgay = (d) => (d < 25 ? Math.max(1, Math.round(d / 7)) + ' tuần' : soT(nuaT(d, Math.round)));
  A.goalWhenTx = (w) => (w >= 52 ? '1 năm' : A.lauTx(w, 'con'));
  A.lauR = (R) => { const w = R.cls ? R.weeks : R.ownW || R.weeks, M = +R.needMonths || 0; if (!(w >= 4)) return A.lauTx(w); let v = A.lauSo(w); if (!R.cls && !R.W && !R.haveD && M) v = Math.max(M - 0.5, M < A.goalMonthMax(A.GOAL || {}) ? Math.min(M, v) : v); if (R.haveD && !M && w * 7 - R.haveD <= 10 && !(R.W && w > R.W)) v = Math.min(v, Math.max(A.lauSo(w, 'con') - 0.5, Math.floor(R.haveD / 30.4 * 2) / 2)); /* hạn đang có đủ học hết thì không ghi dài hơn hạn đó */ if (R.W && w > R.W) v = Math.max(v, A.lauSo(R.W, 'con') + 0.5); return soT(Math.max(1, v)); };
  /* Điền {tên} vào câu. Số đã kèm đơn vị ("2,5 tháng") mà câu cũ trong admin còn ghi "{tuan} tuần" thì bỏ chữ tuần đứng sau */
  A.dien = (t, V) => String(t || '').replace(/\{(\w+)\}( tuần| tháng)?/g, (m, k, dv) => { const v = V && V[k]; return v == null ? m : /( tuần| tháng| năm)$/.test(v) ? v : v + (dv || ''); });
  A.goalHpdTx = (h) => A.goalHm(h).replace(/(giờ \d+) phút$/, '$1'); /* trên nút: 1 giờ 30 */
  /* Phần đầu kết quả tư vấn, app, màn khách và web dùng chung (anh chọn 23/12/2026): số buổi và số giờ CỐ ĐỊNH của chương trình trước, rồi mới tới ngày xong theo giờ học mỗi ngày.
     Trả { big, sub, say, line, tag, tone (grn, amb, red) }; pace(id) = nhãn trên thẻ tốc độ */
  /* soon: chặng chưa mở đủ buổi (A.goalSoon ở app, P.soon ở web) thì không nói Kịp, không hứa số tuần ôn */
  /* Trả hàm hỏi theo mã khóa: mỗi tốc độ mở bài một kiểu (APTIS Nhanh đủ bài, Bình thường đang mở dần), nhãn trên từng thẻ tốc độ phải theo đúng tốc độ đó */
  A.goalSoon = () => (!(A.selling && A.selling()) ? () => false /* chưa bán thật: coi như mọi tốc độ đã đủ bài (anh 28/12/2026); bán thật thì báo rõ phần chưa mở */ : (ids) => ids.some((id) => A.sessionsOf(id).length < +(A.findCourse(id) || {}).sessions));
  /* Số giờ mỗi ngày cần để học hết tốc độ s trước ngày thi: tổng giờ chia cho số ngày học được, làm tròn lên 10 phút; khớp với kết luận kịp hay không của phép tính theo tuần */
  /* Giờ ít nhất mỗi ngày của một tốc độ, luôn là một nút giờ có thật: admin nhập số lẻ thì lên nút kế, nhập quá thì về nút cao nhất. Ô tốc độ ở trang khóa đọc cùng hàm này */
  A.paceMin = (G, k) => { const v = num(((G || {}).paceMinH || {})[k], 0), cap = num((G || {}).mHpdCap, 3) > 0 ? num(G.mHpdCap, 3) : 24, st = ((G || {}).hpdOptions || [0.5, 1, 1.5, 2, 3]).map(Number).filter((x) => x > 0 && x <= cap).sort((a, b) => a - b); return v > 0 ? st.find((x) => x >= v - 1e-9) || st[st.length - 1] || v : 0; };
  A.goalCan = (R, s) => { const kip = s.weeks <= R.W; let h = Math.ceil(s.gio / Math.max(1, R.studyN) * 6 - 1e-6) / 6; if (!kip) while (h <= R.hpd + 1e-9 || A.goalWks(s.gio, h, R.days, R.studyN, R.W) > R.W) h = Math.round(h * 6 + 1) / 6; return Math.max(1 / 6, s.itNhat || 0, kip ? Math.min(h, R.hpd) : h); };
  A.goalHead = (R, G, soon0) => {
    const soonOf = typeof soon0 === 'function' ? soon0 : () => !!soon0, soon = soonOf(R.courses.map((c) => c.id));
    const X = (G || {}).text || {}, hm = A.goalHm, S = R.speeds || [], me = S.find((s) => s.id === R.pace) || {}, SAY = A.goalSay(R, G), W = R.cls ? R.weeks : R.ownW || R.weeks, du = R.du, fit = me.fit || 'free', opn = !!soon && !R.cls && fit !== 'late';
    const V = { buoi: R.courses.reduce((t, c) => t + c.sessions, 0), tong: me.total || Math.round(R.total), kythi: R.exam, den: R.goal, tu: R.nowFrom || (/^([ABC]\d|\d{3})$/.test(R.now) ? R.now : ''), ten: String((((G || {}).paceOptions || []).find((o) => o[0] === R.pace) || [0, ''])[1]).toLowerCase(), co: hm(R.hpd), tuan: A.lauR(R), con: A.goalWhenTx(R.W), du: A.lauTx(du, 'du'), lop: R.perWeek, phut: R.cls ? R.cls.selfMin : 0 };
    const f = (k, v) => A.dien(X[k], Object.assign({}, V, v)), TG = { free: ['fitFree', 'grn'], ok: ['fitOk', 'grn'], tight: ['fitTight', 'amb'], late: ['fitLate', 'red'], low: ['fitLow', 'amb'] };
    const line = R.cls ? { free: f('classFree'), ok: f('classOkWhy'), tight: f('classTightWhy'), late: f('classLate') + '. ' + f('classLateWhy'), low: SAY.late }[fit] : fit === 'free' ? f('freeWhy') : fit === 'late' ? SAY.late : f(du >= 1 ? 'resDu' : 'resDu0');
    return { big: !R.cls && R.doneN && X.resBigLeft ? f('resBigLeft', { bai: R.courses.reduce((t, c) => t + (c.sessions - (c.doneN || 0)), 0), tong: Math.round(R.total), kem: R.mockH > 0 ? f('resKem', { de: Math.round(R.mockH / R.hd) }) : '' }) /* đang học dở: nói phần còn lại, không nói cả chương trình (anh 28/12/2026) */ : f(R.cls && X.resBigCls ? 'resBigCls' : 'resBig', { kem: R.mocks > 0 && !R.cls ? f('resKem', { de: R.mocks }) : '' }), sub: f(V.tu ? 'resSub' : 'resSubNo') + (S.length > 1 || 0 ? f('resPace') : ''), say: fit === 'late' ? '' : R.cls ? f('resSayCls', { tuan: A.lauTx(me.weeks) }) : f(R.doneN ? 'resSayLeft' : 'resSay'), line: opn ? '' : line, fit, tag: f(opn ? 'fitOpen' : TG[fit][0]), tone: opn ? 'amb' : TG[fit][1], open: soon && !R.cls ? f('openNote') : '',
      /* So ba tốc độ (anh 28/12/2026: "mỗi nhịp đều có thời gian tối thiểu học, so sánh để khuyến nghị"), chỉ đưa số, không phán kịp hay chưa kịp. can: giờ thật cần mỗi ngày để học hết trước ngày thi (làm tròn 10 phút, không làm tròn lên nút chọn); lau: học đúng số giờ đang chọn thì mất bao lâu. ten: tên hai cột */
      cot: { can: S.some((s) => R.W || s.itNhat) ? f('cotCan') : '', lau: R.cls || !X.cotLauH ? f('cotLau') : f('cotLauH', { gio: hm(R.hpd).replace(/(giờ \d+) phút$/, '$1').replace(/ /g, '\u00a0') }).replace(/^(\S+) /, '$1\u00a0') } /* mọi hàng tính theo cùng số giờ đang chọn, đầu cột ghi rõ số giờ: đổi tốc độ thì số của hàng không nhảy (người duyệt 30/12/2026) */,
      so: (id) => { const s = S.find((x) => x.id === id); return !s ? null : { can: R.W || s.itNhat ? hm(R.W ? A.goalCan(R, s) : s.itNhat).replace(/(giờ \d+) phút$/, '$1') : '', nang: !!R.W && A.goalCan(R, s) > num(G.advMaxH, 2) + 1e-9, lau: id === R.pace ? A.lauR(R) : A.lauR({ cls: s.cls, weeks: s.weeks, W: R.W, haveD: R.haveD, needMonths: s.needM }) }; } };
  };

  /* Biểu tượng đầu mỗi cách ở lời khuyên (anh 31/12/2026, theo mẫu): dời ngày thi, thêm giờ, đổi tốc độ, đổi gói, học với Giáo viên. App và web vẽ cùng nét */
  const KNI = { lich: '<path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M4 11h16"/><path d="M8 14v4"/><path d="M12 14v4"/><path d="M16 14v4"/>', gio: '<path d="M5 13a7 7 0 1 0 14 0a7 7 0 0 0 -14 0"/><path d="M14.5 10.5l-2.5 2.5"/><path d="M17 8l1 -1"/><path d="M14 3h-4"/>', nhip: '<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M13.41 10.59l2.59 -2.59"/><path d="M7 12a5 5 0 0 1 5 -5"/>', goi: '<path d="M12 4l-8 4l8 4l8 -4l-8 -4"/><path d="M4 12l8 4l8 -4"/><path d="M4 16l8 4l8 -4"/>', gv: '<path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0"/><path d="M6 21v-2a4 4 0 0 1 4 -4h.5"/><path d="M17.8 20.817l-2.172 1.138a.392 .392 0 0 1 -.568 -.41l.415 -2.411l-1.757 -1.707a.389 .389 0 0 1 .217 -.665l2.428 -.352l1.086 -2.193a.392 .392 0 0 1 .702 0l1.086 2.193l2.428 .352a.39 .39 0 0 1 .217 .665l-1.757 1.707l.414 2.41a.39 .39 0 0 1 -.567 .411l-2.172 -1.138"/>' }; /* dòng này do next/scripts/goi-icon.mjs ghi, không sửa tay */
  A.knIcon = (k) => `<svg class="kn-ic" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${KNI[k] || KNI.nhip}</svg>`;

  /* LỜI KHUYÊN CHỌN GÓI (anh 28/12/2026; chuyên gia học thuật, tư vấn bán, UX cân luật): với lựa chọn đang có thì khả năng cao sẽ ra sao, và nên đổi gì. App, màn khách, web dùng chung.
     run(ans) = hàm tính (app: A.goalRun, web: goalCalc với dữ liệu của web): mỗi phương án là một lần tính lại bằng chính công thức đó nên số tuần, số tháng, tiền luôn đúng.
     Trả { st, tone (grn, amb, red, gray), theo (đang theo gợi ý), t, s, k (% chương trình học được), opts: [{ set, t, s, dk (số tháng tối thiểu nên đăng ký), nang }], nguoi: { kind: 'buoi' | 'tutor' | 'note', s, btn, set, key } }
       set: phần câu trả lời phải đổi { hpd, pace, weeks, plan, picks, qty }; plan null = để app gợi ý lại số tháng.
     Nguyên tắc: chỉ nói số tính được (số tuần, % chương trình học được, ngày hết gói, tiền), không nói tỷ lệ đậu; cách không tốn tiền đứng trước; Mentor, 1-1 không bao giờ được nói là thay giờ học.
     Thứ tự xét: chưa kịp ngày thi, gói hết sớm, học quá lâu, gói dư, vừa kịp, xong quá sớm, kịp, chưa có ngày thi. Chữ: GOAL.text.kn* */
  A.goalAdvise = (ans, run, G, soon0) => {
    const tuDong = ans.pace === 'auto', ans0 = ans, R = run(ans); if (!R || !R.ok || R.done || !R.courses.length) return null;
    if (tuDong) ans = Object.assign({}, ans, { pace: R.pace }); const X = (G || {}).text || {}, hm = A.goalHm, CAP = num(G.mHpdCap, 3) > 0 ? num(G.mHpdCap, 3) : 24, BUF = R.buffer || 0, wd = R.wd || A.goalWd(R.days), MX = A.goalMonthMax(G), LONG = num(G.advLongWeeks, 26), HMAX = num(G.advMaxH, 2);
    const tien = (n) => Math.abs(Math.round(n)).toLocaleString('vi-VN') + 'đ', f = (k, v) => A.dien(X[k], v).replace(/1-1/g, '1\u2060-\u20601') /* 1-1 không gãy dòng */, lau = A.lauNgay;
    const soonOf = (r) => (typeof soon0 === 'function' ? !!soon0(r.courses.map((c) => c.id)) : !!soon0), W = R.W, wk = (r) => (r.cls ? r.weeks : r.ownW || r.weeks), tre = (r) => !!r.W && wk(r) > r.W;
    const examD = (r) => Math.round(num(ans.weeks, 0) === r.W && num(ans.examDays, 0) > 0 ? num(ans.examDays, 0) : r.W * 7), hanD = (r) => (r.haveD || 0) + (r.plan && r.plan.months ? A.moDays(r.plan.months) : 0);
    /* % chương trình học được tới ngày thi, hoặc tới ngày hết gói nếu gói hết trước */
    const phu = (r, d) => { const h = Math.max(0.25, r.hpd), n = A.moHoc(Math.max(0, d), wd); return Math.max(1, Math.min(99, Math.floor(n * h / Math.max(1, r.total) * 100 + 1e-6))); };
    const duHan = (r) => r.cls || (!r.plan && !r.haveD) || hanD(r) >= Math.min(r.lesD || 0, r.needMin || 0) - 0.5, kOf = (r) => (r.cls ? 100 : Math.min(tre(r) ? Math.min(phu(r, r.studyN * 7 / wd.length), 99) : 100, duHan(r) ? 100 : phu(r, hanD(r))));
    const T0 = R.totalPrice || 0, thang = (w) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + Math.round(w * 7)); return (d.getMonth() + 1) + '/' + d.getFullYear(); }, tenP = (id) => String(((G.paceOptions || []).find((o) => o[0] === id) || [id, id])[1]).toLowerCase();
    const tw = wk(R), V = { co: hm(R.hpd), tuan: A.lauR(R), con: A.goalWhenTx(W), thang: (R.plan || {}).months || 0, muc: R.goal, kythi: R.exam, max: MX, ten: tenP(R.pace) };
    const kq = (r) => { const du = r.du; return soonOf(r) && !r.cls && !tre(r) ? f('knRopen', { tuan: A.lauR(r) }) : !r.W ? f('knRfree', { tuan: A.lauR(r) }) : tre(r) ? f('knRlate', { k: kOf(r) }) : du >= 1 ? f('knRok', { du: A.lauTx(du, 'du') }) : f('knRtight'); };
    /* Bên phải mỗi cách đổi: số tháng tối thiểu nên đăng ký, không ghi tiền chênh (anh 28/12/2026). Đang còn hạn thì là số tháng gia hạn thêm; gói gợi ý dài hơn mức cần vì cùng tiền hoặc rẻ hơn thì ghi "nên đăng ký" */
    const dkOf = (r, set) => { const m = (r.plan || {}).months || 0, n = r.needMonths || 0; if (r.cls) return ''; if (!r.byMonth || !m) return r.haveD ? f('knDk0') : ''; if (set.plan) return f('knDkGiu', { thang: m }); return !duHan(r) ? f('knDkHon', { thang: m }) : f(m > n ? (r.haveD || r.tungCo ? 'knDkThemNen' : 'knDkNen') : r.haveD || r.tungCo ? 'knDkThem' : 'knDk', { thang: m }); };
    const opt = (set, k, v, nang, them) => { const c0 = ((R.speeds || []).find((x) => x.id === set.pace) || {}).chan || 0; if (c0 > (set.hpd || R.hpd) + 1e-9) { set = Object.assign({}, set, { hpd: c0 }); nang = nang || nangH(c0); if (k === 'knPace' && !tre(run(Object.assign({}, ans, set)))) { k = 'knHpdP'; v = Object.assign({ gio: hm(c0) }, v); } /* vẫn chưa kịp thì chỉ ghi tên tốc độ: dòng dưới đã nói cần mấy giờ */ } const r = run(Object.assign({}, ans, set)); if (!r || !r.ok || r.exam !== R.exam) return null; if (tuDong && !set.pace && (run(Object.assign({}, ans0, set)) || {}).pace !== r.pace) set = Object.assign({ pace: r.pace }, set); /* bấm cách này thì giữ tốc độ đang hiện, kẻo ra kết quả khác điều vừa ghi */ const m = (r.plan || {}).months || 0, d = (r.totalPrice || 0) - T0; return { set, r, t: f(k, v), nang: !!nang, s: [kq(r), r.W && m && !tre(r) && examD(r) - hanD(r) > 13 ? f('knRend', { truoc: lau(examD(r) - hanD(r)) }) : '', them || '', nang ? f('knHeavy') : ''].filter(Boolean).join(', '), dk: k === 'knPlan' ? '' : dkOf(r, set), d }; };
    const STOPS = (G.hpdOptions || [0.5, 1, 1.5, 2, 3]).map(Number).filter((x) => x > 0 && x <= CAP).sort((a, b) => a - b), len = STOPS.filter((x) => x > R.hpd + 1e-9), nangH = (h) => h > HMAX || h - R.hpd > 1 + 1e-9, tuHoc = (R.speeds || []).filter((s) => !s.cls && s.id !== R.pace);
    /* Dời ngày thi: ở đúng số giờ đang chọn; quá một năm thì tính 1 giờ mỗi ngày; vẫn quá một năm thì theo tốc độ cần ít giờ nhất */
    const doi = () => { const h = wk(run(Object.assign({}, ans, { weeks: 0, examDays: 0, plan: null }))) + BUF <= 52 ? R.hpd : Math.max(1, Math.min(R.hpd, CAP)); let p = R.pace, r = run(Object.assign({}, ans, { weeks: 0, examDays: 0, hpd: h, plan: null })), w = wk(r) + BUF; if (w > 52) tuHoc.forEach((s) => { const q = run(Object.assign({}, ans, { weeks: 0, examDays: 0, hpd: h, plan: null, pace: s.id })); if (q.ok && !q.cls && wk(q) + BUF < w) { w = wk(q) + BUF; p = s.id; } }); w = Math.max(w, ((R.adv || {}).floorW || 0), W + 1); for (let n = 1; n < MX; n++) { const v = Math.floor(A.moDays(n) / 7); if (v < w && w - v <= BUF && v > Math.max(W, w - BUF)) w = v; } /* sát mốc tháng thì lấy ngày thi vừa trong gói ngắn hơn, vẫn còn ít nhất một tuần ôn */
      return opt(Object.assign({ weeks: w, examDays: 0, hpd: h, plan: null }, p !== R.pace ? { pace: p } : {}), ...(thang(w) === thang(examD(R) / 7) ? ['knMoveD', { ngay: ((d) => (d.setDate(d.getDate() + Math.round(w * 7)), d.getDate() + '/' + (d.getMonth() + 1)))(new Date()) }] : ['knMove', { thang: thang(w) }]), false, [p !== R.pace ? f('knRpace', { ten: tenP(p) }) : '', h > R.hpd + 1e-9 ? f('knRhpd', { gio: hm(h) }) : ''].filter(Boolean).join(', ')); };
    const nhanh = (ok) => tuHoc.map((s) => opt({ pace: s.id, plan: null }, 'knPace', { ten: tenP(s.id) })).filter((o) => o && ok(o.r)), them = (ok) => { for (const h of len) { const o = opt({ hpd: h, plan: null }, 'knHpd', { gio: hm(h) }, nangH(h)); if (o && ok(o.r)) return o; } return null; };
    /* Câu khuyên: học tốc độ nào, đăng ký mấy tháng (anh 28/12/2026: "nên chọn nhịp nào là tối ưu, nên mua bao nhiêu tháng, nên mua add-on nào"); học viên chọn tốc độ khác thì chỉ mô tả, không đổi lời khuyên */
    const goiY = (R.adv || {}).tu || R.pace, khacGY = goiY !== R.pace, muaT = R.byMonth && V.thang ? f(R.haveD || R.tungCo ? 'knMuaH' : 'knMua', V) : R.haveD ? f('knMua0') : '', nen = f(khacGY ? 'knDang' : 'knNen', Object.assign({ mua: muaT ? ', ' + muaT : '' }, V, { ten: String(V.ten || '').replace(' ', '\u00a0') /* tên tốc độ không gãy dòng */ }));
    const sug = R.sugMonths || 0, m = V.thang, kip = !tre(R), du = R.du, open = soonOf(R) && !R.cls, k = kOf(R), hetTruoc = W && m && kip ? examD(R) - hanD(R) : 0, giaM = (n) => ((R.plans || [])[n - 1] || {}).price || 0;
    let st, t, s = '', tone = 'grn', O = [];
    if (R.cls) { const H = A.goalHead(R, G, false), mid = nhanh((r) => !tre(r)); st = H.fit; tone = H.tone; t = f(H.fit === 'late' ? 'knClsLate' : H.fit === 'low' ? 'knClsLow' : 'knCls', V); s = H.fit === 'late' ? f('classLateWhy', { lop: R.perWeek }) : H.line; if (H.fit === 'late' || H.fit === 'low') { O = mid; if (H.fit === 'low' && R.minH > R.hpd) O.unshift(opt({ hpd: R.minH }, 'knHpd', { gio: hm(R.minH) }, nangH(R.minH))); } }
    else if (!kip) { /* Giờ học không đủ học hết trước ngày thi (anh 28/12/2026): nói số giờ thật chương trình cần, rồi nêu các cách để chọn: đổi sang tốc độ app khuyên, dời ngày thi, học đủ giờ mỗi ngày, hoặc vẫn học chừng đó giờ và học 1-1 (dòng nguoi). Không nói "chỉ học được bao nhiêu %" */
      st = 'late'; tone = 'amb'; const me = (R.speeds || []).find((x) => x.id === R.pace), h = A.goalCan(R, me), ngan = m ? examD(R) - hanD(R) : 0, oP = khacGY ? opt({ pace: goiY, plan: null }, 'knPace', { ten: tenP(goiY) }) : null, oH = h <= num(G.mHpdMax, 6) + 1e-9 ? opt({ hpd: h, plan: null }, 'knHpd', { gio: hm(h) }, nangH(h)) : null;
      t = f(khacGY ? 'knDang' : 'knNen', Object.assign({ mua: '' }, V)); s = f('knLateS', Object.assign({ tong: Math.round(R.total) }, V)) + (ngan >= 7 ? ' ' + f('knLateGoi', { thang: m, truoc: lau(ngan) }) : '');
      if (oP && tre(oP.r)) oP.s = f('knCan', { gio: hm(A.goalCan(oP.r, oP.r.speeds.find((x) => x.id === goiY))) }); if (oH) oH.s = [f('knHpdS'), oH.nang ? f('knHeavy') : ''].filter(Boolean).join(', ');
      O = [ngan >= 7 && sug > m ? opt({ plan: 'mo:' + sug }, 'knPlan', { thang: sug }) : null, oP].concat(oH && !oH.nang && R.now !== 'A1' ? [oH, doi()] : [doi(), oH]) /* giờ cần còn vừa sức thì thêm giờ trước; nặng hoặc mới bắt đầu thì dời ngày thi trước */; }
    else if (m && sug && m < sug && m >= (R.needMonths || 0) && giaM(m) > giaM(sug)) { /* đủ dùng, nhưng có gói dài hơn mà rẻ hơn (vd 5 và 6 tháng) */ st = 'better'; tone = 'gray'; t = f('knBetter', { thang: m }); s = f('knBetterS', { dai: sug, gia: tien(giaM(m) - giaM(sug)) }); O.push(opt({ plan: 'mo:' + sug }, 'knPlan', { thang: sug })); }
    else if (m && sug && m < sug && giaM(m) !== giaM(sug) && (!duHan(R) || hetTruoc >= 7)) { const thieu = !duHan(R); st = thieu ? 'short' : 'end'; tone = 'amb'; t = thieu ? f('knShort', { thang: m, k }) : f('knEnd', { thang: m, truoc: lau(hetTruoc) }); s = thieu ? f('knShortS', V) : f('knEndS', V); O.push(opt({ plan: 'mo:' + sug }, 'knPlan', { thang: sug })); if (thieu) { for (const h of len) { const o = opt({ hpd: h, plan: 'mo:' + m }, 'knHpd', { gio: hm(h) }, nangH(h)); if (o && duHan(o.r)) { O.push(o); break; } } } }
    else if (!duHan(R) || (!W && tw > LONG)) { const over = !duHan(R); st = 'long'; tone = 'amb'; t = nen; s = f(over ? 'knOver' : 'knLong', V); const h0 = them((r) => duHan(r) && wk(r) < tw), h = them((r) => duHan(r) && wk(r) <= LONG); O = nhanh((r) => wk(r) < tw && duHan(r)).concat(h0 || [], h && !(h0 && h0.t === h.t) ? h : []); }
    else if (m && sug && m > sug && giaM(m) > giaM(sug)) { st = 'more'; tone = 'gray'; t = f('knDu', { thang: m, du: lau(hanD(R) - Math.max(R.needD || 0, 0)) }); s = f(W && !R.xa ? 'knDuExam' : 'knDuS', V); O.push(opt({ plan: 'mo:' + sug }, 'knPlan', { thang: sug })); }
    else if (W && R.xa) { st = 'early'; t = nen; s = f('knOk', Object.assign({ du: A.lauTx(du, 'du') }, V)); /* chỉ khuyên một gói, không rủ mua thêm hay chờ (anh 28/12/2026) */ if (hetTruoc > 13) { let n = m; while (n < MX && A.moDays(n) + (R.haveD || 0) < examD(R)) n++; const b = A.campBetter(n, R.exam, giaM, MX); if (b) n = b.m; if (n > m) O.push(opt({ plan: 'mo:' + n }, 'knPlan', { thang: n }, false, f('knRexam'))); } }
    else if (W && A.goalFit(tw, W, BUF, du) === 'tight') { st = 'tight'; tone = 'amb'; t = nen; s = du >= 1 ? f('knOk', Object.assign({ du: A.lauTx(du, 'du') }, V)) : f('knTight0', V); const h = them((r) => !tre(r) && r.du > du && A.goalFit(wk(r), r.W, BUF, r.du) === 'ok'); if (h) O.push(h); }
    else if (W) { st = 'ok'; t = nen; s = f('knOk', Object.assign({ du: A.lauTx(du, 'du') }, V)); }
    else { st = 'free'; t = nen; s = f('knFree', V) + (m && !R.haveD && A.moTight(hanD(R), { nw: R.needW, nm: R.needMin, nc: R.needDay, wd: R.wd }).k === 'rest' ? ' ' + f('knFreeSat', V) : ''); }
    /* Đang học ít hơn mức tối thiểu mỗi ngày của tốc độ (GOAL.paceMinH): nói ra, kèm nút tăng giờ */
    const mSp = (R.speeds || []).find((x) => x.id === R.pace) || {}; if (!R.cls && kip && mSp.itNhat > R.hpd + 1e-9) { s = [s && !/[.!?]$/.test(s) ? s + '.' : s, f('knMin', { toithieu: hm(mSp.itNhat) })].filter(Boolean).join(' '); O.unshift(opt({ hpd: mSp.itNhat, plan: null }, 'knHpd', { gio: hm(mSp.itNhat) }, nangH(mSp.itNhat))); O = O.filter((o, i) => o && !(o.set.hpd < mSp.itNhat - 1e-9 && o.r.pace === R.pace) /* không mời mức dưới tối thiểu */ && O.findIndex((x) => x && x.t === o.t) === i); }
    if (open && kip && /^(ok|early|tight|free)$/.test(st)) { tone = 'amb'; s = f('openNote', { kythi: R.exam }); } /* chưa mở đủ bài thì không hứa kịp */
    /* Đang được khuyên tốc độ rút gọn hơn mà thêm nhiều nhất 30 phút mỗi ngày là học được bản kỹ hơn: nêu thành một cách */
    if (W && !khacGY && /^(tight|ok|early)$/.test(st) && !R.nhieu && !R.dangSp) { const H = STOPS.filter((x) => x > R.hpd + 1e-9 && x <= Math.min(HMAX, R.hpd + 0.5) + 1e-9), ky = ['mid', 'fast'].slice(0, Math.max(0, ['mid', 'fast', 'rush'].indexOf(R.pace))); for (const k of ky) { const o = H.map((h) => opt({ hpd: h, pace: k, plan: null }, 'knHpdP', { gio: hm(h), ten: tenP(k) })).find((o) => o && o.r.pace === k && !tre(o.r)); if (o) { O = [o].concat(O.filter((q) => q && !(q.set.hpd && !q.set.plan))); break; } } }
    O = O.filter(Boolean).slice(0, st === 'late' ? 4 : 3);
    /* Người kèm: nhiều nhất một gợi ý, có lý do. Thiếu giờ học thì Mentor không cứu được, chỉ gợi ý học theo buổi với Giáo viên để chọn phần ôn trước */
    let nguoi = null; const AD = R.addons || [], ngay = AD.find((a) => a.mode === 'day' && !a.soon), dangMt = AD.some((a) => a.on && a.mode), U = ngay && ((A.MENTOR_UNITS || {}).day || null), TU = A.TUTOR || {}, tut = A.k1On(TU, R.exam) ? A.k1Chon(TU, { ex: R.exam, ai: 'gv', goi: 'nuoc-rut' }) : null;
    const khac = AD.filter((a) => a.on && !a.mode).map((a) => a.id), buoi = (n, key, v) => { if (!ngay || !U) return null; const x = Math.min(n, A.unitMax(U)), g = A.unitPrice(U, x); return { kind: 'buoi', key, s: f(key, Object.assign({ n: x, gia: tien(g) }, v)), btn: f('knMtBtn', { n: x, gia: tien(g) }), set: { picks: khac.concat(ngay.id), qty: Object.assign({}, ans.qty, { [ngay.id]: x }) } }; };
    if (!R.cls) {
      if (st === 'late') nguoi = tut ? { kind: 'tutor', key: [tut.goi, R.exam, tut.ai, tut.n].join('|'), t: f('knTut', V), s: f('knTutS'), dk: f('knTutGia', { n: tut.n, gia: tien(tut.gia) }), tag: f('knTutTag'), ic: 'gv' } : null;
      else if (!dangMt && !/^(more|short|better)$/.test(st)) nguoi = st === 'tight' ? buoi(3, 'knMtTight') : R.nhieu && !/^\d+$/.test(R.goal) ? buoi(3, 'knMtCuoi') : tw >= 13 ? buoi(4, 'knMtLong') : /^\d+$/.test(R.goal) ? null : buoi(3, 'knMtNgan');
    }
    return { st, tone, theo: !R.own && duHan(R) && !/^(late|short|end|more|better)$/.test(st), t, s, k, opts: O.map((o) => ({ set: o.set, t: o.t, s: o.s, dk: o.dk, nang: o.nang, d: o.d, ic: o.set.plan ? 'goi' : o.set.weeks ? 'lich' : o.set.hpd ? 'gio' : 'nhip' })), optT: O.length ? f(st === 'late' ? 'knOptLate' : 'knOptT') : '', nguoi };
  };

  /* Khả năng đạt (anh 23/12/2026): chỉ học app được bao nhiêu, thêm gói ở câu Bạn muốn thêm gì không thì lên bao nhiêu. App và web dùng chung.
     GOAL.odds: base = tỷ lệ khi chỉ học app, đủ thời gian, lên 1 mức; gain ở từng gói = số % cộng thêm. tam = số tạm: đang bán thật (real) mà còn tạm thì không hiện %, chỉ nói gói giúp thêm gì.
     Trả null (không hiện) hoặc { mode: 'pct' | 'help', tam, app, all, plus, names, helps, tx } */
  A.goalOdds = (R, G, real) => { const O = (G || {}).odds || {}, X = (G || {}).text || {}; if (!R || !R.ok || R.done || R.cls /* lớp có giáo viên: không phải chỉ học app */ || O.on === false) return null;
    const f = (k, v) => String(X[k] || '').replace(/\{(\w+)\}/g, (m, x) => (v && v[x] != null ? v[x] : m)), cap = (n) => Math.min(95, Math.max(1, Math.round(n))), tam = O.tam !== false, on = R.addons.filter((a) => a.on && !a.soon), va = (L) => L.join(' và ');
    const AD = G.addons || [], tip = (a) => { const x = AD.find((y) => y.id === a.id) || {}, y = x.tips || x.help ? x : AD.find((z) => z.grp && z.grp === x.grp && (z.tips || z.help)) || {}; return x.help || y.help || (y.tips || [])[0] || a.desc || ''; };
    const src = on.length ? on : R.addons.filter((a) => !a.soon), helps = [...new Set(src.map(tip).filter(Boolean))], own = A.oddsMine ? A.oddsMine(R) : null /* app: người đã có số Nhà tiên tri thì lấy đúng số đó */, late = own === 'late', app = own > 0 ? own : cap(R.pct0), all = Math.max(app, Math.min(Math.max(95, app), app + Math.max(0, cap(R.pct) - cap(R.pct0)))), mode = tam && real ? 'help' : 'pct'; if (mode === 'help' && !helps.length && own !== 'late') return null;
    if (late) return { mode: 'help', late: true, tam: false, own: true, app: null, all: null, plus: 0, names: on.map((a) => a.name), helps: on.length ? helps : [], tx: { t: f('oddsT', { muc: R.goal }), late: f('oddsLateMine') } };
    return { mode, tam: tam && !(own != null && !on.length), own: own != null, app, all, plus: all - app, names: on.map((a) => a.name), helps, tx: { t: f(mode === 'pct' ? 'oddsT' : 'oddsHelpT', { muc: R.goal }), tam: f('oddsTam'), app: f(R.cls ? 'oddsCls' : 'oddsApp'), add: f('oddsAdd', { goi: va(on.map((a) => a.name)) }), hint: src.length ? f('oddsHint') : '', note: own != null ? f('oddsMine') : f('oddsNote') } }; };

  /* Lối tắt dùng dữ liệu đang chạy (app hoặc web) */
  A.goalData = () => ({ EXAMS_ORDER: A.examList ? A.examList() : null, COURSES: (() => { const it = A.account ? A.account().items : []; return (A.shownCourses ? A.shownCourses() : A.COURSES || []).map((c) => { const x = c.owned && it.find((i) => i.cid === c.id); return x ? Object.assign({}, c, { left: +x.left || 0, owned: x.left > 0, doneN: A.courseDoneN ? A.courseDoneN(c) : 0 }) : c; }).map((c) => (c && !c.content && +c.sessions > 0 && A.sessionsOf && A.sessionsOf(c.id).length >= +c.sessions ? Object.assign({}, c, { ready: true }) : c)).map((c) => (c && c.altOf && A.curReady && !A.curReady(c) ? Object.assign({}, c, { cur: false }) : c)).map((c) => (c && +c.sessions > 0 && A.sessionsOf && A.sessionsOf(c.id).length < +c.sessions ? Object.assign({}, c, { soon: true, rong: !A.sessionsOf(c.id).length }) : c)); })(), PATHS: A.examList ? Object.fromEntries(A.examList().map((e) => [e, A.PATHS[e]])) : A.PATHS, APP_PLANS: A.APP_PLANS, MENTOR_UNITS: A.MENTOR_UNITS, mentorCap: A.mentorCap ? A.mentorCap() : -1 });
  /* Mọi chặng × 3 tốc độ đang dùng số nào (admin › Soạn bài › Chương trình theo tốc độ, Sẵn sàng mở bán; bảng ở docs/04): tam = số tạm vì chưa có chương trình riêng; co = số bài đã có trên app; gioThat = tổng giờ do chương trình ghi, không phải số bài nhân giờ chung */
  A.paceTable = (G, D) => { const L = (D || {}).COURSES || [], hb = num((G || {}).hoursPerSession, 2), lop = ((G || {}).classes || []).map((x) => x && x.cid), sp0 = (c) => (c.speed === 'rush' ? 'rush' : 'fast');
    return exams(G, D).flatMap((ex) => pathOf(D, ex).filter((c) => !c.altOf).flatMap((c) => { const ban = (sp) => L.find((x) => x && x.altOf === c.id && x.cur !== false && !lop.includes(x.id) && sp0(x) === sp), F = ban('fast');
      return ['mid', 'fast', 'rush'].map((sp) => { const x = sp === 'mid' ? c : ban(sp) || A.goalTam(G, c, sp, hb, sp === 'rush' ? F : null); return { ex, goc: c.id, cid: x.tam ? '' : x.id, sp, tam: !!x.tam, bai: +x.sessions || 0, gio: Math.round((+x.sessions || 0) * sesH(x, hb)), gioThat: !x.tam && +x.hours > 0, co: x.tam || !A.sessionsOf ? 0 : A.sessionsOf(x.id).length }; }); })); };
  A.goalRun = (ans) => { const R = A.goalCalc(A.goalMine && ans && ans.mine === undefined ? Object.assign({}, ans, { mine: A.goalMine(ans) }) : ans, A.GOAL, A.goalData()), T = R && R.ok && A.packTerm ? A.packTerm(R.exam) || {} : {};
    if (T.has || T.end) R.tungCo = true; /* từng có gói của kỳ thi này, kể cả đã hết hạn: lời khuyên nói "gia hạn", khớp nút Gia hạn N tháng */ return R; };
  /* Số tuần một chặng nếu học hpd giờ mỗi ngày: cùng công thức giờ của goalCalc (buổi × hoursPerSession, daysPerWeek). Thẻ chặng ở Học phí khách dùng hàm này
     để khớp số tuần với Tìm lộ trình (22/12/2026, điều phối: "16 tuần lệch 9 + 12 tuần trên thẻ chặng") */
  A.goalLegWeeks = (cid, hpd) => { const G = A.GOAL || {}, c = (A.COURSES || []).find((x) => x.id === cid); if (!c) return 0;
    const HB = Number(G.hoursPerSession) || 2, DAYS = Math.min(7, Math.max(1, Number(G.daysPerWeek) || 6)); return Math.ceil((+c.sessions || 0) * sesH(c, HB) / (Math.max(0.25, +hpd || 1.5) * DAYS)); };
  /* Số tuần luyện đề cộng thêm sau chặng cuối trước khi thi, cùng công thức mocks × giờ mỗi đề của goalCalc: trang chặng ghi "8 tuần, thêm 2 tuần luyện đề" thì khớp tổng số tuần của Tư vấn */
  A.goalMockWeeks = (cid, hpd) => { const c = (A.COURSES || []).find((x) => x.id === cid), g = c && String(c.target || '').slice(0, 2); if (!c || !/^B[12]$/.test(g)) return 0;
    const G = A.GOAL || {}, R = A.goalRun({ exam: c.exam, goal: g, now: g === 'B1' ? 'A2' : 'B1', hpd: +hpd || 1.5, weeks: 0, mine: null }), one = R && R.ok && !R.cls && R.mockH > 0 && R.courses.length === 1; return one ? Math.max(0, Math.ceil(((+c.sessions || 0) * sesH(c, Number(G.hoursPerSession) || 2) + R.mockH) / (Math.max(0.25, +hpd || 1.5) * Math.min(7, Math.max(1, Number(G.daysPerWeek) || 6)))) - A.goalLegWeeks(cid, hpd)) : 0; };
  /* Chia số tuần của một kết quả goalRun (R.weeks) cho từng chặng và phần ôn đề, tổng đúng bằng R.weeks (chia theo giờ, làm tròn theo phần dư lớn nhất).
     Trả [{ id, weeks }] (id 'mock' = ôn đề); lớp có giáo viên trả [] */
  A.goalSplit = (R) => { if (!R || !R.ok || R.cls || !R.weeks) return []; const HB = R.hb || 2, L = R.courses.map((c) => ({ id: c.id, h: (c.sessions - (c.doneN || 0)) * (c.hb || HB) }));
    const sH = L.reduce((t, x) => t + x.h, 0) || 1, k = (R.appH || sH) / sH; L.forEach((x) => { x.h *= k; }); if (R.mockH > 0) L.push({ id: 'mock', h: R.mockH });
    /* Một chặng cộng luyện đề, ở đúng số giờ học viên chọn: chia như trang chặng (A.goalLegWeeks, A.goalMockWeeks), không để tư vấn ghi 9 + 1 mà trang chặng ghi 8 + 2 (vòng chấm 6) */
    if (L.length === 2 && L[1].id === 'mock' && R.weeks === R.ownW) { const w = Math.ceil(L[0].h / (Math.max(0.25, +R.hpd || 1) * (R.days || 6)) - 1e-9); if (w > 0 && w < R.weeks) return [{ id: L[0].id, weeks: w }, { id: 'mock', weeks: R.weeks - w }]; }
    const T = L.reduce((t, x) => t + x.h, 0) || 1, raw = L.map((x) => x.h / T * R.weeks), out = raw.map(Math.floor); let left = R.weeks - out.reduce((t, x) => t + x, 0);
    raw.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { out[i]++; left--; } });
    return L.map((x, i) => ({ id: x.id, weeks: out[i] })); };
  /* Bài kiểm tra trình độ: HAI HÀM THUẦN dùng chung cho Tư vấn lộ trình (guest.js), Chọn lộ trình (goal.js) và web giới thiệu (web chép nguyên file này), để một bài làm chỉ ra một kết quả.
     Đề: G.test.sets = [{ id, exam (trống = mọi kỳ thi), name, cut?, questions: [{q,o,a}] }]; còn đọc dạng cũ (mảng các mảng câu, test.questions). Kỳ thi có đề riêng thì chỉ lấy đề riêng */
  A.goalTestSets = (G, ex) => {
    const T = (G || {}).test || {}, up = (x) => String(x || '').trim().toUpperCase(), Q = (L) => (L || []).filter((q) => q && q.q && Array.isArray(q.o));
    const L = (Array.isArray(T.sets) && T.sets.length ? T.sets : T.questions ? [{ id: 'mau', name: 'Đề mẫu', questions: T.questions }] : A.GOAL_TEST_SETS || [])
      .map((x) => (Array.isArray(x) ? { questions: x } : x || {})).map((x, i) => Object.assign({}, x, { id: String(x.id || i), questions: Q(x.questions) })).filter((x) => x.questions.length);
    const own = L.filter((x) => up(x.exam) === up(ex)), all = L.filter((x) => !up(x.exam)); return own.length ? own : all;
  };
  /* Xếp bậc: cut của đề (mỗi mốc % một bậc) nếu có; không thì test.cut cho thang 3 bậc; thang dài hơn (TOEIC) chia đều từ 40% (Fable duyệt chéo 22/12/2026).
     ans = { số thứ tự câu: số thứ tự đáp án }. Trả { ok, n, L: [mã bậc, tên bậc, ...] } */
  A.goalTestLevel = (G, D, ex, set, ans) => {
    const QS = (set || {}).questions || [], ok = QS.filter((q, i) => (ans || {})[i] === +q.a).length, LD = A.goalLadder(G, D, ex), r = ok / Math.max(1, QS.length) * 100;
    const c = Array.isArray((set || {}).cut) ? set.cut : LD.length > 3 ? LD.slice(1).map((x, i) => Math.round(40 + i * 55 / (LD.length - 1))) : (((G || {}).test || {}).cut || [40, 75]);
    const k = Math.min(LD.length - 1, c.filter((x) => r >= x).length), nx = k + 1 < LD.length && c[k] != null ? { L: LD[k + 1], need: Math.ceil(c[k] * QS.length / 100 - 1e-9) } : null;
    return { ok, n: QS.length, L: LD[k] || LD[0], next: nx }; /* next: đúng bao nhiêu câu thì được xếp mức trên (màn kết quả nói vì sao, vòng chấm 2) */
  };
  /* ---------- Mentor và Giáo viên (anh chốt 30/12/2026): ba nhóm bán là App, Mentor (theo ngày, theo tháng, theo buổi), Giáo viên (chỉ theo buổi). App và web dùng chung cách chọn, tính giá, khung hiện ----------
     T = A.TUTOR: phần theo buổi. S = { ex, ai, cach, goi, n, q }: kỳ thi, nhóm (mentor | gv), cách mua Mentor (day | month | buoi), mục đang xem (trống = chưa bấm mục nào), số buổi, q = số ngày, tháng đang chọn.
     A.k1Chon luôn trả về bộ chọn được (đổi mục tiêu, đổi người dạy mà mục đang xem không còn thì bỏ mục đó) */
  const k1Ids = (x) => String(x || '').split(',').map((y) => y.trim()).filter((y, i, L) => y && L.indexOf(y) === i);
  const k1Ds = (x) => String(x || '').split(',').map((y) => y.trim().toUpperCase()).filter(Boolean), k1E = (x) => String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  /* Thời hạn dùng chung (một nguồn: A.TUTOR, A.PAYMENT; sửa ở admin app). App, trợ lý bé, web, 7 trang chính sách điền {hanBuoi}, {hoanNgay}... từ đây, không viết số vào câu */
  A.hanV = (T, P) => { T = T || {}; P = P || {}; const n = (v, d) => (+v > 0 ? +v : d), h = Math.max(2, n(P.hoanThang, 3)); return { phutBuoi: n(T.mins, 60), buoiMax: n(T.max, 20), hanBuoi: n(T.han, 6), doiGio: n(T.doi, 24), hoanThang: h, hoanNgay: n(P.hoanNgay, 3), doiNgay: n(P.doiNgay, 7), doiBai: n(P.doiBai, 3), luuNgay: n(P.luuNgay, 30), duoiHoan: Array.from({ length: h - 1 }, (_, i) => i + 1 + ' tháng').join(', ') }; };
  const k1V = (T, V) => Object.assign(A.hanV(T), { phut: T.mins }, V);
  const k1F = (t, V) => String(t || '').replace(/\{(\w+)\}/g, (m, k) => (V[k] != null ? V[k] : m)), k1M = (n) => Math.round(n).toLocaleString('vi-VN') + 'đ', k1Ky = (x, ex) => !k1Ds(x).length || [].concat(ex).some((e) => k1Ds(x).includes(String(e).toUpperCase()));
  /* Bán theo CẤP: kỳ thi chung một học phí (GOAL.mPacks: VSTEP và APTIS) thì mua một lần, hỏi được cả hai, không bắt chọn kỳ thi (anh nhắc 30/12/2026). App hỏi A.packOf; web nhận T.packs lúc đồng bộ */
  A.k1Cap = (T, ex) => (T && T.packs != null ? String(T.packs).split(';').map(k1Ds).find((L) => L.includes(String(ex).toUpperCase())) : A.packOf && A.packOf(ex)) || [ex];
  const k1Ten = (T, ex) => A.k1Cap(T, ex).join(' và ');
  /* Câu ghi riêng cho kỳ thi: "[APTIS] ..."; nh = các kỳ thi trong cấp. Câu chỉ của một kỳ thi trong cấp thì ghi tên kỳ thi ở đầu */
  const k1Cau = (t, nh) => { const m = String(t || '').trim().match(/^\[([^\]]+)\]\s*([\s\S]*)$/); return m ? { rieng: true, ok: k1Ky(m[1], nh), t: (nh.every((e) => k1Ky(m[1], e)) ? '' : nh.filter((e) => k1Ky(m[1], e)).join(', ') + ': ') + m[2] } : { ok: true, t: String(t || '').trim() }; };
  const k1Need = (x, nh) => { const L = String(x || '').split('|').map((t) => k1Cau(t, nh)).filter((c) => c.ok); return (L.find((c) => c.rieng) || L[0] || { t: '' }).t; }, k1Tips = (L, nh) => (L || []).map((t) => k1Cau(t, nh)).filter((c) => c.ok && c.t).map((c) => c.t);
  A.k1On = (T, ex) => !!T && T.on !== false && Array.isArray(T.goi) && k1Ky(T.exams, ex);
  /* Giá n buổi: lấy giá mỗi buổi của mốc gần nhất không quá n (mốc ở T.gia, sửa trong admin), không bao giờ cao hơn giá của mốc kế tiếp. 0 = không bán */
  const k1Hang = (T, ai) => (T.gia || []).map((r) => [+((r || {}).buoi) || 0, +((r || {})[ai === 'mentor' ? 'mentor' : 'gv']) || 0]).filter((r) => r[0] > 0 && r[1] > 0).sort((a, b) => a[0] - b[0]);
  A.k1Gia = (T, ai, n) => { const H = k1Hang(T, ai), r = H.filter((x) => x[0] <= n).pop(), sau = H.find((x) => x[0] > n); if (!r) return 0; const g = r[0] === +n ? r[1] : Math.round(r[1] / r[0] * n / 1000) * 1000; return sau ? Math.min(g, sau[1]) : g; };
  A.k1Max = (T) => clamp(Math.round(num(T.max, 20)), 1, 60);
  A.k1Sao = (T, ai) => k1Hang(T, ai).map((x) => x[0]).filter((n) => n > 1 && n <= A.k1Max(T)); /* mốc giảm sâu */
  /* Các mục một người dạy nhận (g.mentor, g.gv bật); không ghi ai = mục có ít nhất một người nhận. Không chia theo mục tiêu B1, B2: các mục chỉ để khách chọn điều mình quan tâm, mua rồi hỏi mục nào cũng được (anh chốt 30/12/2026) */
  A.k1Goi = (T, ex, ai) => (A.k1On(T, ex) ? T.goi.filter((g) => g && g.on !== false && k1Ky(g.exams, A.k1Cap(T, ex)) && (ai ? [ai] : ['mentor', 'gv']).some((a) => g[a] && k1Hang(T, a).length)) : []);
  /* Biểu tượng của một mục: tên trong bộ A.icon, sửa ở admin; bản lưu cũ chưa có thì lấy theo mã mục */
  A.k1Icon = (g) => g.icon || { 'len-bac': 'chart', 'ky-nang': 'wrench', 'cham-chua': 'pen', 'thi-noi': 'mic', 'phat-am': 'volume', 'noi-tu-tin': 'smile', 'nuoc-rut': 'timer', 'lay-goc': 'layers' }[g.id] || 'bulb';
  /* Màu của mục khi đang chọn (chữ, biểu tượng trắng trên nền này): sửa ở admin; bản lưu cũ chưa có thì lấy theo mã mục, mục tự thêm chưa đặt màu thì '' (CSS dùng màu nút) */
  A.k1Mau = (g) => { const m = g.mau || { 'len-bac': '#1D4ED8', 'ky-nang': '#C2410C', 'cham-chua': '#7C3AED', 'thi-noi': '#BE185D', 'phat-am': '#0F766E', 'noi-tu-tin': '#A16207', 'nuoc-rut': '#0369A1', 'lay-goc': '#4D7C0F' }[g.id] || ''; return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(m) ? m : ''; };
  A.k1Nen = (g) => k1Ds((g || {}).buoi).map(Number).filter((n) => n > 0); /* số buổi nên học của một mục */
  A.k1Chon = (T, S) => { const AI = ['mentor', 'gv'].filter((a) => A.k1Goi(T, S.ex, a).length), ai = AI.includes(S.ai) ? S.ai : AI[0]; if (!ai) return null;
    const L = A.k1Goi(T, S.ex, ai), /* chọn được nhiều mục (anh 30/12/2026). S.goi: mã các mục theo thứ tự bấm, cách nhau dấu phẩy; trống = chưa bấm gì, chọn sẵn mục đầu; '-' = bỏ chọn hết (đổi người dạy mà không mục nào hợp thì cũng không tự chọn thay). Ô nào đỏ thì tin gửi tư vấn viên ghi mục đó (gs, theo thứ tự trên lưới); g = mục bấm sau cùng, phần giải thích đang mở */
      cu = k1Ids(S.goi).map((id) => L.find((x) => x.id === id)).filter(Boolean), chon = cu.length || S.goi ? cu : L.slice(0, 1), gs = L.filter((x) => chon.includes(x)), g = chon[chon.length - 1] || null, n = clamp(Math.round(+S.n || A.k1Sao(T, ai)[0] || 1), 1, A.k1Max(T)); return { ex: S.ex, goi: chon.map((x) => x.id).join(',') || '-', ai, n, g, gs, AI, L, gia: A.k1Gia(T, ai, n) }; };
  /* Mentor theo ngày, theo tháng ở khối này: giá Mentor thật, không gộp gói app (anh chốt 30/12/2026) */
  A.k1Unit = (S, o) => { const M = (o || {}).mu || A.MENTOR_UNITS || {}, U = M[S.cach]; if (!U || U.on === false) return null;
    const moc = Array.from({ length: A.unitMax(U) }, (_, i) => i + 1), n = moc.includes(+S.q) ? +S.q : moc[0]; return { U, moc, n, gia: A.unitPrice(U, n), sao: A.starList(U).filter((x) => moc.includes(x)) }; };
  /* Gói thử giá thấp ở một chỗ (at), đang tắt hết từ 30/12/2026; chỗ đó không có gói hợp thì trả undefined */
  A.k1Thu = (T, at, ex) => { return A.k1On(T, ex) ? (T.thu || []).map((x) => x && x.on !== false && x.at === at && k1Ky(x.exams, ex) && Object.assign({}, x, { gia: +x.gia || 0, need: k1Need(x.need, A.k1Cap(T, ex)) })).find((x) => x && x.gia > 0) : undefined; };
  /* Tin gửi tư vấn viên: [câu mở đầu, dòng lựa chọn]. S là kết quả của A.k1Chon; { ex, thu } cho gói thử; { ten, gia } cho Mentor theo ngày, tháng */
  A.k1Tin = (T, S) => { const x = S.thu, X = T.text || {}, V = { kythi: k1Ten(T, S.ex) }; if (S.ten) return [k1F(T.askU, { goi: S.ten, kythi: V.kythi }), k1F(T.askUS, { gia: k1M(S.gia) })];
    return x ? [k1F(T.askThu, Object.assign(V, { goi: x.short || x.name })).trim(), k1F(T.askUS, { gia: k1M(x.gia) })] : [k1F(T.ask, Object.assign(V, { ai: X[S.ai] })).trim(), k1F((S.gs || []).length ? T.askS : T.askS0, { goi: (S.gs || []).map((x) => x.name).join(', '), n: S.n, gia: k1M(S.gia) })]; };
  /* Mã trên nút data-k1thu → lựa chọn để soạn tin: "gói thử|kỳ thi" hoặc "mục|kỳ thi|người dạy|số buổi" */
  A.k1Ma = (T, ma) => { const [id, ex, ai, n] = String(ma || '').split('|'); if (ai) return A.k1Chon(T, { ex, goi: id, ai, n: +n }); const x0 = ((T || {}).thu || []).find((x) => x && x.id === id), x = x0 && A.k1Thu(T, x0.at, ex); return x ? { ex, thu: x } : null; };
  /* Dòng một gói thử. o: { icon: mã svg trước chữ trên nút } */
  A.k1ThuHtml = (T, x, ex, o) => { if (!x) return ''; o = o || {}; const X = T.text || {}; return `<div class="k1-thu" data-k1at="${k1E(x.at)}"><div><b>${k1E(x.name)}</b><p>${k1E([k1F(+x.buoi === 1 && X.thuS1 ? X.thuS1 : X.thuS, { n: x.buoi, phut: T.mins }), x.need && x.need.replace(/[^.!?]$/, '$&.'), x.motLan ? X.motLan : ''].filter(Boolean).join(' '))}</p></div><div class="k1-thu-r"><b>${k1M(x.gia)}</b><button type="button" class="btn btn-sm b-o" data-k1thu="${k1E([x.id, ex].join('|'))}">${o.icon || ''}${k1E(T.btn)}</button></div></div>`; };
  /* Hai cột Bao gồm, Không bao gồm */
  A.k1Ck = (T, co, khong) => { const X = T.text || {}, cot = (ten, L, c) => (L.length ? `<div class="k1-c ${c}"><b>${k1E(ten)}</b><ul>${L.map((t) => `<li>${k1E(t).replace(/1-1/g, '<span style="white-space:nowrap">1-1</span>')}</li>`).join('')}</ul></div>` : ''); return co.length || khong.length ? `<div class="k1-ck">${cot(X.co, co, 'k1-co')}${cot(X.khong, khong, 'k1-kh')}</div>` : ''; };
  A.k1CkU = (T, U, o, ex) => { const nh = A.k1Cap(T, ex || 'VSTEP'), L = (x) => k1Tips(x, nh).map((t) => k1F(t, k1V(T, { kythi: nh.join(' và ') }))); return A.k1Ck(T, L(U.co), L(U.khong)) + k1Gap(T, o || {}); };
  /* Giờ trực đọc được: "18:00 đến 20:00, thứ Hai đến Chủ nhật". R = MENTOR_ROOM */
  A.k1Gio = (R) => { const L = ((R || {}).slots || []).filter((x) => x && x.on !== false && x.from && x.to).map((x) => `${String(x.from).replace(/^0/, '')} đến ${String(x.to).replace(/^0/, '')}`), D = Array.isArray((R || {}).days) && R.days.length ? R.days.map(Number) : [1, 2, 3, 4, 5, 6, 0], TH = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
    const N = [1, 2, 3, 4, 5, 6, 0].filter((d) => D.includes(d)), lien = N.length > 2 && N.every((d, i) => !i || (d || 7) === (N[i - 1] || 7) + 1); return L.length ? `${L.join(' và ')}, ${lien ? `${TH[N[0]]} đến ${TH[N[N.length - 1]]}` : N.map((d) => TH[d]).join(', ')}` : ''; };
  /* Khối Cách gặp Mentor. o.phong = MENTOR_ROOM, o.cs = địa chỉ trang chính sách (trống = không có link) */
  const k1Gap = (T, o) => { const R = o.phong, X = T.text || {}, gio = A.k1Gio(R), L = !R ? [] : (T.gap || []).filter((t) => t && (gio || !/\{gio\}/.test(t))).map((t) => k1F(t, { gio, luot: +R.turnMins || 10 })); return L.length ? `<div class="k1-gap"><b>${k1E(X.gapT)}</b><ul>${L.map((t) => `<li>${k1E(t)}</li>`).join('')}</ul>${o.cs ? `<a href="${k1E(o.cs)}" target="_blank" rel="noopener">${k1E(X.gapCs)}</a>` : ''}</div>` : ''; };
  /* Thanh trượt bản web (lớp .pl-*); app đưa thanh chung A.glSlider qua o.thanh */
  const k1Thanh = (moc, n, chu, nhan, vach, sao) => { const i = moc.indexOf(n), m = moc.length - 1 || 1, at = (v) => moc.indexOf(v) / m * 100;
    return `<div class="pl-sl pl-msl"><output class="pl-slv" aria-live="off">${k1E(chu(n))}</output><input type="range" class="pl-range" data-gr="k1n" data-stops="${moc.join(',')}" min="0" max="${moc.length - 1}" step="1" value="${i}" autocomplete="off" aria-label="${k1E(nhan)}" aria-valuetext="${k1E(chu(n))}" style="--p:${at(n)}%"><div class="pl-ticks" aria-hidden="true">${vach.map(([v, t]) => `<span class="${v === moc[0] ? 'l' : v === moc[moc.length - 1] ? 'r' : ''}" style="left:${at(v)}%">${k1E(t).replace('★', '<i>★</i>')}</span>`).join('')}</div>${sao ? `<p class="pl-sao"><i aria-hidden="true">★</i> <span>${k1E(sao)}</span></p>` : ''}</div>`; };
  /* Thanh đang hiện: { moc, n, chu(v): chữ trên thanh, gia(v): tổng tiền }. Kéo tới đâu hai chỗ chữ đổi tới đó (A.k1Keo) */
  const k1Keo = (T, S0, o) => { const X = T.text || {}; if (S0.ai !== 'gv' && S0.cach !== 'buoi') { const u = A.k1Unit(S0, o); return u && Object.assign(u, { gia1: u.gia, dv: S0.cach === 'day' ? X.ngay : X.thang, chu: (v) => v + ' ' + (S0.cach === 'day' ? X.ngay : X.thang), tien: (v) => A.unitPrice(u.U, v) }); }
    const S = A.k1Chon(T, S0); return S && { S, moc: Array.from({ length: A.k1Max(T) }, (_, i) => i + 1), n: S.n, sao: A.k1Sao(T, S.ai), dv: X.dv, tien: (v) => A.k1Gia(T, S.ai, v), chu: (v) => k1F(X.moi, { n: v, gia: k1M(A.k1Gia(T, S.ai, v) / v) }) }; };
  A.k1Keo = (T, S, o, goc, v) => { const K = k1Keo(T, S, o), t = goc && goc.querySelector('[data-k1tien]'); if (K && t) t.textContent = k1M(K.tien(v)); return K ? K.chu(v) : ''; };
  /* Cách mua Mentor đang bật ở một chỗ. o.cach: chỗ đó chỉ hiện vài cách */
  A.k1Cach = (T, S, o) => ['day', 'month', 'buoi'].filter((c) => (!(o || {}).cach || o.cach.includes(c)) && (c === 'buoi' ? A.k1Goi(T, S.ex, 'mentor').length : !!A.k1Unit(Object.assign({}, S, { cach: c }), o)));
  /* Lựa chọn đủ ô: nhóm, cách mua hợp lệ */
  A.k1Du = (T, S0, o) => { const S = Object.assign({}, S0), C = A.k1Cach(T, S, o), gv = A.k1Goi(T, S.ex, 'gv').length; if (S.ai !== 'gv' || !gv) S.ai = C.length ? 'mentor' : 'gv'; S.cach = S.ai === 'gv' ? 'buoi' : C.includes(S.cach) ? S.cach : C[0]; return S; };
  /* Lựa chọn để soạn tin, tính tiền */
  A.k1Xong = (T, S0, o) => { const S = A.k1Du(T, S0, o); if (S.cach === 'buoi') return A.k1Chon(T, S); const u = A.k1Unit(S, o); return u && { ex: S.ex, ten: k1F(u.U.name, { n: u.n }), gia: u.gia }; };
  /* Ruột khối. o: { chi: trang riêng của một người dạy, không hiện ô chọn Mentor hay Giáo viên, canApp: dòng cần có gói app, ghi sát giá theo ngày, tháng, exs: các kỳ thi đổi được, h: thẻ tiêu đề ('' = không ghi tiêu đề), gon: cửa sổ Mua thêm (nhóm, cách mua chọn ở ngoài), nut: lớp nút chính ('' = nút nằm ngoài), icon, dau: nhãn sau tiêu đề, kham: dòng gói thử dưới lời giới thiệu, cach, mu, phong, cs: khối Cách gặp Mentor, hinh: { tên biểu tượng: mã svg } cho các mục, han: số tháng dùng ngày Mentor, thanh: hàm vẽ thanh trượt, sao: chú thích dấu ★ } */
  A.k1Html = (T, S00, o) => { o = o || {}; const S0 = A.k1Du(T, S00, o), K = k1Keo(T, S0, o); if (!K) return ''; const S = K.S, X = T.text || {}, C = A.k1Cach(T, S0, o), gv = A.k1Goi(T, S0.ex, 'gv').length;
    const seg = (ten, k, L, on, an) => `<div class="k1-r">${an ? '' : `<b>${k1E(ten)}</b>`}<div class="sh-seg" role="radiogroup" aria-label="${k1E(ten)}">${L.map((x) => `<button type="button" role="radio" data-k1="${k}:${k1E(x[0])}" aria-checked="${String(x[0]) === String(on)}">${k1E(x[1])}</button>`).join('')}</div></div>`;
    const nhan = k1F(X.so, { dv: K.dv }), vach = A.vachMoc(K.moc, K.dv, K.sao, K.sao.length ? [] : null), thanh = (o.thanh || k1Thanh)(K.moc, K.n, K.chu, nhan, vach, K.sao.length ? o.sao : '');
    const tien = `<div class="k1-p"><span>${k1E(X.tong)}</span><b data-k1tien>${k1M(K.tien(K.n))}</b></div>`, nut = o.nut ? `<button type="button" class="${o.nut}" data-k1hoi="">${o.icon || ''}${k1E(T.btn)}</button>` : '';
    const dauK = `${o.h ? `<div class="k1-h"><${o.h}>${k1E(o.cach ? T.titleB : T.title)}${o.dau || ''}</${o.h}><p>${k1E(k1F(o.cach ? T.subB : T.sub, k1V(T)))}</p></div>` : ''}${o.kham || ''}${o.gon ? '' : `<div class="k1-tab">${C.length && gv && !o.chi ? seg(X.nhom, 'ai', [['mentor', X.nhomMentor], ['gv', X.gv]], S0.ai, 1) : ''}${S0.ai === 'mentor' && C.length > 1 ? seg(X.cach, 'cach', C.map((c) => [c, X['cach_' + c]]), S0.cach, 1) : ''}</div>`}`;
    const ten = k1Ten(T, S0.ex), nh = A.k1Cap(T, S0.ex), KY = (o.exs || []).filter((e, i, L) => L.findIndex((x) => k1Ten(T, x) === k1Ten(T, e)) === i), ky = KY.length > 1 ? seg(X.ky, 'ex', KY.map((e) => [e, k1Ten(T, e)]), KY.find((e) => k1Ten(T, e) === ten)) : '';
    if (!S) return `${dauK}<div class="k1-t"><div class="k1-l">${A.k1CkU(T, K.U, o, S0.ex)}</div><div class="k1-k" aria-live="polite"><h3 tabindex="-1">${k1E(X.nhomMentor + ' ' + lower1(X['cach_' + S0.cach]))}</h3><p class="k1-n">${k1E(k1F(K.U.sub, { hanMentor: o.han }))}</p>${thanh}<div class="k1-mua">${tien}${nut}${o.canApp ? `<p class="k1-n k1-app">${o.canApp}</p>` : ''}</div></div></div>`;
    /* Theo buổi: thẻ giá có thanh số buổi; các mục dùng được, bấm một mục để xem buổi học làm gì và nên học mấy buổi */
    const g = S.g, V = k1V(T), hinh = (x) => { const v = (o.hinh || {})[A.k1Icon(x)]; return v ? `<span class="k1-ic" aria-hidden="true">${v}</span>` : ''; },
      /* phần giải thích của mọi mục nằm chồng trong một ô (chỉ hiện mục bấm sau cùng) nên bấm mục nào khung cũng cao như nhau */
      giai = (x) => { const N = A.k1Nen(x); return `<div class="k1-cti" ${x === g ? 'data-mo' : 'aria-hidden="true"'}><b>${k1E(x.name)}</b><ul>${k1Tips(x.tips, nh).map((t) => `<li>${k1E(t)}</li>`).join('')}</ul>${N.length ? `<p class="k1-n">${k1E(k1F(S.gs.length > 1 ? (N.length > 1 ? X.nenN2 : X.nenN) : N.length > 1 ? X.nen2 : X.nen, { n: N[0], m: N[N.length - 1] }))}</p>` : ''}</div>`; }, kd = A.k1Goi(T, S.ex, S.ai === 'mentor' ? 'gv' : 'mentor').filter((x) => !S.L.includes(x)).map((x) => x.name), d = (L) => k1Tips((L || {})[S.ai], nh).map((t) => k1F(t, V));
    return `${dauK}<div class="k1-t"><div class="k1-l"><div class="k1-can"><b>${k1E(X.can)}</b><p class="k1-n">${k1E(k1F(X.canS, { kythi: ten }))}</p></div>
        <div class="k1-g" role="group" aria-label="${k1E(X.can)}">${S.L.map((x) => `<button type="button" role="checkbox" data-k1="goi:${k1E(x.id)}" aria-checked="${S.gs.includes(x)}"${A.k1Mau(x) ? ` style="--k1m:${A.k1Mau(x)}"` : ''}>${hinh(x)}<b>${k1E(x.name)}</b><small>${k1E(k1Need(x.need, nh))}</small></button>`).join('')}</div>
        <div class="k1-ct" aria-live="polite">${S.L.map(giai).join('')}${g ? '' : `<p class="k1-n k1-ch">${k1E(X.canK)}</p>`}</div></div>
      <div class="k1-ph"><div class="k1-k"><h3 tabindex="-1">${k1E(X[S.ai] + ' ' + lower1(X.cach_buoi))}</h3>${o.gon ? `<p class="k1-n">${k1E(k1F(T.subB, k1V(T)))}</p>` : ''}${ky}${thanh}<div class="k1-mua">${tien}${nut}</div></div>${A.k1Ck(T, d(T.co), (kd.length ? [k1F(X.khac, { ds: kd.join(', '), ai: X[S.ai === 'mentor' ? 'gv' : 'mentor'] })] : []).concat(d(T.khong)))}${X.hoanB ? `<p class="k1-n">${k1E(X.hoanB)}${o.csH ? ` <a href="${k1E(o.csH)}" target="_blank" rel="noopener">${k1E(X.hoanCs)}</a>` : ''}</p>` : ''}</div></div>`; };
  const lower1 = (x) => String(x || '').charAt(0).toLowerCase() + String(x || '').slice(1);
  /* Bấm một ô: data-k1="goi:thi-noi" → lựa chọn mới. Mục quan tâm: bấm thêm vào, bấm lại thì bỏ */
  A.k1Bam = (S, v, T) => { const i = String(v).indexOf(':'), k = v.slice(0, i), x = v.slice(i + 1); if (k === 'goi') { const C = A.k1Chon(T, S), L = C ? k1Ids(C.goi).filter((y) => y !== '-') : []; return Object.assign({}, S, { goi: (L.includes(x) ? L.filter((y) => y !== x) : L.concat(x)).join(',') || '-' }); } return Object.assign({}, S, { [k]: v.slice(i + 1) }, k === 'cach' ? { q: 0 } : {}); };
  /* Thả thanh trượt: số buổi, hay số ngày, tháng */
  A.k1Tha = (T, S, o, v) => Object.assign({}, S, A.k1Du(T, S, o).cach === 'buoi' ? { n: +v } : { q: +v });
})(window.App = window.App || {});
