/* Ô chọn (thẻ <select>) xổ ra danh sách theo kiểu app, thay danh sách xám của trình duyệt (30/12/2026, docs/10 mục 68).
   Vẫn là thẻ <select> bình thường: màn nào cũng tự có, không phải khai báo gì; chọn xong phát 'input', 'change' như trình duyệt.
   Chỉ khi dùng chuột, bàn phím. Chạm tay (điện thoại, máy tính bảng) giữ bảng chọn của máy vì dễ bấm hơn.
   Muốn một ô giữ kiểu trình duyệt: thêm data-goc. Web giới thiệu chép nguyên file này (sync-from-app.js): không dùng hàm riêng của app. */
(function () {
  let S = null, box = null, L = [], i = -1, cham = false, go = '', goT = 0;
  const duoc = (s) => s && s.tagName === 'SELECT' && !s.multiple && !(s.size > 1) && !s.disabled && !s.hasAttribute('data-goc');
  /* Trang đang phóng, thu bao nhiêu (app: applyUiZoom, web: ITTS_ZOOM): đo ngay trên danh sách, tọa độ đo được là px màn hình còn left, top là px trước khi phóng */
  const zf = () => { box.style.width = '1000px'; const z = box.getBoundingClientRect().width / 1000; box.style.width = ''; return z || 1; };
  /* Trình đọc màn hình: đọc dòng đang trỏ */
  let doc = null; const noi = (t) => { if (!doc) { doc = document.createElement('div'); doc.className = 'oc-doc'; doc.setAttribute('aria-live', 'polite'); document.body.appendChild(doc); } doc.textContent = t; };
  const chu = (o) => (o.label || o.textContent || '').trim();

  const dong = () => {
    if (!S) return;
    S.removeAttribute('aria-expanded'); S.removeAttribute('aria-controls'); S.removeAttribute('aria-activedescendant'); S.classList.remove('oc-dang');
    box.remove(); S = box = null; L = []; i = -1; noi('');
  };
  const toi = (n, cuon) => {
    if (n < 0 || !L[n]) return;
    if (L[i]) L[i].el.classList.remove('tro');
    i = n; L[i].el.classList.add('tro'); S.setAttribute('aria-activedescendant', L[i].el.id); noi(L[i].ten);
    if (cuon) { const e = L[i].el, d = e.offsetTop - box.clientTop; if (d < box.scrollTop + 6) box.scrollTop = d - 6; else if (d + e.offsetHeight > box.scrollTop + box.clientHeight - 6) box.scrollTop = d + e.offsetHeight - box.clientHeight + 6; }
  };
  const chon = () => {
    const s = S, x = L[i]; dong();
    if (!x || !s.isConnected) return;
    /* Danh sách mục có thể vừa được vẽ lại lúc đang mở: tìm theo giá trị, không còn mục đó thì thôi, không chọn nhầm dòng khác */
    const o = x.o.isConnected && s.contains(x.o) ? x.o : [...s.options].find((y) => y.value === x.v && chu(y) === x.ten);
    if (!o || o.disabled || o.index === s.selectedIndex) return;
    s.selectedIndex = o.index;
    s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true }));
  };
  /* Đặt danh sách ngay dưới ô (thiếu chỗ thì lên trên), rộng ít nhất bằng ô, không ra khỏi màn hình */
  const dat = () => {
    const z = zf(), r = S.getBoundingClientRect(), W = document.documentElement.clientWidth, H = innerHeight, G = 8, st = box.style;
    st.minWidth = r.width / z + 'px'; st.maxWidth = (W - 2 * G) / z + 'px'; st.maxHeight = '';
    const duoi = H - r.bottom - 6 - G, tren = r.top - 6 - G, cao = Math.min(box.getBoundingClientRect().height, 340 * z), len = duoi < cao && tren > duoi;
    st.maxHeight = Math.max(120, Math.min(340 * z, len ? tren : duoi)) / z + 'px';
    const b = box.getBoundingClientRect();
    st.left = Math.max(G, Math.min(r.left, W - G - b.width)) / z + 'px';
    st.top = (len ? r.top - 6 - b.height : r.bottom + 6) / z + 'px';
  };
  const mo = (s) => {
    dong(); S = s; box = document.createElement('div'); box.className = 'oc-ds'; box.id = 'oc-ds'; box.setAttribute('role', 'listbox');
    const ten = s.getAttribute('aria-label') || (s.labels && s.labels[0] ? s.labels[0].textContent.trim() : ''); if (ten) box.setAttribute('aria-label', ten);
    let nhom = null;
    [...s.options].forEach((o) => {
      if (o.hidden) return;
      const g = o.parentNode.tagName === 'OPTGROUP' ? o.parentNode : null;
      if (g && g !== nhom) { const h = document.createElement('div'); h.className = 'oc-nhom'; h.textContent = g.label; box.appendChild(h); }
      nhom = g;
      const e = document.createElement('div'), tat = o.disabled || (g && g.disabled);
      e.className = 'oc-o' + (o.value ? '' : ' cho') /* mục giữ chỗ "Chọn…" */; e.id = 'oc-o' + o.index; e.setAttribute('role', 'option'); e.setAttribute('aria-selected', String(o.selected)); e.textContent = chu(o) || '\u00A0';
      if (tat) e.setAttribute('aria-disabled', 'true'); else { const n = L.push({ o, el: e, v: o.value, ten: chu(o) }) - 1; e.addEventListener('mousemove', () => { if (i !== n) toi(n); }); e.addEventListener('click', () => { toi(n); chon(); }); }
      box.appendChild(e);
    });
    if (!L.length) { S = box = null; return; }
    document.body.appendChild(box); s.classList.add('oc-dang'); s.setAttribute('aria-expanded', 'true'); s.setAttribute('aria-controls', 'oc-ds');
    dat(); toi(Math.max(0, L.findIndex((x) => x.o.selected)), true);
  };

  /* Chạm tay cũng sinh mousedown: nhớ loại con trỏ vừa dùng */
  addEventListener('pointerdown', (e) => { cham = e.pointerType !== 'mouse'; }, true);
  addEventListener('mousedown', (e) => {
    if (box && box.contains(e.target)) { e.preventDefault(); return; } /* giữ con trỏ ở ô, kéo thanh cuộn vẫn được */
    const s = e.target.closest && e.target.closest('select'), cu = S; dong();
    if (cham || e.button || !duoc(s)) return;
    e.preventDefault(); s.focus({ preventScroll: true }); if (s !== cu) mo(s);
  }, true);
  addEventListener('keydown', (e) => {
    if (S && !S.isConnected) dong();
    const nuot = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (!S) {
      const s = document.activeElement;
      if (!duoc(s) || e.ctrlKey || e.metaKey || cham) return;
      if (/^( |F4|ArrowDown|ArrowUp)$/.test(e.key)) { nuot(); mo(s); }
      return;
    }
    const k = e.key, n = L.length;
    if (k === 'Escape') { nuot(); dong(); }
    else if (k === 'Tab') chon();
    else if (k === 'Enter' || (k === ' ' && !go)) { nuot(); chon(); }
    else if (k === 'ArrowDown') { nuot(); toi(Math.min(n - 1, i + 1), true); }
    else if (k === 'ArrowUp') { nuot(); toi(Math.max(0, i - 1), true); }
    else if (k === 'Home' || k === 'PageUp') { nuot(); toi(0, true); }
    else if (k === 'End' || k === 'PageDown') { nuot(); toi(n - 1, true); }
    else if (k.length === 1 && !e.ctrlKey && !e.metaKey) {
      nuot(); clearTimeout(goT); goT = setTimeout(() => { go = ''; }, 700); go += k.toLowerCase();
      const m = L.findIndex((x) => chu(x.o).replace(/\u00A0/g, ' ').toLowerCase().startsWith(go)); if (m >= 0) toi(m, true);
    }
  }, true);
  addEventListener('scroll', (e) => { if (S && e.target !== box && (e.target === document || e.target.contains(S))) dong(); }, true);
  addEventListener('resize', dong); addEventListener('blur', dong); addEventListener('popstate', dong);
  document.addEventListener('focusout', (e) => { if (S && e.target === S) setTimeout(() => { if (S && document.activeElement !== S) dong(); }); });
})();
