/* Tài trợ thành viên (docs/luong/tai-tro.md): phần dùng chung của trang /thanh-vien-dac-biet/ và mục Tài trợ thành viên trong Quản trị web.
   Thành phần (nút chờ, thông báo, hộp thoại, chia trang) giữ đúng tên lớp và cách chạy của app để dùng chung kiểu dáng (assets/tai-tro/app.css, assets/admin/admin.css).
   Dữ liệu: window.TT_DATA = { cfg, courses, paths, goal, contact, icons, arts, appUrl, web } do scripts/tai-tro-dung.js ghi vào trang. */
(function () {
  const A = window.App = window.App || {}, X = window.TT_DATA || {};
  const ADMIN = !!window.ITTS_WEB;
  A.esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  A.icon = new Proxy({}, { get: (_, k) => (sz) => String((X.icons || {})[k] || '').replace('<svg ', `<svg width="${sz || 18}" height="${sz || 18}" `) });
  A.cam = (mood, sz) => String((X.arts || {})[mood] || (X.arts || {}).hi || '').replace(/width="\d+" height="\d+"/, `width="${sz || 56}" height="${sz || 56}"`);
  A.buddyArt = A.cam;
  A.money = (n) => Math.round(+n || 0).toLocaleString('vi-VN') + 'đ';
  A.fmtDate = (d) => new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  A.contact = () => X.contact || {};
  A.findCourse = (id) => (X.courses || []).find((c) => c.id === id);

  /* ---------- Nút chờ, thông báo, hộp thoại, chia trang ---------- */
  A.busyBtn = (pr, el) => { if (!el || el._busy || !pr || !pr.then) return pr; el._busy = 1; el.setAttribute('aria-busy', 'true'); el.setAttribute('aria-disabled', 'true'); el.classList.add('is-busy'); const sp = setTimeout(() => el.classList.add('is-spin'), 200);
    const end = () => { clearTimeout(sp); el._busy = 0; el.removeAttribute('aria-busy'); el.removeAttribute('aria-disabled'); el.classList.remove('is-busy', 'is-spin'); }; pr.then(end, end); return pr; };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.is-busy'); if (b && b._busy) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  A.toast = (msg, o) => { o = typeof o === 'string' ? { type: o } : o || {}; let h = document.getElementById('tt-toast'); if (!h) { h = document.createElement('div'); h.id = 'tt-toast'; h.setAttribute('role', 'status'); h.setAttribute('aria-live', 'polite'); document.body.appendChild(h); }
    const type = o.type || (/^Đã/.test(msg) ? 'ok' : 'info'), t = document.createElement('div'); t.className = 'tt-ts t-' + type; t.innerHTML = `<span aria-hidden="true">${A.icon[type === 'ok' ? 'check' : 'info'](16)}</span><span></span>`; t.lastChild.textContent = msg; h.replaceChildren(t); clearTimeout(h._t); h._t = setTimeout(() => t.remove(), Math.max(o.long ? 9000 : 4500, String(msg).length * 80)); };
  A.dialog = (o) => new Promise((done) => {
    const prev = document.activeElement, el = document.createElement('div'); el.className = 'dlg-back';
    el.innerHTML = `<section class="dlg ${o.cls || ''}" role="dialog" aria-modal="true" aria-labelledby="dlg-t"><button type="button" class="dlg-x" data-dlg="0" aria-label="Đóng">×</button><h2 id="dlg-t">${o.title}</h2>${o.html || ''}<div class="dlg-acts">${o.cancel ? `<button type="button" class="btn b-o" data-dlg="0">${o.cancel}</button>` : ''}${o.ok ? `<button type="button" class="btn b-r" data-dlg="1">${o.ok}</button>` : ''}</div></section>`;
    const end = (v) => { if (!el.isConnected) return; const val = Object.fromEntries([...el.querySelectorAll('input,select,textarea')].filter((i) => i.name && (!/^(radio|checkbox)$/.test(i.type) || i.checked)).map((i) => [i.name, i.value])); el.remove(); document.removeEventListener('keydown', key, true); if (prev && prev.isConnected) prev.focus({ preventScroll: true }); done(v && o.values ? Object.assign(val, { _: v }) : v); };
    const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); end(false); } if (e.key === 'Tab') { const f = el.querySelectorAll('button,a[href],input,select,textarea'), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } };
    el.addEventListener('click', (e) => { if (e.target === el) return end(false); const b = e.target.closest('[data-dlg]'); if (b) { e.stopPropagation(); const v = b.dataset.dlg; end(v === '1' ? true : v === '0' ? false : v); } });
    document.addEventListener('keydown', key, true); document.body.appendChild(el); const f = el.querySelector('[data-dlg="1"]') || el.querySelector('button'); if (f) f.focus({ preventScroll: true });
  });
  const PG = {};
  A.pager = (id, list, o) => { o = o || {}; const per = o.per || (o.admin ? 15 : 10), n = list.length, pages = Math.max(1, Math.ceil(n / per)), s = PG[id] = PG[id] || { p: 0, k: o.key }; if (s.k !== o.key) { s.p = 0; s.k = o.key; } s.p = Math.min(Math.max(0, s.p), pages - 1);
    const a = s.p * per, rows = list.slice(a, a + per); if (pages < 2) return { rows, html: '' }; const bc = o.admin ? 'ad-btn ghost sm' : 'btn b-o btn-sm', btn = (to, dis, t, lab) => `<button type="button" class="${bc} pgr-btn" data-ttpg="${id}|${to}" aria-label="${lab}"${dis ? ' disabled' : ''}>${t}</button>`;
    return { rows, html: `<nav class="pgr" aria-label="Chia trang"><span class="pgr-r">${a + 1}–${a + rows.length} trong ${n}</span><span class="pgr-b">${btn(s.p - 1, !s.p, A.icon.prev(15) + '<span>Trước</span>', 'Trang trước')}<span class="pgr-p">Trang ${s.p + 1}/${pages}</span>${btn(s.p + 1, s.p >= pages - 1, '<span>Sau</span>' + A.icon.next(15), 'Trang sau')}</span></nav>` }; };
  A.pagerGo = (v) => { const i = v.lastIndexOf('|'), id = v.slice(0, i); if (PG[id]) PG[id].p = +v.slice(i + 1) || 0; const el = document.querySelector(`[data-pgl="${id}"]`); if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' }); };

  /* ---------- Luật chung của mã ---------- */
  if (X.goal && !A.GOAL) A.GOAL = X.goal.G; if (X.camps && !A.CAMPS) A.CAMPS = X.camps; /* goal-calc.js đọc để tính chiến dịch ưu đãi */
  const cfg = () => X.cfg || {}, fill = (s, v) => String(s == null ? '' : s).replace(/\{(\w+)\}/g, (m, k) => (v && v[k] != null ? v[k] : m));
  const tx = (k, v) => { const T = cfg().text || {}; return fill(T[k] != null && T[k] !== '' ? T[k] : (X.chu || {})[k], v); };
  const codeOf = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^TV/, ''), show = (c) => (/^•/.test(c) ? 'TV-' + c : 'TV-' + codeOf(c));
  const isCode = (v) => /^TV[A-HJ-NP-Z2-9]{8}$/.test(String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '')), isTok = (v) => /^TN[A-Z0-9]{6,}$/.test(String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''));
  /* Trang này đang chạy ở tên miền chính (hoặc máy dev) thì gọi /api cùng chỗ; bản dự phòng GitHub Pages gọi sang tên miền chính */
  const API = /\.github\.io$/.test(location.hostname) ? 'https://' + (X.web || 'thetutors.edu.vn') + '/api/tai-tro' : '/api/tai-tro';
  const send = (act, p) => { const body = new URLSearchParams({ action: act }); Object.keys(p || {}).forEach((k) => { if (p[k] != null) body.set(k, String(p[k])); }); const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 30000);
    return fetch(API, { method: 'POST', body, signal: ac.signal }).then((r) => r.json()).then((r) => (r && typeof r === 'object' && 'ok' in r ? r : { ok: false, error: 'net' })).catch(() => ({ ok: false, error: 'net' })).finally(() => clearTimeout(tm)); };
  const slug = () => cfg().slug || 'thanh-vien-dac-biet', base = () => (/^(localhost|127\.)/.test(location.hostname) ? location.origin : 'https://' + (X.web || 'thetutors.edu.vn')) + '/' + slug() + '/';
  const link = (c) => base() + (c ? show(c) : ''), leadLink = () => base() + 'truong-nhom';
  /* Sang app tạo tài khoản: kèm mã và vé (ve) để app nhận ra người vừa kích hoạt, điền sẵn số điện thoại và khóa đã chọn */
  const appLink = (c, ve) => String(X.appUrl || '').replace(/[?#].*$/, '').replace(/\/*$/, '/') + 'thanh-vien-dac-biet/' + show(c) + '/' + (ve ? '?ve=' + encodeURIComponent(ve) : '');

  /* Suất mở cả lộ trình một kỳ thi ghi là "lt-<KỲ THI>"; id khóa thường là chỉ mở chặng đó. Dưới 100% luôn tính cho cả lộ trình (app bán theo tháng, không bán lẻ chặng) */
  /* Kỳ thi chung một học phí (goal.G.mPacks của app, vd VSTEP và APTIS): tài trợ một là mở cả hai, nên gộp thành một suất. gom: bỏ kỳ thi trùng gói trong danh sách "lt-..." */
  const pack = (ex) => { const co = Object.keys(X.paths || {}), L = A.goalPack ? A.goalPack((X.goal || {}).G || {}, ex).filter((e) => co.includes(e)) : []; return L.length ? L : [ex]; }, packTx = (ex) => { const L = pack(ex); return L.length > 1 ? L.slice(0, -1).join(', ') + ' và ' + L[L.length - 1] : L[0]; };
  const gom = (cids) => { const seen = {}; return (cids || []).filter((id) => { const k = /^lt-/.test(id) ? pack(id.slice(3)).join() : id; return seen[k] ? false : (seen[k] = true); }); }, chon = (g) => units({ cids: g.cids, pct: g.pct }).length > 1;
  const units = (g) => { const out = [], seen = {}, all = +g.pct < 100; (g.got || g.cids || []).forEach((id) => { const c = A.findCourse(id), ex = /^lt-/.test(id) ? id.slice(3) : all && c ? c.exam : '', k = ex ? 'lt:' + pack(ex).join() : id; if (seen[k]) return; seen[k] = 1;
    if (ex) { const path = ((X.paths || {})[ex] || []).filter((q) => A.findCourse(q)); if (path.length) out.push({ id: 'lt-' + ex, ex, name: tx('ltName', { kythi: packTx(ex) }), sub: pack(ex).length > 1 ? 'Mọi đầu ra ' + packTx(ex) : path.length + ' chặng, tới ' + (A.findCourse(path[path.length - 1]).target || '') }); }
    else if (c) out.push({ id, ex: '', exam: c.exam, name: c.name, sub: c.sessions + ' bài học' }); }); return out; };
  const names = (cids, pct) => units({ cids, pct: pct == null ? 100 : pct }).map((u) => u.name).join(', ') || (cids || []).join(', ');
  const low = (s) => s.replace(/(^|, )(Lộ|Gói)/g, (m, a, b) => a + b.toLowerCase());
  const orNames = (g) => units({ cids: g.cids, pct: g.pct }).map((u, i) => (i ? low(u.name) : u.name)).join(' hoặc ') || names(g.cids, g.pct);
  /* Học đến hết ngày nào: đúng cách app tính (account.js, A.moAdd trong goal-calc.js): từ đầu ngày mở khóa, cộng số tháng của voucher */
  const hocDen = (g) => { const t = g.paidAt || g.actAt; if (!t) return 0; const d = A.moAdd(new Date(t).setHours(0, 0, 0, 0), g.months); return new Date(d).setHours(23, 59, 59, 0); };
  /* Trạng thái một mã, dùng chung cho trang trưởng nhóm và Quản trị web. own: mã do người đang xem giữ */
  const ST = { 'new': ['amb', 'Chưa kích hoạt'], claim: ['blu', 'Chờ thanh toán'], act: ['grn', 'Đã kích hoạt'], off: ['gray', 'Đã thu hồi'], exp: ['gray', 'Hết hạn mã'] };
  const hetHoc = (g) => g.st === 'act' && hocDen(g) < Date.now();
  const tt = (g, own) => { const con = (t, n) => t && t - Date.now() < n * 864e5; return hetHoc(g) ? ['gray', 'Hết hạn học'] : g.st === 'act' && con(hocDen(g), 14) ? ['amb', 'Sắp hết hạn học'] : g.st !== 'new' ? ST[g.st] : g.held ? ['blu', g.acc ? 'Chưa chọn khóa' : 'Đang tạo tài khoản'] : con(g.until, 3) ? ['amb', 'Sắp hết hạn mã'] : own && !g.sent ? ['gray', 'Chưa gửi'] : ST.new; };
  /* Các dòng trong popup chi tiết của một mã, dùng chung trang trưởng nhóm và Quản trị web. Dòng trống tự bỏ */
  const mocs = (g) => { const act = g.st === 'act', d = act ? (hetHoc(g) ? 0 : Math.max(1, Math.floor((hocDen(g) - Date.now()) / 864e5))) : 0, mo = g.paidAt || g.actAt, phi = g.st === 'claim' && !g.one ? units(g).reduce((n, u) => n + priceOf(u, g).price, 0) : 0;
    return [[g.one && chon(g) && /^(new|claim)$/.test(g.st) ? 'Chọn 1 khóa' : 'Khóa học', what(g)], [g.paidAt ? 'Ngày mở khóa' : 'Ngày kích hoạt', act ? dmy(mo) : ''], ['Học đến', act ? dmy(hocDen(g)) + (d > 0 ? ` (còn ${d} ngày)` : ' (đã hết hạn)') : ''],
      ['Máy đang học', act && !hetHoc(g) ? g.devs + '/' + g.maxDevs : ''], ['Suất học', g.months + ' tháng, ' + (g.pct >= 100 ? 'đã gồm học phí' : 'giảm ' + g.pct + '% học phí')], ['Kèm theo', addTx(g.add)], ['Ngày nhận mã', g.st === 'claim' ? dmy(g.actAt) : ''], ['Ngày lấy mã', dmy(g.at)], ['Cần thanh toán', g.st === 'claim' && phi > 0 ? A.money(phi) : ''], [g.st === 'claim' ? 'Thanh toán trước' : 'Dùng trước', g.st === 'new' || g.st === 'claim' ? dmy(g.until) : ''], ['Hết hạn mã', g.st === 'exp' ? dmy(g.until) : ''], ['Ngày thu hồi', g.st === 'off' ? dmy(g.offAt) : '']].filter((x) => x[1]); };
  const bang = (L) => `<dl class="afa-dl">${L.map(([k, v]) => `<div><dt>${k}</dt><dd>${A.esc(v)}</dd></div>`).join('')}</dl>`;
  const what = (g) => (g.one && chon(g) ? orNames(g) : names(g.cids, g.pct));
  const fullPrice = (n, exam) => (A.goalMonthPrice ? A.goalMonthPrice((X.goal || {}).G || {}, n, exam, '', 0).price : 0), cutPrice = (full, pct) => Math.floor(full * (100 - Math.max(1, Math.min(100, +pct || 0))) / 100 / 1000) * 1000;
  const priceOf = (u, g) => { const full = fullPrice(g.months, u.ex || u.exam); return { full, price: A.goalCutPrice ? A.goalCutPrice((X.goal || {}).G || {}, g.months, u.ex || u.exam, g.pct).price : cutPrice(full, g.pct) }; }; /* chiến dịch ưu đãi thấp hơn thì lấy giá chiến dịch, như app */
  /* Cấp bán (anh chốt 28/12/2026, bán theo cấp): cấp 1 VSTEP và APTIS, cấp 2 TOEIC, cấp 3 IELTS */
  const CAP = [['VSTEP', 'APTIS'], ['TOEIC'], ['IELTS']], capOf = (cids) => { const N = [...new Set((cids || []).map((id) => { const ex = /^lt-/.test(id) ? id.slice(3) : (A.findCourse(id) || {}).exam; return CAP.findIndex((L) => L.includes(ex)) + 1; }).filter(Boolean))].sort(); return N.length ? 'Cấp ' + N.join(', ') : ''; };
  /* Add-on kèm gói: [{ k, n, gia }], k như máy chủ (server/tai-tro.js, ADD) */
  const ADDK = [['md', 'addMd'], ['mm', 'addMm'], ['m1', 'addM1'], ['g1', 'addG1']], addTen = (x) => tx((ADDK.find((a) => a[0] === x.k) || [])[1], { n: x.n }), addTx = (L) => (L || []).map(addTen).join(', '), coBuoi = (L) => (L || []).some((x) => /^[mg]1$/.test(x.k));
  /* Giá trị của gói: app theo bảng giá hôm nay (giảm một phần thì chỉ tính phần được giảm), add-on theo số đã ghi lúc cấp */
  const giaApp = (g) => { const L = units(g).map((u) => { const r = priceOf(u, { months: +g.months || 1, pct: g.pct }); return +g.pct >= 100 ? r.full : r.full - r.price; }); return !L.length ? 0 : g.one ? Math.max(...L) : L.reduce((a, b) => a + b, 0); }, giaAdd = (L) => (L || []).reduce((n, x) => n + (+x.gia || 0), 0);
  const steps = (title, L) => { const cur = L.findIndex((s) => !s.done), n = L.filter((s) => s.done).length, all = cur < 0;
    return `<details class="afi-st"${all ? '' : ' open'}><summary>${A.esc(title)}<small>${all ? 'Đã xong ' + n + ' bước' : 'Bước ' + (cur + 1) + '/' + L.length}</small></summary><ol class="er-wsteps">${L.map((s, i) => `<li class="${s.done ? 'done' : i === cur ? 'cur' : ''}"${i === cur ? ' aria-current="step"' : ''}>${s.go ? `<a class="afi-sb" role="button" tabindex="0" ${s.go}>` : '<span class="afi-sb">'}<i>${s.done ? A.icon.check(12) : i + 1}</i><span>${A.esc(s.t)}</span>${s.go ? '</a>' : '</span>'}</li>`).join('')}</ol></details>`; };
  const dmy = (t) => (t ? A.fmtDate(t) : '');
  const message = (g, club) => tx('msg', { them: g.add && g.add.length ? tx('msgThem', { them: addTx(g.add) }) : '', clb: club, loai: g.pct >= 100 ? 'học' : 'giảm ' + g.pct + '%', giam: g.pct, khoa: low(what(g)), thang: g.months, link: link(g.c), ma: show(g.c), han: g.until ? tx(g.pct < 100 ? 'msgHanPay' : 'msgHan', { han: dmy(g.until) }) : '' });
  /* Lời nhắn trung tâm gửi trưởng nhóm kèm mã. l: người, club: tên câu lạc bộ, p: đợt (có thể trống), n: số suất */
  const leadMsg = (l, t, club, p, n) => tx('leadMsg', { ten: l.name, clb: club, suat: p && n ? tx('leadMsgSuat', { ct: p.name, n, khoa: (p.pick === 'one' && chon(p) ? 'mỗi bạn chọn 1 trong ' : '') + low(names(p.cids, p.pct)), muc: p.pct >= 100 ? 'đã gồm học phí' : 'giảm ' + p.pct + '%', them: p.add && p.add.length ? ', kèm ' + addTx(p.add) : '', thang: p.months }) : '', link: leadLink(), ma: t });
  const copy = (t, ok) => (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).catch(() => { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); const r = document.execCommand('copy'); a.remove(); if (!r) throw new Error('copy'); })
    .then(() => A.toast(ok || 'Đã chép', 'ok'), () => A.toast('Trình duyệt không cho chép. Bạn chọn chữ rồi chép tay nhé.', 'warn'));
  A.afi = { data: X, cfg, tx, codeOf, show, isCode, isTok, send, slug, link, leadLink, appLink, names, orNames, what, hocDen, hetHoc, tt, mocs, bang, units, gom, chon, fullPrice, cutPrice, priceOf, steps, dmy, message, leadMsg, copy, low, ADMIN, ADDK, addTen, addTx, coBuoi, capOf, giaApp, giaAdd };
})();
