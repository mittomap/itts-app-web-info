/* Đo bố cục có tổ chức hay không, chạy TRONG trang (docs/10 mục 66; anh 30/12/2026, ảnh trang Học phí: "thiếu cân đối và thiếu tổ chức chặt").
   Dùng chung cho app (can-doi-test.js) và web (kiem-tra-can-doi.js, chép qua sync-from-app.js). Đo từ 760px: điện thoại chỉ có một cột.
   Trả về các chỗ sai, năm loại:
     lệch trục      khối nằm giữa, hẹp hơn hẳn khối trên hoặc dưới nó, trong khi tiêu đề và các khối khác bám lề trái
     nhãn xa nút    nhãn bên trái, bộ nút chọn tận mép phải: các bộ nút xếp chồng không thẳng mép trái, hoặc nhãn cách nút quá nửa hàng
     thẻ rỗng ruột  trong một thẻ có mảng trống lớn giữa nội dung trên và nội dung dưới
     trộn canh lề   cùng một thẻ: có dòng canh giữa, lại có danh sách canh trái
     nút trống      nút có nền mà không có chữ, không có hình (nút Đăng ký học của landing trên máy tính bảng, 30/12/2026) */
module.exports = () => {
  if (innerWidth < 760) return [];
  const O = [], CS = new Map(), cs = (e) => CS.get(e) || (CS.set(e, getComputedStyle(e)), CS.get(e));
  const NGOAI = 'nav,header,footer,.topbar,.side,.tabbar,.dlg-back,.toast,.bd-chip,.bubble,script,style,noscript,template,svg *';
  const Z = document.body.currentCSSZoom || 1; /* app phóng cả trang (docs/10 mục 63): quy mọi số về px trang */
  const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left / Z, t: (r.top + scrollY) / Z, r: r.right / Z, b: (r.bottom + scrollY) / Z, w: r.width / Z, h: r.height / Z }; };
  const hien = (e) => { if (e.closest(NGOAI)) return false; if (e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false; const r = R(e); return r.w > 2 && r.h > 2; };
  const troi = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) if (/fixed|absolute/.test(cs(p).position)) return true; return false; };
  const ten = (e) => e.tagName.toLowerCase() + '.' + String(e.className.baseVal === undefined ? e.className : '').trim().split(/\s+/).slice(0, 3).join('.');
  const chu = (e) => (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 46);
  const nen = (e) => { const c = cs(e).backgroundColor; return /rgba\(.*, 0\)|transparent/.test(c) ? null : c; };
  const nenSau = (e) => { for (let p = e.parentElement; p; p = p.parentElement) { const c = nen(p); if (c) return c; } return 'rgb(255, 255, 255)'; };
  const NUT = 'button,a.btn,.btn,select,input,textarea';
  /* Thẻ: có nền khác nền sau, có viền hoặc đổ bóng, đủ lớn */
  const la = (e) => { if (e.matches(NUT) || !/block|flex|grid|list-item/.test(cs(e).display)) return false; const r = R(e); if (r.w < 220 || r.h < 90) return false; const c = cs(e), n = nen(e);
    return parseFloat(c.borderTopLeftRadius) >= 6 && ((n && n !== nenSau(e)) || c.boxShadow !== 'none' || (parseFloat(c.borderTopWidth) > 0 && parseFloat(c.borderLeftWidth) > 0 && c.borderTopStyle !== 'none')); };
  const the = [...document.querySelectorAll('main *, #view *, body > section *, body *')].filter((e, i, a) => a.indexOf(e) === i && la(e) && hien(e) && !troi(e));
  const S = new Set(the), ngoai = the.filter((e) => { for (let p = e.parentElement; p; p = p.parentElement) if (S.has(p)) return false; return true; });
  /* Mọi mẩu nội dung nhìn thấy trong một khối */
  const mau = (k) => { const L = [], w = document.createTreeWalker(k, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { const p = t.parentElement; if (!t.nodeValue.trim() || !hien(p)) continue; const g = document.createRange(); g.selectNodeContents(t); const r = g.getBoundingClientRect(); if (r.width > 1) L.push({ e: p, l: r.left / Z, t: (r.top + scrollY) / Z, r: r.right / Z, b: (r.bottom + scrollY) / Z }); }
    k.querySelectorAll('img,svg,video,canvas,iframe,button,input,select,textarea,hr,.btn').forEach((e) => { if (e.parentElement.closest('svg') || !hien(e)) return; L.push({ e, ...R(e) }); });
    k.querySelectorAll('div,span,i').forEach((e) => { if (e.children.length || e.textContent.trim() || !hien(e)) return; const c = cs(e); if (nen(e) || c.backgroundImage !== 'none' || parseFloat(c.borderTopWidth) > 0) L.push({ e, ...R(e), ve: 1 }); }); /* hình vẽ bằng khối màu, ảnh nền */ return L; };

  /* 1. Lệch trục: gom thẻ ngoài cùng thành hàng, so từng hàng với hàng kề trong cùng phần trang */
  const hang = []; ngoai.map((e) => ({ e, ...R(e) })).sort((a, b) => a.t - b.t || a.l - b.l).forEach((x) => { const h = hang[hang.length - 1]; if (h && x.t < h.b - 8) { h.l = Math.min(h.l, x.l); h.r = Math.max(h.r, x.r); h.b = Math.max(h.b, x.b); h.L.push(x); } else hang.push({ l: x.l, t: x.t, r: x.r, b: x.b, L: [x] }); });
  const dau = [...document.querySelectorAll('h1,h2,h3')].filter((e) => hien(e) && !troi(e) && !ngoai.some((k) => k.contains(e))).map((e) => { const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(); return { e, l: r.left / Z, r: r.right / Z, t: (r.top + scrollY) / Z, b: (r.bottom + scrollY) / Z }; });
  /* bên trái khối có chữ đứng cạnh (chữ một bên, ảnh một bên) thì đó là hàng hai cột, không phải khối lệch */
  const chuTrang = mau(document.body).filter((x) => !troi(x.e)), coBan = (h) => { const G = chuTrang.filter((x) => (x.r < h.l && h.l - x.l > 60 || x.l > h.r) && Math.min(x.b, h.b) - Math.max(x.t, h.t) > 8); return G.length && Math.min(h.b, Math.max(...G.map((x) => x.b))) - Math.max(h.t, Math.min(...G.map((x) => x.t))) > Math.min(120, (h.b - h.t) * 0.25); };
  const phan = (h) => h.L[0].e.closest('section'), cungPhan = (a, b) => phan(a) === phan(b) || phan(a) && phan(a).contains(b.L[0].e) || phan(b) && phan(b).contains(a.L[0].e);
  hang.forEach((h, i) => { if (coBan(h)) return; const w = h.r - h.l; const ke = [hang[i - 1], hang[i + 1]].filter((k) => k && cungPhan(k, h) && Math.max(k.t - h.b, h.t - k.b) < 140 && k.r - k.l > w * 1.25 && h.l - k.l > 48 && k.r - h.r > 48);
    const d = dau.filter((x) => x.b <= h.t + 4 && h.t - x.b < 220).pop(); if (!ke.length) { if (d && h.l - d.l > 80 && d.r < (h.l + h.r) / 2) O.push({ loai: 'lệch trục', ten: ten(h.L[0].e), chu: chu(h.L[0].e), cho: `tiêu đề "${chu(d.e)}" bắt đầu ở ${Math.round(d.l)}, khối dưới nó ở ${Math.round(h.l)}` }); return; }
    if (d && Math.abs((d.l + d.r) / 2 - (h.l + h.r) / 2) < 24) return; /* cả phần canh giữa, kể cả tiêu đề: đúng luật */
    O.push({ loai: 'lệch trục', ten: ten(h.L[0].e), chu: chu(h.L[0].e), cho: `khối rộng ${Math.round(w)} nằm giữa, khối kề rộng ${Math.round(ke[0].r - ke[0].l)}, hai bên trống ${Math.round(h.l - ke[0].l)} và ${Math.round(ke[0].r - h.r)}` }); });

  /* 2. Nhãn xa nút */
  const CHON = '[role=tab],[role=radio],[aria-pressed],[aria-checked],input[type=radio],button.on,button.sel,button.active,a.on', HG = [];
  document.querySelectorAll('body *').forEach((e) => { if (!/^(flex|grid)$/.test(cs(e).display) || e.children.length < 2 || e.children.length > 3 || !hien(e) || troi(e)) return; const a = e.children[0], b = e.children[e.children.length - 1]; if (!hien(a) || !hien(b) || a.matches(NUT) || a.querySelector(NUT)) return;
    const N = [...b.querySelectorAll('button,a,label,[role=tab],[role=radio]')].filter(hien), m = mau(a); if (!m.length || N.length < 2) return; const chon = b.matches('.sh-seg,[role=tablist],[role=radiogroup]') || b.querySelector(CHON); /* chỉ tính bộ lựa chọn; cụm nút việc (Duyệt, Từ chối) ở cuối hàng là bình thường */ if (!chon) return;
    const l = Math.min(...N.map((x) => R(x).l)), g = l - Math.max(...m.map((x) => x.r)), k = R(e); if (R(b).t > R(a).b - 4 || g < 160 || g < k.w * 0.38 || R(a).h > 90) return; HG.push({ e, l, g, w: k.w, x: k.l, t: k.t, b: k.b }); });
  while (HG.length) { const L = [HG.shift()]; for (let i = 0; i < HG.length;) { const u = L[L.length - 1], q = HG[i]; if (Math.abs(q.x - u.x) < 4 && q.t >= u.b - 4 && q.t - u.b < 60) { L.push(q); HG.splice(i, 1); } else i++; }
    const x = L.map((q) => q.l), d = Math.max(...x) - Math.min(...x); if (L.length > 1 && d > 24 || L.some((q) => q.g > 240 && q.g > q.w * 0.5)) O.push({ loai: 'nhãn xa nút', ten: ten(L[0].e), chu: L.map((q) => chu(q.e)).join(' / ').slice(0, 80), cho: `nhãn cách nút ${L.map((q) => Math.round(q.g)).join(', ')}px` + (L.length > 1 ? `, mép trái các bộ nút lệch nhau ${Math.round(d)}px` : '') }); }

  /* 3. Thẻ rỗng ruột, 4. trộn canh lề. Thẻ cùng loại đứng chung một hàng thì phải cao bằng nhau (luật của anh), nên thẻ ít chữ hơn không tính là rỗng */
  const lop = (e) => [...e.classList].filter((c) => !/^(on|sel|cur|active|rv|in|done)$/.test(c)).join(' ');
  const cungHang = (k) => k.parentElement && [...k.parentElement.children].some((x) => { if (x === k || x.tagName !== k.tagName || (lop(x) !== lop(k) && [...k.parentElement.children].filter((y) => y.classList[0] === k.classList[0]).length < 3) || x.classList[0] !== k.classList[0]) return false; const a = R(x), b = R(k); return Math.abs(a.t - b.t) < 3 && Math.abs(a.h - b.h) < 3 && a.w > 100 && Math.abs(a.w - b.w) < b.w * 0.1; });
  the.forEach((k) => { const r = R(k), M = mau(k); if (M.length < 3) return; const con = the.filter((x) => x !== k && k.contains(x)).map(R);
    /* mảng trống chạy suốt bề ngang thẻ: chiếu mọi mẩu và mọi thẻ con xuống trục dọc */
    const D = M.concat(con).map((x) => [x.t, x.b]).sort((a, b) => a[0] - b[0]); let c = D[0][1], g = 0, o = 0; D.forEach(([t, b]) => { if (t - c > g) { g = t - c; o = c; } c = Math.max(c, b); });
    const day = r.b - c; if (!cungHang(k) && ((g > 96 && g > r.h * 0.2) || (day > 130 && day > r.h * 0.35))) O.push({ loai: 'thẻ rỗng ruột', ten: ten(k), chu: chu(k), cho: `thẻ cao ${Math.round(r.h)}, trống ${Math.round(Math.max(g, day))}px liền ${g > 96 ? 'ở giữa' : 'ở đáy'}` });
    const rieng = (x) => { for (let p = x; p && p !== k; p = p.parentElement) if (S.has(p) || p.matches(NUT + ',figure,table,.rich')) return false; return true; };
    const canGiua = (e) => { if (/center/.test(cs(e).textAlign)) return true; for (let p = e.parentElement; p && k.contains(p); p = p.parentElement) { const c = cs(p); if (/flex/.test(c.display) && R(p).w > r.w * 0.6 && (/^column/.test(c.flexDirection) ? c.alignItems : c.justifyContent) === 'center') return true; if (p === k) break; } return false; };
    /* dòng danh sách: li, hoặc hàng mở đầu bằng dấu tick (svg) rồi tới chữ */
    const li = [...k.querySelectorAll('li, div, p')].filter((e) => (e.tagName === 'LI' || (e.children.length === 2 && /^svg$/i.test(e.firstElementChild.tagName) && /flex|grid/.test(cs(e).display))) && hien(e) && rieng(e) && !canGiua(e) && R(e).w > r.w * 0.4);
    if (li.length < 2) return; const giua = M.filter((x) => !x.ve && x.b - x.t > 6 && !/^(svg|IMG)$/i.test(x.e.tagName) && rieng(x.e) && !li.some((l) => l.contains(x.e)) && canGiua(x.e));
    if (giua.length >= 2) O.push({ loai: 'trộn canh lề', ten: ten(k), chu: chu(k), cho: `${giua.length} dòng canh giữa ("${chu(giua[0].e)}") cùng thẻ với ${li.length} dòng danh sách canh trái` }); });
  document.querySelectorAll('.btn,button').forEach((e) => { const r = R(e); if (r.w < 30 || r.h < 24 || !nen(e) || (e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) || e.innerText.trim() || cs(e).backgroundImage !== 'none') return;
    if ([...e.querySelectorAll('*')].some((x) => { const q = x.getBoundingClientRect(); return q.width > 3 && q.height > 1; })) return; if (['::before', '::after'].some((p) => !/^(none|normal|"")$/.test(getComputedStyle(e, p).content))) return; O.push({ loai: 'nút trống', ten: ten(e), chu: e.getAttribute('aria-label') || e.textContent.trim().slice(0, 40), cho: `ô ${Math.round(r.w)} × ${Math.round(r.h)} không có chữ, không có hình` }); });
  return O;
};
