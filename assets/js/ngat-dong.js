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
