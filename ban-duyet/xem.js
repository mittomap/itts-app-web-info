/* Trang chỉ người có link mở được: nội dung mã hóa trong noi-dung.txt, khóa nằm sau dấu # của link (trình duyệt không gửi phần này lên máy chủ).
   Nội dung dựng ngoài repo vì repo công khai: docs/luong/trang-ban-hang.md mục "Trang bản duyệt". */
(async () => {
  const $ = (id) => document.getElementById(id), bao = $('bao');
  const m = /^#k=([\w-]{22})/.exec(location.hash);
  if (!m) { bao.textContent = 'Link chưa đủ nên chưa mở được. Bạn nhờ người gửi chép lại cả link, gồm phần sau dấu #.'; return; }
  let html, khoa;
  const by = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  try {
    const r = await fetch('/ban-duyet/noi-dung.txt', { cache: 'no-cache' }); if (!r.ok) throw new Error('mang');
    const d = by((await r.text()).trim());
    khoa = await crypto.subtle.importKey('raw', by(m[1].replace(/-/g, '+').replace(/_/g, '/') + '=='), 'AES-GCM', false, ['encrypt', 'decrypt']);
    html = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, khoa, d.slice(12)));
  } catch (e) { bao.textContent = e.name === 'OperationError' ? 'Link không đúng hoặc đã hết hiệu lực. Bạn nhờ người gửi gửi lại link.' : 'Chưa tải được tài liệu. Bạn kiểm tra mạng rồi mở lại link.'; return; }
  $('trang').innerHTML = html;
  const nav = $('muc-luc'), mo = $('muc-luc-mo'); nav.hidden = mo.hidden = false;
  const dong = (x) => { nav.classList.toggle('mo', x); mo.setAttribute('aria-expanded', String(x)); };
  mo.onclick = () => dong(!nav.classList.contains('mo'));
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-toi]'); if (!a) { if (!e.target.closest('#muc-luc,#muc-luc-mo')) dong(false); return; }
    e.preventDefault(); const t = $(a.dataset.toi); dong(false); if (!t) return;
    const g = t.tagName === 'DETAILS' ? t : t.querySelector(':scope > details.gap'); if (g) g.open = true; t.scrollIntoView();
  });
  document.querySelectorAll('#trang a[href^="http"]').forEach((a) => { a.target = '_blank'; a.rel = 'noopener noreferrer'; });
  $('in').onclick = () => window.print();
  let mo0 = []; window.addEventListener('beforeprint', () => { mo0 = [...document.querySelectorAll('details:not([open])')]; mo0.forEach((d) => { d.open = true; }); });
  window.addEventListener('afterprint', () => mo0.forEach((d) => { d.open = false; }));
  const link = [...nav.querySelectorAll('[data-toi]')], sang = () => { let c = link[0]; link.forEach((a) => { const t = $(a.dataset.toi); if (t && t.getBoundingClientRect().top < 140) c = a; }); link.forEach((a) => { if (a === c) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };
  addEventListener('scroll', sang, { passive: true }); sang();

  /* ---------- Duyệt, ghi chú từng mục: lưu ở /api/ban-duyet, mã hóa trước khi gửi ---------- */
  const E = new TextEncoder(), b64 = (u) => { let s = ''; u.forEach((x) => { s += String.fromCharCode(x); }); return btoa(s); };
  const ma = b64(new Uint8Array(await crypto.subtle.digest('SHA-256', E.encode('ban-duyet:ghi:' + m[1]))));
  const goi = async (o) => { const r = await fetch('/api/ban-duyet', { method: 'POST', signal: AbortSignal.timeout(15000), headers: { 'Content-Type': 'application/json', 'X-ITTs': '1' }, body: JSON.stringify(Object.assign({ ma }, o)) }); if (!r.ok) throw Object.assign(new Error('may-chu'), { ma: r.status }); return r.json(); };
  const kin = async (muc, o) => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: E.encode(muc) }, khoa, E.encode(JSON.stringify(o)))), u = new Uint8Array(12 + c.length); u.set(iv); u.set(c, 12); return b64(u); };
  const mo1 = async (x) => { try { const u = by(x.v); return Object.assign(JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12), additionalData: E.encode(x.muc) }, khoa, u.slice(12)))), { luc: x.luc, id: x.id }); } catch (e) { return null; } };
  const kho = { get: (k) => { try { return localStorage.getItem('bd-' + k) || ''; } catch (e) { return ''; } }, set: (k, v) => { try { if (v) localStorage.setItem('bd-' + k, v); else localStorage.removeItem('bd-' + k); } catch (e) { /* trình duyệt chặn lưu */ } } };
  const NHAN = { ok: 'Đồng ý', sua: 'Cần sửa', a: 'A. Không hoàn', b: 'B. Hoàn phần chưa học', khac: 'Ý khác' }, KIEU = { ab: ['a', 'b', 'khac'], ghi: [] };
  const gio = (t) => { const d = new Date(t), z = (n) => String(n).padStart(2, '0'); return `${z(d.getHours())}:${z(d.getMinutes())} ngày ${d.getDate()}/${d.getMonth() + 1}`; };
  const the = (n, c, t) => { const x = document.createElement(n); if (c) x.className = c; if (t) x.textContent = t; return x; };
  const O = {};
  /* Việc của giám đốc = mỗi thẻ trong .viec; thẻ cuối (nút duyệt hết) xong khi mọi phần bên dưới đều đã có ý kiến */
  const xong = (o) => !!o.nay && o.nay.ban === o.ban && !!(o.nut.length ? o.nay.chon && (!['sua', 'khac'].includes(o.nay.chon) || o.nay.ghi) : o.nay.ghi),
    doiHoan = () => { const v = O['hoan-phi-goi-dai']; return !!v && xong(v) && v.nay.chon !== 'a'; }, /* việc 1 không chọn A thì trang hoàn tiền phải viết lại, chưa duyệt bản này */
    PHAN = () => Object.values(O).filter((o) => o.phan && !(o === O['chinh-sach-hoan-tien'] && doiHoan()));
  const dem = () => {
    const P = PHAN(), p = P.filter(xong).length, V = Object.values(O).filter((o) => o.viec), c = V.length + 1, n = V.filter(xong).length + (P.length && p === P.length ? 1 : 0);
    $('dem').textContent = `Đã xong ${n}/${c} việc`; $('dem-dau').textContent = n === c ? 'Đã xong hết, bạn đóng trang được rồi.' : `Đã xong ${n}/${c} việc.`;
    const s = P.filter((o) => xong(o) && o.nay.chon === 'sua').length; const thieu = Object.values(O).some((o) => o.nay && o.nay.ban === o.ban && ['sua', 'khac'].includes(o.nay.chon) && !o.nay.ghi) ? ' Có mục chưa ghi cần sửa gì.' : ''; $('dem-dau').textContent += thieu;
    const con = P.filter((o) => !(o.nay && o.nay.ban === o.ban && o.nay.chon)).length; $('duyet-het').hidden = !con; $('duyet-het').textContent = con === P.length ? `Đồng ý cả ${con} phần` : `Đồng ý ${con} phần còn lại`; if (!dangHet) { $('tt-het').className = 'tt'; $('tt-het').textContent = p ? `Đã duyệt ${p}/${P.length} phần${s ? `, ${s} phần cần sửa` : ''}.` : ''; if (!dangHet && doiHoan()) $('tt-het').textContent += ' Trang hoàn tiền đội viết lại theo việc 1 rồi gửi sau.'; }
  };
  let dangHet = false; const CHUA = 'Chưa lưu. Bạn bấm Lưu nhé.';
  $('duyet-het').onclick = async (e) => {
    if (dangHet) return; dangHet = true; e.target.disabled = true; $('tt-het').className = 'tt'; $('tt-het').textContent = 'Đang lưu…';
    for (const o of PHAN()) if (!(o.nay && o.nay.ban === o.ban && o.nay.chon)) await o.gui('ok'); /* phần đã bấm Cần sửa thì giữ nguyên */
    dangHet = false; e.target.disabled = false; dem(); if (PHAN().some((o) => !(o.nay && o.nay.ban === o.ban && o.nay.chon))) { $('tt-het').className = 'tt loi'; $('tt-het').textContent = 'Có phần chưa lưu được. Bạn kiểm tra mạng rồi bấm lại.'; }
  };
  document.querySelectorAll('.duyet').forEach((h) => {
    const muc = h.dataset.muc, o = O[muc] = { nay: null, cu: [], ban: h.dataset.ban, nut: [], viec: !!h.closest('.viec'), phan: !!h.closest('.cs,#to-khai') }, hang = the('div', 'nut'), chu = the('textarea'), luu = the('button', 'luu', 'Lưu ghi chú'), bo = the('button', 'bo', 'Bỏ chọn'), tt = the('p', 'tt'), ls = the('div', 'ls');
    (KIEU[h.dataset.kieu] || ['ok', 'sua']).forEach((c) => { const b = the('button', c === 'sua' || c === 'khac' ? 'n-sua' : 'n-ok', NHAN[c]); b.type = 'button'; b.dataset.c = c; b.setAttribute('aria-pressed', 'false'); b.onclick = () => { const n = o.nay; if (n && n.chon === c && n.ban === o.ban && chu.value.trim() === n.ghi) return; gui(c); }; hang.append(b); o.nut.push(b); });
    chu.rows = 1; chu.maxLength = 3000; chu.placeholder = muc === 'tai-khoan-cong-ty' ? 'Ví dụ: Vietcombank, 0123456789' : 'Ghi chú, chỗ cần sửa'; if (!o.nut.length) luu.textContent = 'Lưu'; chu.setAttribute('aria-label', 'Ghi chú: ' + h.dataset.ten); luu.type = 'button'; luu.hidden = true; tt.setAttribute('role', 'status');
    bo.type = 'button'; bo.onclick = () => gui(''); hang.append(bo);
    if (o.nut.length) h.append(hang); h.append(chu, luu, tt, ls);
    const dai = () => { chu.style.height = 'auto'; chu.style.height = chu.scrollHeight + 2 + 'px'; };
    o.ve = () => {
      const n = o.nay, cu = n && n.ban !== o.ban && n.chon;
      o.nut.forEach((b) => b.setAttribute('aria-pressed', String(!!n && !cu && n.chon === b.dataset.c)));
      bo.hidden = !n || !n.chon || !!cu;
      const nhap = kho.get('nhap-' + muc); if (document.activeElement !== chu) chu.value = nhap || (n ? n.ghi : ''); luu.hidden = chu.value.trim() === (n ? n.ghi : ''); if (chu.offsetWidth) dai();
      tt.className = 'tt'; tt.textContent = !n ? '' : cu ? `Đã bấm ${NHAN[n.chon]} cho bản trước, nay nội dung có đổi. Bạn xem rồi bấm lại.` : n.ban !== o.ban && n.ghi ? `Ghi chú này viết cho bản trước, lúc ${gio(n.luc)}` : `${n.chon || n.ghi ? 'Đã lưu' : 'Đã bỏ chọn'} lúc ${gio(n.luc)}`;
      if (nhap && !luu.hidden) tt.textContent = CHUA;
      ls.replaceChildren(); if (o.cu.length) { const d = the('details'), s = the('summary', '', `Các lần trước (${o.cu.length})`); d.append(s); o.cu.slice().reverse().forEach((x) => d.append(the('p', '', `${gio(x.luc)}: ${[NHAN[x.chon], x.ghi].filter(Boolean).join('. ') || 'bỏ chọn'}`))); ls.append(d); }
      const cs = h.closest('.cs'), nh = cs && cs.querySelector('.tr'); if (nh) { nh.textContent = !n || !n.chon ? (n && n.ghi ? 'Có ghi chú' : '') : cu ? 'Xem lại' : NHAN[n.chon]; nh.className = 'tr ' + (n && !cu && n.chon === 'ok' ? 'xong' : 'can'); }
      dem();
    };
    chu.oninput = () => { dai(); const doi = chu.value.trim() !== (o.nay ? o.nay.ghi : ''); luu.hidden = !doi; kho.set('nhap-' + muc, doi ? chu.value : ''); if (doi) { tt.className = 'tt'; tt.textContent = CHUA; } else o.ve(); };
    if (!o.nut.length) chu.onchange = () => { if (!luu.hidden) gui(''); }; /* ô chỉ có chữ: rời ô là lưu */
    luu.onclick = () => (o.nay && o.nay.chon ? gui(o.nay.chon, o.nay.ban) : gui(''));
    const gui = o.gui = async (chon, ban) => {
      if (o.ban2) return; o.ban2 = true; h.classList.add('dang'); tt.className = 'tt'; tt.textContent = 'Đang lưu…';
      const g = { chon, ghi: chu.value.trim(), ban: ban || o.ban };
      try { const r = await goi({ viec: 'luu', muc, v: await kin(muc, g), thay: o.nay ? o.nay.id : 0 }); if (o.nay) o.cu.push(o.nay); o.nay = Object.assign(g, { luc: r.luc, id: r.id }); kho.set('nhap-' + muc, ''); o.ve(); if ((chon === 'sua' || chon === 'khac') && !g.ghi) { tt.textContent = 'Đã lưu. Bạn ghi thêm cần sửa gì ở ô trên.'; chu.focus(); } }
      catch (e) { luu.hidden = chu.value.trim() === (o.nay ? o.nay.ghi : ''); if (!luu.hidden) kho.set('nhap-' + muc, chu.value); tt.className = 'tt loi'; tt.textContent = e.ma === 409 ? 'Chưa lưu: mục này vừa có ý kiến lưu từ máy khác.' : e.ma ? 'Chưa lưu được. Bạn báo người gửi link giúp.' : 'Chưa lưu được. Bạn kiểm tra mạng rồi bấm lại.';
        if (e.ma === 409) { o.ban2 = false; await doc().catch(() => {}); const n = o.nay; if (n) { tt.className = 'tt loi'; tt.textContent = `Chưa lưu. Mục này vừa có ý kiến lưu từ máy khác lúc ${gio(n.luc)}: ${[NHAN[n.chon], n.ghi].filter(Boolean).join('. ') || 'bỏ chọn'}. Bạn xem rồi bấm lại.`; } } }
      o.ban2 = false; h.classList.remove('dang');
    };
  });
  document.addEventListener('toggle', (e) => { if (e.target.open) e.target.querySelectorAll('.duyet textarea').forEach((c) => { c.style.height = c.scrollHeight + 2 + 'px'; }); }, true);
  let luotDoc = 0;
  const doc = async () => {
    const lan = ++luotDoc, r = await goi({ viec: 'doc' }), G = {};
    for (const x of r.ds) { const y = await mo1(x); if (y) (G[x.muc] = G[x.muc] || []).push(y); }
    if (lan !== luotDoc) return;
    Object.keys(O).forEach((k) => { const o = O[k], L = G[k] || []; if (o.ban2 || (o.nay && (!L.length || L[L.length - 1].id < o.nay.id))) return; if (o.nay && L.length && L[L.length - 1].id === o.nay.id && L.length === o.cu.length + 1) return; o.nay = L.pop() || null; o.cu = L; o.ve(); });
  };
  const loi = () => { $('dem-dau').textContent = 'Chưa đọc được các ý kiến đã lưu. Bạn tải lại trang.'; };
  Object.values(O).forEach((o) => o.ve()); await doc().catch(loi);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) doc().catch(() => {}); });
})();
