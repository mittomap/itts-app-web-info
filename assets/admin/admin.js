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
  try { const x = JSON.parse(localStorage.getItem(DK) || 'null'); if (x && x.C) { saved = x.C; stale = x.base !== BH && !same(x.C, BASE); } } catch (e) { /* bỏ qua */ }
  if (!saved) saved = clone(BASE);
  let W = clone(saved);
  const store = () => { try { if (same(saved, BASE)) localStorage.removeItem(DK); else localStorage.setItem(DK, JSON.stringify({ base: BH, C: saved, at: Date.now() })); } catch (e) { toast('Máy này không cho lưu nháp (chế độ riêng tư?).'); } };

  /* ---------- Đường dẫn trong nội dung: 'sections.van-de.h2', 'faq.2.q' ---------- */
  const seg = (p) => String(p).split('.');
  const get = (o, p) => seg(p).reduce((a, k) => (a == null ? undefined : a[k]), o);
  const set = (o, p, v) => { const s = seg(p), last = s.pop(); const t = s.reduce((a, k, i) => { if (a[k] == null) a[k] = /^\d+$/.test(s[i + 1] || last) ? [] : {}; return a[k]; }, o); t[last] = v; };

  /* ---------- Icon (bộ line icon của app + vài icon cùng kiểu) ---------- */
  const EXTRA = Object.assign({}, render.EXTRA_ICONS, {
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    laptop: '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 19h20"/>', mobile: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>', expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', layers: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/>', link: '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>'
  });
  const ic = (k, s = 18) => { let svg = (D.icons || {})[k]; if (!svg) svg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${EXTRA[k] || ''}</svg>`; return svg.replace('<svg ', `<svg width="${s}" height="${s}" `); };
  const ICON_LIST = Object.keys(D.icons || {}).concat(Object.keys(render.EXTRA_ICONS)).filter((k, i, a) => a.indexOf(k) === i);
  const TONES = { '': 'Đỏ (màu chính)', b: 'Xanh dương', p: 'Tím', a: 'Cam', g: 'Xanh lá' };
  const IMGS = ['trang-chu', 'buoi-hoc', 'doc-hieu', 'so-cau-sai', 'lo-trinh', 'luyen-tap-vstep', 'luyen-tap-aptis', 'thi-thu-vstep', 'thi-thu-aptis', 'danh-hieu'];
  const IMG_NAME = { 'trang-chu': 'Trang chủ app', 'buoi-hoc': 'Học một buổi', 'doc-hieu': 'Đọc hiểu', 'so-cau-sai': 'Sổ câu sai', 'lo-trinh': 'Lộ trình', 'luyen-tap-vstep': 'Luyện tập VSTEP', 'luyen-tap-aptis': 'Luyện tập APTIS', 'thi-thu-vstep': 'Thi thử VSTEP', 'thi-thu-aptis': 'Thi thử APTIS', 'danh-hieu': 'Danh hiệu' };
  const APP_ADMIN = (slug) => String(W.settings.appUrl || '').replace(/\/?$/, '/') + 'admin.html#/' + slug;
  const VARS_HELP = 'Chèn số tự động: {courses} số khóa, {sessions} số buổi, {practice} số đề luyện, {mocks} số đề thi thử, {mins} phút mỗi buổi, {perMonth} học phí thấp nhất mỗi tháng, {brand} tên trung tâm, {ex} tên kỳ thi (trang VSTEP, APTIS). Định dạng: **chữ đậm**, *chữ nhấn màu*, [chữ liên kết](#hoc-phi).';

  /* ---------- Danh sách trang quản trị ----------
     Mỗi thẻ: t tiêu đề, d mô tả, on đường dẫn bật/tắt khối, f các ô. Ô: [đường dẫn, nhãn, kiểu, thêm]
     Kiểu: text, area, list (danh sách dòng chữ), sw (bật tắt), sel (chọn), num, img (ảnh), items (danh sách thẻ, thêm.f là các ô con) */
  /* Ô sửa một câu Chơi thử (dùng cho trang chủ và bộ câu riêng của trang VSTEP, APTIS) */
  const GAME_ITEM = { title: (x) => 'Bộ ' + (+x.set || 1) + ' · ' + (x.t === 'flip' ? 'Thẻ lật · ' + (x.word || '') : x.t === 'match' ? 'Nối cặp · ' + (x.pairs || []).map((l) => String(l).split(' = ')[0]).join(', ') : x.t === 'order' ? 'Sắp xếp câu · ' + (x.sent || '') : (x.t === 'tf' ? 'Đúng sai · ' : 'Chọn đáp án · ') + (x.q || '')), f: [['set', 'Thuộc bộ', 'sel', { num: true, options: () => ({ 1: 'Bộ 1', 2: 'Bộ 2', 3: 'Bộ 3', 4: 'Bộ 4', 5: 'Bộ 5', 6: 'Bộ 6', 7: 'Bộ 7', 8: 'Bộ 8' }) }], ['t', 'Kiểu câu', 'sel', { options: () => ({ match: 'Nối cặp (bắt mắt, nên để câu đầu)', order: 'Sắp xếp câu', pick: 'Chọn đáp án', tf: 'Đúng hay sai', flip: 'Thẻ lật (từ, câu ví dụ, nghĩa)' }) }], ['on', 'Hiện câu này', 'sw'], ['pairs', 'Các cặp (mỗi dòng: bên trái = bên phải, 3 đến 5 cặp)', 'list', { when: (x) => x.t === 'match' }], ['sent', 'Câu đúng (tự tách thành ô chữ theo dấu cách, 5 đến 9 chữ là vừa)', 'text', { when: (x) => x.t === 'order' }], ['ask', 'Lời dặn riêng (để trống dùng lời dặn chung)', 'text', { when: (x) => x.t === 'match' || x.t === 'order' }], ['word', 'Từ hoặc cụm từ', 'text', { when: (x) => x.t === 'flip' }], ['ex', 'Câu ví dụ (**chữ đậm** cho từ đang học)', 'area', { when: (x) => x.t === 'flip' }], ['mean', 'Nghĩa (mặt sau thẻ)', 'text', { when: (x) => x.t === 'flip' }], ['mean', 'Nghĩa tiếng Việt (gợi ý dưới lời dặn)', 'text', { when: (x) => x.t === 'order' }], ['q', 'Câu hỏi (___ là chỗ trống)', 'area', { when: (x) => x.t === 'pick' || x.t === 'tf' }], ['opts', 'Các đáp án (mỗi dòng một đáp án, tối đa 4)', 'list', { when: (x) => x.t === 'pick' }], ['a', 'Đáp án đúng', 'sel', { num: true, options: () => ({ 0: 'Dòng 1 (A)', 1: 'Dòng 2 (B)', 2: 'Dòng 3 (C)', 3: 'Dòng 4 (D)' }), when: (x) => x.t === 'pick' }], ['a', 'Câu này', 'sel', { num: true, options: () => ({ 1: 'Đúng', 0: 'Sai' }), when: (x) => x.t === 'tf' }], ['why', 'Bé giải thích sau khi trả lời', 'area', { when: (x) => x.t !== 'flip' }]], add: { set: 1, t: 'pick', on: true, q: '', opts: ['', '', ''], a: 0, why: '' } };
  const HOME_SW = ['van-de', 'xem-app', 'tinh-nang', 'chi-tiet', 'tien-ich', 'be-dong-hanh', 'lap-lo-trinh', 'hoc-vien', 'hoc-phi', 'module', 'mentor-them', 'dan-buoc', 'lam-thu'];
  const secCard = (id, t, d, extraF = [], opt = {}) => ({ t, d, on: `sections.${id}.on`, f: (HOME_SW.includes(id) ? [[`sections.${id}.home`, 'Hiện cả ở trang chủ (tắt: chỉ hiện ở trang VSTEP, APTIS)', 'sw', { def: true }]] : []).concat([[`sections.${id}.eyebrow`, 'Nhãn nhỏ trên tiêu đề', 'text'], [`sections.${id}.h2`, 'Tiêu đề', 'text'], [`sections.${id}.p`, 'Lời dẫn', 'area']].concat(HOME_SW.concat(['dang-ky']).includes(id) && !opt.noExam ? [[`sections.${id}.h2Exam`, 'Tiêu đề trên trang VSTEP, APTIS ({ex} = tên kỳ thi; để trống dùng tiêu đề trên)', 'text']] : []).filter((x) => !(opt.skip || []).includes(x[0].split('.').pop()))).concat(extraF) });
  const FAQ_F = [['q', 'Câu hỏi', 'text'], ['a', 'Trả lời', 'area']];
  const PAGES = [
    { g: 'Bắt đầu', id: 'tong-quan', name: 'Tổng quan', icon: 'home', view: () => overview() },
    { g: 'Bắt đầu', id: 'xuat-ban', name: 'Xuất bản', icon: 'upload', view: () => publish() },

    { g: 'Trang', id: 'trang-chu', name: 'Trang chủ', icon: 'home', prev: 'index.html', d: 'Phần đầu trang chủ: câu chào, tiêu đề lớn, hai nút, ba dòng điểm mạnh và ảnh app. Các khối bên dưới sửa ở nhóm Khối nội dung.', cards: [
      { t: 'Đầu trang', f: [['home.eyebrow', 'Nhãn nhỏ', 'text'], ['home.h1', 'Tiêu đề lớn', 'text', { hint: 'Đặt chữ trong *dấu sao* để tô màu nhấn, ví dụ *VSTEP*.' }], ['home.lead', 'Lời dẫn', 'area'], ['home.btnZalo', 'Nút đăng ký, mở popup (dùng chung cho trang kỳ thi)', 'text'], ['home.btnTry', 'Nút làm thử (dùng chung)', 'text'], ['home.checks', 'Ba dòng điểm mạnh', 'list']] },
      { t: 'Ảnh app ở đầu trang', d: 'Ảnh chụp thật từ app, tự chụp lại mỗi khi app đổi. Ảnh học một buổi trên điện thoại có clip quay thật nên tự phát.', f: [['home.imgLaptop', 'Ảnh máy tính', 'img'], ['home.imgPhone', 'Ảnh điện thoại', 'img']] },
      { t: 'SEO trang chủ', d: 'Tiêu đề và mô tả hiện trên Google, Facebook khi chia sẻ link.', f: [['home.seoTitle', 'Tiêu đề trang (khoảng 60 ký tự)', 'text', { max: 70 }], ['home.seoDesc', 'Mô tả (khoảng 155 ký tự)', 'area', { max: 170 }]] }
    ] },
    ...['VSTEP', 'APTIS'].map((ex) => ({ g: 'Trang', id: 'trang-' + ex.toLowerCase(), name: 'Trang ' + ex, icon: ex === 'VSTEP' ? 'cap' : 'globe', prev: ex.toLowerCase() + '/index.html', d: `Trang riêng cho người tìm ${ex}: đầu trang, lời giới thiệu từng khóa, tiêu đề các khối riêng, hỏi đáp riêng. Khối dùng chung (Vì sao bỏ dở, Bên trong app…) sửa ở nhóm Khối nội dung.`, cards: [
      { t: 'Đầu trang', f: [[`exams.${ex}.name`, 'Tên gọi (menu, đường dẫn, thẻ ở trang chủ)', 'text'], [`exams.${ex}.eyebrow`, 'Nhãn nhỏ', 'text'], [`exams.${ex}.h1`, 'Tiêu đề lớn', 'text'], [`exams.${ex}.lead`, 'Lời dẫn', 'area'], [`exams.${ex}.checks`, 'Ba dòng điểm mạnh', 'list']] },
      { t: 'Ảnh app ở đầu trang', f: [[`exams.${ex}.imgLaptop`, 'Ảnh máy tính', 'img'], [`exams.${ex}.imgPhone`, 'Ảnh điện thoại', 'img']] },
      { t: 'Thẻ kỳ thi ở trang chủ', f: [[`exams.${ex}.card`, 'Mô tả ngắn kỳ thi', 'area']] },
      { t: 'Các khóa', d: 'Tên khóa, số buổi, phút mỗi buổi lấy từ app. Ở đây viết lời giới thiệu riêng cho web; khóa mới thêm trong app mà chưa có dòng ở đây vẫn hiện, chỉ thiếu lời giới thiệu.', f: [[`exams.${ex}.coursesH2`, 'Tiêu đề khối Các khóa', 'text'], [`exams.${ex}.coursesP`, 'Lời dẫn', 'area'], [`exams.${ex}.courses`, 'Lời giới thiệu từng khóa', 'items', { title: (x) => courseName(x.id), f: [['id', 'Khóa', 'sel', { options: () => Object.fromEntries(D.courses.filter((c) => c.exam === ex).map((c) => [c.id, c.name])) }], ['out', 'Dòng phụ (đầu ra)', 'text'], ['desc', 'Giới thiệu', 'area'], ['main', 'Khóa nên chọn (viền nổi bật, nút Mở app trỏ tới)', 'sw']], add: { id: '', out: '', desc: '', main: false } }]] },
      { t: 'Chơi thử riêng trang ' + ex, d: 'Trang chủ đã có Chơi thử chung, nên trang ' + ex + ' dùng bộ câu riêng theo dạng đề ' + ex + '. Để trống danh sách câu thì trang này dùng lại câu của trang chủ. Số lượt chơi tính riêng cho trang này. Dạng Sắp xếp câu: ngăn các câu bằng dấu | để sắp thứ tự câu thay vì thứ tự chữ.', f: [[`exams.${ex}.gameH2`, 'Tiêu đề khối Chơi thử trên trang này', 'text'], [`exams.${ex}.gameP`, 'Lời dẫn', 'area'], [`exams.${ex}.game.setNames`, 'Tên các bộ (dòng 1 = Bộ 1…)', 'list'], [`exams.${ex}.game.items`, '', 'items', GAME_ITEM]] },
      { t: 'Tiêu đề khối riêng', f: [[`exams.${ex}.formatH2`, 'Tiêu đề khối Cấu trúc đề', 'text'], [`exams.${ex}.priceH2`, 'Tiêu đề khối Học phí', 'text']] },
      { t: 'Hỏi đáp riêng ' + ex, d: 'Hiện trước các câu hỏi chung.', f: [[`exams.${ex}.faq`, '', 'items', { title: (x) => x.q, f: FAQ_F, add: { q: '', a: '' } }]] },
      { t: 'SEO trang ' + ex, f: [[`exams.${ex}.seoTitle`, 'Tiêu đề trang', 'text', { max: 70 }], [`exams.${ex}.seoDesc`, 'Mô tả', 'area', { max: 170 }]] }
    ] })),

    { g: 'Khối nội dung', id: 'dan-buoc', name: 'Học từng bước, Mentor', icon: 'guide', prev: 'index.html', at: 'dan-buoc', cards: [secCard('dan-buoc', 'Khối Học từng bước', 'Ngay sau Chơi thử, ở trang chủ và trang kỳ thi: app dẫn học từng bước, không phải mò mẫm. Chỉ ghi điều app đang làm được.', [['guideSteps', 'Các bước', 'items', { title: (x) => x.h, f: [['h', 'Tiêu đề', 'text'], ['p', 'Nội dung', 'area'], ['icon', 'Icon', 'icon'], ['tone', 'Màu icon', 'sel', { options: () => TONES }]], add: { h: '', p: '', icon: 'check', tone: '' } }]]), secCard('mentor-them', 'Khối Mentor', 'Đặt ngay sau Học phí, cùng kiểu các khối tính năng (chữ + hình bé). Điểm nhấn là gói Trọn bộ + Mentor (tên, giá lấy từ app). Bảng giá Mentor lẻ và chấm Mock chỉ bán trong app nên không đưa lên web. Chỉ ghi đúng việc Mentor làm: hỏi bài, chữa bài ngắn.', [['mentorCard.tag', 'Nhãn nhỏ', 'text'], ['mentorCard.h', 'Tiêu đề', 'text'], ['mentorCard.p', 'Lời giới thiệu', 'area'], ['mentorCard.points', 'Lợi ích (mỗi dòng một ý)', 'list'], ['mentorCard.chip1', 'Nhãn nổi trên hình 1', 'text'], ['mentorCard.chip2', 'Nhãn nổi trên hình 2', 'text'], ['mentorCard.offerSub', 'Dòng phụ dưới tên gói', 'text'], ['mentorCard.btn', 'Nút (mở popup, chọn sẵn Trọn bộ + Mentor)', 'text']])] },
    { g: 'Khối nội dung', id: 'chon-ky-thi', name: 'Chọn kỳ thi', icon: 'grid', prev: 'index.html', at: 'chon-ky-thi', cards: [secCard('chon-ky-thi', 'Khối Chọn kỳ thi (trang chủ)', 'Hai thẻ VSTEP và APTIS. Bấm thẻ là sang trang kỳ thi, mở thẳng tới danh sách khóa (không phải xem lại đầu trang). Mô tả từng kỳ thi sửa ở Trang VSTEP, Trang APTIS.', [['sections.chon-ky-thi.go', 'Chữ cuối thẻ ({ex} = tên kỳ thi)', 'text'], ['sections.chon-ky-thi.help', 'Dòng cho người chưa chọn được (để trống để ẩn)', 'text'], ['sections.chon-ky-thi.helpBtn', 'Chữ liên kết mở popup đăng ký', 'text']])] },
    { g: 'Khối nội dung', id: 'van-de', name: 'Vì sao hay bỏ dở', icon: 'target', prev: 'index.html', at: 'van-de', cards: [secCard('van-de', 'Khối Vì sao hay bỏ dở', 'Bốn chuyện người tự học hay vướng, bấm thẻ là cuộn tới tính năng giải quyết chuyện đó.', [['sections.van-de.go', 'Chữ cuối thẻ', 'text'], ['sections.van-de.back', 'Nút quay lại (hiện sau khi bấm thẻ)', 'text'], ['pains', 'Các thẻ', 'items', { title: (x) => x.h, f: [['h', 'Tiêu đề', 'text'], ['p', 'Nội dung', 'area'], ['icon', 'Icon', 'icon'], ['tone', 'Màu icon', 'sel', { options: () => TONES }], ['link', 'Bấm thẻ cuộn tới', 'sel', { options: () => ANCHORS() }]], add: { h: '', p: '', icon: 'check', tone: '', link: '#hoc-phi' } }]])] },
    { g: 'Khối nội dung', id: 'xem-app', name: 'Bên trong app', icon: 'play', prev: 'index.html', at: 'xem-app', cards: [secCard('xem-app', 'Khối Bên trong app', 'Ba clip quay thật trong app (tự quay lại mỗi khi app đổi). Ở đây sửa chữ trên ba nút chọn clip.', [['demos', 'Ba nút chọn clip', 'items', { title: (x) => x.t, fixed: true, f: [['t', 'Tiêu đề', 'text'], ['d', 'Mô tả', 'area']] }]])] },
    { g: 'Khối nội dung', id: 'lam-thu', name: 'Chơi thử', icon: 'play', prev: 'index.html', at: 'lam-thu', cards: [secCard('lam-thu', 'Khối Chơi thử', 'Một phần học mini ngay đầu trang, chơi trong khoảng 30 giây: nối cặp, sắp xếp câu, chọn đáp án, đúng sai, lật thẻ, có tim, XP, combo và bé phản ứng như trong app. Điểm XP, thưởng combo, số tim theo quy tắc của app. Chia câu thành nhiều bộ (mỗi bộ 4 đến 6 câu), câu dễ, mở đầu bằng Nối cặp cho bắt mắt, nội dung đúng với tên bộ, để người xem thấy vui chứ không phải đi thi.'), { t: 'Các câu', f: [['game.pickLabel', 'Nhãn phần chọn bộ', 'text'], ['game.setNames', 'Tên các bộ (dòng 1 = Bộ 1, dòng 2 = Bộ 2…)', 'list'], ['game.flipAsk', 'Lời dặn chung trên thẻ lật', 'text'], ['game.matchAsk', 'Lời dặn chung câu Nối cặp', 'text'], ['game.orderAsk', 'Lời dặn chung câu Sắp xếp câu', 'text'], ['game.items', '', 'items', GAME_ITEM]] }, { t: 'Màn ăn mừng khi xong', f: [['game.endTitle', 'Tiêu đề', 'text'], ['game.endText', 'Lời mời', 'area'], ['game.btnLead', 'Nút đăng ký (mở popup)', 'text'], ['game.btnApp', 'Nút mở app', 'text'], ['game.againLeft', 'Nút chơi bộ khác ({left} = số lượt còn lại)', 'text']] }, { t: 'Giới hạn lượt chơi thử', d: 'Mỗi lượt là một bộ câu; bấm chơi lại là sang bộ kế tiếp, hết bộ thì quay lại bộ 1. Lượt được đếm khi người xem trả lời câu đầu của bộ, lưu trên máy của họ. Khung xem trước trong quản trị không bị giới hạn.', f: [['game.maxPlays', 'Số lượt tối đa mỗi người', 'sel', { num: true, options: () => ({ 1: '1 lượt', 2: '2 lượt', 3: '3 lượt', 4: '4 lượt', 5: '5 lượt', 6: '6 lượt', 8: '8 lượt', 10: '10 lượt' }) }], ['game.outTitle', 'Tiêu đề khi hết lượt', 'text'], ['game.outText', 'Lời mời khi hết lượt ({max} = số lượt tối đa)', 'area']] }] },
    { g: 'Khối nội dung', id: 'tinh-nang', name: 'Một buổi học', icon: 'book', prev: 'index.html', at: 'tinh-nang', cards: [secCard('tinh-nang', 'Khối Một buổi học', 'Năm phần của một buổi. Trên trang kỳ thi, phần cuối tự đổi thành tên kỳ thi.', [['sections.tinh-nang.eyebrowExam', 'Nhãn nhỏ trên trang kỳ thi', 'text'], ['sections.tinh-nang.pExam', 'Lời dẫn trên trang kỳ thi', 'area'], ['steps', 'Năm phần', 'items', { title: (x) => x.b, f: [['b', 'Tên phần', 'text'], ['s', 'Mô tả', 'text']], add: { b: '', s: '' } }]])] },
    { g: 'Khối nội dung', id: 'chi-tiet', name: 'Tính năng chi tiết', icon: 'layers', prev: 'index.html', at: 'buoi-hoc', cards: [{ t: 'Khối Tính năng chi tiết', d: 'Các khối chữ và ảnh xen kẽ: học một buổi, sổ câu sai, lộ trình, thi thử, học như chơi. Thẻ nào có bản cho APTIS thì trang APTIS dùng bản đó.', on: 'sections.chi-tiet.on', f: [['feats', '', 'items', { title: (x) => x.h3, f: [['on', 'Hiện khối này', 'sw'], ['eyebrow', 'Nhãn nhỏ', 'text'], ['h3', 'Tiêu đề', 'text'], ['p', 'Nội dung', 'area'], ['items', 'Các dòng đánh dấu', 'list'], ['img', 'Ảnh app', 'img'], ['alt', 'Mô tả ảnh (cho người khiếm thị, Google)', 'text'], ['chips', 'Hai chú thích nổi quanh ảnh', 'list'], ['h3Aptis', 'Tiêu đề trên trang APTIS (trống = như trên)', 'text'], ['pAptis', 'Nội dung trên trang APTIS', 'area'], ['itemsAptis', 'Các dòng trên trang APTIS', 'list'], ['imgAptis', 'Ảnh trên trang APTIS', 'img']], add: { id: '', on: true, eyebrow: '', h3: '', p: '', items: [], img: 'may-tinh/trang-chu', alt: '', chips: [] } }]] }] },
    { g: 'Khối nội dung', id: 'tien-ich', name: 'Tiện ích', icon: 'sparkle', prev: 'index.html', at: 'tien-ich', cards: [secCard('tien-ich', 'Khối Tiện ích', 'Các thẻ nhỏ, xếp 3 cột trên máy tính (nên để số thẻ chia hết cho 3).', [['minis', 'Các thẻ', 'items', { title: (x) => x.h, f: [['h', 'Tiêu đề', 'text'], ['p', 'Nội dung', 'area'], ['icon', 'Icon', 'icon'], ['tone', 'Màu icon', 'sel', { options: () => TONES }]], add: { h: '', p: '', icon: 'check', tone: '' } }]])] },
    { g: 'Khối nội dung', id: 'be-dong-hanh', name: 'Bạn đồng hành', icon: 'user', prev: 'index.html', at: 'be-dong-hanh', cards: [secCard('be-dong-hanh', 'Khối Bạn đồng hành', 'Tên, tính cách, câu thoại và hình các bé lấy từ app (admin app › Bạn đồng hành). Bé hiện đầu tiên chọn ở Cài đặt › Bé và giao diện.', [['sections.be-dong-hanh.note', 'Dòng ghi chú cuối khối', 'area']])] },
    { g: 'Khối nội dung', id: 'khoa-hoc', name: 'Các khóa, cấu trúc đề', icon: 'cards', prev: 'vstep/index.html', at: 'khoa-hoc', cards: [secCard('khoa-hoc', 'Khối Các khóa (trang kỳ thi)', 'Tiêu đề và lời dẫn riêng từng kỳ thi sửa ở Trang VSTEP, Trang APTIS.', [['sections.khoa-hoc.link', 'Chữ liên kết trên thẻ khóa (mở popup, chọn sẵn Khóa lẻ của khóa đó)', 'text'], ['sections.khoa-hoc.alt', 'Dòng gợi ý kỳ thi còn lại ({other} = VSTEP hoặc APTIS, để trống để ẩn)', 'text'], ['sections.khoa-hoc.altGo', 'Chữ liên kết sang kỳ thi còn lại', 'text']], { skip: ['h2', 'p'] }), secCard('cau-truc-de', 'Khối Cấu trúc đề (trang kỳ thi)', 'Bảng cấu trúc đề lấy từ app (admin app › Thông tin kỳ thi).', [], { skip: ['h2'] }), secCard('quy-doi', 'Khối Quy đổi điểm (trang VSTEP)', 'Bảng quy đổi lấy từ app (admin app › Cài đặt app).', [['sections.quy-doi.foot', 'Ghi chú cuối bảng', 'area']])] },
    { g: 'Khối nội dung', id: 'hoc-vien', name: 'Cảm nhận học viên', icon: 'quote', prev: 'index.html', at: 'hoc-vien', cards: [secCard('hoc-vien', 'Khối Cảm nhận học viên', 'Đang trống: dữ liệu mẫu đã xóa để làm lại sau. Thêm thẻ ở mục Các thẻ cảm nhận bên dưới, rồi bật khối ở công tắc trên cùng. Khối hiện ngay trước Học phí. Chỉ dùng lời thật của học viên thật, giữ nguyên ý; ghi đúng khóa học viên đã học (IELTS, VSTEP, APTIS). Khi có học viên dùng app, thêm thẻ mới lên đầu và tắt dần thẻ cũ.', [['sections.hoc-vien.note', 'Ghi chú nguồn dưới các thẻ', 'text'], ['reviewsSource', 'Link nguồn chung (để trống để ẩn)', 'text', { mono: true }], ['reviews', 'Các thẻ cảm nhận', 'items', { title: (x) => x.name + (x.score ? ' · ' + x.score : ''), f: [['on', 'Hiện thẻ này', 'sw'], ['name', 'Họ tên', 'text'], ['info', 'Dòng phụ (học sinh, sinh viên, người đi làm…)', 'text'], ['score', 'Kết quả (ví dụ VSTEP B1, APTIS B2, IELTS 7.0)', 'text'], ['exam', 'Hiện ở trang', 'sel', { options: () => ({ '': 'Mọi trang', VSTEP: 'Trang chủ và trang VSTEP', APTIS: 'Trang chủ và trang APTIS' }) }], ['quote', 'Lời học viên', 'area'], ['photo', 'Ảnh (link https hoặc assets/img/…, để trống dùng chữ cái đầu tên)', 'text', { mono: true }], ['link', 'Link bài gốc (Facebook, TikTok…)', 'text', { mono: true }]], add: { on: true, name: '', info: '', score: '', quote: '', photo: '', link: '' } }]])] },
    { g: 'Khối nội dung', id: 'lap-lo-trinh', name: 'Lập lộ trình', icon: 'clock', prev: 'index.html', at: 'lap-lo-trinh', cards: [secCard('lap-lo-trinh', 'Khối Lập lộ trình thử', 'Công cụ tính khóa nên học, số buổi, số tuần từ đúng số buổi của khóa trong app.', [['sections.lap-lo-trinh.pickLabel', 'Nhãn ô Gói gợi ý (lộ trình từ 2 khóa gợi ý Trọn bộ, 1 khóa gợi ý Khóa lẻ đủ hạn tới ngày thi)', 'text'], ['sections.lap-lo-trinh.note', 'Ghi chú dưới kết quả', 'area'], ['sections.lap-lo-trinh.btn', 'Nút gửi lộ trình', 'text']])] },
    { g: 'Khối nội dung', id: 'hoc-phi', name: 'Học phí', icon: 'wallet', prev: 'index.html', at: 'hoc-phi', cards: [secCard('hoc-phi', 'Khối Học phí', 'Ba thẻ theo cách bán của app: Khóa lẻ, Trọn bộ (nổi bật), Trọn bộ + Mentor, và nút Chưa chắc, cần tư vấn. Tên gói, giá, thời hạn, Early bird lấy từ app (admin app › Gói & giá). Ở đây sửa chữ quyền lợi và nút. {kythi} = kỳ thi của trang, {n} = số khóa trong lộ trình.', [['sections.hoc-phi.pExam', 'Lời dẫn trên trang kỳ thi', 'area'], ['sections.hoc-phi.bestTag', 'Nhãn thẻ Trọn bộ', 'text'], ['sections.hoc-phi.leItems', 'Quyền lợi Khóa lẻ', 'list'], ['sections.hoc-phi.leBtn', 'Nút Khóa lẻ', 'text'], ['sections.hoc-phi.fullItems', 'Quyền lợi Trọn bộ', 'list'], ['sections.hoc-phi.fullBtn', 'Nút Trọn bộ', 'text'], ['sections.hoc-phi.fullmItems', 'Quyền lợi Trọn bộ + Mentor', 'list'], ['sections.hoc-phi.fullmBtn', 'Nút Trọn bộ + Mentor', 'text'], ['sections.hoc-phi.tvAsk', 'Câu hỏi cạnh nút tư vấn', 'text'], ['sections.hoc-phi.tvBtn', 'Nút tư vấn', 'text'], ['sections.hoc-phi.note', 'Ghi chú dưới bảng giá', 'area']])] },
    { g: 'Khối nội dung', id: 'module', name: 'Module mua thêm', icon: 'cart', prev: 'index.html', at: 'module', cards: [secCard('module', 'Khối Module mua thêm', 'Tên, mô tả, giá, số bài dùng thử của từng module lấy từ app (admin app › Module).', [['sections.module.note', 'Ghi chú dưới các module ({discount} = mức giảm khi mua từ 2 module, lấy từ app)', 'area']])] },
    { g: 'Khối nội dung', id: 'hoi-dap', name: 'Hỏi đáp', icon: 'help', prev: 'index.html', at: 'hoi-dap', cards: [secCard('hoi-dap', 'Khối Hỏi đáp', 'Câu hỏi chung hiện ở mọi trang (trang kỳ thi thêm câu hỏi riêng trước). Câu hỏi và trả lời cũng được Google đọc để hiện ngay trên kết quả tìm kiếm.', [['sections.hoi-dap.h2Exam', 'Tiêu đề trên trang kỳ thi', 'text'], ['faq', 'Câu hỏi chung', 'items', { title: (x) => x.q, f: FAQ_F.concat([['homeOnly', 'Chỉ hiện ở trang chủ', 'sw']]), add: { q: '', a: '' } }]], { skip: ['p'] })] },
    { g: 'Khối nội dung', id: 'dang-ky', name: 'Đăng ký tư vấn', icon: 'chat', prev: 'index.html', at: 'dang-ky', cards: [secCard('dang-ky', 'Khối Đăng ký tư vấn (cuối trang)', 'Hotline, email lấy từ app (admin app › Thông tin trung tâm). Khối uy tín trung tâm thay cho danh sách cơ sở: {branches} = số cơ sở trong app, liên kết dẫn tới website trung tâm.', [['sections.dang-ky.trustLabel', 'Uy tín: nhãn nhỏ', 'text'], ['sections.dang-ky.trustTitle', 'Uy tín: dòng chính (để trống để ẩn)', 'text'], ['sections.dang-ky.trustText', 'Uy tín: lời giải thích', 'area'], ['sections.dang-ky.trustLink', 'Uy tín: chữ liên kết website (để trống để ẩn)', 'text'], ['sections.dang-ky.say', 'Câu bé nói', 'text'], ['sections.dang-ky.appLink', 'Liên kết mở app (để trống để ẩn)', 'text']]), { t: 'Popup đăng ký', d: 'Bật tại chỗ khi bấm nút đăng ký ở đầu trang, menu, thẻ học phí, chơi thử, lập lộ trình. Theo cách bán của app: 1) Bạn thi gì  2) Một khóa / Cả lộ trình / Chưa chắc  3) Khóa và thời hạn, hoặc có thêm Mentor. Khung giữ cố định, đổi lựa chọn không nhảy. Tên gói, giá, quà tặng lấy từ app.', f: [['leadPop.badge', 'Nhãn nhỏ', 'text'], ['leadPop.title', 'Tiêu đề', 'text'], ['leadPop.sub', 'Lời dẫn', 'area'], ['leadPop.q1', 'Câu 1 (kỳ thi)', 'text'], ['leadPop.q2', 'Câu 2', 'text'], ['leadPop.kindLe', 'Câu 2: chữ Một khóa', 'text'], ['leadPop.kindFull', 'Câu 2: chữ Cả lộ trình', 'text'], ['leadPop.kindFullTag', 'Câu 2: chú thích ngôi sao gợi ý trên nút Cả lộ trình (hiện khi rê chuột, đọc cho trình đọc màn hình)', 'text'], ['leadPop.kindTv', 'Câu 2: chữ Chưa chắc', 'text'], ['leadPop.courseLabel', 'Một khóa: câu chọn khóa', 'text'], ['leadPop.termLabel', 'Một khóa: nhãn thời hạn', 'text'], ['leadPop.leNote', 'Một khóa: ghi chú', 'area'], ['leadPop.q3', 'Cả lộ trình: câu hỏi Mentor', 'text'], ['leadPop.mNo', 'Cả lộ trình: chữ Không thêm Mentor', 'text'], ['leadPop.mYes', 'Cả lộ trình: chữ Có Mentor ({m} = số tháng)', 'text'], ['leadPop.incLabel', 'Cả lộ trình: nhãn trước các khóa (khóa lấy từ lộ trình của app)', 'text'], ['leadPop.incTerm', 'Cả lộ trình: thời hạn ({thang} = số tháng)', 'text'], ['leadPop.fullGift', 'Cả lộ trình: dòng quà tặng', 'text'], ['leadPop.fullNote', 'Cả lộ trình: ghi chú', 'area'], ['leadPop.cartLe', 'Dòng tổng Khóa lẻ ({khoa}, {thang})', 'text'], ['leadPop.cartFull', 'Dòng tổng Trọn bộ ({goi}, {n} = số khóa, {thang})', 'text'], ['leadPop.codeAsk', 'Mã giới thiệu: chữ mở ô nhập (mã, % giảm lấy từ admin app › Mã giới thiệu)', 'text'], ['leadPop.codePh', 'Mã giới thiệu: gợi ý trong ô', 'text'], ['leadPop.codeBtn', 'Mã giới thiệu: nút áp dụng', 'text'], ['leadPop.codeX', 'Mã giới thiệu: nút bỏ mã', 'text'], ['leadPop.codeReason', 'Lý do giảm khi có mã ({code}, {tien} = số tiền giảm)', 'text'], ['leadPop.ebReason', 'Lý do giảm khi Early bird ({label}, {left} = thời gian còn lại)', 'text'], ['leadPop.codeNo', 'Có mã nhưng đơn đã 0đ', 'text'], ['leadPop.codeEmpty', 'Báo lỗi: chưa nhập mã', 'text'], ['leadPop.codeBad', 'Báo lỗi: mã sai', 'text'], ['leadPop.codeOffMsg', 'Báo lỗi: mã đang tắt', 'text'], ['leadPop.codeExp', 'Báo lỗi: mã hết hạn', 'text'], ['leadPop.noteLabel', 'Nhãn ô ghi chú', 'text'], ['leadPop.tvTitle', 'Chưa chắc: tên ở dòng tổng (trống = chữ Được tư vấn trước của app)', 'text'], ['leadPop.tvSub', 'Chưa chắc: dòng phụ (trống = chữ của app)', 'text'], ['leadPop.tvIntro', 'Chưa chắc: lời mời (trống = chữ của app)', 'text'], ['leadPop.tvNotePh', 'Gợi ý trong ô ghi chú (trống = chữ của app)', 'text'], ['leadPop.tvOk', 'Chưa chắc: nút gửi (trống = chữ của app)', 'text'], ['leadPop.tvDoneTitle', 'Chưa chắc: tiêu đề khi gửi xong (trống = chữ của app)', 'text'], ['leadPop.tvDoneText', 'Chưa chắc: lời khi gửi xong (trống = chữ của app)', 'text'], ['leadPop.btn', 'Nút gửi khi chọn gói', 'text'], ['leadPop.moreLabel', 'Nhắc cuộn khi popup còn nội dung bên dưới', 'text'], ['leadPop.or', 'Dòng mời nhắn Zalo, gọi', 'text']] }, { t: 'Form đăng ký', d: 'Nơi nhận form chỉnh ở Cài đặt › Liên kết và form.', f: [['leadForm.title', 'Tiêu đề form', 'text'], ['leadForm.sub', 'Lời dẫn', 'area'], ['leadForm.whenLabel', 'Nhãn ô Dự kiến thi', 'text'], ['leadForm.whenOptions', 'Các lựa chọn Dự kiến thi (mỗi dòng một lựa chọn, để trống để ẩn ô)', 'list'], ['leadForm.notePlaceholder', 'Gợi ý trong ô ghi chú', 'text'], ['leadForm.agree', 'Dòng đồng ý ({privacy} = link chính sách bảo mật)', 'text'], ['leadForm.btn', 'Nút gửi', 'text'], ['leadForm.thanks', 'Lời cảm ơn khi gửi xong', 'area'], ['leadForm.zaloDone', 'Hướng dẫn khi form chép nội dung sang Zalo', 'area']] }] },

    { g: 'Cài đặt', id: 'be-giao-dien', name: 'Bé và giao diện', icon: 'image', prev: 'index.html', d: 'Bé mặc định quyết định màu nhấn, họa tiết nền và câu thoại khi người xem mở web lần đầu. Người xem vẫn bấm chọn bé khác ở khối Bạn đồng hành.', cards: [
      { t: 'Bé mặc định', f: [['settings.buddy', '', 'buddy'], ['settings.rememberBuddy', 'Nhớ bé người xem đã chọn cho lần sau (lưu trên máy họ)', 'sw']] }
    ] },
    { g: 'Cài đặt', id: 'menu', name: 'Menu và chân trang', icon: 'grid', prev: 'index.html', cards: [
      { t: 'Menu', d: 'Trang VSTEP, APTIS là trang riêng. Lập lộ trình, Học phí, Hỏi đáp là mục nhảy tới khối trên trang đang xem, có vạch ngăn với nhóm trang; tự ẩn khi tắt khối tương ứng.', f: [['nav.vstep', 'Trang VSTEP', 'text'], ['nav.aptis', 'Trang APTIS', 'text'], ['nav.jumpLabel', 'Nhãn nhóm mục nhảy (menu điện thoại)', 'text'], ['nav.planner', 'Lập lộ trình', 'text'], ['nav.price', 'Học phí', 'text'], ['nav.faq', 'Hỏi đáp', 'text'], ['nav.cta', 'Nút trên cùng (mở popup đăng ký)', 'text']] },
      { t: 'Nút liên hệ nổi (góc phải, mọi trang)', d: 'Bấm mở bảng các kênh. Kiểu Đăng ký mở popup đăng ký; Zalo, Gọi dùng số hotline trong app; Messenger, Liên kết khác dùng đường dẫn bên dưới. Nút tự ẩn khi người xem đang ở form đăng ký cuối trang.', on: 'contactFab.on', f: [['contactFab.label', 'Chữ trên nút (máy tính)', 'text'], ['contactFab.title', 'Lời chào', 'text'], ['contactFab.sub', 'Dòng phụ (giờ trực…)', 'text'], ['contactFab.items', 'Các kênh', 'items', { title: (x) => x.h, f: [['on', 'Hiện kênh này', 'sw'], ['t', 'Kiểu', 'sel', { options: () => ({ pop: 'Đăng ký (mở popup)', zalo: 'Zalo', messenger: 'Messenger', call: 'Gọi điện', link: 'Liên kết khác' }) }], ['h', 'Tiêu đề', 'text'], ['s', 'Dòng phụ ({hotline} = số hotline)', 'text'], ['href', 'Đường dẫn (Messenger, Liên kết khác)', 'text', { mono: true, when: (x) => x.t === 'messenger' || x.t === 'link' }]], add: { on: true, t: 'link', h: '', s: '', href: '' } }]] },
      { t: 'Chân trang', f: [['footer.about', 'Giới thiệu ngắn', 'area'], ['footer.legal', 'Ghi chú pháp lý', 'area']] }
    ] },
    { g: 'Cài đặt', id: 'lien-ket', name: 'Liên kết và form', icon: 'link', cards: [
      { t: 'Liên kết', f: [['settings.adminLink', 'Hiện bánh răng vào Quản trị web ở góc phải menu (tắt khi không cần)', 'sw'], ['settings.appUrl', 'Đường dẫn app học', 'text', { mono: true }], ['settings.zalo', 'Link Zalo ({hotline} = số hotline trong app)', 'text', { mono: true }]] },
      { t: 'Nơi nhận form Đăng ký tư vấn', d: 'Để trống: form chép sẵn nội dung rồi mở Zalo để người học dán và gửi. Có địa chỉ: mỗi lượt đăng ký thành một dòng trong Google Sheet (hướng dẫn ở README, mục Form đăng ký tư vấn). Chính sách bảo mật tự viết lại theo cài đặt này.', f: [['leadForm.endpoint', 'Địa chỉ nhận form (…/exec của Google Apps Script, hoặc Formspree)', 'text', { mono: true }]] },
      { t: 'Tên miền', d: 'Điền tên miền riêng (ví dụ thetutors.edu.vn, không có https://) khi đã trỏ tên miền về GitHub Pages; để trống là chạy trên địa chỉ GitHub. Canonical, sitemap, ảnh chia sẻ tự đổi theo.', f: [['settings.domain', 'Tên miền riêng', 'text', { mono: true }], ['settings.githubPagesUrl', 'Địa chỉ GitHub Pages', 'text', { mono: true }], ['settings.siteName', 'Tên trang (hiện khi chia sẻ link)', 'text']] }
    ] },
    { g: 'Cài đặt', id: 'do-luong', name: 'Đo lường quảng cáo', icon: 'chart', cards: [
      { t: 'Mã đo lường', d: 'Để trống thì không tải gì, không đặt cookie. Điền mã là trang tự gắn và tự ghi sự kiện khi bấm Zalo, gọi điện, mở app, gửi form. Chính sách bảo mật tự liệt kê công cụ đang dùng.', f: [['analytics.ga4', 'Google Analytics 4 (G-XXXXXXXXXX)', 'text', { mono: true }], ['analytics.googleAds', 'Google Ads (AW-123456789)', 'text', { mono: true }], ['analytics.googleAdsLead', 'Nhãn chuyển đổi Google Ads (AW-123456789/AbCdEf)', 'text', { mono: true }], ['analytics.metaPixel', 'Meta Pixel (Facebook)', 'text', { mono: true }], ['analytics.tiktokPixel', 'TikTok Pixel', 'text', { mono: true }]] }
    ] },
    { g: 'Cài đặt', id: 'early-bird', name: 'Early bird', icon: 'sparkle', prev: 'index.html', d: 'Ưu đãi có giờ: trong khung giờ, web hiện dải đếm ngược dưới menu, gạch giá ở Học phí và Lập lộ trình tính theo giá ưu đãi; hết giờ tự ẩn. Giờ tính theo giờ Việt Nam.', cards: [
      { t: 'Lấy giờ và giá từ đâu', d: 'Theo app (nên dùng): giờ, giá đúng như admin app › Gói & giá › Early bird, người học bấm mua trong app thấy đúng giá trên web; bật trong admin app là web hiện ngay. Web tự đặt: chỉ dùng cho đợt ưu đãi chốt qua tư vấn (Zalo, hotline), vì app vẫn bán theo giá của app. Tắt trên web: app vẫn chạy ưu đãi, web không nhắc.', f: [['earlyWeb.mode', 'Chế độ', 'sel', { options: () => ({ app: 'Theo app', web: 'Web tự đặt', off: 'Tắt trên web' }) }]] },
      { t: 'Giờ và giá khi Web tự đặt', d: 'Chỉ dùng khi chọn Web tự đặt. Để trống ngày bắt đầu là không chạy.', f: [['earlyWeb.start', 'Bắt đầu (năm-tháng-ngày giờ:phút, ví dụ 2027-01-05 08:00)', 'text', { mono: true }], ['earlyWeb.hours', 'Kéo dài (giờ)', 'text', { mono: true }], ['earlyWeb.price', 'Giá ưu đãi mỗi khóa (đồng, 0 = miễn phí)', 'text', { mono: true }]] },
      { t: 'Chữ hiển thị', d: 'Để trống ô nào thì dùng chữ của app ô đó. {gia} = giá Khóa lẻ ưu đãi, {giatb} = giá Trọn bộ ưu đãi, {gio} = số giờ.', f: [['earlyWeb.label', 'Nhãn nhỏ (ví dụ Early bird)', 'text'], ['earlyWeb.title', 'Dòng chính', 'text'], ['earlyWeb.text', 'Lời giải thích', 'area'], ['earlyWeb.btn', 'Nút ở Học phí', 'text']] }
    ] },
    { g: 'Lấy từ app', id: 'tu-app', name: 'Giá, Early bird, liên hệ', icon: 'bank', view: () => fromApp() }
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
  const fieldHtml = (path, label, type, x = {}) => {
    const v = get(W, path), id = 'f-' + path.replace(/[^\w-]/g, '_');
    const lab = label ? `<label for="${id}">${esc(label)}${x.max ? ` <small data-len="${id}">${String(v || '').length}/${x.max}</small>` : ''}</label>` : '';
    const d = `id="${id}" data-p="${esc(path)}"`;
    if (type === 'sw') return `<div class="ad-f sw"><label class="ad-sw"><input type="checkbox" ${d} ${v !== false ? 'checked' : ''}><i></i><span>${esc(label)}</span></label></div>`;
    if (type === 'area') return `<div class="ad-f">${lab}<textarea class="ad-in ad-ta" rows="3" ${d}>${esc(v)}</textarea>${x.hint ? `<span class="ad-hint">${esc(x.hint)}</span>` : ''}</div>`;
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
    return `<div class="ad-f${x.wide ? ' wide' : ''}">${lab}<input class="ad-in${x.mono ? ' mono' : ''}" ${d} value="${esc(v)}"${x.mono ? ' spellcheck="false"' : ''}>${x.hint ? `<span class="ad-hint">${esc(x.hint)}</span>` : ''}</div>`;
  };
  const itemsHtml = (path, label, x) => {
    const L = get(W, path) || [];
    return `<div class="ad-f wide">${label ? `<label>${esc(label)} <small>${L.length} mục</small></label>` : ''}<div class="wa-items">${L.map((it, i) => `<details class="ad-grp wa-it" data-item="${esc(path)}.${i}"${L.length < 4 ? ' open' : ''}><summary><b>${esc(String(x.title(it) || '').replace(/\*|\[|\]\([^)]*\)/g, '') || 'Mục mới')}</b>${it.on === false ? '<span class="ad-tag">Đang ẩn</span>' : ''}<span class="wa-acts">${x.fixed ? '' : `<button type="button" class="ad-ib" data-a="up" data-p="${esc(path)}" data-i="${i}" aria-label="Lên trên" ${i ? '' : 'disabled'}>${ic('up', 16)}</button><button type="button" class="ad-ib" data-a="down" data-p="${esc(path)}" data-i="${i}" aria-label="Xuống dưới" ${i < L.length - 1 ? '' : 'disabled'}>${ic('down', 16)}</button><button type="button" class="ad-ib danger" data-a="del" data-p="${esc(path)}" data-i="${i}" aria-label="Xóa">${ic('trash', 16)}</button>`}</span></summary><div class="ad-grid">${x.f.filter((f) => !(f[3] && f[3].when) || f[3].when(it)).map(([k, l, t, xx]) => fieldHtml(`${path}.${i}.${k}`, l, t, xx || {})).join('')}</div></details>`).join('')}</div>${x.fixed ? '' : `<div class="ad-row"><button type="button" class="ad-btn sm" data-a="add" data-p="${esc(path)}">${ic('plus', 16)} Thêm</button></div>`}</div>`;
  };
  const cardHtml = (c) => `<section class="ad-card"><div class="ad-ch"><h2>${esc(c.t)}</h2>${c.on ? `<label class="ad-sw"><input type="checkbox" data-p="${esc(c.on)}" ${get(W, c.on) !== false ? 'checked' : ''}><i></i><span>${get(W, c.on) !== false ? 'Đang hiện' : 'Đang ẩn'}</span></label>` : ''}</div>${c.d ? `<p class="ad-help" style="margin:-4px 0 12px">${esc(c.d)}</p>` : ''}<div class="ad-grid">${c.f.map(([p, l, t, x]) => (t === 'items' ? itemsHtml(p, l, x) : fieldHtml(p, l, t, x || {}))).join('')}</div></section>`;

  /* ---------- Các trang riêng ---------- */
  function overview() {
    const ch = changed(), secs = Object.entries(W.sections || {}), off = secs.filter(([, s]) => s.on === false);
    const site = (W.settings.domain ? 'https://' + W.settings.domain + '/' : W.settings.githubPagesUrl);
    return `<div class="ad-ph"><div><h1>Quản trị website giới thiệu</h1><p class="ad-mute">Website bán app: trang chủ, trang VSTEP, trang APTIS. Sửa chữ, bật tắt khối, đổi ảnh, bé mặc định ngay ở đây; khung bên phải là trang thật, bấm vào chữ nào là mở đúng ô sửa chữ đó.</p></div><a class="ad-btn" href="${esc(site)}" target="_blank" rel="noopener">${ic('ext', 16)} Xem web đang chạy</a></div>
      ${stale ? `<section class="ad-card wa-warn"><h2>Bản đang chạy đã đổi từ lúc soạn nháp</h2><p class="ad-help">Có người vừa xuất bản bản khác. Bản nháp trên máy này vẫn giữ nguyên; xuất bản nó sẽ ghi đè bản đang chạy. Nếu không chắc, bấm Bỏ nháp để soạn tiếp từ bản đang chạy.</p><div class="ad-row"><button class="ad-btn" data-a="drop">${ic('undo', 16)} Bỏ nháp</button></div></section>` : ''}
      <div class="ad-stats"><a class="ad-stat" href="#/xuat-ban"><small>Khác bản đang chạy</small><b>${ch.length}</b></a><div class="ad-stat"><small>Khối đang hiện</small><b>${secs.length - off.length}/${secs.length}</b></div><a class="ad-stat" href="#/be-giao-dien"><small>Bé mặc định</small><b>${esc((D.buddies.find((b) => b.id === W.settings.buddy) || {}).name || '')}</b></a><a class="ad-stat" href="#/tu-app"><small>Dữ liệu app cập nhật</small><b>${esc(String(D.syncedAt || '').slice(0, 10).split('-').reverse().join('/'))}</b></a></div>
      <section class="ad-card"><h2>Cách làm</h2><ol class="ad-ol"><li>Chọn mục bên trái (hoặc bấm vào chữ trong khung xem trước), sửa chữ, khung xem trước đổi theo ngay.</li><li>Bấm <b>Lưu thay đổi</b> ở thanh dưới: bản nháp lưu trên máy này.</li><li>Vào <a href="#/xuat-ban">Xuất bản</a>: tải file <code>noi-dung.json</code>, đưa lên GitHub. Khoảng 2 phút sau web đổi theo.</li></ol><p class="ad-help">${esc(VARS_HELP)}</p></section>
      <section class="ad-card"><h2>Lấy từ app, không sửa ở đây</h2><p class="ad-help">Giá các gói, Early bird, hotline, email, cơ sở, tên và số buổi các khóa, bé đồng hành, module, đề làm thử, ảnh và clip app đều lấy từ app mỗi ngày, để web và app không bao giờ lệch nhau. <a href="#/tu-app">Xem và mở admin app</a>.</p></section>
      ${off.length ? `<section class="ad-card"><h2>Khối đang ẩn</h2><ul class="ad-ul">${off.map(([k]) => `<li><span>${esc((byId[k] || PAGES.find((p) => (p.cards || []).some((c) => c.on === `sections.${k}.on`)) || {}).name || k)}</span><a href="#/${esc(pageOf(`sections.${k}.on`) || k)}">Mở</a></li>`).join('')}</ul></section>` : ''}`;
  }
  function publish() {
    const ch = changed(), groups = {};
    ch.forEach((p) => { const id = pageOf(p) || 'khac'; (groups[id] = groups[id] || []).push(p); });
    return `<div class="ad-ph"><div><h1>Xuất bản</h1><p class="ad-mute">Website là trang tĩnh trên GitHub Pages: xuất bản là thay file <code>src/noi-dung.json</code> trong repo, GitHub tự dựng lại trang trong khoảng 2 phút.</p></div></div>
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
      <section class="ad-card"><div class="ad-ch"><h2>Thông tin trung tâm</h2>${lk('thong-tin-trung-tam')}</div><ul class="ad-ul"><li><span>Hotline, Zalo</span><b>${esc(CT.hotline)}</b></li><li><span>Email</span><b>${esc(CT.email)}</b></li><li><span>Cơ sở</span><b>${(CT.branches || []).length}</b></li></ul></section>
      <section class="ad-card"><div class="ad-ch"><h2>Khóa học</h2>${lk('khoa-hoc')}</div><ul class="ad-ul">${D.courses.map((c) => `<li><span>${esc(c.name)}</span><span class="ad-mute">${c.sessions} buổi · ${c.mins || 45} phút</span></li>`).join('')}</ul></section>
      <section class="ad-card"><div class="ad-ch"><h2>Bạn đồng hành, module</h2>${lk('ban-dong-hanh', 'Bạn đồng hành')}${lk('module', 'Module')}</div><p class="ad-help">Tên, tính cách, câu thoại, màu của ba bé và giá, mô tả các module. Bé hiện đầu tiên trên web chọn ở <a href="#/be-giao-dien">Bé và giao diện</a>.</p></section>`;
  }

  /* ---------- Khung trang ---------- */
  const nav = () => { const G = []; PAGES.forEach((p) => { let g = G.find((x) => x[0] === p.g); if (!g) G.push(g = [p.g, []]); g[1].push(p); }); const ch = changed(); return G.map(([g, L]) => `<div class="ad-g"><div class="ad-gh">${esc(g)}</div>${L.map((p) => { const off = (p.cards || []).some((c) => c.on && get(W, c.on) === false); const has = p.id === 'xuat-ban' ? ch.length : 0; return `<a class="ad-ni${p.id === cur ? ' on' : ''}" href="#/${p.id}">${ic(p.icon, 18)}<span>${esc(p.name)}</span>${off ? '<span class="ad-tag">Ẩn</span>' : ''}${has ? `<span class="ad-dot" title="${has} chỗ chưa xuất bản"></span>` : ''}</a>`; }).join('')}</div>`).join(''); };
  const prevPage = () => (byId[cur] && byId[cur].prev) || PV.page;
  const PV = { page: 'index.html', dev: 'd', open: false };
  function shell() {
    const P = byId[cur] || byId['tong-quan'];
    const main = q ? searchView() : P.view ? P.view() : `<div class="ad-ph"><div><h1>${esc(P.name)}</h1>${P.d ? `<p class="ad-mute">${esc(P.d)}</p>` : ''}</div></div>${P.cards.map(cardHtml).join('')}<p class="ad-help">${esc(VARS_HELP)}</p>`;
    return `<aside class="ad-side" id="ad-side"><a class="ad-brand" href="#/tong-quan"><img src="../assets/img/logo.png" alt="The Tutors"><span>Quản trị website</span></a><nav aria-label="Mục quản trị">${nav()}</nav></aside>
      <div class="ad-scrim" data-a="menu"></div>
      <div class="ad-main"><header class="ad-top"><button class="ad-ib ad-menu" data-a="menu" aria-label="Mở menu">${ic('menu', 20)}</button>
        <label class="ad-search">${ic('search', 18)}<input id="ad-q" type="search" placeholder="Tìm chữ trên web…" value="${esc(q)}" autocomplete="off" aria-label="Tìm chữ trên web"></label>
        <button class="ad-btn ghost wa-pvbtn" data-a="pvopen">${ic('eye', 16)} Xem trước</button>
        <a class="ad-btn ghost" href="../" target="_blank" rel="noopener" title="Mở trang chủ web ở thẻ mới">${ic('home', 16)} Xem web</a>
        <a class="ad-btn ghost" href="${esc(W.settings.appUrl)}admin.html" target="_blank" rel="noopener">${ic('ext', 16)} Admin app</a></header>
        <div class="wa-split"><main class="ad-content" id="ad-content">${main}</main>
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
      try { html = render(W, D, { V: DATA.V, today: DATA.today, clips: DATA.clips, edit: true }).pages[PV.page]; } catch (e) { html = `<p style="font:14px sans-serif;padding:20px;color:#b00">Lỗi dựng trang: ${esc(e.message)}</p>`; }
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

  /* ---------- Thông báo nhỏ ---------- */
  function toast(t) { let el = document.getElementById('wa-toast'); if (!el) { el = document.createElement('div'); el.id = 'wa-toast'; el.className = 'wa-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2600); }

  /* ---------- Sự kiện ---------- */
  const valOf = (el) => { if (el.type === 'checkbox') return el.checked; if (el.type === 'radio') return el.value; if (el.hasAttribute('data-list')) return el.value.split('\n').map((s) => s.trim()).filter(Boolean); if (el.hasAttribute('data-num')) return +el.value; return el.value; };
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
  root.addEventListener('change', (e) => {
    const el = e.target;
    if (el.matches('[data-a=import]')) return importFile(el.files[0]);
    if (el.matches('[data-a=pvpage]')) { PV.page = el.value; if (byId[cur]) byId[cur]._prev = el.value; lastHtml = ''; const p = byId[cur]; if (p && p.prev) p.prev = el.value; preview(true); return; }
    if (!el.dataset.p) return;
    if (el.hasAttribute('data-img')) { if (el.value === '__own') { set(W, el.dataset.p, 'assets/img/'); } else set(W, el.dataset.p, el.value); draw(true); markBar(); return; }
    if (el.type === 'checkbox' || el.type === 'radio' || el.tagName === 'SELECT') { set(W, el.dataset.p, valOf(el)); draw(true); markBar(); }
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a],[data-go]'); if (!b) return;
    if (b.dataset.go) { e.preventDefault(); const p = b.dataset.go; q = ''; const id = pageOf(p); cur = id; history.replaceState(null, '', '#/' + id); draw(); goField(p); return; }
    const a = b.dataset.a, p = b.dataset.p, i = +b.dataset.i;
    if (['up', 'down', 'del', 'add'].includes(a)) { e.preventDefault(); const L = get(W, p) || []; if (a === 'del') { if (!confirm('Xóa mục này?')) return; L.splice(i, 1); } if (a === 'up' && i > 0) L.splice(i - 1, 0, L.splice(i, 1)[0]); if (a === 'down' && i < L.length - 1) L.splice(i + 1, 0, L.splice(i, 1)[0]); if (a === 'add') { const spec = OWN_ITEMS[p]; L.push(clone(spec ? spec.add : {})); } set(W, p, L); draw(true); if (a === 'add') { const det = root.querySelector(`[data-item="${CSS.escape(p + '.' + (L.length - 1))}"]`); if (det) { det.open = true; det.scrollIntoView({ block: 'center' }); const f = det.querySelector('input,textarea'); if (f) f.focus(); } } markBar(); preview(); return; }
    if (a === 'save') { saved = clone(W); stale = false; store(); draw(true); toast('Đã lưu nháp trên máy này. Vào Xuất bản để đưa lên web.'); return; }
    if (a === 'revert') { W = clone(saved); draw(true); return; }
    if (a === 'drop') { if (!confirm('Bỏ bản nháp, quay về bản đang chạy trên web?')) return; saved = clone(BASE); W = clone(BASE); stale = false; store(); draw(); return; }
    if (a === 'download') { const blob = new Blob([JSON.stringify(saved, null, 1) + '\n'], { type: 'application/json' }); const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = 'noi-dung.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); toast('Đã tải noi-dung.json. Tiếp theo: đưa file lên thư mục src trên GitHub.'); return; }
    if (a === 'menu') { document.body.classList.toggle('ad-open'); return; }
    if (a === 'pvopen') { PV.open = true; root.querySelector('.wa-pv').classList.add('open'); lastHtml = ''; preview(true); return; }
    if (a === 'pvclose') { PV.open = false; root.querySelector('.wa-pv').classList.remove('open'); return; }
    if (a === 'pvdev') { PV.dev = b.dataset.v; const fr = root.querySelector('.wa-frame'); fr.className = 'wa-frame wa-' + PV.dev; root.querySelectorAll('[data-a=pvdev]').forEach((x) => x.setAttribute('aria-checked', String(x.dataset.v === PV.dev))); fit(); return; }
  });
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
  draw();
  const obs = new MutationObserver(() => fit()); obs.observe(root, { childList: true });
  fit();
})();
