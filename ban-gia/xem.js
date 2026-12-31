/* Bảng giá nội bộ cho sale: chỉ người có link mở được, bấm vào chữ, vào giá IELTS là sửa, rời ô là lưu. Giá niêm yết cấp 1, TOEIC, Mentor, Giáo viên 1-1 tự lấy theo admin app (assets/data/gia-niem-yet.json), chỉ để xem (anh chốt 31/12/2026). Repo công khai nên giá nằm ở noi-dung.txt dạng mã hóa,
   khóa ở sau dấu # của link; chỗ sửa cũng mã hóa rồi mới gửi lên /api/ban-duyet. docs/luong/trang-ban-hang.md mục "Trang bảng giá cho sale" */
(async () => {
  const $ = (id) => document.getElementById(id), E = new TextEncoder(), bao = $('bao'), m = /^#k=([\w-]{22})/.exec(location.hash);
  if (!m) { bao.textContent = 'Link chưa đủ nên chưa mở được. Bạn nhờ người gửi chép lại cả link, gồm phần sau dấu #.'; return; }
  const by = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), b64 = (u) => { let s = ''; u.forEach((x) => { s += String.fromCharCode(x); }); return btoa(s); };
  let D, khoa;
  const ma = b64(new Uint8Array(await crypto.subtle.digest('SHA-256', E.encode('ban-gia:ghi:' + m[1]))));
  const goi = async (o) => { const r = await fetch('/api/ban-duyet', { method: 'POST', signal: AbortSignal.timeout(15000), headers: { 'Content-Type': 'application/json', 'X-ITTs': '1' }, body: JSON.stringify(Object.assign({ ma }, o)) }); if (!r.ok) throw Object.assign(new Error('may-chu'), { ma: r.status }); return r.json(); };
  const kin = async (muc, x) => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: E.encode(muc) }, khoa, E.encode(JSON.stringify({ x })))), u = new Uint8Array(12 + c.length); u.set(iv); u.set(c, 12); return b64(u); };
  const mo = async (r) => { try { const u = by(r.v); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12), additionalData: E.encode(r.muc) }, khoa, u.slice(12)))).x; } catch (e) { return undefined; } };
  try {
    const r = await fetch('/ban-gia/noi-dung.txt', { cache: 'no-cache' }); if (!r.ok) throw new Error('mang');
    const d = by((await r.text()).trim());
    khoa = await crypto.subtle.importKey('raw', by(m[1].replace(/-/g, '+').replace(/_/g, '/') + '=='), 'AES-GCM', false, ['encrypt', 'decrypt']);
    D = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, khoa, d.slice(12))));
    /* Bản gốc mới nhất cất ở máy chủ (mục goc, dung.js gửi thẳng) nên đổi chữ, giá gốc là lên ngay, không chờ đăng web. noi-dung.txt chỉ là bản dự phòng */
    try {
      const g = typeof DecompressionStream === 'function' && (await goi({ viec: 'doc' })).ds.filter((x) => x.muc === 'goc').pop();
      if (g) { const u = by(g.v), z = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12), additionalData: E.encode('goc') }, khoa, u.slice(12)), n = JSON.parse(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).text()); if (n.ban > (D.ban || 0)) D = n; }
    } catch (e) {}
  } catch (e) { bao.textContent = e.name === 'OperationError' ? 'Link không đúng hoặc đã hết hiệu lực. Bạn nhờ người gửi gửi lại link.' : 'Chưa tải được bảng giá. Bạn kiểm tra mạng rồi mở lại link.'; return; }

  /* Giá niêm yết: số trong bản gốc của trang này không dùng nữa, lấy từ file web dựng theo admin app. Không tải được thì dừng, không hiện giá có thể đã cũ */
  let N; try { const r = await fetch('/assets/data/gia-niem-yet.json', { cache: 'no-cache' }); if (!r.ok) throw 0; N = await r.json(); if (!N.thang.length) throw 0; } catch (e) { bao.textContent = 'Chưa tải được giá đang bán. Bạn kiểm tra mạng rồi mở lại link.'; return; }
  const K = (x) => (x || 0) / 1000, KHOA = /^(c[12]-|mb-[01]-|b1-)/, SAO = (s) => String(s).split(',').map(Number), sT = SAO(N.saoThang), sN = SAO(N.saoNgay);
  D.cap.forEach((c) => { const i = { c1: 1, c2: 2 }[c.id]; if (i) { c.t = N.thang.map((r) => r[0]); c.app = N.thang.map((r) => K(r[i])); c.mt = N.thang.map((r) => K(r[3])); } });
  D.khac.forEach((b) => { if (b.id === 'mb') { const cu = Object.fromEntries(b.hang.map((h) => [parseInt(h[0], 10), h[3]])), so = [...new Set(N.ngay.map((r) => r[0]).concat(Object.keys(cu).map(Number)))].sort((x, y) => x - y); b.hang = so.map((n) => { const g = K((N.ngay.find((r) => r[0] === n) || [])[1]); return [n + ' ngày', g, g, cu[n] || 0]; }); } if (b.id === 'b1') b.hang = N.buoi.map((r) => [r[0] + ' buổi', K(r[1]), K(r[2])]); });

  /* ---------- Dựng bảng. O[mã ô] = số hoặc chữ gốc, tên ô, phần tử ---------- */
  let lat; const O = {}, S = {}, CHO = new Map(), the = (n, c, t) => { const x = document.createElement(n); if (c) x.className = c; if (t != null) x.textContent = t; return x; };
  const f = (x) => (x ? x.toLocaleString('vi-VN') + 'đ' : '–'), v = (k) => (k in S ? S[k] : O[k].goc);
  const soO = (k, goc, ten, n) => { const td = the('td'), kh = KHOA.test(k), i = the(kh ? 'span' : 'input', kh ? 'o xem' : 'o'); if (kh) { i.id = 'o-' + k; td.append(i); const s = n > 1 ? the('small') : null; if (s) td.append(s); O[k] = { goc: goc * 1000, ten, el: i, nho: s, n, khoa: true }; return td; } i.inputMode = 'numeric'; i.autocomplete = 'off'; i.id = 'o-' + k; i.setAttribute('aria-label', ten); td.append(i); const s = n > 1 ? the('small') : null; if (s) td.append(s); O[k] = { goc: goc * 1000, ten, el: i, nho: s, n }; return td; };
  const chuO = (k, goc, ten) => { const a = the('textarea', 'o'); a.id = 'o-' + k; a.rows = 1; a.maxLength = 5000; a.placeholder = 'Bấm vào đây để ghi mô tả'; a.setAttribute('aria-label', ten); O[k] = { goc, ten, el: a, chu: true }; return a; };
  /* ★ = mốc giảm sâu, theo bảng của sale */
  /* Giờ trực, thời hạn: cũng theo admin app, chỉ để xem */
  const dkO = (k) => { const L = (N.dk || {})[k]; if (!L || !L.length) return []; const u = the('ul', 'theo'); u.append(the('li', 'tu', 'Theo admin app')); L.forEach((x) => u.append(the('li', '', x))); return [u]; }, dkT = (k) => ((N.dk || {})[k] || []).map((x) => '• ' + x).join('\n');
  const moc = (t, sao) => { const td = the('td', '', t); if (sao) { const x = the('span', 'ngoi', ' ★'); x.setAttribute('aria-label', 'mốc giảm sâu'); td.append(x); } return td; };
  const khoi = (ten) => { const s = the('section'), i = the('div', 'in'); s.append(i); if (ten) i.append(the('h2', '', ten)); $('trang').append(s); return i; };
  const bang = (dau, cot, hang, rong) => { const c = the('div', 'cuon'), t = the('table', rong ? 'rong' : ''), h = the('tr'), b = the('tbody'), th = the('thead'); [dau, ...cot].forEach((x) => h.append(the('th', '', x))); th.append(h); t.append(th, b); hang.forEach((r) => b.append(r)); if (rong) c.prepend(the('p', 'keo', 'Kéo ngang để xem ' + cot[cot.length - 1] + '.')); c.append(t); return c; };
  $('dau').replaceChildren(the('p', 'nhap', D.nhap), the('h1', '', D.ten), the('p', '', D.mo), the('p', '', '★ là mốc giảm sâu.'), the('p', '', 'Giá cấp 1, TOEIC, Mentor, Giáo viên 1-1 lấy theo admin app, ở đây chỉ để xem. Đổi giá: vào admin app, Bán hàng › Bảng giá, rồi Xuất bản.'), the('p', '', 'Mô tả, ghi chú, mức tặng app, giá IELTS: bấm vào để sửa.'));
  D.cap.forEach((c) => {
    const i = khoi(c.ten); if (c.dx) i.append(the('span', 'dx', 'Giá đề xuất, chờ duyệt'));
    i.append(chuO('tx-' + c.id, c.mo, 'Mô tả ' + c.gon), bang('Thời hạn', Object.values(D.cot), c.t.map((n, j) => { const r = the('tr', sT.includes(n) ? 'sao' : ''); r.append(moc(n + ' tháng', sT.includes(n)), ...Object.keys(D.cot).map((q) => soO(`${c.id}-${q}-${n}`, c[q][j], `${D.cot[q]} ${n} tháng, ${c.gon}`, n))); return r; })));
  });
  { const i = khoi(D.dung.ten), g = the('div', 'ba'); D.dung.o.forEach(([k, t, x]) => { const d = the('div'); d.append(the('h3', '', t), chuO(k, x, 'Cách sử dụng ' + t), ...dkO(k)); g.append(d); }); i.append(g); }
  D.khac.forEach((b, bi) => {
    const i = khoi(b.ten); i.append(chuO('tx-' + b.id, b.mo, b.ten), ...dkO(b.id)); if (b.hang.length) i.append(bang(b.dau, b.cot, b.hang.map((h, j) => { const sao = b.id === 'mb' && sN.includes(parseInt(h[0], 10)), r = the('tr', sao ? 'sao' : ''); r.append(moc(h[0], sao), ...h.slice(1).map((x, y) => soO(`${b.id}-${y}-${b.id === 'mb' ? parseInt(h[0], 10) - 1 /* theo số ngày, thêm bớt mốc không làm giá IELTS nhảy hàng */ : j}`, x, `${b.ten} ${h[0].toLowerCase()}, ${b.cot[y]}`))); return r; }), b.cot.length > 3));
    if (bi === D.khac.length - 1) i.append(the('p', 'ghi', D.cuoi));
  });
  /* Điều khoản: tab thứ hai, mỗi mục một ô sửa thẳng, dưới là góp ý (nếu có) */
  { const cu = [...$('trang').children]; { const i = khoi('Bản đang áp dụng'), p = the('p', '', 'Khung bên dưới là bản nháp ngày 28/12, giá trong đó có thể đã cũ. Trả lời khách thì dùng 7 trang chính sách trên web: '), a = the('a', '', 'mở chính sách đổi gói, hoàn tiền'); a.href = '/chinh-sach-hoan-tien/'; a.target = '_blank'; p.append(a, '.'); i.append(p); } D.dk.forEach((c) => { const i = khoi(c.ten); const h = the('div', c.gop ? 'hai' : ''); h.append(chuO(c.id, c.t, 'Điều khoản, ' + c.ten)); if (c.gop) { const g = the('div', 'gop'), u = the('ul'); g.append(the('b', '', 'Góp ý'), u); c.gop.forEach((x) => u.append(the('li', '', x))); h.append(g); } i.append(h); }); const dk = [...$('trang').children].slice(cu.length); lat = (n) => { cu.forEach((x) => { x.hidden = !!n; }); dk.forEach((x) => { x.hidden = !n; }); [...$('tab').children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === n))); $('chep').setAttribute('aria-label', n ? 'Chép điều khoản' : 'Chép bảng giá'); if (n) Object.values(O).forEach((o) => o.chu && cao(o.el)); }; [...$('tab').children].forEach((b, j) => { b.onclick = () => { lat(j); scrollTo(0, Math.min(scrollY, $('thanh').offsetTop)); }; }); }
  const lich = khoi('Các lần sửa gần đây'), ul = the('ul'); const nua = the('button', 'nua', 'Xem tất cả lần sửa'); nua.type = 'button'; nua.onclick = () => { het = true; doc().catch(() => {}); }; lich.append(ul, nua); lich.parentNode.hidden = true;
  $('thanh').hidden = false;

  const cao = (a) => { a.style.height = 'auto'; a.style.height = a.scrollHeight + 2 + 'px'; };
  const ve = (k) => { const o = O[k], x = v(k); if (o.khoa) o.el.textContent = f(x); else if (document.activeElement !== o.el) { o.el.value = o.chu ? x : f(x); if (o.chu) cao(o.el); } if (o.nho) o.nho.textContent = x ? Math.round(x / o.n / 1000).toLocaleString('vi-VN') + 'k/tháng' : ''; if (!o.chu && !o.khoa) o.el.classList.toggle('doi', x !== o.goc); o.el.classList.toggle('cho', CHO.has(k)); };
  const noi = (t, loi) => { $('tt').textContent = t; $('tt').className = loi ? 'loi' : ''; }, SAN = 'Bấm vào phần chữ hoặc giá IELTS để sửa, máy tự lưu.';
  const gio = (t) => { const d = new Date(t), z = (n) => String(n).padStart(2, '0'); return `${z(d.getHours())}:${z(d.getMinutes())} ngày ${d.getDate()}/${d.getMonth() + 1}`; };

  /* ---------- Lưu: từng ô một, theo thứ tự. Mất mạng thì cất ở máy, tự thử tiếp, mở lại trang cũng gửi tiếp ---------- */
  const LUI = [], SO = {}, KHO = 'ban-gia-cho'; let dang = false, hen = 0, dung = false; /* SO[ô] = lần lưu mới nhất của ô đó mà trang này đang thấy */
  const cat = () => { try { if (CHO.size) localStorage.setItem(KHO, JSON.stringify([...CHO])); else localStorage.removeItem(KHO); } catch (e) {} };
  const gui = async () => {
    if (dang || dung) return; dang = true; clearTimeout(hen); let bao = '';
    while (CHO.size) {
      const [k, c] = CHO.entries().next().value, xong = () => { if (CHO.get(k) === c) CHO.delete(k); cat(); ve(k); }; noi('Đang lưu…');
      try { const r = await goi({ viec: 'luu', muc: k, v: await kin(k, c.x), thay: c.thay }); SO[k] = r.id; const m = CHO.get(k); if (m && m !== c) m.thay = r.id; bao = bao || c.bao; xong(); }
      catch (e) {
        if (e.ma === 409) { /* người khác vừa sửa đúng ô này: số thì giữ số của họ, mô tả thì ghép cả hai để không ai mất chữ */
          const s = await doc().then(() => MOI[k], () => null);
          if (s) {
            if (s.x === c.x) { xong(); continue; }
            if (O[k].chu) { const g = CHO.get(k); g.x = s.x + '\n' + g.x; g.thay = s.id; S[k] = g.x; cat(); ve(k); bao = 'Có người vừa sửa cùng mô tả này. Hai bản đã ghép lại, bạn xem giúp.'; continue; }
            const cua = CHO.get(k).x; CHO.delete(k); cat(); S[k] = s.x; ve(k); bao = `Có người vừa sửa ô này thành ${f(s.x)}. Số ${f(cua)} của bạn chưa lưu, vẫn muốn đổi thì gõ lại.`; continue;
          }
        }
        dang = false;
        if ([400, 403, 429].includes(e.ma)) { dung = true; noi('Máy chủ không nhận chỗ vừa sửa. Bạn chép lại nội dung rồi báo người gửi link.', true); }
        else { noi('Chưa lưu được, máy đang tự thử lại.', true); hen = setTimeout(gui, 5000); }
        return;
      }
    }
    dang = false; noi(bao || 'Đã lưu lúc ' + gio(Date.now()).slice(0, 5) + '. Ai mở link cũng thấy.', !!bao); doc().catch(() => {});
  };
  const dat = (k, x, thay, lui) => {
    if (O[k].khoa) return; const cu = v(k); if (x === cu) return ve(k); if (!lui) LUI.push([k, cu]);
    /* giá lệch quá xa hoặc bị xóa trống thì vẫn lưu, nhưng nói rõ để kịp Hoàn tác */
    const la = !O[k].chu && !lui && cu && (!x || x > cu * 2 || x < cu / 2) ? (x ? `Đã đổi ${f(cu)} thành ${f(x)}, lệch nhiều so với giá cũ.` : `Đã xóa giá ${f(cu)}.`) + ' Nhầm thì bấm Hoàn tác.' : '';
    const c = CHO.get(k); S[k] = x; CHO.delete(k); CHO.set(k, { x, thay: c ? c.thay : thay === undefined ? SO[k] || 0 : thay, bao: la }); cat(); ve(k); $('lui').hidden = !LUI.length; gui();
  };
  $('lui').onclick = () => { const c = LUI.pop(); if (c) dat(c[0], c[1], undefined, true); $('lui').hidden = !LUI.length; };
  /* gõ 199, 199k, 199.000 đều hiểu là 199.000đ; để trống là không bán; chữ khác thì không nhận */
  const docSo = (t) => { t = t.trim().toLowerCase().replace(/\s|đ$/g, ''); if (!t || t === '–' || t === '-') return 0; if (!/^(\d+|\d{1,3}([.,]\d{3})+)k?$/.test(t)) return NaN; const x = Number(t.replace(/\D/g, '')), y = x < 10000 ? x * 1000 : x; return y > 1e9 ? NaN : y; };
  Object.keys(O).forEach((k) => {
    const o = O[k], el = o.el; let thay = 0; if (o.khoa) return;
    el.addEventListener('focus', () => { thay = SO[k] || 0; if (!o.chu) { const x = v(k); el.value = x ? x.toLocaleString('vi-VN') : ''; el.select(); } });
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { el.value = o.chu ? v(k) : v(k) ? v(k).toLocaleString('vi-VN') : ''; el.blur(); } else if (e.key === 'Enter' && !o.chu) el.blur(); });
    el.addEventListener('input', () => { if (o.chu) return cao(el); const x = docSo(el.value); if (isNaN(x)) noi('Bạn chỉ gõ số, ví dụ 199 hoặc 199.000.', true); else noi(x ? `Sẽ lưu là ${f(x)}.` : 'Để trống là không bán mốc này.'); });
    el.addEventListener('blur', () => { if (o.chu) return dat(k, el.value.trim(), thay); const x = docSo(el.value); if (isNaN(x)) { noi(`“${el.value.slice(0, 20)}” không phải giá nên chưa lưu. Bạn gõ số, ví dụ 199 hoặc 199.000.`, true); return ve(k); } if (x === v(k) && !CHO.size) noi(SAN); dat(k, x, thay); });
  });
  addEventListener('beforeunload', (e) => { if (CHO.size) e.preventDefault(); });

  /* ---------- Đọc chỗ đã sửa: lúc mở, khi quay lại trang và mỗi 20 giây ---------- */
  let luot = 0, het = false; const DA = new Map(), MOI = {}; /* MOI[ô] = bản mới nhất trên máy chủ */
  const doc = async () => {
    const lan = ++luot, r = await goi({ viec: 'doc' }), L = [], M = {};
    for (const x of r.ds) { if (!O[x.muc] || O[x.muc].khoa) continue; SO[x.muc] = Math.max(SO[x.muc] || 0, x.id); if (x.luc < D.tu) continue; /* D.tu: bỏ các lần thử trước khi giao trang */ if (!DA.has(x.id)) DA.set(x.id, await mo(x)); const y = DA.get(x.id); if (typeof y !== (O[x.muc].chu ? 'string' : 'number')) continue; if (y !== (x.muc in M ? M[x.muc] : O[x.muc].goc)) L.push({ k: x.muc, cu: x.muc in M ? M[x.muc] : O[x.muc].goc, moi: y, luc: x.luc }); M[x.muc] = y; MOI[x.muc] = { id: x.id, x: y }; }
    if (lan !== luot) return;
    Object.keys(O).forEach((k) => { if (CHO.has(k) || document.activeElement === O[k].el) return; if (k in M) { S[k] = M[k]; SO[k] = Math.max(SO[k] || 0, MOI[k].id); } ve(k); });
    lich.parentNode.hidden = !L.length;
    nua.hidden = het || L.length <= 12; ul.replaceChildren(...L.slice(het ? 0 : -12).reverse().map((x) => { const o = O[x.k], li = the('li', '', o.chu ? `${o.ten}: ${x.moi ? '“' + (x.moi.length > 140 ? x.moi.slice(0, 140) + '…' : x.moi) + '”' : 'xóa mô tả'}` : `${o.ten}: ${f(x.cu)} thành ${f(x.moi)}`); li.append(the('small', '', gio(x.luc))); if (x.cu !== v(x.k)) { const n = the('button', '', o.chu ? 'Lấy lại chữ cũ' : 'Lấy lại ' + f(x.cu)); n.type = 'button'; n.onclick = () => dat(x.k, x.cu); li.prepend(n); } return li; }));
  };
  Object.keys(O).forEach(ve); noi(SAN); lat(0); document.fonts.ready.then(() => Object.values(O).forEach((o) => o.chu && cao(o.el)));
  await doc().catch(() => noi('Chưa đọc được các chỗ đã sửa. Bạn tải lại trang.', true));
  try { for (const [k, c] of JSON.parse(localStorage.getItem(KHO) || '[]')) if (O[k] && !O[k].khoa && typeof c.x === (O[k].chu ? 'string' : 'number')) { CHO.set(k, c); S[k] = c.x; ve(k); } } catch (e) {}
  if (CHO.size) gui();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) doc().catch(() => {}); });
  setInterval(() => { if (!document.hidden && !CHO.size) doc().catch(() => {}); }, 20000);
  addEventListener('resize', () => Object.values(O).forEach((o) => o.chu && cao(o.el)));

  $('chep').onclick = async () => {
    if ($('tab').children[1].getAttribute('aria-pressed') === 'true') { try { await navigator.clipboard.writeText([D.nhap, ...D.dk.map((c) => c.ten.toUpperCase() + '\n' + v(c.id))].join('\n\n')); noi('Đã chép điều khoản. Đây là bản nháp, chỉ gửi nội bộ.'); } catch (e) { noi('Máy này không cho chép tự động.', true); } return; }
    const T = [D.ten.toUpperCase(), D.nhap, '★ là mốc giảm sâu.'], th = (x) => { if (x) T.push(x); };
    D.cap.forEach((c) => { T.push('', c.ten + (c.dx ? ' (giá đề xuất)' : '')); th(v('tx-' + c.id)); c.t.forEach((n) => { const L = Object.keys(D.cot).filter((q) => v(`${c.id}-${q}-${n}`)).map((q) => D.cot[q] + ' ' + f(v(`${c.id}-${q}-${n}`))); if (L.length) T.push(`${n} tháng${sT.includes(n) ? ' ★' : ''}: ${L.join(', ')}`); }); });
    T.push('', D.dung.ten); D.dung.o.forEach(([k, t]) => { th(v(k) && `${t}: ${v(k)}`); th(dkT(k)); });
    D.khac.filter((b) => !b.nb /* khối chỉ để nội bộ xem, không chép ra */).forEach((b) => { T.push('', b.ten); th(v('tx-' + b.id)); th(dkT(b.id)); b.hang.forEach((h, j) => { const L = b.cot.map((c, y) => [c, v(`${b.id}-${y}-${j}`)]).filter((x) => x[1]).map((x) => x[0] + ' ' + f(x[1])); if (L.length) T.push(`${h[0]}${b.id === 'mb' && sN.includes(parseInt(h[0], 10)) ? ' ★' : ''}: ${L.join(', ')}`); }); });
    try { await navigator.clipboard.writeText(T.join('\n')); noi('Đã chép cả bảng. Đây là bản nháp, chỉ gửi nội bộ.'); } catch (e) { noi('Máy này không cho chép tự động.', true); }
  };
})();
