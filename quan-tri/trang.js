/* Xuống dòng cho đúng chỗ (docs/10 mục 62). Anh 24/12/2026: vòng tròn "81% khả năng đạt / B1" rớt một chữ B1 xuống dòng làm lệch câu.
   Một chỗ lo cho mọi chữ, kể cả chữ sửa trong admin: chữ vừa hiện ra thì dấu cách ở những chỗ không nên ngắt được đổi thành dấu cách dính (U+00A0):
   1. số với đơn vị (30 phút), chữ dẫn với trình độ, số (VSTEP B1, đạt B1, Bài 3); 2. mũi tên, gạch nối, dấu chấm giữa không đứng đầu dòng (A2 → B1);
   3. hai chữ cuối đoạn đi cùng nhau để không rớt lẻ. Mỗi cụm dính dài nhất MAX ký tự để khung hẹp không tràn.
   4. câu ngắn (tiêu đề, nút, dòng phụ) thì từ ghép đi cùng nhau: học viên, khóa học (danh sách GHEP).
   Chỉ đổi cách xuống dòng, chữ giữ nguyên. Mã nào so chữ đọc từ trang (textContent) thì gọi A.ngat.bo(chữ) trước khi so.
   Dùng chung: app, admin, Cổng Mentor nạp file này; web giới thiệu chép nguyên file (scripts/sync-from-app.js của repo web). Kiểm: scripts/ngat-dong-test.js. */
(function () {
  const A = window.App || {} /* không tự tạo App: web dựa vào đó để biết trang có bộ tính giá */, NB = '\u00a0', MAX = 16;
  const BO = 'head,script,style,noscript,textarea,select,pre,code,svg,[contenteditable]:not([contenteditable=false]),.passage,.transcript,.sn-read,#adm-drawer,.le-pop,[data-keep],.mq-zreal,[id^=zmmtg],[id^=zoom]' /* khung Zoom tự vẽ, không đụng */;
  const INLINE = /^(B|STRONG|I|EM|SPAN|A|SMALL|U|MARK|S|SUB|SUP|TIME|ABBR)$/;
  const SO = /^[(“"~≈+−-]*\d[\d.,:]*([–-]\d[\d.,]*)?%?\+?$/, SO_SAU = /^\d[\d.,:\/]*([–-]\d[\d.,]*)?%?\+?[)”".,;:!?]*$/, BAC = /^[ABC][12]\+?[)”".,;:!?]*$/;
  const DON_VI = /^(phút|giờ|ngày|tuần|tháng|năm|buổi|bài|câu|phần|lượt|điểm|từ|đề|khóa|chặng|lần|người|đ|đồng|k|triệu|nghìn|tỷ|giây|trang|mục|bước|tim|kỳ|gói|chữ|suất|mã|cơ|MB|KB|GB)(?=$|[\/)”".,;:!?])/;
  const DAN = /^[(“"]*(đạt|lên|từ|đến|tới|bậc|mức|chặng|bài|buổi|phần|tháng|ngày|câu|đề|tuần|bước|mục|part|task|unit|trang|module|vstep|aptis|toeic|ielts)$/i;
  const NOI = /^(→|–|-|=|×|\+|\/)$/, SAU = /^(·|\||&)$/, HET = /[.,;:!?…]$/;
  const TEN = /^[(“"]*(bài|buổi|phần|chặng|bước|mục|đề|câu|tuần|ngày|tháng|part|task|unit)$/i; /* Bài 1 chặng B1: số 1 là của Bài, không phải "1 chặng" */
  /* Từ ghép hay gặp ở tiêu đề, nút: "học / viên" đọc bị khựng. Thiếu từ nào thì thêm vào đây (chữ thường, cách nhau bằng dấu phẩy) */
  const GHEP = new Set(('học viên,giáo viên,thành viên,tư vấn,khóa học,bài học,buổi học,học phí,học thử,thi thử,làm thử,nghe thử,bài tập,bài giảng,bài mẫu,bài viết,bài nói,bài đọc,bài nghe,bài thi,đề thi,kỳ thi,ngày thi,phần thi,lịch thi,điểm thi,luyện thi,luyện tập,luyện đề,ôn tập,' +
    'lộ trình,trình độ,chương trình,mục tiêu,đầu vào,đầu ra,nền tảng,tốc độ,tiến độ,độ khó,kỹ năng,từ vựng,ngữ pháp,phát âm,ghi âm,hội thoại,đoạn văn,chủ đề,câu hỏi,câu sai,câu mẫu,trả lời,trắc nghiệm,đáp án,giải thích,kết quả,cấu trúc,quy đổi,sổ tay,danh hiệu,tương tác,thảo luận,' +
    'tài khoản,mật khẩu,họ tên,đăng ký,đăng nhập,thông tin,thông báo,liên hệ,hỗ trợ,dữ liệu,cài đặt,tin nhắn,thanh toán,giỏ hàng,đơn hàng,chuyển khoản,ưu đãi,miễn phí,gia hạn,hoàn tiền,giảm giá,hóa đơn,điện thoại,máy tính,hồ sơ,hướng dẫn,tài liệu,nội dung,hình ảnh,' +
    'thời gian,thời hạn,hôm nay,ngày mai,bắt đầu,hoàn thành,kiểm tra,lựa chọn,hệ thống,trung tâm,cơ sở,đội ngũ,biên soạn,giảng dạy,kinh nghiệm,chứng chỉ,đại học,sư phạm,tốt nghiệp,tuyển dụng,phát triển,cơ quan,tiếng anh,tiếng việt,người việt,việt nam,ý kiến,tối đa,tối thiểu,tự động,chính thức,hạn chế,xử lý,kết hợp,sắp xếp,công cụ,giáo dục,câu lạc,lạc bộ,bạn bè,đồng hành,trải nghiệm,quản trị,giao diện,ngân hàng').split(','));
  window.NGAT_GHEP = (a, b) => GHEP.has((a.replace(/^[(“"]+/, '') + ' ' + b.replace(/[)”".,;:!?…]+$/, '')).toLowerCase()); /* bài đo dùng chung danh sách này */
  /* Hai chữ liền nhau có được tách ra hai dòng không. truoc: chữ đứng trước a */
  const dinh = (a, b, truoc) => {
    if (NOI.test(a) || NOI.test(b) || SAU.test(b)) return true;
    if (HET.test(a)) return false;
    return (SO.test(a) && DON_VI.test(b) && !TEN.test(truoc || '')) || (DAN.test(a) && (SO_SAU.test(b) || BAC.test(b))) || (a === 'The' && /^Tutors/.test(b))
      || (/^\d{3,4}$/.test(a) && /^\d{3,4}[)”".,;:!?]*$/.test(b)); /* số điện thoại, số tài khoản: 0907 345 178 */
  };
  /* s: chữ của một đoạn. Trả về vị trí các dấu cách cần dính. cuoi: giữ hai chữ cuối đi cùng nhau (2: đoạn nối tiếp câu ở thẻ bên cạnh, chỉ có hai chữ cũng giữ) */
  const viTri = (s, cuoi, chiCuoi) => {
    const W = [], rx = /[^\s\u00a0]+/g, O = []; let m; while ((m = rx.exec(s))) W.push([m.index, m.index + m[0].length, m[0]]);
    if (W.length < 2) return O;
    const n = W.length, G = new Array(n - 1).fill(false), lien = (i) => W[i + 1][0] - W[i][1] === 1;
    const nhom = (i) => { let a = i, b = i + 1; while (a > 0 && G[a - 1]) a--; while (b < n - 1 && G[b]) b++; return W[b][1] - W[a][0]; }; /* độ dài cụm nếu dính ở chỗ i */
    const thu = (i, dai) => { if (!G[i] && lien(i) && !/[-–—]$/.test(W[i][2]) /* sau gạch nối trình duyệt vẫn ngắt trước dấu cách dính, đổi chỉ làm dòng sau thụt vào */ && nhom(i) <= (dai || MAX)) { G[i] = true; O.push(W[i][1]); } };
    if (!chiCuoi) {
    /* Số với đơn vị, chữ dẫn với số trước; dấu nối sau (dấu nối đứng trước chữ thì không được đầu dòng) */
    for (let i = 0; i < n - 1; i++) if (!NOI.test(W[i][2]) && !NOI.test(W[i + 1][2]) && !SAU.test(W[i + 1][2]) && dinh(W[i][2], W[i + 1][2], i && W[i - 1][2])) thu(i);
    for (let i = 0; i < n - 1; i++) if (NOI.test(W[i + 1][2])) thu(i);
    if (s.length <= 120) for (let i = 0; i < n - 1; i++) if (window.NGAT_GHEP(W[i][2], W[i + 1][2])) thu(i); /* đoạn văn dài thì ngắt giữa từ ghép là bình thường. Trước dấu nối: "+ 2 câu hỏi" thì câu hỏi quan trọng hơn dấu + */
    for (let i = 0; i < n - 1; i++) if (NOI.test(W[i][2])) thu(i);
    for (let i = 0; i < n - 1; i++) if (SAU.test(W[i + 1][2])) thu(i, 20);
    }
    if (cuoi && n > (cuoi === 2 ? 1 : 2) && W[n - 1][1] - W[n - 1][0] <= 8) thu(n - 2, 20);
    return O;
  };
  const doi = (s, cuoi, chiCuoi) => { const P = viTri(s, cuoi, chiCuoi); if (!P.length) return s; const c = s.split(''); P.forEach((i) => { if (c[i] === ' ') c[i] = NB; }); return c.join(''); };
  const noi = (el) => getComputedStyle(el).display === 'inline';
  /* Dấu cách nằm giữa hai thẻ (đạt <b>B1</b>): dính khi thẻ kế bên nằm cùng dòng chữ */
  const quaThe = (n) => {
    const s = n.nodeValue; if (!/\S/.test(s)) return;
    const dau = (t) => (t.match(/^[ \u00a0]?([^\s\u00a0]+)/) || [])[1], duoi = (t) => (t.match(/([^\s\u00a0]+)[ \u00a0]?$/) || [])[1];
    const kia = (x) => x && x.nodeType === 1 && INLINE.test(x.tagName) && x.childNodes.length === 1 && x.firstChild.nodeType === 3 ? x : null;
    let k; let v = s;
    if (/\S $/.test(v) && (k = kia(n.nextSibling))) { const a = duoi(v), b = dau(k.textContent); const cuoi = k.textContent.trim() === b && b.length <= 8 && (!k.nextSibling || (k.nextSibling.nodeType === 3 && !k.nextSibling.nextSibling && /^\S*\s*$/.test(k.nextSibling.nodeValue))); /* thẻ kế bên là chữ cuối đoạn: không để rớt lẻ */
      if (a && b && !/[-–—]$/.test(a) && a.length + b.length < MAX && (dinh(a, b) || cuoi) && noi(k)) v = v.slice(0, -1) + NB; }
    if (/^ \S/.test(v) && (k = kia(n.previousSibling))) { const a = duoi(k.textContent), b = dau(v); if (a && b && a.length + b.length < MAX && dinh(a, b) && noi(k)) v = NB + v.slice(1); }
    if (v !== s) n.nodeValue = v;
  };
  /* Khung quá hẹp (cột nhỏ trên điện thoại): cụm dính dài hơn khung thì trả lại dấu cách thường, thà xuống dòng còn hơn tràn chữ */
  const HEP = new WeakMap(); let CHO = [], raf = 0;
  const khungCua = (n) => { let e = n.isConnected ? n.parentElement : null; while (e && !e.clientWidth && e !== document.body) e = e.parentElement; return e; };
  const AN = new Set(); /* chữ đang nằm trong khối ẩn: lúc hiện ra mới đo được */
  const hienRa = () => { if (!AN.size) return; AN.forEach((n) => { const e = n.parentElement; if (!n.isConnected || !e) AN.delete(n); else if (e.getClientRects().length) { AN.delete(n); CHO.push(n); } }); if (CHO.length && !raf) raf = requestAnimationFrame(vua); };
  const vua = () => {
    raf = 0; const L = CHO; CHO = [];
    L.forEach((n) => { if (n.isConnected && n.parentElement && !n.parentElement.getClientRects().length) AN.add(n); });
    L.map((n) => { const e = khungCua(n); return e && e.clientWidth && e.clientWidth < 420 && e.scrollWidth > e.clientWidth + 1 ? [n, e, e.scrollWidth] : null; })
      .forEach((x) => { if (!x || getComputedStyle(x[1]).whiteSpace === 'nowrap') return; const [n, e, w] = x, s = n.nodeValue, t = s.replace(/\u00a0/g, ' '); HEP.set(n, t); n.nodeValue = t; if (e.scrollWidth >= w) { HEP.delete(n); n.nodeValue = s; } });
    /* Dính mà tốn thêm một dòng ("Học Bài 4, phần 3 / đến 11: The / waiting game") thì thôi: thà tách cụm giữa câu còn hơn thừa chỗ. Đo cả loạt một lượt cho nhẹ */
    const R = document.createRange(), cao = (e) => { R.selectNodeContents(e); return R.getBoundingClientRect().height; }, K = new Map();
    L.forEach((n) => { if (!n.isConnected || !n.nodeValue.includes(NB)) return; const e = khungCua(n); if (e && e.clientWidth && e !== document.body && !(/^T[DH]$/.test(e.tagName) && getComputedStyle(e).display === 'table-cell') /* cột bảng tự chia bề rộng theo chữ, cứ giữ cụm */) { if (!K.has(e)) K.set(e, { e, h: 0, N: [] }); K.get(e).N.push([n, n.nodeValue]); } });
    const D = [...K.values()].filter((k) => (k.h = cao(k.e)) > 30); if (!D.length) return;
    const dat = (k, f) => k.N.forEach(([n, v]) => { n.nodeValue = f(v); }), tron = (v) => v.replace(/\u00a0/g, ' ');
    D.forEach((k) => dat(k, tron)); D.forEach((k) => { k.t = cao(k.e); });
    const X = D.filter((k) => { if (k.t < k.h - 8) return true; dat(k, (v) => v); return false; });
    X.forEach((k) => { k.N.forEach(([n, v]) => HEP.set(n, tron(v))); dat(k, (v) => doi(tron(v), true, true)); }); /* vẫn giữ hai chữ cuối nếu không tốn dòng */
    X.map((k) => cao(k.e) > k.t + 8).forEach((du, i) => { if (du) dat(X[i], tron); });
    /* rồi dính lại từng cụm một, cụm nào không tốn dòng thì giữ */
    X.forEach((k) => { let dem = 0; k.N.forEach(([n, v]) => { for (let i = v.indexOf(NB); i >= 0 && dem < 60; i = v.indexOf(NB, i + 1)) { const c = n.nodeValue; if (c[i] !== ' ') continue; dem++; n.nodeValue = c.slice(0, i) + NB + c.slice(i + 1); if (cao(k.e) > k.t + 8) n.nodeValue = c; } }); });
  };
  const sua = (n) => {
    const s = n.nodeValue, p = n.parentElement; if (!p || s.length < 2 || s.length > 12000 || !/\S[ ]\S|\S $|^ \S/.test(s) || p.closest(BO) || HEP.get(n) === A.ngat.bo(s)) return;
    const v = doi(s, (INLINE.test(p.tagName) && p.previousSibling && p.previousSibling.nodeType === 3) || (n.previousSibling && INLINE.test(n.previousSibling.nodeName)) ? 2 : true); if (v !== s) n.nodeValue = v;
    if (n.nextSibling || n.previousSibling) quaThe(n);
    if (n.nodeValue !== s) { CHO.push(n); if (!raf) raf = requestAnimationFrame(vua); }
  };
  const quet = (el) => { if (el.nodeType === 3) return sua(el); if (el.nodeType !== 1 || el.closest(BO)) return; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), L = []; let t; while ((t = w.nextNode())) L.push(t); L.forEach(sua); };
  A.ngat = { bo: (s) => String(s == null ? '' : s).replace(/\u00a0/g, ' '), doi: (s) => doi(String(s), true), quet };
  /* Chạy ngay sau khi trang đổi, trước khi trình duyệt vẽ nên mắt không thấy chữ nhảy */
  new MutationObserver((M) => { for (const m of M) { if (m.type === 'characterData') { if (m.target.isConnected) sua(m.target); } else for (const n of m.addedNodes) if (n.isConnected) quet(n); } })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  /* Khối ẩn hiện ra sau khi bấm (mục gập, thẻ) hay khi trang đổi */
  let xem = 0; const henXem = () => { if (!xem) xem = setTimeout(() => { xem = 0; hienRa(); }, 200); };
  document.addEventListener('click', () => requestAnimationFrame(hienRa), true); /* bấm mở: tính ngay trước khi vẽ */ new MutationObserver(henXem).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  /* Khối đang gập mở ra: lúc này mới đo được khung có hẹp không */
  document.addEventListener('toggle', (e) => { const el = e.target; if (!el.open || !el.querySelectorAll) return; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) if (t.nodeValue.includes(NB)) CHO.push(t); if (!raf) raf = requestAnimationFrame(vua); }, true);
  /* Bề rộng đổi thì tính lại từ đầu: xoay máy, kéo cửa sổ, phông chữ tải xong (lúc mới mở đang đo bằng phông tạm) */
  const lai = () => { if (!document.body) return; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), L = []; let t; while ((t = w.nextNode())) if (HEP.has(t) || t.nodeValue.includes(NB)) { HEP.delete(t); L.push(t); } L.forEach((n) => { sua(n); if (n.nodeValue.includes(NB)) CHO.push(n); }); vua(); };
  const co = () => innerWidth + '/' + document.documentElement.style.zoom; /* app phóng theo cửa sổ thì chỉ đổi chiều cao, bề rộng trang cũng đổi */
  let hen = 0, rong = co(); addEventListener('resize', () => { if (co() === rong) return; rong = co(); clearTimeout(hen); hen = setTimeout(lai, 200); });
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { clearTimeout(hen); hen = setTimeout(lai, 0); });
  if (document.body) quet(document.body);
})();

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
  const KNI = { lich: '<rect x="3" y="4.5" width="18" height="16" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4M7.5 13h.01M12 13h.01M16.5 13h.01M7.5 16.5h.01M12 16.5h.01"/>', gio: '<circle cx="12" cy="14" r="8"/><path d="M12 10v4l2.5 2M9 2h6M12 2v4M19 7l1.5-1.5"/>', nhip: '<path d="M4.5 19a9.5 9.5 0 1 1 15 0"/><path d="M12 14.5l4-5"/><circle cx="12" cy="14.5" r="1.2"/>', goi: '<path d="M12 3l9 4.5-9 4.5-9-4.5z"/><path d="M3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5"/>', gv: '<circle cx="12" cy="7.5" r="4"/><path d="M4 21c0-4 2.6-6.5 5.5-6.5L12 17.5l2.500-3c2.900 0 5.500 2.500 5.500 6.500z"/>' };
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
  A.k1CkU = (T, U, o, ex) => { const nh = A.k1Cap(T, ex || 'VSTEP'), L = (x) => k1Tips(x, nh).map((t) => k1F(t, { phut: T.mins, kythi: nh.join(' và ') })); return A.k1Ck(T, L(U.co), L(U.khong)) + k1Gap(T, o || {}); };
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
    const dauK = `${o.h ? `<div class="k1-h"><${o.h}>${k1E(o.cach ? T.titleB : T.title)}${o.dau || ''}</${o.h}><p>${k1E(k1F(o.cach ? T.subB : T.sub, { phut: T.mins }))}</p></div>` : ''}${o.kham || ''}${o.gon ? '' : `<div class="k1-tab">${C.length && gv && !o.chi ? seg(X.nhom, 'ai', [['mentor', X.nhomMentor], ['gv', X.gv]], S0.ai, 1) : ''}${S0.ai === 'mentor' && C.length > 1 ? seg(X.cach, 'cach', C.map((c) => [c, X['cach_' + c]]), S0.cach, 1) : ''}</div>`}`;
    const ten = k1Ten(T, S0.ex), nh = A.k1Cap(T, S0.ex), KY = (o.exs || []).filter((e, i, L) => L.findIndex((x) => k1Ten(T, x) === k1Ten(T, e)) === i), ky = KY.length > 1 ? seg(X.ky, 'ex', KY.map((e) => [e, k1Ten(T, e)]), KY.find((e) => k1Ten(T, e) === ten)) : '';
    if (!S) return `${dauK}<div class="k1-t"><div class="k1-l">${A.k1CkU(T, K.U, o, S0.ex)}</div><div class="k1-k" aria-live="polite"><h3 tabindex="-1">${k1E(X.nhomMentor + ' ' + lower1(X['cach_' + S0.cach]))}</h3><p class="k1-n">${k1E(k1F(K.U.sub, { hanMentor: o.han }))}</p>${thanh}<div class="k1-mua">${tien}${nut}${o.canApp ? `<p class="k1-n k1-app">${o.canApp}</p>` : ''}</div></div></div>`;
    /* Theo buổi: thẻ giá có thanh số buổi; các mục dùng được, bấm một mục để xem buổi học làm gì và nên học mấy buổi */
    const g = S.g, V = { phut: T.mins }, hinh = (x) => { const v = (o.hinh || {})[A.k1Icon(x)]; return v ? `<span class="k1-ic" aria-hidden="true">${v}</span>` : ''; },
      /* phần giải thích của mọi mục nằm chồng trong một ô (chỉ hiện mục bấm sau cùng) nên bấm mục nào khung cũng cao như nhau */
      giai = (x) => { const N = A.k1Nen(x); return `<div class="k1-cti" ${x === g ? 'data-mo' : 'aria-hidden="true"'}><b>${k1E(x.name)}</b><ul>${k1Tips(x.tips, nh).map((t) => `<li>${k1E(t)}</li>`).join('')}</ul>${N.length ? `<p class="k1-n">${k1E(k1F(S.gs.length > 1 ? (N.length > 1 ? X.nenN2 : X.nenN) : N.length > 1 ? X.nen2 : X.nen, { n: N[0], m: N[N.length - 1] }))}</p>` : ''}</div>`; }, kd = A.k1Goi(T, S.ex, S.ai === 'mentor' ? 'gv' : 'mentor').filter((x) => !S.L.includes(x)).map((x) => x.name), d = (L) => k1Tips((L || {})[S.ai], nh).map((t) => k1F(t, V));
    return `${dauK}<div class="k1-t"><div class="k1-l"><div class="k1-can"><b>${k1E(X.can)}</b><p class="k1-n">${k1E(k1F(X.canS, { kythi: ten }))}</p></div>
        <div class="k1-g" role="group" aria-label="${k1E(X.can)}">${S.L.map((x) => `<button type="button" role="checkbox" data-k1="goi:${k1E(x.id)}" aria-checked="${S.gs.includes(x)}">${hinh(x)}<b>${k1E(x.name)}</b><small>${k1E(k1Need(x.need, nh))}</small></button>`).join('')}</div>
        <div class="k1-ct" aria-live="polite">${S.L.map(giai).join('')}${g ? '' : `<p class="k1-n k1-ch">${k1E(X.canK)}</p>`}</div></div>
      <div class="k1-ph"><div class="k1-k"><h3 tabindex="-1">${k1E(X[S.ai] + ' ' + lower1(X.cach_buoi))}</h3>${o.gon ? `<p class="k1-n">${k1E(k1F(T.subB, { phut: T.mins }))}</p>` : ''}${ky}${thanh}<div class="k1-mua">${tien}${nut}</div></div>${A.k1Ck(T, d(T.co), (kd.length ? [k1F(X.khac, { ds: kd.join(', '), ai: X[S.ai === 'mentor' ? 'gv' : 'mentor'] })] : []).concat(d(T.khong)))}${X.hoanB ? `<p class="k1-n">${k1E(X.hoanB)}${o.csH ? ` <a href="${k1E(o.csH)}" target="_blank" rel="noopener">${k1E(X.hoanCs)}</a>` : ''}</p>` : ''}</div></div>`; };
  const lower1 = (x) => String(x || '').charAt(0).toLowerCase() + String(x || '').slice(1);
  /* Bấm một ô: data-k1="goi:thi-noi" → lựa chọn mới. Mục quan tâm: bấm thêm vào, bấm lại thì bỏ */
  A.k1Bam = (S, v, T) => { const i = String(v).indexOf(':'), k = v.slice(0, i), x = v.slice(i + 1); if (k === 'goi') { const C = A.k1Chon(T, S), L = C ? k1Ids(C.goi).filter((y) => y !== '-') : []; return Object.assign({}, S, { goi: (L.includes(x) ? L.filter((y) => y !== x) : L.concat(x)).join(',') || '-' }); } return Object.assign({}, S, { [k]: v.slice(i + 1) }, k === 'cach' ? { q: 0 } : {}); };
  /* Thả thanh trượt: số buổi, hay số ngày, tháng */
  A.k1Tha = (T, S, o, v) => Object.assign({}, S, A.k1Du(T, S, o).cach === 'buoi' ? { n: +v } : { q: +v });
})(window.App = window.App || {});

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
    const a = s.p * per, rows = list.slice(a, a + per); if (pages < 2) return { rows, html: '' }; const bc = o.admin ? 'qt-btn ghost sm' : 'btn b-o btn-sm', btn = (to, dis, t, lab) => `<button type="button" class="${bc} pgr-btn" data-ttpg="${id}|${to}" aria-label="${lab}"${dis ? ' disabled' : ''}>${t}</button>`;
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

/* Mã QR thật (quét được), không dùng thư viện ngoài. A.qr(chuỗi) trả { n, on(hàng, cột) }; A.qrDraw vẽ lên canvas. Kiểu byte UTF-8, sửa lỗi mức M,
   phiên bản 1 đến 10 (tối đa 213 byte), đủ cho link kích hoạt và chuỗi chuyển khoản. Đã đọc ngược lại bằng jsQR 215 chuỗi đủ mọi độ dài; scripts/afi-test.js tự đọc lại voucher nếu máy có jsqr. */
(function (A) {
  const TOT = [26, 44, 70, 100, 134, 172, 196, 242, 292, 346], ECC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLK = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
  const POS = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 255; };
  const divisor = (d) => { const r = Array(d).fill(0); r[d - 1] = 1; let root = 1; for (let i = 0; i < d; i++) { for (let j = 0; j < d; j++) { r[j] = mul(r[j], root); if (j + 1 < d) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; };
  const remain = (data, div) => { const r = div.map(() => 0); data.forEach((b) => { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= mul(c, f); }); }); return r; };
  A.qr = (text) => {
    const bytes = [...new TextEncoder().encode(String(text))]; let v = 0;
    while (v < 10 && 4 + (v < 9 ? 8 : 16) + bytes.length * 8 > (TOT[v] - ECC[v] * BLK[v]) * 8) v++;
    if (v >= 10) throw new Error('qr: chuỗi quá dài');
    const cap = TOT[v] - ECC[v] * BLK[v], bits = []; const put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1); };
    put(4, 4); put(bytes.length, v < 9 ? 8 : 16); bytes.forEach((b) => put(b, 8)); put(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 0xEC; data.length < cap; p ^= 0xEC ^ 0x11) data.push(p);
    /* Chia khối, thêm mã sửa lỗi, trộn xen kẽ */
    const nb = BLK[v], short = nb - (TOT[v] % nb), len = Math.floor(TOT[v] / nb), div = divisor(ECC[v]), B = []; let k = 0;
    for (let i = 0; i < nb; i++) { const d = data.slice(k, k += len - ECC[v] + (i < short ? 0 : 1)), e = remain(d, div); if (i < short) d.push(null); B.push(d.concat(e)); }
    const all = []; for (let i = 0; i < B[0].length; i++) B.forEach((b) => { if (b[i] != null) all.push(b[i]); });
    /* Khung cố định */
    const n = v * 4 + 21, M = Array.from({ length: n }, () => Array(n).fill(0)), X = Array.from({ length: n }, () => Array(n).fill(0));
    const set = (r, c, d) => { if (r >= 0 && c >= 0 && r < n && c < n) { M[r][c] = d ? 1 : 0; X[r][c] = 1; } };
    for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [3, n - 4], [n - 4, 3]].forEach(([r, c]) => { for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(r + y, c + x, d !== 2 && d !== 4); } });
    const P = POS[v], z = P.length - 1; P.forEach((r, i) => P.forEach((c, j) => { if ((i === 0 && j === 0) || (i === 0 && j === z) || (i === z && j === 0)) return; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(r + y, c + x, Math.max(Math.abs(x), Math.abs(y)) !== 1); }));
    const fmt = (m) => { let r = m; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((m << 10) | r) ^ 0x5412, g = (i) => (b >>> i) & 1; /* mức M có mã 00 */
      for (let i = 0; i <= 5; i++) set(i, 8, g(i)); set(7, 8, g(6)); set(8, 8, g(7)); set(8, 7, g(8)); for (let i = 9; i < 15; i++) set(8, 14 - i, g(i));
      for (let i = 0; i < 8; i++) set(8, n - 1 - i, g(i)); for (let i = 8; i < 15; i++) set(n - 15 + i, 8, g(i)); set(n - 8, 8, 1); };
    fmt(0);
    if (v >= 6) { let r = v + 1; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = ((v + 1) << 12) | r; for (let i = 0; i < 18; i++) { const d = (b >>> i) & 1, a = n - 11 + (i % 3), c = Math.floor(i / 3); set(a, c, d); set(c, a, d); } }
    /* Đổ dữ liệu theo đường zíc zắc */
    let i = 0; for (let right = n - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) { const c = right - j, up = ((right + 1) & 2) === 0, r = up ? n - 1 - vert : vert; if (!X[r][c] && i < all.length * 8) { M[r][c] = (all[i >>> 3] >>> (7 - (i & 7))) & 1; i++; } } }
    const MASK = [(r, c) => (r + c) % 2, (r) => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => (Math.floor(c / 3) + Math.floor(r / 2)) % 2, (r, c) => ((r * c) % 2) + ((r * c) % 3), (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2];
    const flip = (m) => { for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!X[r][c] && MASK[m](r, c) === 0) M[r][c] ^= 1; };
    /* Điểm phạt: chuỗi cùng màu, ô vuông 2×2, lệch tỉ lệ đen trắng (đủ để chọn mặt nạ dễ quét) */
    const score = () => { let s = 0, dark = 0; for (let a = 0; a < 2; a++) for (let r = 0; r < n; r++) { let run = 0, last = -1; for (let c = 0; c < n; c++) { const d = a ? M[c][r] : M[r][c]; if (d === last) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else { last = d; run = 1; } if (!a) { dark += d; if (r && c && d === M[r - 1][c] && d === M[r][c - 1] && d === M[r - 1][c - 1]) s += 3; } } } return s + Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10; };
    let best = 0, low = Infinity; for (let m = 0; m < 8; m++) { flip(m); fmt(m); const s = score(); if (s < low) { low = s; best = m; } flip(m); } flip(best); fmt(best);
    return { n, on: (r, c) => !!M[r][c] };
  };
  /* Vẽ vào canvas: ô vuông cạnh sz tại (x, y), đã chừa lề trắng 4 ô theo chuẩn */
  A.qrDraw = (g, text, x, y, sz, color) => { const q = A.qr(text), u = Math.floor(sz / (q.n + 8)), o = Math.round((sz - u * q.n) / 2); g.fillStyle = '#FFFFFF'; g.fillRect(x, y, sz, sz); g.fillStyle = color || '#12151C'; for (let r = 0; r < q.n; r++) for (let c = 0; c < q.n; c++) if (q.on(r, c)) g.fillRect(x + o + c * u, y + o + r * u, u, u); };
})(window.App = window.App || {});

/* Luồng [afi]: voucher của mã kích hoạt (ảnh 1080×1440 vẽ bằng canvas, có QR quét được dẫn tới link kích hoạt). Chữ ở taiTro.text (vc*), sửa ở Quản trị web ›
   Tài trợ thành viên › Chữ và đường dẫn. Dùng ở trang trưởng nhóm (trang.js) và nút Xem thử voucher trong Quản trị web. */
(function (A) {
  if (!A.afi || !A.qrDraw) return;
  const F = A.afi, W = 1080, H = 1440, RED = '#E11D2A', INK = '#12151C', MUTE = '#454C5A';
  const pic = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const font = (w, s) => `${w} ${s}px Plus Jakarta Sans, system-ui, sans-serif`;
  /* Ngắt dòng theo bề rộng; quá số dòng thì thu nhỏ chữ dần */
  const fit = (g, text, w, size, min, maxLines, weight, maxH) => { for (let s = size; ; s -= 2) { g.font = font(weight, s); const L = []; let ln = ''; String(text).split(/[ \n]+/).forEach((x) => { const t = ln ? ln + ' ' + x : x; if (ln && g.measureText(t).width > w) { L.push(ln); ln = x; } else ln = t; }); if (ln) L.push(ln);
    if (L.length <= maxLines && (!maxH || L.length * s * 1.18 <= maxH) && L.every((l) => g.measureText(l).width <= w)) return { L, s }; if (s <= min) { if (L.length > maxLines) { L.length = maxLines; L[maxLines - 1] += '…'; } return { L, s }; } } };
  const vars = (g, club) => ({ clb: club, khoa: F.names(g.cids, g.pct), thang: g.months, giam: g.pct, ma: F.show(g.c), han: F.dmy(g.until), them: F.addTx(g.add) });
  /* Trả về canvas. g: suất như máy chủ trả ({ c, cids, one, months, pct, until }) */
  const draw = async (g, club) => {
    const v = vars(g, club), t = (k) => F.tx(k, v), free = g.pct >= 100;
    try { await Promise.all([700, 500].map((w) => document.fonts.load(font(w, 40), 'Khóa học Tiếng Việt ưđ ' + t('vcTitle') + v.khoa))); } catch (e) { /* dùng chữ hệ thống */ }
    const svg = (A.buddyArt ? A.buddyArt('happy', 220) : A.cam('happy', 220)).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    const [logo, bud] = await Promise.all([pic((A.afi.data.root || '/') + 'assets/img/logo.png'), pic('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg))]);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.wordSpacing = '.07em'; /* canvas không theo CSS */
    /* Nền đỏ thương hiệu, vòng bia ngắm lấy từ logo */
    const bg = c.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#E8323E'); bg.addColorStop(1, '#A3141F'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,.10)'; c.lineWidth = 34; [150, 260, 370, 480].forEach((r) => { c.beginPath(); c.arc(W - 90, 90, r, 0, 7); c.stroke(); });
    /* Thân vé: hai khấc tròn và đường xé */
    const X = 70, Y = 70, w = W - 140, h = 1170, CUT = 625, R = 44, N = 34;
    c.beginPath(); c.moveTo(X + R, Y); c.arcTo(X + w, Y, X + w, Y + h, R); c.lineTo(X + w, Y + CUT - N); c.arc(X + w, Y + CUT, N, -Math.PI / 2, Math.PI / 2, true); c.arcTo(X + w, Y + h, X, Y + h, R); c.arcTo(X, Y + h, X, Y, R); c.lineTo(X, Y + CUT + N); c.arc(X, Y + CUT, N, Math.PI / 2, -Math.PI / 2, true); c.arcTo(X, Y, X + w, Y, R); c.closePath();
    c.save(); c.shadowColor = 'rgba(60,0,5,.35)'; c.shadowBlur = 40; c.shadowOffsetY = 14; c.fillStyle = '#FFFFFF'; c.fill(); c.restore();
    c.strokeStyle = '#D5D9E0'; c.lineWidth = 4; c.setLineDash([14, 14]); c.beginPath(); c.moveTo(X + N + 18, Y + CUT); c.lineTo(X + w - N - 18, Y + CUT); c.stroke(); c.setLineDash([]);
    const L = X + 64, IW = w - 128; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    if (logo) c.drawImage(logo, L, Y + 52, 236, 236 * logo.height / logo.width);
    if (bud) c.drawImage(bud, X + w - 64 - 170, Y + 40, 170, 170);
    /* Nửa trên: ai gửi, khóa gì, được gì */
    let y = Y + 236; c.fillStyle = RED; c.font = font(700, 30); c.fillText(t('vcTitle').toUpperCase(), L, y); y += 50; const from = fit(c, t('vcFrom'), IW, 36, 26, 2, 500); c.fillStyle = MUTE; from.L.forEach((l) => { c.fillText(l, L, y); y += from.s * 1.3; }); y -= from.s * 0.35;
    if (g.one && F.chon(g)) { c.font = font(700, 34); c.fillStyle = INK; c.fillText(t('vcPick'), L, y + 28); y += 62; }
    const gy = Y + CUT - 134, kem = g.add && g.add.length ? fit(c, t('vcAdd'), IW, 32, 24, 2, 600) : null, name = fit(c, F.units({ cids: g.cids, pct: g.pct }).map((u) => u.name.replace(/ /g, '\u00a0')).join(', '), IW, 110, 30, 4, 700, gy - 14 - y - (kem ? kem.L.length * kem.s * 1.3 + 6 : 0)); y += name.s * 0.9; c.fillStyle = INK; name.L.forEach((l) => { c.fillText(l, L, y); y += name.s * 1.18; }); if (kem) { y += kem.s - name.s * 0.9 + 4; c.font = font(600, kem.s); c.fillStyle = MUTE; kem.L.forEach((l) => { c.fillText(l, L, y); y += kem.s * 1.3; }); }
    const gift = fit(c, t(free ? 'vcFree' : 'vcOff'), IW - 72, 44, 28, 1, 700), gw = c.measureText(gift.L[0]).width + 72; c.fillStyle = '#FDECEC'; c.beginPath(); c.moveTo(L + 42, gy); c.arcTo(L + gw, gy, L + gw, gy + 84, 42); c.arcTo(L + gw, gy + 84, L, gy + 84, 42); c.arcTo(L, gy + 84, L, gy, 42); c.arcTo(L, gy, L + gw, gy, 42); c.fill(); c.fillStyle = '#B4141F'; c.fillText(gift.L[0], L + 36, gy + 42 + gift.s * 0.36);
    /* Nửa dưới: QR, mã, cách dùng */
    const Q = 372, qy = Y + CUT + 46; A.qrDraw(c, F.link(g.c), L - 26, qy - 10, Q, INK); const TX = L + Q + 12, TW = X + w - 48 - TX;
    c.fillStyle = MUTE; c.font = font(500, 30); c.fillText(t('vcCode'), TX, qy + 52); const code = fit(c, v.ma, TW, 58, 36, 1, 700); c.fillStyle = RED; c.fillText(v.ma, TX, qy + 122);
    let sy = qy + 182; String(t(!free ? 'vcStepsPay' : g.one && F.chon(g) ? 'vcStepsPick' : 'vcSteps')).split('\n').filter(Boolean).slice(0, 4).forEach((s) => { const k = fit(c, s, TW, 34, 28, 2, 500); c.fillStyle = INK; k.L.forEach((l) => { c.fillText(l, TX, sy); sy += k.s * 1.25; }); sy += 10; });
    if (g.until) { c.fillStyle = INK; const e = fit(c, t('vcHan'), IW, 34, 26, 1, 700); c.fillText(e.L[0], L, Y + h - 46); }
    /* Chân */
    c.textAlign = 'center'; c.fillStyle = '#FFFFFF'; const f1 = fit(c, t('vcFoot'), w, 34, 24, 1, 700); c.fillText(f1.L[0], W / 2, 1318); const C = A.contact ? A.contact() : A.CONTACT || {}, hot = C.hotline || C.zalo; if (hot) { const f2 = fit(c, F.tx('vcHelp', { sdt: hot, web: F.link().replace(/^https?:\/\//, '') }), w, 31, 22, 1, 500); c.fillStyle = '#FFFFFF'; c.fillText(f2.L[0], W / 2, 1370); }
    return cv;
  };
  const blobOf = async (g, club) => { const cv = await draw(g, club); return new Promise((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error('blob'))), 'image/png')); };
  const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); };
  const fname = (g) => 'voucher-' + F.show(g.c) + '.png';

  /* Gói nhiều ảnh thành một file .zip (không nén, PNG đã nén sẵn) */
  const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (u) => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  const zip = (files) => { const out = [], cen = []; let off = 0, csz = 0; const d = new Date(), tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(({ name, u }) => { const n = new TextEncoder().encode(name), c = crc(u), head = (sig, more) => { const b = new DataView(new ArrayBuffer(sig === 0x04034b50 ? 30 : 46)); b.setUint32(0, sig, true); let p = 4; if (more) { b.setUint16(p, 20, true); p += 2; } [20, 0, 0, tm, dt].forEach((x) => { b.setUint16(p, x, true); p += 2; }); [c, u.length, u.length].forEach((x) => { b.setUint32(p, x, true); p += 4; }); b.setUint16(p, n.length, true); if (more) b.setUint32(42, off, true); return new Uint8Array(b.buffer); };
      const l = head(0x04034b50), z = head(0x02014b50, true); out.push(l, n, u); cen.push(z, n); off += l.length + n.length + u.length; csz += z.length + n.length; });
    const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csz, true); e.setUint32(16, off, true); return new Blob(out.concat(cen, [new Uint8Array(e.buffer)]), { type: 'application/zip' }); };
  const saveAll = async (G, club, step) => { const files = []; for (let i = 0; i < G.length; i++) { if (step) step(i + 1); files.push({ name: fname(G[i]), u: new Uint8Array(await (await blobOf(G[i], club)).arrayBuffer()) }); } save(zip(files), 'voucher-' + G.length + '-ma.zip'); };

  /* Hộp xem voucher: ảnh, chia sẻ (bảng chia sẻ của máy có Zalo, Messenger...), tải ảnh, chép lời nhắn. sent: gọi khi đã gửi đi; demo: xem thử trong admin */
  const open = async (g, club, o) => {
    o = o || {}; const { esc, icon } = A, done = () => { if (o.sent) o.sent(g); }; let blob = null, url = '';
    const file = () => new File([blob], fname(g), { type: 'image/png' }), can = () => { try { return !!(navigator.canShare && navigator.canShare({ files: [file()] })); } catch (e) { return false; } };
    try { blob = await blobOf(g, club); } catch (e) { A.toast('Chưa tạo được ảnh voucher. Bạn chép lời nhắn để gửi nhé.', { type: 'err' }); return; }
    url = URL.createObjectURL(blob); const share = can(), touch = matchMedia('(pointer: coarse)').matches, el = document.createElement('div');
    el.className = 'dlg-back'; el.innerHTML = `<section class="dlg vc-dlg" role="dialog" aria-modal="true" aria-labelledby="vc-t"><button type="button" class="dlg-x" data-vc="x" aria-label="Đóng">×</button><h2 id="vc-t">${o.demo ? 'Xem thử voucher' : 'Voucher ' + F.show(g.c)}</h2><img class="vc-img" src="${url}" width="${W}" height="${H}" alt="Voucher ${esc(F.names(g.cids, g.pct))}, mã ${F.show(g.c)}, có mã QR mở khóa">
      <div class="vc-act">${share && !o.demo ? `<button type="button" class="btn b-r" data-vc="share">${icon.share(16)} ${esc(F.tx('vcShare'))}</button>` : ''}<button type="button" class="btn ${share && !o.demo ? 'b-o' : 'b-r'}" data-vc="save">${esc(F.tx('vcSave'))}</button>${o.demo ? '' : `<button type="button" class="btn b-o" data-vc="msg">${icon.copy(15)} Chép lời nhắn</button>`}</div>${o.demo ? '<p class="muted afi-help">Mã và link trong ảnh này chỉ để xem, không dùng được.</p>' : `<p class="muted afi-help">${esc(F.tx(share ? 'vcTipTouch' : touch ? 'vcTipHold' : 'vcTip'))}</p>`}</section>`;
    const prev = document.activeElement, end = () => { el.remove(); document.removeEventListener('keydown', key, true); window.removeEventListener('hashchange', end); setTimeout(() => URL.revokeObjectURL(url), 8000); if (prev && prev.isConnected) prev.focus({ preventScroll: true }); };
    const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); end(); return; } if (e.key !== 'Tab') return; const B = [...el.querySelectorAll('button')], a = B[0], z = B[B.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } };
    el.addEventListener('click', async (e) => { if (e.target === el) return end(); const b = e.target.closest('[data-vc]'); if (!b) return; e.stopPropagation(); const k = b.dataset.vc;
      if (k === 'x') end(); else if (k === 'save') { save(blob, fname(g)); A.toast('Đã tải ảnh voucher'); if (!o.demo) done(); } else if (k === 'msg') { F.copy(F.message(g, club), 'Đã chép lời nhắn'); done(); }
      else if (k === 'share') { const m = F.message(g, club); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(m).catch(() => {}); try { await navigator.share({ files: [file()], text: m }); done(); A.toast('Nếu tin nhắn chưa có link, bạn dán lời nhắn đã được chép sẵn vào cùng cuộc trò chuyện nhé.', { long: true }); } catch (er) { if (!er || er.name !== 'AbortError') A.toast('Máy không mở được bảng chia sẻ. Bạn tải ảnh rồi gửi nhé.', { type: 'warn' }); } } });
    document.addEventListener('keydown', key, true); window.addEventListener('hashchange', end); document.body.appendChild(el); (el.querySelector('.vc-act .btn') || el).focus({ preventScroll: true });
  };
  /* Điện thoại có bảng chia sẻ nhận file: gửi nhiều voucher một lần. Zalo, Messenger nhận tối đa khoảng 10 ảnh mỗi lượt nên chia nhóm 10; mỗi nhóm một nút */
  const PER = 10;
  const canMany = () => { try { return matchMedia('(pointer: coarse)').matches && !!navigator.canShare && navigator.canShare({ files: [new File([new Uint8Array(8)], 'a.png', { type: 'image/png' })] }); } catch (e) { return false; } };
  const openMany = async (G, club, sent) => {
    const { esc, icon } = A, T = (k, v) => esc(F.tx(k, v)), files = [], sentG = new Set(); let stop = false, err = false; const N = Math.ceil(G.length / PER), el = document.createElement('div'); el.className = 'dlg-back';
    const paint = () => { const n = files.length, busy = n < G.length;
      el.innerHTML = `<section class="dlg vc-dlg" role="dialog" aria-modal="true" aria-labelledby="vc-t" tabindex="-1"><button type="button" class="dlg-x" data-vc="x" aria-label="Đóng">×</button><h2 id="vc-t">${T('vmTitle', { n: G.length })}</h2>
        ${err ? `<p class="er-err" role="alert">Chưa tạo được voucher. Bạn đóng hộp này rồi thử lại nhé.</p>` : busy ? `<div role="status"><p class="muted">${T('vmBusy', { i: n + 1, n: G.length })}</p><span class="bar" aria-hidden="true"><i style="width:${Math.round(n / G.length * 100)}%"></i></span></div>`
          : `<div class="vc-many">${Array.from({ length: N }, (_, i) => { const m = Math.min(PER, G.length - i * PER), ok = sentG.has(i); return `<button type="button" class="btn ${ok || i > [...Array(N).keys()].find((x) => !sentG.has(x)) ? 'b-o' : 'b-r'}" data-vcg="${i}">${ok ? icon.check(16) : icon.share(16)} ${N > 1 ? T('vmBtnGroup', { i: i + 1, m }) : T('vmBtn', { m })}</button>`; }).join('')}</div><p class="muted afi-help">${T('vmTip')}</p><button type="button" class="btn b-link" data-vc="zip">${T('vmZip')}</button>`}</section>`; };
    const end = () => { stop = true; el.remove(); document.removeEventListener('keydown', key, true); window.removeEventListener('hashchange', end); };
    const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); end(); } };
    el.addEventListener('click', async (e) => { if (e.target === el) return end(); const b = e.target.closest('[data-vc],[data-vcg]'); if (!b) return; e.stopPropagation();
      if (b.dataset.vc === 'x') return end(); if (b.dataset.vc === 'zip') { A.busyBtn(saveAll(G, club).then(() => sent(G)), b); return; }
      const i = +b.dataset.vcg, S = G.slice(i * PER, i * PER + PER), text = S.map((g) => F.show(g.c) + '  ' + F.link(g.c)).join('\n'); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(() => {});
      try { await navigator.share({ files: files.slice(i * PER, i * PER + PER) }); sentG.add(i); sent(S); paint(); } catch (er) { if (!er || er.name !== 'AbortError') A.toast('Máy này không mở được bảng chia sẻ. Bạn bấm tải cả loạt về rồi gửi nhé.', { type: 'warn' }); } });
    document.addEventListener('keydown', key, true); window.addEventListener('hashchange', end); document.body.appendChild(el); paint(); el.querySelector('.dlg').focus({ preventScroll: true });
    try { for (const g of G) { if (stop) return; files.push(new File([await blobOf(g, club)], fname(g), { type: 'image/png' })); if (!stop) paint(); } } catch (e) { err = true; paint(); }
  };
  A.voucher = { draw, blobOf, open, saveAll, canMany, openMany };
})(window.App);

/* Quản trị web › Tài trợ thành viên (docs/luong/tai-tro.md). Chỉ vai trò Quản trị.
   Trang: tai-tro (Câu lạc bộ, tai-tro/<mã> chi tiết, tai-tro/them), tai-tro-nguoi (Trưởng nhóm), tai-tro-dot (Đợt tài trợ), tai-tro-ma (Mã), tai-tro-cai-dat. Chữ và đường dẫn là trang ô chữ thường trong admin.js.
   Dữ liệu nằm ở máy chủ (server/tai-tro.js), lưu là có hiệu lực ngay, không qua Xuất bản.
   admin.js gọi window.ITTS_TT.view(id, sub) để vẽ và gắn ITTS_TT.host = { api, draw, at() }. Nút của phần này dùng data-tta, ô nhập data-ttf, form data-ttform. */
(function () {
  const A = window.App, F = A.afi, { esc, icon } = A, T = window.ITTS_TT = { host: null };
  const X = { d: null, err: '', busy: false, at: 0, f: null, tok: null, st: 'all', t: '', q: '', rec: {}, log: null };
  const now = () => (X.d && X.d.now) || Date.now(), dmy = F.dmy, day = (s) => (s ? s.split('-').reverse().join('/') : ''), clone = (o) => JSON.parse(JSON.stringify(o));
  const draw = () => T.host.draw(), at = () => T.host.at(), on = () => /^tai-tro(?!-chu)/.test(at()[0]), go = (h) => { X.f = null; if (location.hash === '#/' + h) draw(); else location.hash = '#/' + h; };
  const by = (k, id) => (X.d[k] || []).find((x) => x.id === id) || {}, live = (a) => a.from <= now() && (!a.to || a.to > now());
  const errTx = (r) => (/\s/.test(r.error || '') ? r.error : 'Chưa kết nối được máy chủ, thay đổi chưa được lưu. Bạn thử lại nhé.');

  /* ---------- Máy chủ ---------- */
  const send = (act, p) => { X.busy = true; return T.host.api('/tai-tro/quan-tri', { method: 'POST', body: Object.assign({ act }, p) }).catch((e) => ({ ok: false, error: e.message })).then((r) => { X.busy = false; X.at = Date.now(); if (r.ok && r.leads) { X.d = r; X.err = ''; X.log = null; } else if (!r.ok && !X.d) X.err = errTx(r); return r; }); };
  const load = (force) => { if (X.busy || (!force && X.d && Date.now() - X.at < 60000) || (X.err && !force)) return; send('admin').then(() => on() && !X.f && draw()); };
  /* Bấm một nút: gọi máy chủ, báo kết quả, vẽ lại */
  const act = (b, name, p, done) => A.busyBtn(send(name, p).then((r) => { if (r.ok) A.toast(done, 'ok'); else A.toast(errTx(r), { type: 'err' }); if (r.ok) draw(); return r; }), b);
  const ask = (title, text, ok) => A.dialog({ title: esc(title), html: `<p class="muted">${esc(text)}</p>`, ok, cancel: 'Hủy', cls: 'dlg-sm' });

  /* ---------- Mảnh dùng chung ---------- */
  const head = (t, s, btn) => `<div class="qt-ph"><div><h1>${t}</h1>${s ? `<p class="qt-mute">${s}</p>` : ''}</div>${btn ? `<div class="qt-ra">${btn}</div>` : ''}</div>`;
  const btn = (a, t, o) => { o = o || {}; return `<button type="${o.sub ? 'submit' : 'button'}" class="qt-btn ${o.c || 'ghost'}"${a ? ` data-tta="${a}"` : ''}${Object.keys(o.d || {}).map((k) => ` data-${k}="${esc(o.d[k])}"`).join('')}>${o.i ? icon[o.i](16) + ' ' : ''}${esc(t)}</button>`; };
  const link = (h, t, c, i) => `<a class="qt-btn ${c || 'ghost'}" href="#/${h}">${i ? icon[i](16) + ' ' : ''}${esc(t)}</a>`;
  const tag = (c, t) => `<span class="tag er-t-${c}">${esc(t)}</span>`;
  const V = () => X.f.v, fld = (k, label, o) => { o = o || {}; const v = k.split('.').reduce((a, b) => (a == null ? a : a[b]), V()), id = 'tt-' + k.replace(/\W/g, '-');
    const inner = o.sel ? `<select id="${id}" class="qt-in" data-ttf="${k}" data-re>${o.sel.map(([a, b]) => `<option value="${esc(a)}"${String(v == null ? '' : v) === String(a) ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>` : `<input id="${id}" class="qt-in" data-ttf="${k}" value="${esc(v == null ? '' : v)}" autocomplete="off" ${o.a || ''}>`;
    return `<div class="qt-f"><label for="${id}">${esc(label)}</label>${inner}${o.h ? `<small class="qt-mute" data-tth="${k}">${esc(o.h)}</small>` : ''}</div>`; };
  const sw = (k, t) => `<label class="qt-sw"><input type="checkbox" data-ttf="${k}"${V()[k] !== false && V()[k] ? ' checked' : ''}><i></i><span>${esc(t)}</span></label>`;
  const ck = (k, v, t, dis) => `<label class="afa-ck"><input type="checkbox" data-ttl="${k}" value="${esc(v)}"${(V()[k] || []).includes(v) ? ' checked' : ''}${dis ? ' disabled' : ''}> ${esc(t)}</label>`;
  const chip = (k, v, t) => `<button type="button" class="qt-chip" aria-pressed="${String(V()[k]) === String(v)}" data-tta="set" data-k="${k}" data-v="${v}">${esc(t)}</button>`;
  const more = (inner) => `<details class="afa-more" data-ttmore${X.f.more ? ' open' : ''}><summary>Tùy chọn thêm</summary>${inner}</details>`;
  const form = (kind, title, body, ok, extra) => `<form class="qt-card afa-form" novalidate data-ttform="${kind}">${title ? `<h2>${esc(title)}</h2>` : ''}${body}${X.f.err ? `<p class="tt-err" role="alert">${esc(X.f.err)}</p>` : ''}<div class="qt-ra afa-act">${btn('', ok, { c: 'pri', sub: 1 })}${btn('cancel', 'Hủy')}${extra || ''}</div></form>`;
  const bar = (act1, wait, tot) => { const w = (n) => Math.min(100, n / Math.max(1, tot, act1 + wait) * 100); return `<span class="afa-bar" aria-hidden="true"><i style="width:${w(act1)}%"></i><i class="w" style="width:${w(wait)}%"></i></span>`; };
  /* Số mã đang tính suất: đã kích hoạt và đã phát mà chưa dùng */
  const cnt = (G) => { const a = G.filter((g) => g.st === 'act').length, w = G.filter((g) => /^(new|claim)$/.test(g.st)).length; return { a, w, n: a + w }; };
  const DOT = () => X.d.progs, isDemo = (t) => X.d.demo.some((d) => d.id === t), fits = (p, c) => (p.ts.length ? p.ts.includes(c.t) : !isDemo(c.t));
  const leadsOf = (c) => X.d.pc.filter((a) => a.c === c.id && live(a)).map((a) => ({ a, l: by('leads', a.l) })), clubsOf = (l) => X.d.pc.filter((a) => a.l === l.id && live(a)).map((a) => by('clb', a.c));
  const sumCap = (l, P) => P.reduce((n, p) => n + (l.caps[p.id] || 0), 0), sumUsed = (l, P) => P.reduce((n, p) => n + (l.used[p.id] || 0), 0);
  const dotTx = (p) => { const E = X.d.exams, L = p.cids.filter((c) => E.includes(c.replace(/^lt-/, '').split('-')[0].toUpperCase())), C = L.length ? L : p.cids; return `${F.what({ cids: C, one: p.pick === 'one', pct: p.pct })} · ${p.pct >= 100 ? 'đã gồm học phí' : 'giảm ' + p.pct + '%'} · ${p.months} tháng${(p.add || []).length ? ' · kèm ' + F.addTx(p.add) : ''}`; };
  /* ---------- Gói: khóa theo cấp, số tháng, add-on và giá trị từng món (anh dặn 30/12/2026) ----------
     Form giữ add-on ở V().ad = { md: { n, gia, tay } }; tay: người dùng tự gõ giá trị thì đổi số lượng không ghi đè */
  const BAN = () => ((window.ITTS_WEB || {}).D || {}).ban || {}, ADT = { md: ['Ngày Mentor', 'ngày'], mm: ['Tháng Mentor', 'tháng'], m1: ['Mentor 1-1', 'buổi'], g1: ['Giáo viên 1-1', 'buổi'] };
  const so = (t) => +String(t).replace(/\D/g, '') || 0, cham = (n) => (+n ? (+n).toLocaleString('vi-VN') : '');
  const giaBang = (k, n) => { n = Math.floor(+n || 0); if (n < 1) return 0; const B = BAN(), U = (B.units || {})[k === 'md' ? 'day' : 'month'], tr = (v) => Math.round(v / 1000) * 1000; if (/1$/.test(k)) return A.k1Gia ? tr(A.k1Gia(B.tutor || {}, k === 'm1' ? 'mentor' : 'gv', n)) : 0; if (!U) return 0; const m = A.unitMax(U); return n <= m ? A.unitPrice(U, n) : tr(A.unitPrice(U, m) / m * n); };
  const adOf = (L) => Object.fromEntries(Object.keys(ADT).map((k) => { const x = (L || []).find((y) => y.k === k); return [k, x ? { n: x.n, gia: x.gia, tay: x.gia !== giaBang(k, x.n) } : { n: '', gia: '', tay: false }]; }));
  const addOfV = (v) => Object.keys(ADT).map((k) => ({ k, n: Math.floor(+v.ad[k].n || 0), gia: Math.max(0, Math.floor(+v.ad[k].gia || 0)) })).filter((x) => x.n > 0);
  const goiTx = (g) => `${F.capOf(g.cids)} · ${g.months} tháng`, tong = (g) => F.giaApp(g) + F.giaAdd(g.add);
  const tongTx = (v) => { const add = addOfV(v), a = F.giaApp({ cids: v.cids, months: v.months, pct: v.pct, one: v.pick === 'one' }), b = F.giaAdd(add); return `Giá trị mỗi suất: ${A.money(a + b)}` + (b ? ` (app ${A.money(a)}, kèm theo ${A.money(b)})` : ''); };
  const adRows = (v) => `<fieldset class="afa-cs"><legend>Kèm theo</legend><div class="tt-col tt-ad"><div class="tt-adh" aria-hidden="true"><span></span><span>Số lượng</span><span>Giá trị (đ)</span></div>${Object.keys(ADT).map((k) => `<div class="tt-adr"><span id="tt-l-${k}">${ADT[k][0]}</span><label class="afa-num"><input class="qt-in" type="number" min="0" inputmode="numeric" placeholder="0" data-ttf="ad.${k}.n" value="${esc(v.ad[k].n || '')}" aria-labelledby="tt-l-${k}"> ${ADT[k][1]}</label><input class="qt-in" type="text" inputmode="numeric" autocomplete="off" placeholder="0" data-ttf="ad.${k}.gia" value="${v.ad[k].n ? cham(v.ad[k].gia) : ''}" aria-label="Giá trị ${ADT[k][0]}"></div>`).join('')}</div><p class="qt-help">Giá trị tự điền theo bảng giá hôm nay, sửa được.</p></fieldset><p class="tt-tong" id="tt-tong">${esc(tongTx(v))}</p>`;
  const caps = (v, ids, lock) => `<fieldset class="afa-cs"><legend>Cấp học</legend><div class="tt-col">${ids.map((id) => ck('cids', id, F.capOf([id]) + ': ' + F.names([id]), (lock || []).includes(id))).join('')}</div></fieldset>`;
  const thang = (v) => `<fieldset class="afa-cs"><legend>Thời gian học</legend><div class="qt-chips">${[3, 6, 12].map((m) => chip('months', m, m + ' tháng')).join('')}<label class="afa-num"><input class="qt-in" type="number" min="1" max="36" data-ttf="months" value="${esc(v.months)}" aria-label="Số tháng học"> tháng</label></div></fieldset>`;
  /* Bảng từng món và giá trị trong popup của mã */
  const bangGia = (g) => { const L = [[`${F.capOf(g.cids)}: ${F.what(g)}, ${g.months} tháng${g.pct < 100 ? ', giảm ' + g.pct + '%' : ''}`, F.giaApp(g)], ...(g.add || []).map((x) => [F.addTen(x), x.gia])]; return `<h3 class="tt-h3">Gói học</h3><dl class="afa-dl tt-gia">${L.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${A.money(v)}</dd></div>`).join('')}<div class="t"><dt>Tổng giá trị</dt><dd>${A.money(tong(g))}</dd></div></dl>`; };
  /* Trang Quản lý học viên của admin app: mở đúng người theo số điện thoại */
  const hvLink = (ph) => String(F.data.appUrl || '').replace(/[?#].*$/, '').replace(/\/*$/, '/') + 'admin/hoc-vien#sdt=' + encodeURIComponent(ph);
  const dotTag = (p) => (!p.shut ? tag('grn', 'Đang chạy') : !p.on ? tag('gray', 'Tạm dừng') : /kết thúc/.test(p.shut) ? tag('gray', 'Đã kết thúc') : /không tặng/.test(p.shut) ? tag('gray', 'Đã dừng') : tag('amb', 'Chưa bắt đầu'));

  /* ---------- Mã đăng nhập của trưởng nhóm ---------- */
  const tokMsg = (l, t) => { const C = clubsOf(l), p = DOT().find((q) => !q.shut && l.caps[q.id] > 0); return F.leadMsg(l, t, C.map((c) => c.name).join(', ') || 'nhóm của bạn', p, p ? l.caps[p.id] : 0); };
  const tokCard = () => { const l = X.tok && by('leads', X.tok.id); if (!l || !l.id) return '';
    return `<section class="qt-card afa-tc" id="tt-tok" role="status"><h2>Gửi mã cho ${esc(l.name)}</h2><p class="qt-mute">${l.mo ? 'Mã này đang hiện ở nút điền nhanh trên trang, ai mở trang cũng bấm được. Trước khi dùng thật, bạn tạo mã mới: mã này hết dùng và nút tự mất.' : 'Chép lời nhắn rồi gửi riêng qua Zalo.'}${l.tok ? '' : ' Đóng khung này rồi thì không xem lại được mã, phải tạo mã mới.'}</p><pre class="afa-msg">${esc(tokMsg(l, X.tok.t))}</pre><div class="qt-ra afa-act">${btn('copytok', 'Chép lời nhắn', { c: 'pri', i: 'copy' })}${l.phone ? `<a class="qt-btn ghost" target="_blank" rel="noopener" href="https://zalo.me/${esc(l.phone)}">Mở Zalo</a>` : ''}${btn('aslead', 'Mở trang trưởng nhóm')}${l.mo ? btn('newtok', 'Tạo mã mới', { d: { id: l.id } }) : ''}${btn('tokok', 'Đóng')}</div></section>`; };

  /* ---------- Câu lạc bộ ---------- */
  const isP = (c) => !!by('truong', c.t).tt; /* đơn vị The Tutors: gọi là phòng, không phải câu lạc bộ */
  const clubRow = (c) => { const L = leadsOf(c), n = cnt(X.d.grants.filter((g) => g.cl === c.id));
    return `<tr><td data-l="${isP(c) ? 'Phòng' : 'Câu lạc bộ'}"><a class="tt-name" href="#/tai-tro/${esc(c.id)}">${esc(c.name)}</a>${c.on ? '' : ' ' + tag('gray', 'Tạm ngừng')}</td><td data-l="${isP(c) ? 'Người lấy mã' : 'Trưởng nhóm'}">${L.length ? L.map(({ l }) => { const k = clubsOf(l).length; return `<span>${esc(l.name)}${k > 1 ? ` <small class="qt-mute">phụ trách ${k} nơi</small>` : ''}</span>`; }).join('<br>') : tag('amb', 'Chưa có')}</td><td data-l="Đã phát"><b>${n.n}</b> mã<br><small class="qt-mute">${n.a} đã kích hoạt</small></td><td class="act">${link('tai-tro/' + c.id, 'Mở', 'ghost sm')}</td></tr>`; };
  const school = (t) => { const C = X.d.clb.filter((c) => c.t === t.id), P = DOT().filter((p) => (p.ts.length ? p.ts.includes(t.id) : !isDemo(t.id))), ids = [...new Set(X.d.pc.filter((a) => live(a) && C.some((c) => c.id === a.c)).map((a) => a.l))], tot = ids.reduce((n, id) => n + sumCap(by('leads', id), P), 0), n = cnt(X.d.grants.filter((g) => C.some((c) => c.id === g.cl)));
    return `<section class="qt-card flush"><div class="qt-ch"><div><h2>${esc(t.name)}${isDemo(t.id) ? ' ' + tag('blu', 'Trường demo') : ''}${t.on ? '' : ' ' + tag('gray', 'Tạm ngừng')}</h2><p class="qt-mute">${C.length} ${t.tt ? 'phòng' : 'câu lạc bộ'} · đã phát ${n.n}${tot ? '/' + Math.max(tot, n.n) : ''} suất · ${n.a} đã kích hoạt</p></div><div class="qt-ra">${btn('school', t.tt ? 'Sửa tên' : 'Sửa trường', { c: 'ghost sm', d: { id: t.id } })}${btn('addclub', t.tt ? 'Thêm phòng' : 'Thêm câu lạc bộ', { c: 'ghost sm', d: { t: t.id } })}</div></div>
      ${C.length ? `<div class="qt-scroll"><table class="qt-tbl tt-tb tt-ct"><thead><tr><th>${t.tt ? 'Phòng' : 'Câu lạc bộ'}</th><th>${t.tt ? 'Người lấy mã' : 'Trưởng nhóm'}</th><th>Đã phát</th><th class="act"></th></tr></thead><tbody>${C.map(clubRow).join('')}</tbody></table></div>` : `<p class="afa-e">${t.tt ? 'Chưa có phòng nào.' : 'Trường này chưa có câu lạc bộ.'}</p>`}</section>`; };
  const pgClubs = () => { const D = X.d, real = D.truong.filter((t) => !isDemo(t.id)), demo = D.truong.filter((t) => isDemo(t.id)), n = cnt(D.grants), W = waitPay().length;
    return head('Câu lạc bộ, phòng', 'Mỗi nơi có người lấy mã để phát cho thành viên hoặc học viên.', btn('addclub', 'Thêm câu lạc bộ', { c: 'pri', i: 'plus' })) + tokCard()
      + (D.truong.length ? `<div class="qt-stats tt-stats">${[['Câu lạc bộ, phòng', D.clb.length], ['Mã đã phát', n.n], ['Đã kích hoạt', n.a], ['Chưa dùng', n.w]].map(([k, v]) => `<div class="qt-stat"><small>${k}</small><b>${v}</b></div>`).join('')}</div>` : '<section class="qt-card"><p>Chưa có câu lạc bộ nào. Bấm Thêm câu lạc bộ, nhập tên trường, trưởng nhóm và số suất là phát được mã.</p></section>')
      + (W ? `<section class="qt-card afa-mau"><div><b>${W} khoản chờ xác nhận tiền</b></div>${link('tai-tro-cai-dat', 'Xem')}</section>` : '') + real.concat(demo).map(school).join(''); };

  /* Thêm nhanh: trường, câu lạc bộ, trưởng nhóm, số suất trong một lần. Dùng cho cả thêm người thứ hai (c đã có) */
  const quickNew = (t, c) => { X.tok = null; X.f = { kind: 'nhanh', v: { t: t || (c ? by('clb', c).t : X.d.truong.filter((x) => !isDemo(x.id)).length ? '' : '+'), tname: '', c: c || '', cname: '', l: '', name: '', phone: '', p: '', n: c ? '' : 20 } }; };
  const quickDots = () => { const v = V(), t = v.t && v.t !== '+' ? v.t : ''; return DOT().filter((p) => !p.shut && fits(p, { t })); };
  const nHint = () => { const v = V(), l = v.l ? by('leads', v.l) : null, p = by('progs', v.p || (quickDots()[0] || {}).id), had = l && p.id ? l.caps[p.id] || 0 : 0; return had ? `${l.name} đang có ${had} suất, còn ${had - (l.used[p.id] || 0)}. ${+v.n ? 'Thêm vào thành ' + (had + +v.n) : 'Để 0 thì dùng chung số suất đang có'}` : 'Mỗi thành viên dùng một suất'; };
  const quick = () => { const v = V(), D = X.d, P = quickDots(), fix = v.c && by('clb', v.c), tt = !!by('truong', fix ? fix.t : v.t).tt, inC = fix ? leadsOf(fix).map((x) => x.l.id) : [], L = D.leads.filter((l) => !inC.includes(l.id) && (!l.demo || l.demo === v.t));
    if (P.length && !P.some((p) => p.id === v.p)) v.p = P[0].id;
    return form('nhanh', '', `<div class="afa-fs">${fix ? '' : fld('t', 'Trường, đơn vị', { sel: [['', 'Chọn trường, đơn vị']].concat(D.truong.map((t) => [t.id, t.name]), [['+', 'Trường mới']]) }) + (v.t === '+' ? fld('tname', 'Tên trường', { a: 'placeholder="Ví dụ: Đại học A"' }) : '') + fld('cname', tt ? 'Tên phòng' : 'Tên câu lạc bộ hoặc hội', { a: tt ? 'placeholder="Ví dụ: Phòng Tư Vấn"' : 'placeholder="Ví dụ: Câu lạc bộ Tiếng Anh"', h: 'Thành viên thấy tên này trên voucher' })}
      ${L.length ? fld('l', tt ? 'Người lấy mã' : 'Trưởng nhóm', { sel: [['', 'Người mới']].concat(L.map((l) => [l.id, l.name + (clubsOf(l).length ? ' · ' + clubsOf(l).map((c) => c.name).join(', ') : '')])) }) : ''}
      ${v.l ? '' : `<div class="qt-grid">${fld('name', L.length ? 'Họ tên' : tt ? 'Họ tên người lấy mã' : 'Họ tên trưởng nhóm')}${fld('phone', 'Số điện thoại', { a: 'type="tel"' })}</div>`}
      ${P.length > 1 ? fld('p', 'Đợt tài trợ', { sel: P.map((p) => [p.id, p.name]) }) : ''}${fld('n', v.l ? 'Thêm bao nhiêu suất' : 'Số suất', { a: 'type="number" min="0" inputmode="numeric"', h: nHint() })}
      <p class="qt-mute tt-dotn">${P.length ? 'Mỗi suất: ' + esc(dotTx(by('progs', v.p))) : 'Mỗi suất: ' + esc(dotTx(newDot())) + '. Đổi ở mục Đợt tài trợ'}</p></div>`, fix ? (tt ? 'Thêm người lấy mã' : 'Thêm trưởng nhóm') : tt ? 'Thêm phòng' : 'Thêm câu lạc bộ'); };

  const personRow = ({ a, l }, c) => { const P = DOT().filter((p) => fits(p, c) && (l.caps[p.id] || l.used[p.id])), k = clubsOf(l).length;
    return `<li><div><b>${esc(l.name)}</b>${l.mo ? ' ' + tag('amb', 'Mã đang công khai') : ''}${l.on ? '' : ' ' + tag('gray', 'Tạm khóa')}<br><span class="qt-mute">${[l.phone, a.to ? 'phụ trách đến ' + dmy(a.to - 1) : ''].filter(Boolean).map(esc).join(' · ')}</span></div><div>${P.length ? P.map((p) => `<span><b>${l.used[p.id] || 0}</b>/${l.caps[p.id] || 0} suất${P.length > 1 ? ` <small class="qt-mute">${esc(p.name)}</small>` : ''}</span>`).join('<br>') : '<span class="qt-mute">Chưa có suất</span>'}${k > 1 ? `<br><small class="qt-mute">tính chung ${k} nơi</small>` : ''}</div>
      <div class="qt-ra">${btn('sendtok', 'Gửi mã đăng nhập', { c: 'ghost sm', d: { id: l.id } })}${link('tai-tro-nguoi/' + l.id, 'Sửa', 'ghost sm')}${btn('swap', 'Đổi người', { c: 'ghost sm', d: { id: a.id } })}</div></li>`; };
  const pgClub = (id) => { const c = by('clb', id); if (!c.id) return head('Không tìm thấy nơi này', 'Có thể đã được xóa.', link('tai-tro', 'Về danh sách', 'pri'));
    const t = by('truong', c.t), L = leadsOf(c), old = X.d.pc.filter((a) => a.c === c.id && a.to && a.to <= now()), G = X.d.grants.filter((g) => g.cl === c.id), P = DOT().filter((p) => fits(p, c) && !p.shut);
    if (X.f && X.f.kind === 'nhanh') return head(t.tt ? 'Thêm người lấy mã' : 'Thêm trưởng nhóm', esc(c.name + ' · ' + t.name)) + quick();
    if (X.f && X.f.kind === 'clb') return head(t.tt ? 'Sửa phòng' : 'Sửa câu lạc bộ', esc(t.name)) + clubForm(G);
    return head(esc(c.name) + (c.on ? '' : ' ' + tag('gray', 'Tạm ngừng')), esc(t.name), `${P.length ? btn('voucher', 'Xem thử voucher', { d: { id: c.id } }) : ''}${btn('editclub', 'Sửa', { i: 'edit' })}`) + tokCard()
      + `<section class="qt-card"><div class="qt-ch"><h2>${t.tt ? 'Người lấy mã' : 'Trưởng nhóm'}</h2>${btn('addlead', L.length ? 'Thêm người' : t.tt ? 'Thêm người lấy mã' : 'Thêm trưởng nhóm', { c: L.length ? 'ghost sm' : 'pri', d: { c: c.id } })}</div>${L.length ? `<ul class="tt-ppl">${L.map((x) => personRow(x, c)).join('')}</ul>` : '<p class="qt-mute">Chưa có ai phụ trách nên chưa lấy được mã.</p>'}${old.length ? `<details class="afa-more"><summary>Từng phụ trách (${old.length})</summary><ul class="qt-ul">${old.map((a) => `<li>${esc(by('leads', a.l).name || 'Người đã xóa')} <span class="qt-mute">${dmy(a.from)} đến ${dmy(a.to - 1)}</span></li>`).join('')}</ul></details>` : ''}</section>` + codes(G); };
  const clubForm = (G) => { const c = V(), P = DOT().filter((p) => fits(p, c));
    return form('clb', '', `<div class="afa-fs">${fld('name', isP(c) ? 'Tên phòng' : 'Tên câu lạc bộ hoặc hội')}${sw('on', 'Đang hoạt động')}</div>${more(`<div class="qt-grid">${P.map((p) => fld('caps.' + p.id, P.length > 1 ? 'Giới hạn mã: ' + p.name : isP(c) ? 'Giới hạn số mã của phòng' : 'Giới hạn số mã của câu lạc bộ', { a: 'type="number" min="0"', h: 'Để trống thì chỉ tính theo suất của người lấy mã' })).join('')}</div>`)}`, 'Lưu', G.length ? '' : btn('delclub', isP(c) ? 'Xóa phòng' : 'Xóa câu lạc bộ', { c: 'ghost danger afa-end' })); };

  /* ---------- Mã ---------- */
  const pst = (g) => F.tt(g, true);
  const FIL = [['all', 'Tất cả'], ['act', 'Đã kích hoạt'], ['new', 'Chưa kích hoạt'], ['claim', 'Chờ thanh toán'], ['hh', 'Hết hạn học'], ['exp', 'Hết hạn mã'], ['off', 'Đã thu hồi']], inF = (g, f) => f === 'all' || (f === 'hh' ? F.hetHoc(g) : g.st === f && !F.hetHoc(g));
  const when = (g) => (g.st === 'act' ? 'học đến ' + dmy(F.hocDen(g)) : g.st === 'off' ? dmy(g.offAt) : g.st === 'exp' ? dmy(g.until) : g.until ? 'dùng trước ' + dmy(g.until) : 'phát ' + dmy(g.at));
  const codes = (G, all) => { const Q = X.q.trim().toLowerCase(), M = G.filter((g) => inF(g, X.st) && (!Q || [g.n, g.ph, g.nt, F.show(g.c), by('clb', g.cl).name, by('leads', g.o).name].join(' ').toLowerCase().includes(Q))), P = A.pager('ttma', M, { admin: true, key: [at().join('/'), X.st, X.t, Q].join('|') }), many = new Set(G.map((g) => g.o)).size > 1;
    return `<section class="qt-card flush" data-pgl="ttma"><div class="qt-ch"><h2>${all ? G.length + ' mã' : 'Mã đã phát'}</h2>${G.length ? btn('csv', 'Tải danh sách', { c: 'ghost sm' }) : ''}</div>${!G.length ? `<p class="afa-e">Chưa có mã nào. Mã hiện ở đây khi có người lấy mã.</p>` : `<div class="afa-tools"><div class="qt-chips" role="group" aria-label="Lọc theo trạng thái">${FIL.filter(([k]) => k === 'all' || G.some((g) => inF(g, k))).map(([k, t]) => `<button type="button" class="qt-chip" aria-pressed="${X.st === k}" data-tta="fil" data-v="${k}">${t} <small>${G.filter((g) => inF(g, k)).length}</small></button>`).join('')}</div><label class="vh" for="tt-q">Tìm mã</label><input id="tt-q" class="qt-in" type="search" placeholder="Tìm mã, tên, số điện thoại" value="${esc(X.q)}" autocomplete="off"></div>
      <div class="qt-scroll"><table class="qt-tbl tt-tb tt-mt"><thead><tr><th>Mã</th><th>Người nhận</th>${all ? '<th>Câu lạc bộ, phòng</th>' : ''}${many ? '<th>Người lấy mã</th>' : ''}<th>Gói học</th><th>Trạng thái</th><th class="act"></th></tr></thead><tbody>${P.rows.map((g) => { const [c, t] = pst(g); return `<tr><td data-l="Mã"><b class="afa-cd">${F.show(g.c)}</b>${g.nt ? `<br><small class="qt-mute">${esc(g.nt)}</small>` : ''}</td><td data-l="Thành viên">${g.n || g.ph ? `${esc(g.n || g.ph)}${g.n && g.ph ? `<br><small class="qt-mute">${esc(g.ph)}</small>` : ''}` : '<span class="qt-mute">Chưa ai dùng</span>'}</td>${all ? `<td data-l="Câu lạc bộ, phòng">${esc(by('clb', g.cl).name || '')}<br><small class="qt-mute">${esc(by('truong', by('clb', g.cl).t).name || '')}</small></td>` : ''}${many ? `<td data-l="Người lấy mã">${esc(by('leads', g.o).name || '')}</td>` : ''}<td data-l="Gói học"><b>${esc(goiTx(g))}</b>${(g.add || []).length ? `<br><small>Kèm ${esc(F.addTx(g.add))}</small>` : ''}<br><small class="qt-mute">${A.money(tong(g))}</small></td><td data-l="Trạng thái">${tag(c, t)}<br><small class="qt-mute">${esc(when(g))}</small></td><td class="act">${btn('see', 'Chi tiết', { c: 'ghost sm', d: { id: g.id } })}</td></tr>`; }).join('') || '<tr><td colspan="7" class="qt-mute">Không có mã nào khớp.</td></tr>'}</tbody></table></div>${P.html}`}</section>`; };
  const pgCodes = () => { const C = X.d.clb.filter((c) => !X.t || c.t === X.t), G = X.d.grants.filter((g) => C.some((c) => c.id === g.cl)); shown = G;
    return head('Mã đã phát', X.d.total > X.d.grants.length ? `Đang hiện ${X.d.grants.length} mã mới nhất trên ${X.d.total} mã.` : '', X.d.truong.length > 1 ? `<label class="vh" for="ttfil-t">Trường</label><select id="ttfil-t" class="qt-in"><option value="">Mọi trường</option>${X.d.truong.map((t) => `<option value="${esc(t.id)}"${X.t === t.id ? ' selected' : ''}>${esc(t.name)}</option>`).join('')}</select>` : '') + codes(G, true); };
  /* Sửa gói của một mã. Đã có người nhận thì máy chủ chỉ cho thêm */
  const pgGoi = (id) => { const g = X.d.grants.find((x) => x.id === id); if (!g || /^(off|exp)$/.test(g.st)) return head('Không sửa được mã này', 'Mã đã thu hồi, hết hạn hoặc không còn.', link('tai-tro-ma', 'Về danh sách', 'pri'));
    if (!X.f || X.f.kind !== 'goi' || X.f.v.id !== id) X.f = { kind: 'goi', v: { id, cids: F.gom(g.cids), cu: F.gom(g.cids), months: g.months, pct: g.pct, pick: g.one ? 'one' : 'all', ad: adOf(g.add) } };
    const v = V(), da = /^(act|claim)$/.test(g.st) || !!g.held, phan = /^(act|claim)$/.test(g.st) && g.pct < 100, ids = F.gom(v.cu.concat(X.d.exams.map((e) => 'lt-' + e)));
    return head('Sửa gói ' + F.show(g.c), esc([g.n || g.ph || 'Chưa ai dùng', by('clb', g.cl).name].filter(Boolean).join(' · '))) + form('goi', '', `${phan ? `<p class="qt-mute tt-dan">Mã giảm ${g.pct}% đã có người nhận nên chỉ thêm được phần kèm theo. Muốn thêm khóa hay tháng thì cấp mã mới.</p>` : da ? '<p class="qt-mute tt-dan">Học viên đã nhận gói này nên chỉ thêm được. Muốn bớt thì thu hồi mã. Phần thêm vào tài khoản khi họ mở app.</p>' : ''}<div class="afa-fs">${phan ? `<p>${esc(F.capOf(v.cids) + ': ' + F.names(v.cids) + ', ' + g.months + ' tháng')}</p>` : caps(v, ids, da ? v.cu : []) + thang(v)}${adRows(v)}</div>`, 'Lưu'); };
  let shown = [];
  const see = (g, b) => { const D = X.d, c = by('clb', g.cl), who = g.n || g.ph || F.show(g.c), free = g.st === 'new' && !g.held, L = [[isP(c) ? 'Phòng' : 'Câu lạc bộ', c.name], [isP(c) ? 'Người lấy mã' : 'Trưởng nhóm', by('leads', g.o).name + (g.l !== g.o ? ' (' + (by('leads', g.l).name || 'người trước') + ' cấp)' : '')], ['Đợt', by('progs', g.p).name], ['Người nhận', g.n || 'Chưa ai dùng'], ['Số điện thoại', g.ph], ['Trạng thái', pst(g)[1]], ...F.mocs(g).filter((x) => !/^(Khóa học|Suất học|Kèm theo)$/.test(x[0])), ['Mã đơn', g.ord], ['Người thu hồi', g.offBy ? (g.offBy === 'lead' ? 'Trưởng nhóm' : 'Trung tâm') : ''], ['Ghi chú', g.nt]].filter((x) => x[1]);
    const dots = free ? D.clb.filter((k) => k.id !== c.id && k.on && fits(by('progs', g.p), k)) : [];
    A.dialog({ title: F.show(g.c), html: `${bangGia(g)}<h3 class="tt-h3">Thông tin mã</h3>${F.bang(L)}<div class="afa-da">${g.ph && /^(act|claim)$/.test(g.st) ? `<a class="btn b-o btn-sm" target="_blank" rel="noopener" href="${esc(hvLink(g.ph))}">Mở tài khoản</a>` : ''}${/^(off|exp)$/.test(g.st) ? '' : '<button type="button" class="btn b-o btn-sm" data-dlg="goi">Sửa gói</button>'}${free ? '<button type="button" class="btn b-o btn-sm" data-dlg="vc">Voucher</button>' : ''}${dots.length ? '<button type="button" class="btn b-o btn-sm" data-dlg="mv">Chuyển nơi khác</button>' : ''}${g.held || /^(act|claim)$/.test(g.st) ? '<button type="button" class="btn b-o btn-sm" data-dlg="dev">Đổi máy hoặc số</button>' : ''}${/^(off|exp)$/.test(g.st) ? '' : '<button type="button" class="btn b-o btn-sm" data-dlg="off">Thu hồi</button>'}<button type="button" class="btn b-o btn-sm" data-dlg="log">Nhật ký</button></div>`, cancel: 'Đóng', cls: 'tt-md' }).then((v) => {
      if (v === 'goi') go('tai-tro-ma/' + g.id);
      if (v === 'vc') A.voucher.open(g, full(c));
      if (v === 'log') send('nhatky', { code: g.c }).then((r) => A.dialog({ title: 'Nhật ký ' + F.show(g.c), html: r.ok ? `<ul class="qt-ul tt-log">${(r.rows || []).map(logRow).join('') || '<li>Chưa có gì.</li>'}</ul>` : `<p>${esc(errTx(r))}</p>`, cancel: 'Đóng', cls: 'dlg-sm' }));
      if (v === 'mv') A.dialog({ title: 'Chuyển sang nơi nào?', html: `<div class="field"><label for="tt-mv">Mã giữ nguyên, chỉ đổi tên trên voucher</label><select id="tt-mv" name="c">${dots.map((k) => `<option value="${esc(k.id)}">${esc(k.name)}</option>`).join('')}</select></div>`, ok: 'Chuyển', cancel: 'Hủy', values: true, cls: 'dlg-sm' }).then((r) => r && r._ && act(b, 'doi', { ids: g.id, clb: r.c }, 'Đã chuyển mã'));
      if (v === 'off') ask('Thu hồi mã này?', g.st === 'act' ? `${who} đang học. Khóa được tài trợ đóng khi họ mở app lần tới, phần tự mua vẫn giữ. Suất trả lại cho trưởng nhóm.` : 'Mã hết dùng ngay. Suất trả lại cho trưởng nhóm.', 'Thu hồi').then((ok) => ok && act(b, 'revoke', { id: g.id }, 'Đã thu hồi mã'));
      if (v === 'dev') A.dialog({ title: 'Đổi máy hoặc đổi số?', html: `<p class="muted">Máy cũ đóng khóa này. ${esc(who)} mở lại link kích hoạt trên máy mới để học tiếp, hạn học không đổi.</p><label class="afa-ck"><input type="checkbox" name="ph" value="1"> Gỡ cả số điện thoại (khi gõ nhầm số)</label>`, ok: 'Đồng ý', cancel: 'Hủy', values: true, cls: 'dlg-sm' }).then((r) => r && r._ && act(b, 'resetdev', { id: g.id, ph: r.ph || '' }, 'Đã cho mở trên máy khác')); }); };
  const full = (c) => { const s = (by('truong', c.t).name || '').replace(/^(Trường )?Đại học /i, 'ĐH '); return !s || c.name.includes(s) ? c.name : c.name + ' - ' + s; };

  /* ---------- Trưởng nhóm ---------- */
  const pgLeads = (id) => { const D = X.d;
    if (id) { const l = by('leads', id); if (!l.id) return head('Không tìm thấy người này', '', link('tai-tro-nguoi', 'Về danh sách', 'pri')); if (!X.f || X.f.kind !== 'lead' || X.f.v.id !== id) { const ends = {}; D.pc.filter((a) => a.l === id && live(a)).forEach((a) => { ends[a.c] = a.to ? new Date(a.to - 1 + 7 * 36e5).toISOString().slice(0, 10) : ''; }); X.f = { kind: 'lead', v: Object.assign(clone(l), { cls: clubsOf(l).map((c) => c.id), ends }) }; } return head(esc(l.name), '', btn('sendtok', 'Gửi mã đăng nhập', { d: { id } })) + tokCard() + leadForm(l) + vids(l); }
    const L = D.leads.slice().sort((a, b) => clubsOf(b).length - clubsOf(a).length);
    return head('Trưởng nhóm', 'Suất tính theo người. Ai phụ trách nhiều nơi thì dùng chung số suất của mình. Thêm người thứ hai cho một nơi thì bấm vào tên nơi đó.', btn('addclub', 'Thêm câu lạc bộ', { c: 'pri', i: 'plus' })) + tokCard() + (L.length ? `<section class="qt-card flush"><div class="qt-scroll"><table class="qt-tbl tt-tb tt-ct"><thead><tr><th>Người lấy mã</th><th>Phụ trách</th><th>Đã phát</th><th class="act"></th></tr></thead><tbody>${L.map((l) => { const C = clubsOf(l), P = D.progs; return `<tr><td data-l="Trưởng nhóm"><a class="tt-name" href="#/tai-tro-nguoi/${esc(l.id)}">${esc(l.name)}</a>${l.on ? '' : ' ' + tag('gray', 'Tạm khóa')}${l.phone ? `<br><small class="qt-mute">${esc(l.phone)}</small>` : ''}</td><td data-l="Phụ trách">${C.length ? C.map((c) => esc(full(c))).join('<br>') : '<span class="qt-mute">Đã nghỉ</span>'}</td><td data-l="Đã phát"><b>${sumUsed(l, P)}</b>/${sumCap(l, P)} suất</td><td class="act">${link('tai-tro-nguoi/' + l.id, 'Sửa', 'ghost sm')}</td></tr>`; }).join('')}</tbody></table></div></section>` : '<section class="qt-card"><p>Chưa có trưởng nhóm nào.</p></section>'); };
  const leadForm = (l) => { const v = V(), D = X.d, mine = D.clb.filter((c) => v.cls.includes(c.id)), C = D.clb.filter((c) => !l.demo || c.t === l.demo), P = D.progs.filter((p) => l.used[p.id] || l.caps[p.id] || mine.some((c) => fits(p, c))), freeN = D.grants.filter((g) => g.o === l.id && g.st === 'new' && !g.held).length;
    return form('lead', '', `<div class="qt-grid">${fld('name', 'Họ tên')}${fld('phone', 'Số điện thoại', { a: 'type="tel"' })}</div><fieldset class="afa-cs"><legend>Phụ trách</legend><div class="tt-col">${C.filter((c) => mine.includes(c) || C.length <= 6).map((c) => ck('cls', c.id, full(c))).join('')}</div>${C.length > 6 && C.length > mine.length ? `<select class="qt-in tt-add" data-ttadd aria-label="Thêm nơi phụ trách"><option value="">Thêm nơi phụ trách…</option>${C.filter((c) => !mine.includes(c)).map((c) => `<option value="${esc(c.id)}">${esc(full(c))}</option>`).join('')}</select>` : ''}</fieldset>
      <fieldset class="afa-cs"><legend>Số suất</legend>${P.length ? `<div class="qt-grid">${P.map((p) => fld('caps.' + p.id, p.name, { a: 'type="number" min="0" inputmode="numeric"', h: `Đã phát ${l.used[p.id] || 0}` })).join('')}</div>` : '<p class="qt-mute">Chưa có đợt tài trợ cho trường của người này.</p>'}</fieldset>${sw('on', 'Được lấy mã')}
      ${more(`<div class="qt-grid">${mine.filter((c) => c.id in v.ends).map((c) => fld('ends.' + c.id, 'Phụ trách ' + c.name + ' đến ngày', { a: 'type="date"', h: 'Để trống là không giới hạn' })).join('')}${fld('vn', 'Số video review cần gửi', { a: 'type="number" min="0" max="10"', h: '0 là không cần. Chưa gửi vẫn lấy mã được' })}${fld('vdue', 'Gửi video trước ngày', { a: 'type="date"', h: 'Để trống là không hạn' })}</div>`)}`, 'Lưu', (freeN ? btn('leadoff', `Thu hồi ${freeN} mã chưa dùng`, { c: 'ghost danger afa-end', d: { id: l.id } }) : '') + (l.all ? '' : btn('dellead', 'Xóa', { c: 'ghost danger' + (freeN ? '' : ' afa-end'), d: { id: l.id } }))); };
  const VST = { new: ['amb', 'Chờ xem'], ok: ['grn', 'Đã duyệt'], no: ['gray', 'Cần quay lại'] };
  const vids = (l) => { const L = l.vids || []; return L.length ? `<section class="qt-card"><h2>Video review</h2><ul class="tt-ppl">${L.map((x) => `<li><div><a href="${esc(x.u)}" target="_blank" rel="noopener noreferrer">${esc(x.u.replace(/^https:\/\/(www\.)?/i, '').slice(0, 60))}</a><br><small class="qt-mute">gửi ${dmy(x.at)}, đã đồng ý cho dùng${x.why ? ' · ' + esc(x.why) : ''}</small></div><div>${tag(...VST[x.st])}</div><div class="qt-ra">${x.st === 'ok' ? '' : btn('vid', 'Duyệt', { c: 'ghost sm', d: { id: l.id, vid: x.id, v: 'ok' } })}${x.st === 'no' ? '' : btn('vid', 'Cần quay lại', { c: 'ghost sm', d: { id: l.id, vid: x.id, v: 'no' } })}</div></li>`).join('')}</ul></section>` : ''; };

  /* ---------- Đợt tài trợ ---------- */
  const newDot = () => { const E = X.d.exams; return { name: 'Đợt ' + (DOT().filter((p) => !p.ts.some(isDemo)).length + 1), on: true, ts: [], pct: 100, cids: F.gom(E.map((e) => 'lt-' + e)), pick: F.gom(E.map((e) => 'lt-' + e)).length > 1 ? 'one' : 'all', months: 6, codeDays: 30, devs: 3, cap: 0, from: '', to: '', note: '' }; };
  const pgDots = (id) => { const D = X.d;
    if (id) { const p = by('progs', id); if (id !== 'moi' && !p.id) return head('Không tìm thấy đợt này', '', link('tai-tro-dot', 'Về danh sách', 'pri')); if (!X.f || X.f.kind !== 'prog' || (X.f.v.id || 'moi') !== id) X.f = { kind: 'prog', v: id === 'moi' ? Object.assign(newDot(), { copy: '', ad: adOf([]) }) : Object.assign(clone(p), { ad: adOf(p.add) }) }; return head(id === 'moi' ? 'Thêm đợt tài trợ' : esc(p.name)) + dotForm(p); }
    return head('Đợt tài trợ', 'Mỗi đợt có khóa học, thời gian và mức học phí riêng.', link('tai-tro-dot/moi', 'Thêm đợt', 'pri', 'plus')) + (D.progs.length ? `<div class="qt-mods">${D.progs.map((p) => { const n = cnt(D.grants.filter((g) => g.p === p.id)), tot = +p.cap || D.leads.reduce((s, l) => s + (l.caps[p.id] || 0), 0); return `<a class="qt-card qt-link afa-pc" href="#/tai-tro-dot/${esc(p.id)}"><div><div class="afa-pt"><h3>${esc(p.name)}</h3>${dotTag(p)}</div><p class="qt-mute">${esc(p.ts.length ? p.ts.map((t) => by('truong', t).name).join(', ') : 'Mọi trường')}</p><p class="afa-pn"><span class="n"><b>${n.n}</b>/${tot} suất đã phát</span><span>${n.a} đã kích hoạt</span></p>${bar(n.a, n.w, tot)}<p class="qt-mute">${esc(dotTx(p))}${p.to ? ' · đến ' + day(p.to) : ''}</p><p class="qt-mute">Giá trị mỗi suất ${A.money(tong({ cids: p.cids, months: p.months, pct: p.pct, one: p.pick === 'one', add: p.add }))}</p></div></a>`; }).join('')}</div>` : '<section class="qt-card"><p>Chưa có đợt nào. Khi bạn thêm câu lạc bộ đầu tiên, đợt đầu được tạo sẵn.</p></section>'); };
  const priceLine = (v) => { if (!(+v.pct >= 1 && +v.pct <= 99)) return 'Mức giảm từ 1 đến 99%.'; return 'Thành viên trả: ' + F.units({ cids: v.cids, pct: +v.pct }).map((u) => { const r = F.priceOf(u, v); return `${u.name} ${A.money(r.price)} (giá gốc ${A.money(r.full)})`; }).join(' · '); };
  const dotForm = (p) => { const v = V(); v.cids = F.gom(v.cids); const D = X.d, has = p.id && D.grants.some((g) => g.p === p.id), full1 = +v.pct >= 100, old = D.progs.filter((q) => q.id !== p.id && !q.ts.some(isDemo));
    return form('prog', '', `${has ? '<p class="qt-mute tt-dan">Mã đã có người nhận giữ gói cũ. Mã chưa ai nhận thì khi lưu bạn chọn đổi theo hay không.</p>' : ''}<div class="afa-fs">${fld('name', 'Tên đợt')}
      ${caps(v, F.gom(D.exams.map((e) => 'lt-' + e)))}
      ${v.cids.length > 1 ? `<fieldset class="afa-cs"><legend>Mỗi thành viên được học</legend><div class="qt-chips">${chip('pick', 'one', 'Tự chọn một')}${chip('pick', 'all', 'Tất cả')}</div></fieldset>` : ''}
      ${thang(v)}
      <fieldset class="afa-cs"><legend>Học phí</legend><div class="qt-chips"><button type="button" class="qt-chip" aria-pressed="${full1}" data-tta="set" data-k="pct" data-v="100">Tài trợ toàn bộ</button><button type="button" class="qt-chip" aria-pressed="${!full1}" data-tta="set" data-k="pct" data-v="50">Giảm một phần</button>${full1 ? '' : `<label class="afa-num">Giảm <input class="qt-in" type="number" min="1" max="99" data-ttf="pct" value="${esc(v.pct)}" aria-label="Giảm bao nhiêu phần trăm"> %</label>`}</div>${full1 ? '' : `<p class="qt-help" id="tt-price">${esc(priceLine(v))}</p>`}</fieldset>
      ${adRows(v)}
      ${D.truong.length ? `<fieldset class="afa-cs"><legend>Dành cho trường</legend><div class="tt-col">${D.truong.map((t) => ck('ts', t.id, t.name)).join('')}</div><p class="qt-help">Không chọn trường nào thì mọi trường đều dùng được, trừ trường demo.</p></fieldset>` : ''}
      ${!p.id && old.length ? fld('copy', 'Số suất của trưởng nhóm', { sel: [['', 'Nhập lại từ đầu']].concat(old.map((q) => [q.id, 'Chép từ ' + q.name])) }) : ''}${sw('on', 'Đang chạy')}</div>
      ${more(`<div class="qt-grid">${fld('codeDays', 'Mã dùng được trong bao nhiêu ngày', { a: 'type="number" min="0" max="365"', h: 'Quá hạn mà chưa dùng thì suất trả lại. 0 là không hạn' })}${fld('cap', 'Tổng số suất của cả đợt', { a: 'type="number" min="0"', h: '0 là cộng suất của các trưởng nhóm' })}${fld('from', 'Bắt đầu từ ngày', { a: 'type="date"', h: 'Để trống là bắt đầu ngay' })}${fld('to', 'Kết thúc ngày', { a: 'type="date"', h: 'Sau ngày này mã chưa dùng hết hạn' })}${fld('devs', 'Mỗi thành viên học trên mấy máy', { a: 'type="number" min="1" max="5"' })}${fld('note', 'Lời nhắn trên trang nhận voucher')}</div>`)}`, 'Lưu', p.id && !p.all ? btn('deldot', 'Xóa đợt', { c: 'ghost danger afa-end', d: { id: p.id } }) : ''); };

  /* ---------- Cài đặt ---------- */
  const waitPay = () => X.d.grants.filter((g) => g.paidAt && g.pct < 100 && !g.recAt);
  const LOG = { truong: 'Lưu trường', 'truong-xoa': 'Xóa trường', clb: 'Lưu câu lạc bộ, phòng', 'clb-xoa': 'Xóa câu lạc bộ, phòng', 'phan-cong': 'Giao phụ trách', 'phan-cong-ket-thuc': 'Ngừng phụ trách', 'phan-cong-ngay': 'Đổi ngày phụ trách', tran: 'Đổi số suất', 'ban-giao': 'Đổi người phụ trách', dot: 'Lưu đợt', 'dot-xoa': 'Xóa đợt', 'ky-thi': 'Đổi kỳ thi được cấp suất', 'demo-xoa': 'Xóa trường demo', 'demo-tao': 'Tạo trường demo', nhom: 'Lưu trưởng nhóm', 'nhom-xoa': 'Xóa trưởng nhóm', 'doi-ma-tn': 'Tạo mã đăng nhập mới', 'nhan-tien': 'Xác nhận tiền', 'duyet-video': 'Xem video', 'doi-goi': 'Sửa gói', 'thu-hoi': 'Thu hồi mã', 'go-so': 'Gỡ số điện thoại', 'doi-may': 'Đổi máy', 'chuyen-clb': 'Chuyển nơi khác', 'lay-ma': 'Lấy mã', 'giu-cho': 'Nhập số trên web', 'kich-hoat': 'Kích hoạt trên app', 'da-tra-tien': 'Đã thanh toán', 'nhap-cu': 'Nhập dữ liệu cũ' };
  /* Dòng nhật ký: {luc, ai: "admin:tên" | "nhom:mã" | "tv" | ..., viec, clb, nhom, ma, ct} */
  const logRow = (x) => { const w = String(x.ai || ''), i = w.indexOf(':'), id = i < 0 ? w : w.slice(i + 1), who = by('leads', id).name || (/^admin/.test(w) ? id : /^tv|^mem/.test(w) ? 'người nhận mã' : ''), nh = x.nhom && by('leads', x.nhom).name; return `<li><span>${esc(LOG[x.viec] || x.viec)}${x.ct && x.ct.so && x.viec === 'lay-ma' ? ' (' + (+x.ct.so || 0) + ')' : ''}${x.ma ? ' ' + F.show(x.ma) : ''}${x.clb && by('clb', x.clb).name ? ' · ' + esc(by('clb', x.clb).name) : ''}${nh && nh !== who ? ' · ' + esc(nh) : ''}</span> <small class="qt-mute">${esc(new Date(x.luc).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }))}${who ? ' · ' + esc(who) : ''}</small></li>`; };
  const pgSet = () => { const D = X.d, W = waitPay(), E = X.ex || D.exams, ALL = Object.keys(F.data.paths || {}); if (!X.log) { X.log = { L: [], busy: 1 }; send('nhatky', {}).then((r) => { X.log = { L: r.rows || [] }; if (at()[0] === 'tai-tro-cai-dat' && !X.f) draw(); }); }
    return head('Cài đặt tài trợ', '') + `<section class="qt-card afa-form"><h2>Kỳ thi được cấp suất</h2><div class="afa-part"><div>${ALL.map((e) => `<label class="afa-ck"><input type="checkbox" data-ttex="${e}"${E.includes(e) ? ' checked' : ''}> ${e}</label>`).join('')}</div></div><div class="qt-ra afa-act">${btn('exams', 'Lưu', { c: 'pri' })}</div></section>
      <section class="qt-card afa-form"><h2>Trường demo</h2><p class="qt-mute">Số liệu, tên người đều đặt ra. Xóa trước khi giới thiệu với trường thật.</p><ul class="tt-ppl">${D.demo.map((d) => `<li><div><b>${esc(d.name)}</b></div><div></div><div class="qt-ra">${d.on ? btn('demodel', 'Xóa', { c: 'ghost sm danger', d: { id: d.id } }) : btn('demonew', 'Tạo lại', { c: 'ghost sm', d: { id: d.id } })}</div></li>`).join('')}</ul></section>
      ${W.length ? `<section class="qt-card afa-form"><h2>Chờ xác nhận tiền</h2><ul class="tt-ppl">${W.map((g) => `<li><div><b>${esc(g.n || F.show(g.c))}</b><br><small class="qt-mute">${esc([g.ord, by('clb', g.cl).name].filter(Boolean).join(' · '))}</small></div><div><input class="qt-in" type="number" min="0" data-ttrec="${esc(g.id)}" value="${esc(X.rec[g.id] != null ? X.rec[g.id] : g.amt || '')}" aria-label="Số tiền đã nhận"></div><div class="qt-ra">${btn('recv', 'Đã nhận', { c: 'ghost sm', d: { id: g.id } })}${btn('norecv', 'Không nhận được', { c: 'ghost sm', d: { id: g.id } })}</div></li>`).join('')}</ul></section>` : ''}
      <section class="qt-card afa-form"><h2>Nhật ký</h2>${X.log.busy ? '<p class="qt-mute">Đang tải…</p>' : `<ul class="qt-ul tt-log">${X.log.L.slice(0, X.all ? 100 : 12).map(logRow).join('') || '<li>Chưa có gì.</li>'}</ul>${!X.all && X.log.L.length > 12 ? `<div class="qt-ra afa-act">${btn('alllog', 'Xem thêm')}</div>` : ''}`}</section>`; };

  /* ---------- Vẽ ---------- */
  T.view = (id, sub) => {
    load(); if (!X.d) return head('Tài trợ thành viên') + (X.err ? `<section class="qt-card"><p>${esc(X.err)}</p><div class="qt-ra afa-act">${btn('reload', 'Thử lại', { c: 'pri' })}</div></section>` : '<section class="qt-card"><p class="qt-help">Đang tải…</p></section>');
    const back = sub ? `<nav class="qt-crumb tt-crumb"><a href="#/${id}">${icon.prev(15)} ${{ 'tai-tro': 'Câu lạc bộ, phòng', 'tai-tro-nguoi': 'Trưởng nhóm', 'tai-tro-dot': 'Đợt tài trợ', 'tai-tro-ma': 'Mã đã phát' }[id] || ''}</a></nav>` : '';
    if (id === 'tai-tro' && sub === 'them') { if (!X.f || X.f.kind !== 'nhanh') quickNew(''); return back + head('Thêm câu lạc bộ') + quick(); }
    if (id === 'tai-tro') { if (sub) shown = X.d.grants.filter((g) => g.cl === sub); return back + (sub ? pgClub(sub) : pgClubs()); }
    return back + (id === 'tai-tro-nguoi' ? pgLeads(sub) : id === 'tai-tro-dot' ? pgDots(sub) : id === 'tai-tro-ma' ? (sub ? pgGoi(sub) : pgCodes()) : pgSet());
  };
  T.leave = () => { X.f = null; X.ex = null; X.st = 'all'; X.q = ''; }; /* đổi trang: bỏ form đang mở. X.tok giữ lại để không mất mã vừa tạo */

  /* ---------- Lưu ---------- */
  const fail = (t) => { X.f.err = t; draw(); const e = document.querySelector('.tt-err'); if (e) e.scrollIntoView({ block: 'center' }); };
  const gotTok = (r) => { if (r.tok) X.tok = { id: r.id, t: r.tok }; };
  const saves = {
    nhanh: async () => { const v = V(), P = quickDots(), n = Math.max(0, Math.floor(+v.n || 0)), l = v.l ? by('leads', v.l) : null, o = clone(v);
      if (!v.c && !v.t) return fail('Chọn trường, đơn vị.'); if (v.t === '+' && v.tname.trim().length < 2) return fail('Nhập tên trường.'); if (!v.c && v.cname.trim().length < 2) return fail('Nhập tên câu lạc bộ, phòng.'); if (!l && v.name.trim().length < 2) return fail('Nhập họ tên người lấy mã.'); if (!n && !(l && P.some((p) => l.caps[p.id] > 0))) return fail('Nhập số suất, từ 1 trở lên.');
      if (o.t === '+') o.t = ''; if (!P.length && n) { const r = await send('prog', { v: newDot() }); if (!r.ok) return fail(errTx(r)); v.p = o.p = r.id; }
      const r = await send('nhanh', { v: Object.assign(o, { n }) }); if (!r.ok) return fail(errTx(r)); gotTok(r); A.toast('Đã thêm', 'ok'); go('tai-tro/' + r.cid); },
    clb: async () => { const r = await send('clb', { v: V() }); if (!r.ok) return fail(errTx(r)); A.toast('Đã lưu', 'ok'); X.f = null; draw(); },
    lead: async () => { const v = V(), l = by('leads', v.id), gone = clubsOf(l).filter((c) => !v.cls.includes(c.id)); if (!v.cls.length && !(await ask('Bỏ hết nơi phụ trách?', `${l.name} sẽ không lấy mã được nữa. Mã đã phát vẫn dùng bình thường.`, 'Đồng ý'))) return;
      const held = X.d.grants.filter((g) => g.o === l.id && g.st === 'new' && gone.some((c) => c.id === g.cl)).length; if (v.cls.length && held && !(await ask('Bỏ ' + gone.map((c) => c.name).join(', ') + '?', `${held} mã chưa dùng ở đây vẫn tính vào suất của ${l.name}. Muốn chuyển cho người khác thì mở nơi đó, bấm Đổi người.`, 'Vẫn bỏ'))) return;
      const r = await send('lead', { v }); if (!r.ok) return fail(errTx(r)); A.toast('Đã lưu', 'ok'); go('tai-tro-nguoi'); },
    prog: async () => { const v = V(); if (v.name.trim().length < 2) return fail('Nhập tên đợt.'); if (!v.cids.length) return fail('Chọn ít nhất một khóa học.'); if (!(+v.pct >= 1)) return fail('Mức giảm từ 1 đến 99%.'); const p = v.id ? by('progs', v.id) : null, o = Object.assign(clone(v), { add: addOfV(v) }); delete o.ad; const ky = (x) => JSON.stringify([F.gom(x.cids).slice().sort(), +x.months, x.pick, (x.add || []).map((y) => [y.k, y.n, y.gia])]), n = p ? X.d.grants.filter((g) => g.p === p.id && g.st === 'new' && !g.held).length : 0;
      if (n && ky(p) !== ky(o)) { const k = await A.dialog({ title: `Đổi cả ${n} mã chưa ai nhận?`, html: `<p class="muted">Mã, link và hạn giữ nguyên, chỉ đổi gói học theo đợt. Mã đã có người nhận không đổi.</p><div class="afa-da"><button type="button" class="btn b-r btn-sm" data-dlg="all">Đổi cả ${n} mã</button><button type="button" class="btn b-o btn-sm" data-dlg="new">Chỉ mã lấy từ nay</button></div>`, cancel: 'Hủy', cls: 'dlg-sm' }); if (k !== 'all' && k !== 'new') return; o.ma = k === 'all'; }
      const r = await send('prog', { v: o }); if (!r.ok) return fail(errTx(r)); A.toast(r.ma ? 'Đã lưu, đã đổi ' + r.ma + ' mã' : 'Đã lưu', 'ok'); go('tai-tro-dot'); },
    goi: async () => { const v = V(); if (!v.cids.length) return fail('Chọn ít nhất một khóa học.'); if (!(+v.months >= 1)) return fail('Nhập số tháng học.'); const g = X.d.grants.find((x) => x.id === v.id) || {}, cu = g.cids || [], moi = v.cids.filter((c) => !v.cu.includes(c)); /* mã cũ có thể ghi cả hai kỳ thi cùng cấp: giữ nguyên phần đang có */
      const r = await send('goi', { id: v.id, v: { cids: v.cu.every((c) => v.cids.includes(c)) ? cu.concat(moi) : v.cids, months: +v.months, add: addOfV(v) } }); if (!r.ok) return fail(errTx(r)); A.toast('Đã lưu gói', 'ok'); go('tai-tro-ma'); }
  };
  document.addEventListener('submit', (e) => { const k = e.target.dataset && e.target.dataset.ttform; if (!k) return; e.preventDefault(); X.f.err = ''; A.busyBtn(saves[k](), e.target.querySelector('[type=submit]')); });

  /* ---------- Ô nhập ---------- */
  const setK = (k, v) => { const P = k.split('.'), z = P.pop(), o = P.reduce((a, b) => (a[b] = a[b] || {}), V()); o[z] = v; };
  const onF = (e) => { const t = e.target, D = t.dataset || {}; if (!X.d || !t.closest || !t.closest('#qt-content')) return;
    if (t.id === 'tt-q' && e.type === 'input') { X.q = t.value; const p = t.selectionStart; clearTimeout(X.qt); X.qt = setTimeout(() => { draw(); const n = document.getElementById('tt-q'); if (n) { n.focus(); n.setSelectionRange(p, p); } }, 250); return; }
    if (t.id === 'ttfil-t' && e.type === 'change') { X.t = t.value; draw(); return; }
    if (D.ttrec) { X.rec[D.ttrec] = t.value; return; } if (e.type === 'change' && D.ttex) { X.ex = (X.ex || X.d.exams).filter((x) => x !== D.ttex).concat(t.checked ? D.ttex : []); return; }
    if (!X.f) return; if ('ttadd' in D) { if (e.type === 'change' && t.value) { V().cls.push(t.value); draw(); } return; }
    if (D.ttl) { if (e.type === 'change') { V()[D.ttl] = V()[D.ttl].filter((x) => x !== t.value).concat(t.checked ? t.value : []); const k = `[data-ttl="${D.ttl}"][value="${t.value}"]`; draw(); const n = document.querySelector(k); if (n) n.focus({ preventScroll: true }); } return; }
    if (!D.ttf) return; setK(D.ttf, t.type === 'checkbox' ? t.checked : t.value); const am = /^ad\.(\w+)\.(n|gia)$/.exec(D.ttf); if (am) { const o = V().ad[am[1]]; if (am[2] === 'gia') { o.tay = t.value !== ''; o.gia = so(t.value); t.value = cham(o.gia); } else if (!o.tay || !(+t.value > 0)) { o.tay = false; o.gia = giaBang(am[1], t.value) || ''; const gi = document.querySelector(`[data-ttf="ad.${am[1]}.gia"]`); if (gi) gi.value = cham(o.gia); } } if (X.f.err) { X.f.err = ''; const er = document.querySelector('.tt-err'); if (er) er.remove(); }
    if ('re' in D) { if (e.type === 'change') { if (D.ttf === 'l') V().n = t.value ? 0 : 20; const id = t.id; draw(); const n = document.getElementById(id); if (n) n.focus({ preventScroll: true }); } return; }
    const h = X.f.kind === 'nhanh' && document.querySelector('[data-tth="n"]'); if (h) h.textContent = nHint(); const pl = document.getElementById('tt-price'); if (pl) pl.textContent = priceLine(V()); const tg = document.getElementById('tt-tong'); if (tg) tg.textContent = tongTx(V());
    if (D.ttf === 'months') document.querySelectorAll('[data-k=months]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === t.value))); };
  document.addEventListener('input', onF); document.addEventListener('change', onF);
  document.addEventListener('toggle', (e) => { if (X.f && e.target.dataset && 'ttmore' in e.target.dataset) X.f.more = e.target.open; }, true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && T.host && on() && X.d && !X.f && !document.querySelector('.dlg-back') && Date.now() - X.at > 5000) load(true); });

  /* ---------- Nút ---------- */
  const swap = (b, a) => { const c = by('clb', a.c), l = by('leads', a.l), other = clubsOf(l).length > 1, L = X.d.leads.filter((x) => x.id !== l.id && (!x.demo || x.demo === c.t)), P = DOT().filter((p) => fits(p, c)), left = P.reduce((n, p) => n + Math.max(0, (l.caps[p.id] || 0) - (l.used[p.id] || 0)), 0), wait = X.d.grants.filter((g) => g.cl === c.id && g.o === l.id && g.st === 'new').length;
    A.dialog({ title: 'Ai thay ' + esc(l.name) + '?', html: `<p class="muted">${esc(c.name)}${wait ? `. ${wait} mã chưa dùng chuyển sang người mới` : ''}.</p>${L.length ? `<div class="field"><label for="tt-sl">Người phụ trách mới</label><select id="tt-sl" name="l"><option value="">Người mới</option>${L.map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select></div>` : ''}<div class="tt-newp"><div class="field"><label for="tt-sn">Họ tên</label><input id="tt-sn" name="name" autocomplete="off"></div><div class="field"><label for="tt-sp">Số điện thoại</label><input id="tt-sp" name="phone" type="tel" autocomplete="off"></div></div>${left ? `<fieldset class="tt-rad"><legend>${left} suất ${esc(l.name)} chưa lấy</legend>${[['move', 'Chuyển cho người mới', !other], other ? ['keep', l.name + ' giữ để dùng ở nơi khác', true] : null, ['back', 'Thu về', false]].filter(Boolean).map(([v, t, on1]) => `<label class="afa-ck"><input type="radio" name="left" value="${v}"${on1 ? ' checked' : ''}> ${esc(t)}</label>`).join('')}</fieldset>` : ''}`, ok: 'Đổi người', cancel: 'Hủy', values: true }).then((r) => { if (!r || !r._) return; act(b, 'bangiao', { v: { a: a.id, l: r.l || '', name: r.name, phone: r.phone, left: r.left || 'back' } }, 'Đã đổi người phụ trách').then((k) => { if (k && k.ok) { gotTok(k); draw(); toTok(); } }); }); };
  document.addEventListener('change', (e) => { if (e.target.id === 'tt-sl') { const n = document.querySelector('.tt-newp'); if (n) n.hidden = !!e.target.value; } });
  const toTok = () => { const n = document.getElementById('tt-tok'); if (n) n.scrollIntoView({ block: 'center' }); };
  const DO = {
    reload: (b) => { X.err = ''; A.busyBtn(send('admin').then(draw), b); }, cancel: () => { const [p, s] = at(); X.f = null; if (p === 'tai-tro' && s && s !== 'them') draw(); else go(p); },
    set: (b) => { const k = b.dataset.k, v = b.dataset.v; V()[k] = /^(months|pct)$/.test(k) ? +v : v; draw(); const n = document.querySelector(`[data-tta="set"][data-k="${k}"][data-v="${v}"]`); if (n) n.focus({ preventScroll: true }); },
    fil: (b) => { X.st = b.dataset.v; draw(); }, addclub: (b) => { location.hash = '#/tai-tro/them'; const t = b.dataset.t; setTimeout(() => { quickNew(t || ''); draw(); scrollTo(0, 0); }, 0); }, addlead: (b) => { quickNew('', b.dataset.c); draw(); scrollTo(0, 0); },
    editclub: () => { const c = by('clb', at()[1]); X.f = { kind: 'clb', v: Object.assign({ caps: {} }, clone(c)) }; draw(); },
    school: (b) => { const t = by('truong', b.dataset.id), has = X.d.clb.some((c) => c.t === t.id); A.dialog({ title: t.tt ? 'Sửa tên' : 'Sửa trường', html: `<div class="field"><label for="tt-tn">${t.tt ? 'Tên trung tâm, hiện trên voucher' : 'Tên trường'}</label><input id="tt-tn" name="name" value="${esc(t.name)}" autocomplete="off"></div><label class="afa-ck"><input type="checkbox" name="on" value="1"${t.on ? ' checked' : ''}> ${t.tt ? 'Đang cấp mã' : 'Đang hợp tác'}</label>${has || isDemo(t.id) ? '' : '<div class="afa-da"><button type="button" class="btn b-o btn-sm" data-dlg="del">Xóa</button></div>'}`, ok: 'Lưu', cancel: 'Hủy', values: true, cls: 'dlg-sm' }).then((r) => { if (!r || !r._) return; if (r._ === 'del') act(b, 'truongdel', { id: t.id }, 'Đã xóa'); else act(b, 'truong', { v: { id: t.id, name: r.name, on: !!r.on } }, 'Đã lưu'); }); },
    swap: (b) => swap(b, X.d.pc.find((a) => a.id === b.dataset.id)), see: (b) => see(X.d.grants.find((g) => g.id === b.dataset.id), b),
    newtok: (b) => ask('Tạo mã mới?', 'Mã đang dùng sẽ hết hiệu lực. Mã học đã phát vẫn dùng bình thường.', 'Tạo mã mới').then((ok) => ok && act(b, 'leadtok', { id: b.dataset.id }, 'Đã tạo mã đăng nhập').then((r) => { if (r && r.ok) { gotTok(r); draw(); toTok(); } })),
    sendtok: (b) => { const l = by('leads', b.dataset.id), make = () => act(b, 'leadtok', { id: l.id }, 'Đã tạo mã đăng nhập').then((r) => { if (r && r.ok) { gotTok(r); draw(); toTok(); } }); if (l.tok || (X.tok && X.tok.id === l.id)) { X.tok = X.tok && X.tok.id === l.id ? X.tok : { id: l.id, t: l.tok }; draw(); toTok(); return; }
      ask('Tạo mã mới để gửi?', `Mã cũ không xem lại được. Tạo mã mới thì mã đăng nhập cũ của ${l.name} hết dùng, mã đã phát cho thành viên vẫn dùng bình thường.`, 'Tạo mã mới').then((ok) => ok && make()); },
    copytok: () => { X.tok.ok = 1; F.copy(tokMsg(by('leads', X.tok.id), X.tok.t), 'Đã chép, dán vào Zalo để gửi'); }, aslead: () => { X.tok.ok = 1; try { localStorage.setItem('itts-tt-tok', X.tok.t); } catch (e) { /* riêng tư */ } window.open('/' + F.slug() + '/truong-nhom', '_blank', 'noopener'); },
    tokok: () => { const l = by('leads', X.tok.id), end = () => { X.tok = null; draw(); }; if (X.tok.ok || l.tok) return end(); A.dialog({ title: 'Bạn chưa chép lời nhắn', html: '<p class="muted">Đóng rồi thì mã này không xem lại được, phải tạo mã mới.</p>', ok: 'Chép lời nhắn', cancel: 'Vẫn đóng', cls: 'dlg-sm' }).then((ok) => { if (ok) F.copy(tokMsg(l, X.tok.t), 'Đã chép, dán vào Zalo để gửi'); end(); }); },
    delclub: (b) => { const id = V().id; ask(isP(V()) ? 'Xóa phòng này?' : 'Xóa câu lạc bộ này?', 'Chưa phát mã nào nên xóa được. Không hoàn tác được.', 'Xóa').then((ok) => ok && act(b, 'clbdel', { id }, 'Đã xóa').then((r) => r && r.ok && go('tai-tro'))); },
    dellead: (b) => ask('Xóa trưởng nhóm này?', 'Mã đăng nhập của họ hết dùng ngay. Không hoàn tác được.', 'Xóa').then((ok) => ok && act(b, 'leaddel', { id: b.dataset.id }, 'Đã xóa trưởng nhóm').then((r) => r && r.ok && go('tai-tro-nguoi'))),
    deldot: (b) => ask('Xóa đợt này?', 'Đợt chưa phát mã nào nên xóa được. Không hoàn tác được.', 'Xóa').then((ok) => ok && act(b, 'progdel', { id: b.dataset.id }, 'Đã xóa đợt').then((r) => r && r.ok && go('tai-tro-dot'))),
    leadoff: (b) => { const l = by('leads', b.dataset.id); ask('Thu hồi mã chưa dùng của ' + l.name + '?', 'Mã đã phát mà chưa ai nhận hết dùng ngay. Người đã kích hoạt vẫn học bình thường. Dùng khi lộ mã đăng nhập hoặc phát nhầm.', 'Thu hồi').then((ok) => ok && act(b, 'leadoff', { id: l.id }, 'Đã thu hồi mã chưa dùng')); },
    vid: (b) => { const D = b.dataset, p = { id: D.id, vid: D.vid, st: D.v }; if (D.v === 'ok') return act(b, 'vidset', p, 'Đã duyệt video'); A.dialog({ title: 'Cần quay lại video?', html: '<div class="field"><label for="tt-why">Lý do gửi trưởng nhóm (không bắt buộc)</label><input id="tt-why" name="why" maxlength="200"></div>', ok: 'Gửi', cancel: 'Hủy', values: true, cls: 'dlg-sm' }).then((r) => r && r._ && act(b, 'vidset', Object.assign(p, { why: r.why }), 'Đã ghi')); },
    voucher: (b) => { const c = by('clb', b.dataset.id), p = DOT().find((q) => !q.shut && fits(q, c)); A.busyBtn(A.voucher.open({ c: 'MAUXEMTH', cids: p.cids, one: p.pick === 'one', months: p.months, pct: p.pct, add: p.add, until: p.codeDays ? Date.now() + p.codeDays * 864e5 : 0 }, by('truong', c.t).tt ? by('truong', c.t).name : full(c), { demo: true }), b); },
    demodel: (b) => { const n = X.d.grants.filter((g) => by('clb', g.cl).t === b.dataset.id).length; ask('Xóa ' + by('demo', b.dataset.id).name + '?', `Xóa cả câu lạc bộ, trưởng nhóm và ${n} mã của trường này, kể cả phần bạn tự thêm vào. Trường khác không bị ảnh hưởng.`, 'Xóa').then((ok) => ok && act(b, 'vhdel', { id: b.dataset.id }, 'Đã xóa trường demo')); }, demonew: (b) => act(b, 'vhnew', { id: b.dataset.id }, 'Đã tạo lại trường demo'),
    exams: (b) => { const v = X.ex || X.d.exams, save = (all) => send('exams', { v, all: all ? '1' : '' }).then((r) => { if (!r.ok) A.toast(errTx(r), { type: 'err' }); else { X.ex = null; A.toast(r.mv && r.mv.n ? 'Đã lưu, đã đổi ' + r.mv.n + ' mã chưa dùng' : 'Đã lưu', 'ok'); } draw(); });
      A.busyBtn(send('exams', { v, dry: '1' }).then((r) => { if (!r.ok) return A.toast(errTx(r), { type: 'err' }); if (!r.n) return save(false); A.dialog({ title: `Đổi cả ${r.n} mã chưa dùng?`, html: `<p class="muted">Mã, link và hạn giữ nguyên, chỉ đổi khóa học thành ${esc(v.join(', '))}. Người đã nhận hoặc đã kích hoạt không bị ảnh hưởng.</p><div class="afa-da"><button type="button" class="btn b-r btn-sm" data-dlg="all">Đổi cả ${r.n} mã</button><button type="button" class="btn b-o btn-sm" data-dlg="new">Chỉ mã lấy từ nay</button></div>`, cancel: 'Hủy', cls: 'dlg-sm' }).then((k) => (k === 'all' || k === 'new') && save(k === 'all')); }), b); },
    alllog: () => { X.all = 1; draw(); },
    recv: (b) => { const g = X.d.grants.find((x) => x.id === b.dataset.id), n = +(X.rec[g.id] != null ? X.rec[g.id] : g.amt); if (!(n > 0)) return A.toast('Nhập số tiền đã nhận trước nhé.', { type: 'warn' }); act(b, 'recv', { id: g.id, amt: n }, 'Đã xác nhận ' + A.money(n)); },
    norecv: (b) => ask('Không nhận được tiền?', 'Đơn rời khỏi danh sách chờ. Khóa học không tự đóng, cần thì thu hồi mã.', 'Đúng vậy').then((ok) => ok && act(b, 'recv', { id: b.dataset.id, amt: 0 }, 'Đã ghi')),
    csv: () => { const q = (v) => '"' + String(v == null ? '' : v).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""') + '"', R = [['Mã', 'Người nhận', 'Điện thoại', 'Trường, đơn vị', 'Câu lạc bộ, phòng', 'Trưởng nhóm', 'Đợt', 'Cấp', 'Khóa học', 'Giảm %', 'Số tháng', 'Giá trị app', 'Add-on', 'Giá trị add-on', 'Tổng giá trị', 'Trạng thái', 'Ngày phát', 'Hạn mã', 'Ngày kích hoạt', 'Học đến', 'Mã đơn', 'Tiền đã nhận', 'Ghi chú']].concat(shown.map((g) => [F.show(g.c), g.n, g.ph ? '\t' + g.ph : '', by('truong', by('clb', g.cl).t).name, by('clb', g.cl).name, by('leads', g.o).name, by('progs', g.p).name, F.capOf(g.cids), F.what(g), g.pct, g.months, F.giaApp(g), F.addTx(g.add), F.giaAdd(g.add), tong(g), pst(g)[1], dmy(g.at), dmy(g.until), dmy(g.actAt), F.hocDen(g) ? dmy(F.hocDen(g)) : '', g.ord, g.rec || '', g.nt]));
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + R.map((r) => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = 'ma-tai-tro.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  };
  document.addEventListener('click', (e) => { const pg = e.target.closest && e.target.closest('[data-ttpg]'); if (pg && T.host && on()) { A.pagerGo(pg.dataset.ttpg); draw(); return; } const b = e.target.closest && e.target.closest('[data-tta]'); if (b && (X.d || b.dataset.tta === 'reload')) { const f = DO[b.dataset.tta]; if (f) f(b); } });
})();

/* =========================================================
   QUẢN TRỊ WEBSITE GIỚI THIỆU (/quan-tri/)
   - Sửa nội dung web (src/noi-dung.json): chữ từng khối, bật tắt khối, hỏi đáp, ảnh, bé mặc định, liên kết, mã quảng cáo.
   - Giá, Early bird, liên hệ, khóa học, bé đồng hành lấy từ app: chỉ xem ở đây, sửa trong admin app (nút mở thẳng mục đó).
   - Xem trước trang thật (dựng bằng scripts/render.js giống hệt bản chạy), bấm chữ trong khung xem trước là mở đúng ô sửa.
   - Đăng nhập bằng tài khoản (máy chủ /api, server/app.js). Vai trò: Quản trị (mọi việc, tài khoản), Soạn nội dung (sửa, xuất bản), Tư vấn (đăng ký tư vấn).
   - Lưu thay đổi = lưu bản nháp lên máy chủ (dùng chung mọi máy). Xuất bản = tạo bản mới trên máy chủ, máy chủ gọi GitHub dựng web ngay (dự phòng: workflow "Xuất bản từ Quản trị web"
     mỗi 10 phút). Workflow lấy bản mới về src/noi-dung.json, dựng lại và đăng web. Có lịch sử bản để quay lại.
   - Yêu cầu tư vấn: đọc, sửa, xóa đăng ký trong database của web.
   Giao diện dùng lại thành phần của admin app (assets/admin/admin.css chép từ repo ITTs-Appweb, tiền tố ad-).
   ========================================================= */
(function () {
  const DATA = window.ITTS_WEB || {};
  const render = window.ITTS_RENDER;
  const D = DATA.D; let BASE = DATA.C;
  const REPO = 'mittomap/itts-app-web-info';
  const DK = 'itts-web-admin-draft';
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /* GIT = bản web đang chạy, dựng từ src/noi-dung.json. Dev sửa chữ thẳng trong file này thì applyContent gộp vào bản nháp trên máy chủ */
  const GIT = clone(DATA.C);
  const hash = (o) => { const s = JSON.stringify(o); let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return String(h); };

  /* ---------- Máy chủ (/api cùng tên miền) ----------
     Trang quản trị chỉ chạy ở tên miền chính, tại đường dẫn bí mật (máy chủ trả trang, xem docs/bao-mat.md).
     Phiên đăng nhập nằm trong cookie HttpOnly do máy chủ đặt: JavaScript không đọc, không lưu mã phiên.
     Mọi yêu cầu gửi kèm tiêu đề X-ITTs (chống CSRF). Máy này đã vào Quản trị web thì nhớ đường dẫn (itts-web-admin) để web hiện bánh răng. */
  const API = '/api';
  try { localStorage.removeItem('itts-web-token'); } catch (e) { /* mã phiên kiểu cũ (trước 16/12/2026): bỏ */ }
  const AK = 'itts-web-admin';
  const markAdmin = (on) => { try { if (on) localStorage.setItem(AK, location.pathname.replace(/[^/]*$/, '')); else localStorage.removeItem(AK); } catch (e) { /* riêng tư */ } };
  let ME = null, draftRev = 0, SRV = { published: null, versions: [] }, AUTH = { mode: 'login', err: '', busy: false };
  const CAN = { content: ['admin', 'editor'], leads: ['admin', 'sales'], users: ['admin'], 'tai-tro': ['admin'] };
  const can = (w) => !!ME && CAN[w].includes(ME.role);
  function api(path, opt = {}) {
    /* Không để màn chờ kẹt mãi: máy chủ khởi động lâu (lần đầu sau lúc vắng) hoặc mạng treo thì sau 20 giây báo lỗi, có nút Thử lại */
    const ctl = typeof AbortController === 'function' ? new AbortController() : null, tm = ctl && setTimeout(() => ctl.abort(), 20000);
    return fetch(API + path, { signal: ctl ? ctl.signal : undefined, method: opt.method || 'GET', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-ITTs': '1' }, body: opt.body === undefined ? undefined : JSON.stringify(opt.body) })
      .then((r) => r.json().catch(() => ({})).then((j) => { if (!r.ok) { const e = new Error(j.message || 'Máy chủ đang gặp trục trặc. Bạn thử lại sau ít phút nhé.'); e.code = j.error; e.status = r.status; throw e; } return j; }),
        (x) => { const e = new Error(x && x.name === 'AbortError' ? 'Máy chủ trả lời quá lâu. Bấm Thử lại sau vài giây.' : 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.'); e.code = 'net'; throw e; })
      .finally(() => clearTimeout(tm))
      .catch((e) => { if ((e.status === 401 || e.code === 'disabled') && !/^\/auth\/login/.test(path)) {
          const was = !!ME; keepUnsaved(); ME = null;
          if (was && e.status === 401) authView('', 'login', 'Phiên đăng nhập đã hết hạn. Đăng nhập lại để làm tiếp' + (KEEP ? ', thay đổi chưa lưu vẫn được giữ.' : '.')); else authView(e.code === 'no_session' ? '' : e.message); } else if (e.code === 'must_change') { ME && (ME.mustChange = true); authView('', 'change'); } throw e; });
  }

  /* Hết phiên khi đang sửa dở: giữ thay đổi chưa lưu (trong trang và trên máy), đăng nhập lại thì trả về để bấm Lưu */
  const UK = 'itts-web-unsaved';
  let KEEP = null;
  function keepUnsaved() { try { if (ME && CAN.content.includes(ME.role) && dirty()) { KEEP = clone(W); localStorage.setItem(UK, JSON.stringify(KEEP)); } } catch (e) { /* riêng tư */ } }

  /* ---------- Bản nháp ----------
     Bản nháp nằm trên máy chủ, dùng chung cho mọi người và mọi máy (rev chặn hai người lưu đè nhau).
     BASE = bản đã xuất bản mới nhất (chưa ai xuất bản thì là bản web đang chạy, dựng từ src/noi-dung.json).
     Nháp cũ còn trong trình duyệt (trước 16/12/2026, khi nháp lưu trên từng máy) được nạp một lần để lưu lên máy chủ. */
  let saved = clone(BASE), W = clone(BASE), CONFLICT = null;
  /* Hai người cùng sửa: người lưu sau thấy thẻ này, tự chọn (không dùng hộp OK/Hủy dễ bấm nhầm) */
  const conflictCard = () => { if (!CONFLICT) return ''; const d = CONFLICT.draft, who = esc(d.by || 'Người khác');
    return `<section class="qt-card wa-warn" role="alert"><h2>${who} vừa lưu bản nháp lúc ${esc(ldTime(d.at))}</h2><p class="qt-help">Thay đổi của bạn chưa được lưu. Chọn một cách, hoặc tải bản của bạn về máy trước cho chắc.</p>
      <div class="qt-row" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="qt-btn pri" data-a="cf-mine">Ghi đè bằng bản của tôi</button><button class="qt-btn ghost" data-a="cf-dl">${ic('download', 16)} Tải bản của tôi về máy</button><button class="qt-btn ghost" data-a="cf-theirs">Lấy bản của ${who} (bỏ thay đổi của tôi)</button><button class="qt-btn ghost" data-a="cf-later">Để sau</button></div></section>`; };
  /* Gộp nháp cũ trên máy với bản đang chạy: chỉ giữ chỗ đã sửa trong nháp, chỗ không sửa thì lấy giá trị mới nhất của web */
  const plain = (v) => v && typeof v === 'object' && !Array.isArray(v);
  const merge = (dr, b0, nb, legacy) => {
    if (same(dr, nb)) return clone(nb);
    if (legacy ? (dr == null || dr === '') && nb != null && nb !== '' : same(dr, b0)) return clone(nb);
    if (Array.isArray(dr) && Array.isArray(nb) && dr.length === nb.length) return dr.map((v, i) => merge(v, b0 && b0[i], nb[i], legacy));
    if (plain(dr) && plain(nb)) { const o = {}; Object.keys(Object.assign({}, nb, dr)).forEach((k) => { if (k in dr) o[k] = merge(dr[k], b0 && b0[k], nb[k], legacy); else if (legacy || !(b0 && k in b0)) o[k] = clone(nb[k]); }); return o; }
    return dr;
  };
  const localDraft = () => { try { const x = JSON.parse(localStorage.getItem(DK) || 'null'); if (x && x.C) { const m = x.base === hash(BASE) ? x.C : merge(x.C, x.B, BASE, !x.B); return same(m, BASE) ? null : m; } } catch (e) { /* bỏ qua */ } return null; };
  function applyContent(x) {
    SRV = x;
    if (x.live) BASE = x.live;
    saved = clone(x.draft ? x.draft.data : BASE); draftRev = x.draft ? x.draft.rev : 0;
    W = clone(saved);
    /* Bản đang chạy được dựng SAU khi bản xuất bản mới nhất lên web mà vẫn khác bản đó: dev đã sửa thẳng src/noi-dung.json.
       Gộp ba bên (gốc là bản xuất bản): chỗ nháp chưa sửa lấy chữ mới của dev, chỗ nháp đã sửa giữ nguyên.
       Không gộp thì lần xuất bản sau sẽ đưa chữ cũ trở lại web. So thời điểm dựng (builtAt) để tab mở từ trước lần đăng web
       (GIT cũ hơn bản xuất bản) không gộp ngược chữ cũ vào. Danh sách nháp đổi số mục thì giữ bản nháp (merge không ghép được). */
    if (x.live && x.published && x.published.deployedAt && DATA.builtAt > Date.parse(x.published.deployedAt) && !same(x.live, GIT)) {
      const m = merge(W, x.live, GIT, false);
      if (!same(m, W)) { W = m; setTimeout(() => toast('Đã gộp chữ mới do kỹ thuật sửa trên web vào bản đang sửa. Bấm Lưu thay đổi để giữ.'), 300); }
    }
    const old = !x.draft && localDraft();
    if (old) { W = old; setTimeout(() => toast('Đã nạp bản nháp cũ còn lưu trên máy này. Bấm Lưu thay đổi để đưa lên máy chủ.'), 300); }
    let k = KEEP; try { k = k || JSON.parse(localStorage.getItem(UK) || 'null'); localStorage.removeItem(UK); } catch (e) { /* riêng tư */ }
    KEEP = null;
    if (k && !same(k, W)) { W = k; setTimeout(() => toast('Đã giữ lại thay đổi chưa lưu. Bấm Lưu thay đổi ở thanh dưới.'), 300); }
    /* Bản lưu trên máy chủ trước 17/12/2026 chưa có danh sách landing (lúc đó viết cứng): lấy danh sách đang chạy trên web,
       để mở Quản trị web, lưu hay xuất bản bản cũ không làm mất landing đang chạy quảng cáo */
    const L0 = DATA.C && DATA.C.landings; if (Array.isArray(L0)) [BASE, saved, W].forEach((o) => { if (o && !('landings' in o)) o.landings = clone(L0); });
  }
  /* Lưu nháp lên máy chủ. Người khác vừa lưu: hỏi ghi đè hay lấy bản của họ */
  function saveDraft(data, msg, force) {
    return api('/content/draft', { method: 'PUT', body: { data, rev: draftRev, force: !!force } }).then((x) => {
      if (x.conflict) { CONFLICT = { draft: x.draft, msg }; draw(true); scrollTo(0, 0); return false; }
      CONFLICT = null;
      saved = clone(data); draftRev = x.rev; try { localStorage.removeItem(DK); } catch (e) { /* riêng tư */ }
      if (x.kept) loadContent().then(() => draw(true)); /* máy chủ giữ mã đo lường, địa chỉ app như cũ: nạp lại cho khớp */
      draw(true); if (msg) toast(msg); return true;
    }).catch((e) => { toast(e.message); return false; });
  }
  function loadContent() { return api('/content').then((x) => { applyContent(x); }); }

  /* ---------- Đường dẫn trong nội dung: 'sections.van-de.h2', 'faq.2.q' ---------- */
  const seg = (p) => String(p).split('.');
  const get = (o, p) => seg(p).reduce((a, k) => (a == null ? undefined : a[k]), o);
  const set = (o, p, v) => { const s = seg(p), last = s.pop(); const t = s.reduce((a, k, i) => { if (a[k] == null) a[k] = /^\d+$/.test(s[i + 1] || last) ? [] : {}; return a[k]; }, o); t[last] = v; };

  /* ---------- Icon (bộ line icon của app + vài icon cùng kiểu) ---------- */
  const EXTRA = Object.assign({}, render.EXTRA_ICONS, {
    edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>', chl: '<path d="m15 18-6-6 6-6"/>', chr: '<path d="m9 18 6-6-6-6"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
    inbox: '<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5.5 5h13L21 13v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z"/>', grid: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', eyeOff: '<path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.6 3.5M6.6 6.6C3.8 8.3 2 12 2 12s3.5 7 10 7c1.8 0 3.4-.5 4.8-1.3"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18"/>',
    logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="m10 17-5-5 5-5M5 12h11"/>',
    laptop: '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 19h20"/>', mobile: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>', expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', layers: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/>', link: '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>'
  });
  const ic = (k, s = 18) => { let svg = (D.icons || {})[k]; if (!svg) svg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${EXTRA[k] || ''}</svg>`; return svg.replace('<svg ', `<svg width="${s}" height="${s}" `); };
  const ICON_LIST = Object.keys(D.icons || {}).concat(Object.keys(render.EXTRA_ICONS)).filter((k, i, a) => a.indexOf(k) === i);
  const TONES = { '': 'Đỏ (màu chính)', b: 'Xanh dương', p: 'Tím', a: 'Cam', g: 'Xanh lá' };
  const IMGS = ['trang-chu', 'buoi-hoc', 'doc-hieu', 'so-cau-sai', 'lo-trinh', 'luyen-tap-vstep', 'luyen-tap-aptis', 'thi-thu-vstep', 'thi-thu-aptis', 'toeic-video', 'toeic-khoa', 'lo-trinh-muc-tieu', 'danh-hieu', 'hoi-mentor'];
  const IMG_NAME = { 'trang-chu': 'Trang chủ app', 'buoi-hoc': 'Học một bài', 'doc-hieu': 'Đọc hiểu', 'so-cau-sai': 'Sổ câu sai', 'lo-trinh': 'Lộ trình', 'luyen-tap-vstep': 'Luyện tập VSTEP', 'luyen-tap-aptis': 'Luyện tập APTIS', 'thi-thu-vstep': 'Thi thử VSTEP', 'thi-thu-aptis': 'Thi thử APTIS', 'toeic-video': 'Video tương tác TOEIC', 'toeic-khoa': 'Các khóa TOEIC', 'lo-trinh-muc-tieu': 'Tư vấn lộ trình theo đầu ra', 'danh-hieu': 'Danh hiệu', 'hoi-mentor': 'Hỏi Mentor' };
  /* Thẻ cắt cận (assets/img/app/the/, chụp tự động: CARDS trong scripts/sync-from-app.js): một thẻ của app phóng to, chữ đọc được */
  const CUT_NAME = { 'the/viec-hom-nay': 'Việc hôm nay', 'the/dem-ngay': 'Đếm ngày đến kỳ thi', 'the/trang-chu': 'Lời chào Trang chủ app', 'the/cau-sai': 'Một câu trong Sổ câu sai', 'the/de-thi': 'Thẻ đề thi thử VSTEP', 'the/hoi-be': 'Hỏi bé (trợ lý)', 'the/phong-mentor': 'Phòng Mentor' };
  const CUT_SEL = (def) => () => Object.assign({ '': def, '-': 'Không hiện thẻ' }, CUT_NAME);
  const APP_ADMIN = (slug) => String(W.settings.appUrl || '').trim().replace(/\/?$/, '/') + 'admin/' + (slug ? slug + '/' : '');
  const VARS_HELP = 'Chèn số tự động: {courses} số chặng trong lộ trình, {sessions} số bài của lộ trình, {openSes} số bài đã mở, {practice} số đề luyện, {mocks} số đề thi thử, {mins} phút mỗi bài, {perMonth} học phí thấp nhất quy ra mỗi tháng, {giaThang} giá 1 tháng (trang chung: kỳ thi rẻ nhất), {gia3} {gia6} {gia12} giá theo mốc tháng của app, {giamMax} giảm nhiều nhất, {thangMax} số tháng nhiều nhất, {thangMentor} và {giaMentor} gói Mentor thêm vào lộ trình, {goalNames} các đầu ra, {courseNames} các chặng (trang kỳ thi), {brand} tên trung tâm, {mentorNgay} {mentorMonth} Mentor một ngày, một tháng, {goiThi} các kỳ thi trong gói của trang (vd VSTEP và APTIS), {goiChung} gói chung nhiều kỳ thi, {goiRieng} câu kỳ thi mua riêng, {mentorHours} giờ Mentor trực, {buddyNames} tên các bạn đồng hành, {buddyCount} số bạn đồng hành, {mentorTurn} phút mỗi lượt Mentor, {freeAsks} số câu hỏi Mentor thử miễn phí, {trialSes} số buổi học thử của mỗi khóa (theo app), {luyenThu} số đề luyện, {thiThuThu} số đề thi thử mỗi kỳ thi khách chưa đăng nhập làm thử được (theo app), {ex} tên kỳ thi (trang kỳ thi). Định dạng: **chữ đậm**, *chữ nhấn màu*, [chữ liên kết](#hoc-phi).';

  /* ---------- Danh sách trang quản trị ----------
     Mỗi thẻ: t tiêu đề, d mô tả, on đường dẫn bật/tắt khối, f các ô. Ô: [đường dẫn, nhãn, kiểu, thêm]
     Kiểu: text, area, list (danh sách dòng chữ), sw (bật tắt), sel (chọn), num, img (ảnh), items (danh sách thẻ, thêm.f là các ô con) */
  /* Ô sửa một câu Học thử (dùng cho trang chủ và bộ câu riêng của trang kỳ thi) */
  const GAME_ITEM = { title: (x) => 'Bộ ' + (+x.set || 1) + ' · ' + (x.t === 'flip' ? 'Thẻ lật · ' + (x.word || '') : x.t === 'match' ? 'Nối cặp · ' + (x.pairs || []).map((l) => String(l).split(' = ')[0]).join(', ') : x.t === 'order' ? 'Sắp xếp câu · ' + (x.sent || '') : x.t === 'fill' ? 'Điền từ · ' + (x.q || '') : x.t === 'read' ? 'Đọc hiểu · ' + (x.q || '') : x.t === 'gap' ? 'Chọn từ cho chỗ trống · ' + String(x.text || '').replace(/\{([^|}]*)[^}]*\}/g, '$1').replace(/\*/g, '') : (x.t === 'tf' ? 'Đúng sai · ' : 'Chọn đáp án · ') + (x.q || '')), f: [['set', 'Thuộc bộ', 'sel', { num: true, options: () => ({ 1: 'Bộ 1', 2: 'Bộ 2', 3: 'Bộ 3', 4: 'Bộ 4', 5: 'Bộ 5', 6: 'Bộ 6', 7: 'Bộ 7', 8: 'Bộ 8' }) }], ['t', 'Kiểu câu', 'sel', { options: () => ({ match: 'Nối cặp (bắt mắt, nên để câu đầu)', order: 'Sắp xếp câu', pick: 'Chọn đáp án', tf: 'Đúng hay sai', flip: 'Thẻ lật (từ, câu ví dụ, nghĩa)', fill: 'Điền từ (gõ từ còn thiếu)', read: 'Đọc hiểu (đoạn ngắn, chọn đáp án, tô câu chứa ý)', gap: 'Chọn từ cho chỗ trống (nhiều chỗ trong một đoạn)' }) }], ['on', 'Hiện câu này', 'sw'], ['pairs', 'Các cặp (mỗi dòng: bên trái = bên phải, 3 đến 5 cặp)', 'list', { when: (x) => x.t === 'match' }], ['sent', 'Câu đúng (tự tách thành ô chữ theo dấu cách, 5 đến 9 chữ là vừa)', 'text', { when: (x) => x.t === 'order' }], ['ask', 'Lời dặn riêng (để trống dùng lời dặn chung)', 'text', { when: (x) => x.t === 'match' || x.t === 'order' || x.t === 'gap' }], ['text', 'Đoạn có chỗ trống: viết {đúng*|sai|sai}, dấu * sau từ đúng. Ví dụ: I {have*|has} a cat.', 'area', { when: (x) => x.t === 'gap' }], ['para', 'Đoạn đọc (mỗi dòng một câu, 3 đến 5 câu)', 'list', { when: (x) => x.t === 'read' }], ['word', 'Từ hoặc cụm từ', 'text', { when: (x) => x.t === 'flip' }], ['ex', 'Câu ví dụ (**chữ đậm** cho từ đang học)', 'area', { when: (x) => x.t === 'flip' }], ['mean', 'Nghĩa (mặt sau thẻ)', 'text', { when: (x) => x.t === 'flip' }], ['q', 'Câu hỏi (___ là chỗ trống)', 'area', { when: (x) => x.t === 'pick' || x.t === 'tf' || x.t === 'fill' || x.t === 'read' }], ['ans', 'Đáp án chấp nhận (mỗi dòng một cách viết đúng, dòng đầu hiện khi người học sai)', 'list', { when: (x) => x.t === 'fill' }], ['mean', 'Nghĩa tiếng Việt (gợi ý dưới lời dặn)', 'text', { when: (x) => x.t === 'order' || x.t === 'fill' }], ['opts', 'Các đáp án (mỗi dòng một đáp án, tối đa 4)', 'list', { when: (x) => x.t === 'pick' || x.t === 'read' }], ['a', 'Đáp án đúng', 'sel', { num: true, options: () => ({ 0: 'Dòng 1 (A)', 1: 'Dòng 2 (B)', 2: 'Dòng 3 (C)', 3: 'Dòng 4 (D)' }), when: (x) => x.t === 'pick' || x.t === 'read' }], ['hl', 'Câu chứa thông tin (tô vàng sau khi trả lời)', 'sel', { num: true, options: () => ({ 0: 'Không tô', 1: 'Câu 1', 2: 'Câu 2', 3: 'Câu 3', 4: 'Câu 4', 5: 'Câu 5', 6: 'Câu 6' }), when: (x) => x.t === 'read' }], ['a', 'Câu này', 'sel', { num: true, options: () => ({ 1: 'Đúng', 0: 'Sai' }), when: (x) => x.t === 'tf' }], ['why', 'Bé giải thích sau khi trả lời', 'area', { when: (x) => x.t !== 'flip' }]], add: { set: 1, t: 'pick', on: true, q: '', opts: ['', '', ''], a: 0, why: '' } };
  const HOME_SW = ['van-de', 'xem-app', 'tinh-nang', 'chi-tiet', 'tien-ich', 'be-dong-hanh', 'lap-lo-trinh', 'hoc-vien', 'doi-ngu', 'hoc-phi', 'module', 'mentor-them', 'dan-buoc', 'lam-thu'];
  const MOB_OPT = () => ({ show: 'Hiện đầy đủ', fold: 'Thu gọn: một hàng tiêu đề, bấm để mở', hide: 'Ẩn trên điện thoại' });
  const mobF = (id, swipe) => [`sections.${id}.mobile`, 'Trên điện thoại (màn hẹp, máy tính luôn hiện đầy đủ)', 'sel', { options: swipe ? () => Object.assign({ swipe: 'Thẻ vuốt ngang: mỗi tính năng một thẻ, gọn nhất' }, MOB_OPT()) : MOB_OPT }];
  const secCard = (id, t, d, extraF = [], opt = {}) => ({ t, d, on: `sections.${id}.on`, f: [mobF(id)].concat(HOME_SW.includes(id) ? [[`sections.${id}.home`, 'Hiện cả ở trang chủ (tắt: chỉ hiện ở trang kỳ thi)', 'sw', { def: true }]] : []).concat([[`sections.${id}.eyebrow`, 'Nhãn nhỏ trên tiêu đề', 'text'], [`sections.${id}.h2`, 'Tiêu đề', 'text'], [`sections.${id}.p`, 'Lời dẫn', 'area']].concat(HOME_SW.concat(['dang-ky']).includes(id) && !opt.noExam ? [[`sections.${id}.h2Exam`, 'Tiêu đề trên trang kỳ thi ({ex} = tên kỳ thi; để trống dùng tiêu đề trên)', 'text']] : []).filter((x) => !(opt.skip || []).includes(x[0].split('.').pop()))).concat(extraF) });
  /* Chủ đề hỏi đáp: số thứ tự theo dòng trong Tên các chủ đề (giống ô Thuộc bộ của Học thử) */
  const FAQ_N = () => ((W.sections || {})['hoi-dap'] || {}).groupNames || [];
  const FAQ_ALL = () => (W.faq || []).concat(...Object.values(W.exams || {}).map((e) => e.faq || []));
  const FAQ_G = () => { const o = {}, A = FAQ_ALL(); (FAQ_N().length ? FAQ_N() : ['']).forEach((t, i) => { const c = A.filter((f) => (+f.g || 1) === i + 1).length; o[i + 1] = (i + 1) + ' · ' + (String(t || '').trim() ? t + (c ? '' : ' (chưa có câu, đang ẩn)') : 'Dòng trống, câu sẽ vào chủ đề đầu'); }); return o; };
  const FAQ_T = (x) => { const g = +x.g || 1, n = String(FAQ_N()[g - 1] || '').trim(); return (n ? n : 'Chủ đề ' + g + ' không còn, đang hiện ở chủ đề đầu') + ' · ' + (x.q || ''); };
  const FAQ_F = [['g', 'Chủ đề', 'sel', { num: true, options: FAQ_G }], ['skip', 'Không hiện ở trang (ghi tên kỳ thi, ví dụ TOEIC; trống = hiện mọi trang)', 'text'], ['q', 'Câu hỏi', 'text'], ['a', 'Trả lời', 'area']];
  /* Khung chia sẻ link (Facebook, Zalo, Messenger): tiêu đề, mô tả riêng và chữ trên ảnh chia sẻ tự dựng (scripts/og-image.js dựng lại khi xuất bản) */
  const PHONE_SEL = (def) => () => Object.assign(def ? { '': def } : {}, Object.fromEntries(IMGS.map((n) => [n, IMG_NAME[n]])));
  const OG_LOOK = { a: 'Nền sáng, một điện thoại (gần với web nhất)', b: 'Nền đỏ thương hiệu, chữ trắng (nổi nhất trong feed, nên dùng)', c: 'Nền xám như app, hai điện thoại xòe' };
  const SHARE_F = (P, def, file) => [
    ['', 'Xem trước ảnh chia sẻ tự tạo', 'ogprev', { file }],
    [P + 'shareTitle', 'Tiêu đề khi chia sẻ link', 'text', { max: 60, wide: true, hint: 'Để trống thì dùng tiêu đề trang. Một lợi ích rõ cho người lướt feed; logo đã có trên ảnh nên không cần thêm "| The Tutors".' }],
    [P + 'shareDesc', 'Mô tả khi chia sẻ link', 'area', { max: 110, hint: 'Để trống thì dùng mô tả trang. Facebook hay ẩn dòng này (Zalo, Messenger vẫn hiện), nên chữ trên ảnh phải tự đủ ý.' }],
    [P + 'ogTag', 'Ảnh tự tạo: nhãn nhỏ', 'text', { max: 28 }],
    [P + 'ogH', 'Ảnh tự tạo: chữ lớn (một thông điệp)', 'text', { max: 60, wide: true, hint: 'Để trống thì dùng tiêu đề lớn của trang. Đặt chữ trong *dấu sao* để nhấn. Nên dưới 45 ký tự: chữ dài tự thu nhỏ (tối đa 3 dòng) nên khó đọc trên điện thoại; xem ô Xem trước ở trên.' }],
    [P + 'ogSub', 'Ảnh tự tạo: ý ngắn (ngăn bằng ·, tối đa 3)', 'text', { max: 80, wide: true, hint: 'Ví dụ: {mins} phút/bài học · {courses} khóa A2–B2 · Thi thử bấm giờ. Mỗi ý vài chữ; từ ý thứ 4 trở đi không hiện. Để trống thì ảnh không có dòng ý ngắn.' }],
    [P + 'ogShot', 'Ảnh tự tạo: ảnh điện thoại (chụp thật từ app)', 'sel', { options: PHONE_SEL(def[0]) }],
    [P + 'ogShot2', 'Ảnh điện thoại thứ hai (kiểu Hai điện thoại)', 'sel', { options: PHONE_SEL(def[1]) }]];
  const SHARE_D = 'Ảnh 1200 × 630, tiêu đề, mô tả hiện khi dán link lên Facebook, Zalo, Messenger. Ảnh tự tạo từ chữ ở đây, logo, ảnh chụp thật của app và bé Cam, dựng lại khi xuất bản. Xuất bản xong, mở Facebook Sharing Debugger (developers.facebook.com/tools/debug), dán link, bấm Scrape Again.';
  /* Kỳ thi trên web: có mục exams.<kỳ thi> trong nội dung (cùng quy tắc EXS của render.js); thêm kỳ thi mới không phải sửa ở đây */
  const EXS = ['VSTEP', 'APTIS', 'TOEIC'].filter((e) => (window.ITTS_WEB.C.exams || {})[e]), EX_ICO = { VSTEP: 'cap', APTIS: 'globe', TOEIC: 'video' };
  const EX_SFX = EXS.filter((e) => e !== 'VSTEP').map((e) => [e, e[0] + e.slice(1).toLowerCase()]);
  /* Chữ của phần tài trợ: danh sách ô lấy từ chữ gốc (src/tai-tro-chu.js), gom theo chỗ hiện */
  const TT_CARDS = () => { const K = (window.TT_DATA || {}).chu || {}, N = Object.keys(K), G = [['Trang nhận voucher', (k) => !/^(lead|vdCap|give|ct[A-Z]|res|vc|vm|msg|vid|com|errTok|errLocked|errEnded|stLead|stTok|stGet|stSend|stSee|noSuat)/.test(k) || /^vc(Free|Off|Han)$/.test(k)], ['Trang trưởng nhóm', (k) => /^(lead(?!Msg)|vdCap|give|ct[A-Z]|res|vid|com|errTok|errLocked|errEnded|stLead|stTok|stGet|stSend|stSee|noSuat)/.test(k)], ['Voucher và lời nhắn', (k) => /^(vc|vm|msg|leadMsg)/.test(k) && !/^vc(Free|Off|Han)$/.test(k)]];
    return [{ t: 'Đường dẫn', d: 'Có hiệu lực sau khi Xuất bản.', f: [['taiTro.on', 'Mở trang nhận voucher', 'sw'], ['taiTro.demo', 'Hiện nút điền mã của trường demo dưới ô nhập mã', 'sw'], ['taiTro.slug', 'Đường dẫn trên web', 'text', { mono: true, hint: 'Đang là /' + (((window.TT_DATA || {}).cfg || {}).slug || 'thanh-vien-dac-biet') + '/. Đổi thì ghi đường dẫn cũ vào ô dưới để voucher đã gửi vẫn mở được.' }], ['taiTro.oldSlugs', 'Đường dẫn cũ còn dùng (cách nhau dấu phẩy)', 'text', { mono: true }], ['taiTro.appUrl', 'App để tạo tài khoản sau khi kích hoạt', 'text', { mono: true, wide: true, hint: 'Để trống thì theo Địa chỉ app học ở Cài đặt chung. Bắt đầu bằng https://' }]] }]
      .concat(G.map(([t, f]) => ({ t, f: N.filter(f).map((k) => ['taiTro.text.' + k, String(K[k]).replace(/\n/g, ' ').slice(0, 60) + (K[k].length > 60 ? '…' : ''), K[k].length > 70 || /\n/.test(K[k]) ? 'area' : 'text']) }))); };
  const PAGES = [
    { g: 'Hôm nay', id: 'tong-quan', name: 'Tổng quan', icon: 'grid', view: () => overview() },
    { g: 'Việc cần xử lý', id: 'dang-ky-nhan', name: 'Yêu cầu tư vấn', icon: 'chat', view: () => leadsView() },
    /* Tài trợ thành viên: assets/admin/tai-tro.js (docs/luong/tai-tro.md) */
    ...[['tai-tro', 'Câu lạc bộ, phòng', 'users'], ['tai-tro-nguoi', 'Trưởng nhóm', 'user'], ['tai-tro-dot', 'Đợt tài trợ', 'clock'], ['tai-tro-ma', 'Mã đã phát', 'tag'], ['tai-tro-cai-dat', 'Cài đặt', 'gear']].map(([id, name, icon]) => ({ g: 'Tài trợ thành viên', id, name, icon, view: () => window.ITTS_TT.view(id, curSub) })),
    { g: 'Tài trợ thành viên', id: 'tai-tro-chu', name: 'Chữ và đường dẫn', icon: 'edit', d: 'Chữ trên trang nhận voucher, trang trưởng nhóm, ảnh voucher và lời nhắn. Ô trống thì dùng câu gốc. Chữ trong ngoặc nhọn như {clb}, {ma} tự thay bằng tên câu lạc bộ, mã.', cards: TT_CARDS() },
    { g: 'Trang', id: 'trang-chu', name: 'Trang chủ', icon: 'home', prev: 'index.html', d: 'Phần đầu trang chủ: câu chào, tiêu đề lớn, một dòng phụ, hai nút và ảnh app. Các khối bên dưới sửa ở các nhóm Khối giới thiệu app, Khối giá & đăng ký, Khối uy tín & hỏi đáp.', cards: [
      { t: 'Đầu trang', f: [['home.eyebrow', 'Nhãn nhỏ trên tiêu đề (nên để trống)', 'text'], ['home.by', 'Dòng ai biên soạn, dưới hai nút màn đầu (để trống là ẩn)', 'text'], ['home.h1', 'Tiêu đề lớn', 'text', { hint: 'Đặt chữ trong *dấu sao* để tô màu nhấn, ví dụ *VSTEP*.' }], ['home.lead', 'Dòng phụ (một dòng, khoảng 50 chữ cái)', 'area'], ['home.btnZalo', 'Nút đăng ký, mở popup (dùng chung cho trang kỳ thi)', 'text'], ['home.btnPlan', 'Nút chính màn đầu, đưa tới Tư vấn lộ trình (dùng chung cho trang kỳ thi)', 'text'], ['home.checks', 'Các dòng dấu tích (nên để trống cho màn đầu gọn)', 'list']] },
      { t: 'Ảnh app ở đầu trang', d: 'Ảnh chụp thật từ app, tự chụp lại mỗi khi app đổi. Ảnh học một bài trên điện thoại có clip quay thật nên tự phát.', f: [['home.imgCut', 'Thẻ cắt cận đặt cạnh điện thoại', 'sel', { options: CUT_SEL('Mặc định: Việc hôm nay') }], ['home.imgPhone', 'Ảnh điện thoại', 'img', { up: 'phone' }]] },
      { t: 'SEO trang chủ', d: 'Tiêu đề và mô tả hiện trên Google (và tab trình duyệt).', f: [['home.seoTitle', 'Tiêu đề trang (khoảng 60 ký tự)', 'text', { max: 70 }], ['home.seoDesc', 'Mô tả (khoảng 155 ký tự)', 'area', { max: 170 }]] },
      { t: 'Chia sẻ link trang chủ', d: SHARE_D, f: [['settings.ogLook', 'Kiểu ảnh chia sẻ (dùng cho mọi trang, mọi landing)', 'sel', { options: () => OG_LOOK }], ['home.ogImage', 'Ảnh riêng khi chia sẻ link (thay ảnh tự tạo)', 'photo', { up: 'og', empty: 'Đang dùng ảnh tự tạo', ph: 'Để trống: dùng ảnh chia sẻ tự tạo', clear: 'Dùng lại ảnh tự tạo' }]].concat(SHARE_F('home.', ['Mặc định: Trang chủ app', 'Mặc định: Học một bài'], 'og-trang-chu')) }
    ] },
    ...EXS.map((ex) => ({ g: 'Trang', id: 'trang-' + ex.toLowerCase(), name: 'Trang ' + ex, icon: EX_ICO[ex], prev: ex.toLowerCase() + '/index.html', d: `Trang riêng cho người tìm ${ex}: đầu trang, lời giới thiệu từng khóa, tiêu đề các khối riêng, hỏi đáp riêng. Khối dùng chung (Vì sao bỏ dở, Bên trong app…) sửa ở các nhóm Khối giới thiệu app, Khối giá & đăng ký, Khối uy tín & hỏi đáp.`, cards: [
      { t: 'Đầu trang', f: [[`exams.${ex}.name`, 'Tên gọi (menu, đường dẫn, thẻ ở trang chủ)', 'text'], [`exams.${ex}.eyebrow`, 'Nhãn nhỏ', 'text'], [`exams.${ex}.h1`, 'Tiêu đề lớn', 'text'], [`exams.${ex}.lead`, 'Lời dẫn', 'area'], [`exams.${ex}.checks`, 'Ba dòng điểm mạnh', 'list']] },
      { t: 'Ảnh app ở đầu trang', f: [[`exams.${ex}.imgCut`, 'Thẻ cắt cận đặt cạnh điện thoại', 'sel', { options: CUT_SEL(ex === 'VSTEP' ? 'Mặc định: Thẻ đề thi thử' : 'Mặc định: không hiện thẻ') }], [`exams.${ex}.imgPhone`, 'Ảnh điện thoại', 'img', { up: 'phone' }]] },
      { t: 'Thẻ kỳ thi ở trang chủ', f: [[`exams.${ex}.card`, 'Mô tả ngắn kỳ thi', 'area']] },
      { t: 'Các khóa', d: 'Tên khóa, số bài, phút mỗi bài lấy từ app. Ở đây viết lời giới thiệu riêng cho web; khóa mới thêm trong app mà chưa có dòng ở đây vẫn hiện, chỉ thiếu lời giới thiệu.', f: [[`exams.${ex}.coursesH2`, 'Tiêu đề khối Các khóa', 'text'], [`exams.${ex}.coursesP`, 'Lời dẫn', 'area'], [`exams.${ex}.courses`, 'Lời giới thiệu từng khóa', 'items', { title: (x) => courseName(x.id), f: [['id', 'Khóa', 'sel', { options: () => Object.fromEntries(D.courses.filter((c) => c.exam === ex).map((c) => [c.id, c.name])) }], ['out', 'Dòng phụ (đầu ra)', 'text'], ['desc', 'Giới thiệu', 'area'], ['main', 'Khóa nên chọn (viền nổi bật, nút Mở app trỏ tới)', 'sw']], add: { id: '', out: '', desc: '', main: false } }]] },
      { t: 'Học thử riêng trang ' + ex, d: 'Trang chủ đã có Học thử chung, nên trang ' + ex + ' dùng bộ câu riêng theo dạng đề ' + ex + '. Để trống danh sách câu thì trang này dùng lại câu của trang chủ. Số lượt học thử tính riêng cho trang này. Dạng Sắp xếp câu: ngăn các câu bằng dấu | để sắp thứ tự câu thay vì thứ tự chữ. Nên dùng dạng câu khác trang chủ (Điền từ, Đọc hiểu, Chọn từ cho chỗ trống) để mỗi trang có một kiểu.', f: [[`exams.${ex}.gameH2`, 'Tiêu đề khối Học thử trên trang này', 'text'], [`exams.${ex}.gameP`, 'Lời dẫn', 'area'], [`exams.${ex}.game.setNames`, 'Tên các bộ (dòng 1 = Bộ 1…)', 'list'], [`exams.${ex}.game.items`, '', 'items', GAME_ITEM]] },
      { t: 'Dải số liệu đầu trang', d: 'Để trống thì dùng số khóa, số bài, số đề lấy từ app. Kỳ thi chưa có đề luyện, thi thử thì ghi riêng ở đây (4 ô).', f: [[`exams.${ex}.stats`, '', 'items', { title: (x) => (x.n || '') + ' ' + (x.t || ''), f: [['n', 'Số', 'text'], ['t', 'Chữ bên dưới', 'text']], add: { n: '', t: '' } }]] },
      { t: 'Khóa đang mở dần', d: 'Bật khi app chưa có đủ bài học: thẻ khóa ghi số bài đã mở (lấy từ app), khóa chưa có bài nào đổi nút thành Hỏi lịch mở khóa, popup nhắc trước khi gửi đăng ký.', on: `exams.${ex}.byOpen`, f: [] },
      { t: 'Chữ riêng của trang này', d: 'Thay cho chữ dùng chung ở mọi trang, chỉ trên trang này. Bấm chữ trong khung xem trước cũng mở đúng ô.', f: [[`exams.${ex}.over`, '', 'items', { title: (x) => x.n || x.k, f: [['v', 'Câu riêng (để trống thì dùng chữ chung)', 'area'], ['n', 'Tên gợi nhớ', 'text'], ['k', 'Mã chữ chung (không cần sửa)', 'text']], add: { n: '', k: '', v: '' } }]] },
      { t: 'Chữ thay khi ẩn kỳ thi này', d: 'Chỉ dùng khi admin app tắt ô Hiện trên app, trang bán của kỳ thi: trang này, thẻ, giá, lựa chọn trong form tự ẩn, và các câu dưới đây thay cho câu còn nhắc kỳ thi.', f: [[`exams.${ex}.offText`, '', 'items', { title: (x) => x.v || x.k, f: [['v', 'Câu thay (để trống thì bỏ câu đó)', 'area'], ['tim', 'Chỉ thay đoạn này (để trống thì thay cả câu)', 'area'], ['k', 'Mã chữ chung (không cần sửa)', 'text']], add: { k: '', v: '' } }]] },
      { t: 'Khối Video tương tác', d: 'Giới thiệu cách học bằng video có câu hỏi xen giữa, đặt ngay dưới đầu trang. Chỉ bật cho kỳ thi mà app có video tương tác.', on: `exams.${ex}.video.on`, f: [[`exams.${ex}.video.eyebrow`, 'Nhãn nhỏ', 'text'], [`exams.${ex}.video.h2`, 'Tiêu đề', 'text'], [`exams.${ex}.video.p`, 'Lời dẫn', 'area'], [`exams.${ex}.video.steps`, 'Các bước', 'items', { title: (x) => x.h, f: [['h', 'Tiêu đề', 'text'], ['p', 'Nội dung', 'area'], ['icon', 'Icon', 'icon'], ['tone', 'Màu icon', 'sel', { options: () => TONES }]], add: { h: '', p: '', icon: 'check', tone: '' } }], [`exams.${ex}.video.img`, 'Ảnh app', 'img', { up: 'phone' }], [`exams.${ex}.video.alt`, 'Mô tả ảnh', 'text'], [`exams.${ex}.video.btn`, 'Nút mở bài mẫu trong app (để trống để ẩn)', 'text'], [`exams.${ex}.video.hash`, 'Trang app nút mở tới (phần sau địa chỉ app, vd khoa-hoc/toeic-450/buoi-1)', 'text'], [`exams.${ex}.video.btnNote`, 'Dòng nhỏ cạnh nút', 'text']] },
      { t: 'Khối ẩn trên trang này', d: 'Mỗi dòng một mã khối dùng chung không hợp với kỳ thi này: ' + Object.keys((window.ITTS_WEB.C || {}).sections || {}).join(', ') + '.', f: [[`exams.${ex}.hide`, 'Mã khối', 'list']] },
      { t: 'Tiêu đề khối riêng', f: [[`exams.${ex}.priceP`, 'Lời dẫn khối Học phí (trống = dùng chung)', 'text'], [`exams.${ex}.formatP`, 'Lời dẫn khối Cấu trúc đề (trống = dùng chung)', 'text'], [`exams.${ex}.formatH2`, 'Tiêu đề khối Cấu trúc đề', 'text'], [`exams.${ex}.priceH2`, 'Tiêu đề khối Học phí', 'text']] },
      { t: 'Hỏi đáp riêng ' + ex, d: 'Mỗi câu hiện ở đầu chủ đề đã chọn, trước các câu hỏi chung cùng chủ đề.', f: [[`exams.${ex}.faq`, '', 'items', { title: FAQ_T, f: FAQ_F, add: { q: '', a: '', g: 1 } }]] },
      { t: 'SEO trang ' + ex, d: 'Tiêu đề và mô tả hiện trên Google (và tab trình duyệt).', f: [[`exams.${ex}.seoTitle`, 'Tiêu đề trang', 'text', { max: 70 }], [`exams.${ex}.seoDesc`, 'Mô tả', 'area', { max: 170 }]] },
      { t: 'Chia sẻ link trang ' + ex, d: SHARE_D + ' Kiểu ảnh chọn ở Trang chủ › Chia sẻ link trang chủ.', f: [[`exams.${ex}.ogImage`, 'Ảnh riêng khi chia sẻ link (thay ảnh tự tạo)', 'photo', { up: 'og', empty: 'Đang dùng ảnh tự tạo', ph: 'Để trống: dùng ảnh chia sẻ tự tạo', clear: 'Dùng lại ảnh tự tạo' }]].concat(SHARE_F(`exams.${ex}.`, ['Mặc định: Luyện tập ' + ex, 'Mặc định: Thi thử ' + ex], 'og-' + ex.toLowerCase())) }
    ] })),
    { g: 'Trang', id: 'chinh-sach', name: 'Chính sách', icon: 'shield', prev: 'dieu-khoan-su-dung/index.html', d: '7 trang chính sách ở chân trang. App dẫn tới đúng các trang này nên chỉ sửa ở đây. Sửa nội dung thì đổi luôn ngày có hiệu lực, và báo khách trước ít nhất 7 ngày.', cards: [
      { t: 'Chung', f: [['policies.date', 'Ngày có hiệu lực (ngày/tháng/năm)', 'text'], ['policies.updated', 'Dòng đầu trang ({ngay} = ngày có hiệu lực)', 'text'], ['policies.nav', 'Tên cột ở chân trang', 'text'], ['footer.biz', 'Thông tin đăng ký kinh doanh ở chân trang', 'area']] },
      { t: 'Các trang', d: 'Cách viết: ## tiêu đề, ### tiêu đề nhỏ, - gạch đầu dòng, 1. đánh số, | ô | ô | là một dòng của bảng, // là xuống dòng trong ô. Chữ trong ngoặc nhọn tự lấy từ app: {hotline}, {zalo}, {email}, {nganHang}, {soTaiKhoan}, {gia1}, {gia1B2}, {gia1M}, {gia15}, {giaDaHoc5}, {giaHoan15}, {giaBuoi15}, {giaBuoi15M}, {giaDoi}.', f: [['policies.list', '', 'items', { title: (x) => x.name || x.slug, f: [['name', 'Tên ngắn ở chân trang', 'text'], ['h1', 'Tiêu đề trang', 'text'], ['body', 'Nội dung', 'area'], ['seoTitle', 'Tiêu đề trên Google', 'text', { max: 70 }], ['seoDesc', 'Mô tả trên Google', 'area', { max: 170 }]] }]] },
      { t: 'Thanh cookie', d: 'Hiện ở góc dưới mọi trang khi web có gắn công cụ đo lường. Đo lường chỉ đặt cookie khi người xem bấm Đồng ý.', f: [['cookie.short', 'Câu ngắn trên điện thoại (bấm vào mở chính sách)', 'text'], ['cookie.text', 'Câu hỏi', 'area'], ['cookie.link', 'Chữ liên kết tới chính sách', 'text'], ['cookie.no', 'Nút từ chối', 'text'], ['cookie.yes', 'Nút đồng ý', 'text'], ['cookie.open', 'Nút ở chân trang để đổi lựa chọn', 'text']] }
    ] },
    { g: 'Trang', id: 'trang-404', name: 'Trang không tìm thấy', icon: 'help', prev: '404.html', d: 'Hiện khi người xem mở một đường dẫn không có (link cũ, gõ sai). Ba nút về trang chủ, trang các kỳ thi giữ nguyên; tên trang kỳ thi lấy từ Menu.', cards: [
      { t: 'Nội dung', f: [['notFound.eyebrow', 'Nhãn nhỏ', 'text'], ['notFound.h1', 'Tiêu đề', 'text'], ['notFound.p', 'Lời dẫn', 'area'], ['notFound.btn', 'Nút về trang chủ', 'text'], ['notFound.title', 'Tiêu đề tab trình duyệt', 'text'], ['notFound.desc', 'Mô tả', 'text']] }
    ] },
    { g: 'Khối giới thiệu app', id: 'lam-thu', name: 'Học thử', icon: 'play', prev: 'index.html', at: 'lam-thu', cards: [secCard('lam-thu', 'Khối Học thử', 'Một phần học mini ngay đầu trang, làm trong khoảng 30 giây: nối cặp, sắp xếp câu, chọn đáp án, đúng sai, lật thẻ, có combo và bé phản ứng như trong app. Chia câu thành nhiều bộ (mỗi bộ 4 đến 6 câu), câu dễ, mở đầu bằng Nối cặp cho bắt mắt, nội dung đúng với tên bộ, để người xem thấy vui chứ không phải đi thi.'), { t: 'Các câu', f: [['game.pickLabel', 'Nhãn phần chọn bộ', 'text'], ['game.setNames', 'Tên các bộ (dòng 1 = Bộ 1, dòng 2 = Bộ 2…)', 'list'], ['game.flipAsk', 'Lời dặn chung trên thẻ lật', 'text'], ['game.matchAsk', 'Lời dặn chung câu Nối cặp', 'text'], ['game.orderAsk', 'Lời dặn chung câu Sắp xếp câu', 'text'], ['game.items', '', 'items', GAME_ITEM]] }, { t: 'Nhãn và nút trong lúc làm', d: 'Nhãn kiểu câu hiện trên mỗi câu, và các nút, chữ nhỏ dùng chung cho mọi bộ câu (cả trang chủ và trang kỳ thi).', f: [['game.heroSay', 'Lời bé mời làm thử ở màn đầu', 'text'], ['game.hint', 'Dòng mời bấm thử (hiện trên khung, ẩn khi người xem bấm ô đầu tiên)', 'text'], ['game.tags.match', 'Nhãn câu Nối cặp', 'text'], ['game.tags.pick', 'Nhãn câu Chọn đáp án', 'text'], ['game.tags.tf', 'Nhãn câu Đúng hay sai', 'text'], ['game.tags.flip', 'Nhãn thẻ lật', 'text'], ['game.tags.fill', 'Nhãn câu Điền từ', 'text'], ['game.tags.read', 'Nhãn câu Đọc hiểu', 'text'], ['game.tags.gap', 'Nhãn câu Chọn từ cho chỗ trống', 'text'], ['game.flipHint', 'Chữ nhỏ trên thẻ lật', 'text'], ['game.orderPh', 'Chữ chờ trong ô ghép câu', 'text'], ['game.checkBtn', 'Nút kiểm tra (câu Điền từ)', 'text'], ['game.nextBtn', 'Nút sang câu tiếp', 'text'], ['game.statCombo', 'Màn xong: chữ dưới số combo', 'text'], ['game.statRight', 'Màn xong: chữ dưới số câu đúng', 'text'], ['game.btnZalo', 'Hết lượt học thử: nút nhắn Zalo', 'text']] }, { t: 'Màn ăn mừng khi xong', f: [['game.endTitle', 'Tiêu đề', 'text'], ['game.endText', 'Lời mời', 'area'], ['game.btnLead', 'Nút đăng ký (mở popup)', 'text'], ['game.btnApp', 'Nút mở app', 'text'], ['game.againLeft', 'Nút làm bộ khác ({left} = số lượt còn lại)', 'text']] }, { t: 'Giới hạn lượt học thử', d: 'Mỗi lượt là một bộ câu. Khi bấm làm lại, người xem sang bộ kế tiếp, hết bộ thì quay lại bộ 1. Lượt được đếm khi họ trả lời câu đầu của bộ và lưu trên máy của họ. Khung xem trước trong quản trị không bị giới hạn.', f: [['game.maxPlays', 'Số lượt tối đa mỗi người', 'sel', { num: true, options: () => ({ 1: '1 lượt', 2: '2 lượt', 3: '3 lượt', 4: '4 lượt', 5: '5 lượt', 6: '6 lượt', 8: '8 lượt', 10: '10 lượt' }) }], ['game.outTitle', 'Tiêu đề khi hết lượt', 'text'], ['game.outText', 'Lời mời khi hết lượt ({max} = số lượt tối đa)', 'area']] }] },
    { g: 'Khối giới thiệu app', id: 'dan-buoc', name: 'Học từng bước, Mentor', icon: 'guide', prev: 'index.html', at: 'dan-buoc', cards: [secCard('dan-buoc', 'Khối Học từng bước', 'Khối này nằm ngay sau Học thử ở trang chủ (trang kỳ thi đã có phần tính năng chi tiết nên không lặp lại), để giới thiệu app hướng dẫn học từng bước. Chỉ ghi điều app đang làm được.', [['guideSteps', 'Các bước', 'items', { title: (x) => x.h, f: [['h', 'Tiêu đề', 'text'], ['p', 'Nội dung', 'area'], ['img', 'Ảnh minh họa trong khung điện thoại (để trống thì hiện icon)', 'img', { up: 'phone' }], ['icon', 'Icon (khi không có ảnh)', 'icon'], ['tone', 'Màu icon', 'sel', { options: () => TONES }]], add: { h: '', p: '', img: '', icon: 'check', tone: '' } }]]), secCard('mentor-them', 'Khối Mentor', 'Khối này nằm ngay sau Học phí, gồm chữ và ảnh chụp thật trang Hỏi Mentor của app (ảnh tự chụp lại khi app đổi). Bảng giá một ngày, một tuần, một tháng lấy từ app (admin app › Giá Mentor), kèm nhãn Giá tạm nếu app đang để giá tạm. Gói Chấm, chữa đề thi thử chỉ bán trong app nên không đưa lên web. Chỉ ghi đúng việc Mentor làm là hỏi bài và chữa bài ngắn.', [['mentorCard.tag', 'Nhãn nhỏ', 'text'], ['mentorCard.h', 'Tiêu đề', 'text'], ['mentorCard.p', 'Lời giới thiệu', 'area'], ['mentorCard.points', 'Lợi ích (mỗi dòng một ý)', 'list'], ['mentorCard.img', 'Ảnh minh họa (mặc định: ảnh chụp thật trang Hỏi Mentor trên điện thoại)', 'img', { up: 'phone' }], ['mentorCard.alt', 'Mô tả ảnh (cho người dùng trình đọc màn hình, Google)', 'text'], ['mentorCard.chip1', 'Nhãn nổi trên ảnh 1', 'text'], ['mentorCard.chip2', 'Nhãn nổi trên ảnh 2', 'text'], ['mentorCard.offerSub', 'Dòng nhỏ dưới bảng giá Mentor', 'text'], ['mentorCard.btn', 'Nút (mở popup, chọn sẵn Có Mentor)', 'text']])] },
    { g: 'Khối giới thiệu app', id: 'chon-ky-thi', name: 'Chọn kỳ thi', icon: 'cap', prev: 'index.html', at: 'chon-ky-thi', cards: [secCard('chon-ky-thi', 'Khối Chọn kỳ thi (trang chủ)', 'Mỗi kỳ thi có một thẻ. Khi bấm thẻ, người xem sang trang kỳ thi và tới thẳng danh sách chặng. Mô tả từng kỳ thi sửa ở trang của kỳ thi đó.', [['sections.chon-ky-thi.go', 'Chữ cuối thẻ ({ex} = tên kỳ thi)', 'text'], ['sections.chon-ky-thi.help', 'Dòng cho người chưa chọn được (để trống để ẩn)', 'text'], ['sections.chon-ky-thi.helpBtn', 'Chữ liên kết mở popup đăng ký', 'text']])] },
    { g: 'Khối giới thiệu app', id: 'van-de', name: 'Vì sao hay bỏ dở', icon: 'target', prev: 'index.html', at: 'van-de', cards: [secCard('van-de', 'Khối Vì sao hay bỏ dở', 'Bốn khó khăn người tự học hay gặp. Khi bấm thẻ, trang cuộn tới tính năng giúp giải quyết khó khăn đó.', [['sections.van-de.go', 'Chữ cuối thẻ', 'text'], ['sections.van-de.back', 'Nút quay lại (hiện sau khi bấm thẻ)', 'text'], ['pains', 'Các thẻ', 'items', { title: (x) => x.h, f: [['h', 'Tiêu đề', 'text'], ['p', 'Nội dung', 'area'], ['icon', 'Icon', 'icon'], ['tone', 'Màu icon', 'sel', { options: () => TONES }], ['link', 'Bấm thẻ cuộn tới', 'sel', { options: () => ANCHORS() }]], add: { h: '', p: '', icon: 'check', tone: '', link: '#hoc-phi' } }]])] },
    { g: 'Khối giới thiệu app', id: 'video', name: 'Video giới thiệu', icon: 'video', prev: 'index.html', at: 'video', d: 'Video quay tự động từ app thật, nằm ngay dưới phần đầu mỗi trang. Mỗi đêm máy xem app có đổi không, cảnh nào đổi thì quay lại cảnh đó. Đổi trang nào chiếu video nào thì lên web ngay khi xuất bản; đổi câu phụ đề thì video có câu mới vào sáng hôm sau.', cards: [
      { t: 'Khối Video', d: 'Tắt thì mọi trang ẩn video.', on: 'videos.on', f: [['videos.h2', 'Tiêu đề khối (để trống: mỗi trang dùng tên video của trang đó)', 'text'], ['videos.p', 'Dòng phụ (nên để trống)', 'text'], ['ui.toWeb', 'Landing: tên link về trang chủ ở chân trang', 'text'], ['ui.vdTry', 'Nút dưới video (tới khối Học thử của trang, trang không có khối đó thì mở học thử trong app)', 'text'], ['ui.vdLen', 'Dòng thời lượng dưới video ({giay} = số giây)', 'text'], ['ui.vdPlay', 'Tên nút phát (cho máy đọc màn hình)', 'text'], ['ui.vdPause', 'Tên nút dừng (cho máy đọc màn hình)', 'text']] },
      { t: 'Trang nào chiếu video nào', d: 'Để mặc định thì trang kỳ thi nào chiếu video kỳ thi đó.', f: [['home', 'Trang chủ']].concat(EXS.map((e) => [e, 'Trang ' + e]), ((window.ITTS_WEB.C.landings) || []).map((l) => ['lan-' + l.id, 'Landing ' + (l.name || l.id)])).map(([k, n]) => ['videos.cho.' + k, n, 'sel', { options: () => Object.assign({ '': 'Mặc định', '-': 'Không hiện video' }, Object.fromEntries(Object.entries(window.ITTS_WEB.phim || {}).map(([id, p]) => [id, p.ten + ' (' + Math.round(p.ngang.dai) + ' giây)']))) }]) },
      { t: 'Câu phụ đề từng cảnh', d: 'Để trống thì dùng câu gốc ghi ngay cạnh ô. Mỗi câu nhiều nhất 13 tiếng, dài hơn thì video giữ câu gốc. Đặt chữ trong *dấu sao* để tô đỏ. Thời gian hiện tự tính theo độ dài câu.', f: [].concat(...Object.entries(((window.ITTS_WEB.phimTin || {}).canh) || {}).map(([id, c]) => c.cau.map((t, i) => ['videos.phuDe.' + id + '.c' + i, c.ten + ', câu ' + (i + 1), 'text', { wide: true, hint: 'Câu gốc: ' + t }]))) },
      { t: 'Câu kết từng video', f: Object.entries(((window.ITTS_WEB.phimTin || {}).ket) || {}).map(([id, k]) => ['videos.phuDe.ket-' + id + '.chu', ((window.ITTS_WEB.phim || {})[id] || {}).ten || id, 'text', { wide: true, hint: 'Câu gốc: ' + k.chu }]) }] },
    { g: 'Khối giới thiệu app', id: 'xem-app', name: 'Bên trong app', icon: 'mobile', prev: 'index.html', at: 'xem-app', cards: [secCard('xem-app', 'Khối Bên trong app', 'Ba clip quay thật trong app (tự quay lại mỗi khi app đổi). Ở đây sửa chữ trên các nút chọn clip. Nút thứ 4 chỉ hiện ở trang APTIS.', [['demos', 'Các nút chọn clip', 'items', { title: (x) => x.t, fixed: true, f: [['t', 'Tiêu đề', 'text'], ['d', 'Mô tả', 'area']] }]])] },
    { g: 'Khối giới thiệu app', id: 'tinh-nang', name: 'Một bài học', icon: 'book', prev: 'index.html', at: 'tinh-nang', cards: [secCard('tinh-nang', 'Khối Một bài học', 'Năm phần của một bài học. Trên trang kỳ thi, tên phần cuối tự đổi theo kỳ thi.', [['sections.tinh-nang.eyebrowExam', 'Nhãn nhỏ trên trang kỳ thi', 'text'], ['sections.tinh-nang.pExam', 'Lời dẫn trên trang kỳ thi', 'area'], ['steps', 'Năm phần', 'items', { title: (x) => x.b, f: [['b', 'Tên phần', 'text'], ['s', 'Mô tả', 'text']], add: { b: '', s: '' } }]])] },
    { g: 'Khối giới thiệu app', id: 'chi-tiet', name: 'Tính năng chi tiết', icon: 'layers', prev: 'index.html', at: 'buoi-hoc', cards: [{ t: 'Khối Tính năng chi tiết', d: 'Các khối chữ và ảnh xen kẽ: học một bài, sổ câu sai, lộ trình, thi thử, học như chơi. Thẻ nào có bản riêng cho APTIS, TOEIC thì trang đó dùng bản riêng.', on: 'sections.chi-tiet.on', f: [mobF('chi-tiet', true), ['ui.swipeHint', 'Chữ dưới thẻ vuốt ngang trên điện thoại (kèm chấm vị trí)', 'text'], ['feats', '', 'items', { title: (x) => x.h3, f: [['on', 'Hiện khối này', 'sw'], ['eyebrow', 'Nhãn nhỏ', 'text'], ['h3', 'Tiêu đề', 'text'], ['p', 'Nội dung', 'area'], ['items', 'Các dòng đánh dấu', 'list'], ['img', 'Ảnh app', 'img'], ['alt', 'Mô tả ảnh (cho người khiếm thị, Google)', 'text'], ['chips', 'Hai chú thích nổi quanh ảnh', 'list'], ...EX_SFX.flatMap(([e, k]) => [['h3' + k, `Tiêu đề trên trang ${e} (trống = như trên)`, 'text'], ['p' + k, `Nội dung trên trang ${e}`, 'area'], ['items' + k, `Các dòng trên trang ${e}`, 'list'], ['img' + k, `Ảnh trên trang ${e}`, 'img']])], add: { id: '', on: true, eyebrow: '', h3: '', p: '', items: [], img: 'may-tinh/trang-chu', alt: '', chips: [] } }]] }] },
    { g: 'Khối giới thiệu app', id: 'tien-ich', name: 'Tiện ích', icon: 'sparkle', prev: 'index.html', at: 'tien-ich', cards: [secCard('tien-ich', 'Khối Tiện ích', 'Các thẻ nhỏ, xếp 3 cột trên máy tính (nên để số thẻ chia hết cho 3).', [['minis', 'Các thẻ', 'items', { title: (x) => x.h, f: [['h', 'Tiêu đề', 'text'], ['p', 'Nội dung', 'area'], ['img', 'Ảnh minh họa trong khung điện thoại (để trống thì hiện icon)', 'img', { up: 'phone' }], ['icon', 'Icon (khi không có ảnh)', 'icon'], ['tone', 'Màu icon', 'sel', { options: () => TONES }]], add: { h: '', p: '', img: '', icon: 'check', tone: '' } }]])] },
    { g: 'Khối giới thiệu app', id: 'be-dong-hanh', name: 'Khối Bạn đồng hành', icon: 'user', prev: 'index.html', at: 'be-dong-hanh', cards: [secCard('be-dong-hanh', 'Khối Bạn đồng hành', 'Tên, tính cách, câu thoại và hình các bé lấy từ app (admin app › Trải nghiệm học viên › Bạn đồng hành). Bé hiện đầu tiên chọn ở Cài đặt › Bé và giao diện.', [['sections.be-dong-hanh.note', 'Dòng ghi chú cuối khối', 'area'], ['sections.be-dong-hanh.lineHi', 'Nhãn câu bé nói lúc mở app', 'text'], ['sections.be-dong-hanh.lineOk', 'Nhãn câu bé nói khi làm đúng', 'text'], ['sections.be-dong-hanh.lineNo', 'Nhãn câu bé nói khi làm sai', 'text']])] },
    { g: 'Khối giới thiệu app', id: 'khoa-hoc', name: 'Các khóa, cấu trúc đề', icon: 'cards', prev: 'vstep/index.html', at: 'khoa-hoc', cards: [secCard('khoa-hoc', 'Khối Các khóa (trang kỳ thi)', 'Tiêu đề và lời dẫn riêng từng kỳ thi sửa ở trang của từng kỳ thi.', [['sections.khoa-hoc.link', 'Chữ liên kết trên thẻ khóa (mở popup, chọn sẵn đầu ra của chặng)', 'text'], ['sections.khoa-hoc.linkSoon', 'Chữ nút khi kỳ thi đang mở dần (mở Zalo)', 'text'], ['sections.khoa-hoc.ciTry', 'Popup chi tiết: nút học thử trong app', 'text'], ['sections.khoa-hoc.ciSoon', 'Popup chi tiết: câu thay bảng giá khi kỳ thi đang mở dần', 'area'], ['sections.khoa-hoc.alt', 'Dòng gợi ý kỳ thi còn lại ({other} = các kỳ thi còn lại, để trống để ẩn)', 'text'], ['sections.khoa-hoc.altGo', 'Chữ liên kết sang kỳ thi còn lại', 'text'], ['sections.khoa-hoc.goalTag', 'Nhãn trên ô số thứ tự chặng', 'text'], ['sections.khoa-hoc.mainTag', 'Nhãn khóa nên chọn', 'text'], ['sections.khoa-hoc.soonTag', 'Nhãn khóa app chưa có bài nào (tự theo app; ghi dấu - để ẩn)', 'text'], ['sections.khoa-hoc.partTag', 'Nhãn khóa app mới mở một phần ({so} bài đã mở, {tong} tổng số bài; ghi dấu - để ẩn)', 'text'], ['sections.khoa-hoc.sesUnit', 'Chữ sau số bài', 'text'], ['sections.khoa-hoc.minUnit', 'Chữ sau số phút', 'text'], ['sections.khoa-hoc.hourUnit', 'Chữ sau số giờ (khóa ghi cố định thời lượng bài học, vd 2 giờ)', 'text'], ['sections.khoa-hoc.ciLink', 'Popup Chi tiết khóa: chữ nút mở trên thẻ (nội dung popup lấy từ admin app › Khóa học › khóa › Trang giới thiệu)', 'text'], ['sections.khoa-hoc.ciLevel', 'Popup: nhãn đầu vào → đầu ra ({from}, {to})', 'text'], ['sections.khoa-hoc.ciFromMo', 'Popup: dòng giá ngay dưới tên chặng ({gia} = giá 1 tháng, theo Early bird nếu có)', 'text'], ['sections.khoa-hoc.ciWho', 'Popup: tiêu đề Dành cho ai', 'text'], ['sections.khoa-hoc.ciTest', 'Popup: liên kết Chưa biết trình độ (mở popup tư vấn; để trống để ẩn)', 'text'], ['sections.khoa-hoc.ciCan', 'Popup: tiêu đề Học xong làm được gì', 'text'], ['sections.khoa-hoc.ciChecks', 'Popup: tiêu đề Mốc kiểm tra, Mock', 'text'], ['sections.khoa-hoc.ciMock', 'Popup: chú thích chữ Mock (hiện khi khóa có Mock; để trống để ẩn)', 'text'], ['sections.khoa-hoc.ciNext', 'Popup: tiêu đề Bước tiếp theo', 'text'], ['sections.khoa-hoc.ciPrice', 'Popup: tiêu đề Học phí (giá lấy từ gói của app)', 'text'], ['sections.khoa-hoc.ciPay', 'Popup: ghi chú dưới học phí (để trống để ẩn)', 'text'], ['sections.khoa-hoc.ciBtn', 'Popup: nút chính (mở popup đăng ký, chọn sẵn khóa)', 'text'], ['sections.khoa-hoc.ciPlans', 'Popup: liên kết xuống bảng học phí', 'text']], { skip: ['h2', 'p'] }), secCard('cau-truc-de', 'Khối Cấu trúc đề (trang kỳ thi)', 'Bảng cấu trúc đề lấy từ app (admin app › Kỳ thi › Thông tin kỳ thi). Ở đây sửa tên các cột.', [['sections.cau-truc-de.colSkill', 'Cột kỹ năng', 'text'], ['sections.cau-truc-de.colTime', 'Cột thời gian', 'text'], ['sections.cau-truc-de.colParts', 'Cột số phần, số câu', 'text'], ['sections.cau-truc-de.colWhat', 'Cột nội dung', 'text']], { skip: ['h2'] }), secCard('quy-doi', 'Khối Quy đổi điểm (trang VSTEP)', 'Bảng quy đổi lấy từ app (admin app › Kỳ thi › Thông tin kỳ thi).', [['sections.quy-doi.foot', 'Ghi chú cuối bảng', 'area'], ['sections.quy-doi.avgLabel', 'Nhãn điểm trung bình', 'text'], ['sections.quy-doi.empty', 'Chữ khi chưa nhập đủ điểm', 'text'], ['sections.quy-doi.level', 'Kết quả bậc ({bac} = bậc đạt được)', 'text'], ['sections.quy-doi.below', 'Kết quả khi chưa đạt bậc nào', 'text'], ['sections.quy-doi.need', 'Gợi ý lên bậc ({diem} = số điểm còn thiếu, {bac} = bậc kế tiếp)', 'text'], ['sections.quy-doi.top', 'Khi đã ở bậc cao nhất', 'text'], ['sections.quy-doi.colBand', 'Bảng: cột điểm', 'text'], ['sections.quy-doi.colLevel', 'Bảng: cột bậc', 'text'], ['sections.quy-doi.colNote', 'Bảng: cột mô tả', 'text']])] },
    { g: 'Khối giá & đăng ký', id: 'hoc-phi', name: 'Học phí', icon: 'wallet', prev: 'index.html', at: 'hoc-phi', cards: [secCard('hoc-phi', 'Khối Học phí', 'Giá 1 tháng và nút sang phần Tư vấn lộ trình. Giá, chiến dịch ưu đãi, học 1-1 và việc kỳ thi nào chung một học phí đều lấy từ app (admin app › Bán hàng), ở đây sửa chữ. {goiThi} = các kỳ thi trong gói của trang. Thanh chọn số tháng nằm trong popup và ở landing Học phí. {kythi} = kỳ thi của trang.', [['sections.hoc-phi.pExam', 'Lời dẫn trên trang kỳ thi', 'area'], ['sections.hoc-phi.k1App', 'Mentor theo ngày, tháng: dòng cần gói app, dưới nút', 'text'], ['sections.hoc-phi.bestTag', 'Nhãn trên mốc tháng gợi ý', 'text'], ['sections.hoc-phi.moName', 'Tên mốc tháng ({thang})', 'text'], ['sections.hoc-phi.moAsk', 'Câu hỏi trên thanh trượt', 'text'], ['sections.hoc-phi.moItemsOpen', 'Kỳ thi đang mở dần: các dòng gói học có gì ({so} = số bài mẫu)', 'list'], ['sections.hoc-phi.moSoon', 'Kỳ thi đang mở dần: nút (mở Zalo)', 'text'], ['sections.hoc-phi.moOpen', 'Kỳ thi đang mở dần: câu dưới nút', 'area'], ['sections.hoc-phi.moBtn', 'Nút trên thẻ ({thang})', 'text'], ['sections.hoc-phi.moBtnTv', 'Nút trên thẻ khi app đang tắt mua', 'text'], ['sections.hoc-phi.moPick', 'Thanh chọn kỳ thi khi các kỳ thi khác giá (trình đọc màn hình)', 'text'], ['sections.hoc-phi.moItems', 'Các ý gồm những gì', 'list'], ['sections.hoc-phi.moUnit', 'Chữ sau giá', 'text'], ['sections.hoc-phi.moOneSoon', 'Trang chủ: chữ dưới giá của kỳ thi đang mở dần', 'text'], ['sections.hoc-phi.moSelf', 'Nút mở popup tự chọn số tháng', 'text'], ['sections.hoc-phi.moHan', 'Dưới thanh số tháng: hạn học ({ngay})', 'text'], ['sections.hoc-phi.moFitOk', 'Dưới thanh số tháng: đủ học hết lộ trình ({thang})', 'text'], ['sections.hoc-phi.moFitLess', 'Dưới thanh số tháng: ít hơn số tháng cần ({can} = số tháng cần)', 'text'], ['sections.hoc-phi.moFitMore', 'Dưới thanh số tháng: nhiều hơn số tháng cần ({can})', 'text'], ['sections.hoc-phi.moFitAsk', 'Dưới thanh số tháng: lời mời khi khách chưa trả lời Tư vấn lộ trình', 'text'], ['sections.hoc-phi.moTitle', 'Tên khung giá gói app', 'text'], ['sections.hoc-phi.moCo', 'Gói app: chữ Bao gồm', 'text'], ['sections.hoc-phi.moKo', 'Gói app: chữ Không bao gồm', 'text'], ['sections.hoc-phi.moKhong', 'Gói app: các ý không bao gồm', 'list'], ['sections.hoc-phi.moKhongKy', 'Gói app: ý không gồm kỳ thi khác ({kythi})', 'text'], ['sections.hoc-phi.moXem', 'Điện thoại: nút mở phần còn lại của thẻ Gói app', 'text'], ['sections.hoc-phi.moTinh', 'Gói app: tiêu đề Cách tính học phí', 'text'], ['sections.hoc-phi.moTinhs', 'Gói app: các ý cách tính học phí', 'list'], ['sections.hoc-phi.moTong', 'Gói app: chữ trước tổng tiền', 'text'], ['sections.hoc-phi.moTv', 'Gói app: chữ nhỏ khi khách đã tư vấn xong', 'text'], ['sections.hoc-phi.moDoi', 'Gói app: nút mở thanh số tháng', 'text'], ['sections.hoc-phi.goiChon', 'Trang có nhiều gói: chữ thay cho tên kỳ thi ở dòng quyền lợi', 'text'], ['sections.hoc-phi.moCalc', 'Nút xuống khối Tư vấn lộ trình', 'text'], ['sections.hoc-phi.stripMo', 'Dải giá ở trang kỳ thi: chữ đầu', 'text'], ['sections.hoc-phi.moColM', 'Bảng giá đủ (landing Học phí): cột số tháng', 'text'], ['sections.hoc-phi.moColP', 'Bảng giá đủ: cột học phí', 'text'], ['sections.hoc-phi.trust', 'Các dòng giúp người xem yên tâm, nằm dưới bảng giá (mỗi dòng một ý ngắn, chỉ ghi điều có thật; {branches} = số cơ sở)', 'list'], ['sections.hoc-phi.tvAsk', 'Câu hỏi cạnh nút tư vấn', 'text'], ['sections.hoc-phi.tvBtn', 'Nút tư vấn', 'text'], ['sections.hoc-phi.note', 'Ghi chú dưới bảng giá', 'area'], ['sections.hoc-phi.fine', 'Dòng nhỏ cuối bảng giá (xóa hết để ẩn)', 'text'], ['sections.hoc-phi.stripBtn', 'Dải giá: nút xuống Học phí', 'text']]), { t: 'Chữ của cách bán cũ', d: 'Chỉ hiện trên web khi admin app tắt Bán theo tháng (quay lại Khóa lẻ, Trọn bộ). Đang bán theo tháng thì không cần sửa.', f: [['sections.hoc-phi.ownPrice', 'Trang chủ: dòng cho kỳ thi có giá riêng ({ex}, {gia} = giá khóa lẻ thấp nhất)', 'text'], ['sections.hoc-phi.ownPriceBtn', 'Trang chủ: chữ liên kết của dòng đó', 'text'], ['sections.hoc-phi.leTitle', 'Tên thẻ Khóa lẻ', 'text'], ['sections.hoc-phi.leUnit', 'Khóa lẻ: chữ nhỏ ngay sau giá ({thang} = số tháng học). Ghi rõ giá một khóa, trả một lần, để không bị hiểu là trả theo kỳ', 'text'], ['sections.hoc-phi.leSub', 'Khóa lẻ: dòng dưới giá ({gia} = giá gói dài nhất, {thang} = số tháng gói dài nhất)', 'text'], ['sections.hoc-phi.leItems', 'Quyền lợi Khóa lẻ', 'list'], ['sections.hoc-phi.leBtn', 'Nút Khóa lẻ', 'text'], ['sections.hoc-phi.fullUnit', 'Trọn bộ, Trọn bộ + Mentor: chữ nhỏ ngay sau giá ({thang} = số tháng học), cũng dùng ở dải giá đầu trang', 'text'], ['sections.hoc-phi.fullSub', 'Trọn bộ: dòng dưới giá ({n} = số khóa trong lộ trình, {gia} = giá tính ra mỗi tháng)', 'text'], ['sections.hoc-phi.fullItems', 'Quyền lợi Trọn bộ', 'list'], ['sections.hoc-phi.fullBtn', 'Nút Trọn bộ', 'text'], ['sections.hoc-phi.fullmSub', 'Trọn bộ + Mentor: dòng dưới giá ({thang} = số tháng Mentor)', 'text'], ['sections.hoc-phi.fullmItems', 'Quyền lợi Trọn bộ + Mentor', 'list'], ['sections.hoc-phi.fullmBtn', 'Nút Trọn bộ + Mentor', 'text'], ['sections.hoc-phi.stripLe', 'Trang kỳ thi: dải giá dưới các khóa, chữ Khóa lẻ', 'text'], ['sections.hoc-phi.stripFull', 'Dải giá: chữ Trọn bộ', 'text'], ['sections.hoc-phi.leEbSub', 'Thẻ Khóa lẻ khi Early bird chạy: dòng thay cho giá 12 tháng', 'text'], ['sections.khoa-hoc.ciFrom', 'Popup chi tiết khóa: dòng giá ({gia})', 'text'], ['sections.khoa-hoc.ciFull', 'Popup chi tiết khóa: dòng gói Trọn bộ ({n}, {goi})', 'text'], ['leadPop.kindLe', 'Câu 2: chữ Một khóa', 'text'], ['leadPop.kindFull', 'Câu 2: chữ Cả lộ trình', 'text'], ['leadPop.kindFullTag', 'Câu 2: chữ nhỏ dưới nút Cả lộ trình (để trống thì hiện chữ Gợi ý)', 'text'], ['leadPop.courseLabel', 'Một khóa: câu chọn khóa', 'text'], ['leadPop.termLabel', 'Một khóa: nhãn thời hạn', 'text'], ['leadPop.openNone', 'Nhắc khi khóa chưa mở bài nào ({khoa})', 'area'], ['leadPop.openPart', 'Nhắc khi khóa mới mở một phần ({khoa}, {so}, {tong})', 'area'], ['leadPop.incLabel', 'Cả lộ trình: nhãn trước các khóa (khóa lấy từ lộ trình của app)', 'text'], ['leadPop.incTerm', 'Cả lộ trình: thời hạn ({thang} = số tháng)', 'text'], ['leadPop.fullGift', 'Cả lộ trình: dòng quà tặng', 'text'], ['leadPop.ownLabel', 'Cả lộ trình: ô Tôi đã có khóa', 'text'], ['leadPop.ownCart', 'Đã có khóa (ngoài giờ Early bird): dòng phụ ở dòng tổng', 'text'], ['leadPop.ownPrice', 'Đã có khóa (ngoài giờ Early bird): chữ thay cho số tổng', 'text'], ['leadPop.fullNote', 'Cả lộ trình: ghi chú (trong giờ Early bird thay bằng câu cho người đã có khóa ở Cài đặt › Early bird)', 'area'], ['leadPop.cartLe', 'Dòng tổng Khóa lẻ ({khoa}, {thang})', 'text'], ['leadPop.cartFull', 'Dòng tổng Trọn bộ ({goi}, {n} = số khóa, {thang})', 'text'], ['sections.lap-lo-trinh.pkLe', 'Tên gói 1 khóa lẻ', 'text'], ['sections.lap-lo-trinh.pkLeN', 'Tên gói nhiều khóa lẻ', 'text'], ['sections.lap-lo-trinh.pkHan', 'Hạn Trọn bộ', 'text'], ['sections.lap-lo-trinh.pkExt', 'Câu thêm vào khi lộ trình dài hơn thời hạn của gói ({thang} = số tháng cần gia hạn)', 'text']] }] },
    { g: 'Khối giá & đăng ký', id: 'lap-lo-trinh', name: 'Tư vấn lộ trình', icon: 'clock', prev: 'index.html', at: 'lap-lo-trinh', cards: [secCard('lap-lo-trinh', 'Khối Tư vấn lộ trình theo mục tiêu', 'Cùng câu hỏi, cùng cách tính với trang Tư vấn lộ trình của app. Lựa chọn trong từng câu, số giờ, khả năng đạt (%), cách tăng khả năng đạt (kể cả chữ trong popup nút chữ i) và câu kết luận (kịp, sát giờ, chưa kịp) sửa ở admin app › Bán hàng › Trang chọn lộ trình; web tự lấy theo khi đồng bộ.', [['sections.lap-lo-trinh.danTx', 'Dòng dẫn xuống Mentor ở Học phí', 'text'], ['sections.lap-lo-trinh.danBtn', 'Link trong dòng dẫn', 'text'], ['sections.lap-lo-trinh.pickLate', 'Nhãn trên giá khi chưa kịp ngày thi', 'text'], ['sections.lap-lo-trinh.pkSub', 'Form đăng ký: dòng dưới tên gói ({dau})', 'text'], ['sections.lap-lo-trinh.pickOwn', 'Nhãn đó khi khách tự chọn số tháng khác', 'text'], ['sections.lap-lo-trinh.dateLeftD', 'Dòng đó khi còn dưới 3 tuần ({so} = số ngày)', 'text'], ['sections.lap-lo-trinh.pickLabel', 'Nhãn ô gói gợi ý', 'text'], ['sections.lap-lo-trinh.note', 'Ghi chú dưới kết quả', 'area'], ['sections.lap-lo-trinh.btn', 'Nút gửi lộ trình', 'text'], ['sections.lap-lo-trinh.btnTv', 'Nút gửi lộ trình khi app đang tắt mua', 'text'], ['sections.lap-lo-trinh.cauTruoc', 'Điện thoại, nút lui một câu', 'text'], ['sections.lap-lo-trinh.cauTiep', 'Điện thoại, nút sang câu sau', 'text']]), { t: 'Câu hỏi', f: [['sections.lap-lo-trinh.lbEx', 'Kỳ thi (chỉ hiện khi trang có nhiều kỳ thi)', 'text'], ['sections.lap-lo-trinh.lbGoal', 'Đầu ra', 'text'], ['sections.lap-lo-trinh.lbNow', 'Trình độ hiện tại', 'text'], ['sections.lap-lo-trinh.nowPick', 'Trình độ: lựa chọn đầu, khi khách chưa chọn', 'text'], ['sections.lap-lo-trinh.lbWhen', 'Ngày thi', 'text'], ['sections.lap-lo-trinh.whenDate', 'Cách chọn 2: nhập ngày cụ thể', 'text'], ['sections.lap-lo-trinh.whenNone', 'Cách chọn 3: chưa có lịch', 'text'], ['sections.lap-lo-trinh.dateAsk', 'Dòng nhắc dưới ô ngày khi chưa nhập', 'text'], ['sections.lap-lo-trinh.dateLeft', 'Dòng dưới ô ngày khi đã nhập ({so} = số tuần)', 'text'], ['sections.lap-lo-trinh.tagGone', 'Nhãn: ngày thi đã qua', 'text'], ['sections.lap-lo-trinh.lbDate', 'Tên ô ngày (trình đọc màn hình)', 'text'], ['sections.lap-lo-trinh.lbMin', 'Giờ học mỗi ngày', 'text'], ['sections.lap-lo-trinh.lbFocus', 'Cách học', 'text'], ['sections.lap-lo-trinh.hour', 'Số giờ', 'text'], ['sections.lap-lo-trinh.min', 'Số phút', 'text'], ['sections.lap-lo-trinh.hourMin', 'Số giờ lẻ phút ({so} giờ, {phut} phút)', 'text'], ['sections.lap-lo-trinh.perDay', 'Chữ trên thanh kéo giờ học ({gio})', 'text'], ['sections.lap-lo-trinh.mkWeek', 'Mốc dưới thanh: tuần', 'text'], ['sections.lap-lo-trinh.mkMon', 'Mốc dưới thanh: tháng', 'text'], ['sections.lap-lo-trinh.mkYear', 'Mốc dưới thanh: 1 năm', 'text']] }, { t: 'Kết quả', d: 'Biến tự điền: {dau} = kỳ thi và đầu ra, {n} = số lượng, {pct} = phần trăm, {tuan} = số tuần, {thang} = số tháng, {khoa} = tên khóa, {ex} = kỳ thi.', f: [, ['sections.lap-lo-trinh.askNow', 'Dòng nhắc khi chưa trả lời đủ', 'text'], ['sections.lap-lo-trinh.nSessions', 'Chữ dưới số bài', 'text'], ['sections.lap-lo-trinh.nMocks', 'Ô luyện đề trong lộ trình', 'text'], ['sections.lap-lo-trinh.dateGone', 'Nhắc khi ngày thi đã qua', 'text'], ['sections.lap-lo-trinh.btnOpen', 'Lộ trình còn chặng chưa mở đủ bài học: chữ nút', 'text'], ['sections.lap-lo-trinh.btnCls', 'Tốc độ cấp tốc (lớp có giáo viên): chữ nút', 'text'], ] }, { t: 'Bài kiểm tra trình độ (popup)', d: 'Câu hỏi và mốc xếp bậc sửa ở admin app › Bán hàng › Trang chọn lộ trình › Bài kiểm tra đầu vào; web tự lấy theo khi đồng bộ. Biến: {n} = số câu, {phut} = số phút, {so} = câu đang làm, {muc} = trình độ, {dung} = số câu đúng.', f: [['sections.lap-lo-trinh.ptGo', 'Nút mở bài', 'text'], ['sections.lap-lo-trinh.ptOn', 'Nút khi đang làm dở', 'text'], ['sections.lap-lo-trinh.ptAgain', 'Nút sau khi đã có kết quả', 'text'], ['sections.lap-lo-trinh.ptT', 'Tiêu đề popup', 'text'], ['sections.lap-lo-trinh.ptN', 'Đang ở câu mấy', 'text'], ['sections.lap-lo-trinh.ptPrev', 'Nút về câu trước', 'text'], ['sections.lap-lo-trinh.ptNote', 'Ghi chú ở câu đầu', 'area'], ['sections.lap-lo-trinh.ptStop', 'Hỏi lại khi đóng giữa chừng', 'text'], ['sections.lap-lo-trinh.ptStopP', 'Dòng dưới câu hỏi lại', 'text'], ['sections.lap-lo-trinh.ptStay', 'Nút làm tiếp', 'text'], ['sections.lap-lo-trinh.ptLeave', 'Nút dừng bài', 'text'], ['sections.lap-lo-trinh.ptRes', 'Dòng kết quả dưới ô trình độ', 'text'], ['sections.lap-lo-trinh.ptErr', 'Khi không tải được đề', 'text']] }, { t: 'Gói và người kèm', f: [['sections.lap-lo-trinh.adH', 'Phần thu lại: thêm người kèm', 'text'], ['sections.lap-lo-trinh.adGain', 'Phần trăm tăng thêm', 'text'], ['sections.lap-lo-trinh.btnAsk', 'Nút tư vấn (mở Zalo, kèm tóm tắt)', 'text'], ['sections.lap-lo-trinh.upGoal', 'Khi trình độ đã bằng đầu ra đang chọn ({co}, {dau})', 'text'], ['sections.lap-lo-trinh.moRec', 'Nhãn cạnh số tháng ({goi} = số tháng app gợi ý)', 'text'], ['sections.lap-lo-trinh.moLate', 'Gợi ý số tháng khi chưa kịp ngày thi ({goi}, {thi} = số tháng tới ngày thi)', 'area'], ['sections.lap-lo-trinh.moL', 'Nhãn thanh số tháng', 'text'], ['sections.lap-lo-trinh.moBack', 'Nút về số tháng gợi ý ({goi})', 'text'], ['sections.lap-lo-trinh.moOver', 'Khi giờ học quá ít, số tháng nhiều nhất vẫn chưa đủ ({gio}, {thang})', 'area'], ['sections.lap-lo-trinh.moMk', 'Chữ số tháng trên thanh ({so})', 'text'], ['sections.lap-lo-trinh.moStep', 'Dòng phụ gói: các chặng ({chang})', 'text'], ['sections.lap-lo-trinh.pkCls', 'Tên lớp cấp tốc', 'text'], ['sections.lap-lo-trinh.pkClsSub', 'Dòng phụ của lớp', 'text'], ['sections.lap-lo-trinh.consult', 'Khi chưa có giá', 'text']] }] },
    { g: 'Khối giá & đăng ký', id: 'module', name: 'Module học thêm', icon: 'layers', prev: 'index.html', at: 'module', cards: [secCard('module', 'Khối Module học thêm', 'Tên, mô tả, số bài của từng module lấy từ app (admin app › Nội dung học › Module). Mọi module mở hết bài, không bán riêng.', [['sections.module.note', 'Ghi chú dưới các module', 'area']])] },
    { g: 'Khối giá & đăng ký', id: 'popup-dang-ky', name: 'Popup & form đăng ký', icon: 'chat', prev: 'index.html', at: 'dang-ky', cards: [{ t: 'Popup đăng ký', d: 'Hiện khi bấm nút đăng ký ở đầu trang, menu, thẻ học phí, học thử, lập lộ trình. Ba câu hỏi theo cách bán của app: 1) Bạn thi gì  2) Đầu ra cần, hoặc Chưa chắc  3) Học mấy tháng  4) Thêm Mentor hay không. Đầu ra, mốc tháng, giá lấy từ app.', f: [['leadPop.badge', 'Nhãn nhỏ', 'text'], ['leadPop.title', 'Tiêu đề', 'text'], ['leadPop.titlePlan', 'Tiêu đề khi khách đã có lộ trình từ form Tư vấn lộ trình', 'text'], ['leadPop.titlePlanTv', 'Tiêu đề khi khách đã chọn gói mà app đang tắt mua', 'text'], ['leadPop.btnTat', 'Nút gửi khi app đang tắt mua', 'text'], ['leadPop.titleFrom', 'Tiêu đề khi mở từ thẻ chặng', 'text'], ['leadPop.otherGoal', 'Nút hiện lại câu kỳ thi, mức (khi mở từ thẻ chặng)', 'text'], ['leadPop.noPay', 'Dòng dưới nút gửi: chưa trả tiền ở bước này (để trống là ẩn)', 'text'], ['leadPop.badgeTv', 'Nhãn nhỏ khi mở từ nút tư vấn (người chưa chọn gói)', 'text'], ['leadPop.titleTv', 'Tiêu đề khi mở từ nút tư vấn (người chưa chọn gói)', 'text'], ['leadPop.subTv', 'Lời dẫn khi mở từ nút tư vấn', 'area'], ['leadPop.sub', 'Lời dẫn', 'area'], ['leadPop.q1', 'Câu 1 (kỳ thi)', 'text'], ['leadPop.exUnknown', 'Câu 1: chữ Chưa biết', 'text'], ['leadPop.pickEx', 'Chưa chọn kỳ thi: lời nhắc ở câu 2', 'text'], ['leadPop.pickExCart', 'Chưa chọn kỳ thi: dòng phụ ở dòng tổng', 'text'], ['leadPop.pickExErr', 'Chưa chọn kỳ thi mà bấm gửi gói: báo lỗi', 'text'], ['leadPop.q2', 'Câu 2', 'text'], ['leadPop.zlHi', 'Tin Zalo viết sẵn: lời chào (các câu dưới nối sau lời chào, viết như người nhắn tin, chữ đầu viết thường)', 'text'], ['leadPop.zlNone', 'Tin Zalo: khách chưa chọn gì', 'text'], ['leadPop.zlWant', 'Tin Zalo: hỏi về kỳ thi, mức cần đạt ({dau})', 'text'], ['leadPop.zlNow', 'Tin Zalo: trình độ hiện tại ({nen})', 'text'], ['leadPop.zlWhen', 'Tin Zalo: ngày thi ở Tư vấn lộ trình ({khi})', 'text'], ['leadPop.zlWhenLp', 'Tin Zalo: thời gian thi ở popup đăng ký ({khi})', 'text'], ['leadPop.zlWhenNo', 'Tin Zalo: chưa có ngày thi', 'text'], ['leadPop.zlHpd', 'Tin Zalo: thời gian học mỗi ngày ({gio})', 'text'], ['leadPop.zlPace', 'Tin Zalo: tốc độ học ({nhip})', 'text'], ['leadPop.zlFocus', 'Tin Zalo: cách học ({cach})', 'text'], ['leadPop.zlLegs', 'Tin Zalo: các chặng web gợi ý ({chang}, {tuan})', 'text'], ['leadPop.zlSug', 'Tin Zalo: gói web gợi ý ({goi})', 'text'], ['leadPop.zlGoi', 'Tin Zalo: gói đang xem ({goi})', 'text'], ['leadPop.zlFrom', 'Tin Zalo: chặng bắt đầu ({chang})', 'text'], ['leadPop.zlUns', 'Tin Zalo: chọn Chưa chắc', 'text'], ['leadPop.zlLv', 'Tin Zalo: chưa biết trình độ ({chang})', 'text'], ['leadPop.zlSoon', 'Tin Zalo: hỏi lịch mở bài', 'text'], ['leadPop.zlBuy', 'Tin Zalo: đăng ký gói khi form lỗi ({goi})', 'text'], ['leadPop.zlMe', 'Tin Zalo: tên, số điện thoại khi form lỗi ({ten}, {sdt})', 'text'], ['leadPop.zlTam', 'Tin Zalo: khách chưa chỉnh ngày thi, giờ học ({canh})', 'text'], ['leadPop.zlToeic', 'Tin Zalo: đơn vị sau mức điểm TOEIC', 'text'], ['leadPop.zlCode', 'Tin Zalo: có mã giảm giá ({ma})', 'text'], ['leadPop.zlBuyEnd', 'Tin Zalo: câu nhờ khi đăng ký gói mà form lỗi', 'text'], ['leadPop.zlEnd', 'Tin Zalo: câu nhờ ở cuối', 'text'], ['leadPop.zlT', 'Khung tóm tắt tư vấn: tiêu đề', 'text'], ['leadPop.zlTNo', 'Khung tóm tắt tư vấn: tiêu đề khi máy không cho chép', 'text'], ['leadPop.zlP', 'Khung tóm tắt tư vấn: lời dẫn trên điện thoại', 'text'], ['leadPop.zlPc', 'Khung tóm tắt tư vấn: lời dẫn trên máy tính ({phim} = Ctrl + V hoặc ⌘ + V)', 'text'], ['leadPop.zlGo', 'Khung tóm tắt tư vấn: nút mở Zalo', 'text'], ['leadPop.zlCopy', 'Khung tóm tắt tư vấn: nút chép', 'text'], ['leadPop.titleCls', 'Tiêu đề khi chọn lớp có giáo viên', 'text'], ['leadPop.moFrom', 'Dòng phụ: chặng bắt đầu ({chang})', 'text'], ['leadPop.moQ', 'Câu 3 (số tháng)', 'text'], ['leadPop.moUnit', 'Câu 3: chữ sau số tháng', 'text'], ['leadPop.moNote', 'Ghi chú dưới câu 3, 4 (trang không có khối Tư vấn lộ trình)', 'area'], ['leadPop.moAny', 'Dòng tổng khi chưa chọn kỳ thi ({thang})', 'text'], ['leadPop.moSub', 'Dòng phụ ở dòng tổng ({dau} = kỳ thi và đầu ra)', 'text'], ['leadPop.kindTv', 'Câu 2: chữ Chưa chắc', 'text'], ['leadPop.openFull', 'Nhắc khi mua cả lộ trình đang mở dần ({ky})', 'area'], ['leadPop.from', 'Chữ trước giá khi chưa chọn kỳ thi (vd Từ)', 'text'], ['leadPop.q3', 'Câu 4 (Mentor)', 'text'], ['leadPop.mNo', 'Câu 4: chữ Không thêm Mentor', 'text'], ['leadPop.mYes', 'Câu 4: chữ Có Mentor ({m} = số tháng)', 'text'], ['leadPop.other', 'Nút đổi gói khi mở từ khối Tư vấn lộ trình', 'text'], ['leadPop.codeAsk', 'Mã giới thiệu: chữ mở ô nhập (mã, % giảm lấy từ admin app › Bán hàng › Mã giới thiệu)', 'text'], ['leadPop.codePh', 'Mã giới thiệu: gợi ý trong ô', 'text'], ['leadPop.codeBtn', 'Mã giới thiệu: nút áp dụng', 'text'], ['leadPop.codeX', 'Mã giới thiệu: nút bỏ mã', 'text'], ['leadPop.codeReason', 'Lý do giảm khi có mã ({code}, {tien} = số tiền giảm)', 'text'], ['leadPop.ebReason', 'Lý do giảm khi Early bird ({label}, {left} = thời gian còn lại)', 'text'], ['leadPop.codeNo', 'Có mã nhưng đơn đã 0đ', 'text'], ['leadPop.codeEmpty', 'Báo lỗi: chưa nhập mã', 'text'], ['leadPop.codeBad', 'Báo lỗi: mã sai', 'text'], ['leadPop.codeOffMsg', 'Báo lỗi: mã đang tắt', 'text'], ['leadPop.codeExp', 'Báo lỗi: mã hết hạn', 'text'], ['leadPop.noteLabel', 'Nhãn ô ghi chú', 'text'], ['leadPop.tvTitle', 'Chưa chắc: tên ở dòng tổng (trống = chữ Hỏi tư vấn trước của app)', 'text'], ['leadPop.tvSub', 'Chưa chắc: dòng phụ (trống = chữ của app)', 'text'], ['leadPop.tvIntro', 'Chưa chắc: lời mời (trống = chữ của app)', 'text'], ['leadPop.tvPoints', 'Chưa chắc: các ý tư vấn viên làm (mỗi dòng một ý)', 'list'], ['leadPop.tvNotePh', 'Gợi ý trong ô ghi chú (trống = chữ của app)', 'text'], ['leadPop.tvOk', 'Chưa chắc: nút gửi (trống = chữ của app)', 'text'], ['leadPop.tvDoneTitle', 'Chưa chắc: tiêu đề khi gửi xong (trống = chữ của app)', 'text'], ['leadPop.tvDoneText', 'Chưa chắc: lời khi gửi xong (trống = chữ của app)', 'text'], ['leadPop.btn', 'Nút gửi khi chọn gói', 'text'], ['leadPop.sentAgain', 'Bấm gửi lại đúng đăng ký vừa gửi: lời nhắn', 'area'], ['leadPop.moreLabel', 'Nhắc cuộn khi popup còn nội dung bên dưới', 'text'], ['leadPop.or', 'Dòng mời nhắn Zalo, gọi', 'text']] }, { t: 'Form đăng ký', d: 'Nơi nhận form chỉnh ở Cài đặt › Liên kết và form.', f: [['leadForm.slim', 'Form gọn trên trang: chỉ tên, số Zalo, kỳ thi (không bắt buộc); tắt thì hiện lại Bậc cần đạt, Dự kiến thi, Ghi chú, ô học viên', 'sw'], ['leadForm.title', 'Tiêu đề form', 'text'], ['leadForm.sub', 'Lời dẫn', 'area'], ['leadForm.priceLink', 'Form gọn: ô tích ở đầu form, tích thì hiện phần chọn gói và giá, bỏ tích thì thu gọn (dùng cho cả popup; popup chỉ có ô này khi bật Form gọn của popup)', 'text'], ['leadForm.whenLabel', 'Nhãn ô Dự kiến thi', 'text'], ['leadForm.whenOptions', 'Các lựa chọn Dự kiến thi (mỗi dòng một lựa chọn, để trống để ẩn ô; viết ngắn như 1–3 tháng để 5 lựa chọn nằm vừa 1 hàng trên điện thoại; giữ thứ tự gần nhất trước, Chưa có ngày cuối)', 'list'], ['leadForm.notePlaceholder', 'Gợi ý trong ô ghi chú', 'text'], ['leadForm.studentLabel', 'Ô tích cho học viên trung tâm (cả form cuối trang và popup; người tích được ghi "Đang là học viên The Tutors" ở Ghi chú trong Sheet; xóa hết chữ để ẩn ô)', 'text'], ['leadForm.agree', 'Dòng đồng ý ({privacy} = link chính sách bảo mật)', 'text'], ['leadForm.btn', 'Nút gửi', 'text'], ['leadForm.thanks', 'Lời cảm ơn khi gửi xong', 'area'], ['leadForm.zaloDone', 'Hướng dẫn khi form chưa gửi được, chép sang Zalo', 'area']] }, { t: 'Nhãn ô và thông báo của form', d: 'Dùng chung cho form cuối trang và popup đăng ký. Thông báo lỗi hiện khi người xem điền thiếu hoặc sai; bấm chữ trên trang xem trước để mở đúng ô.', f: [['leadForm.nameLabel', 'Nhãn ô họ tên', 'text'], ['leadForm.phoneLabel', 'Nhãn ô số điện thoại', 'text'], ['leadForm.phonePh', 'Gợi ý trong ô số điện thoại', 'text'], ['leadForm.examLabel', 'Nhãn ô kỳ thi (form cuối trang)', 'text'], ['leadForm.examUnknown', 'Lựa chọn chưa biết kỳ thi', 'text'], ['leadForm.goalLabel', 'Nhãn ô bậc cần đạt (form cuối trang)', 'text'], ['leadForm.goalUnknown', 'Lựa chọn chưa rõ bậc', 'text'], ['leadForm.whenPh', 'Dòng đầu ô Dự kiến thi (chưa chọn)', 'text'], ['leadForm.noteLabel', 'Nhãn ô ghi chú (form cuối trang)', 'text'], ['leadForm.optional', 'Chữ nhỏ cạnh ô không bắt buộc', 'text']] }, { t: 'Thông báo khi gửi', d: 'Dùng chung cho form cuối trang và popup đăng ký: báo lỗi khi điền thiếu hoặc sai, chữ lúc đang gửi, màn hình gửi xong, và khi máy chủ không trả lời (trang chép nội dung để người xem gửi qua Zalo).', f: [['leadForm.errName', 'Báo lỗi: chưa nhập họ tên', 'text'], ['leadForm.errPhone', 'Báo lỗi: số điện thoại sai', 'text'], ['leadForm.errAgree', 'Báo lỗi: chưa tích ô đồng ý', 'text'], ['leadForm.sentAgain', 'Báo khi gửi trùng nội dung (form cuối trang)', 'text'], ['leadForm.sending', 'Chữ trên nút khi đang gửi', 'text'], ['leadForm.sendFail', 'Báo khi gửi không được', 'area'], ['leadForm.doneTitle', 'Tiêu đề khi gửi xong', 'text'], ['leadForm.zaloTitle', 'Tiêu đề khi đã chép nội dung sang Zalo', 'text'], ['leadForm.zaloNoCopy', 'Tiêu đề khi máy không tự chép được', 'text'], ['leadForm.doneZalo', 'Sau khi gửi: nút nhắn Zalo ngay', 'text'], ['leadForm.askZalo', 'Nút dưới form: nhắn Zalo ngay (kèm tóm tắt lựa chọn)', 'text'], ['leadForm.zaloAgain', 'Nút mở Zalo khi form chưa gửi được', 'text']] }] },
    { g: 'Khối giá & đăng ký', id: 'nut-giua-trang', name: 'Nút đăng ký giữa trang', icon: 'phone', prev: 'vstep/index.html', cards: [
      { t: 'Sau các tính năng chi tiết', d: 'Dòng hỏi kèm nút mở popup đăng ký, ngay sau phần tính năng dài ở trang kỳ thi (và ở trang chủ nếu bật khối Tính năng chi tiết cho trang chủ).', on: 'ctas.chiTiet.on', f: [['ctas.chiTiet.ask', 'Câu hỏi', 'text'], ['ctas.chiTiet.btn', 'Nút', 'text'], ['ctas.chiTiet.price', 'Nút thứ hai, kéo xuống Học phí (để trống = ẩn)', 'text'], ['ctas.chiTiet.pop', 'Nút mở popup ở phần', 'sel', { options: () => ({ tv: 'Hỏi tư vấn trước', le: 'Chọn sẵn đầu ra và số tháng', full: 'Chọn sẵn số tháng app khuyên', fullm: 'Chọn sẵn số tháng, có thêm Mentor' }) }]] },
      { t: 'Sau bảng quy đổi điểm (trang VSTEP)', d: 'Nút này dành cho người vừa xem xong bậc của mình, bấm vào sẽ mở popup chọn mục tiêu và số tháng.', on: 'ctas.quyDoi.on', f: [['ctas.quyDoi.ask', 'Câu hỏi', 'text'], ['ctas.quyDoi.btn', 'Nút', 'text'], ['ctas.quyDoi.pop', 'Nút mở popup ở phần', 'sel', { options: () => ({ tv: 'Hỏi tư vấn trước', le: 'Chọn sẵn đầu ra và số tháng', full: 'Chọn sẵn số tháng app khuyên', fullm: 'Chọn sẵn số tháng, có thêm Mentor' }) }]] }] },
    { g: 'Ưu đãi & ra mắt', id: 'early-bird', name: 'Early bird trên web', icon: 'sparkle', prev: 'index.html', d: 'Đây là ưu đãi có giờ kết thúc. Trong khung giờ ưu đãi, web hiện dải đếm ngược dưới menu, còn Học phí và Tư vấn lộ trình tính theo giá ưu đãi. Khi hết giờ, các phần này tự ẩn. Giờ tính theo giờ Việt Nam.', cards: [
      { t: 'Lấy giờ và giá từ đâu', d: 'Theo app (nên dùng): giờ, giá đúng như admin app › Bán hàng › Early bird, người học bấm mua trong app thấy đúng giá trên web; bật trong admin app là web hiện ngay. Web tự đặt: chỉ dùng cho đợt ưu đãi chốt qua tư vấn (Zalo, hotline), vì app vẫn bán theo giá của app. Tắt trên web: app vẫn chạy ưu đãi, web không nhắc.', f: [['earlyWeb.mode', 'Chế độ', 'sel', { options: () => ({ app: 'Theo app', web: 'Web tự đặt', off: 'Tắt trên web' }) }]] },
      { t: 'Giờ và giá khi Web tự đặt', d: 'Chỉ dùng khi chọn Web tự đặt. Để trống ngày bắt đầu là không chạy.', f: [['earlyWeb.start', 'Bắt đầu (giờ Việt Nam)', 'text', { mono: true }], ['earlyWeb.hours', 'Kéo dài (số giờ)', 'text', { mono: true, quick: [[24, '1 ngày'], [48, '2 ngày'], [72, '3 ngày']] }], ['earlyWeb.moPct', 'Giảm thêm cho mọi gói tháng (%; trống hoặc 0 = không chạy)', 'text', { mono: true }], ['earlyWeb.price', 'Cách bán cũ: giá ưu đãi mỗi khóa (đồng; để trống = giữ giá thường, 0 = miễn phí)', 'text', { mono: true }], ['earlyWeb.priceFull', 'Cách bán cũ: giá ưu đãi Trọn bộ (đồng; để trống = giữ giá thường, 0 = miễn phí)', 'text', { mono: true }]] },
      { t: 'Chữ hiển thị', d: 'Để trống ô nào thì dùng chữ của app ô đó. {phantram} = mức giảm thêm (%), {gio} = số giờ. ({gia}, {giatb} chỉ dùng cho cách bán cũ.)', f: [['earlyWeb.label', 'Nhãn nhỏ (ví dụ Early bird)', 'text'], ['earlyWeb.title', 'Dòng chính', 'text'], ['earlyWeb.text', 'Lời giải thích', 'area'], ['earlyWeb.btn', 'Nút ở Học phí', 'text'], ['earlyWeb.short', 'Thanh dưới màn hình trên điện thoại: câu ngắn', 'text'], ['earlyWeb.barBtn', 'Thanh dưới màn hình: nút (mở popup chọn đầu ra và số tháng)', 'text'], ['earlyWeb.hold', 'Popup: câu giữ giá cho người gửi trong giờ', 'area'], ['earlyWeb.upNote', 'Popup: câu cho người đã có khóa', 'area'], ['earlyWeb.who', 'Áp cho ai (hiện trên dải và thẻ Học phí, web tự thêm giờ kết thúc)', 'text']] }
    ] },
    { g: 'Ưu đãi & ra mắt', id: 'ra-mat', name: 'Ra mắt app', icon: 'bell', prev: 'index.html', cards: [
      { t: 'Trước ngày ra mắt', d: 'Bật khi app chưa mở cho học viên. Lúc đó, người đăng ký trên web được giữ chỗ và giữ giá. Web ẩn các nút Mở app học, đổi nút cuối phần học thử thành nút đăng ký, và hiện câu ra mắt ở popup, dưới bảng giá, dải Early bird, thẻ giá và màn hình sau khi gửi. Khi app đã ra mắt, bạn tắt mục này và sửa câu hỏi Khi nào tôi được học ở Hỏi đáp.', f: [['launch.on', 'Đang trước ngày ra mắt', 'sw'], ['launch.note', 'Câu ra mắt đầy đủ (popup, dưới bảng giá)', 'area'], ['launch.barNote', 'Câu ngắn trên dải Early bird và thẻ giá', 'text'], ['launch.doneNote', 'Màn hình sau khi gửi', 'area'], ['launch.gameBtn', 'Nút cuối phần học thử', 'text']] }] },
    { g: 'Khối uy tín & hỏi đáp', id: 'hoc-vien', name: 'Cảm nhận học viên', icon: 'quote', prev: 'index.html', at: 'hoc-vien', cards: [secCard('hoc-vien', 'Khối Cảm nhận học viên', 'Khối này đang trống. Bạn thêm thẻ ở mục Các thẻ cảm nhận bên dưới, rồi bật khối ở công tắc trên cùng. Khối hiện ngay trước Học phí. Chỉ dùng lời thật của học viên, giữ nguyên ý và ghi đúng khóa họ đã học (IELTS, VSTEP, APTIS). Khi có học viên dùng app, bạn thêm thẻ mới lên đầu và tắt dần thẻ cũ.', [['sections.hoc-vien.note', 'Ghi chú nguồn dưới các thẻ', 'text'], ['reviewsSource', 'Link nguồn chung (để trống để ẩn)', 'text', { mono: true }], ['reviews', 'Các thẻ cảm nhận', 'items', { title: (x) => x.name + (x.score ? ' · ' + x.score : ''), f: [['on', 'Hiện thẻ này', 'sw'], ['name', 'Họ tên', 'text'], ['info', 'Dòng phụ (học sinh, sinh viên, người đi làm…)', 'text'], ['score', 'Kết quả (ví dụ VSTEP B1, APTIS B2, IELTS 7.0)', 'text'], ['exam', 'Hiện ở trang', 'sel', { options: () => ({ '': 'Mọi trang', ...Object.fromEntries(EXS.map((e) => [e, 'Trang chủ và trang ' + e])) }) }], ['quote', 'Lời học viên', 'area'], ['photo', 'Ảnh trên thẻ (ảnh học viên, bảng điểm; để trống dùng chữ cái đầu tên)', 'photo', { up: 'rev', empty: 'Đang dùng chữ cái đầu tên', ph: 'Để trống: dùng chữ cái đầu tên' }], ['link', 'Link bài gốc (Facebook, TikTok…)', 'text', { mono: true }]], add: { on: true, name: '', info: '', score: '', quote: '', photo: '', link: '' } }]])] },
    { g: 'Khối uy tín & hỏi đáp', id: 'doi-ngu', name: 'Giáo viên và cơ sở', icon: 'award', prev: 'index.html', at: 'doi-ngu', cards: [secCard('doi-ngu', 'Khối Giáo viên và cơ sở', 'Khối này nằm trước Học phí ở trang chủ, trang kỳ thi và trước Hỏi đáp ở các landing. Bạn chỉ dùng ảnh thật, tên và bằng cấp chép đúng theo website trung tâm. Các giáo viên này dạy IELTS tại trung tâm, nên bạn giữ câu nói rõ điều đó để người xem không nhầm là họ dạy khóa trên app. Nếu chưa có ảnh, khối tự ẩn.', [['team.teachers', 'Giáo viên', 'items', { title: (x) => x.name, f: [['on', 'Hiện người này', 'sw'], ['name', 'Tên', 'text'], ['info', 'Vai trò tại trung tâm', 'text'], ['facts', 'Điểm số, kinh nghiệm, bằng cấp (chép đúng website trung tâm; dòng đầu ghi số trước, ví dụ 8.0 IELTS Overall, thì số hiện to)', 'list'], ['photo', 'Ảnh (tách nền, 560 × 432, thấy tay khoanh, người ở giữa)', 'photo', { up: 'gv', empty: 'Chưa có ảnh, đang ẩn', ph: 'Để trống: ẩn người này' }]], add: { on: true, name: '', info: '', facts: [], photo: '' } }], ['sections.doi-ngu.placesH', 'Tiêu đề phần cơ sở', 'text'], ['sections.doi-ngu.moreEx', 'Link sang trang chủ ở trang kỳ thi ({n} = số cơ sở)', 'text'], ['team.places', 'Ảnh cơ sở', 'items', { title: (x) => x.name || 'Ảnh cơ sở', f: [['on', 'Hiện ảnh này', 'sw'], ['name', 'Số nhà, tên đường', 'text'], ['sub', 'Phường, quận', 'text'], ['photo', 'Ảnh (ảnh đầu tiên hiện to)', 'photo', { up: 'cs', empty: 'Chưa có ảnh, đang ẩn', ph: 'Để trống: ẩn ảnh này' }]], add: { on: true, name: '', sub: '', photo: '' } }]])] },
    { g: 'Khối uy tín & hỏi đáp', id: 'hoi-dap', name: 'Hỏi đáp', icon: 'help', prev: 'index.html', at: 'hoi-dap', cards: [secCard('hoi-dap', 'Khối Hỏi đáp', 'Câu hỏi chung hiện ở mọi trang (trang kỳ thi thêm câu hỏi riêng, đứng đầu chủ đề của nó). Câu hỏi chia theo chủ đề: người xem bấm thanh chọn để đổi chủ đề, nên mỗi lúc chỉ thấy 3 đến 4 câu. Câu hỏi và trả lời cũng được Google đọc để hiện ngay trên kết quả tìm kiếm.', [['sections.hoi-dap.h2Exam', 'Tiêu đề trên trang kỳ thi', 'text'], ['sections.hoi-dap.groupNames', 'Tên các chủ đề (dòng 1 = Chủ đề 1…; người xem bấm thanh chọn để đổi chủ đề, mỗi chủ đề nên có số câu gần bằng nhau; đổi thứ tự dòng thì các câu đổi chủ đề theo; để 1 dòng hoặc trống thì hiện một danh sách; câu chưa chọn chủ đề vào chủ đề đầu)', 'list'], ['faq', 'Câu hỏi chung', 'items', { title: FAQ_T, f: FAQ_F.concat([['homeOnly', 'Chỉ hiện ở trang chủ', 'sw']]), add: { q: '', a: '', g: 1 } }]], { skip: ['p'] })] },
    { g: 'Khối uy tín & hỏi đáp', id: 'dang-ky', name: 'Khối Đăng ký cuối trang', icon: 'chat', prev: 'index.html', at: 'dang-ky', cards: [secCard('dang-ky', 'Khối Đăng ký tư vấn (cuối trang)', 'Hotline, email lấy từ app (admin app › Cài đặt › Thông tin trung tâm). Khối uy tín trung tâm thay cho danh sách cơ sở: {branches} = số cơ sở trong app, liên kết dẫn tới website trung tâm.', [['sections.dang-ky.trustLabel', 'Uy tín: nhãn nhỏ', 'text'], ['sections.dang-ky.trustTitle', 'Uy tín: dòng chính (để trống để ẩn)', 'text'], ['sections.dang-ky.trustText', 'Uy tín: lời giải thích', 'area'], ['sections.dang-ky.trustLink', 'Uy tín: chữ liên kết website (để trống để ẩn)', 'text'], ['sections.dang-ky.say', 'Câu bé nói', 'text'], ['sections.dang-ky.appLink', 'Liên kết mở app (để trống để ẩn)', 'text'], ['sections.dang-ky.callLabel', 'Nhãn dòng hotline', 'text'], ['sections.dang-ky.chatLabel', 'Nhãn dòng Zalo', 'text'], ['sections.dang-ky.mailLabel', 'Nhãn dòng email', 'text']])] },
    { g: 'Cài đặt', id: 'be-giao-dien', name: 'Bé và giao diện', icon: 'sparkle', prev: 'index.html', d: 'Bé mặc định quyết định màu nhấn, họa tiết nền và câu thoại khi người xem mở web lần đầu. Người xem vẫn bấm chọn bé khác ở khối Bạn đồng hành.', cards: [
      { t: 'Bé mặc định', f: [['settings.buddy', '', 'buddy'], ['settings.rememberBuddy', 'Nhớ bé người xem đã chọn cho lần sau (lưu trên máy họ)', 'sw']] }
    ] },
    { g: 'Cài đặt', id: 'thu-vien-anh', name: 'Thư viện ảnh', icon: 'image', view: () => libView() },
    { g: 'Cài đặt', id: 'menu', name: 'Menu và chân trang', icon: 'grid', prev: 'index.html', cards: [
      { t: 'Menu', d: 'Mỗi kỳ thi là một trang riêng. Tư vấn lộ trình, Học phí, Học cùng Mentor, Giáo viên 1-1, Hỏi đáp là mục nhảy tới khối trên trang đang xem, có vạch ngăn với nhóm trang; tự ẩn khi tắt khối tương ứng.', f: [...EXS.map((e) => ['nav.' + e.toLowerCase(), 'Trang ' + e, 'text']), ['nav.jumpLabel', 'Nhãn nhóm mục nhảy (menu điện thoại)', 'text'], ['nav.planner', 'Tư vấn lộ trình', 'text'], ['nav.price', 'Học phí', 'text'], ['nav.mentor', 'Học cùng Mentor (tới khối Mentor ở Học phí)', 'text'], ['nav.teacher', 'Giáo viên 1-1 (tới khối Giáo viên ở Học phí)', 'text'], ['nav.faq', 'Hỏi đáp', 'text'], ['nav.cta', 'Nút trên cùng (mở Zalo, kèm tóm tắt lựa chọn)', 'text'], ['nav.ctaLan', 'Nút trên cùng ở landing (mở popup đăng ký)', 'text']] },
      { t: 'Nút liên hệ nổi (góc phải, mọi trang)', d: 'Bấm mở bảng các kênh. Kiểu Đăng ký mở popup đăng ký; Gọi dùng hotline của app, Zalo dùng số Zalo ở Cài đặt; số ghi thống nhất kiểu Hotline 0907 345 178, Zalo 0359 253 864 ({hotline}, {zalo}); Messenger, Liên kết khác dùng đường dẫn bên dưới. Nút tự ẩn khi người xem đang ở form đăng ký cuối trang.', on: 'contactFab.on', f: [['contactFab.label', 'Chữ trên nút (máy tính)', 'text'], ['contactFab.title', 'Lời chào', 'text'], ['contactFab.sub', 'Dòng phụ (giờ trực…)', 'text'], ['contactFab.items', 'Các kênh', 'items', { title: (x) => x.h, f: [['on', 'Hiện kênh này', 'sw'], ['t', 'Kiểu', 'sel', { options: () => ({ pop: 'Đăng ký (mở popup)', zalo: 'Zalo', messenger: 'Messenger', call: 'Gọi điện', link: 'Liên kết khác' }) }], ['h', 'Tiêu đề', 'text'], ['s', 'Dòng phụ ({hotline} = số hotline)', 'text'], ['href', 'Đường dẫn (Messenger, Liên kết khác)', 'text', { mono: true, when: (x) => x.t === 'messenger' || x.t === 'link' }]], add: { on: true, t: 'link', h: '', s: '', href: '' } }]] },
      { t: 'Chân trang', f: [['footer.about', 'Giới thiệu ngắn', 'area'], ['footer.legal', 'Ghi chú pháp lý', 'area'], ['footer.colCourses', 'Tiêu đề cột khóa học', 'text'], ['footer.appLink', 'Liên kết mở app trong cột khóa học', 'text'], ['footer.colContact', 'Tiêu đề cột liên hệ', 'text'], ['footer.hours', 'Dòng giờ làm việc ({gio} lấy từ admin app › Thông tin trung tâm)', 'text']] },
      { t: 'Logo và biểu tượng tab', d: 'Logo hiện trên menu, chân trang và thông tin gửi Google. Biểu tượng tab hiện trên thẻ trình duyệt, khi lưu web ra màn hình điện thoại. Để trống là dùng ảnh mặc định của web.', f: [['settings.logo', 'Logo', 'photo', { up: 'logo', def: 'assets/img/logo.png', ph: 'Để trống: dùng logo mặc định', clear: 'Dùng lại logo mặc định' }], ['settings.favicon', 'Biểu tượng tab', 'photo', { up: 'icon', def: 'assets/img/favicon.png', ph: 'Để trống: dùng biểu tượng mặc định', clear: 'Dùng lại biểu tượng mặc định' }]] }
    ] },
    { g: 'Cài đặt', id: 'so-lieu', name: 'Số liệu hiển thị', icon: 'chart', prev: 'index.html', cards: [
      { t: 'Số đề hiển thị trên web', d: 'Hiện ở dải số liệu đầu trang, lời dẫn, cấu trúc đề, mô tả cho Google ({practice}, {mocks}). Nên để trống: web tự đếm đề đang có trong app. Nếu ghi tay, đừng ghi nhiều hơn số đề thật, vì web sẽ không đăng được.', f: [['counts.practice', 'Trang chủ: số đề luyện', 'text', { mono: true }], ['counts.mocks', 'Trang chủ: số đề thi thử', 'text', { mono: true }], ...EXS.flatMap((e) => [[`counts.${e}.practice`, `Trang ${e}: số đề luyện`, 'text', { mono: true }], [`counts.${e}.mocks`, `Trang ${e}: số đề thi thử`, 'text', { mono: true }]])] }, { t: 'Chữ cạnh số liệu', d: 'Dải bốn con số ở đầu trang chủ và trang kỳ thi.', f: [['counts.labels.courses', 'Cạnh số khóa ({ex} = tên kỳ thi, trang chủ ghi đủ các kỳ thi)', 'text'], ['counts.labels.sessions', 'Cạnh số bài ({mins} = số phút mỗi bài)', 'text'], ['counts.labels.practice', 'Cạnh số đề luyện', 'text'], ['counts.labels.mocks', 'Cạnh số đề thi thử', 'text']] }] },
    { g: 'Cài đặt', id: 'lien-ket', name: 'Liên kết và form', icon: 'link', cards: [
      { t: 'Liên kết', f: [['settings.adminLink', 'Hiện bánh răng vào Quản trị web ở góc phải menu (chỉ người đang đăng nhập Quản trị web thấy, khách không thấy)', 'sw'], ['settings.appUrl', 'Địa chỉ app học', 'text', { mono: true, wide: true, hint: 'Mọi nút mở app trên web, Early bird và link sang admin app đều theo ô này. Chuyển app sang tên miền khác thì chỉ sửa ở đây rồi Xuất bản. Bắt đầu bằng https://' }], ['settings.zaloPhone', 'Số Zalo của trung tâm (hiện ở chân trang, liên hệ, nút nổi; trống = dùng hotline)', 'text', { mono: true }], ['settings.zalo', 'Link Zalo ({zalo} = số Zalo ở trên, {hotline} = hotline trong app)', 'text', { mono: true }], ['settings.fanpages', 'Fanpage (mỗi dòng một đường dẫn facebook.com/…; hiện ở chân trang và khai báo cho Google; trống = dùng Facebook trong app)', 'list', { mono: true }]] },
      { t: 'Nơi nhận form Đăng ký tư vấn', d: 'Mỗi lượt đăng ký (popup và form cuối trang) lưu vào máy chủ của web, xem và xử lý ở Yêu cầu tư vấn. Máy chủ không trả lời thì form chép nội dung rồi mở Zalo để người học tự dán (đường dẫn Google Sheet không đưa ra web công khai, tránh bị gửi rác thẳng vào Sheet). Ô Google Sheet (không bắt buộc): mỗi đăng ký có thêm một bản sao trong Sheet, kèm email báo "Đăng ký tư vấn mới" gửi từ tài khoản Google của Sheet tới địa chỉ ở ô Email báo (Lưu và xuất bản là có hiệu lực ngay). Nối Sheet: 1) mở Sheet › Tiện ích mở rộng › Apps Script, dán mã ở scripts/google-apps-script.gs (nút Xem mã Apps Script), Lưu; 2) Triển khai › Tùy chọn triển khai mới › Ứng dụng web, Thực thi với tư cách: Tôi, Người có quyền truy cập: Bất kỳ ai › Triển khai; 3) chép đường dẫn kết thúc bằng /exec dán vào ô dưới, Lưu và xuất bản. Không dán link Google Sheet vào web: Sheet chứa số điện thoại học viên. Chính sách bảo mật tự viết lại theo cài đặt này.', f: [['leadForm.endpoint', 'Bản sao sang Google Sheet (đường dẫn …/exec của Apps Script, không bắt buộc)', 'text', { mono: true }], ['leadForm.notifyOn', 'Gửi email báo mỗi khi có đăng ký mới (cần ô Google Sheet ở trên)', 'sw'], ['leadForm.notifyEmails', 'Email nhận báo (nhiều địa chỉ cách nhau dấu phẩy; để trống là dùng địa chỉ đặt sẵn trong Apps Script)', 'text'], ['leadForm.statuses', 'Các trạng thái Xử lý ở trang Yêu cầu tư vấn', 'list']], links: [['Xem mã Apps Script', 'https://github.com/mittomap/itts-app-web-info/blob/main/scripts/google-apps-script.gs']] },
      { t: 'Hiện trên Google', d: 'Tắt thì Google gỡ dần web khỏi kết quả tìm kiếm. Ai có link vẫn mở xem được, quảng cáo vẫn chạy. Bật thì Google hiện lại web. Cả hai chiều đều mất vài ngày tới vài tuần. Đổi xong nhớ bấm Xuất bản. Landing quảng cáo không lên Google dù bật.', f: [['settings.googleOn', 'Cho Google hiện web trong kết quả tìm kiếm', 'sw', { off: true }]] },
      { t: 'Tên miền', d: 'Tên miền chính của web (ví dụ thetutors.edu.vn, không có https://), đang chạy trên Vercel. Canonical, sitemap, ảnh chia sẻ tự đổi theo; máy chủ lưu form và đăng nhập cũng nằm ở tên miền này, nên đổi tên miền thì phải trỏ tên miền mới về đúng project Vercel trước. Địa chỉ GitHub Pages là bản dự phòng.', f: [['settings.domain', 'Tên miền riêng', 'text', { mono: true }], ['settings.githubPagesUrl', 'Địa chỉ GitHub Pages', 'text', { mono: true }], ['settings.siteName', 'Tên trang (hiện khi chia sẻ link)', 'text'], ['settings.mobileMore', 'Chữ nút mở khối thu gọn trên điện thoại', 'text']] }
    ] },
    { g: 'Cài đặt', id: 'do-luong', name: 'Đo lường quảng cáo', icon: 'target', cards: [
      { t: 'Mã đo lường', d: 'Nếu để trống, web không tải công cụ nào và không đặt cookie. Khi có mã, web tự gắn và tự ghi sự kiện lúc người xem bấm Zalo, gọi điện, mở app, gửi form. Chính sách bảo mật tự liệt kê công cụ đang dùng.', f: [['analytics.gtm', 'Google Tag Manager (GTM-XXXXXXX; dán nguyên đoạn mã GTM đưa cũng được). Gắn ở mọi trang công khai và landing. Sự kiện gửi vào GTM: generate_lead (gửi form), contact (bấm Zalo, gọi), select_content (mở app)', 'text', { mono: true }], ['analytics.ga4', 'Google Analytics 4 (G-XXXXXXXXXX; để trống nếu GA4 đã đặt trong GTM, tránh đếm hai lần)', 'text', { mono: true }], ['analytics.googleAds', 'Google Ads (AW-123456789)', 'text', { mono: true }], ['analytics.googleAdsLead', 'Nhãn chuyển đổi Google Ads (AW-123456789/AbCdEf)', 'text', { mono: true }], ['analytics.metaPixel', 'Meta Pixel (Facebook)', 'text', { mono: true }], ['analytics.tiktokPixel', 'TikTok Pixel', 'text', { mono: true }]] },
      { t: 'Xác minh với Google, Bing', d: 'Dùng khi thêm web vào Google Search Console (xem web hiện trên Google ra sao, gửi sitemap) hoặc Bing Webmaster. Bên Google chọn loại Tiền tố URL, nhập https://thetutors.edu.vn/, chọn cách xác minh Thẻ HTML. Dán nguyên dòng mã Google (hoặc Bing) đưa vào ô dưới, bấm Lưu thay đổi, vào mục Xuất bản bấm Xuất bản, chờ vài phút rồi quay lại bấm Xác minh. Trống thì web không gắn gì.', f: [['analytics.googleVerify', 'Mã xác minh Google Search Console (nhiều mã thì cách nhau dấu phẩy; đừng xóa mã đang dùng, xóa là mất xác minh)', 'text', { mono: true }], ['analytics.bingVerify', 'Mã xác minh Bing Webmaster', 'text', { mono: true }]] }
    ] },
    { g: 'Cài đặt', id: 'tu-app', name: 'Dữ liệu lấy từ app', icon: 'bank', view: () => fromApp() },
    { g: 'Cài đặt', id: 'xuat-ban', name: 'Xuất bản', icon: 'upload', view: () => publish() },
    { g: 'Cài đặt', id: 'tai-khoan', name: 'Tài khoản', icon: 'users', view: () => usersView() },
    { g: 'Cài đặt', id: 'toi', name: 'Tài khoản của tôi', icon: 'shield', hidden: true, view: () => meView() }
  ];
  const ANCHORS = () => ({ '#lo-trinh': 'Lộ trình đến ngày thi', '#so-cau-sai': 'Sổ câu sai', '#be-dong-hanh': 'Bạn đồng hành', '#thi-thu': 'Thi thử', '#buoi-hoc': 'Một bài học', '#hoc-nhu-choi': 'Học như chơi', '#lam-thu': 'Học thử', '#xem-app': 'Bên trong app', '#lap-lo-trinh': 'Tư vấn lộ trình', '#hoc-phi': 'Học phí', '#hoi-dap': 'Hỏi đáp', '#dang-ky': 'Đăng ký tư vấn' });
  const courseName = (id) => (D.courses.find((c) => c.id === id) || {}).name || id || 'Khóa mới';
  const byId = Object.fromEntries(PAGES.map((p) => [p.id, p]));

  /* Ô nào nằm ở trang nào (để bấm chữ trong khung xem trước là mở đúng ô) */
  const OWN = [];
  PAGES.forEach((p) => (p.cards || []).forEach((c) => { if (c.on) OWN.push([c.on, p.id]); c.f.forEach((f) => OWN.push([f[0], p.id])); }));
  const pageOf = (path) => { let best = null; OWN.forEach(([k, id]) => { if ((path === k || path.startsWith(k + '.')) && (!best || k.length > best[0].length)) best = [k, id]; }); return best && best[1]; };

  /* ---------- Landing quảng cáo (17/12/2026) ----------
     Danh sách landing ở W.landings (mỗi landing: id = đường dẫn /landing/<id>/, style = 1 trong 5 mẫu, exam, on, name và các chữ).
     Nhóm menu "Landing quảng cáo": trang Tất cả landing (bảng, thêm, nhân bản, xóa, số đăng ký) + mỗi landing một trang sửa.
     Các trang này dựng lại mỗi lần vẽ (syncLan) từ W.landings, nên thêm/xóa/đổi tên là menu đổi theo ngay.
     Chữ mặc định của mẫu: render.LAN_DEF (ô để trống thì web dùng chữ đó). */
  const LAN_STYLE = render.LAN_STYLE || {}, LAN_STYLE_D = render.LAN_STYLE_D || {}, LAN_DEF = render.LAN_DEF || {};
  /* Gõ đường dẫn có dấu, khoảng trắng: đổi ngay thành chữ thường không dấu, gạch ngang (Thi Gấp → thi-gap) */
  const slugify = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const lanSlug = (X) => String((X || {}).id || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const lanList = () => { const seen = {}; return (Array.isArray(W.landings) ? W.landings : []).map((X, i) => { let slug = lanSlug(X); if (!/[a-z0-9]/.test(slug)) slug = ''; const dup = !!(slug && seen[slug]); if (slug) seen[slug] = 1; const ok = !!slug && !dup && !!LAN_STYLE[(X || {}).style]; return { X: X || {}, i, slug, dup, ok, warn: !slug ? 'Chưa có đường dẫn' : dup ? 'Đường dẫn trùng landing khác' : !ok ? 'Chưa chọn mẫu bố cục' : '' }; }); };
  const lanName = (X) => (X && X.name) || (LAN_DEF[(X || {}).style] || {}).name || lanSlug(X) || 'Landing mới';
  const lanUrl = (slug) => (W.settings.domain ? 'https://' + W.settings.domain.replace(/^https?:\/\//, '').replace(/\/.*$/, '') + '/' : '../') + 'landing/' + slug + '/';
  const IMG_SEL = (def) => () => Object.assign({ '': def }, ...['dien-thoai', 'may-tinh'].map((k) => Object.fromEntries(IMGS.map((n) => [k + '/' + n, IMG_NAME[n] + (k === 'may-tinh' ? ' (máy tính)' : ' (điện thoại)')]))));
  const EXAM_OPT = (st) => () => (st === 'ky-thi' || st === 'thi-gap' ? Object.fromEntries(EXS.map((e) => [e, e])) : { '': 'Cả VSTEP và APTIS', ...Object.fromEntries(EXS.map((e) => [e, 'Chỉ ' + e])) });
  /* Ô của một khối có nhãn nhỏ, tiêu đề, lời dẫn: tiền tố 'steps' → stepsEyebrow, stepsH2, stepsP */
  const lsecF = (P, pre, noP) => [[P + pre + 'Eyebrow', 'Nhãn nhỏ trên tiêu đề (để trống để ẩn)', 'text'], [P + pre + 'H2', 'Tiêu đề', 'text']].concat(noP ? [] : [[P + pre + 'P', 'Lời dẫn (để trống để ẩn)', 'area']]);
  const lanCards = (i, X) => {
    const P = `landings.${i}.`, st = X.style, ex = st === 'ky-thi' || st === 'thi-gap';
    const head = [[P + 'eyebrow', 'Nhãn nhỏ trên tiêu đề (nên để trống)', 'text'], [P + 'h1', 'Tiêu đề lớn (*chữ* = tô màu nhấn)', 'text'], [P + 'lead', 'Dòng phụ (một dòng, khoảng 50 chữ cái)', 'area']];
    if (st !== 'nhanh') head.push([P + 'btn', st === 'thi-gap' ? 'Nút chính (cuộn xuống Tính lộ trình)' : 'Nút chính (mở popup đăng ký)', 'text'], [P + 'btn2', st === 'thi-gap' ? 'Nút phụ (mở popup đăng ký)' : st === 'buoi-hoc' ? 'Nút phụ (cuộn xuống Một bài học)' : st === 'hoc-phi' ? 'Nút phụ (cuộn xuống So sánh)' : 'Nút phụ (cuộn xuống Các khóa)', 'text']);
    if (st !== 'buoi-hoc') head.push([P + 'checks', 'Các dòng dấu tích (nên để trống cho màn đầu gọn)', 'list']);
    if (st === 'nhanh') head.push([P + 'formTitle', 'Form đầu trang: tiêu đề', 'text'], [P + 'formSub', 'Form đầu trang: lời dẫn', 'area']);
    if (st === 'buoi-hoc') head.push([P + 'img', 'Ảnh app đầu trang', 'img', { up: 'phone' }]);
    if (st === 'thi-gap') head.push([P + 'img', 'Ảnh app đầu trang', 'sel', { options: IMG_SEL('Mặc định: Lộ trình đến ngày thi'), up: 'phone' }]);
    if (st === 'ky-thi') head.push([P + 'imgPhone', 'Ảnh điện thoại đầu trang', 'sel', { options: IMG_SEL('Mặc định: Thi thử của kỳ thi đã chọn'), up: 'phone' }]);
    if (st === 'buoi-hoc' || st === 'thi-gap' || st === 'ky-thi') head.push([P + 'imgCut', 'Thẻ cắt cận đặt cạnh điện thoại', 'sel', { options: CUT_SEL('Mặc định: ' + (st !== 'ky-thi' ? 'Việc hôm nay' : ex === 'VSTEP' ? 'Thẻ đề thi thử VSTEP' : 'Một câu trong Sổ câu sai')) }]);
    if (st === 'thi-gap') head.push([P + 'dateLabel', 'Nhãn trên ô ngày thi', 'text'], [P + 'dateErr', 'Câu nhắc khi bấm mà chưa chọn ngày', 'text']);
    head.push([P + 'barBtn', 'Nút trên thanh đáy màn hình (chỉ điện thoại, hiện khi cuộn qua đầu trang)', 'text']);
    const C = [
      { t: 'Cài đặt landing', d: 'Khi chọn Ẩn và xuất bản, landing không còn trên web nhưng bạn vẫn sửa và xem trước được ở đây. Khi đổi Mẫu bố cục, ô nào còn chữ mặc định của mẫu cũ sẽ đổi sang chữ của mẫu mới. Chữ bạn đã tự sửa được giữ nguyên.', on: P + 'on', links: lanLinks(i), f: [
        [P + 'name', 'Tên trong quản trị (để phân biệt landing, hiện ở cột Nguồn của Yêu cầu tư vấn)', 'text'],
        [P + 'id', 'Đường dẫn', 'text', { mono: true, hint: lanIdHint(i) }],
        [P + 'style', 'Mẫu bố cục', 'sel', { options: () => LAN_STYLE, hint: LAN_STYLE_D[st] ? 'Mẫu này: ' + LAN_STYLE_D[st] + '.' : '' }],
        [P + 'exam', ex ? 'Kỳ thi của landing' : 'Kỳ thi (chỉ một kỳ thi thì popup, form chọn sẵn kỳ thi đó)', 'sel', { options: EXAM_OPT(st) }],
        [P + 'seoTitle', 'Tiêu đề thẻ trình duyệt (và khi chia sẻ link nếu ô tiêu đề chia sẻ bên dưới để trống)', 'text', { max: 70 }],
        [P + 'seoDesc', 'Mô tả trang', 'area', { max: 170 }]] },
      { t: 'Chia sẻ link landing', d: SHARE_D + ' Mỗi landing một ảnh riêng theo góc quảng cáo của nó. Kiểu ảnh chọn ở Trang chủ › Chia sẻ link trang chủ.', f: [[P + 'ogImage', 'Ảnh riêng khi chia sẻ link (thay ảnh tự tạo)', 'photo', { up: 'og', empty: 'Đang dùng ảnh tự tạo', ph: 'Để trống: dùng ảnh chia sẻ tự tạo', clear: 'Dùng lại ảnh tự tạo' }]].concat(SHARE_F(P, ['Mặc định theo mẫu landing', 'Mặc định theo mẫu landing'], () => 'og-lan-' + ((lanList()[i] || {}).slug || ''))) },
      { t: 'Đầu trang', f: head }
    ];
    if (st === 'nhanh') C.push({ t: 'Khối Học trên app ITTs', f: lsecF(P, 'feat', true).concat([[P + 'feats', 'Các thẻ', 'items', { title: (x) => x.h, f: [['h', 'Tiêu đề', 'text'], ['p', 'Nội dung', 'area'], ['img', 'Ảnh app trong khung điện thoại khi chọn thẻ này (ảnh có clip quay từ app như Bài học, Sổ câu sai, Thi thử thì phát clip; {exImg} = vstep hoặc aptis theo kỳ thi của landing; để trống: thẻ 1 Bài học, 2 Sổ câu sai, 3 Thi thử)', 'img', { up: 'phone' }], ['icon', 'Icon trên thẻ', 'icon'], ['tone', 'Màu icon', 'sel', { options: () => TONES }]], add: { icon: 'check', tone: '', img: '', h: '', p: '' } }]]) },
      { t: 'Ba dòng uy tín dưới khối', d: 'Mỗi dòng một ý, icon tự gắn theo thứ tự. {branches} = số cơ sở (lấy từ app). Xóa hết các dòng thì landing dùng lại 3 dòng mặc định.', f: [[P + 'trustItems', 'Các dòng', 'list']] },
      { t: 'Dòng mời cuối trang', f: [[P + 'lastAsk', 'Câu hỏi', 'text'], [P + 'lastBtn', 'Nút (mở popup đăng ký)', 'text']] });
    if (st === 'buoi-hoc') C.push({ t: 'Khối Một bài học', d: 'Kể từng bước một bài học, mỗi bước một ảnh chụp thật từ app.', f: lsecF(P, 'steps').concat([[P + 'steps', 'Các bước', 'items', { title: (x) => (x.t ? x.t + ' · ' : '') + (x.h || ''), f: [['t', 'Nhãn nhỏ (ví dụ Bước 1)', 'text'], ['h', 'Tiêu đề', 'text'], ['p', 'Nội dung', 'area'], ['img', 'Ảnh app', 'img']], add: { t: '', h: '', p: '', img: 'dien-thoai/buoi-hoc' } }], [P + 'midAsk', 'Dòng mời sau các bước: câu hỏi', 'text'], [P + 'midBtn', 'Dòng mời sau các bước: nút', 'text'], [P + 'gameH2', 'Tiêu đề khối Chơi thử', 'text']]) });
    if (st === 'hoc-phi') C.push({ t: 'Khối Học phí', d: 'Các thẻ giá theo tháng dùng chung với trang chủ (sửa ở Khối giá & đăng ký › Học phí). Ở đây sửa tiêu đề trên landing này.', f: lsecF(P, 'plans') }, { t: 'Khối So sánh', d: 'Bảng giá đủ từ 1 tháng tới số tháng nhiều nhất, tự lấy giá từ app.', f: lsecF(P, 'cmp', true) }, { t: 'Khối Tính lộ trình', f: lsecF(P, 'planner') });
    if (st === 'ky-thi' || st === 'thi-gap') {
      if (st === 'thi-gap') C.push({ t: 'Khối Tính lộ trình', f: lsecF(P, 'planner') });
      C.push({ t: 'Khối Các khóa', f: lsecF(P, 'courses') });
      if (st === 'ky-thi') C.push({ t: 'Khối Quy đổi điểm (chỉ khi kỳ thi là VSTEP)', f: lsecF(P, 'score').concat([[P + 'scoreAsk', 'Dòng mời: câu hỏi', 'text'], [P + 'scoreBtn', 'Dòng mời: nút', 'text']]) });
      C.push({ t: 'Khối Cấu trúc đề', d: 'Bảng lấy từ app (admin app › Kỳ thi › Thông tin kỳ thi).', f: lsecF(P, 'fmt') }, { t: 'Khối Học phí', f: lsecF(P, 'price', true) });
    }
    C.push({ t: 'Hỏi đáp', d: 'Để trống danh sách thì landing tự dùng vài câu hỏi chung hợp với mẫu (sửa ở Khối uy tín & hỏi đáp › Hỏi đáp) và câu hỏi riêng của kỳ thi. Thêm câu ở đây thì landing chỉ hiện các câu này.', f: [[P + 'faqH2', 'Tiêu đề', 'text'], [P + 'faq', 'Câu hỏi riêng của landing', 'items', { title: (x) => x.q, f: FAQ_F, add: { q: '', a: '' } }]] });
    if (st !== 'nhanh') C.push({ t: 'Khối Đăng ký cuối trang', d: 'Form đăng ký dùng chung (sửa ở Khối giá & đăng ký › Popup & form đăng ký).', f: [[P + 'endEyebrow', 'Nhãn nhỏ', 'text'], [P + 'endH2', 'Tiêu đề', 'text'], [P + 'endP', 'Lời dẫn', 'area']] });
    C.forEach((c) => c.f.forEach((f) => { if ((!f[2] || f[2] === 'text' || f[2] === 'area') && !/\.(name|id)$/.test(f[0])) f[3] = Object.assign({}, f[3] || {}, { vars: LAN_VARS }); }));
    return C;
  };
  /* Biến tự điền số liệu thật trên landing: hiện thành nút Chèn dưới mỗi ô chữ (cùng kiểu các trang khác) */
  const LAN_VARS = [['ex', 'tên kỳ thi'], ['leFrom', 'giá từ (một khóa)'], ['perMonth', 'học phí quy ra tháng'], ['courses', 'số khóa'], ['mins', 'phút mỗi bài']];
  const lanIdHint = (i) => { const x = lanList()[i] || {}; return x.warn ? x.warn + ': landing chưa lên web được. Dùng chữ thường không dấu, số, gạch ngang.' : 'Link: ' + lanUrl(x.slug) + ' (đổi đường dẫn thì link cũ không mở được nữa, nhớ đổi link trong quảng cáo).'; };
  const lanLinks = (i) => { const x = lanList()[i] || {}; return [['‹ Tất cả landing', '#/landing']].concat(x.ok && x.X.on !== false ? [['Mở landing trên web ↗', lanUrl(x.slug)]] : []); };
  const LAN_G = 'Landing quảng cáo';
  function syncLan() {
    for (let k = PAGES.length - 1; k >= 0; k--) if (PAGES[k].lan) { delete byId[PAGES[k].id]; PAGES.splice(k, 1); }
    for (let k = OWN.length - 1; k >= 0; k--) if (/^landings\./.test(OWN[k][0])) OWN.splice(k, 1);
    Object.keys(OWN_ITEMS).forEach((k) => { if (/^landings\./.test(k)) delete OWN_ITEMS[k]; });
    const first = lanList().find((x) => x.ok);
    const L = [{ g: LAN_G, id: 'landing', name: 'Tất cả landing', icon: 'flag', lan: 1, prev: first ? `landing/${first.slug}/index.html` : undefined, view: () => lanView() }];
    lanList().forEach(({ X, i, ok }) => {
      if (!LAN_STYLE[X.style]) return;
      const p = { g: LAN_G, id: 'lp-' + i, lan: 1, name: lanName(X), icon: 'layers', d: 'Mẫu ' + LAN_STYLE[X.style] + '. Khung Xem trước là landing thật; bấm chữ trên trang để sửa chữ đó. Số liệu, giá, khóa, ảnh, popup, form lấy từ chỗ chung như trang chính.', cards: lanCards(i, X), _pv: '', set prev(v) { this._pv = v; }, get prev() { if (this._pv) return this._pv; const x = lanList()[i]; return x && x.ok ? `landing/${x.slug}/index.html` : 'index.html'; } };
      L.push(p);
    });
    const at = PAGES.findIndex((p) => p.g === 'Cài đặt');
    PAGES.splice(at < 0 ? PAGES.length : at, 0, ...L);
    L.forEach((p) => { byId[p.id] = p; (p.cards || []).forEach((c) => { if (c.on) OWN.push([c.on, p.id]); c.f.forEach((f) => { OWN.push([f[0], p.id]); if (f[2] === 'items') OWN_ITEMS[f[0]] = f[3]; }); }); });
    OWN.push(['landings', 'landing']);
  }
  const lanNew = (style) => { const D0 = Object.assign({}, LAN_DEF._ || {}, LAN_DEF[style] || {}); const o = { id: '', on: false, name: lanUniqName(D0.name || 'Landing mới'), style, exam: D0.exam || '' }; Object.keys(D0).forEach((k) => { if (!['faqPick', 'name', 'exam'].includes(k)) o[k] = clone(D0[k]); }); o.faq = []; return o; };
  /* Đường dẫn mới không dùng lại đường dẫn đã có, đã xóa (W.landingsRetired) hay đã có đăng ký: quảng cáo cũ không trỏ nhầm sang landing mới, số đăng ký không cộng lẫn */
  const lanFreeId = () => { const used = new Set(lanList().map((x) => x.slug).concat(W.landingsRetired || [], (LD.rows || []).map((r) => (/^\/landing\/([a-z0-9-]+)\//.exec(ldVal(r, 'page')) || [])[1]))); let n = 1; while (used.has('v' + n)) n++; return 'v' + n; };
  const lanUniqName = (n) => { const names = new Set(lanList().map((x) => lanName(x.X))); if (!names.has(n)) return n; let k = 2; while (names.has(n + ' ' + k)) k++; return n + ' ' + k; };
  /* Đổi mẫu bố cục: ô còn đúng chữ mặc định của mẫu cũ thì lấy chữ mặc định của mẫu mới; ô trống mà mẫu mới có chữ thì điền; kỳ thi theo mẫu mới */
  function lanRestyle(X, from, to) {
    const F = Object.assign({}, LAN_DEF._ || {}, LAN_DEF[from] || {}), T2 = Object.assign({}, LAN_DEF._ || {}, LAN_DEF[to] || {});
    Object.keys(Object.assign({}, F, T2)).forEach((k) => { if (['faqPick', 'name', 'exam'].includes(k)) return; const v = X[k], empty = v == null || v === '' || (Array.isArray(v) && !v.length); if (empty || same(v, F[k])) { if (k in T2) X[k] = clone(T2[k]); else delete X[k]; } });
    if ((LAN_DEF[from] || {}).name === X.name) X.name = lanUniqName(T2.name || X.name);
    const ex = to === 'ky-thi' || to === 'thi-gap';
    if (ex && !EXS.includes(X.exam)) X.exam = T2.exam || 'VSTEP';
  }
  let lanAddStyle = 'nhanh';
  function lanView() {
    const L = lanList(), canLd = can('leads');
    if (canLd && LD.rows == null && !LD.busy && !LD.err) setTimeout(ldLoad, 0);
    const cnt = {}; (LD.rows || []).forEach((r) => { const pg = String(ldVal(r, 'page')).replace(/index\.html$/, ''); cnt[pg] = (cnt[pg] || 0) + 1; });
    const nLd = (slug) => !canLd ? '' : LD.rows == null ? (LD.err ? 'Chưa tải được' : 'Đang tải') : String(cnt['/landing/' + slug + '/'] || 0);
    const rows = L.map(({ X, i, slug, dup, ok }) => {
      const warn = lanList()[i].warn, live = ok && X.on !== false;
      const exT = X.exam || (X.style === 'ky-thi' ? 'VSTEP' : X.style === 'thi-gap' ? 'APTIS' : 'VSTEP và APTIS');
      return `<tr><td data-l="Landing"><a href="#/lp-${i}"><b>${esc(lanName(X))}</b></a><br>${live ? `<small><a href="${esc(lanUrl(slug))}" target="_blank" rel="noopener" title="Mở landing trên web (đã xuất bản)">/landing/${esc(slug)}/ ${ic('ext', 13)}</a></small>` : ok ? `<small class="qt-mute">/landing/${esc(slug)}/</small>` : `<span class="qt-tag amb">${esc(warn)}</span>`}</td>
        <td data-l="Mẫu bố cục">${esc((LAN_STYLE[X.style] || '').replace(/\s*\(.*$/, ''))}<br><small class="qt-mute">${esc(exT)}</small></td>
        <td data-l="Trạng thái"><span class="qt-tag${live ? ' grn' : X.on !== false ? ' amb' : ''}">${live ? 'Đang hiện' : X.on !== false ? 'Chưa lên web' : 'Đang ẩn'}</span></td>${canLd ? `<td data-l="Đăng ký">${esc(nLd(slug))}</td>` : ''}
        <td class="act"><a class="qt-ib" href="#/lp-${i}" title="Sửa" aria-label="Sửa ${esc(lanName(X))}">${ic('edit', 16)}</a><button class="qt-ib" data-a="lan-dup" data-i="${i}" title="Nhân bản" aria-label="Nhân bản ${esc(lanName(X))}">${ic('copy', 16)}</button><button class="qt-ib danger" data-a="lan-del" data-i="${i}" title="Xóa" aria-label="Xóa ${esc(lanName(X))}">${ic('trash', 16)}</button></td></tr>`; }).join('');
    const tbl = `<section class="qt-card flush"><div class="qt-scroll"><table class="qt-tbl wa-cards wa-lan"><thead><tr><th>Landing</th><th>Mẫu bố cục · Kỳ thi</th><th>Trạng thái</th>${canLd ? '<th>Đăng ký</th>' : ''}<th class="act"></th></tr></thead><tbody>${rows || `<tr><td colspan="${canLd ? 5 : 4}" class="qt-empty">Chưa có landing nào. Thêm landing đầu tiên ở khung bên dưới.</td></tr>`}</tbody></table></div></section>`;
    const add = `<section class="qt-card"><h2>Thêm landing</h2><p class="qt-help" style="margin:-4px 0 12px">Landing mới có sẵn chữ mặc định của mẫu và đang ẩn, bạn sửa xong rồi bật. Nếu muốn giống một landing đang có, bạn bấm Nhân bản ở bảng trên.</p><div class="qt-grid"><div class="qt-f wide"><label for="lan-style">Mẫu bố cục</label><select class="qt-in" id="lan-style">${Object.entries(LAN_STYLE).map(([k, t]) => `<option value="${esc(k)}" ${k === lanAddStyle ? 'selected' : ''}>${esc(t + ': ' + (LAN_STYLE_D[k] || ''))}</option>`).join('')}</select></div></div><div style="margin-top:12px"><button class="qt-btn pri" data-a="lan-add">${ic('plus', 16)} Thêm landing</button></div></section>`;
    const help = `<section class="qt-card"><h2>Gắn link vào quảng cáo</h2><ul class="qt-ul"><li><span>Bạn dán link landing vào quảng cáo. Để biết đăng ký đến từ quảng cáo nào, bạn thêm đuôi ghi nguồn và tên chiến dịch vào cuối link. Ví dụ với quảng cáo Facebook tháng 12: <b>/landing/v1/?utm_source=facebook&amp;utm_campaign=vstep-thang-12</b>. Cột Nguồn ở Yêu cầu tư vấn hiện tên landing, nguồn và chiến dịch.</span></li><li><span>Landing không hiện trên Google và không có trong menu web (chỉ người bấm quảng cáo mới thấy), nên sửa chữ thoải mái theo từng chiến dịch.</span></li><li><span>Hiện, ẩn, thêm, xóa landing đều cần Lưu thay đổi rồi Xuất bản mới đổi trên web.</span></li></ul></section>`;
    return `<div class="qt-ph"><div><h1>Landing quảng cáo</h1><p class="qt-mute">Đây là các trang riêng để chạy quảng cáo. Mỗi trang có một kiểu bố cục và đều có form đăng ký tư vấn. ${canLd ? 'Cột Đăng ký đếm số yêu cầu tư vấn gửi từ landing đó (trong 2000 đăng ký gần nhất), xem chi tiết ở Yêu cầu tư vấn.' : ''}</p></div></div>${tbl}${add}${help}`;
  }
  function lanClick(a, b, e) {
    e.preventDefault();
    const L = Array.isArray(W.landings) ? W.landings : (W.landings = []), i = +b.dataset.i;
    if (a === 'lan-add') { const st = (document.getElementById('lan-style') || {}).value || lanAddStyle; lanAddStyle = st; const o = lanNew(st); o.id = lanFreeId(); L.push(o); cur = 'lp-' + (L.length - 1); history.replaceState(null, '', '#/' + cur); draw(); scrollTo(0, 0); markBar(); toast('Đã thêm “' + o.name + '” (đang ẩn). Sửa chữ, bật Đang hiện, rồi Lưu thay đổi.'); return; }
    const X = L[i]; if (!X) return;
    if (a === 'lan-dup') { const o = clone(X); o.id = lanFreeId(); o.name = lanUniqName(lanName(X) + ' (bản sao)'); o.on = false; L.push(o); draw(true); markBar(); toast('Đã nhân bản thành “' + o.name + '” (đang ẩn), ở cuối bảng.'); return; }
    if (a === 'lan-del') { if (!confirm('Xóa landing ' + lanName(X) + ' (/landing/' + lanSlug(X) + '/)? Sau khi xuất bản, link này không mở được nữa; quảng cáo đang trỏ vào nên đổi link trước. Đăng ký đã nhận vẫn còn.')) return; const sl = lanSlug(X); L.splice(i, 1); if (sl) W.landingsRetired = (W.landingsRetired || []).filter((y) => y !== sl).concat(sl); draw(true); markBar(); toast('Đã xóa. Bấm Lưu thay đổi để giữ.'); }
  }

  /* ---------- Trạng thái ---------- */
  let cur = 'tong-quan', curSub = '', q = '';
  const dirty = () => !same(W, saved);
  const changed = () => { const out = []; const walk = (a, b, p) => { if (same(a, b)) return; if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a)) { Object.keys(Object.assign({}, a, b)).forEach((k) => walk(a[k], b[k], p ? p + '.' + k : k)); } else out.push(p); }; walk(saved, BASE, ''); return out; };

  /* ---------- Các ô nhập ---------- */
  /* Chuẩn ô nhập (cùng admin app, 16/12/2026): nhãn ngắn, phần trong ngoặc hoặc sau “·” thành gợi ý nhỏ dưới ô,
     biến {x} = … thành nút bấm chèn vào ô; ô ngày giờ dùng bộ chọn của trình duyệt, vẫn lưu năm-tháng-ngày giờ:phút. */
  const splitLabel = (l) => {
    let s = String(l == null ? '' : l); const vars = [];
    s = s.replace(/\s*[·,;]?\s*\{(\w+)\}\s*=\s*((?:[^,;·{}()]|\([^)]*\))+?)(?=\s*(?:[,;·]\s*\{|[;·.]|$))/g, (m, c, d) => { vars.push([c, d.trim()]); return ''; }).trim().replace(/[\s·,;]+$/, '');
    let name = s, hint = '';
    const dot = s.indexOf(' · ');
    if (dot > 0) { name = s.slice(0, dot); hint = s.slice(dot + 3); }
    else { const m = s.match(/^(.{3,}?)\s*\(([^()]*(?:\([^()]*\)[^()]*)*)\)\s*$/); if (m) { name = m[1]; hint = m[2]; } }
    return { name: name.trim(), hint: /^\p{Ll}+[\s,;.]/u.test(hint) ? hint.charAt(0).toUpperCase() + hint.slice(1) : hint, vars };
  };
  const varChips = (vars) => vars.length ? `<div class="qt-chips qt-vars"><span>Chèn:</span>${vars.map(([c, d]) => `<button type="button" class="qt-chip sm" data-a="insvar" data-v="{${esc(c)}}" title="Chèn {${esc(c)}}: ${esc(d)}">${esc(d)}</button>`).join('')}</div>` : '';
  const isDT = (label, v) => /^\d{4}-\d{2}-\d{2}[ T]\d{1,2}:\d{2}$/.test(v || '') || (!v && /năm-tháng-ngày giờ|giờ Việt Nam/.test(label || ''));
  /* ---------- Ảnh tải lên (docs/anh-tai-len.md) ----------
     Trình duyệt thu nhỏ, cắt, nén trước khi gửi (máy chủ nhận tối đa 2 MB, chỉ JPG/PNG/WebP thật). Mỗi kiểu ô có cỡ riêng: */
  const UPK = { def: { max: 1600, d: 'tự thu nhỏ còn tối đa 1600px' }, phone: { max: 1000, d: 'tự thu nhỏ còn tối đa 1000px' }, logo: { max: 800, keep: true, d: 'nên dùng PNG nền trong, ngang khoảng 2:1; tự thu nhỏ còn tối đa 800px' },
    icon: { w: 512, h: 512, png: true, d: 'tự cắt vuông 512 × 512 ở giữa ảnh' }, og: { w: 1200, h: 630, jpg: true, d: 'tự cắt đúng 1200 × 630 (cỡ Facebook, Zalo) ở giữa ảnh' }, rev: { w: 1200, h: 750, d: 'tự cắt khung ngang 16:10 ở giữa ảnh' } };
  const isUp = (v) => /^assets\/img\/up\/[0-9a-f]{20}\.(webp|png|jpg)$/.test(String(v || ''));
  const upBox = (path, kind, v, thumb) => { const k = UPK[kind] || UPK.def; return `<div class="wa-up">${thumb && isUp(v) ? `<img src="../${esc(v)}" alt="" class="wa-upthumb">` : ''}<button type="button" class="qt-btn sm" data-a="img-up" data-p="${esc(path)}" data-k="${esc(kind || 'def')}">${ic('image', 16)}<span>Tải ảnh lên</span></button><button type="button" class="qt-btn sm" data-a="img-lib" data-p="${esc(path)}" data-k="${esc(kind || 'def')}">${ic('grid', 16)}<span>Ảnh đã tải</span></button><span class="qt-hint">Ảnh JPG, PNG, WebP; ${esc(k.d)}.</span></div>`; };
  const fieldHtml = (path, label, type, x = {}) => {
    /* Ô xem trước ảnh chia sẻ: preview() vẽ lại theo chữ đang sửa (render.ogHtml, cùng bố cục với scripts/og-image.js) */
    if (type === 'ogprev') { const f = typeof x.file === 'function' ? x.file() : x.file; return `<div class="qt-f wide"><label>${esc(label)}</label><div class="wa-og"><iframe data-ogprev="${esc(f)}" title="${esc(label)}" tabindex="-1"></iframe></div><span class="qt-hint">Theo chữ đang sửa. Ảnh thật (1200 × 630) dựng lại khi xuất bản. Đã tải ảnh riêng lên thì web dùng ảnh riêng.</span></div>`; }
    const v = get(W, path), id = 'f-' + path.replace(/[^\w-]/g, '_'), full = label, L = type === 'sw' ? { name: label, hint: '', vars: [] } : splitLabel(label), vars = L.vars.concat(x.vars || []);
    if (type !== 'sw') { label = L.name; if (L.hint && !x.hint) x = Object.assign({}, x, { hint: L.hint }); }
    const lab = label ? `<label for="${id}">${esc(label)}${x.max ? ` <small data-len="${id}">${String(v || '').length}/${x.max}</small>` : ''}</label>` : '';
    /* Mã đo lường, Địa chỉ app học: chỉ vai trò Quản trị đổi được (máy chủ cũng giữ, giuMa) */
    const khoa = /^(analytics\.|settings\.appUrl$)/.test(path) && ME && ME.role !== 'admin'; if (khoa) x = Object.assign({}, x, { hint: 'Chỉ tài khoản Quản trị đổi được ô này.' });
    const d = `id="${id}" data-p="${esc(path)}"${khoa ? ' disabled' : ''}`;
    if (type === 'sw') return `<div class="qt-f sw"><label class="qt-sw"><input type="checkbox" ${d} ${(x.off ? v === true : v !== false) ? 'checked' : ''}><i></i><span>${esc(label)}</span></label></div>`; /* x.off: thiếu khóa là đang tắt */
    if (type === 'area') return `<div class="qt-f">${lab}<textarea class="qt-in qt-ta" rows="3" ${d}>${esc(v)}</textarea>${x.hint ? `<span class="qt-hint">${esc(x.hint)}</span>` : ''}${varChips(vars)}</div>`;
    if ((!type || type === 'text') && isDT(full, v)) return `<div class="qt-f">${lab}<input type="datetime-local" class="qt-in qt-dt" ${d} value="${esc(String(v || '').replace(' ', 'T').replace(/T(\d):/, 'T0$1:'))}">${x.hint ? `<span class="qt-hint">${esc(x.hint)}</span>` : ''}</div>`;
    if (type === 'list') return `<div class="qt-f wide">${lab}<textarea class="qt-in qt-ta" rows="${Math.max(3, (v || []).length + 1)}" ${d} data-list>${esc((v || []).join('\n'))}</textarea><span class="qt-hint">Mỗi dòng một mục.</span></div>`;
    if (type === 'sel' || type === 'icon') {
      const O = type === 'icon' ? Object.fromEntries(ICON_LIST.map((k) => [k, k])) : x.options();
      return `<div class="qt-f">${lab}<div class="wa-selw">${type === 'icon' ? `<span class="wa-ico" data-icprev="${id}">${ic(v || 'check', 20)}</span>` : ''}<select class="qt-in" ${d}${x.num ? ' data-num' : ''}>${isUp(v) ? `<option value="${esc(v)}" selected>Ảnh đã tải lên</option>` : ''}${String(v) in O || v === undefined || isUp(v) ? '' : `<option value="${esc(v)}" selected>${esc(v)}</option>`}${Object.entries(O).map(([k, t]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>${x.up ? upBox(path, x.up, v, true) : ''}</div>`;
    }
    if (type === 'img') {
      const kind = String(v || '').split('/')[0], name = String(v || '').split('/')[1];
      const own = !/^(may-tinh|dien-thoai|the)\//.test(v || '');
      return `<div class="qt-f wide">${lab}<div class="wa-img"><img src="../${own ? esc(v) : `assets/img/app/${esc(v)}.webp`}" alt="" data-imgprev="${id}"><div><select class="qt-in" ${d} data-img>${['may-tinh', 'dien-thoai'].map((k) => `<optgroup label="${k === 'may-tinh' ? 'Ảnh máy tính' : 'Ảnh điện thoại'}">${IMGS.map((n) => `<option value="${k}/${n}" ${kind === k && name === n ? 'selected' : ''}>${IMG_NAME[n]} (${k === 'may-tinh' ? 'máy tính' : 'điện thoại'})</option>`).join('')}</optgroup>`).join('')}<optgroup label="Thẻ cắt cận (chữ to, dễ đọc)">${Object.keys(CUT_NAME).map((k) => `<option value="${k}" ${v === k ? 'selected' : ''}>${CUT_NAME[k]}</option>`).join('')}</optgroup><option value="__own" ${own ? 'selected' : ''}>${isUp(v) ? 'Ảnh đã tải lên' : 'Ảnh khác (dán đường dẫn)…'}</option></select>${own && !isUp(v) ? `<input class="qt-in mono" data-p="${esc(path)}" data-imgown value="${esc(v)}" placeholder="https://… hoặc assets/img/ten-anh.webp" spellcheck="false">` : ''}<span class="qt-hint">Ảnh chụp app tự chụp lại mỗi khi app đổi giao diện. Muốn dùng ảnh riêng: bấm Tải ảnh lên.</span>${upBox(path, x.up, v)}</div></div></div>`;
    }
    if (type === 'photo') return `<div class="qt-f wide">${lab}<div class="wa-img wa-photo${x.up === 'icon' ? ' sq' : ''}">${v || x.def ? `<img src="${/^(https?:)?\/\//.test(v) ? '' : '../'}${esc(v || x.def)}" alt="" data-imgprev="${id}">` : `<span class="wa-noimg">${ic('image', 22)}<small>${esc(x.empty || 'Chưa có ảnh')}</small></span>`}<div>${isUp(v) ? `<span class="qt-hint">Đang dùng ảnh đã tải lên.</span>` : `<input class="qt-in mono" ${d} data-imgown value="${esc(v)}" placeholder="${esc(x.ph || 'Chưa có ảnh')}" spellcheck="false">`}${upBox(path, x.up, v)}${v ? `<button type="button" class="qt-btn sm ghost" data-a="img-clear" data-p="${esc(path)}">${ic('x', 16)}<span>${esc(x.clear || 'Bỏ ảnh này')}</span></button>` : ''}${x.hint ? `<span class="qt-hint">${esc(x.hint)}</span>` : ''}</div></div></div>`;
    if (type === 'buddy') return `<div class="qt-f wide"><div class="wa-bds" role="radiogroup" aria-label="Bé mặc định">${D.buddies.map((b) => `<label class="wa-bd${b.id === v ? ' on' : ''}" style="--bac:${b.accent.ac};--bacT:${b.accent.acT};--bacI:${b.accent.acI}"><input type="radio" name="bd" value="${b.id}" data-p="${esc(path)}" ${b.id === v ? 'checked' : ''}>${b.art.hi.replace(/ width="56" height="56"/, ' width="64" height="64"')}<b>${esc(b.name)}</b><small>${esc(b.style)}</small><span class="wa-acc"><i style="background:${b.accent.ac}"></i><i style="background:${b.accent.acT}"></i>${b.id === v ? '<em>Đang dùng</em>' : ''}</span></label>`).join('')}</div></div>`;
    return `<div class="qt-f${x.wide ? ' wide' : ''}">${lab}<input class="qt-in${x.mono ? ' mono' : ''}" ${d} value="${esc(v)}"${x.mono ? ' spellcheck="false"' : ''}>${x.quick ? `<div class="qt-chips qt-vars">${x.quick.map(([n, t]) => `<button type="button" class="qt-chip sm" data-a="setnum" data-n="${n}" aria-pressed="${String(v) === String(n)}">${t}</button>`).join('')}</div>` : ''}${x.hint ? `<span class="qt-hint">${esc(x.hint)}</span>` : ''}${varChips(vars)}</div>`;
  };
  const itemsHtml = (path, label, x) => {
    const L = get(W, path) || [];
    return `<div class="qt-f wide">${label ? `<label>${esc(label)} <small>${L.length} mục</small></label>` : ''}<div class="wa-items">${L.map((it, i) => `<details class="qt-grp wa-it" data-item="${esc(path)}.${i}"${L.length < 4 ? ' open' : ''}><summary><b>${esc(String(x.title(it) || '').replace(/\*|\[|\]\([^)]*\)/g, '') || 'Mục mới')}</b>${it.on === false ? '<span class="qt-tag">Đang ẩn</span>' : ''}<span class="wa-acts">${x.fixed ? '' : `<button type="button" class="qt-ib" data-a="up" data-p="${esc(path)}" data-i="${i}" aria-label="Lên trên" ${i ? '' : 'disabled'}>${ic('up', 16)}</button><button type="button" class="qt-ib" data-a="down" data-p="${esc(path)}" data-i="${i}" aria-label="Xuống dưới" ${i < L.length - 1 ? '' : 'disabled'}>${ic('down', 16)}</button><button type="button" class="qt-ib danger" data-a="del" data-p="${esc(path)}" data-i="${i}" aria-label="Xóa">${ic('trash', 16)}</button>`}</span></summary><div class="qt-grid">${x.f.filter((f) => !(f[3] && f[3].when) || f[3].when(it)).map(([k, l, t, xx]) => fieldHtml(`${path}.${i}.${k}`, l, t, xx || {})).join('')}</div></details>`).join('')}</div>${x.fixed ? '' : `<div class="qt-row"><button type="button" class="qt-btn sm" data-a="add" data-p="${esc(path)}">${ic('plus', 16)} Thêm</button></div>`}</div>`;
  };
  const cardHtml = (c) => { const CV = c.d ? splitLabel(c.d.replace(/\.\s*$/, '')) : { vars: [] }, cd = CV.vars.length ? (CV.name + (CV.hint ? ' (' + CV.hint + ')' : '')).replace(/[.\s]*$/, '.') : c.d; return `<section class="qt-card"><div class="qt-ch"><h2>${esc(c.t)}</h2>${c.on ? `<label class="qt-sw"><input type="checkbox" data-p="${esc(c.on)}" ${get(W, c.on) !== false ? 'checked' : ''}><i></i><span>${get(W, c.on) !== false ? 'Đang hiện' : 'Đang ẩn'}</span></label>` : ''}</div>${cd ? `<p class="qt-help" style="margin:-4px 0 12px">${esc(cd)}</p>` : ''}<div class="qt-grid">${c.f.map(([p, l, t, x]) => (t === 'items' ? itemsHtml(p, l, x) : fieldHtml(p, l, t, (!t || t === 'text' || t === 'area') && CV.vars.length ? Object.assign({}, x || {}, { vars: CV.vars }) : (x || {})))).join('')}</div>${c.links ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">${c.links.map(([t, u]) => { const h = /^(https?:|#|\.\.\/)/.test(u) ? u : get(W, u); return h ? `<a class="qt-btn sm" href="${esc(h)}"${/^#/.test(h) ? '' : ' target="_blank" rel="noopener"'}>${esc(t)}</a>` : ''; }).join('')}</div>` : ''}</section>`; };

  /* ---------- Các trang riêng ---------- */
  /* Thư viện ảnh: trang riêng (Cài đặt › Thư viện ảnh) và hộp chọn ảnh khi bấm "Ảnh đã tải" ở một ô */
  const LIB = { rows: null, err: '', busy: false, pick: null, kind: 'def', from: null, up: false };
  const kb = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
  const usedIn = (p) => { const o = []; const walk = (v, k) => { if (typeof v === 'string') { if (v === p) o.push(k); } else if (v && typeof v === 'object') Object.keys(v).forEach((x) => walk(v[x], k ? k + '.' + x : x)); }; walk(W, ''); return o; };
  /* Tên ô ảnh cho người soạn nội dung (không hiện đường dẫn kỹ thuật như settings.logo) */
  const IMG_NAME_OF = (k) => /logo$/.test(k) ? 'Logo' : /favicon$/.test(k) ? 'Biểu tượng tab' : /ogImage$/.test(k) ? 'Ảnh chia sẻ link' + (/^landings/.test(k) ? ' (landing)' : '') : /^reviews/.test(k) ? 'Ảnh thẻ cảm nhận học viên' : /^landings/.test(k) ? 'Ảnh trong landing' : 'Ảnh trong khối trang';
  const usedNames = (p) => [...new Set(usedIn(p).map(IMG_NAME_OF))];
  function libLoad() { LIB.busy = true; api('/images').then((x) => { LIB.rows = x.images; LIB.err = ''; }).catch((e) => { LIB.err = e.message; }).then(() => { LIB.busy = false; libRedraw(); }); }
  const libRedraw = () => { const m = document.getElementById('wa-lib'); if (m) m.querySelector('.wa-lib-b').innerHTML = libGrid(); else if (cur === 'thu-vien-anh') draw(true); };
  const libGrid = () => { if (LIB.err) return `<p class="qt-help">${esc(LIB.err)} <button type="button" class="qt-btn sm" data-a="lib-reload">Thử lại</button></p>`; if (!LIB.rows) return `<p class="qt-help">Đang tải danh sách ảnh…</p>`; if (!LIB.rows.length) return `<p class="qt-help">Chưa có ảnh nào được tải lên. Bấm Tải ảnh lên ở trên, ảnh sẽ hiện ở đây để dùng lại ở mọi ô ảnh.</p>`;
    return `<div class="wa-lib-g">${LIB.rows.map((r) => { const u = usedIn(r.path); return `<figure class="wa-lib-i"><img src="../${esc(r.path)}" alt="" loading="lazy"><figcaption><b title="${esc(r.name || '')}">${esc(r.name || r.id)}</b><small>${r.w && r.h ? r.w + ' × ' + r.h + ' · ' : ''}${kb(r.size)}${r.by ? ' · ' + esc(r.by) : ''}</small>${u.length ? `<span class="qt-tag grn" title="${esc(usedNames(r.path).join(', '))}">Đang dùng</span>` : ''}</figcaption><div class="wa-lib-a">${LIB.pick ? `<button type="button" class="qt-btn sm" data-a="lib-use" data-v="${esc(r.path)}" data-w="${+r.w || 0}" data-h="${+r.h || 0}" data-n="${esc(r.name || '')}">${ic('check', 16)}<span>Dùng ảnh này</span></button>` : `<button type="button" class="qt-btn sm ghost" data-a="lib-del" data-id="${esc(r.id)}" data-v="${esc(r.path)}" aria-label="Xóa ảnh ${esc(r.name || '')}">${ic('x', 16)}<span>Xóa</span></button>`}</div></figure>`; }).join('')}</div>`; };
  const libView = () => { if (!LIB.rows && !LIB.busy) libLoad(); return `<section class="qt-card"><div class="qt-ch"><h2>Ảnh đã tải lên</h2><button type="button" class="qt-btn sm" data-a="img-up" data-p="" data-k="def">${ic('image', 16)}<span>Tải ảnh lên</span></button></div><p class="qt-help" style="margin:-4px 0 12px">Mọi ảnh đã tải lên ở các ô ảnh (logo, biểu tượng tab, ảnh chia sẻ link, ảnh khối, landing, ảnh học viên). Chọn lại ở ô ảnh bằng nút Ảnh đã tải. Ảnh đang dùng thì không xóa được.</p>${libGrid()}</section>`; };
  function libOpen(path, kind, from) { LIB.pick = path; LIB.kind = kind || 'def'; LIB.from = from || null; document.body.style.overflow = 'hidden'; let m = document.getElementById('wa-lib'); if (!m) { m = document.createElement('div'); m.id = 'wa-lib'; m.className = 'wa-lib'; root.appendChild(m); } /* nằm trong #admin để nút trong hộp đi qua cùng bộ bắt bấm */
    m.innerHTML = `<div class="wa-lib-d qt-card" role="dialog" aria-modal="true" aria-labelledby="wa-lib-t"><div class="qt-ch"><h2 id="wa-lib-t">Chọn ảnh đã tải</h2><div class="wa-lib-h"><button type="button" class="qt-btn sm" data-a="img-up" data-p="${esc(path)}" data-k="${esc(LIB.kind)}">${ic('image', 16)}<span>Tải ảnh mới</span></button><button type="button" class="qt-btn sm ghost" data-a="lib-close" aria-label="Đóng">${ic('x', 16)}</button></div></div><div class="wa-lib-b">${libGrid()}</div></div>`;
    m.hidden = false; m.querySelector('[data-a=lib-close]').focus(); libLoad(); }
  const libClose = () => { const m = document.getElementById('wa-lib'); if (!m) return; m.remove(); document.body.style.overflow = ''; const f = LIB.from; LIB.pick = null; LIB.from = null; if (f && f.isConnected) f.focus(); };
  const setImg = (path, v) => { set(W, path, v); libClose(); draw(true); markBar(); preview(true); const a = document.activeElement; if (a && a.matches && a.matches('[data-a^=img-],[data-a^=lib-]')) a.blur(); }; /* bỏ focus khỏi nút ảnh: nút Xem trên web của ô đang chọn biến mất sau đó làm các ô dưới nhảy lên lúc bấm tiếp */
  /* Thu nhỏ, cắt, nén trong trình duyệt rồi gửi lên máy chủ */
  function shrink(file, o) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return Promise.reject(new Error('Chỉ nhận ảnh JPG, PNG hoặc WebP (không nhận SVG, GIF, HEIC). Ảnh từ iPhone: chụp màn hình ảnh đó hoặc xuất sang JPG rồi tải lại.'));
    if (file.size > 25 * 1048576) return Promise.reject(new Error('Ảnh lớn hơn 25 MB, chọn ảnh nhỏ hơn.'));
    return createImageBitmap(file).then((bmp) => {
      let sx = 0, sy = 0, sw = bmp.width, sh = bmp.height, w, h, small = false;
      if (o.w && o.h) { const tr = o.w / o.h; if (sw / sh > tr) { const nw = sh * tr; sx = (sw - nw) / 2; sw = nw; } else { const nh = sw / tr; sy = (sh - nh) / 2; sh = nh; } w = o.w; h = o.h; small = sw < o.w * 0.75; }
      else { const k = Math.min(1, o.max / Math.max(sw, sh)); w = Math.round(sw * k); h = Math.round(sh * k); }
      if (w < 16 || h < 16) throw new Error('Ảnh quá nhỏ.');
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d'); cx.imageSmoothingQuality = 'high';
      if (o.jpg) { cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); }
      cx.drawImage(bmp, sx, sy, sw, sh, 0, 0, w, h); if (bmp.close) bmp.close();
      const want = o.png || (o.keep && file.type === 'image/png') ? 'image/png' : o.jpg ? 'image/jpeg' : 'image/webp', alt = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png'; /* trình duyệt không xuất được WebP: giữ JPG hoặc PNG (giữ nền trong) */
      const enc = (t, q) => new Promise((ok) => cv.toBlob(ok, t, q));
      const go = (t, q) => enc(t, q).then((b) => { if (!b) throw new Error('Trình duyệt không nén được ảnh này.'); if (b.type !== t && t === want && !o.png) return go(alt, q); if (b.size > 1.9 * 1048576 && q > 0.5 && b.type !== 'image/png') return go(b.type, q - 0.1); if (b.size > 1.9 * 1048576) throw new Error('Ảnh sau khi nén vẫn lớn hơn 2 MB, chọn ảnh nhỏ hơn.'); return b; });
      return go(want, 0.86).then((b) => ({ b, w, h, small }));
    }, () => { throw new Error('Không đọc được ảnh này. Thử lưu lại ảnh dưới dạng JPG hoặc PNG.'); });
  }
  /* Nén + gửi một ảnh (từ máy, hoặc ảnh thư viện cần cắt lại cho đúng cỡ ô). Đang gửi thì không nhận thêm (tránh gửi hai lần). */
  function upSend(path, kind, file, name) {
    if (LIB.up) { toast('Đang tải một ảnh khác lên, chờ chút.'); return; }
    LIB.up = true; document.body.classList.add('wa-uping'); toast('Đang nén và tải ảnh lên…');
    let small = false;
    shrink(file, UPK[kind] || UPK.def).then((x) => { small = x.small; return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok({ data: r.result, w: x.w, h: x.h }); r.onerror = () => no(new Error('Không đọc được ảnh.')); r.readAsDataURL(x.b); }); })
      .then((x) => api('/images', { method: 'POST', body: { data: x.data, w: x.w, h: x.h, name } }))
      .then((x) => { if (LIB.rows) LIB.rows = [x.image].concat(LIB.rows.filter((r) => r.id !== x.image.id)); const warn = small ? ' Ảnh gốc nhỏ hơn cỡ cần nên có thể hơi mờ.' : '';
        if (path) { setImg(path, x.image.path); toast('Đã tải ảnh lên (' + kb(x.image.size) + '). Bấm Lưu thay đổi để giữ.' + warn); } else { draw(true); toast('Đã tải ảnh lên thư viện (' + kb(x.image.size) + ').' + warn); } })
      .catch((e) => toast(e.message)).then(() => { LIB.up = false; document.body.classList.remove('wa-uping'); const a = document.activeElement; if (a && a.matches && a.matches('[data-a^=img-]')) a.blur(); });
  }
  function imgUpload(path, kind) {
    if (LIB.up) { toast('Đang tải một ảnh khác lên, chờ chút.'); return; }
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/jpeg,image/png,image/webp';
    inp.onchange = () => { const f = inp.files && inp.files[0]; if (f) upSend(path, kind, f, f.name); };
    inp.click();
  }
  /* Chọn ảnh thư viện cho ô có cỡ cố định (biểu tượng tab, ảnh chia sẻ, ảnh học viên) mà ảnh lệch cỡ: cắt lại thành ảnh mới đúng cỡ */
  function libUse(path, kind, v, w, h, name) {
    const o = UPK[kind] || UPK.def;
    if (!o.w || (w === o.w && h === o.h)) return setImg(path, v);
    fetch('../' + v).then((r) => { if (!r.ok) throw new Error('Không tải được ảnh từ thư viện.'); return r.blob(); })
      .then((b) => { libClose(); upSend(path, kind, new File([b], name || 'anh', { type: b.type }), name); }).catch((e) => toast(e.message));
  }


  function overview() {
    const ch = changed(), secs = Object.entries(W.sections || {}), off = secs.filter(([, s]) => s.on === false);
    const site = (W.settings.domain ? 'https://' + W.settings.domain + '/' : W.settings.githubPagesUrl);
    return `<div class="qt-ph"><div><h1>Quản trị website giới thiệu</h1><p class="qt-mute">Website bán app: trang chủ, trang các kỳ thi. Sửa chữ, bật tắt khối, đổi ảnh, bé mặc định ngay ở đây; khung Xem trước là trang thật, bấm vào chữ nào là mở đúng ô sửa chữ đó.</p></div><a class="qt-btn" href="${esc(site)}" target="_blank" rel="noopener">${ic('ext', 16)} Xem web đang chạy</a></div>
      <div class="qt-stats"><a class="qt-stat" href="#/xuat-ban"><small>Chưa xuất bản</small><b>${ch.length}</b></a><div class="qt-stat"><small>Khối đang hiện</small><b>${secs.length - off.length}/${secs.length}</b></div><a class="qt-stat" href="#/be-giao-dien"><small>Bé mặc định</small><b>${esc((D.buddies.find((b) => b.id === W.settings.buddy) || {}).name || '')}</b></a><a class="qt-stat" href="#/tu-app"><small>Dữ liệu app cập nhật</small><b>${esc(String(D.syncedAt || '').slice(0, 10).split('-').reverse().join('/'))}</b></a></div>
      ${can('users') && secWeak() ? `<section class="qt-card"><div class="qt-ch"><h2>Đổi địa chỉ trang quản trị</h2><span class="qt-tag amb">Nên đổi ngay</span></div><p class="qt-help">Trang quản trị đang ở địa chỉ mặc định, ai cũng đoán được. <a href="#/tai-khoan">Đặt địa chỉ riêng</a> (mất chưa tới 1 phút).</p></section>` : ''}
      <section class="qt-card"><h2>Cách làm</h2><ol class="qt-ol"><li>Chọn mục trong menu (hoặc bấm vào chữ trong khung xem trước), sửa chữ, khung xem trước đổi theo ngay.</li><li>Bấm <b>Lưu thay đổi</b> ở thanh dưới: bản nháp lưu lên máy chủ, ai đăng nhập ở máy nào cũng thấy.</li><li>Bấm <b>Xuất bản</b> ở thanh dưới (hoặc vào <a href="#/xuat-ban">Xuất bản</a>), rồi bấm Xuất bản. Khoảng 4 đến 6 phút sau web đổi theo.</li></ol></section>
      <section class="qt-card"><h2>Lấy từ app, không sửa ở đây</h2><p class="qt-help">Giá các gói, Early bird, hotline, email, cơ sở, tên và số bài các khóa, bé đồng hành, module, đề làm thử, ảnh và clip app đều lấy từ app mỗi ngày, để web và app không bao giờ lệch nhau. <a href="#/tu-app">Xem và mở admin app</a>.</p></section>
      ${off.length ? `<section class="qt-card"><h2>Khối đang ẩn</h2><ul class="qt-ul">${off.map(([k]) => `<li><span>${esc((byId[k] || PAGES.find((p) => (p.cards || []).some((c) => c.on === `sections.${k}.on`)) || {}).name || k)}</span><a href="#/${esc(pageOf(`sections.${k}.on`) || k)}">Mở</a></li>`).join('')}</ul></section>` : ''}`;
  }
  /* Xuất bản: bản nháp trên máy chủ → bản mới; máy chủ gọi GitHub dựng và đăng web NGAY (4 đến 6 phút, server/app.js triggerBuild).
     Không gọi được thì lịch xuat-ban.yml (mỗi 10 phút, GitHub hay trễ) đưa lên sau; nút "Đưa lên web ngay" gọi lại. docs/bao-tri.md mục 9 */
  const PUB = { busy: false, t: 0, re: false, net: 0, done: 0 };
  /* Mở trang Xuất bản: hỏi lại máy chủ (bản nháp người khác vừa lưu, trạng thái lên web); còn bản chờ thì hỏi lại mỗi 20 giây */
  function pubRefresh() {
    const was = (SRV.versions || [])[0];
    return api('/content').then((x) => {
      PUB.net = 0;
      if (!dirty() && !CONFLICT && (!x.draft || x.draft.rev !== draftRev || (x.published || {}).id !== (SRV.published || {}).id)) applyContent(x); else { SRV.versions = x.versions; SRV.published = x.published; }
      const now = (SRV.versions || [])[0];
      /* Vừa lên web trong lúc đang mở trang: báo và giữ thẻ xanh tới khi rời trang (bố cục không nhảy) */
      if (was && now && was.id === now.id && !was.deployedAt && now.deployedAt) { PUB.done = now.id; toast('Bản ' + now.id + ' đã lên web lúc ' + hhmm(now.deployedAt) + '.'); }
      if (cur === 'xuat-ban') draw(true);
    }).catch(() => { PUB.net = (PUB.net || 0) + 1; if (cur === 'xuat-ban') draw(true); });
  }
  function pubPoll() {
    clearTimeout(PUB.t);
    if (cur !== 'xuat-ban' || !(SRV.versions || []).some((v) => !v.deployedAt)) return;
    PUB.t = setTimeout(() => pubRefresh().then(pubPoll), 20000);
  }
  const hhmm = (t) => { try { return new Date(t).toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
  /* Nhãn trong danh sách bản: thẻ trạng thái phía trên đã nói rõ, nên nhãn của bản đang lên web để màu trung tính */
  const verState = (v) => v.deployedAt ? `<span class="qt-tag grn">Đã lên web ${esc(ldTime(v.deployedAt))}</span>` : '<span class="qt-tag">Đang chờ lên web</span>';
  /* Thẻ trạng thái của bản mới nhất: đang cập nhật / lâu hơn thường lệ / bị lỗi / chưa bật đăng ngay / vừa lên web */
  function pubStatus(v) {
    if (!v) return '';
    const card = (h, tag, body, btn) => `<section class="qt-card"><div class="qt-ch"><h2>${h}</h2>${tag}</div><p class="qt-help">${body}</p>${PUB.net >= 2 ? `<p class="qt-help">Mất kết nối, chưa kiểm tra được trạng thái mới.</p>` : ''}${btn ? `<div class="qt-row" style="margin-top:12px"><button class="qt-btn ghost" data-a="pub-build" ${PUB.re ? 'disabled' : ''}>${ic('upload', 16)} ${PUB.re ? 'Đang gửi…' : btn}</button></div>` : ''}</section>`;
    if (v.deployedAt) return PUB.done === v.id ? card(`Bản ${v.id} đã lên web`, `<span class="qt-tag grn">Lúc ${esc(hhmm(v.deployedAt))}</span>`, 'Khách mở web thấy nội dung mới. Bấm Xem web ở trên cùng để kiểm tra.') : '';
    const st = (v.build || {}).state, from = (v.build && v.build.since) || v.buildAt || v.at;
    const mins = Math.max(0, Math.round((Date.now() - Date.parse(from)) / 60000));
    const err = (h) => card(h, '<span class="qt-tag amb">Cập nhật web bị lỗi</span>', 'Web vẫn giữ bản trước, khách xem bình thường. Bấm Thử lại. Lỗi lặp lại thì báo người làm kỹ thuật.', 'Thử lại');
    if (st === 'failed') return err(`Bản ${v.id} chưa lên web`);
    if (v.buildAt || st) {
      if (mins > 15 || ((st === 'done' || st === 'cancelled') && mins > 3)) return err(`Bản ${v.id} chưa lên web sau ${mins} phút`);
      return card(`Đang đưa bản ${v.id} lên web`, `<span class="qt-tag amb">Đã ${mins} phút</span>`, mins > 8 ? 'Lâu hơn thường lệ, hệ thống cập nhật web có thể đang bận. Chưa cần làm gì, trang này tự cập nhật.' : 'Web tự cập nhật và kiểm tra, thường xong sau 4 đến 6 phút. Trang này tự cập nhật, bạn có thể làm việc khác.');
    }
    if (v.buildErr === 'no_token') return card(`Bản ${v.id} chờ lên web`, '<span class="qt-tag amb">Chờ lượt tự động</span>', 'Chức năng đưa lên web ngay chưa được bật, nên web sẽ tự cập nhật trong vòng vài giờ. Muốn bật, báo người làm kỹ thuật.');
    return card(`Bản ${v.id} chờ lên web`, '<span class="qt-tag amb">Chờ lượt tự động</span>', 'Chưa gửi được yêu cầu cập nhật web, nên web sẽ tự cập nhật trong vòng vài giờ. Bấm để thử đưa lên ngay.', 'Đưa lên web ngay');
  }
  function publish() {
    const ch = changed(), groups = {}, P = SRV.published, V = SRV.versions || [];
    ch.forEach((p) => { const id = pageOf(p) || 'khac'; (groups[id] = groups[id] || []).push(p); });
    return `<div class="qt-ph"><div><h1>Xuất bản</h1><p class="qt-mute">Bấm Xuất bản là bản nháp thành bản chính thức. Web tự dựng lại và cập nhật sau khoảng 4 đến 6 phút, không cần làm gì thêm.</p></div></div>
      ${pubStatus(V[0])}
      ${dirty() ? `<section class="qt-card wa-warn"><h2>Còn thay đổi chưa lưu</h2><p class="qt-help">Bấm Lưu thay đổi ở thanh dưới trước khi xuất bản.</p></section>` : ''}
      <section class="qt-card"><div class="qt-ch"><h2>Thay đổi chờ xuất bản</h2>${ch.length ? `<span class="qt-mute">${ch.length} chỗ</span>` : ''}</div>${ch.length ? `<ul class="qt-ul">${Object.entries(groups).map(([id, L]) => `<li><span><b>${esc((byId[id] || {}).name || 'Khác')}</b> <span class="qt-mute">· ${L.length} chỗ</span></span>${byId[id] ? `<a href="#/${id}">Xem</a>` : ''}</li>`).join('')}</ul>` : '<p class="qt-help">Bản nháp giống hệt bản đã xuất bản, chưa có gì để xuất bản. Sửa ở các mục bên trái rồi bấm Lưu thay đổi.</p>'}
        ${ch.length ? `<div class="qt-f" style="margin-top:12px"><label for="pub-note">Ghi chú cho bản này (không bắt buộc)</label><input class="qt-in" id="pub-note" maxlength="200" placeholder="Vd. Sửa giá Early bird, thêm câu hỏi đáp"></div>` : ''}
        <div class="qt-row" style="margin-top:12px"><button class="qt-btn pri" data-a="pub-go" ${ch.length && !dirty() && !PUB.busy ? '' : 'disabled'}>${ic('upload', 16)} ${PUB.busy ? 'Đang xuất bản…' : 'Xuất bản'}</button>${ch.length ? `<button class="qt-btn ghost" data-a="drop" style="margin-left:auto">${ic('undo', 16)} Bỏ nháp</button>` : ''}</div></section>
      <section class="qt-card"><div class="qt-ch"><h2>Các bản đã xuất bản</h2></div>${V.length ? `<ul class="qt-ul">${V.map((v, i) => `<li><span><b>Bản ${v.id}</b> <span class="qt-mute">· ${esc(ldTime(v.at))}${v.by ? ' · ' + esc(v.by) : ''}${v.note ? ' · ' + esc(v.note) : ''}</span>${i ? '' : ' ' + verState(v)}</span>${i ? `<button class="qt-btn ghost sm" data-a="pub-restore" data-id="${v.id}">Lấy lại bản này</button>` : ''}</li>`).join('')}</ul>${V.length > 1 ? '<p class="qt-help">Lấy lại bản cũ: nội dung bản đó thành bản nháp, xem lại rồi bấm Xuất bản để đưa lên web.</p>' : ''}` : '<p class="qt-help">Chưa có bản nào xuất bản từ Quản trị web. Web đang chạy nội dung gốc.</p>'}</section>
      <section class="qt-card"><h2>Sao lưu</h2><p class="qt-help">Tải bản nháp về máy để giữ riêng, hoặc mở lại một file đã tải làm bản nháp.</p><div class="qt-row"><button class="qt-btn ghost" data-a="download">${ic('download', 16)} Tải bản sao lưu</button><label class="qt-btn ghost">${ic('upload', 16)} Mở file đã lưu<input type="file" accept=".json,application/json" data-a="import" hidden></label></div></section>`;
  }
  function pubClick(a, b, e) {
    e.preventDefault();
    if (a === 'pub-go') {
      const note = String((document.getElementById('pub-note') || {}).value || '').trim();
      PUB.busy = true; draw(true);
      api('/content/publish', { method: 'POST', body: { note, rev: draftRev } }).then((x) => { SRV.published = x.version; SRV.versions = [x.version].concat(SRV.versions || []); BASE = clone(saved); toast('Đã xuất bản bản ' + x.version.id + (x.version.buildAt ? '. Đang đưa lên web, thường xong sau 4 đến 6 phút.' : x.version.buildErr === 'no_token' ? '. Web sẽ tự cập nhật trong vòng vài giờ.' : ', nhưng chưa đưa lên web ngay được. Bấm Đưa lên web ngay ở thẻ phía trên, hoặc web tự cập nhật trong vài giờ.')); pubPoll(); })
        .catch((x) => { toast(x.message); if (x.code === 'stale') return loadContent(); }).then(() => { PUB.busy = false; draw(true); });
      return;
    }
    if (a === 'pub-build') {
      PUB.re = true; draw(true);
      api('/content/build', { method: 'POST', body: {} }).then((x) => { toast(x.already ? 'Bản này đã lên web.' : x.ok ? 'Đã gửi yêu cầu, web thường cập nhật sau 4 đến 6 phút.' : 'Vẫn chưa gửi được yêu cầu cập nhật web. Web sẽ tự cập nhật trong vài giờ.'); return pubRefresh(); })
        .catch((x) => toast(x.message)).then(() => { PUB.re = false; draw(true); pubPoll(); });
      return;
    }
    if (a === 'pub-restore') {
      if (dirty() && !confirm('Còn thay đổi chưa lưu sẽ mất. Vẫn lấy lại bản ' + b.dataset.id + '?')) return;
      api('/content/restore', { method: 'POST', body: { id: +b.dataset.id, rev: draftRev } }).then((x) => { SRV = x; saved = clone(x.draft.data); W = clone(saved); draftRev = x.draft.rev; draw(true); toast('Bản ' + b.dataset.id + ' đã thành bản nháp. Xem lại rồi bấm Xuất bản.'); }).catch((x) => toast(x.message));
    }
  }
  function fromApp() {
    const E = D.early || {}, CT = D.contact || {};
    const lk = (slug, t) => `<a class="qt-btn sm" href="${esc(APP_ADMIN(slug))}" target="_blank" rel="noopener">${ic('ext', 14)} ${t || 'Sửa trong admin app'}</a>`;
    return `<div class="qt-ph"><div><h1>Giá, Early bird, liên hệ</h1><p class="qt-mute">Các mục này lấy từ app mỗi ngày (bản đồng bộ ${esc(String(D.syncedAt || '').replace('T', ' ').slice(0, 16))}), nên chỉ sửa một chỗ là app và web cùng đổi. Early bird web còn đọc thẳng bản app đang chạy nên bật trong admin app là web hiện ngay.</p></div></div>
      <section class="qt-card"><div class="qt-ch"><h2>Gói & giá</h2>${lk('goi-app')}</div><ul class="qt-ul">${(D.plans || []).concat(D.bundles || []).map((p) => `<li><span>${esc(p.name)} <span class="qt-mute">· ${esc(p.sub)}</span></span><b>${Number(p.price).toLocaleString('de-DE')}đ</b></li>`).join('')}</ul></section>
      <section class="qt-card"><div class="qt-ch"><h2>Early bird</h2><span class="qt-tag ${E.on && E.start ? 'amb' : ''}">${E.on && E.start ? 'Đã hẹn ' + esc(E.start) : 'Đang tắt'}</span>${lk('early-bird')}</div><p class="qt-help">${E.on && E.start ? `Bắt đầu ${esc(E.start)} (giờ Việt Nam), kéo dài ${E.hours} giờ, giá ${Number(E.price || 0).toLocaleString('de-DE')}đ. Trong khung giờ này web hiện dải đếm ngược dưới menu và gạch giá ở Học phí; hết giờ tự ẩn.` : 'Bật trong admin app (chọn giờ bắt đầu, số giờ, giá). Web tự hiện dải đếm ngược và giá ưu đãi đúng khung giờ đó.'}</p><p class="qt-help">Web đang: <b>${esc(({ app: 'Theo app', web: 'Web tự đặt', off: 'Tắt trên web' })[(W.earlyWeb || {}).mode || 'app'])}</b>. Đổi ở <a href="#/early-bird">Cài đặt › Early bird</a>.</p></section>
      <section class="qt-card"><div class="qt-ch"><h2>Thông tin trung tâm</h2>${lk('thong-tin-trung-tam')}</div><ul class="qt-ul"><li><span>Hotline</span><b>${esc(CT.hotline)}</b></li><li><span>Zalo</span><b>${esc((W.settings || {}).zaloPhone || CT.hotline)}</b></li><li><span>Fanpage</span><b>${esc(((W.settings || {}).fanpages || [CT.facebook]).filter(Boolean).map((u) => String(u).replace(/^https?:\/\/(www\.)?/, '')).join(', '))}</b></li><li><span>Email</span><b>${esc(CT.email)}</b></li><li><span>Cơ sở</span><b>${(CT.branches || []).length}</b></li></ul></section>
      <section class="qt-card"><div class="qt-ch"><h2>Cỡ hiển thị trên máy tính</h2>${lk('co-hien-thi')}</div><p class="qt-help">Web dùng cùng cỡ với app: <b>${esc(String(D.uiZoom || 100))}%</b> trên màn từ 1024px (100 = cỡ gốc), điện thoại giữ cỡ gốc. Đổi trong admin app là web theo ngay.</p></section>
      <section class="qt-card"><div class="qt-ch"><h2>Khóa học</h2>${lk('khoa-hoc')}</div><ul class="qt-ul">${D.courses.map((c) => `<li><span>${esc(c.name)}</span><span class="qt-mute">${c.sessions} bài · ${c.mins || 45} phút</span></li>`).join('')}</ul></section>
      <section class="qt-card"><div class="qt-ch"><h2>Bạn đồng hành, module</h2>${lk('ban-dong-hanh', 'Bạn đồng hành')}${lk('module', 'Module')}</div><p class="qt-help">Tên, tính cách, câu thoại, màu của ba bé và mô tả các module. Bé hiện đầu tiên trên web chọn ở <a href="#/be-giao-dien">Bé và giao diện</a>.</p></section>`;
  }

  /* ---------- Yêu cầu tư vấn (database của web, qua /api/leads) ----------
     Form trên web gửi về máy chủ; trang này đọc, đổi trạng thái, sửa, xóa ngay trong database (tài khoản vai trò Quản trị hoặc Tư vấn).
     Danh sách trạng thái sửa ở Cài đặt › Liên kết và form. */
  const LD_STATUS = ['Mới', 'Đã gọi', 'Hẹn gọi lại', 'Đã chốt', 'Không nghe máy', 'Không mua'];
  const LD = { rows: null, err: '', busy: false, f: '', edit: null, q: '', p: 0, pk: '' }; /* p: trang đang xem của bảng, pk: bộ lọc lúc chọn trang (đổi lọc, tìm thì về trang 1) */
  const LD_PER = 20; /* số đăng ký mỗi trang, cùng cách chia trang với admin app (docs/10 mục 20 của repo app) */
  const ldTxt = (r) => (r.name + ' ' + r.phone + ' ' + ldVal(r, 'plan') + ' ' + ldVal(r, 'note') + ' ' + (r.handled || '')).toLowerCase();
  const PAGE_NAME = { '/': 'Trang chủ', ...Object.fromEntries(EXS.map((e) => ['/' + e.toLowerCase() + '/', 'Trang ' + e])) };
  /* Tên trang gửi đăng ký; landing lấy tên đặt ở Landing quảng cáo (landing đã xóa thì giữ đường dẫn) */
  const pgName = (pg) => { if (PAGE_NAME[pg]) return PAGE_NAME[pg]; const m = /^\/landing\/([a-z0-9-]+)\/$/.exec(pg || ''); const x = m && lanList().find((y) => y.slug === m[1]); return x ? 'Landing ' + x.slug + ' · ' + lanName(x.X) : pg; };
  const ldStatuses = () => { const L = ((W && W.leadForm) || {}).statuses; return Array.isArray(L) && L.length ? L : LD_STATUS; };
  const ldVal = (r, k) => (k === 'name' || k === 'phone' || k === 'status' || k === 'handled' ? r[k] : (r.data || {})[k]) || '';
  const ldTime = (t) => { try { return new Date(t).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }); } catch (e) { return String(t || ''); } };
  function ldLoad() {
    LD.busy = true; LD.err = ''; if (cur === 'dang-ky-nhan') draw(true); /* trang Landing quảng cáo cũng đếm đăng ký: vẽ lại khi tải xong */
    api('/leads').then((x) => { LD.rows = x.leads; }).catch((e) => { if (LD.rows) toast(e.message); else LD.err = e.message; }).then(() => { LD.busy = false; if (cur === 'dang-ky-nhan' || cur === 'landing') draw(true); });
  }
  function ldPatch(r, body, okMsg) {
    LD.busy = true; draw(true);
    return api('/leads/' + r.id, { method: 'PATCH', body }).then((x) => { Object.assign(r, x.lead); LD.edit = null; toast(okMsg); })
      .catch((e) => { if (LD.edit) ferr('ld', e.message); else toast(e.message); }).then(() => { LD.busy = false; draw(true); });
  }
  /* Xuất Excel: file CSV có BOM để Excel đọc đúng tiếng Việt; ô bắt đầu bằng = + - @ thêm dấu ' để không chạy công thức */
  function ldCsv() {
    const cols = [['created_at', 'Thời gian'], ['name', 'Họ tên'], ['phone', 'Số điện thoại'], ['status', 'Xử lý'], ['handled', 'Ghi chú xử lý'], ['kind', 'Loại'], ['plan', 'Gói chọn'], ['months', 'Thời hạn'], ['price', 'Giá'], ['discount', 'Lý do giảm'], ['promo', 'Mã giới thiệu'], ['exam', 'Kỳ thi'], ['course', 'Khóa'], ['goal', 'Bậc cần đạt'], ['when', 'Dự kiến thi'], ['note', 'Ghi chú'], ['student', 'Học viên The Tutors'], ['page', 'Trang'], ['button', 'Nút bấm'], ['source', 'Nguồn'], ['utm_source', 'utm_source'], ['utm_medium', 'utm_medium'], ['utm_campaign', 'utm_campaign'], ['utm_content', 'utm_content'], ['gclid', 'gclid'], ['fbclid', 'fbclid']];
    const cell = (v) => { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; else if (/^0\d{8,}$/.test(v)) return '"=""' + v + '"""'; /* số điện thoại: Excel giữ số 0 ở đầu */ return '"' + v.replace(/"/g, '""') + '"'; };
    const lines = [cols.map((c) => cell(c[1])).join(',')].concat((LD.rows || []).filter(ldShown).map((r) => cols.map(([k]) => cell(k === 'created_at' ? ldTime(r.created_at) : ldVal(r, k))).join(',')));
    const u = URL.createObjectURL(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const l = document.createElement('a'); l.href = u; l.download = 'dang-ky-tu-van-' + new Date().toISOString().slice(0, 10) + '.csv'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000);
  }
  const ldShown = (r) => (!LD.f || (r.status || 'Mới') === LD.f) && (!LD.q || ldTxt(r).includes(LD.q));
  function leadsView() {
    const R = LD.rows || [], cnt = {}; R.forEach((r) => { const s = r.status || 'Mới'; cnt[s] = (cnt[s] || 0) + 1; });
    const head = `<div class="qt-ph"><div><h1>Yêu cầu tư vấn</h1><p class="qt-mute">Người để lại số trên web, mới nhất ở trên. Cả nhóm tư vấn cùng thấy một danh sách.</p></div><button class="qt-btn ghost" data-a="ld-csv" ${R.filter(ldShown).length ? '' : 'disabled'}>${ic('download', 16)} Xuất Excel</button></div>`;
    if (LD.rows == null && !LD.busy && !LD.err) setTimeout(ldLoad, 0);
    if (LD.rows == null) return head + (LD.err ? `<section class="qt-card"><h2>Chưa tải được danh sách</h2><p class="qt-help">${esc(LD.err)}</p><div style="margin-top:12px"><button class="qt-btn pri" data-a="ld-load">${ic('undo', 16)} Thử lại</button></div></section>` : '<section class="qt-card"><p class="qt-help">Đang tải danh sách…</p></section>');
    const ST = ldStatuses().concat(Object.keys(cnt).filter((s) => !ldStatuses().includes(s)));
    const stats = `<div class="qt-stats wa-ldst" style="margin-bottom:12px">${[['', 'Tất cả', R.length]].concat(ST.map((s) => [s, s, cnt[s] || 0])).map(([v, t, n]) => `<a href="#" class="qt-stat" data-a="ld-f" data-v="${esc(v)}" aria-pressed="${LD.f === v}"><small>${esc(t)}</small><b>${n}</b></a>`).join('')}</div>`;
    const L = R.filter(ldShown);
    const E = LD.edit && R.find((r) => r.id === LD.edit);
    const fld = (k, l, t) => `<div class="qt-f${t === 'area' ? ' wide' : ''}"><label>${esc(l)}</label>${t === 'area' ? `<textarea class="qt-in" data-ld-e="${k}" rows="3">${esc(ldVal(E, k))}</textarea>` : `<input class="qt-in" data-ld-e="${k}" value="${esc(ldVal(E, k))}">`}</div>`;
    const editCard = E ? `<section class="qt-card"><div class="qt-ch"><h2>Sửa đăng ký: ${esc(E.name)}</h2><span class="qt-tag">${esc(ldTime(E.created_at))}</span></div><div class="qt-grid">${fld('name', 'Họ tên')}${fld('phone', 'Số điện thoại')}${fld('plan', 'Gói chọn')}${fld('promo', 'Mã giới thiệu')}${fld('exam', 'Kỳ thi')}${fld('course', 'Khóa')}${fld('goal', 'Bậc cần đạt')}${fld('when', 'Dự kiến thi')}${fld('note', 'Ghi chú của học viên', 'area')}${fld('handled', 'Ghi chú xử lý (của trung tâm)', 'area')}</div><p class="qt-help wa-ferr" id="fe-ld" role="alert" hidden></p><div style="display:flex;gap:8px;margin-top:12px"><button class="qt-btn pri" data-a="ld-save">${ic('check', 16)} Lưu</button><button class="qt-btn ghost" data-a="ld-cancel">Hủy</button></div></section>` : '';
    if (LD.pk !== LD.f + '|' + LD.q) { LD.p = 0; LD.pk = LD.f + '|' + LD.q; }
    const pages = Math.max(1, Math.ceil(L.length / LD_PER)); LD.p = Math.min(Math.max(0, LD.p), pages - 1);
    const a0 = LD.p * LD_PER, LP = L.slice(a0, a0 + LD_PER);
    const pgr = pages > 1 ? `<nav class="qt-pgr" aria-label="Chia trang"><span class="qt-pgr-r">${a0 + 1}–${a0 + LP.length} trong ${L.length}</span><span class="qt-pgr-b"><button type="button" class="qt-btn ghost sm" data-a="ld-pg" data-d="-1" aria-label="Trang trước"${LD.p ? '' : ' disabled'}>${ic('chl', 15)} Trước</button><span class="qt-pgr-p">Trang ${LD.p + 1}/${pages}</span><button type="button" class="qt-btn ghost sm" data-a="ld-pg" data-d="1" aria-label="Trang sau"${LD.p < pages - 1 ? '' : ' disabled'}>Sau ${ic('chr', 15)}</button></span></nav>` : '';
    const rows = LP.map((r) => { const st = r.status || 'Mới', pg = ldVal(r, 'page'), src = [/^\/landing\//.test(pg) ? pgName(pg) : '', ldVal(r, 'utm_source') || ldVal(r, 'source'), ldVal(r, 'utm_campaign')].filter(Boolean).join(' · ') || pgName(pg); /* đăng ký từ landing quảng cáo: luôn ghi tên landing trước nguồn để so hiệu quả từng mẫu */
      return `<tr data-ld-row="${r.id}"><td class="qt-nowrap" data-l="Gửi lúc">${esc(ldTime(r.created_at))}</td><td data-l="Học viên"><b>${esc(r.name)}</b><br><a href="tel:${esc(r.phone)}">${esc(r.phone)}</a>${ldVal(r, 'student') ? '<br><small class="qt-mute">Học viên The Tutors</small>' : ''}</td><td data-l="Gói chọn">${esc(ldVal(r, 'plan') || 'Chưa chọn gói')}${ldVal(r, 'promo') ? `<br><small class="qt-mute">Mã ${esc(ldVal(r, 'promo'))}</small>` : ''}</td><td data-l="Kỳ thi">${esc([ldVal(r, 'exam'), ldVal(r, 'goal')].filter(Boolean).join(' · '))}${ldVal(r, 'when') ? `<br><small class="qt-mute">${esc(ldVal(r, 'when'))}</small>` : ''}</td><td${ldVal(r, 'note') || r.handled ? ' data-l="Ghi chú"' : ' class="wa-m-hide"'} style="max-width:280px"><small>${esc(ldVal(r, 'note').slice(0, 220))}</small>${r.handled ? `<br><small class="qt-mute">Xử lý: ${esc(r.handled)}${r.updated_by ? ' (' + esc(r.updated_by) + ')' : ''}</small>` : ''}</td><td data-l="Nguồn"><small class="qt-mute">${esc(src)}</small></td><td data-l="Xử lý"><select class="qt-in" data-ld-st="${r.id}" aria-label="Xử lý">${ST.map((s) => `<option${s === st ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select></td><td class="act"><button class="qt-ib" data-a="ld-edit" data-row="${r.id}" title="Sửa" aria-label="Sửa">${ic('edit', 16)}</button><button class="qt-ib" data-a="ld-del" data-row="${r.id}" title="Xóa" aria-label="Xóa">${ic('trash', 16)}</button></td></tr>`; }).join('');
    const empty = LD.q ? 'Không tìm thấy đăng ký nào khớp “' + esc(LD.q) + '”' + (LD.f ? ' ở mục ' + esc(LD.f) : '') + '.' : LD.f ? 'Không có đăng ký nào ở mục ' + esc(LD.f) + '.' : 'Chưa có ai đăng ký trên web. Khi có người gửi form, đăng ký hiện ở đây.';
    const tbl = `<section class="qt-card flush"><div class="qt-tbar"><label class="qt-tsearch">${ic('search', 16)}<input id="ld-q" type="search" placeholder="Tìm tên, số điện thoại, gói…" autocomplete="off" value="${esc(LD.q)}"></label><button class="qt-btn ghost" data-a="ld-load" ${LD.busy ? 'disabled' : ''}>${ic('undo', 16)} ${LD.busy ? 'Đang tải…' : 'Tải lại'}</button></div><div class="qt-scroll"><table class="qt-tbl wa-cards"><thead><tr><th>Thời gian</th><th>Học viên</th><th>Gói chọn</th><th>Kỳ thi</th><th>Ghi chú</th><th>Nguồn</th><th>Xử lý</th><th class="act"></th></tr></thead><tbody>${rows || `<tr><td colspan="8" class="qt-empty">${empty}</td></tr>`}</tbody></table></div>${pgr}</section>`;
    return head + editCard + stats + tbl;
  }
  function ldClick(a, b, e) {
    e.preventDefault();
    if (a === 'ld-load') return ldLoad();
    if (a === 'ld-csv') return ldCsv();
    if (a === 'ld-f') { LD.f = b.dataset.v; draw(true); return; }
    if (a === 'ld-pg') { LD.p += +b.dataset.d || 0; draw(true); const t = document.getElementById('ld-q'), sec = t && t.closest('section'), bar = document.querySelector('.qt-top'), off = (bar ? bar.getBoundingClientRect().bottom : 0) + 12; if (sec && sec.getBoundingClientRect().top < off) scrollTo(0, scrollY + sec.getBoundingClientRect().top - off); return; } /* sang trang: đầu bảng về ngay dưới thanh trên */
    const r = (LD.rows || []).find((x) => x.id === +(b.dataset.row || LD.edit));
    if (a === 'ld-edit') { LD.edit = r ? r.id : null; draw(true); scrollTo(0, 0); return; }
    if (a === 'ld-cancel') { LD.edit = null; draw(true); return; }
    if (!r) return;
    if (a === 'ld-del') {
      if (!confirm('Xóa hẳn đăng ký của ' + r.name + ' (' + r.phone + ')? Không hoàn tác được.')) return;
      LD.busy = true; draw(true);
      api('/leads/' + r.id, { method: 'DELETE' }).then(() => { LD.rows = LD.rows.filter((x) => x !== r); LD.edit = null; toast('Đã xóa đăng ký.'); }).catch((x) => toast(x.message)).then(() => { LD.busy = false; draw(true); });
      return;
    }
    if (a === 'ld-save') { const fields = {}; let handled; root.querySelectorAll('[data-ld-e]').forEach((el) => { if (el.dataset.ldE === 'handled') handled = el.value; else fields[el.dataset.ldE] = el.value; }); ldPatch(r, { fields, handled }, 'Đã lưu.'); }
  }

  /* ---------- Tài khoản nhân sự (chỉ Quản trị) và tài khoản của tôi ---------- */
  const ROLE_NAME = { admin: 'Quản trị', editor: 'Soạn nội dung', sales: 'Tư vấn' };
  const ROLE_DESC = { admin: 'Mọi việc, kể cả tài khoản', editor: 'Sửa và xuất bản nội dung web', sales: 'Xem và xử lý đăng ký tư vấn' };
  const UA = { rows: null, err: '', busy: false, add: false, reset: null };
  function usLoad() { UA.busy = true; api('/users').then((x) => { UA.rows = x.users; UA.err = ''; }).catch((e) => { if (UA.rows) toast(e.message); else UA.err = e.message; }).then(() => { UA.busy = false; if (cur === 'tai-khoan') draw(true); }); }
  const pwBox = (id, ph, ac) => `<span class="pw-box"><input class="qt-in" type="password" id="${id}" placeholder="${esc(ph || '')}" autocomplete="${ac || 'new-password'}" spellcheck="false"><button type="button" class="pw-eye" data-a="pweye" aria-label="Hiện mật khẩu">${ic('eye', 18)}</button></span>`;
  const roleSel = (id, v) => `<select class="qt-in" id="${id}" aria-label="Vai trò">${Object.keys(ROLE_NAME).map((k) => `<option value="${k}"${k === v ? ' selected' : ''}>${ROLE_NAME[k]} · ${ROLE_DESC[k]}</option>`).join('')}</select>`;
  function usersView() {
    if (UA.rows == null && !UA.busy && !UA.err) setTimeout(usLoad, 0);
    const R = UA.rows || [];
    const head = `<div class="qt-ph"><div><h1>Tài khoản</h1><p class="qt-mute">Ai được vào Quản trị web và làm được gì. Quản trị: mọi việc. Soạn nội dung: sửa, xuất bản web. Tư vấn: xem và xử lý đăng ký tư vấn.</p></div>${UA.add || UA.rows == null ? '' : `<button class="qt-btn pri" data-a="us-add">${ic('plus', 16)} Thêm tài khoản</button>`}</div>`;
    if (UA.rows == null) return head + (UA.err ? `<section class="qt-card"><h2>Chưa tải được danh sách tài khoản</h2><p class="qt-help">${esc(UA.err)}</p><div style="margin-top:12px"><button class="qt-btn pri" data-a="us-reload">${ic('undo', 16)} Thử lại</button></div></section>` : '<section class="qt-card"><p class="qt-help">Đang tải danh sách…</p></section>');
    const addCard = UA.add ? `<section class="qt-card"><div class="qt-ch"><h2>Thêm tài khoản</h2></div><p class="qt-help" style="margin:-4px 0 12px">Đặt mật khẩu tạm rồi gửi riêng cho người đó (Zalo, gặp trực tiếp). Lần đầu đăng nhập họ phải tự đổi mật khẩu mới; mật khẩu tạm hết hạn sau 3 ngày.</p>
      <div class="qt-grid"><div class="qt-f"><label for="us-u">Tên đăng nhập</label><input class="qt-in mono" id="us-u" autocomplete="off" spellcheck="false" placeholder="Vd. lan.tuvan"><span class="qt-hint">Chữ không dấu, số, dấu chấm, gạch</span></div><div class="qt-f"><label for="us-n">Họ tên</label><input class="qt-in" id="us-n" autocomplete="off"></div><div class="qt-f"><label for="us-e">Email (không bắt buộc)</label><input class="qt-in" id="us-e" type="email" autocomplete="off"><span class="qt-hint">Dùng được thay tên đăng nhập khi đăng nhập</span></div><div class="qt-f"><label for="us-r">Vai trò</label>${roleSel('us-r', 'editor')}</div><div class="qt-f"><label for="us-p">Mật khẩu tạm</label>${pwBox('us-p', 'Ít nhất 8 ký tự')}</div></div>
      <p class="qt-help wa-ferr" id="fe-us" role="alert" hidden></p><div style="display:flex;gap:8px;margin-top:12px"><button class="qt-btn pri" data-a="us-save">${ic('check', 16)} Tạo tài khoản</button><button class="qt-btn ghost" data-a="us-cancel">Hủy</button></div></section>` : '';
    const RS = UA.reset && R.find((u) => u.id === UA.reset);
    const resetCard = RS ? `<section class="qt-card"><div class="qt-ch"><h2>Đặt mật khẩu tạm cho ${esc(RS.name || RS.username)}</h2></div><p class="qt-help" style="margin:-4px 0 12px">Dùng khi người đó quên mật khẩu. Họ bị đăng xuất khỏi mọi máy, đăng nhập lại bằng mật khẩu tạm rồi tự đổi (mật khẩu tạm hết hạn sau 3 ngày).</p><div class="qt-row" style="display:flex;gap:8px;flex-wrap:wrap">${pwBox('us-rp', 'Mật khẩu tạm, ít nhất 8 ký tự')}<button class="qt-btn pri" data-a="us-resetgo">Đặt mật khẩu tạm</button><button class="qt-btn ghost" data-a="us-cancel">Hủy</button></div><p class="qt-help wa-ferr" id="fe-rs" role="alert" hidden></p></section>` : '';
    const rows = R.map((u) => `<tr${u.disabled ? ' class="qt-off"' : ''}><td data-l="Người dùng"><b>${esc(u.name || u.username)}</b><br><small class="qt-mute mono">${esc(u.username)}</small>${u.email ? `<br><small class="qt-mute">${esc(u.email)}</small>` : ''}</td>
      <td data-l="Vai trò">${u.id === ME.id ? `<span class="qt-tag">${ROLE_NAME[u.role]}</span>` : `<select class="qt-in" data-us-role="${u.id}" aria-label="Vai trò">${Object.keys(ROLE_NAME).map((k) => `<option value="${k}"${k === u.role ? ' selected' : ''}>${ROLE_NAME[k]}</option>`).join('')}</select>`}</td>
      <td data-l="Trạng thái"><small>${u.disabled ? '<span class="qt-tag">Đang khóa</span>' : u.must_change ? (u.temp_until && new Date(u.temp_until) < new Date() ? '<span class="qt-tag">Mật khẩu tạm quá hạn, đặt lại</span>' : '<span class="qt-tag amb">Chưa đổi mật khẩu tạm</span>') : '<span class="qt-tag grn">Đang dùng</span>'}</small></td>
      <td class="qt-nowrap" data-l="Đăng nhập gần nhất"><small class="qt-mute">${u.last_login_at ? esc(ldTime(u.last_login_at)) : 'Chưa đăng nhập'}</small></td>
      <td class="act">${u.id === ME.id ? '<small class="qt-mute">Bạn</small>' : `<button class="qt-btn ghost sm" data-a="us-reset" data-id="${u.id}">Đặt mật khẩu tạm</button><button class="qt-btn ghost sm" data-a="us-lock" data-id="${u.id}">${u.disabled ? 'Mở khóa' : 'Khóa'}</button>`}</td></tr>`).join('');
    /* Địa chỉ còn mặc định: thẻ đổi địa chỉ lên đầu (việc cần làm ngay); đã đặt riêng thì xuống dưới danh sách tài khoản */
    return `${head}${addCard}${resetCard}${secWeak() ? adminPathCard() : ''}
      <section class="qt-card flush"><div class="qt-scroll"><table class="qt-tbl wa-cards"><thead><tr><th>Người dùng</th><th>Vai trò</th><th>Trạng thái</th><th>Đăng nhập gần nhất</th><th class="act"></th></tr></thead><tbody>${rows}</tbody></table></div></section>${secWeak() ? '' : adminPathCard()}`;
  }
  /* Địa chỉ trang quản trị (chỉ Quản trị): đường dẫn bí mật, đổi được; mặc định /quan-tri/ ai cũng đoán được nên nhắc đổi */
  const SEC = { v: null, err: '', busy: false };
  function secLoad() { SEC.busy = true; api('/settings/security').then((x) => { SEC.v = x; SEC.err = ''; }).catch((e) => { SEC.err = e.message; }).then(() => { SEC.busy = false; if ((cur === 'tai-khoan' && !UA.add && !UA.reset) || cur === 'tong-quan') draw(true); }); }
  const secWeak = () => SEC.v && SEC.v.source === 'default';
  const secRand = () => { const a = 'abcdefghijkmnpqrstuvwxyz23456789', r = new Uint8Array(14); crypto.getRandomValues(r); return 'qt-' + Array.from(r, (x) => a[x % a.length]).join(''); };
  function adminPathCard() {
    if (!SEC.v) return `<section class="qt-card"><h2>Địa chỉ trang quản trị</h2>${SEC.err ? `<p class="qt-help">Chưa tải được: ${esc(SEC.err)}</p><div style="margin-top:12px"><button class="qt-btn" data-a="us-secload">${ic('undo', 16)} Thử lại</button></div>` : '<p class="qt-help">Đang tải…</p>'}</section>`;
    const url = location.origin + '/' + SEC.v.adminPath + '/';
    return `<section class="qt-card"><div class="qt-ch"><h2>Địa chỉ trang quản trị</h2>${secWeak() ? '<span class="qt-tag amb">Nên đổi ngay</span>' : '<span class="qt-tag grn">Đã đặt riêng</span>'}</div>
      <p class="qt-help" style="margin:-4px 0 12px">${secWeak() ? 'Trang quản trị đang ở địa chỉ mặc định, ai cũng đoán được. Đặt một địa chỉ riêng khó đoán: người ngoài gõ sai chỉ thấy trang “Không tìm thấy”.' : 'Chỉ người có địa chỉ này mới mở được trang đăng nhập. Gửi riêng cho nhân sự, không đăng công khai.'} Đổi xong, địa chỉ cũ ngừng mở được sau khoảng 1 phút. Gửi địa chỉ mới cho nhân sự: dấu trang cũ của họ sẽ ra trang “Không tìm thấy”, còn bánh răng trên web tự trỏ về địa chỉ mới khi họ còn đăng nhập.</p>
      <div class="qt-f"><label>Địa chỉ hiện tại</label><span class="mono">${esc(url)}</span></div>
      <div class="qt-f" style="margin-top:10px"><label for="sec-p">Địa chỉ mới</label><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="qt-mute mono">${esc(location.origin)}/</span><input class="qt-in mono" id="sec-p" style="max-width:280px" autocomplete="off" spellcheck="false" placeholder="vd. qt-7hx2m9kq4p"><button class="qt-btn ghost sm" data-a="us-secrand">Tạo ngẫu nhiên</button></div><span class="qt-mute" style="font-size:13px">8 đến 63 ký tự: chữ thường không dấu, số, dấu gạch. Chép địa chỉ mới cất ở nơi an toàn trước khi bấm Đổi.</span></div>
      <p class="qt-help wa-ferr" id="fe-sec" role="alert" hidden></p><div style="margin-top:12px"><button class="qt-btn pri" data-a="us-secsave">Đổi địa chỉ</button></div></section>`;
  }
  function meView() {
    return `<div class="qt-ph"><div><h1>Tài khoản của tôi</h1><p class="qt-mute">${ME.name && ME.name !== ROLE_NAME[ME.role] ? esc(ME.name) + ' · ' : ''}Vai trò ${esc(ROLE_NAME[ME.role] || ME.role)} · đăng nhập bằng <span class="mono">${esc(ME.username)}</span>${ME.email ? ' hoặc ' + esc(ME.email) : ''}</p></div><button class="qt-btn ghost" data-a="logout">${ic('logout', 16)} Đăng xuất</button></div>
      <section class="qt-card"><div class="qt-ch"><h2>Đổi mật khẩu</h2></div><div class="qt-grid"><div class="qt-f"><label for="pw-old">Mật khẩu hiện tại</label>${pwBox('pw-old', '', 'current-password')}</div><div class="qt-f"><label for="pw-new">Mật khẩu mới</label>${pwBox('pw-new', 'Ít nhất 8 ký tự')}<span class="qt-hint">Không trùng tên đăng nhập, không dùng mật khẩu dễ đoán. Đổi xong, các máy khác đang đăng nhập sẽ bị đăng xuất.</span></div><div class="qt-f"><label for="pw-new2">Nhập lại mật khẩu mới</label>${pwBox('pw-new2', '')}</div></div><p class="qt-help wa-ferr" id="fe-pw" role="alert" hidden></p><div style="margin-top:12px"><button class="qt-btn pri" data-a="pw-change">Đổi mật khẩu</button></div></section>`;
  }
  function usClick(a, b, e) {
    e.preventDefault();
    const val = (id) => String((document.getElementById(id) || {}).value || '').trim();
    if (a === 'us-add') { UA.add = true; UA.reset = null; draw(true); setTimeout(() => { const x = document.getElementById('us-u'); if (x) x.focus(); }, 0); return; }
    if (a === 'us-cancel') { UA.add = false; UA.reset = null; draw(true); return; }
    if (a === 'us-save') {
      api('/users', { method: 'POST', body: { username: val('us-u'), name: val('us-n'), email: val('us-e'), role: val('us-r'), password: (document.getElementById('us-p') || {}).value || '' } })
        .then((x) => { UA.rows = (UA.rows || []).concat([x.user]); UA.add = false; draw(true); toast('Đã tạo tài khoản ' + x.user.username + '. Gửi riêng mật khẩu tạm cho người đó.'); }).catch((x) => ferr('us', x.message));
      return;
    }
    const u = (UA.rows || []).find((x) => x.id === b.dataset.id);
    if (a === 'us-reset') { UA.reset = b.dataset.id; UA.add = false; draw(true); scrollTo(0, 0); return; }
    if (a === 'us-resetgo') { const RS = (UA.rows || []).find((x) => x.id === UA.reset); if (!RS) return; api('/users/' + RS.id, { method: 'PATCH', body: { password: (document.getElementById('us-rp') || {}).value || '' } }).then((x) => { Object.assign(RS, x.user); UA.reset = null; draw(true); toast('Đã đặt mật khẩu tạm cho ' + RS.username + '.'); }).catch((x) => ferr('rs', x.message)); return; }
    if (a === 'us-reload') { UA.err = ''; draw(true); return; }
    if (a === 'us-secload') { SEC.err = ''; draw(true); secLoad(); return; }
    if (a === 'us-secrand') { const x = document.getElementById('sec-p'); if (x) { x.value = secRand(); x.focus(); } return; }
    if (a === 'us-secsave') {
      const v = val('sec-p').toLowerCase();
      if (!v) return ferr('sec', 'Nhập địa chỉ mới hoặc bấm Tạo ngẫu nhiên.');
      if (dirty()) return ferr('sec', 'Còn thay đổi nội dung chưa lưu. Bấm Lưu thay đổi ở thanh dưới trước, rồi mới đổi địa chỉ.');
      if (!confirm('Đổi địa chỉ trang quản trị thành ' + location.origin + '/' + v + '/ ?\nĐã chép địa chỉ mới cất kỹ chưa? Sau khoảng 1 phút địa chỉ cũ ngừng mở được. Nhớ gửi riêng địa chỉ mới cho nhân sự.')) return;
      api('/settings/security', { method: 'PUT', body: { adminPath: v } }).then((x) => { SEC.v = x; try { localStorage.setItem(AK, '/' + x.adminPath + '/'); } catch (er) { /* riêng tư */ } location.replace('/' + x.adminPath + '/' + location.hash); }).catch((x) => ferr('sec', x.message));
      return;
    }
    if (a === 'us-lock' && u) {
      if (!u.disabled && !confirm('Khóa tài khoản ' + u.username + '? Người đó bị đăng xuất và không vào được nữa cho tới khi mở khóa.')) return;
      api('/users/' + u.id, { method: 'PATCH', body: { disabled: !u.disabled } }).then((x) => { Object.assign(u, x.user); draw(true); toast(u.disabled ? 'Đã khóa ' + u.username + '.' : 'Đã mở khóa ' + u.username + '.'); }).catch((x) => toast(x.message));
    }
  }

  /* ---------- Khung trang ---------- */
  /* Menu gọn (cùng kiểu admin app): mỗi nhóm thu gọn được, mặc định chỉ mở nhóm đang dùng và nhóm vừa bấm mở. Nhóm đang đóng vẫn báo
     chấm vàng nếu có thay đổi chưa xuất bản. Nhóm đầu (Tổng quan) không có tiêu đề. */
  const GIC = { 'Việc cần xử lý': 'inbox', 'Tài trợ thành viên': 'award', Trang: 'home', 'Khối giới thiệu app': 'book', 'Khối giá & đăng ký': 'tag', 'Ưu đãi & ra mắt': 'sparkle', 'Khối uy tín & hỏi đáp': 'quote', 'Landing quảng cáo': 'flag', 'Cài đặt': 'gear' };
  /* Màu biểu tượng từng nhóm, cùng bộ màu với menu trang quản trị app (docs/10 mục 67 repo app); admin.css đọc biến --mi */
  const GMAU = { 'Hôm nay': '#0284C7', 'Việc cần xử lý': '#0D9488', 'Tài trợ thành viên': '#7C3AED', Trang: '#EA580C', 'Khối giới thiệu app': '#DC2626', 'Khối giá & đăng ký': '#B08600', 'Ưu đãi & ra mắt': '#DB2777', 'Khối uy tín & hỏi đáp': '#1D4ED8', 'Landing quảng cáo': '#15803D', 'Cài đặt': '#475569' }, mau = (g) => (GMAU[g] ? ` style="--mi:${GMAU[g]}"` : '');
  let navOpen = sessionStorage.getItem('itts-web-nav') || '', navShut = '';
  const navOpenG = (g, L) => (L.some((p) => p.id === cur) && navShut !== g) || navOpen === g;
  const navGroups = () => { const G = []; PAGES.forEach((p) => { if (p.hidden || !allowed(p)) return; let g = G.find((x) => x[0] === p.g); if (!g) G.push(g = [p.g, []]); g[1].push(p); }); return G; };
  const nav = () => { const ch = changed(); return navGroups().map(([g, L], gi) => { let dot = 0; const items = L.map((p) => { const off = (p.cards || []).some((c) => c.on && get(W, c.on) === false); const has = p.id === 'xuat-ban' ? ch.length : 0; dot += has; return `<a class="qt-ni${p.id === cur ? ' on' : ''}"${mau(p.g)} href="#/${p.id}">${ic(p.icon, 18)}<span>${esc(p.name)}</span>${off ? '<span class="qt-tag">Ẩn</span>' : ''}${has ? `<span class="qt-dot" title="${has} chỗ chưa xuất bản"></span>` : ''}</a>`; }).join('');
    if (!gi) return `<div class="qt-g qt-g0">${items}</div>`;
    const open = navOpenG(g, L);
    return `<div class="qt-g${open ? ' open' : ''}"><button type="button" class="qt-gh" data-a="navg" data-g="${esc(g)}" aria-expanded="${open}"${mau(g)}>${ic(GIC[g] || 'grid', 18)}<span>${esc(g)}</span>${!open && dot ? '<span class="qt-dot" title="Có thay đổi chưa xuất bản"></span>' : ''}${ic('next', 15)}</button><div class="qt-gi">${items}</div></div>`; }).join(''); };
  /* Lời giới thiệu trang (cùng kiểu admin app): chỉ hiện câu đầu, phần dài gập vào “Xem cách dùng”. */
  const descHtml = (t) => {
    t = String(t || ''); if (!t) return '';
    const m = t.length > 170 && t.slice(20).match(/\.\s/), cut = m ? 20 + m.index + 1 : 0;
    if (!cut || t.length - cut < 40) return `<p class="qt-mute">${esc(t)}</p>`;
    return `<p class="qt-mute">${esc(t.slice(0, cut))}</p><details class="qt-desc"><summary>Xem cách dùng ${ic('next', 15)}</summary><p class="qt-mute">${esc(t.slice(cut).trim())}</p></details>`;
  };
  const prevPage = () => (byId[cur] && byId[cur].prev) || PV.page;
  const PV = { page: 'index.html', dev: 'd', open: false };
  const NOPV = ['dang-ky-nhan', 'tai-khoan', 'toi', 'tai-tro', 'tai-tro-nguoi', 'tai-tro-dot', 'tai-tro-ma', 'tai-tro-cai-dat', 'tai-tro-chu']; /* trang không cần khung xem trước web */
  function shell() {
    syncLan(); if (/^lp-/.test(cur) && !byId[cur]) { cur = 'landing'; history.replaceState(null, '', '#/landing'); }
    const P = allowed(byId[cur]) ? byId[cur] : byId[can('content') ? 'tong-quan' : 'dang-ky-nhan'];
    const main = conflictCard() + (q ? searchView() : P.view ? P.view() : `<div class="qt-ph"><div><h1>${esc(P.name)}</h1>${descHtml(P.d)}</div></div>${P.cards.map(cardHtml).join('')}<p class="qt-help">${esc(VARS_HELP)}</p>`);
    return `<aside class="qt-side" id="qt-side"><a class="qt-brand" href="#/tong-quan"><img src="../assets/img/logo.png" alt="The Tutors, về Tổng quan"></a><nav aria-label="Mục quản trị">${nav()}</nav></aside>
      <div class="qt-scrim" data-a="menu"></div>
      <div class="qt-main"><header class="qt-top"><button class="qt-ib qt-menu" data-a="menu" aria-label="Mở menu">${ic('menu', 20)}</button>
        ${can('content') ? `<label class="qt-search">${ic('search', 18)}<input id="qt-q" type="search" placeholder="Tìm chữ trên web…" value="${esc(q)}" autocomplete="off" aria-label="Tìm chữ trên web"></label>` : '<span class="wa-grow"></span>'}
        ${NOPV.includes(P.id) ? '' : `<button class="qt-btn ghost wa-pvbtn" data-a="pvopen">${ic('eye', 16)} Xem trước</button>`}
        <a class="qt-btn ghost" href="../" target="_blank" rel="noopener" title="Mở trang chủ web ở thẻ mới">${ic('home', 16)} Xem web</a>
        <a class="qt-btn ghost wa-me" href="#/toi" title="Tài khoản của tôi: đổi mật khẩu, đăng xuất">${ic('user', 16)} <span>${esc(ME ? ME.username : '')}</span></a></header>
        <div class="wa-split${NOPV.includes(P.id) ? ' nopv' : ''}${barState() ? ' wa-has-bar' : ''}"><main class="qt-content" id="qt-content">${main}</main>
          <aside class="wa-pv${PV.open ? ' open' : ''}" aria-label="Xem trước"><div class="wa-pvbar"><select class="qt-in" data-a="pvpage" aria-label="Trang xem trước">${[['index.html', 'Trang chủ'], ...EXS.map((e) => [e.toLowerCase() + '/index.html', 'Trang ' + e]), ...(((window.ITTS_WEB.C || {}).policies || {}).list || []).map((x) => [x.slug + '/index.html', x.name]), ['404.html', 'Trang không tìm thấy']].concat(lanList().filter((x) => x.ok).map((x) => [`landing/${x.slug}/index.html`, 'Landing · ' + lanName(x.X)])).map(([v, t]) => `<option value="${v}" ${v === PV.page ? 'selected' : ''}>${t}</option>`).join('')}</select><div class="wa-seg" role="radiogroup" aria-label="Kiểu màn hình"><button type="button" role="radio" aria-checked="${PV.dev === 'd'}" data-a="pvdev" data-v="d" title="Máy tính">${ic('laptop', 16)}</button><button type="button" role="radio" aria-checked="${PV.dev === 'm'}" data-a="pvdev" data-v="m" title="Điện thoại">${ic('mobile', 16)}</button></div><button class="qt-ib wa-pvx" data-a="pvclose" aria-label="Đóng xem trước">${ic('x', 18)}</button></div><div class="wa-frame wa-${PV.dev}"><iframe title="Xem trước trang" id="wa-if"></iframe></div><p class="wa-pvh">Bấm vào chữ trong trang để sửa chữ đó.</p></aside></div>
        ${barState() === 'dirty' ? `<div class="qt-save" data-st="dirty" role="region" aria-label="Thay đổi chưa lưu"><span><b>${countDirty()}</b> chỗ có thay đổi chưa lưu</span><div><button class="qt-btn ghost" data-a="revert">${ic('undo', 16)} Hoàn tác</button><button class="qt-btn pri" data-a="save">Lưu thay đổi</button></div></div>`
          : barState() === 'pub' ? `<div class="qt-save" data-st="pub" role="region" aria-label="Thay đổi chưa xuất bản"><span><b>${changed().length}</b> chỗ đã lưu nháp, chưa xuất bản</span><div><button class="qt-btn ghost sm" data-a="bar-pub">${ic('upload', 16)} Xuất bản</button></div></div>` : ''}
      </div>`;
  }
  /* Thanh dưới: còn thay đổi chưa lưu thì Lưu thay đổi; đã lưu mà chưa xuất bản thì nút Xuất bản dẫn sang trang Xuất bản
     (không hiện ở trang Xuất bản, các trang không có khung xem trước, lúc đang xuất bản dở, và với tài khoản không sửa được nội dung) */
  const barState = () => dirty() ? 'dirty' : can('content') && cur !== 'xuat-ban' && !NOPV.includes(cur) && !PUB.busy && changed().length ? 'pub' : '';
  const countDirty = () => { const out = []; const walk = (a, b, p) => { if (same(a, b)) return; if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a)) Object.keys(Object.assign({}, a, b)).forEach((k) => walk(a[k], b[k], p + '.' + k)); else out.push(p); }; walk(W, saved, ''); return out.length; };

  /* Tìm chữ trong toàn bộ nội dung */
  function searchView() {
    const k = q.toLowerCase(), R = [];
    const walk = (o, p) => { if (typeof o === 'string') { if (o.toLowerCase().includes(k)) R.push([p, o]); } else if (o && typeof o === 'object') Object.keys(o).forEach((x) => walk(o[x], p ? p + '.' + x : x)); };
    walk(W, '');
    const L = R.map(([p, t]) => [p, t, pageOf(p)]).filter((x) => x[2]);
    return `<div class="qt-ph"><div><h1>Tìm “${esc(q)}”</h1><p class="qt-mute">${L.length} kết quả</p></div></div><section class="qt-card flush"><ul class="qt-res">${L.slice(0, 80).map(([p, t, id]) => { const i = t.toLowerCase().indexOf(k), s = Math.max(0, i - 50); return `<li><a href="#/${id}" data-go="${esc(p)}"><b>${esc(byId[id].name)}</b><small>${s ? '…' : ''}${esc(t.slice(s, i))}<mark>${esc(t.substr(i, q.length))}</mark>${esc(t.slice(i + q.length, i + q.length + 80))}…</small></a></li>`; }).join('') || '<li><a><small>Không thấy chữ này trên web.</small></a></li>'}</ul></section>`;
  }

  /* ---------- Vẽ và xem trước ---------- */
  const root = document.getElementById('admin');
  /* Lỗi JS bất ngờ lúc đang mở trang thì không để màn trắng hay màn chờ kẹt: báo lỗi kèm nút Thử lại */
  window.addEventListener('error', (e) => { if (/Đang mở trang quản\strị|Máy chủ đang khởi\sđộng/.test(root.textContent)) retryView('Trang gặp lỗi khi mở (' + (e.message || 'không rõ') + '). Bấm Thử lại; vẫn lỗi thì chụp màn này gửi kỹ thuật.'); });
  window.addEventListener('unhandledrejection', (e) => { if (!root.innerHTML.trim() || /Đang mở trang quản\strị|Máy chủ đang khởi\sđộng/.test(root.textContent)) retryView('Trang gặp lỗi khi mở (' + ((e.reason && e.reason.message) || 'không rõ') + '). Bấm Thử lại.'); });
  let pvTimer = null, lastHtml = '';
  function draw(keepFocus) {
    const a = document.activeElement, fp = a && a.dataset && a.dataset.p, pos = a && a.selectionStart;
    const y = (document.getElementById('qt-content') || {}).scrollTop || 0, wy = scrollY;
    root.innerHTML = shell();
    document.body.classList.remove('qt-open');
    if (keepFocus) { scrollTo(0, wy); if (fp) { const el = [...root.querySelectorAll('[data-p]')].find((x) => x.dataset.p === fp && !x.matches('[type=radio]')); if (el) { el.focus(); try { if (pos != null) el.setSelectionRange(pos, pos); } catch (e) { /* ô chọn */ } } } }
    lastHtml = ''; preview(true);
    void y;
  }
  /* Vẽ các ô Xem trước ảnh chia sẻ đang mở (thu 1200 × 630 vừa bề ngang ô) */
  let ogLast = {};
  function ogPrev(list) {
    const A = { D, fonts: render.ogFonts((f) => new URL('../assets/fonts/' + f, location.href).href), logo: new URL('../assets/img/logo.png', location.href).href, logoWhite: new URL('../assets/img/logo-white.png', location.href).href, shot: (n) => new URL('../assets/img/app/dien-thoai/' + (IMGS.includes(n) ? n : 'trang-chu') + '.webp', location.href).href };
    root.querySelectorAll('iframe[data-ogprev]').forEach((f) => {
      const sp = list.find((x) => x.file === f.dataset.ogprev), w = f.parentNode.clientWidth || 600;
      f.style.transform = 'scale(' + (w / 1200) + ')';
      const html = sp ? render.ogHtml(Object.assign({ shot2: 'buoi-hoc' }, sp), A) : '<p style="font:28px sans-serif;padding:40px;color:#666">Landing cần có Đường dẫn và Mẫu bố cục (và đang bật) thì mới có ảnh chia sẻ.</p>';
      if (ogLast[f.dataset.ogprev] === html && f.srcdoc) return; ogLast[f.dataset.ogprev] = html; f.srcdoc = html;
    });
  }
  function preview(now) {
    clearTimeout(pvTimer);
    pvTimer = setTimeout(() => {
      const f = document.getElementById('wa-if'); if (!f) return;
      PV.page = prevPage(); const sel = root.querySelector('[data-a=pvpage]'); if (sel) sel.value = PV.page;
      let html;
      try { const R = render(W, D, { V: DATA.V, today: DATA.today, clips: DATA.clips, phim: DATA.phim || {}, small: DATA.small || [], hashes: DATA.hashes || {}, edit: true }); ogPrev(R.og || []); html = R.pages[PV.page]; if (!html) html = '<p style="font:14px sans-serif;padding:20px;color:#b00">Chưa dựng được trang này. Landing cần có Đường dẫn (không trống, không trùng landing khác) và Mẫu bố cục.</p>'; } catch (e) { html = `<p style="font:14px sans-serif;padding:20px;color:#b00">Lỗi dựng trang: ${esc(e.message)}</p>`; }
      const base = new URL('../' + PV.page, location.href).href;
      html = html.replace('<head>', `<head><base href="${base}"><style>[data-ck]{cursor:text;border-radius:4px;transition:box-shadow .15s}[data-ck]:hover{box-shadow:0 0 0 2px #FFE066}.rv{opacity:1!important;transform:none!important}</style>`);
      if (html === lastHtml) return; lastHtml = html;
      const sy = f.contentWindow && f.contentWindow.scrollY || 0;
      f.onload = () => {
        const d = f.contentDocument; if (!d) return;
        try { f.contentWindow.scrollTo(0, sy); } catch (e) { /* bỏ qua */ }
        const at = byId[cur] && byId[cur].at; if (at && !sy) { const t = d.getElementById(at); if (t) f.contentWindow.scrollTo(0, t.getBoundingClientRect().top - 90); }
        d.addEventListener('click', (e) => {
          const ck = e.target.closest('[data-ck]'), a = e.target.closest('a');
          if (ck) { e.preventDefault(); e.stopPropagation(); goField(ck.dataset.ck); return; }
          /* Chữ, ảnh chưa gắn data-ck: tìm theo chữ / link ảnh trong nội dung web, rồi trong dữ liệu lấy từ app */
          if (!a || (a.getAttribute('href') || '').startsWith('#')) { const hit = pickSrc(e.target); if (hit) { e.preventDefault(); e.stopPropagation(); if (hit.web) goField(hit.web); else toastApp(hit); return; } }
          if (a && !(a.getAttribute('href') || '').startsWith('#')) e.preventDefault();
        }, true);
      };
      f.srcdoc = html;
    }, now ? 0 : 350);
  }
  function goField(path) {
    const id = pageOf(path); if (!id) return toast('Chữ này lấy từ app, sửa trong admin app.');
    q = '';
    if (id !== cur) { cur = id; history.replaceState(null, '', '#/' + id); draw(); }
    PV.open = false; const pv = root.querySelector('.wa-pv'); if (pv) pv.classList.remove('open');
    let el = [...root.querySelectorAll('[data-p]')].find((x) => x.dataset.p === path);
    if (!el) { const it = path.match(/^(.*\.\d+)\./); const det = it && root.querySelector(`[data-item="${CSS.escape(it[1])}"]`); if (det) { det.open = true; el = [...det.querySelectorAll('[data-p]')].find((x) => x.dataset.p === path); } }
    if (!el) { const it = [...root.querySelectorAll('[data-item]')].find((d) => path.startsWith(d.dataset.item + '.')); if (it) { it.open = true; el = it.querySelector('[data-p]'); } }
    if (!el) return;
    const det = el.closest('details'); if (det) det.open = true;
    el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true });
    const box = el.closest('.qt-f') || el; box.classList.remove('qt-flash'); void box.offsetWidth; box.classList.add('qt-flash');
  }

  /* ---------- Nối hai chiều trang ↔ ô sửa (giống Sửa trực tiếp của app) ----------
     - Bấm chữ hay ảnh trong khung trang: có data-ck thì mở ô đó; không có thì tìm chữ/link ảnh trong nội dung web (W),
       không thấy thì tìm trong dữ liệu lấy từ app (D) và chỉ sang admin app.
     - Focus một ô: khung trang tô sáng và cuộn tới chỗ hiện ô đó.
     - Ô đang focus có nút "Xem trên web": mở trang thật, tô sáng chữ đó (?hl=). */
  const nrm = (t) => String(t == null ? '' : t).toLowerCase().replace(/[*_`]+/g, ' ').replace(/\s+/g, ' ').trim();
  const leavesOf = (o, pre, out) => { if (typeof o === 'string') { if (o.trim().length >= 2) out.push([pre, o]); } else if (o && typeof o === 'object') Object.keys(o).forEach((k) => leavesOf(o[k], pre ? pre + '.' + k : k, out)); return out; };
  const tplRe = (v) => { const parts = nrm(v).split(/\{[\w.]+\}/); if (parts.length < 2 || parts.join('').replace(/\s/g, '').length < 6) return null; try { return new RegExp('^' + parts.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.{0,60}?') + '$'); } catch (e) { return null; } };
  /* Khớp đúng cả chữ hoặc mẫu có {biến}, từ chữ đúng chỗ bấm ra khung ngoài; whole = false thì tìm chữ dài nằm trong khung */
  function findLeaf(L, texts, whole) {
    if (whole) { for (const raw of texts) { const c = nrm(raw); if (c.length < 2) continue; let f = L.find(([, v]) => nrm(v) === c); if (f) return f; f = L.find(([, v]) => v.includes('{') && (tplRe(v) || { test: () => false }).test(c)); if (f) return f; } return null; }
    const c = nrm(texts[0] || ''); return L.filter(([, v]) => nrm(v).length >= 12 && c.includes(nrm(v))).sort((x, y) => y[1].length - x[1].length)[0] || null;
  }
  function pickSrc(t) {
    if (!t || !t.closest) return null;
    const im = t.closest('img');
    if (im) { const src = decodeURIComponent((im.getAttribute('src') || '').split('?')[0]); const f = leavesOf(W, '', []).find(([p, v]) => pageOf(p) && v.length > 3 && src.includes(v.replace(/^\//, ''))); return f ? { web: f[0] } : null; }
    const texts = []; for (let e = t, i = 0; e && i < 4 && e.tagName !== 'BODY'; e = e.parentElement, i++) { const x = (e.textContent || '').trim(); if (x && x.length <= 600 && !texts.includes(x)) texts.push(x); }
    if (!texts.length) return null;
    const LW = leavesOf(W, '', []).filter(([p]) => pageOf(p)), LD = leavesOf(D, '', []);
    for (const tx of texts) { const w = findLeaf(LW, [tx], true); if (w) return { web: w[0] }; const d = findLeaf(LD, [tx], true); if (d) return { app: d[0], text: d[1] }; const wp = findLeaf(LW, [tx]); if (wp) return { web: wp[0] }; }
    return null;
  }
  /* Chữ lấy từ app: chỉ đúng mục trong admin app (khóa dữ liệu app tương ứng) */
  const APP_SEC = { plans: 'goi-app', bundles: 'goi-app', early: 'early-bird', contact: 'thong-tin-trung-tam', buddies: 'ban-dong-hanh', courses: 'khoa-hoc', modules: 'module', mentor: 'khung-gio-mentor', titles: 'danh-hieu-suu-tam', vstepFormat: 'thong-tin-ky-thi', aptisFormat: 'thong-tin-ky-thi', levels: 'thong-tin-ky-thi', practice: 'soan/luyen-tap', consult: 'tu-van-truoc' };
  function toastApp(hit) {
    const k = hit.app.split('.')[0], url = APP_ADMIN(APP_SEC[k] || '');
    toast('Chữ này lấy từ app: sửa trong admin app, web tự theo.');
    const el = document.getElementById('wa-toast'); if (el) { el.innerHTML = `${esc('Chữ này lấy từ app (' + k + '): sửa trong admin app, web tự theo. ')}<a href="${esc(url)}" target="_blank" rel="noopener">Mở admin app ↗</a>`; clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 7000); }
  }
  /* Ô đang sửa → tô sáng trên khung trang */
  function pvHl(path, val) {
    const f = document.getElementById('wa-if'), d = f && f.contentDocument; if (!d) return;
    d.querySelectorAll('.wa-hl').forEach((x) => x.classList.remove('wa-hl'));
    if (!d.getElementById('wa-hl-css')) { const st = d.createElement('style'); st.id = 'wa-hl-css'; st.textContent = '.wa-hl{outline:3px solid #2563EB!important;outline-offset:3px;border-radius:6px;background-color:rgba(37,99,235,.08)!important}'; d.head.appendChild(st); }
    let el = [...d.querySelectorAll('[data-ck]')].find((x) => x.dataset.ck === path);
    if (!el && val && val.length >= 3) { const n = nrm(String(val).split(/\{[\w.]+\}/).sort((a, b) => b.length - a.length)[0]).slice(0, 70); let bl = 1e9; if (n.length >= 3) d.querySelectorAll('body *').forEach((x) => { const tx = nrm(x.textContent); if (tx.length >= n.length && tx.includes(n) && tx.length < bl && x.getClientRects().length) { el = x; bl = tx.length; } }); }
    if (!el) return;
    const det = el.closest('details'); if (det) det.open = true;
    el.classList.add('wa-hl'); el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  let hlT = null;
  root.addEventListener('focusin', (e) => {
    const el = e.target; if (!el.dataset || !el.dataset.p || el.type === 'radio' || el.type === 'checkbox' || el.type === 'file' || el.tagName === 'BUTTON') return; /* nút (Tải ảnh lên, Ảnh đã tải...) cũng có data-p: không gắn Xem trên web, tránh các ô nhảy chỗ ngay lúc bấm */
    clearTimeout(hlT); hlT = setTimeout(() => pvHl(el.dataset.p, el.value), 80);
    const box = el.closest('.qt-f'); if (!box || box.querySelector('.qt-seeapp')) return;
    root.querySelectorAll('.qt-seeapp').forEach((x) => x.remove());
    const a = document.createElement('a'); a.className = 'qt-btn ghost sm qt-seeapp'; a.target = '_blank'; a.rel = 'noopener'; a.title = 'Mở trang web thật và tô sáng chữ đang sửa'; a.innerHTML = ic('ext', 15) + ' Xem trên web';
    const href = () => { const pg = prevPage().replace(/index\.html$/, ''), v = el.value || ''; return '../' + pg + (v && v.length < 400 && !/^data:/.test(v) ? '?hl=' + encodeURIComponent(v) : ''); };
    a.href = href(); a.addEventListener('mousedown', () => { a.href = href(); });
    box.appendChild(a);
  });

  /* ---------- Thông báo nhỏ ---------- */
  /* Lỗi của một form hiện ngay dưới form (không chỉ thoáng qua), giữ nguyên chữ đã nhập */
  function ferr(id, msg) { const el = document.getElementById('fe-' + id); if (!el) return toast(msg); el.textContent = msg; el.hidden = !msg; el.scrollIntoView({ block: 'nearest' }); }
  function toast(t) { if (!ME && root.querySelector('.mp-login')) return; /* màn đăng nhập đã tự báo, không báo trùng */ let el = document.getElementById('wa-toast'); if (!el) { el = document.createElement('div'); el.id = 'wa-toast'; el.className = 'wa-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2600); }

  /* ---------- Đăng nhập, đặt mật khẩu mới (màn đăng nhập dùng lại kiểu Cổng Mentor của admin app: .mp-login) ---------- */
  const LOADING = '<div class="mp-login"><section class="mp-login-card"><img src="../assets/img/logo.png" alt="The Tutors" class="mp-logo"><p class="qt-mute">Đang mở trang quản trị…</p></section></div>';
  function authView(err, mode, note) {
    AUTH.mode = mode || (ME && ME.mustChange ? 'change' : 'login'); AUTH.err = err || '';
    document.body.classList.remove('qt-open');
    const ch = AUTH.mode === 'change' && ME;
    root.innerHTML = `<div class="mp-login"><form class="mp-login-card" id="auth-f" novalidate><img src="../assets/img/logo.png" alt="The Tutors" class="mp-logo"><h1>${ch ? 'Đặt mật khẩu mới' : 'Quản trị website'}</h1>
      <p class="qt-mute" style="margin:0">${ch ? `Chào ${esc(ME.name || ME.username)}, bạn đang dùng mật khẩu tạm. Đặt mật khẩu của riêng bạn để tiếp tục.` : 'Đăng nhập để sửa nội dung web và xử lý đăng ký tư vấn.'}</p>
      ${ch ? `<div class="qt-f"><label for="au-p">Mật khẩu mới</label>${pwBox('au-p', 'Ít nhất 8 ký tự')}<span class="qt-hint">Không trùng tên đăng nhập, không dùng mật khẩu dễ đoán như 12345678.</span></div><div class="qt-f"><label for="au-p2">Nhập lại mật khẩu mới</label>${pwBox('au-p2', '')}</div>`
        : `<div class="qt-f"><label for="au-u">Tên đăng nhập hoặc email</label><input class="qt-in" id="au-u" autocomplete="username" spellcheck="false" autocapitalize="off"></div><div class="qt-f"><label for="au-p">Mật khẩu</label>${pwBox('au-p', '', 'current-password')}</div>`}
      ${note ? `<p class="qt-help wa-note" role="status" style="margin:0">${esc(note)}</p>` : ''}${AUTH.err ? `<p class="qt-help" role="alert" style="color:var(--red);margin:0">${esc(AUTH.err)}</p>` : ''}
      <button class="qt-btn pri mp-go" type="submit">${ch ? 'Lưu mật khẩu và vào trang quản trị' : 'Đăng nhập'}</button>
      <p class="qt-mute" style="font-size:13px;margin:0">${ch ? '<a href="#" data-a="logout">Đăng xuất</a>' : 'Chưa có tài khoản hoặc quên mật khẩu? Nhờ người quản trị tạo tài khoản hoặc đặt mật khẩu tạm. Dùng máy chung thì đăng xuất khi xong việc.'}</p></form></div>`;
    const f = document.getElementById(ch ? 'au-p' : 'au-u'); if (f) f.focus();
  }
  function retryView(msg) {
    root.innerHTML = `<div class="mp-login"><section class="mp-login-card"><img src="../assets/img/logo.png" alt="The Tutors" class="mp-logo"><h1>Chưa mở được trang quản trị</h1><p class="qt-help" role="alert" style="color:var(--red);margin:0">${esc(msg)}</p><button class="qt-btn pri mp-go" data-a="retry">Thử lại</button><button class="qt-btn ghost" data-a="reset-local" style="width:100%;height:auto;min-height:44px;white-space:normal">Xóa dữ liệu cũ của trang này trên máy rồi mở lại</button><p class="qt-mute" style="font-size:13px;margin:0"><a href="#" data-a="logout">Đăng xuất</a></p></section></div>`;
  }
  root.addEventListener('submit', (e) => {
    if (e.target.id !== 'auth-f') return;
    e.preventDefault();
    if (AUTH.busy) return;
    const v = (id) => (document.getElementById(id) || {}).value || '', btn = e.target.querySelector('button[type=submit]');
    const busy = (on) => { AUTH.busy = on; if (btn) { btn.disabled = on; if (on) btn.textContent = 'Đang kiểm tra…'; } };
    if (AUTH.mode === 'change' && ME) {
      if (v('au-p') !== v('au-p2')) return authView('Hai lần nhập mật khẩu mới chưa giống nhau.', 'change');
      busy(true);
      api('/auth/password', { method: 'POST', body: { password: v('au-p') } }).then((x) => { ME = x.user; busy(false); enter(); }).catch((x) => { busy(false); if (ME) authView(x.message, 'change'); });
      return;
    }
    const u = v('au-u').trim(), p = v('au-p');
    if (!u || !p) return authView('Nhập tên đăng nhập và mật khẩu.'), (document.getElementById('au-u').value = u);
    busy(true);
    api('/auth/login', { method: 'POST', body: { login: u, password: p } })
      .then((x) => { busy(false); ME = x.user; if (ME.mustChange) return authView('', 'change'); enter(); })
      .catch((x) => { busy(false); authView(x.message, 'login'); const el = document.getElementById('au-u'); if (el) { el.value = u; const pw = document.getElementById('au-p'); if (pw) pw.focus(); } });
  });
  /* Trang được vào theo vai trò: Tư vấn chỉ có Yêu cầu tư vấn; Soạn nội dung không có Yêu cầu tư vấn, Tài khoản */
  const allowed = (p) => !!p && (p.id === 'dang-ky-nhan' ? can('leads') : p.id === 'tai-khoan' ? can('users') : /^tai-tro(?!-chu)/.test(p.id) ? can('tai-tro') : p.id === 'toi' ? !!ME : can('content'));
  function enter() {
    loading();
    (can('content') ? loadContent() : Promise.resolve()).then(() => {
      markAdmin(true); /* máy đã vào Quản trị web: web hiện bánh răng trên menu, trỏ về đúng đường dẫn bí mật */
      if (can('users')) secLoad();
      if (!allowed(byId[cur])) { cur = can('content') ? 'tong-quan' : 'dang-ky-nhan'; history.replaceState(null, '', '#/' + cur); }
      draw(); fit(); if (cur === 'xuat-ban') pubPoll();
    }).catch((e) => { if (e.status !== 401 && e.code !== 'must_change' && e.code !== 'disabled') retryView(e.message); });
  }
  /* Màn chờ: quá 6 giây thì nói rõ đang đợi gì, để không trông như bị treo */
  function loading() { root.innerHTML = LOADING; setTimeout(() => { const m = root.querySelector('.mp-login-card .qt-mute'); if (m && m.textContent.indexOf('Đang mở') === 0) m.textContent = 'Máy chủ đang khởi động (lần đầu sau lúc vắng có thể mất 10 đến 20 giây)…'; }, 6000); }
  function boot() {
    loading();
    api('/me').then((x) => { ME = x.user; if (ME.mustChange) return authView('', 'change'); enter(); })
      .catch((e) => { if (e.status !== 401 && e.code !== 'disabled' && e.code !== 'must_change') retryView(e.message); });
  }

  /* ---------- Sự kiện ---------- */
  const valOf = (el) => { if (el.type === 'checkbox') return el.checked; if (el.type === 'radio') return el.value; if (el.hasAttribute('data-list')) return el.value.split('\n').map((s) => s.trim()).filter(Boolean); if (el.hasAttribute('data-num')) return +el.value; if (el.type === 'datetime-local') return el.value.replace('T', ' '); return el.value; };
  const markBar = () => { const bar = root.querySelector('.qt-save'); const st = barState(); if ((bar ? bar.dataset.st : '') !== st) draw(true); else if (bar && st === 'dirty') bar.querySelector('b').textContent = countDirty(); const nv = root.querySelector('#qt-side nav'); if (nv) nv.innerHTML = nav(); };
  root.addEventListener('input', (e) => {
    const el = e.target;
    if (el.id === 'qt-q') { q = el.value.trim(); const c = document.getElementById('qt-content'); const p = byId[cur]; c.innerHTML = q ? searchView() : p.view ? p.view() : root.querySelector('.qt-content').innerHTML; if (!q) draw(true); return; }
    if (!el.dataset.p || el.hasAttribute('data-img') || el.type === 'radio') return;
    set(W, el.dataset.p, valOf(el));
    const len = root.querySelector(`[data-len="${el.id}"]`); if (len) len.textContent = el.value.length + '/' + len.textContent.split('/')[1];
    const ip = root.querySelector(`[data-icprev="${el.id}"]`); if (ip) ip.innerHTML = ic(el.value, 20);
    if (el.hasAttribute('data-imgown')) { const im = el.closest('.wa-img').querySelector('img'); if (im) im.src = (/^(https?:)?\/\//.test(el.value) ? '' : '../') + el.value; }
    markBar(); preview();
  });
  root.addEventListener('focusout', (e) => { const t = e.target; if (t.matches && t.matches('.qt-in[data-p]') && t.selectionStart != null) { t.dataset.caret = t.selectionStart; t.dataset.caretEnd = t.selectionEnd; } });
  root.addEventListener('change', (e) => {
    const el = e.target;
    if (el.matches('[data-a=import]')) return importFile(el.files[0]);
    if (el.matches('[data-a=pvpage]')) { PV.page = el.value; if (byId[cur]) byId[cur]._prev = el.value; lastHtml = ''; const p = byId[cur]; if (p && p.prev) p.prev = el.value; preview(true); return; }
    if (el.dataset.ldSt) { const r = (LD.rows || []).find((x) => x.id === +el.dataset.ldSt); if (r) ldPatch(r, { status: el.value }, 'Đã đổi Xử lý: ' + el.value); return; }
    if (el.dataset.usRole) { const u = (UA.rows || []).find((x) => x.id === el.dataset.usRole); if (u) api('/users/' + u.id, { method: 'PATCH', body: { role: el.value } }).then((x) => { Object.assign(u, x.user); toast('Đã đổi vai trò ' + u.username + ': ' + ROLE_NAME[u.role] + '.'); }).catch((x) => { toast(x.message); draw(true); }); return; }
    if (!el.dataset.p) return;
    if (el.hasAttribute('data-img')) { if (el.value === '__own') { set(W, el.dataset.p, 'assets/img/'); } else set(W, el.dataset.p, el.value); draw(true); markBar(); return; }
    const lm = /^landings\.(\d+)\.(style|id)$/.exec(el.dataset.p), LX0 = lm && (W.landings || [])[+lm[1]];
    if (LX0 && lm[2] === 'style') { lanRestyle(LX0, LX0.style, el.value); LX0.style = el.value; draw(true); markBar(); preview(true); return; }
    if (LX0 && lm[2] === 'id') { const nv = slugify(el.value), old = lanSlug((saved.landings || [])[+lm[1]] || {}); LX0.id = nv; draw(true); markBar(); if (old && nv !== old && LX0.on !== false) toast('Sau khi xuất bản, link cũ /landing/' + old + '/ không mở được nữa. Nhớ đổi link trong quảng cáo.'); return; }
    if (el.type === 'checkbox' || el.type === 'radio' || el.tagName === 'SELECT') { set(W, el.dataset.p, valOf(el)); draw(true); markBar(); }
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a],[data-go]'); if (!b) return;
    if (/^ld-/.test(b.dataset.a || '')) return ldClick(b.dataset.a, b, e);
    if (/^us-/.test(b.dataset.a || '')) return usClick(b.dataset.a, b, e);
    if (/^lan-/.test(b.dataset.a || '')) return lanClick(b.dataset.a, b, e);
    if (b.dataset.a === 'img-up') { e.preventDefault(); imgUpload(b.dataset.p, b.dataset.k); return; }
    if (b.dataset.a === 'img-lib') { e.preventDefault(); libOpen(b.dataset.p, b.dataset.k, b); return; }
    if (b.dataset.a === 'img-clear') { e.preventDefault(); setImg(b.dataset.p, ''); return; }
    if (b.dataset.a === 'lib-close') { e.preventDefault(); libClose(); return; }
    if (b.dataset.a === 'lib-reload') { e.preventDefault(); LIB.err = ''; LIB.rows = null; libRedraw(); libLoad(); return; }
    if (b.dataset.a === 'lib-use') { e.preventDefault(); if (LIB.pick) libUse(LIB.pick, LIB.kind, b.dataset.v, +b.dataset.w, +b.dataset.h, b.dataset.n); return; }
    if (b.dataset.a === 'lib-del') { e.preventDefault(); if (usedIn(b.dataset.v).length) { toast('Ảnh đang dùng ở: ' + usedNames(b.dataset.v).join(', ') + '. Đổi sang ảnh khác, lưu rồi mới xóa được.'); return; } if (!confirm('Xóa hẳn ảnh này khỏi máy chủ? Không lấy lại được.')) return; api('/images/' + b.dataset.id, { method: 'DELETE' }).then(() => { LIB.rows = (LIB.rows || []).filter((r) => r.id !== b.dataset.id); libRedraw(); toast('Đã xóa ảnh.'); }).catch((x) => toast(x.message)); return; }
    if (b.dataset.a === 'pweye') { e.preventDefault(); const inp = b.closest('.pw-box').querySelector('input'), show = inp.type === 'password'; inp.type = show ? 'text' : 'password'; b.classList.toggle('on', show); b.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'); b.innerHTML = ic(show ? 'eyeOff' : 'eye', 18); return; }
    if (b.dataset.a === 'logout') { e.preventDefault(); if (ME && dirty() && !confirm('Còn thay đổi chưa lưu. Vẫn đăng xuất?')) return; api('/auth/logout', { method: 'POST', body: {} }).catch(() => {}); markAdmin(false); ME = null; SEC.v = null; LD.rows = null; UA.rows = null; saved = clone(BASE); W = clone(BASE); authView(); return; }
    if (b.dataset.a === 'retry') { e.preventDefault(); boot(); return; }
    if (b.dataset.a === 'reset-local') { e.preventDefault(); try { Object.keys(localStorage).filter((k) => /^itts-web-/.test(k) && k !== DK).forEach((k) => localStorage.removeItem(k)); sessionStorage.clear(); } catch (x) { /* riêng tư */ } location.reload(); return; }
    if (b.dataset.a === 'pw-change') { e.preventDefault(); const o = (document.getElementById('pw-old') || {}).value || '', n = (document.getElementById('pw-new') || {}).value || ''; if (n !== ((document.getElementById('pw-new2') || {}).value || '')) { ferr('pw', 'Hai ô mật khẩu mới chưa giống nhau.'); return; } api('/auth/password', { method: 'POST', body: { old: o, password: n } }).then((x) => { ME = x.user; draw(true); toast('Đã đổi mật khẩu.'); }).catch((x) => ferr('pw', x.message)); return; }
    if (/^pub-/.test(b.dataset.a || '')) return pubClick(b.dataset.a, b, e);
    if (/^cf-/.test(b.dataset.a || '')) {
      e.preventDefault(); const c = b.dataset.a, C = CONFLICT; if (!C) return;
      if (c === 'cf-mine') { saveDraft(clone(W), C.msg || 'Đã lưu bản nháp lên máy chủ.', true); return; }
      if (c === 'cf-dl') { const u = URL.createObjectURL(new Blob([JSON.stringify(W, null, 1) + '\n'], { type: 'application/json' })); const l = document.createElement('a'); l.href = u; l.download = 'noi-dung-cua-toi-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); toast('Đã tải bản của bạn về máy. Mở lại ở Xuất bản › Sao lưu khi cần.'); return; }
      if (c === 'cf-theirs') { if (!confirm('Bỏ thay đổi chưa lưu của bạn và lấy bản nháp của ' + (C.draft.by || 'người kia') + '?')) return; saved = clone(C.draft.data); W = clone(saved); draftRev = C.draft.rev; }
      CONFLICT = null; draw(true); return;
    }
    if (b.dataset.go) { e.preventDefault(); const p = b.dataset.go; q = ''; const id = pageOf(p); cur = id; history.replaceState(null, '', '#/' + id); draw(); goField(p); return; }
    const a = b.dataset.a, p = b.dataset.p, i = +b.dataset.i;
    if (a === 'setnum') { const inp = b.closest('.qt-f').querySelector('.qt-in[data-p]'); if (!inp) return; inp.value = b.dataset.n; b.parentElement.querySelectorAll('.qt-chip').forEach((y) => y.setAttribute('aria-pressed', y === b)); inp.dispatchEvent(new Event('input', { bubbles: true })); return; }
    if (a === 'insvar') { const inp = b.closest('.qt-f').querySelector('.qt-in[data-p]'); if (!inp) return; const v = b.dataset.v, st = inp.dataset.caret != null ? Math.min(+inp.dataset.caret, inp.value.length) : inp.value.length, en = inp.dataset.caretEnd != null ? Math.min(+inp.dataset.caretEnd, inp.value.length) : st; inp.value = inp.value.slice(0, st) + v + inp.value.slice(en); inp.focus(); inp.setSelectionRange(st + v.length, st + v.length); inp.dispatchEvent(new Event('input', { bubbles: true })); return; }
    if (['up', 'down', 'del', 'add'].includes(a)) { e.preventDefault(); const L = get(W, p) || []; if (a === 'del') { if (!confirm('Xóa mục này?')) return; L.splice(i, 1); } if (a === 'up' && i > 0) L.splice(i - 1, 0, L.splice(i, 1)[0]); if (a === 'down' && i < L.length - 1) L.splice(i + 1, 0, L.splice(i, 1)[0]); if (a === 'add') { const spec = OWN_ITEMS[p]; L.push(clone(spec ? spec.add : {})); } set(W, p, L); draw(true); if (a === 'add') { const det = root.querySelector(`[data-item="${CSS.escape(p + '.' + (L.length - 1))}"]`); if (det) { det.open = true; det.scrollIntoView({ block: 'center' }); const f = det.querySelector('input,textarea'); if (f) f.focus(); } } markBar(); preview(); return; }
    if (a === 'save') { saveDraft(clone(W), 'Đã lưu nháp. Bấm Xuất bản ở thanh dưới khi muốn đưa lên web.'); return; }
    /* Nút Xuất bản trên thanh dưới: sang trang Xuất bản, cuộn tới ô ghi chú + nút Xuất bản thật (không phải tìm) */
    if (a === 'bar-pub') { e.preventDefault(); location.hash = '#/xuat-ban'; setTimeout(() => { const n = document.getElementById('pub-note'); if (n) { n.scrollIntoView({ block: 'center' }); n.focus({ preventScroll: true }); } }, 120); return; }
    if (a === 'revert') { W = clone(saved); draw(true); return; }
    if (a === 'drop') { if (!confirm('Bỏ bản nháp, quay về bản đã xuất bản? Bản nháp chung trên máy chủ sẽ bị thay, mọi người cùng thấy.')) return; W = clone(BASE); saveDraft(clone(BASE), 'Đã bỏ nháp, quay về bản đã xuất bản.'); return; }
    if (a === 'download') { const blob = new Blob([JSON.stringify(saved, null, 1) + '\n'], { type: 'application/json' }); const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = 'noi-dung-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); toast('Đã tải bản sao lưu nội dung về máy.'); return; }
    if (a === 'menu') { document.body.classList.toggle('qt-open'); return; }
    if (a === 'navg') { const G = navGroups().find((x) => x[0] === b.dataset.g); if (!G) return; const [g, L] = G; if (navOpenG(g, L)) { if (navOpen === g) navOpen = ''; if (L.some((p) => p.id === cur)) navShut = g; } else { navOpen = g; navShut = ''; } try { sessionStorage.setItem('itts-web-nav', navOpen); } catch (x) { /* riêng tư */ } const el = document.querySelector('.qt-side nav'); if (el) el.innerHTML = nav(); return; }
    if (a === 'pvopen') { PV.open = true; root.querySelector('.wa-pv').classList.add('open'); lastHtml = ''; preview(true); requestAnimationFrame(() => fit()); setTimeout(fit, 350); return; }
    if (a === 'pvclose') { PV.open = false; root.querySelector('.wa-pv').classList.remove('open'); return; }
    if (a === 'pvdev') { PV.dev = b.dataset.v; const fr = root.querySelector('.wa-frame'); fr.className = 'wa-frame wa-' + PV.dev; root.querySelectorAll('[data-a=pvdev]').forEach((x) => x.setAttribute('aria-checked', String(x.dataset.v === PV.dev))); fit(); return; }
  });
  let ldQT = 0;
  root.addEventListener('input', (e) => { if (e.target.id !== 'ld-q') return; clearTimeout(ldQT); ldQT = setTimeout(() => { LD.q = e.target.value.trim().toLowerCase(); draw(true); const x = document.getElementById('ld-q'); if (x) { x.focus(); const n = x.value.length; x.setSelectionRange(n, n); } }, 200); });
  const OWN_ITEMS = {}; PAGES.forEach((p) => (p.cards || []).forEach((c) => c.f.forEach((f) => { if (f[2] === 'items') OWN_ITEMS[f[0]] = f[3]; })));
  function importFile(file) {
    if (!file) return; const r = new FileReader();
    r.onload = () => { try { const x = JSON.parse(r.result); if (!x.settings || !x.sections) throw new Error('không phải file nội dung web'); W = x; draw(); toast('Đã nạp file. Bấm Lưu thay đổi để thành bản nháp trên máy chủ.'); } catch (e) { toast('Không đọc được file: ' + e.message); } };
    r.readAsText(file);
  }
  /* Thu nhỏ trang trong khung xem trước cho vừa: máy tính rộng 1280, điện thoại 390 */
  function fit() { const fr = root.querySelector('.wa-frame'), f = document.getElementById('wa-if'); if (!fr || !f) return; const w = PV.dev === 'm' ? 390 : 1280, s = Math.min(1, fr.clientWidth / w); f.style.width = w + 'px'; f.style.height = (fr.clientHeight / s) + 'px'; f.style.transform = `scale(${s})`; }
  new ResizeObserver(() => fit()).observe(document.body);
  /* Hộp Chọn ảnh đã tải: đóng khi chuyển trang, bấm Esc hoặc bấm ra ngoài hộp */
  window.addEventListener('hashchange', () => libClose());
  /* Quay lại thẻ này (người khác có thể vừa lưu hay xuất bản): hỏi lại máy chủ để thanh dưới và trang Xuất bản không báo theo dữ liệu cũ */
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && ME && can('content')) pubRefresh().then(() => markBar()); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.getElementById('wa-lib')) libClose(); });
  document.addEventListener('click', (e) => { if (e.target && e.target.id === 'wa-lib') libClose(); });
  /* Trang tài trợ có trang con: #/tai-tro/<mã câu lạc bộ> */
  const hashAt = () => { const [id, sub] = location.hash.replace(/^#\/?/, '').split('/'); return /^tai-tro/.test(id) ? [id, sub ? decodeURIComponent(sub) : ''] : [location.hash.replace(/^#\/?/, ''), '']; };
  window.ITTS_TT.host = { api, draw: () => draw(true), at: () => [cur, curSub] };
  window.addEventListener('hashchange', () => { const [id, sub] = hashAt(), moved = sub !== curSub && byId[id] && allowed(byId[id]); if (moved || id !== cur) window.ITTS_TT.leave(); if (moved) { curSub = sub; if (id === cur) { draw(); scrollTo(0, 0); } } if (ME && !(AUTH.mode === 'change' && ME.mustChange) && byId[id] && allowed(byId[id]) && id !== cur) { cur = id; q = ''; draw(); scrollTo(0, 0); if (id === 'xuat-ban') pubRefresh().then(pubPoll); else PUB.done = 0; } });
  window.addEventListener('beforeunload', (e) => { if (dirty()) { e.preventDefault(); e.returnValue = ''; } });

  syncLan(); /* trang Landing quảng cáo từ bản nội dung đang chạy (nạp bản nháp xong vẽ lại theo nháp) */
  const [start, startSub] = hashAt(); if (byId[start]) { cur = start; curSub = startSub; }
  /* Mở từ nút "Sửa trực tiếp" trên web (?song=1&page=vstep/index.html): khung trang lớn, bấm chữ trên trang để sửa */
  { const sp = new URLSearchParams(location.search); if (sp.get('song')) { document.body.classList.add('wa-song'); const pg = sp.get('page'); if (pg && /^[\w/-]*index\.html$/.test(pg)) { PV.page = pg; if (!location.hash) { const m = PAGES.find((p) => p.prev === pg); if (m) cur = m.id; } } PV.open = true; } }
  boot();
  const obs = new MutationObserver(() => fit()); obs.observe(root, { childList: true });
  fit();
})();
