/* =========================================================
   QUẢN TRỊ WEBSITE GIỚI THIỆU (/quan-tri/)
   - Sửa nội dung web (src/noi-dung.json): chữ từng khối, bật tắt khối, hỏi đáp, ảnh, bé mặc định, liên kết, mã quảng cáo.
   - Giá, Early bird, liên hệ, khóa học, bé đồng hành lấy từ app: chỉ xem ở đây, sửa trong admin app (nút mở thẳng mục đó).
   - Xem trước trang thật (dựng bằng scripts/render.js giống hệt bản chạy), bấm chữ trong khung xem trước là mở đúng ô sửa.
   - Lưu thay đổi = lưu nháp trên máy này. Xuất bản = tải file noi-dung.json, đưa vào thư mục src/ trên GitHub, web tự dựng lại.
   Giao diện dùng lại thành phần của admin app (assets/admin/admin.css chép từ repo ITTs-Appweb, tiền tố ad-).
   ========================================================= */
(function () {
  const DATA = window.ITTS_WEB || {};
  const render = window.ITTS_RENDER;
  const D = DATA.D, BASE = DATA.C;
  const REPO = 'mittomap/itts-app-web-info';
  const DK = 'itts-web-admin-draft';
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const hash = (o) => { const s = JSON.stringify(o); let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return String(h); };
  const BH = hash(BASE);

  /* ---------- Bản nháp ---------- */
  let stale = false, saved;
  /* Máy đã mở Quản trị web thì web hiện bánh răng trên menu (khách lạ không thấy) */
  try { localStorage.setItem('itts-web-admin', '1'); } catch (e) { /* chế độ riêng tư */ }
  /* Gộp nháp với bản đang chạy: chỉ giữ chỗ anh đã sửa trong nháp, chỗ không sửa thì lấy giá trị mới nhất của web
     (nháp cũ không lưu bản gốc: ô trống trong nháp lấy giá trị web đang dùng). */
  const plain = (v) => v && typeof v === 'object' && !Array.isArray(v);
  const merge = (dr, b0, nb, legacy) => {
    if (same(dr, nb)) return clone(nb);
    if (legacy ? (dr == null || dr === '') && nb != null && nb !== '' : same(dr, b0)) return clone(nb);
    if (Array.isArray(dr) && Array.isArray(nb) && dr.length === nb.length) return dr.map((v, i) => merge(v, b0 && b0[i], nb[i], legacy));
    if (plain(dr) && plain(nb)) { const o = {}; Object.keys(Object.assign({}, nb, dr)).forEach((k) => { if (k in dr) o[k] = merge(dr[k], b0 && b0[k], nb[k], legacy); else if (legacy || !(b0 && k in b0)) o[k] = clone(nb[k]); }); return o; }
    return dr;
  };
  try { const x = JSON.parse(localStorage.getItem(DK) || 'null'); if (x && x.C) { saved = x.base === BH ? x.C : merge(x.C, x.B, BASE, !x.B); stale = x.base !== BH && !same(saved, BASE); } } catch (e) { /* bỏ qua */ }
  if (!saved) saved = clone(BASE);
  let W = clone(saved);
  const store = () => { try { if (same(saved, BASE)) localStorage.removeItem(DK); else localStorage.setItem(DK, JSON.stringify({ base: BH, B: BASE, C: saved, at: Date.now() })); } catch (e) { toast('Máy này không cho lưu nháp (chế độ riêng tư?).'); } };

  /* ---------- Đường dẫn trong nội dung: 'sections.van-de.h2', 'faq.2.q' ---------- */
  const seg = (p) => String(p).split('.');
  const get = (o, p) => seg(p).reduce((a, k) => (a == null ? undefined : a[k]), o);
  const set = (o, p, v) => { const s = seg(p), last = s.pop(); const t = s.reduce((a, k, i) => { if (a[k] == null) a[k] = /^\d+$/.test(s[i + 1] || last) ? [] : {}; return a[k]; }, o); t[last] = v; };

  /* ---------- Icon (bộ line icon của app + vài icon cùng kiểu) ---------- */
  const EXTRA = Object.assign({}, render.EXTRA_ICONS, {
    edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
    inbox: '<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5.5 5h13L21 13v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z"/>', grid: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', eyeOff: '<path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.6 3.5M6.6 6.6C3.8 8.3 2 12 2 12s3.5 7 10 7c1.8 0 3.4-.5 4.8-1.3"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18"/>',
    laptop: '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 19h20"/>', mobile: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>', expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', layers: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/>', link: '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>'
  });
  const ic = (k, s = 18) => { let svg = (D.icons || {})[k]; if (!svg) svg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${EXTRA[k] || ''}</svg>`; return svg.replace('<svg ', `<svg width="${s}" height="${s}" `); };
  const ICON_LIST = Object.keys(D.icons || {}).concat(Object.keys(render.EXTRA_ICONS)).filter((k, i, a) => a.indexOf(k) === i);
  const TONES = { '': 'Đỏ (màu chính)', b: 'Xanh dương', p: 'Tím', a: 'Cam', g: 'Xanh lá' };
  const IMGS = ['trang-chu', 'buoi-hoc', 'doc-hieu', 'so-cau-sai', 'lo-trinh', 'luyen-tap-vstep', 'luyen-tap-aptis', 'thi-thu-vstep', 'thi-thu-aptis', 'danh-hieu'];
  const IMG_NAME = { 'trang-chu': 'Trang chủ app', 'buoi-hoc': 'Học một buổi', 'doc-hieu': 'Đọc hiểu', 'so-cau-sai': 'Sổ câu sai', 'lo-trinh': 'Lộ trình', 'luyen-tap-vstep': 'Luyện tập VSTEP', 'luyen-tap-aptis': 'Luyện tập APTIS', 'thi-thu-vstep': 'Thi thử VSTEP', 'thi-thu-aptis': 'Thi thử APTIS', 'danh-hieu': 'Danh hiệu' };
  const APP_ADMIN = (slug) => String(W.settings.appUrl || '').replace(/\/?$/, '/') + 'admin.html#/' + slug;
  const VARS_HELP = 'Chèn số tự động: {courses} số khóa, {sessions} số buổi, {practice} số đề luyện, {mocks} số đề thi thử, {mins} phút mỗi buổi, {perMonth} học phí thấp nhất mỗi tháng, {brand} tên trung tâm, giá theo app: {le6} Khóa lẻ 6 tháng, {le12} Khóa lẻ 12 tháng, {full} Trọn bộ, {fullm} Trọn bộ + Mentor, {mentorSession} Mentor một buổi, {mentorMonth} Mentor một tháng, {module} một module, {mentorHours} giờ Mentor trực, {buddyNames} tên các bạn đồng hành, {buddyCount} số bạn đồng hành, {mentorTurn} phút mỗi lượt Mentor, {freeAsks} số câu hỏi Mentor thử miễn phí, {trialSes} số buổi học thử của mỗi khóa (theo app), {ex} tên kỳ thi (trang VSTEP, APTIS). Định dạng: **chữ đậm**, *chữ nhấn màu*, [chữ liên kết](#hoc-phi).';

  /* ---------- Danh sách trang quản trị ----------
     Mỗi thẻ: t tiêu đề, d mô tả, on đường dẫn bật/tắt khối, f các ô. Ô: [đường dẫn, nhãn, kiểu, thêm]
     Kiểu: text, area, list (danh sách dòng chữ), sw (bật tắt), sel (chọn), num, img (ảnh), items (danh sách thẻ, thêm.f là các ô con) */
  /* Ô sửa một câu Chơi thử (dùng cho trang chủ và bộ câu riêng của trang VSTEP, APTIS) */
  const GAME_ITEM = { title: (x) => 'Bộ ' + (+x.set || 1) + ' · ' + (x.t === 'flip' ? 'Thẻ lật · ' + (x.word || '') : x.t === 'match' ? 'Nối cặp · ' + (x.pairs || []).map((l) => String(l).split(' = ')[0]).join(', ') : x.t === 'order' ? 'Sắp xếp câu · ' + (x.sent || '') : x.t === 'fill' ? 'Điền từ · ' + (x.q || '') : x.t === 'read' ? 'Đọc hiểu · ' + (x.q || '') : x.t === 'gap' ? 'Chọn từ cho chỗ trống · ' + String(x.text || '').replace(/\{([^|}]*)[^}]*\}/g, '$1').replace(/\*/g, '') : (x.t === 'tf' ? 'Đúng sai · ' : 'Chọn đáp án · ') + (x.q || '')), f: [['set', 'Thuộc bộ', 'sel', { num: true, options: () => ({ 1: 'Bộ 1', 2: 'Bộ 2', 3: 'Bộ 3', 4: 'Bộ 4', 5: 'Bộ 5', 6: 'Bộ 6', 7: 'Bộ 7', 8: 'Bộ 8' }) }], ['t', 'Kiểu câu', 'sel', { options: () => ({ match: 'Nối cặp (bắt mắt, nên để câu đầu)', order: 'Sắp xếp câu', pick: 'Chọn đáp án', tf: 'Đúng hay sai', flip: 'Thẻ lật (từ, câu ví dụ, nghĩa)', fill: 'Điền từ (gõ từ còn thiếu)', read: 'Đọc hiểu (đoạn ngắn, chọn đáp án, tô câu chứa ý)', gap: 'Chọn từ cho chỗ trống (nhiều chỗ trong một đoạn)' }) }], ['on', 'Hiện câu này', 'sw'], ['pairs', 'Các cặp (mỗi dòng: bên trái = bên phải, 3 đến 5 cặp)', 'list', { when: (x) => x.t === 'match' }], ['sent', 'Câu đúng (tự tách thành ô chữ theo dấu cách, 5 đến 9 chữ là vừa)', 'text', { when: (x) => x.t === 'order' }], ['ask', 'Lời dặn riêng (để trống dùng lời dặn chung)', 'text', { when: (x) => x.t === 'match' || x.t === 'order' || x.t === 'gap' }], ['text', 'Đoạn có chỗ trống: viết {đúng*|sai|sai}, dấu * sau từ đúng. Ví dụ: I {have*|has} a cat.', 'area', { when: (x) => x.t === 'gap' }], ['para', 'Đoạn đọc (mỗi dòng một câu, 3 đến 5 câu)', 'list', { when: (x) => x.t === 'read' }], ['word', 'Từ hoặc cụm từ', 'text', { when: (x) => x.t === 'flip' }], ['ex', 'Câu ví dụ (**chữ đậm** cho từ đang học)', 'area', { when: (x) => x.t === 'flip' }], ['mean', 'Nghĩa (mặt sau thẻ)', 'text', { when: (x) => x.t === 'flip' }], ['q', 'Câu hỏi (___ là chỗ trống)', 'area', { when: (x) => x.t === 'pick' || x.t === 'tf' || x.t === 'fill' || x.t === 'read' }], ['ans', 'Đáp án chấp nhận (mỗi dòng một cách viết đúng, dòng đầu hiện khi người chơi sai)', 'list', { when: (x) => x.t === 'fill' }], ['mean', 'Nghĩa tiếng Việt (gợi ý dưới lời dặn)', 'text', { when: (x) => x.t === 'order' || x.t === 'fill' }], ['opts', 'Các đáp án (mỗi dòng một đáp án, tối đa 4)', 'list', { when: (x) => x.t === 'pick' || x.t === 'read' }], ['a', 'Đáp án đúng', 'sel', { num: true, options: () => ({ 0: 'Dòng 1 (A)', 1: 'Dòng 2 (B)', 2: 'Dòng 3 (C)', 3: 'Dòng 4 (D)' }), when: (x) => x.t === 'pick' || x.t === 'read' }], ['hl', 'Câu chứa thông tin (tô vàng sau khi trả lời)', 'sel', { num: true, options: () => ({ 0: 'Không tô', 1: 'Câu 1', 2: 'Câu 2', 3: 'Câu 3', 4: 'Câu 4', 5: 'Câu 5', 6: 'Câu 6' }), when: (x) => x.t === 'read' }], ['a', 'Câu này', 'sel', { num: true, options: () => ({ 1: 'Đúng', 0: 'Sai' }), when: (x) => x.t === 'tf' }], ['why', 'Bé giải thích sau khi trả lời', 'area', { when: (x) => x.t !== 'flip' }]], add: { set: 1, t: 'pick', on: true, q: '', opts: ['', '', ''], a: 0, why: '' } };
  const HOME_SW = ['van-de', 'xem-app', 'tinh-nang', 'chi-tiet', 'tien-ich', 'be-dong-hanh', 'lap-lo-trinh', 'hoc-vien', 'hoc-phi', 'module', 'mentor-them', 'dan-buoc', 'lam-thu'];
  const MOB_OPT = () => ({ show: 'Hiện đầy đủ', fold: 'Thu gọn: chỉ hiện tiêu đề, bấm Xem thêm để mở', hide: 'Ẩn trên điện thoại' });
  const mobF = (id, swipe) => [`sections.${id}.mobile`, 'Trên điện thoại (màn hẹp, máy tính luôn hiện đầy đủ)', 'sel', { options: swipe ? () => Object.assign({ swipe: 'Thẻ vuốt ngang: mỗi tính năng một thẻ, gọn nhất' }, MOB_OPT()) : MOB_OPT }];
  const secCard = (id, t, d, extraF = [], opt = {}) => ({ t, d, on: `sections.${id}.on`, f: [mobF(id)].concat(HOME_SW.includes(id) ? [[`sections.${id}.home`, 'Hiện cả ở trang chủ (tắt: chỉ hiện ở trang VSTEP, APTIS)', 'sw', { def: true }]] : []).concat([[`sections.${id}.eyebrow`, 'Nhãn nhỏ trên tiêu đề', 'text'], [`sections.${id}.h2`, 'Tiêu đề', 'text'], [`sections.${id}.p`, 'Lời dẫn', 'area']].concat(HOME_SW.concat(['dang-ky']).includes(id) && !opt.noExam ? [[`sections.${id}.h2Exam`, 'Tiêu đề trên trang VSTEP, APTIS ({ex} = tên kỳ thi; để trống dùng tiêu đề trên)', 'text']] : []).filter((x) => !(opt.skip || []).includes(x[0].split('.').pop()))).concat(extraF) });
  const FAQ_F = [['q', 'Câu hỏi', 'text'], ['a', 'Trả lời', 'area']];
  const PAGES = [
    { g: 'Hôm nay', id: 'tong-quan', name: 'Tổng quan', icon: 'grid', view: () => overview() },
    { g: 'Việc cần xử lý', id: 'dang-ky-nhan', name: 'Yêu cầu tư vấn', icon: 'chat', view: () => leadsView() },
    { g: 'Trang', id: 'trang-chu', name: 'Trang chủ', icon: 'home', prev: 'index.html', d: 'Phần đầu trang chủ: câu chào, tiêu đề lớn, hai nút, ba dòng điểm mạnh và ảnh app. Các khối bên dưới sửa ở các nhóm Khối giới thiệu app, Khối giá & đăng ký, Khối uy tín & hỏi đáp.', cards: [
      { t: 'Đầu trang', f: [['home.eyebrow', 'Nhãn nhỏ', 'text'], ['home.h1', 'Tiêu đề lớn', 'text', { hint: 'Đặt chữ trong *dấu sao* để tô màu nhấn, ví dụ *VSTEP*.' }], ['home.lead', 'Lời dẫn', 'area'], ['home.btnZalo', 'Nút đăng ký, mở popup (dùng chung cho trang kỳ thi)', 'text'], ['home.btnTry', 'Nút làm thử (dùng chung)', 'text'], ['home.checks', 'Ba dòng điểm mạnh', 'list']] },
      { t: 'Ảnh app ở đầu trang', d: 'Ảnh chụp thật từ app, tự chụp lại mỗi khi app đổi. Ảnh học một buổi trên điện thoại có clip quay thật nên tự phát.', f: [['home.imgLaptop', 'Ảnh máy tính', 'img'], ['home.imgPhone', 'Ảnh điện thoại', 'img']] },
      { t: 'SEO trang chủ', d: 'Tiêu đề và mô tả hiện trên Google, Facebook khi chia sẻ link.', f: [['home.seoTitle', 'Tiêu đề trang (khoảng 60 ký tự)', 'text', { max: 70 }], ['home.seoDesc', 'Mô tả (khoảng 155 ký tự)', 'area', { max: 170 }]] }
    ] },
    ...['VSTEP', 'APTIS'].map((ex) => ({ g: 'Trang', id: 'trang-' + ex.toLowerCase(), name: 'Trang ' + ex, icon: ex === 'VSTEP' ? 'cap' : 'globe', prev: ex.toLowerCase() + '/index.html', d: `Trang riêng cho người tìm ${ex}: đầu trang, lời giới thiệu từng khóa, tiêu đề các khối riêng, hỏi đáp riêng. Khối dùng chung (Vì sao bỏ dở, Bên trong app…) sửa ở các nhóm Khối giới thiệu app, Khối giá & đăng ký, Khối uy tín & hỏi đáp.`, cards: [
      { t: 'Đầu trang', f: [[`exams.${ex}.name`, 'Tên gọi (menu, đường dẫn, thẻ ở trang chủ)', 'text'], [`exams.${ex}.eyebrow`, 'Nhãn nhỏ', 'text'], [`exams.${ex}.h1`, 'Tiêu đề lớn', 'text'], [`exams.${ex}.lead`, 'Lời dẫn', 'area'], [`exams.${ex}.checks`, 'Ba dòng điểm mạnh', 'list']] },
      { t: 'Ảnh app ở đầu trang', f: [[`exams.${ex}.imgLaptop`, 'Ảnh máy tính', 'img'], [`exams.${ex}.imgPhone`, 'Ảnh điện thoại', 'img']] },
      { t: 'Thẻ kỳ thi ở trang chủ', f: [[`exams.${ex}.card`, 'Mô tả ngắn kỳ thi', 'area']] },
      { t: 'Các khóa', d: 'Tên khóa, số buổi, phút mỗi buổi lấy từ app. Ở đây viết lời giới thiệu riêng cho web; khóa mới thêm trong app mà chưa có dòng ở đây vẫn hiện, chỉ thiếu lời giới thiệu.', f: [[`exams.${ex}.coursesH2`, 'Tiêu đề khối Các khóa', 'text'], [`exams.${ex}.coursesP`, 'Lời dẫn', 'area'], [`exams.${ex}.courses`, 'Lời giới thiệu từng khóa', 'items', { title: (x) => courseName(x.id), f: [['id', 'Khóa', 'sel', { options: () => Object.fromEntries(D.courses.filter((c) => c.exam === ex).map((c) => [c.id, c.name])) }], ['out', 'Dòng phụ (đầu ra)', 'text'], ['desc', 'Giới thiệu', 'area'], ['main', 'Khóa nên chọn (viền nổi bật, nút Mở app trỏ tới)', 'sw']], add: { id: '', out: '', desc: '', main: false } }]] },
      { t: 'Chơi thử riêng trang ' + ex, d: 'Trang chủ đã có Chơi thử chung, nên trang ' + ex + ' dùng bộ câu riêng theo dạng đề ' + ex + '. Để trống danh sách câu thì trang này dùng lại câu của trang chủ. Số lượt chơi tính riêng cho trang này. Dạng Sắp xếp câu: ngăn các câu bằng dấu | để sắp thứ tự câu thay vì thứ tự chữ. Nên dùng dạng câu khác trang chủ (Điền từ, Đọc hiểu, Chọn từ cho chỗ trống) để mỗi trang chơi một kiểu.', f: [[`exams.${ex}.gameH2`, 'Tiêu đề khối Chơi thử trên trang này', 'text'], [`exams.${ex}.gameP`, 'Lời dẫn', 'area'], [`exams.${ex}.game.setNames`, 'Tên các bộ (dòng 1 = Bộ 1…)', 'list'], [`exams.${ex}.game.items`, '', 'items', GAME_ITEM]] },
      { t: 'Tiêu đề khối riêng', f: [[`exams.${ex}.formatH2`, 'Tiêu đề khối Cấu trúc đề', 'text'], [`exams.${ex}.priceH2`, 'Tiêu đề khối Học phí', 'text']] },
      { t: 'Hỏi đáp riêng ' + ex, d: 'Hiện trước các câu hỏi chung.', f: [[`exams.${ex}.faq`, '', 'items', { title: (x) => x.q, f: FAQ_F, add: { q: '', a: '' } }]] },
      { t: 'SEO trang ' + ex, f: [[`exams.${ex}.seoTitle`, 'Tiêu đề trang', 'text', { max: 70 }], [`exams.${ex}.seoDesc`, 'Mô tả', 'area', { max: 170 }]] }
    ] })),
    { g: 'Khối giới thiệu app', id: 'lam-thu', name: 'Chơi thử', icon: 'play', prev: 'index.html', at: 'lam-thu', cards: [secCard('lam-thu', 'Khối Chơi thử', 'Một phần học mini ngay đầu trang, chơi trong khoảng 30 giây: nối cặp, sắp xếp câu, chọn đáp án, đúng sai, lật thẻ, có tim, XP, combo và bé phản ứng như trong app. Điểm XP, thưởng combo, số tim theo quy tắc của app. Chia câu thành nhiều bộ (mỗi bộ 4 đến 6 câu), câu dễ, mở đầu bằng Nối cặp cho bắt mắt, nội dung đúng với tên bộ, để người xem thấy vui chứ không phải đi thi.'), { t: 'Các câu', f: [['game.pickLabel', 'Nhãn phần chọn bộ', 'text'], ['game.setNames', 'Tên các bộ (dòng 1 = Bộ 1, dòng 2 = Bộ 2…)', 'list'], ['game.flipAsk', 'Lời dặn chung trên thẻ lật', 'text'], ['game.matchAsk', 'Lời dặn chung câu Nối cặp', 'text'], ['game.orderAsk', 'Lời dặn chung câu Sắp xếp câu', 'text'], ['game.items', '', 'items', GAME_ITEM]] }, { t: 'Màn ăn mừng khi xong', f: [['game.endTitle', 'Tiêu đề', 'text'], ['game.endText', 'Lời mời', 'area'], ['game.btnLead', 'Nút đăng ký (mở popup)', 'text'], ['game.btnApp', 'Nút mở app', 'text'], ['game.againLeft', 'Nút chơi bộ khác ({left} = số lượt còn lại)', 'text']] }, { t: 'Giới hạn lượt chơi thử', d: 'Mỗi lượt là một bộ câu; bấm chơi lại là sang bộ kế tiếp, hết bộ thì quay lại bộ 1. Lượt được đếm khi người xem trả lời câu đầu của bộ, lưu trên máy của họ. Khung xem trước trong quản trị không bị giới hạn.', f: [['game.maxPlays', 'Số lượt tối đa mỗi người', 'sel', { num: true, options: () => ({ 1: '1 lượt', 2: '2 lượt', 3: '3 lượt', 4: '4 lượt', 5: '5 lượt', 6: '6 lượt', 8: '8 lượt', 10: '10 lượt' }) }], ['game.outTitle', 'Tiêu đề khi hết lượt', 'text'], ['game.outText', 'Lời mời khi hết lượt ({max} = số lượt tối đa)', 'area']] }] },
    { g: 'Khối giới thiệu app', id: 'dan-buoc', name: 'Học từng bước, Mentor', icon: 'guide', prev: 'index.html', at: 'dan-buoc', cards: [secCard('dan-buoc', 'Khối Học từng bước', 'Ngay sau Chơi thử, ở trang chủ và trang kỳ thi: app dẫn học từng bước, không phải mò mẫm. Chỉ ghi điều app đang làm được.', [['guideSteps', 'Các bước', 'items', { title: (x) => x.h, f: [['h', 'Tiêu đề', 'text'], ['p', 'Nội dung', 'area'], ['img', 'Ảnh minh họa trong khung điện thoại (để trống thì hiện icon)', 'img'], ['icon', 'Icon (khi không có ảnh)', 'icon'], ['tone', 'Màu icon', 'sel', { options: () => TONES }]], add: { h: '', p: '', img: '', icon: 'check', tone: '' } }]]), secCard('mentor-them', 'Khối Mentor', 'Đặt ngay sau Học phí, cùng kiểu các khối tính năng (chữ + hình bé). Điểm nhấn là gói Trọn bộ + Mentor (tên, giá lấy từ app). Bảng giá Mentor lẻ và chấm Mock chỉ bán trong app nên không đưa lên web. Chỉ ghi đúng việc Mentor làm: hỏi bài, chữa bài ngắn.', [['mentorCard.tag', 'Nhãn nhỏ', 'text'], ['mentorCard.h', 'Tiêu đề', 'text'], ['mentorCard.p', 'Lời giới thiệu', 'area'], ['mentorCard.points', 'Lợi ích (mỗi dòng một ý)', 'list'], ['mentorCard.chip1', 'Nhãn nổi trên hình 1', 'text'], ['mentorCard.chip2', 'Nhãn nổi trên hình 2', 'text'], ['mentorCard.callTitle', 'Hình gọi video: tiêu đề màn gọi', 'text'], ['mentorCard.callName', 'Hình gọi video: tên hiện dưới Mentor', 'text'], ['mentorCard.callNote', 'Hình gọi video: nhãn khung sửa câu', 'text'], ['mentorCard.callFix', 'Hình gọi video: dòng 1 là câu sai, dòng 2 là câu Mentor sửa', 'list'], ['mentorCard.offerSub', 'Dòng phụ dưới tên gói', 'text'], ['mentorCard.btn', 'Nút (mở popup, chọn sẵn Trọn bộ + Mentor)', 'text']])] },
    { g: 'Khối giới thiệu app', id: 'chon-ky-thi', name: 'Chọn kỳ thi', icon: 'grid', prev: 'index.html', at: 'chon-ky-thi', cards: [secCard('chon-ky-thi', 'Khối Chọn kỳ thi (trang chủ)', 'Hai thẻ VSTEP và APTIS. Bấm thẻ là sang trang kỳ thi, mở thẳng tới danh sách khóa (không phải xem lại đầu trang). Mô tả từng kỳ thi sửa ở Trang VSTEP, Trang APTIS.', [['sections.chon-ky-thi.go', 'Chữ cuối thẻ ({ex} = tên kỳ thi)', 'text'], ['sections.chon-ky-thi.help', 'Dòng cho người chưa chọn được (để trống để ẩn)', 'text'], ['sections.chon-ky-thi.helpBtn', 'Chữ liên kết mở popup đăng ký', 'text']])] },
    { g: 'Khối giới thiệu app', id: 'van-de', name: 'Vì sao hay bỏ dở', icon: 'target', prev: 'index.html', at: 'van-de', cards: [secCard('van-de', 'Khối Vì sao hay bỏ dở', 'Bốn chuyện người tự học hay vướng, bấm thẻ là cuộn tới tính năng giải quyết chuyện đó.', [['sections.van-de.go', 'Chữ cuối thẻ', 'text'], ['sections.van-de.back', 'Nút quay lại (hiện sau khi bấm thẻ)', 'text'], ['pains', 'Các thẻ', 'items', { title: (x) => x.h, f: [['h', 'Tiêu đề', 'text'], ['p', 'Nội dung', 'area'], ['icon', 'Icon', 'icon'], ['tone', 'Màu icon', 'sel', { options: () => TONES }], ['link', 'Bấm thẻ cuộn tới', 'sel', { options: () => ANCHORS() }]], add: { h: '', p: '', icon: 'check', tone: '', link: '#hoc-phi' } }]])] },
    { g: 'Khối giới thiệu app', id: 'xem-app', name: 'Bên trong app', icon: 'play', prev: 'index.html', at: 'xem-app', cards: [secCard('xem-app', 'Khối Bên trong app', 'Ba clip quay thật trong app (tự quay lại mỗi khi app đổi). Ở đây sửa chữ trên ba nút chọn clip.', [['demos', 'Ba nút chọn clip', 'items', { title: (x) => x.t, fixed: true, f: [['t', 'Tiêu đề', 'text'], ['d', 'Mô tả', 'area']] }]])] },
    { g: 'Khối giới thiệu app', id: 'tinh-nang', name: 'Một buổi học', icon: 'book', prev: 'index.html', at: 'tinh-nang', cards: [secCard('tinh-nang', 'Khối Một buổi học', 'Năm phần của một buổi. Trên trang kỳ thi, phần cuối tự đổi thành tên kỳ thi.', [['sections.tinh-nang.eyebrowExam', 'Nhãn nhỏ trên trang kỳ thi', 'text'], ['sections.tinh-nang.pExam', 'Lời dẫn trên trang kỳ thi', 'area'], ['steps', 'Năm phần', 'items', { title: (x) => x.b, f: [['b', 'Tên phần', 'text'], ['s', 'Mô tả', 'text']], add: { b: '', s: '' } }]])] },
    { g: 'Khối giới thiệu app', id: 'chi-tiet', name: 'Tính năng chi tiết', icon: 'layers', prev: 'index.html', at: 'buoi-hoc', cards: [{ t: 'Khối Tính năng chi tiết', d: 'Các khối chữ và ảnh xen kẽ: học một buổi, sổ câu sai, lộ trình, thi thử, học như chơi. Thẻ nào có bản cho APTIS thì trang APTIS dùng bản đó.', on: 'sections.chi-tiet.on', f: [mobF('chi-tiet', true), ['feats', '', 'items', { title: (x) => x.h3, f: [['on', 'Hiện khối này', 'sw'], ['eyebrow', 'Nhãn nhỏ', 'text'], ['h3', 'Tiêu đề', 'text'], ['p', 'Nội dung', 'area'], ['items', 'Các dòng đánh dấu', 'list'], ['img', 'Ảnh app', 'img'], ['alt', 'Mô tả ảnh (cho người khiếm thị, Google)', 'text'], ['chips', 'Hai chú thích nổi quanh ảnh', 'list'], ['h3Aptis', 'Tiêu đề trên trang APTIS (trống = như trên)', 'text'], ['pAptis', 'Nội dung trên trang APTIS', 'area'], ['itemsAptis', 'Các dòng trên trang APTIS', 'list'], ['imgAptis', 'Ảnh trên trang APTIS', 'img']], add: { id: '', on: true, eyebrow: '', h3: '', p: '', items: [], img: 'may-tinh/trang-chu', alt: '', chips: [] } }]] }] },
    { g: 'Khối giới thiệu app', id: 'tien-ich', name: 'Tiện ích', icon: 'sparkle', prev: 'index.html', at: 'tien-ich', cards: [secCard('tien-ich', 'Khối Tiện ích', 'Các thẻ nhỏ, xếp 3 cột trên máy tính (nên để số thẻ chia hết cho 3).', [['minis', 'Các thẻ', 'items', { title: (x) => x.h, f: [['h', 'Tiêu đề', 'text'], ['p', 'Nội dung', 'area'], ['img', 'Ảnh minh họa trong khung điện thoại (để trống thì hiện icon)', 'img'], ['icon', 'Icon (khi không có ảnh)', 'icon'], ['tone', 'Màu icon', 'sel', { options: () => TONES }]], add: { h: '', p: '', img: '', icon: 'check', tone: '' } }]])] },
    { g: 'Khối giới thiệu app', id: 'be-dong-hanh', name: 'Khối Bạn đồng hành', icon: 'user', prev: 'index.html', at: 'be-dong-hanh', cards: [secCard('be-dong-hanh', 'Khối Bạn đồng hành', 'Tên, tính cách, câu thoại và hình các bé lấy từ app (admin app › Trải nghiệm học viên › Bạn đồng hành). Bé hiện đầu tiên chọn ở Cài đặt › Bé và giao diện.', [['sections.be-dong-hanh.note', 'Dòng ghi chú cuối khối', 'area']])] },
    { g: 'Khối giới thiệu app', id: 'khoa-hoc', name: 'Các khóa, cấu trúc đề', icon: 'cards', prev: 'vstep/index.html', at: 'khoa-hoc', cards: [secCard('khoa-hoc', 'Khối Các khóa (trang kỳ thi)', 'Tiêu đề và lời dẫn riêng từng kỳ thi sửa ở Trang VSTEP, Trang APTIS.', [['sections.khoa-hoc.link', 'Chữ liên kết trên thẻ khóa (mở popup, chọn sẵn Khóa lẻ của khóa đó)', 'text'], ['sections.khoa-hoc.alt', 'Dòng gợi ý kỳ thi còn lại ({other} = VSTEP hoặc APTIS, để trống để ẩn)', 'text'], ['sections.khoa-hoc.altGo', 'Chữ liên kết sang kỳ thi còn lại', 'text']], { skip: ['h2', 'p'] }), secCard('cau-truc-de', 'Khối Cấu trúc đề (trang kỳ thi)', 'Bảng cấu trúc đề lấy từ app (admin app › Kỳ thi › Thông tin kỳ thi).', [], { skip: ['h2'] }), secCard('quy-doi', 'Khối Quy đổi điểm (trang VSTEP)', 'Bảng quy đổi lấy từ app (admin app › Kỳ thi › Thông tin kỳ thi).', [['sections.quy-doi.foot', 'Ghi chú cuối bảng', 'area']])] },
    { g: 'Khối giá & đăng ký', id: 'hoc-phi', name: 'Học phí', icon: 'wallet', prev: 'index.html', at: 'hoc-phi', cards: [secCard('hoc-phi', 'Khối Học phí', 'Ba thẻ theo cách bán của app: Khóa lẻ, Trọn bộ (nổi bật), Trọn bộ + Mentor, và nút Chưa chắc, cần tư vấn. Tên gói, giá, thời hạn, Early bird lấy từ app (admin app › Bán hàng › Bảng giá và Early bird). Ở đây sửa chữ quyền lợi và nút. {kythi} = kỳ thi của trang, {n} = số khóa trong lộ trình.', [['sections.hoc-phi.pExam', 'Lời dẫn trên trang kỳ thi', 'area'], ['sections.hoc-phi.bestTag', 'Nhãn thẻ Trọn bộ', 'text'], ['sections.hoc-phi.leItems', 'Quyền lợi Khóa lẻ', 'list'], ['sections.hoc-phi.leBtn', 'Nút Khóa lẻ', 'text'], ['sections.hoc-phi.fullItems', 'Quyền lợi Trọn bộ', 'list'], ['sections.hoc-phi.fullBtn', 'Nút Trọn bộ', 'text'], ['sections.hoc-phi.fullmItems', 'Quyền lợi Trọn bộ + Mentor', 'list'], ['sections.hoc-phi.fullmBtn', 'Nút Trọn bộ + Mentor', 'text'], ['sections.hoc-phi.trust', 'Dòng yên tâm dưới bảng giá (mỗi dòng một ý ngắn, chỉ ghi điều có thật; {branches} = số cơ sở)', 'list'], ['sections.hoc-phi.tvAsk', 'Câu hỏi cạnh nút tư vấn', 'text'], ['sections.hoc-phi.tvBtn', 'Nút tư vấn', 'text'], ['sections.hoc-phi.note', 'Ghi chú dưới bảng giá', 'area'], ['sections.hoc-phi.fine', 'Dòng nhỏ cuối bảng giá (ví dụ Học phí không hoàn lại; xóa hết để ẩn)', 'text'], ['sections.hoc-phi.stripLe', 'Trang VSTEP/APTIS: dải giá dưới các khóa, chữ Khóa lẻ', 'text'], ['sections.hoc-phi.stripFull', 'Dải giá: chữ Trọn bộ', 'text'], ['sections.hoc-phi.stripBtn', 'Dải giá: nút xuống Học phí', 'text'], ['sections.hoc-phi.leEbSub', 'Thẻ Khóa lẻ khi Early bird chạy: dòng thay cho giá 12 tháng', 'text']])] },
    { g: 'Khối giá & đăng ký', id: 'lap-lo-trinh', name: 'Lập lộ trình', icon: 'clock', prev: 'index.html', at: 'lap-lo-trinh', cards: [secCard('lap-lo-trinh', 'Khối Lập lộ trình thử', 'Công cụ tính khóa nên học, số buổi, số tuần từ đúng số buổi của khóa trong app.', [['sections.lap-lo-trinh.pickLabel', 'Nhãn ô Gói gợi ý (lộ trình từ 2 khóa gợi ý Trọn bộ, 1 khóa gợi ý Khóa lẻ đủ hạn tới ngày thi)', 'text'], ['sections.lap-lo-trinh.note', 'Ghi chú dưới kết quả', 'area'], ['sections.lap-lo-trinh.btn', 'Nút gửi lộ trình', 'text']])] },
    { g: 'Khối giá & đăng ký', id: 'module', name: 'Module mua thêm', icon: 'cart', prev: 'index.html', at: 'module', cards: [secCard('module', 'Khối Module mua thêm', 'Tên, mô tả, giá, số bài dùng thử của từng module lấy từ app (admin app › Nội dung học › Module, giá chung ở Bán hàng › Bảng giá › thẻ Module).', [['sections.module.note', 'Ghi chú dưới các module ({discount} = mức giảm khi mua từ 2 module, lấy từ app)', 'area']])] },
    { g: 'Khối giá & đăng ký', id: 'popup-dang-ky', name: 'Popup & form đăng ký', icon: 'chat', prev: 'index.html', at: 'dang-ky', cards: [{ t: 'Popup đăng ký', d: 'Hiện khi bấm nút đăng ký ở đầu trang, menu, thẻ học phí, chơi thử, lập lộ trình. Ba câu hỏi theo cách bán của app: 1) Bạn thi gì  2) Một khóa / Cả lộ trình / Chưa chắc  3) Khóa và thời hạn, hoặc có thêm Mentor. Tên gói, giá, quà tặng lấy từ app.', f: [['leadPop.badge', 'Nhãn nhỏ', 'text'], ['leadPop.title', 'Tiêu đề', 'text'], ['leadPop.sub', 'Lời dẫn', 'area'], ['leadPop.q1', 'Câu 1 (kỳ thi)', 'text'], ['leadPop.exUnknown', 'Câu 1: chữ Chưa biết', 'text'], ['leadPop.pickEx', 'Chưa chọn kỳ thi: lời nhắc trong ô chọn khóa', 'text'], ['leadPop.pickExCart', 'Chưa chọn kỳ thi: dòng phụ ở dòng tổng', 'text'], ['leadPop.pickExErr', 'Chưa chọn kỳ thi mà bấm gửi gói: báo lỗi', 'text'], ['leadPop.q2', 'Câu 2', 'text'], ['leadPop.kindLe', 'Câu 2: chữ Một khóa', 'text'], ['leadPop.kindFull', 'Câu 2: chữ Cả lộ trình', 'text'], ['leadPop.kindFullTag', 'Câu 2: chú thích ngôi sao gợi ý trên nút Cả lộ trình (hiện khi rê chuột, đọc cho trình đọc màn hình)', 'text'], ['leadPop.kindTv', 'Câu 2: chữ Chưa chắc', 'text'], ['leadPop.courseLabel', 'Một khóa: câu chọn khóa', 'text'], ['leadPop.termLabel', 'Một khóa: nhãn thời hạn', 'text'], ['leadPop.leNote', 'Một khóa: ghi chú', 'area'], ['leadPop.q3', 'Cả lộ trình: câu hỏi Mentor', 'text'], ['leadPop.mNo', 'Cả lộ trình: chữ Không thêm Mentor', 'text'], ['leadPop.mYes', 'Cả lộ trình: chữ Có Mentor ({m} = số tháng)', 'text'], ['leadPop.incLabel', 'Cả lộ trình: nhãn trước các khóa (khóa lấy từ lộ trình của app)', 'text'], ['leadPop.incTerm', 'Cả lộ trình: thời hạn ({thang} = số tháng)', 'text'], ['leadPop.fullGift', 'Cả lộ trình: dòng quà tặng', 'text'], ['leadPop.ownLabel', 'Cả lộ trình: ô Tôi đã có khóa', 'text'], ['leadPop.ownCart', 'Đã có khóa (ngoài giờ Early bird): dòng phụ ở dòng tổng', 'text'], ['leadPop.ownPrice', 'Đã có khóa (ngoài giờ Early bird): chữ thay cho số tổng', 'text'], ['leadPop.fullNote', 'Cả lộ trình: ghi chú (trong giờ Early bird thay bằng câu cho người đã có khóa ở Cài đặt › Early bird)', 'area'], ['leadPop.cartLe', 'Dòng tổng Khóa lẻ ({khoa}, {thang})', 'text'], ['leadPop.cartFull', 'Dòng tổng Trọn bộ ({goi}, {n} = số khóa, {thang})', 'text'], ['leadPop.codeAsk', 'Mã giới thiệu: chữ mở ô nhập (mã, % giảm lấy từ admin app › Bán hàng › Mã giới thiệu)', 'text'], ['leadPop.codePh', 'Mã giới thiệu: gợi ý trong ô', 'text'], ['leadPop.codeBtn', 'Mã giới thiệu: nút áp dụng', 'text'], ['leadPop.codeX', 'Mã giới thiệu: nút bỏ mã', 'text'], ['leadPop.codeReason', 'Lý do giảm khi có mã ({code}, {tien} = số tiền giảm)', 'text'], ['leadPop.ebReason', 'Lý do giảm khi Early bird ({label}, {left} = thời gian còn lại)', 'text'], ['leadPop.codeNo', 'Có mã nhưng đơn đã 0đ', 'text'], ['leadPop.codeEmpty', 'Báo lỗi: chưa nhập mã', 'text'], ['leadPop.codeBad', 'Báo lỗi: mã sai', 'text'], ['leadPop.codeOffMsg', 'Báo lỗi: mã đang tắt', 'text'], ['leadPop.codeExp', 'Báo lỗi: mã hết hạn', 'text'], ['leadPop.noteLabel', 'Nhãn ô ghi chú', 'text'], ['leadPop.tvTitle', 'Chưa chắc: tên ở dòng tổng (trống = chữ Được tư vấn trước của app)', 'text'], ['leadPop.tvSub', 'Chưa chắc: dòng phụ (trống = chữ của app)', 'text'], ['leadPop.tvIntro', 'Chưa chắc: lời mời (trống = chữ của app)', 'text'], ['leadPop.tvPoints', 'Chưa chắc: các ý tư vấn viên làm (mỗi dòng một ý)', 'list'], ['leadPop.tvNotePh', 'Gợi ý trong ô ghi chú (trống = chữ của app)', 'text'], ['leadPop.tvOk', 'Chưa chắc: nút gửi (trống = chữ của app)', 'text'], ['leadPop.tvDoneTitle', 'Chưa chắc: tiêu đề khi gửi xong (trống = chữ của app)', 'text'], ['leadPop.tvDoneText', 'Chưa chắc: lời khi gửi xong (trống = chữ của app)', 'text'], ['leadPop.btn', 'Nút gửi khi chọn gói', 'text'], ['leadPop.sentAgain', 'Bấm gửi lại đúng đăng ký vừa gửi: lời nhắn', 'area'], ['leadPop.moreLabel', 'Nhắc cuộn khi popup còn nội dung bên dưới', 'text'], ['leadPop.or', 'Dòng mời nhắn Zalo, gọi', 'text']] }, { t: 'Form đăng ký', d: 'Nơi nhận form chỉnh ở Cài đặt › Liên kết và form.', f: [['leadForm.title', 'Tiêu đề form', 'text'], ['leadForm.sub', 'Lời dẫn', 'area'], ['leadForm.whenLabel', 'Nhãn ô Dự kiến thi', 'text'], ['leadForm.whenOptions', 'Các lựa chọn Dự kiến thi (mỗi dòng một lựa chọn, để trống để ẩn ô)', 'list'], ['leadForm.notePlaceholder', 'Gợi ý trong ô ghi chú', 'text'], ['leadForm.studentLabel', 'Ô tích cho học viên trung tâm (cả form cuối trang và popup; người tích được ghi "Đang là học viên The Tutors" ở Ghi chú trong Sheet; xóa hết chữ để ẩn ô)', 'text'], ['leadForm.agree', 'Dòng đồng ý ({privacy} = link chính sách bảo mật)', 'text'], ['leadForm.btn', 'Nút gửi', 'text'], ['leadForm.thanks', 'Lời cảm ơn khi gửi xong', 'area'], ['leadForm.zaloDone', 'Hướng dẫn khi form chép nội dung sang Zalo', 'area']] }] },
    { g: 'Khối giá & đăng ký', id: 'nut-giua-trang', name: 'Nút đăng ký giữa trang', icon: 'chat', prev: 'vstep/index.html', cards: [
      { t: 'Sau các tính năng chi tiết', d: 'Dòng hỏi kèm nút mở popup đăng ký, ngay sau phần tính năng dài ở trang VSTEP, APTIS (và ở trang chủ nếu bật khối Tính năng chi tiết cho trang chủ).', on: 'ctas.chiTiet.on', f: [['ctas.chiTiet.ask', 'Câu hỏi', 'text'], ['ctas.chiTiet.btn', 'Nút', 'text'], ['ctas.chiTiet.price', 'Nút thứ hai, kéo xuống Học phí (để trống = ẩn)', 'text'], ['ctas.chiTiet.pop', 'Nút mở popup ở phần', 'sel', { options: () => ({ tv: 'Được tư vấn trước', le: 'Chọn sẵn Một khóa (Khóa lẻ)', full: 'Chọn sẵn Trọn bộ', fullm: 'Chọn sẵn Trọn bộ + Mentor' }) }]] },
      { t: 'Sau bảng quy đổi điểm (trang VSTEP)', d: 'Người vừa biết mình cần bậc nào: nút mở popup chọn sẵn Một khóa.', on: 'ctas.quyDoi.on', f: [['ctas.quyDoi.ask', 'Câu hỏi', 'text'], ['ctas.quyDoi.btn', 'Nút', 'text'], ['ctas.quyDoi.pop', 'Nút mở popup ở phần', 'sel', { options: () => ({ tv: 'Được tư vấn trước', le: 'Chọn sẵn Một khóa (Khóa lẻ)', full: 'Chọn sẵn Trọn bộ', fullm: 'Chọn sẵn Trọn bộ + Mentor' }) }]] }] },
    { g: 'Ưu đãi & ra mắt', id: 'early-bird', name: 'Early bird trên web', icon: 'sparkle', prev: 'index.html', d: 'Ưu đãi có giờ: trong khung giờ, web hiện dải đếm ngược dưới menu, gạch giá ở Học phí và Lập lộ trình tính theo giá ưu đãi; hết giờ tự ẩn. Giờ tính theo giờ Việt Nam.', cards: [
      { t: 'Lấy giờ và giá từ đâu', d: 'Theo app (nên dùng): giờ, giá đúng như admin app › Bán hàng › Early bird, người học bấm mua trong app thấy đúng giá trên web; bật trong admin app là web hiện ngay. Web tự đặt: chỉ dùng cho đợt ưu đãi chốt qua tư vấn (Zalo, hotline), vì app vẫn bán theo giá của app. Tắt trên web: app vẫn chạy ưu đãi, web không nhắc.', f: [['earlyWeb.mode', 'Chế độ', 'sel', { options: () => ({ app: 'Theo app', web: 'Web tự đặt', off: 'Tắt trên web' }) }]] },
      { t: 'Giờ và giá khi Web tự đặt', d: 'Chỉ dùng khi chọn Web tự đặt. Để trống ngày bắt đầu là không chạy.', f: [['earlyWeb.start', 'Bắt đầu (giờ Việt Nam)', 'text', { mono: true }], ['earlyWeb.hours', 'Kéo dài (số giờ)', 'text', { mono: true, quick: [[24, '1 ngày'], [48, '2 ngày'], [72, '3 ngày']] }], ['earlyWeb.price', 'Giá ưu đãi mỗi khóa (đồng; để trống = giữ giá thường, 0 = miễn phí)', 'text', { mono: true }], ['earlyWeb.priceFull', 'Giá ưu đãi Trọn bộ (đồng; để trống = giữ giá thường, 0 = miễn phí)', 'text', { mono: true }]] },
      { t: 'Chữ hiển thị', d: 'Để trống ô nào thì dùng chữ của app ô đó. {gia} = giá Khóa lẻ ưu đãi, {giatb} = giá Trọn bộ ưu đãi, {gio} = số giờ.', f: [['earlyWeb.label', 'Nhãn nhỏ (ví dụ Early bird)', 'text'], ['earlyWeb.title', 'Dòng chính', 'text'], ['earlyWeb.text', 'Lời giải thích', 'area'], ['earlyWeb.btn', 'Nút ở Học phí', 'text'], ['earlyWeb.short', 'Thanh dưới màn hình trên điện thoại: câu ngắn', 'text'], ['earlyWeb.barBtn', 'Thanh dưới màn hình: nút (mở popup chọn sẵn Trọn bộ)', 'text'], ['earlyWeb.hold', 'Popup: câu giữ giá cho người gửi trong giờ', 'area'], ['earlyWeb.upNote', 'Popup: câu cho người đã có khóa', 'area'], ['earlyWeb.who', 'Áp cho ai (hiện trên dải và thẻ Học phí, web tự thêm giờ kết thúc)', 'text']] }
    ] },
    { g: 'Ưu đãi & ra mắt', id: 'ra-mat', name: 'Ra mắt app', icon: 'sparkle', prev: 'index.html', cards: [
      { t: 'Trước ngày ra mắt', d: 'Bật khi app chưa mở cho học viên: đăng ký trên web là giữ chỗ, giữ giá. Web ẩn các nút Mở app học, nút cuối phần chơi thử thành nút đăng ký, và hiện câu ra mắt ở popup, dưới bảng giá, dải Early bird, thẻ giá và màn hình sau khi gửi. Ra mắt rồi thì tắt, sửa luôn câu hỏi Khi nào tôi được học ở Hỏi đáp.', f: [['launch.on', 'Đang trước ngày ra mắt', 'sw'], ['launch.note', 'Câu ra mắt đầy đủ (popup, dưới bảng giá)', 'area'], ['launch.barNote', 'Câu ngắn trên dải Early bird và thẻ giá', 'text'], ['launch.doneNote', 'Màn hình sau khi gửi', 'area'], ['launch.gameBtn', 'Nút cuối phần chơi thử', 'text']] }] },
    { g: 'Khối uy tín & hỏi đáp', id: 'hoc-vien', name: 'Cảm nhận học viên', icon: 'quote', prev: 'index.html', at: 'hoc-vien', cards: [secCard('hoc-vien', 'Khối Cảm nhận học viên', 'Đang trống: dữ liệu mẫu đã xóa để làm lại sau. Thêm thẻ ở mục Các thẻ cảm nhận bên dưới, rồi bật khối ở công tắc trên cùng. Khối hiện ngay trước Học phí. Chỉ dùng lời thật của học viên thật, giữ nguyên ý; ghi đúng khóa học viên đã học (IELTS, VSTEP, APTIS). Khi có học viên dùng app, thêm thẻ mới lên đầu và tắt dần thẻ cũ.', [['sections.hoc-vien.note', 'Ghi chú nguồn dưới các thẻ', 'text'], ['reviewsSource', 'Link nguồn chung (để trống để ẩn)', 'text', { mono: true }], ['reviews', 'Các thẻ cảm nhận', 'items', { title: (x) => x.name + (x.score ? ' · ' + x.score : ''), f: [['on', 'Hiện thẻ này', 'sw'], ['name', 'Họ tên', 'text'], ['info', 'Dòng phụ (học sinh, sinh viên, người đi làm…)', 'text'], ['score', 'Kết quả (ví dụ VSTEP B1, APTIS B2, IELTS 7.0)', 'text'], ['exam', 'Hiện ở trang', 'sel', { options: () => ({ '': 'Mọi trang', VSTEP: 'Trang chủ và trang VSTEP', APTIS: 'Trang chủ và trang APTIS' }) }], ['quote', 'Lời học viên', 'area'], ['photo', 'Ảnh (link https hoặc assets/img/…, để trống dùng chữ cái đầu tên)', 'text', { mono: true }], ['link', 'Link bài gốc (Facebook, TikTok…)', 'text', { mono: true }]], add: { on: true, name: '', info: '', score: '', quote: '', photo: '', link: '' } }]])] },
    { g: 'Khối uy tín & hỏi đáp', id: 'hoi-dap', name: 'Hỏi đáp', icon: 'help', prev: 'index.html', at: 'hoi-dap', cards: [secCard('hoi-dap', 'Khối Hỏi đáp', 'Câu hỏi chung hiện ở mọi trang (trang kỳ thi thêm câu hỏi riêng trước). Câu hỏi và trả lời cũng được Google đọc để hiện ngay trên kết quả tìm kiếm.', [['sections.hoi-dap.h2Exam', 'Tiêu đề trên trang kỳ thi', 'text'], ['faq', 'Câu hỏi chung', 'items', { title: (x) => x.q, f: FAQ_F.concat([['homeOnly', 'Chỉ hiện ở trang chủ', 'sw']]), add: { q: '', a: '' } }]], { skip: ['p'] })] },
    { g: 'Khối uy tín & hỏi đáp', id: 'dang-ky', name: 'Khối Đăng ký cuối trang', icon: 'chat', prev: 'index.html', at: 'dang-ky', cards: [secCard('dang-ky', 'Khối Đăng ký tư vấn (cuối trang)', 'Hotline, email lấy từ app (admin app › Cài đặt › Thông tin trung tâm). Khối uy tín trung tâm thay cho danh sách cơ sở: {branches} = số cơ sở trong app, liên kết dẫn tới website trung tâm.', [['sections.dang-ky.trustLabel', 'Uy tín: nhãn nhỏ', 'text'], ['sections.dang-ky.trustTitle', 'Uy tín: dòng chính (để trống để ẩn)', 'text'], ['sections.dang-ky.trustText', 'Uy tín: lời giải thích', 'area'], ['sections.dang-ky.trustLink', 'Uy tín: chữ liên kết website (để trống để ẩn)', 'text'], ['sections.dang-ky.say', 'Câu bé nói', 'text'], ['sections.dang-ky.appLink', 'Liên kết mở app (để trống để ẩn)', 'text']])] },
    { g: 'Cài đặt', id: 'be-giao-dien', name: 'Bé và giao diện', icon: 'image', prev: 'index.html', d: 'Bé mặc định quyết định màu nhấn, họa tiết nền và câu thoại khi người xem mở web lần đầu. Người xem vẫn bấm chọn bé khác ở khối Bạn đồng hành.', cards: [
      { t: 'Bé mặc định', f: [['settings.buddy', '', 'buddy'], ['settings.rememberBuddy', 'Nhớ bé người xem đã chọn cho lần sau (lưu trên máy họ)', 'sw']] }
    ] },
    { g: 'Cài đặt', id: 'menu', name: 'Menu và chân trang', icon: 'grid', prev: 'index.html', cards: [
      { t: 'Menu', d: 'Trang VSTEP, APTIS là trang riêng. Lập lộ trình, Học phí, Hỏi đáp là mục nhảy tới khối trên trang đang xem, có vạch ngăn với nhóm trang; tự ẩn khi tắt khối tương ứng.', f: [['nav.vstep', 'Trang VSTEP', 'text'], ['nav.aptis', 'Trang APTIS', 'text'], ['nav.jumpLabel', 'Nhãn nhóm mục nhảy (menu điện thoại)', 'text'], ['nav.planner', 'Lập lộ trình', 'text'], ['nav.price', 'Học phí', 'text'], ['nav.faq', 'Hỏi đáp', 'text'], ['nav.cta', 'Nút trên cùng (mở popup đăng ký)', 'text']] },
      { t: 'Nút liên hệ nổi (góc phải, mọi trang)', d: 'Bấm mở bảng các kênh. Kiểu Đăng ký mở popup đăng ký; Gọi dùng hotline của app, Zalo dùng số Zalo ở Cài đặt; số ghi thống nhất kiểu Hotline 0907 345 178, Zalo 0359 253 864 ({hotline}, {zalo}); Messenger, Liên kết khác dùng đường dẫn bên dưới. Nút tự ẩn khi người xem đang ở form đăng ký cuối trang.', on: 'contactFab.on', f: [['contactFab.label', 'Chữ trên nút (máy tính)', 'text'], ['contactFab.title', 'Lời chào', 'text'], ['contactFab.sub', 'Dòng phụ (giờ trực…)', 'text'], ['contactFab.items', 'Các kênh', 'items', { title: (x) => x.h, f: [['on', 'Hiện kênh này', 'sw'], ['t', 'Kiểu', 'sel', { options: () => ({ pop: 'Đăng ký (mở popup)', zalo: 'Zalo', messenger: 'Messenger', call: 'Gọi điện', link: 'Liên kết khác' }) }], ['h', 'Tiêu đề', 'text'], ['s', 'Dòng phụ ({hotline} = số hotline)', 'text'], ['href', 'Đường dẫn (Messenger, Liên kết khác)', 'text', { mono: true, when: (x) => x.t === 'messenger' || x.t === 'link' }]], add: { on: true, t: 'link', h: '', s: '', href: '' } }]] },
      { t: 'Chân trang', f: [['footer.about', 'Giới thiệu ngắn', 'area'], ['footer.legal', 'Ghi chú pháp lý', 'area']] }
    ] },
    { g: 'Cài đặt', id: 'so-lieu', name: 'Số liệu hiển thị', icon: 'chart', prev: 'index.html', cards: [
      { t: 'Số đề hiển thị trên web', d: 'Hiện ở dải số liệu đầu trang, lời dẫn, cấu trúc đề, mô tả cho Google ({practice}, {mocks}). Ghi số tròn như 100+ (số đếm chạy tới 100 rồi thêm dấu +). Để trống ô nào thì web tự đếm đề đang có trong app.', f: [['counts.practice', 'Trang chủ: số đề luyện', 'text', { mono: true }], ['counts.mocks', 'Trang chủ: số đề thi thử', 'text', { mono: true }], ['counts.VSTEP.practice', 'Trang VSTEP: số đề luyện', 'text', { mono: true }], ['counts.VSTEP.mocks', 'Trang VSTEP: số đề thi thử', 'text', { mono: true }], ['counts.APTIS.practice', 'Trang APTIS: số đề luyện', 'text', { mono: true }], ['counts.APTIS.mocks', 'Trang APTIS: số đề thi thử', 'text', { mono: true }]] }] },
    { g: 'Cài đặt', id: 'lien-ket', name: 'Liên kết và form', icon: 'link', cards: [
      { t: 'Liên kết', f: [['settings.adminLink', 'Hiện bánh răng vào Quản trị web ở góc phải menu (tắt khi không cần)', 'sw'], ['settings.appUrl', 'Đường dẫn app học', 'text', { mono: true }], ['settings.zaloPhone', 'Số Zalo của trung tâm (hiện ở chân trang, liên hệ, nút nổi; trống = dùng hotline)', 'text', { mono: true }], ['settings.zalo', 'Link Zalo ({zalo} = số Zalo ở trên, {hotline} = hotline trong app)', 'text', { mono: true }], ['settings.fanpages', 'Fanpage (mỗi dòng một đường dẫn facebook.com/…; hiện ở chân trang và khai báo cho Google; trống = dùng Facebook trong app)', 'list', { mono: true }]] },
      { t: 'Nơi nhận form Đăng ký tư vấn', d: 'Mỗi lượt đăng ký (popup và form cuối trang) thành một dòng trong Google Sheet. Để trống ô địa chỉ: form chép nội dung rồi mở Zalo để người học tự dán. Đổi sang Sheet khác: 1) mở Sheet mới › Tiện ích mở rộng › Apps Script, xóa mã mẫu, dán mã ở scripts/google-apps-script.gs (nút Xem mã Apps Script), Lưu; 2) Triển khai › Tùy chọn triển khai mới › Ứng dụng web, Thực thi với tư cách: Tôi, Người có quyền truy cập: Bất kỳ ai › Triển khai, cấp quyền; 3) chép đường dẫn kết thúc bằng /exec dán vào ô dưới, Lưu và xuất bản. Mở đường dẫn /exec trên trình duyệt thấy ok:true là đã chạy. Không dán link Google Sheet vào web: Sheet chứa số điện thoại học viên, chỉ chia sẻ cho người trong trung tâm. Chính sách bảo mật tự viết lại theo cài đặt này.', f: [['leadForm.endpoint', 'Địa chỉ nhận form (đường dẫn …/exec của Apps Script)', 'text', { mono: true }]], links: [['Xem mã Apps Script', 'https://github.com/mittomap/itts-app-web-info/blob/main/scripts/google-apps-script.gs']] },
      { t: 'Tên miền', d: 'Điền tên miền riêng (ví dụ thetutors.edu.vn, không có https://) khi đã trỏ tên miền về GitHub Pages; để trống là chạy trên địa chỉ GitHub. Canonical, sitemap, ảnh chia sẻ tự đổi theo.', f: [['settings.domain', 'Tên miền riêng', 'text', { mono: true }], ['settings.githubPagesUrl', 'Địa chỉ GitHub Pages', 'text', { mono: true }], ['settings.siteName', 'Tên trang (hiện khi chia sẻ link)', 'text'], ['settings.mobileMore', 'Chữ nút mở khối thu gọn trên điện thoại', 'text']] }
    ] },
    { g: 'Cài đặt', id: 'do-luong', name: 'Đo lường quảng cáo', icon: 'chart', cards: [
      { t: 'Mã đo lường', d: 'Để trống thì không tải gì, không đặt cookie. Điền mã là trang tự gắn và tự ghi sự kiện khi bấm Zalo, gọi điện, mở app, gửi form. Chính sách bảo mật tự liệt kê công cụ đang dùng.', f: [['analytics.ga4', 'Google Analytics 4 (G-XXXXXXXXXX)', 'text', { mono: true }], ['analytics.googleAds', 'Google Ads (AW-123456789)', 'text', { mono: true }], ['analytics.googleAdsLead', 'Nhãn chuyển đổi Google Ads (AW-123456789/AbCdEf)', 'text', { mono: true }], ['analytics.metaPixel', 'Meta Pixel (Facebook)', 'text', { mono: true }], ['analytics.tiktokPixel', 'TikTok Pixel', 'text', { mono: true }]] }
    ] },
    { g: 'Cài đặt', id: 'tu-app', name: 'Dữ liệu lấy từ app', icon: 'bank', view: () => fromApp() },
    { g: 'Cài đặt', id: 'xuat-ban', name: 'Xuất bản', icon: 'upload', view: () => publish() }
  ];
  const ANCHORS = () => ({ '#lo-trinh': 'Lộ trình đến ngày thi', '#so-cau-sai': 'Sổ câu sai', '#be-dong-hanh': 'Bạn đồng hành', '#thi-thu': 'Thi thử', '#buoi-hoc': 'Một buổi học', '#hoc-nhu-choi': 'Học như chơi', '#lam-thu': 'Làm thử', '#xem-app': 'Bên trong app', '#lap-lo-trinh': 'Lập lộ trình', '#hoc-phi': 'Học phí', '#hoi-dap': 'Hỏi đáp', '#dang-ky': 'Đăng ký tư vấn' });
  const courseName = (id) => (D.courses.find((c) => c.id === id) || {}).name || id || 'Khóa mới';
  const byId = Object.fromEntries(PAGES.map((p) => [p.id, p]));

  /* Ô nào nằm ở trang nào (để bấm chữ trong khung xem trước là mở đúng ô) */
  const OWN = [];
  PAGES.forEach((p) => (p.cards || []).forEach((c) => { if (c.on) OWN.push([c.on, p.id]); c.f.forEach((f) => OWN.push([f[0], p.id])); }));
  const pageOf = (path) => { let best = null; OWN.forEach(([k, id]) => { if ((path === k || path.startsWith(k + '.')) && (!best || k.length > best[0].length)) best = [k, id]; }); return best && best[1]; };

  /* ---------- Trạng thái ---------- */
  let cur = 'tong-quan', q = '';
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
  const varChips = (vars) => vars.length ? `<div class="ad-chips ad-vars"><span>Chèn:</span>${vars.map(([c, d]) => `<button type="button" class="ad-chip sm" data-a="insvar" data-v="{${esc(c)}}" title="Chèn {${esc(c)}}: ${esc(d)}">${esc(d)}</button>`).join('')}</div>` : '';
  const isDT = (label, v) => /^\d{4}-\d{2}-\d{2}[ T]\d{1,2}:\d{2}$/.test(v || '') || (!v && /năm-tháng-ngày giờ|giờ Việt Nam/.test(label || ''));
  const fieldHtml = (path, label, type, x = {}) => {
    const v = get(W, path), id = 'f-' + path.replace(/[^\w-]/g, '_'), full = label, L = type === 'sw' ? { name: label, hint: '', vars: [] } : splitLabel(label), vars = L.vars.concat(x.vars || []);
    if (type !== 'sw') { label = L.name; if (L.hint && !x.hint) x = Object.assign({}, x, { hint: L.hint }); }
    const lab = label ? `<label for="${id}">${esc(label)}${x.max ? ` <small data-len="${id}">${String(v || '').length}/${x.max}</small>` : ''}</label>` : '';
    const d = `id="${id}" data-p="${esc(path)}"`;
    if (type === 'sw') return `<div class="ad-f sw"><label class="ad-sw"><input type="checkbox" ${d} ${v !== false ? 'checked' : ''}><i></i><span>${esc(label)}</span></label></div>`;
    if (type === 'area') return `<div class="ad-f">${lab}<textarea class="ad-in ad-ta" rows="3" ${d}>${esc(v)}</textarea>${x.hint ? `<span class="ad-hint">${esc(x.hint)}</span>` : ''}${varChips(vars)}</div>`;
    if ((!type || type === 'text') && isDT(full, v)) return `<div class="ad-f">${lab}<input type="datetime-local" class="ad-in ad-dt" ${d} value="${esc(String(v || '').replace(' ', 'T').replace(/T(\d):/, 'T0$1:'))}">${x.hint ? `<span class="ad-hint">${esc(x.hint)}</span>` : ''}</div>`;
    if (type === 'list') return `<div class="ad-f wide">${lab}<textarea class="ad-in ad-ta" rows="${Math.max(3, (v || []).length + 1)}" ${d} data-list>${esc((v || []).join('\n'))}</textarea><span class="ad-hint">Mỗi dòng một mục.</span></div>`;
    if (type === 'sel' || type === 'icon') {
      const O = type === 'icon' ? Object.fromEntries(ICON_LIST.map((k) => [k, k])) : x.options();
      return `<div class="ad-f">${lab}<div class="wa-selw">${type === 'icon' ? `<span class="wa-ico" data-icprev="${id}">${ic(v || 'check', 20)}</span>` : ''}<select class="ad-in" ${d}${x.num ? ' data-num' : ''}>${String(v) in O || v === undefined ? '' : `<option value="${esc(v)}" selected>${esc(v)}</option>`}${Object.entries(O).map(([k, t]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div></div>`;
    }
    if (type === 'img') {
      const kind = String(v || '').split('/')[0], name = String(v || '').split('/')[1];
      const own = !/^(may-tinh|dien-thoai)\//.test(v || '');
      return `<div class="ad-f wide">${lab}<div class="wa-img"><img src="../${own ? esc(v) : `assets/img/app/${esc(v)}.webp`}" alt="" data-imgprev="${id}"><div><select class="ad-in" ${d} data-img>${['may-tinh', 'dien-thoai'].map((k) => `<optgroup label="${k === 'may-tinh' ? 'Ảnh máy tính' : 'Ảnh điện thoại'}">${IMGS.map((n) => `<option value="${k}/${n}" ${kind === k && name === n ? 'selected' : ''}>${IMG_NAME[n]} (${k === 'may-tinh' ? 'máy tính' : 'điện thoại'})</option>`).join('')}</optgroup>`).join('')}<option value="__own" ${own ? 'selected' : ''}>Ảnh khác (dán đường dẫn)…</option></select>${own ? `<input class="ad-in mono" data-p="${esc(path)}" data-imgown value="${esc(v)}" placeholder="https://… hoặc assets/img/ten-anh.webp" spellcheck="false">` : ''}<span class="ad-hint">Ảnh chụp app tự chụp lại mỗi khi app đổi giao diện. Ảnh khác: tải ảnh lên thư mục assets/img của repo rồi dán đường dẫn.</span></div></div></div>`;
    }
    if (type === 'buddy') return `<div class="ad-f wide"><div class="wa-bds" role="radiogroup" aria-label="Bé mặc định">${D.buddies.map((b) => `<label class="wa-bd${b.id === v ? ' on' : ''}" style="--bac:${b.accent.ac};--bacT:${b.accent.acT};--bacI:${b.accent.acI}"><input type="radio" name="bd" value="${b.id}" data-p="${esc(path)}" ${b.id === v ? 'checked' : ''}>${b.art.hi.replace(/ width="56" height="56"/, ' width="64" height="64"')}<b>${esc(b.name)}</b><small>${esc(b.style)}</small><span class="wa-acc"><i style="background:${b.accent.ac}"></i><i style="background:${b.accent.acT}"></i>${b.id === v ? '<em>Đang dùng</em>' : ''}</span></label>`).join('')}</div></div>`;
    return `<div class="ad-f${x.wide ? ' wide' : ''}">${lab}<input class="ad-in${x.mono ? ' mono' : ''}" ${d} value="${esc(v)}"${x.mono ? ' spellcheck="false"' : ''}>${x.quick ? `<div class="ad-chips ad-vars">${x.quick.map(([n, t]) => `<button type="button" class="ad-chip sm" data-a="setnum" data-n="${n}" aria-pressed="${String(v) === String(n)}">${t}</button>`).join('')}</div>` : ''}${x.hint ? `<span class="ad-hint">${esc(x.hint)}</span>` : ''}${varChips(vars)}</div>`;
  };
  const itemsHtml = (path, label, x) => {
    const L = get(W, path) || [];
    return `<div class="ad-f wide">${label ? `<label>${esc(label)} <small>${L.length} mục</small></label>` : ''}<div class="wa-items">${L.map((it, i) => `<details class="ad-grp wa-it" data-item="${esc(path)}.${i}"${L.length < 4 ? ' open' : ''}><summary><b>${esc(String(x.title(it) || '').replace(/\*|\[|\]\([^)]*\)/g, '') || 'Mục mới')}</b>${it.on === false ? '<span class="ad-tag">Đang ẩn</span>' : ''}<span class="wa-acts">${x.fixed ? '' : `<button type="button" class="ad-ib" data-a="up" data-p="${esc(path)}" data-i="${i}" aria-label="Lên trên" ${i ? '' : 'disabled'}>${ic('up', 16)}</button><button type="button" class="ad-ib" data-a="down" data-p="${esc(path)}" data-i="${i}" aria-label="Xuống dưới" ${i < L.length - 1 ? '' : 'disabled'}>${ic('down', 16)}</button><button type="button" class="ad-ib danger" data-a="del" data-p="${esc(path)}" data-i="${i}" aria-label="Xóa">${ic('trash', 16)}</button>`}</span></summary><div class="ad-grid">${x.f.filter((f) => !(f[3] && f[3].when) || f[3].when(it)).map(([k, l, t, xx]) => fieldHtml(`${path}.${i}.${k}`, l, t, xx || {})).join('')}</div></details>`).join('')}</div>${x.fixed ? '' : `<div class="ad-row"><button type="button" class="ad-btn sm" data-a="add" data-p="${esc(path)}">${ic('plus', 16)} Thêm</button></div>`}</div>`;
  };
  const cardHtml = (c) => { const CV = c.d ? splitLabel(c.d.replace(/\.\s*$/, '')) : { vars: [] }, cd = CV.vars.length ? (CV.name + (CV.hint ? ' (' + CV.hint + ')' : '')).replace(/[.\s]*$/, '.') : c.d; return `<section class="ad-card"><div class="ad-ch"><h2>${esc(c.t)}</h2>${c.on ? `<label class="ad-sw"><input type="checkbox" data-p="${esc(c.on)}" ${get(W, c.on) !== false ? 'checked' : ''}><i></i><span>${get(W, c.on) !== false ? 'Đang hiện' : 'Đang ẩn'}</span></label>` : ''}</div>${cd ? `<p class="ad-help" style="margin:-4px 0 12px">${esc(cd)}</p>` : ''}<div class="ad-grid">${c.f.map(([p, l, t, x]) => (t === 'items' ? itemsHtml(p, l, x) : fieldHtml(p, l, t, (!t || t === 'text' || t === 'area') && CV.vars.length ? Object.assign({}, x || {}, { vars: CV.vars }) : (x || {})))).join('')}</div>${c.links ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">${c.links.map(([t, u]) => { const h = /^https?:/.test(u) ? u : get(W, u); return h ? `<a class="ad-btn sm" href="${esc(h)}" target="_blank" rel="noopener">${esc(t)}</a>` : ''; }).join('')}</div>` : ''}</section>`; };

  /* ---------- Các trang riêng ---------- */
  function overview() {
    const ch = changed(), secs = Object.entries(W.sections || {}), off = secs.filter(([, s]) => s.on === false);
    const site = (W.settings.domain ? 'https://' + W.settings.domain + '/' : W.settings.githubPagesUrl);
    return `<div class="ad-ph"><div><h1>Quản trị website giới thiệu</h1><p class="ad-mute">Website bán app: trang chủ, trang VSTEP, trang APTIS. Sửa chữ, bật tắt khối, đổi ảnh, bé mặc định ngay ở đây; khung Xem trước là trang thật, bấm vào chữ nào là mở đúng ô sửa chữ đó.</p></div><a class="ad-btn" href="${esc(site)}" target="_blank" rel="noopener">${ic('ext', 16)} Xem web đang chạy</a></div>
      ${stale ? `<section class="ad-card wa-warn"><h2>Bản đang chạy đã đổi từ lúc soạn nháp</h2><p class="ad-help">Có người vừa xuất bản bản khác. Bản nháp trên máy này vẫn giữ nguyên; xuất bản nó sẽ ghi đè bản đang chạy. Nếu không chắc, bấm Bỏ nháp để soạn tiếp từ bản đang chạy.</p><div class="ad-row"><button class="ad-btn" data-a="drop">${ic('undo', 16)} Bỏ nháp</button></div></section>` : ''}
      <div class="ad-stats"><a class="ad-stat" href="#/xuat-ban"><small>Khác bản đang chạy</small><b>${ch.length}</b></a><div class="ad-stat"><small>Khối đang hiện</small><b>${secs.length - off.length}/${secs.length}</b></div><a class="ad-stat" href="#/be-giao-dien"><small>Bé mặc định</small><b>${esc((D.buddies.find((b) => b.id === W.settings.buddy) || {}).name || '')}</b></a><a class="ad-stat" href="#/tu-app"><small>Dữ liệu app cập nhật</small><b>${esc(String(D.syncedAt || '').slice(0, 10).split('-').reverse().join('/'))}</b></a></div>
      <section class="ad-card"><h2>Cách làm</h2><ol class="ad-ol"><li>Chọn mục trong menu (hoặc bấm vào chữ trong khung xem trước), sửa chữ, khung xem trước đổi theo ngay.</li><li>Bấm <b>Lưu thay đổi</b> ở thanh dưới: bản nháp lưu trên máy này.</li><li>Vào <a href="#/xuat-ban">Xuất bản</a>: tải file <code>noi-dung.json</code>, đưa lên GitHub. Khoảng 2 phút sau web đổi theo.</li></ol><p class="ad-help">${esc(VARS_HELP)}</p></section>
      <section class="ad-card"><h2>Lấy từ app, không sửa ở đây</h2><p class="ad-help">Giá các gói, Early bird, hotline, email, cơ sở, tên và số buổi các khóa, bé đồng hành, module, đề làm thử, ảnh và clip app đều lấy từ app mỗi ngày, để web và app không bao giờ lệch nhau. <a href="#/tu-app">Xem và mở admin app</a>.</p></section>
      ${off.length ? `<section class="ad-card"><h2>Khối đang ẩn</h2><ul class="ad-ul">${off.map(([k]) => `<li><span>${esc((byId[k] || PAGES.find((p) => (p.cards || []).some((c) => c.on === `sections.${k}.on`)) || {}).name || k)}</span><a href="#/${esc(pageOf(`sections.${k}.on`) || k)}">Mở</a></li>`).join('')}</ul></section>` : ''}`;
  }
  function publish() {
    const ch = changed(), groups = {};
    ch.forEach((p) => { const id = pageOf(p) || 'khac'; (groups[id] = groups[id] || []).push(p); });
    return `<div class="ad-ph"><div><h1>Xuất bản</h1><p class="ad-mute">Website chạy trên GitHub: xuất bản là tải file nội dung đã sửa lên đó, khoảng 2 phút sau web đổi theo. Làm theo 3 bước dưới đây.</p></div></div>
      ${dirty() ? `<section class="ad-card wa-warn"><h2>Còn thay đổi chưa lưu</h2><p class="ad-help">Bấm Lưu thay đổi ở thanh dưới trước khi tải file.</p></section>` : ''}
      <section class="ad-card"><div class="ad-ch"><h2>Bản nháp khác bản đang chạy</h2><span class="ad-tag ${ch.length ? 'amb' : 'grn'}">${ch.length ? ch.length + ' chỗ' : 'Giống hệt'}</span></div>${ch.length ? `<ul class="ad-ul">${Object.entries(groups).map(([id, L]) => `<li><span><b>${esc((byId[id] || {}).name || 'Khác')}</b> <span class="ad-mute">· ${L.length} chỗ</span></span>${byId[id] ? `<a href="#/${id}">Xem</a>` : ''}</li>`).join('')}</ul>` : '<p class="ad-help">Chưa có gì để xuất bản.</p>'}</section>
      <section class="ad-card"><h2>Đưa lên web</h2><ol class="ad-ol"><li>Bấm <b>Tải file noi-dung.json</b> bên dưới.</li><li>Mở <a href="https://github.com/${REPO}/upload/main/src" target="_blank" rel="noopener">trang tải file lên thư mục src của repo</a>, kéo file vừa tải vào, bấm <b>Commit changes</b>.</li><li>Xem tiến trình ở <a href="https://github.com/${REPO}/actions" target="_blank" rel="noopener">GitHub Actions</a> (dấu tích xanh là xong), rồi mở lại trang này: số chỗ khác về 0.</li></ol>
        <div class="ad-row"><button class="ad-btn pri" data-a="download" ${ch.length && !dirty() ? '' : 'disabled'}>${ic('download', 16)} Tải file noi-dung.json</button><label class="ad-btn">${ic('upload', 16)} Mở file đã lưu<input type="file" accept=".json,application/json" data-a="import" hidden></label>${ch.length ? `<button class="ad-btn danger" data-a="drop">${ic('undo', 16)} Bỏ nháp, quay về bản đang chạy</button>` : ''}</div>
        <p class="ad-help">Mở file đã lưu: nạp lại một file noi-dung.json (ví dụ soạn ở máy khác) làm bản nháp.</p></section>`;
  }
  function fromApp() {
    const E = D.early || {}, CT = D.contact || {};
    const lk = (slug, t) => `<a class="ad-btn sm" href="${esc(APP_ADMIN(slug))}" target="_blank" rel="noopener">${ic('ext', 14)} ${t || 'Sửa trong admin app'}</a>`;
    return `<div class="ad-ph"><div><h1>Giá, Early bird, liên hệ</h1><p class="ad-mute">Các mục này lấy từ app mỗi ngày (bản đồng bộ ${esc(String(D.syncedAt || '').replace('T', ' ').slice(0, 16))}), nên chỉ sửa một chỗ là app và web cùng đổi. Early bird web còn đọc thẳng bản app đang chạy nên bật trong admin app là web hiện ngay.</p></div></div>
      <section class="ad-card"><div class="ad-ch"><h2>Gói & giá</h2>${lk('goi-app')}</div><ul class="ad-ul">${(D.plans || []).concat(D.bundles || []).map((p) => `<li><span>${esc(p.name)} <span class="ad-mute">· ${esc(p.sub)}</span></span><b>${Number(p.price).toLocaleString('de-DE')}đ</b></li>`).join('')}</ul></section>
      <section class="ad-card"><div class="ad-ch"><h2>Early bird</h2><span class="ad-tag ${E.on && E.start ? 'amb' : ''}">${E.on && E.start ? 'Đã hẹn ' + esc(E.start) : 'Đang tắt'}</span>${lk('early-bird')}</div><p class="ad-help">${E.on && E.start ? `Bắt đầu ${esc(E.start)} (giờ Việt Nam), kéo dài ${E.hours} giờ, giá ${Number(E.price || 0).toLocaleString('de-DE')}đ. Trong khung giờ này web hiện dải đếm ngược dưới menu và gạch giá ở Học phí; hết giờ tự ẩn.` : 'Bật trong admin app (chọn giờ bắt đầu, số giờ, giá). Web tự hiện dải đếm ngược và giá ưu đãi đúng khung giờ đó.'}</p><p class="ad-help">Web đang: <b>${esc(({ app: 'Theo app', web: 'Web tự đặt', off: 'Tắt trên web' })[(W.earlyWeb || {}).mode || 'app'])}</b>. Đổi ở <a href="#/early-bird">Cài đặt › Early bird</a>.</p></section>
      <section class="ad-card"><div class="ad-ch"><h2>Thông tin trung tâm</h2>${lk('thong-tin-trung-tam')}</div><ul class="ad-ul"><li><span>Hotline</span><b>${esc(CT.hotline)}</b></li><li><span>Zalo</span><b>${esc((W.settings || {}).zaloPhone || CT.hotline)}</b></li><li><span>Fanpage</span><b>${esc(((W.settings || {}).fanpages || [CT.facebook]).filter(Boolean).map((u) => String(u).replace(/^https?:\/\/(www\.)?/, '')).join(', '))}</b></li><li><span>Email</span><b>${esc(CT.email)}</b></li><li><span>Cơ sở</span><b>${(CT.branches || []).length}</b></li></ul></section>
      <section class="ad-card"><div class="ad-ch"><h2>Cỡ hiển thị trên máy tính</h2>${lk('co-hien-thi')}</div><p class="ad-help">Web dùng cùng cỡ với app: <b>${esc(String(D.uiZoom || 100))}%</b> trên màn từ 1024px (100 = cỡ gốc), điện thoại giữ cỡ gốc. Đổi trong admin app là web theo ngay.</p></section>
      <section class="ad-card"><div class="ad-ch"><h2>Khóa học</h2>${lk('khoa-hoc')}</div><ul class="ad-ul">${D.courses.map((c) => `<li><span>${esc(c.name)}</span><span class="ad-mute">${c.sessions} buổi · ${c.mins || 45} phút</span></li>`).join('')}</ul></section>
      <section class="ad-card"><div class="ad-ch"><h2>Bạn đồng hành, module</h2>${lk('ban-dong-hanh', 'Bạn đồng hành')}${lk('module', 'Module')}</div><p class="ad-help">Tên, tính cách, câu thoại, màu của ba bé và giá, mô tả các module. Bé hiện đầu tiên trên web chọn ở <a href="#/be-giao-dien">Bé và giao diện</a>.</p></section>`;
  }

  /* ---------- Yêu cầu tư vấn (đọc, sửa, xóa trong Google Sheet qua Apps Script) ----------
     Web là trang tĩnh công khai nên không giữ dữ liệu học viên: trang này gọi thẳng Apps Script của Sheet (Cài đặt › Nơi nhận form),
     kèm mật khẩu ADMIN_KEY đặt trong mã Apps Script. Mật khẩu chỉ lưu trên máy này (localStorage), không nằm trong nội dung web. */
  const LK = 'itts-web-lead-key';
  const LD = { rows: null, head: [], fields: [], status: [], sheet: '', err: '', busy: false, f: '', edit: null };
  const ldKey = () => { try { return localStorage.getItem(LK) || ''; } catch (e) { return ''; } };
  const ldUrl = () => String((W.leadForm || {}).endpoint || '').trim();
  const LD_ERR = { key: 'Sai mật khẩu. Hỏi lại người phụ trách kỹ thuật mật khẩu xem đăng ký.', off: 'Apps Script chưa bật trang quản lý: điền ADMIN_KEY (ít nhất 8 ký tự) trong mã Apps Script rồi triển khai phiên bản mới.', moved: 'Sheet vừa thay đổi (có dòng mới hoặc bị xóa). Đã tải lại, anh thao tác lại nhé.', row: 'Không tìm thấy dòng này, có thể đã bị xóa. Đã tải lại.', net: 'Không kết nối được Google Sheet. Kiểm tra mạng, rồi kiểm tra đường dẫn form ở Cài đặt › Liên kết và form.' };
  const ldCall = (params) => { const fd = new FormData(); Object.keys(params).forEach((k) => fd.append(k, params[k])); fd.append('key', ldKey());
    return fetch(ldUrl(), { method: 'POST', body: fd }).then((r) => r.json()).catch(() => ({ ok: false, error: 'net' })); };
  const ldVal = (r, k) => r.v[LD.fields.indexOf(k)] || '';
  const ldCheck = (r) => r.v[0] + '|' + r.v[2];
  function ldLoad() {
    if (!ldUrl() || !ldKey()) return;
    LD.busy = true; LD.err = ''; if (cur === 'dang-ky-nhan') draw(true);
    ldCall({ action: 'list' }).then((x) => { LD.busy = false; if (x.ok) Object.assign(LD, { rows: x.rows, head: x.head, fields: x.fields, status: x.status, sheet: x.sheet }); else LD.err = LD_ERR[x.error] || 'Lỗi: ' + x.error; if (cur === 'dang-ky-nhan') draw(true); });
  }
  function ldDo(params, okMsg) {
    LD.busy = true; draw(true);
    return ldCall(params).then((x) => { LD.busy = false; if (x.ok) { toast(okMsg); ldLoad(); } else { toast(LD_ERR[x.error] || 'Lỗi: ' + x.error); if (x.error === 'moved' || x.error === 'row') ldLoad(); else draw(true); } return x; });
  }
  function leadsView() {
    const head = `<div class="ad-ph"><div><h1>Yêu cầu tư vấn</h1><p class="ad-mute">Danh sách người để lại số trên web (popup và form cuối trang), mới nhất ở trên. Đổi Xử lý, sửa, xóa ở đây là đổi thẳng trong Google Sheet.</p></div>${LD.sheet ? `<a class="ad-btn ghost" href="${esc(LD.sheet)}" target="_blank" rel="noopener">${ic('ext', 16)} Mở Google Sheet</a>` : ''}</div>`;
    if (!ldUrl()) return head + `<section class="ad-card"><p class="ad-help">Chưa có nơi nhận form. Vào <a href="#/lien-ket">Cài đặt › Liên kết và form</a>, ô Nơi nhận form, dán đường dẫn /exec của Apps Script.</p></section>`;
    const keyCard = `<section class="ad-card"><div class="ad-ch"><h2>Mật khẩu xem đăng ký</h2></div><p class="ad-help" style="margin:-4px 0 12px">Mật khẩu do người phụ trách kỹ thuật đặt khi nối form với Google Sheet (hỏi họ nếu chưa có). Chỉ lưu trên máy này; máy khác cần nhập lại. Danh sách có số điện thoại học viên, không nhập trên máy dùng chung.</p><div class="ad-row" style="display:flex;gap:8px;flex-wrap:wrap"><span class="pw-box" style="max-width:280px"><input class="ad-in" type="password" id="ld-key" value="${esc(ldKey())}" placeholder="Mật khẩu" autocomplete="off"><button type="button" class="pw-eye" data-a="ld-pweye" aria-label="Hiện mật khẩu">${ic('eye', 18)}</button></span><button class="ad-btn" data-a="ld-key">${ldKey() ? 'Đổi và tải lại' : 'Mở danh sách'}</button>${ldKey() ? `<button class="ad-btn ghost" data-a="ld-forget">Quên mật khẩu trên máy này</button>` : ''}</div></section>`;
    if (!ldKey()) return head + keyCard;
    if (LD.rows == null && !LD.busy && !LD.err) setTimeout(ldLoad, 0);
    const R = LD.rows || [], cnt = {}; R.forEach((r) => { const s = ldVal(r, 'status') || 'Mới'; cnt[s] = (cnt[s] || 0) + 1; });
    const stats = `<div class="ad-stats wa-ldst" style="margin-bottom:12px">${[['', 'Tất cả', R.length]].concat((LD.status || []).map((s) => [s, s, cnt[s] || 0])).map(([v, t, n]) => `<a href="#" class="ad-stat" data-a="ld-f" data-v="${esc(v)}" style="${LD.f === v ? 'border-color:var(--red);box-shadow:inset 0 0 0 1px var(--red)' : ''}"><small>${esc(t)}</small><b>${n}</b></a>`).join('')}</div>`;
    const L = R.filter((r) => !LD.f || (ldVal(r, 'status') || 'Mới') === LD.f);
    const E = LD.edit && R.find((r) => r.row === LD.edit);
    const fld = (k, l, t) => `<div class="ad-f${t === 'area' ? ' wide' : ''}"><label>${esc(l)}</label>${t === 'area' ? `<textarea class="ad-in" data-ld-e="${k}" rows="3">${esc(ldVal(E, k))}</textarea>` : `<input class="ad-in" data-ld-e="${k}" value="${esc(ldVal(E, k).replace(/^'/, ''))}">`}</div>`;
    const editCard = E ? `<section class="ad-card"><div class="ad-ch"><h2>Sửa đăng ký: ${esc(ldVal(E, 'name'))}</h2><span class="ad-tag">${esc(E.v[0])}</span></div><div class="ad-grid">${fld('name', 'Họ tên')}${fld('phone', 'Số điện thoại')}${fld('plan', 'Gói chọn')}${fld('promo', 'Mã giới thiệu')}${fld('exam', 'Kỳ thi')}${fld('course', 'Khóa')}${fld('when', 'Dự kiến thi')}${fld('note', 'Ghi chú của học viên', 'area')}${fld('handled', 'Ghi chú xử lý (của trung tâm)', 'area')}</div><div style="display:flex;gap:8px;margin-top:12px"><button class="ad-btn" data-a="ld-save">${ic('check', 16)} Lưu vào Sheet</button><button class="ad-btn ghost" data-a="ld-cancel">Hủy</button></div></section>` : '';
    const rows = L.map((r) => { const st = ldVal(r, 'status') || 'Mới', ph = ldVal(r, 'phone').replace(/^'/, ''), src = [ldVal(r, 'utm_source') || ldVal(r, 'source'), ldVal(r, 'utm_campaign')].filter(Boolean).join(' · ');
      return `<tr data-ld-row="${r.row}" data-ld-txt="${esc((ldVal(r, 'name') + ' ' + ph + ' ' + ldVal(r, 'plan') + ' ' + ldVal(r, 'note')).toLowerCase())}"><td class="ad-nowrap">${esc(r.v[0])}</td><td><b>${esc(ldVal(r, 'name'))}</b><br><a href="tel:${esc(ph)}">${esc(ph)}</a></td><td>${esc(ldVal(r, 'plan') || ldVal(r, 'kind'))}${ldVal(r, 'promo') ? `<br><small class="ad-mute">Mã ${esc(ldVal(r, 'promo'))}</small>` : ''}</td><td>${esc(ldVal(r, 'exam'))}${ldVal(r, 'when') ? `<br><small class="ad-mute">${esc(ldVal(r, 'when'))}</small>` : ''}</td><td style="max-width:280px"><small>${esc(ldVal(r, 'note')).slice(0, 220)}</small>${ldVal(r, 'handled') ? `<br><small class="ad-mute">Xử lý: ${esc(ldVal(r, 'handled'))}</small>` : ''}</td><td><small class="ad-mute">${esc(src || ldVal(r, 'page'))}</small></td><td><select class="ad-in" data-ld-st="${r.row}" aria-label="Xử lý">${(LD.status || []).map((s) => `<option${s === st ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select></td><td class="act"><button class="ad-ib" data-a="ld-edit" data-row="${r.row}" title="Sửa" aria-label="Sửa">${ic('edit', 16)}</button><button class="ad-ib" data-a="ld-del" data-row="${r.row}" title="Xóa" aria-label="Xóa">${ic('trash', 16)}</button></td></tr>`; }).join('');
    const tbl = `<section class="ad-card flush"><div class="ad-tbar"><label class="ad-tsearch">${ic('search', 16)}<input id="ld-q" type="search" placeholder="Tìm tên, số điện thoại, gói…" autocomplete="off"></label><button class="ad-btn ghost" data-a="ld-load">${ic('undo', 16)} Tải lại</button>${LD.busy ? '<span class="ad-mute">Đang tải…</span>' : ''}</div><div class="ad-scroll"><table class="ad-tbl"><thead><tr><th>Thời gian</th><th>Học viên</th><th>Gói chọn</th><th>Kỳ thi</th><th>Ghi chú</th><th>Nguồn</th><th>Xử lý</th><th class="act"></th></tr></thead><tbody>${rows || `<tr><td colspan="8" class="ad-empty">${LD.rows == null ? 'Đang tải danh sách…' : LD.f ? 'Không có đăng ký nào ở mục ' + esc(LD.f) + '.' : 'Chưa có ai đăng ký trên web.'}</td></tr>`}</tbody></table></div></section>`;
    return head + (LD.err ? `<section class="ad-card"><p class="ad-help" style="color:var(--red)">${esc(LD.err)}</p></section>` : '') + editCard + stats + tbl + keyCard;
  }
  function ldClick(a, b, e) {
    e.preventDefault();
    if (a === 'ld-pweye') { const inp = b.closest('.pw-box').querySelector('input'), show = inp.type === 'password'; inp.type = show ? 'text' : 'password'; b.classList.toggle('on', show); b.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'); b.innerHTML = ic(show ? 'eyeOff' : 'eye', 18); return; }
    if (a === 'ld-key') { const v = (document.getElementById('ld-key') || {}).value || ''; try { localStorage.setItem(LK, v.trim()); } catch (x) { /* riêng tư */ } LD.rows = null; ldLoad(); draw(true); return; }
    if (a === 'ld-forget') { try { localStorage.removeItem(LK); } catch (x) { /* riêng tư */ } Object.assign(LD, { rows: null, sheet: '', edit: null }); draw(true); return; }
    if (a === 'ld-load') return ldLoad();
    if (a === 'ld-f') { LD.f = b.dataset.v; draw(true); return; }
    const r = (LD.rows || []).find((x) => x.row === +(b.dataset.row || LD.edit));
    if (a === 'ld-edit') { LD.edit = r ? r.row : null; draw(true); scrollTo(0, 0); return; }
    if (a === 'ld-cancel') { LD.edit = null; draw(true); return; }
    if (!r) return;
    if (a === 'ld-del') { if (!confirm('Xóa hẳn đăng ký của ' + ldVal(r, 'name') + ' (' + ldVal(r, 'phone').replace(/^'/, '') + ') khỏi Google Sheet? Không hoàn tác được.')) return; LD.edit = null; ldDo({ action: 'del', row: r.row, check: ldCheck(r) }, 'Đã xóa đăng ký.'); return; }
    if (a === 'ld-save') { const p = { action: 'edit', row: r.row, check: ldCheck(r) }; root.querySelectorAll('[data-ld-e]').forEach((el) => { const k = el.dataset.ldE; if (k === 'handled') p.handled = el.value; else p['f_' + k] = el.value; }); LD.edit = null; ldDo(p, 'Đã lưu vào Sheet.'); }
  }

  /* ---------- Khung trang ---------- */
  /* Menu gọn (cùng kiểu admin app): mỗi nhóm thu gọn được, mặc định chỉ mở nhóm đang dùng và nhóm vừa bấm mở. Nhóm đang đóng vẫn báo
     chấm vàng nếu có thay đổi chưa xuất bản. Nhóm đầu (Tổng quan) không có tiêu đề. */
  const GIC = { 'Việc cần xử lý': 'inbox', Trang: 'home', 'Khối giới thiệu app': 'book', 'Khối giá & đăng ký': 'tag', 'Ưu đãi & ra mắt': 'sparkle', 'Khối uy tín & hỏi đáp': 'quote', 'Cài đặt': 'gear' };
  let navOpen = sessionStorage.getItem('itts-web-nav') || '', navShut = '';
  const navOpenG = (g, L) => (L.some((p) => p.id === cur) && navShut !== g) || navOpen === g;
  const navGroups = () => { const G = []; PAGES.forEach((p) => { let g = G.find((x) => x[0] === p.g); if (!g) G.push(g = [p.g, []]); g[1].push(p); }); return G; };
  const nav = () => { const ch = changed(); return navGroups().map(([g, L], gi) => { let dot = 0; const items = L.map((p) => { const off = (p.cards || []).some((c) => c.on && get(W, c.on) === false); const has = p.id === 'xuat-ban' ? ch.length : 0; dot += has; return `<a class="ad-ni${p.id === cur ? ' on' : ''}" href="#/${p.id}">${ic(p.icon, 18)}<span>${esc(p.name)}</span>${off ? '<span class="ad-tag">Ẩn</span>' : ''}${has ? `<span class="ad-dot" title="${has} chỗ chưa xuất bản"></span>` : ''}</a>`; }).join('');
    if (!gi) return `<div class="ad-g ad-g0">${items}</div>`;
    const open = navOpenG(g, L);
    return `<div class="ad-g${open ? ' open' : ''}"><button type="button" class="ad-gh" data-a="navg" data-g="${esc(g)}" aria-expanded="${open}">${ic(GIC[g] || 'grid', 18)}<span>${esc(g)}</span>${!open && dot ? '<span class="ad-dot" title="Có thay đổi chưa xuất bản"></span>' : ''}${ic('next', 15)}</button><div class="ad-gi">${items}</div></div>`; }).join(''); };
  /* Lời giới thiệu trang (cùng kiểu admin app): chỉ hiện câu đầu, phần dài gập vào “Xem cách dùng”. */
  const descHtml = (t) => {
    t = String(t || ''); if (!t) return '';
    const m = t.length > 170 && t.slice(20).match(/\.\s/), cut = m ? 20 + m.index + 1 : 0;
    if (!cut || t.length - cut < 40) return `<p class="ad-mute">${esc(t)}</p>`;
    return `<p class="ad-mute">${esc(t.slice(0, cut))}</p><details class="ad-desc"><summary>Xem cách dùng ${ic('next', 15)}</summary><p class="ad-mute">${esc(t.slice(cut).trim())}</p></details>`;
  };
  const prevPage = () => (byId[cur] && byId[cur].prev) || PV.page;
  const PV = { page: 'index.html', dev: 'd', open: false };
  function shell() {
    const P = byId[cur] || byId['tong-quan'];
    const main = q ? searchView() : P.view ? P.view() : `<div class="ad-ph"><div><h1>${esc(P.name)}</h1>${descHtml(P.d)}</div></div>${P.cards.map(cardHtml).join('')}<p class="ad-help">${esc(VARS_HELP)}</p>`;
    return `<aside class="ad-side" id="ad-side"><a class="ad-brand" href="#/tong-quan"><img src="../assets/img/logo.png" alt="The Tutors, về Tổng quan"></a><nav aria-label="Mục quản trị">${nav()}</nav></aside>
      <div class="ad-scrim" data-a="menu"></div>
      <div class="ad-main"><header class="ad-top"><button class="ad-ib ad-menu" data-a="menu" aria-label="Mở menu">${ic('menu', 20)}</button>
        <label class="ad-search">${ic('search', 18)}<input id="ad-q" type="search" placeholder="Tìm chữ trên web…" value="${esc(q)}" autocomplete="off" aria-label="Tìm chữ trên web"></label>
        <button class="ad-btn ghost wa-pvbtn" data-a="pvopen">${ic('eye', 16)} Xem trước</button>
        <a class="ad-btn ghost" href="../" target="_blank" rel="noopener" title="Mở trang chủ web ở thẻ mới">${ic('home', 16)} Xem web</a></header>
        <div class="wa-split${P.id === 'dang-ky-nhan' ? ' nopv' : ''}"><main class="ad-content" id="ad-content">${main}</main>
          <aside class="wa-pv${PV.open ? ' open' : ''}" aria-label="Xem trước"><div class="wa-pvbar"><select class="ad-in" data-a="pvpage" aria-label="Trang xem trước">${[['index.html', 'Trang chủ'], ['vstep/index.html', 'Trang VSTEP'], ['aptis/index.html', 'Trang APTIS'], ['chinh-sach-bao-mat/index.html', 'Chính sách bảo mật']].map(([v, t]) => `<option value="${v}" ${v === PV.page ? 'selected' : ''}>${t}</option>`).join('')}</select><div class="wa-seg" role="radiogroup" aria-label="Kiểu màn hình"><button type="button" role="radio" aria-checked="${PV.dev === 'd'}" data-a="pvdev" data-v="d" title="Máy tính">${ic('laptop', 16)}</button><button type="button" role="radio" aria-checked="${PV.dev === 'm'}" data-a="pvdev" data-v="m" title="Điện thoại">${ic('mobile', 16)}</button></div><button class="ad-ib wa-pvx" data-a="pvclose" aria-label="Đóng xem trước">${ic('x', 18)}</button></div><div class="wa-frame wa-${PV.dev}"><iframe title="Xem trước trang" id="wa-if"></iframe></div><p class="wa-pvh">Bấm vào chữ trong trang để sửa chữ đó.</p></aside></div>
        ${dirty() ? `<div class="ad-save" role="region" aria-label="Thay đổi chưa lưu"><span><b>${countDirty()}</b> chỗ có thay đổi chưa lưu</span><div><button class="ad-btn ghost" data-a="revert">${ic('undo', 16)} Hoàn tác</button><button class="ad-btn pri" data-a="save">Lưu thay đổi</button></div></div>` : ''}
      </div>`;
  }
  const countDirty = () => { const out = []; const walk = (a, b, p) => { if (same(a, b)) return; if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a)) Object.keys(Object.assign({}, a, b)).forEach((k) => walk(a[k], b[k], p + '.' + k)); else out.push(p); }; walk(W, saved, ''); return out.length; };

  /* Tìm chữ trong toàn bộ nội dung */
  function searchView() {
    const k = q.toLowerCase(), R = [];
    const walk = (o, p) => { if (typeof o === 'string') { if (o.toLowerCase().includes(k)) R.push([p, o]); } else if (o && typeof o === 'object') Object.keys(o).forEach((x) => walk(o[x], p ? p + '.' + x : x)); };
    walk(W, '');
    const L = R.map(([p, t]) => [p, t, pageOf(p)]).filter((x) => x[2]);
    return `<div class="ad-ph"><div><h1>Tìm “${esc(q)}”</h1><p class="ad-mute">${L.length} kết quả</p></div></div><section class="ad-card flush"><ul class="ad-res">${L.slice(0, 80).map(([p, t, id]) => { const i = t.toLowerCase().indexOf(k), s = Math.max(0, i - 50); return `<li><a href="#/${id}" data-go="${esc(p)}"><b>${esc(byId[id].name)}</b><small>${s ? '…' : ''}${esc(t.slice(s, i))}<mark>${esc(t.substr(i, q.length))}</mark>${esc(t.slice(i + q.length, i + q.length + 80))}…</small></a></li>`; }).join('') || '<li><a><small>Không thấy chữ này trên web.</small></a></li>'}</ul></section>`;
  }

  /* ---------- Vẽ và xem trước ---------- */
  const root = document.getElementById('admin');
  let pvTimer = null, lastHtml = '';
  function draw(keepFocus) {
    const a = document.activeElement, fp = a && a.dataset && a.dataset.p, pos = a && a.selectionStart;
    const y = (document.getElementById('ad-content') || {}).scrollTop || 0, wy = scrollY;
    root.innerHTML = shell();
    document.body.classList.remove('ad-open');
    if (keepFocus) { scrollTo(0, wy); if (fp) { const el = [...root.querySelectorAll('[data-p]')].find((x) => x.dataset.p === fp && !x.matches('[type=radio]')); if (el) { el.focus(); try { if (pos != null) el.setSelectionRange(pos, pos); } catch (e) { /* ô chọn */ } } } }
    lastHtml = ''; preview(true);
    void y;
  }
  function preview(now) {
    clearTimeout(pvTimer);
    pvTimer = setTimeout(() => {
      const f = document.getElementById('wa-if'); if (!f) return;
      PV.page = prevPage(); const sel = root.querySelector('[data-a=pvpage]'); if (sel) sel.value = PV.page;
      let html;
      try { html = render(W, D, { V: DATA.V, today: DATA.today, clips: DATA.clips, small: DATA.small || [], edit: true }).pages[PV.page]; } catch (e) { html = `<p style="font:14px sans-serif;padding:20px;color:#b00">Lỗi dựng trang: ${esc(e.message)}</p>`; }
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
    const box = el.closest('.ad-f') || el; box.classList.remove('ad-flash'); void box.offsetWidth; box.classList.add('ad-flash');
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
    const k = hit.app.split('.')[0], url = (W.settings.appUrl || '') + 'admin.html' + (APP_SEC[k] ? '#/' + APP_SEC[k] : '');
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
    const el = e.target; if (!el.dataset || !el.dataset.p || el.type === 'radio' || el.type === 'checkbox' || el.type === 'file') return;
    clearTimeout(hlT); hlT = setTimeout(() => pvHl(el.dataset.p, el.value), 80);
    const box = el.closest('.ad-f'); if (!box || box.querySelector('.ad-seeapp')) return;
    root.querySelectorAll('.ad-seeapp').forEach((x) => x.remove());
    const a = document.createElement('a'); a.className = 'ad-btn ghost sm ad-seeapp'; a.target = '_blank'; a.rel = 'noopener'; a.title = 'Mở trang web thật và tô sáng chữ đang sửa'; a.innerHTML = ic('ext', 15) + ' Xem trên web';
    const href = () => { const pg = prevPage().replace(/index\.html$/, ''), v = el.value || ''; return '../' + pg + (v && v.length < 400 && !/^data:/.test(v) ? '?hl=' + encodeURIComponent(v) : ''); };
    a.href = href(); a.addEventListener('mousedown', () => { a.href = href(); });
    box.appendChild(a);
  });

  /* ---------- Thông báo nhỏ ---------- */
  function toast(t) { let el = document.getElementById('wa-toast'); if (!el) { el = document.createElement('div'); el.id = 'wa-toast'; el.className = 'wa-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2600); }

  /* ---------- Sự kiện ---------- */
  const valOf = (el) => { if (el.type === 'checkbox') return el.checked; if (el.type === 'radio') return el.value; if (el.hasAttribute('data-list')) return el.value.split('\n').map((s) => s.trim()).filter(Boolean); if (el.hasAttribute('data-num')) return +el.value; if (el.type === 'datetime-local') return el.value.replace('T', ' '); return el.value; };
  const markBar = () => { const bar = root.querySelector('.ad-save'); const n = dirty(); if (!!bar !== n) draw(true); else if (bar) bar.querySelector('b').textContent = countDirty(); const nv = root.querySelector('#ad-side nav'); if (nv) nv.innerHTML = nav(); };
  root.addEventListener('input', (e) => {
    const el = e.target;
    if (el.id === 'ad-q') { q = el.value.trim(); const c = document.getElementById('ad-content'); const p = byId[cur]; c.innerHTML = q ? searchView() : p.view ? p.view() : root.querySelector('.ad-content').innerHTML; if (!q) draw(true); return; }
    if (!el.dataset.p || el.hasAttribute('data-img') || el.type === 'radio') return;
    set(W, el.dataset.p, valOf(el));
    const len = root.querySelector(`[data-len="${el.id}"]`); if (len) len.textContent = el.value.length + '/' + len.textContent.split('/')[1];
    const ip = root.querySelector(`[data-icprev="${el.id}"]`); if (ip) ip.innerHTML = ic(el.value, 20);
    if (el.hasAttribute('data-imgown')) { const im = el.closest('.wa-img').querySelector('img'); im.src = '../' + el.value; }
    markBar(); preview();
  });
  root.addEventListener('focusout', (e) => { const t = e.target; if (t.matches && t.matches('.ad-in[data-p]') && t.selectionStart != null) { t.dataset.caret = t.selectionStart; t.dataset.caretEnd = t.selectionEnd; } });
  root.addEventListener('change', (e) => {
    const el = e.target;
    if (el.matches('[data-a=import]')) return importFile(el.files[0]);
    if (el.matches('[data-a=pvpage]')) { PV.page = el.value; if (byId[cur]) byId[cur]._prev = el.value; lastHtml = ''; const p = byId[cur]; if (p && p.prev) p.prev = el.value; preview(true); return; }
    if (el.dataset.ldSt) { const r = (LD.rows || []).find((x) => x.row === +el.dataset.ldSt); if (r) ldDo({ action: 'set', row: r.row, check: ldCheck(r), status: el.value }, 'Đã đổi Xử lý: ' + el.value); return; }
    if (!el.dataset.p) return;
    if (el.hasAttribute('data-img')) { if (el.value === '__own') { set(W, el.dataset.p, 'assets/img/'); } else set(W, el.dataset.p, el.value); draw(true); markBar(); return; }
    if (el.type === 'checkbox' || el.type === 'radio' || el.tagName === 'SELECT') { set(W, el.dataset.p, valOf(el)); draw(true); markBar(); }
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a],[data-go]'); if (!b) return;
    if (/^ld-/.test(b.dataset.a || '')) return ldClick(b.dataset.a, b, e);
    if (b.dataset.go) { e.preventDefault(); const p = b.dataset.go; q = ''; const id = pageOf(p); cur = id; history.replaceState(null, '', '#/' + id); draw(); goField(p); return; }
    const a = b.dataset.a, p = b.dataset.p, i = +b.dataset.i;
    if (a === 'setnum') { const inp = b.closest('.ad-f').querySelector('.ad-in[data-p]'); if (!inp) return; inp.value = b.dataset.n; b.parentElement.querySelectorAll('.ad-chip').forEach((y) => y.setAttribute('aria-pressed', y === b)); inp.dispatchEvent(new Event('input', { bubbles: true })); return; }
    if (a === 'insvar') { const inp = b.closest('.ad-f').querySelector('.ad-in[data-p]'); if (!inp) return; const v = b.dataset.v, st = inp.dataset.caret != null ? Math.min(+inp.dataset.caret, inp.value.length) : inp.value.length, en = inp.dataset.caretEnd != null ? Math.min(+inp.dataset.caretEnd, inp.value.length) : st; inp.value = inp.value.slice(0, st) + v + inp.value.slice(en); inp.focus(); inp.setSelectionRange(st + v.length, st + v.length); inp.dispatchEvent(new Event('input', { bubbles: true })); return; }
    if (['up', 'down', 'del', 'add'].includes(a)) { e.preventDefault(); const L = get(W, p) || []; if (a === 'del') { if (!confirm('Xóa mục này?')) return; L.splice(i, 1); } if (a === 'up' && i > 0) L.splice(i - 1, 0, L.splice(i, 1)[0]); if (a === 'down' && i < L.length - 1) L.splice(i + 1, 0, L.splice(i, 1)[0]); if (a === 'add') { const spec = OWN_ITEMS[p]; L.push(clone(spec ? spec.add : {})); } set(W, p, L); draw(true); if (a === 'add') { const det = root.querySelector(`[data-item="${CSS.escape(p + '.' + (L.length - 1))}"]`); if (det) { det.open = true; det.scrollIntoView({ block: 'center' }); const f = det.querySelector('input,textarea'); if (f) f.focus(); } } markBar(); preview(); return; }
    if (a === 'save') { saved = clone(W); stale = false; store(); draw(true); toast('Đã lưu nháp trên máy này. Vào Xuất bản để đưa lên web.'); return; }
    if (a === 'revert') { W = clone(saved); draw(true); return; }
    if (a === 'drop') { if (!confirm('Bỏ bản nháp, quay về bản đang chạy trên web?')) return; saved = clone(BASE); W = clone(BASE); stale = false; store(); draw(); return; }
    if (a === 'download') { const blob = new Blob([JSON.stringify(saved, null, 1) + '\n'], { type: 'application/json' }); const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = 'noi-dung.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); toast('Đã tải noi-dung.json. Tiếp theo: đưa file lên thư mục src trên GitHub.'); return; }
    if (a === 'menu') { document.body.classList.toggle('ad-open'); return; }
    if (a === 'navg') { const G = navGroups().find((x) => x[0] === b.dataset.g); if (!G) return; const [g, L] = G; if (navOpenG(g, L)) { if (navOpen === g) navOpen = ''; if (L.some((p) => p.id === cur)) navShut = g; } else { navOpen = g; navShut = ''; } try { sessionStorage.setItem('itts-web-nav', navOpen); } catch (x) { /* riêng tư */ } const el = document.querySelector('.ad-side nav'); if (el) el.innerHTML = nav(); return; }
    if (a === 'pvopen') { PV.open = true; root.querySelector('.wa-pv').classList.add('open'); lastHtml = ''; preview(true); requestAnimationFrame(() => fit()); setTimeout(fit, 350); return; }
    if (a === 'pvclose') { PV.open = false; root.querySelector('.wa-pv').classList.remove('open'); return; }
    if (a === 'pvdev') { PV.dev = b.dataset.v; const fr = root.querySelector('.wa-frame'); fr.className = 'wa-frame wa-' + PV.dev; root.querySelectorAll('[data-a=pvdev]').forEach((x) => x.setAttribute('aria-checked', String(x.dataset.v === PV.dev))); fit(); return; }
  });
  root.addEventListener('input', (e) => { if (e.target.id !== 'ld-q') return; const k = e.target.value.trim().toLowerCase(); root.querySelectorAll('[data-ld-row]').forEach((tr) => { tr.hidden = !!k && !tr.dataset.ldTxt.includes(k); }); });
  const OWN_ITEMS = {}; PAGES.forEach((p) => (p.cards || []).forEach((c) => c.f.forEach((f) => { if (f[2] === 'items') OWN_ITEMS[f[0]] = f[3]; })));
  function importFile(file) {
    if (!file) return; const r = new FileReader();
    r.onload = () => { try { const x = JSON.parse(r.result); if (!x.settings || !x.sections) throw new Error('không phải file nội dung web'); W = x; saved = clone(x); store(); draw(); toast('Đã nạp file làm bản nháp.'); } catch (e) { toast('Không đọc được file: ' + e.message); } };
    r.readAsText(file);
  }
  /* Thu nhỏ trang trong khung xem trước cho vừa: máy tính rộng 1280, điện thoại 390 */
  function fit() { const fr = root.querySelector('.wa-frame'), f = document.getElementById('wa-if'); if (!fr || !f) return; const w = PV.dev === 'm' ? 390 : 1280, s = Math.min(1, fr.clientWidth / w); f.style.width = w + 'px'; f.style.height = (fr.clientHeight / s) + 'px'; f.style.transform = `scale(${s})`; }
  new ResizeObserver(() => fit()).observe(document.body);
  window.addEventListener('hashchange', () => { const id = location.hash.replace(/^#\/?/, ''); if (byId[id] && id !== cur) { cur = id; q = ''; draw(); scrollTo(0, 0); } });
  window.addEventListener('beforeunload', (e) => { if (dirty()) { e.preventDefault(); e.returnValue = ''; } });

  const start = location.hash.replace(/^#\/?/, ''); if (byId[start]) cur = start;
  /* Mở từ nút "Sửa trực tiếp" trên web (?song=1&page=vstep/index.html): khung trang lớn, bấm chữ trên trang để sửa */
  { const sp = new URLSearchParams(location.search); if (sp.get('song')) { document.body.classList.add('wa-song'); const pg = sp.get('page'); if (pg && /^[\w/-]*index\.html$/.test(pg)) { PV.page = pg; if (!location.hash) { const m = PAGES.find((p) => p.prev === pg); if (m) cur = m.id; } } PV.open = true; } }
  draw();
  const obs = new MutationObserver(() => fit()); obs.observe(root, { childList: true });
  fit();
})();
