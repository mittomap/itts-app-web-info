/* Máy đo chỗ xuống dòng (docs/10 mục 62), chạy TRONG TRANG, dùng chung cho app (ngat-dong-test.js) và web (kiem-tra-ngat-dong.js ở repo web, chép bằng sync-from-app.js).
   Trả về [{ loai, ten, chu, rong }]:
   · "rớt lẻ"      dòng cuối chỉ còn một chữ ngắn
   · "gãy cụm"     số rời đơn vị, chữ rời trình độ, hai đầu mũi tên, dấu nối đứng đầu dòng (30 / phút, VSTEP / B1, A2 / → B1), từ ghép ở câu ngắn (học / viên)
   · "xuống sớm"   bỏ giới hạn bề rộng của chính khung chữ thì vừa một dòng trong chỗ đang có
   · "còn chỗ"     chữ đầu dòng dưới vẫn vừa ở cuối dòng trên (chia đều dòng quá tay)
   · "thêm dòng"   dính cụm làm khối cao thêm một dòng so với để chữ tự chảy
   · "gãy chữ"     một chữ ngắn bị cắt đôi sang hai dòng vì khung quá hẹp (Đọ / c)
   · "bóp nhãn"    nhãn (.tag) bị hàng chật ép hẹp hơn chữ bên trong
   · "tràn"        chữ dài hơn khung nên thò ra ngoài
   · "lòi thẻ"     ô con có nền, viền riêng (thẻ, nút, nhãn, ảnh) thò ra khỏi mép thẻ cha (anh 28/12/2026: ô Luyện đề lòi khỏi thẻ lộ trình ở Trang chủ khách);
                   khung cố ý trượt ngang, khung cắt mép, thứ đặt tự do (absolute, fixed) thì không tính */
module.exports = function () {
  const INL = /^(B|STRONG|I|EM|SPAN|A|SMALL|U|MARK|S|SUB|SUP|LABEL|TIME|ABBR|FONT|SVG)$/i, O = [];
  const BO = 'script,style,noscript,svg,textarea,select,pre,code,.vh,[contenteditable],[aria-hidden=true],.passage,.transcript,.sn-read,[lang=en]';
  const NUM = /^[(~≈+−-]?\d[\d.,:]*([–-]\d[\d.,]*)?$/, DV = /^(phút|giờ|ngày|tuần|tháng|năm|buổi|bài|câu|phần|lượt|điểm|đề|chặng|lần|người|đ|đồng|k|triệu|giây)([/).,;:!?]|$)/, LV = /^(A1|A2|B1|B2|C1|C2)([).,;:!?]|$)/, TRUOC = /^\(?(đạt|lên|từ|đến|bậc|mức|VSTEP|APTIS|TOEIC|IELTS)$/i, TEN = /^(bài|buổi|phần|chặng|bước|mục|đề|câu|tuần|ngày|tháng|part|task|unit)$/i, DAU = /^[→·+=×–\/]$/;
  const khoi = new Set(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t;
  while ((t = w.nextNode())) { let e = t.parentElement; if (!t.nodeValue.trim() || !e || e.closest(BO)) continue; while (e.parentElement && /^inline$/.test(getComputedStyle(e).display)) e = e.parentElement; khoi.add(e); }
  const tenCua = (e) => { let s = '', k = e; for (let i = 0; i < 3 && k && k !== document.body; i++, k = k.parentElement) { const c = String(k.className.baseVal || k.className || '').trim().split(/\s+/).slice(0, 2).join('.'); s = k.tagName.toLowerCase() + (c ? '.' + c : '') + (s ? ' > ' + s : ''); } return s; };
  const R = document.createRange();
  /* Các chữ trực tiếp của khung (bỏ phần nằm trong khung con không phải inline), kèm chỗ đứng */
  const docChu = (e) => { const L = []; const di = (n) => { for (const c of n.childNodes) { if (c.nodeType === 1) { if (c.tagName === 'BR') { L.push(null); continue; } if (c.closest(BO)) continue; const d = getComputedStyle(c).display; if (d === 'inline') di(c); else L.push(null); } else if (c.nodeType === 3) { const rx = /[^\s\u00a0]+/g; let m; while ((m = rx.exec(c.nodeValue))) { R.setStart(c, m.index); R.setEnd(c, m.index + m[0].length); const r = R.getClientRects(), a = r[0], z = r[r.length - 1]; if (!a || a.width < 1) continue;
    const p = L[L.length - 1]; if (p && p.node !== c && p.het && m.index === 0) { p.s += m[0]; p.r = z.right; p.y2 = z.bottom; p.ghep = 1; p.het = m[0].length === c.nodeValue.length; p.node = c; p.nb = c.nodeValue[m[0].length] === '\u00a0'; continue; } /* chữ dính liền qua hai thẻ */
    L.push({ s: m[0], y: a.top, y2: z.bottom, h: a.height, l: a.left, r: z.right, node: c, het: m.index + m[0].length === c.nodeValue.length, nb: c.nodeValue[m.index + m[0].length] === '\u00a0' || (m.index + m[0].length < c.nodeValue.trimEnd().length && /nowrap/.test(getComputedStyle(n).whiteSpace)) }); } } } }; di(e); return L; };
  const moi = (a, b) => b.y - a.y > Math.min(a.h, b.h) * 0.6 && b.l < a.r; /* b nằm dòng dưới a */
  const dong = (L) => { let n = 1; for (let i = 1; i < L.length; i++) if (L[i] && L[i - 1] && moi(L[i - 1], L[i])) n++; return n; };
  const caoChu = (e) => { R.selectNodeContents(e); return R.getBoundingClientRect().height; };
  const chuCua = (e) => { const N = [], v = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let x; while ((x = v.nextNode())) N.push([x, x.nodeValue]); return N; };
  /* Nối hai chữ đang bị tách mà khối cao thêm một dòng thì tách là đúng */
  const tonDong = (e, p, q) => {
    let n = p.node, a = n.nodeValue, i = -1;
    if (p.node === q.node) i = a.indexOf(p.s + ' ' + q.s) < 0 ? -1 : a.indexOf(p.s + ' ' + q.s) + p.s.length;
    else if (/\s$/.test(a)) i = a.length - 1; /* dấu cách nằm cuối thẻ trước, hay đầu thẻ sau (178</a> ·) */
    else { n = q.node; a = n.nodeValue; if (/^\s/.test(a)) i = 0; }
    if (i < 0) return false; const h = caoChu(e); n.nodeValue = a.slice(0, i) + '\u00a0' + a.slice(i + 1); const h2 = caoChu(e); n.nodeValue = a; return h2 > h + 8; };
  for (const e of khoi) {
    const b = e.getBoundingClientRect(), cs = getComputedStyle(e); if (b.width < 24 || b.height < 8 || cs.visibility === 'hidden' || +cs.opacity === 0 || /flex|grid/.test(cs.display) && e.children.length > 6) continue;
    if (e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const all = docChu(e), doan = [[]]; all.forEach((x) => { if (x) doan[doan.length - 1].push(x); else doan.push([]); });
    if (all.length > 2 && b.height > 30 && cs.display !== 'table-cell' /* cột bảng tự chia bề rộng theo chữ, bỏ dính là cả cột đổi theo nên đo không đúng */) { const N = chuCua(e).filter((x) => x[1].includes('\u00a0')); if (N.length) { const h = caoChu(e); N.forEach(([x, v]) => { x.nodeValue = v.replace(/\u00a0/g, ' '); }); const h2 = caoChu(e); N.forEach(([x, v]) => { x.nodeValue = v; }); if (h2 < h - 8) O.push({ loai: 'thêm dòng', ten: tenCua(e), chu: e.textContent.trim().slice(0, 110), rong: Math.round(b.width), cho: Math.round(h) + ' → ' + Math.round(h2) + 'px' }); } }
    for (const L of doan) {
      if (L.length < 2) continue; const chu = L.map((x) => x.s).join(' ').slice(0, 110), them = (loai, o) => O.push(Object.assign({ loai, ten: tenCua(e), chu, rong: Math.round(b.width) }, o)); const n = dong(L);
      if (n < 2) continue; const z = L[L.length - 1], y = L[L.length - 2];
      if (L.length > 2 && moi(y, z) && z.s.length <= 7 && !/[-–—]$/.test(y.s) && !(L.length === 3 && window.NGAT_GHEP && window.NGAT_GHEP(L[0].s, y.s)) /* Câu mẫu / Writing: tách vậy là đúng nghĩa */ && !(L.length === 3 && (y.r - y.l) + (z.r - z.l) + 4 > (b.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight))) /* ba chữ, kéo chữ giữa xuống cùng thì tràn (My Grandfather's / Farm trên thẻ hẹp): không còn cách ngắt nào khác */) them('rớt lẻ', { cho: y.s + ' / ' + z.s });
      for (let i = 1; i < L.length; i++) { const p = L[i - 1], q = L[i]; if (!moi(p, q)) continue; if ((NUM.test(p.s) && DV.test(q.s) && !(i > 1 && TEN.test(L[i - 2].s))) || (TRUOC.test(p.s) && LV.test(q.s)) || DAU.test(q.s) || p.s === '→' || (e.textContent.trim().length <= 120 && window.NGAT_GHEP && window.NGAT_GHEP(p.s, q.s))) if (!tonDong(e, p, q)) them('gãy cụm', { cho: p.s + ' / ' + q.s }); }
      if (!/center/.test(cs.textAlign) && !/flex|grid/.test(cs.display) && ![...e.children].some((c) => getComputedStyle(c).float !== 'none')) { const phai = b.right - (parseFloat(cs.paddingRight) + parseFloat(cs.borderRightWidth)) * (b.width / (e.offsetWidth || b.width));
        for (let i = 1; i < L.length; i++) { if (!moi(L[i - 1], L[i])) continue; let k = i; while (k < L.length - 1 && L[k].nb && !moi(L[k], L[k + 1])) k++; const can = L[k].r - L[i].l + L[i].h * 0.35; if (!L[i - 1].nb && L[k].y2 - L[k].y < L[k].h * 1.6 && phai - L[i - 1].r > can + 6) { them('còn chỗ', { cho: L[i - 1].s + ' / ' + L[i].s + ' dư ' + Math.round(phai - L[i - 1].r - can) + 'px' }); break; } } }
      if (doan.length === 1 && n <= 3 && !/flex|grid/.test(cs.display)) {
        /* bỏ giới hạn của chính khung: có vừa một dòng trong khung cha không */
        const cu = e.getAttribute('style'); e.style.setProperty('max-width', 'none', 'important'); e.style.setProperty('text-wrap', 'wrap', 'important'); const h1 = e.parentElement.getBoundingClientRect(), M = docChu(e).filter(Boolean), m = dong(M), b2 = e.getBoundingClientRect(), h0 = document.documentElement.scrollWidth;
        if (m < n && m === 1 && h0 <= innerWidth + 1 && b2.right <= h1.right + 1) them('xuống sớm', { cho: Math.round(b.width) + ' → ' + Math.round(b2.width) + 'px' });
        if (cu == null) e.removeAttribute('style'); else e.setAttribute('style', cu);
      }
    }
    for (const x of all) if (x && !x.ghep && x.y2 - x.y > x.h * 1.6 && x.s.length <= 14 && !/[-–\/@._]/.test(x.s)) { O.push({ loai: 'gãy chữ', ten: tenCua(e), chu: x.s, rong: Math.round(b.width), cho: Math.round(b.width) + 'px' }); break; }
    if (e.matches('.tag')) { const x = all.filter(Boolean).pop(); if (x && x.r > b.right - parseFloat(cs.paddingRight) * 0.4) O.push({ loai: 'bóp nhãn', ten: tenCua(e), chu: x.s, rong: Math.round(b.width), cho: Math.round(b.width) + 'px' }); }
    for (const x of all) if (x && (x.r > b.right + 3 || x.l < b.left - 3) && cs.whiteSpace !== 'nowrap' && cs.display !== 'inline' && b.width > 30) { O.push({ loai: 'tràn', ten: tenCua(e), chu: x.s, rong: Math.round(b.width), cho: Math.round(x.r - b.right) + 'px' }); break; }
  }
  const mau = (c) => c && c !== 'transparent' && !/,\s*0\)$/.test(c), coVo = (cs) => mau(cs.backgroundColor) || cs.backgroundImage !== 'none' || cs.boxShadow !== 'none' || (parseFloat(cs.borderLeftWidth) > 0 && parseFloat(cs.borderRightWidth) > 0 && mau(cs.borderRightColor)), daLoi = new Set();
  for (const e of document.body.querySelectorAll('*')) {
    if (e.closest('svg,[aria-hidden=true],.vh') && !e.matches('svg')) continue; const b = e.getBoundingClientRect(); if (b.width < 12 || b.height < 10) continue;
    const cs = getComputedStyle(e); if (/absolute|fixed/.test(cs.position) || cs.transform !== 'none' || !(coVo(cs) || /^(IMG|VIDEO|CANVAS|INPUT|BUTTON|SELECT|TABLE)$/.test(e.tagName))) continue;
    if (e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    let k = e.parentElement, tha = 0; while (k && k !== document.body) { const c = getComputedStyle(k); if (c.overflowX !== 'visible' || /absolute|fixed/.test(c.position) || c.transform !== 'none' || daLoi.has(k)) { tha = 1; break; } if (coVo(c) && c.display !== 'inline') break; k = k.parentElement; }
    if (tha || !k || k === document.body) continue; const m = k.getBoundingClientRect(), du = Math.max(b.right - m.right, m.left - b.left); if (du <= 2) continue;
    daLoi.add(e); O.push({ loai: 'lòi thẻ', ten: tenCua(e), chu: (e.innerText || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 60) + ' [thẻ cha: ' + tenCua(k) + ']', rong: Math.round(b.width), cho: Math.round(du) + 'px' });
  }
  if (document.documentElement.scrollWidth > innerWidth + 2 && getComputedStyle(document.body).overflowX === 'visible') O.push({ loai: 'tràn', ten: 'trang', chu: 'cả trang trượt ngang', rong: innerWidth, cho: document.documentElement.scrollWidth - innerWidth + 'px' });
  return O;
};
