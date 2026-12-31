/* =========================================================
   DỰNG HTML CÁC TRANG (dùng chung cho build.js và trang quản trị /quan-tri/)
   - C: nội dung web (src/noi-dung.json, sửa trong /quan-tri/)
   - D: dữ liệu lấy từ app (src/app-data.json, đồng bộ hằng ngày, KHÔNG sửa tay)
   - env: { V: số phiên bản file, today: 'YYYY-MM-DD', clips: [tên clip có sẵn], edit: true khi xem trước trong quản trị }
   Trả về { 'index.html': '...', 'vstep/index.html': '...', ... }. Không đọc/ghi file, nên chạy được cả trên trình duyệt.
   Chữ trong noi-dung.json:
   - {brand} {courses} {sessions} {practice} {mocks} {mins} {perMonth} {ex} {hotline} {titles} ... tự điền số liệu thật của app
   - **chữ đậm**, *chữ nhấn màu* (tiêu đề lớn), [chữ liên kết](#hoc-phi)
   ========================================================= */
(function (root) {
  /* Landing quảng cáo: 5 mẫu bố cục và chữ mặc định của từng mẫu (dùng chung cho build và Quản trị web: render.LAN_STYLE, render.LAN_DEF) */
  const LAN_STYLE = { nhanh: 'Đăng ký nhanh', 'buoi-hoc': 'Kể một bài học', 'hoc-phi': 'Học phí, so sánh gói', 'ky-thi': 'Tập trung một kỳ thi', 'thi-gap': 'Thi gấp' };
  const LAN_STYLE_D = { nhanh: 'form đăng ký ngay màn đầu, rồi vài điểm mạnh của app', 'buoi-hoc': 'kể từng bước một bài học trong một khung bấm chuyển, mỗi bước một ảnh chụp app', 'hoc-phi': 'thanh trượt chọn số tháng, gói học có gì, giá đủ từng số tháng, tính số tháng cần học', 'ky-thi': 'các khóa, làm thử, học phí, rồi quy đổi điểm (VSTEP) và cấu trúc đề của một kỳ thi', 'thi-gap': 'ô ngày thi ngay màn đầu, rồi tính lộ trình, khóa, học phí' };
  const LAN_DEF = {
    _: { eyebrow: '', faqH2: 'Hỏi nhanh', endEyebrow: '', endH2: 'Chưa biết nên học từ đâu? Bạn cứ hỏi tư vấn viên.', endP: 'Bạn để lại số Zalo, tư vấn viên sẽ gợi ý lộ trình hợp với trình độ và ngày thi.', btn: 'Nhận tư vấn miễn phí', barBtn: 'Đăng ký học', faqPick: [1, 10, 5] },
    nhanh: { name: 'Đăng ký nhanh', shareTitle: 'Cần chứng chỉ B1, B2? Hỏi xem nên học gì trước', shareDesc: 'Tư vấn viên gợi ý lộ trình VSTEP, APTIS theo trình độ và ngày thi của bạn. Tư vấn miễn phí.', ogTag: 'Tư vấn lộ trình', ogH: 'Cần *B1, B2*? Hỏi xem nên học gì trước', ogSub: 'Hợp trình độ · Theo ngày thi · Tư vấn miễn phí', seoTitle: 'Cần B1, B2? Chọn đúng lộ trình VSTEP, APTIS | The Tutors', seoDesc: 'Tư vấn viên The Tutors gợi ý lộ trình VSTEP, APTIS hợp với trình độ và ngày thi của bạn. Học phí {giaThang} cho 1 tháng.',
      eyebrow: '', h1: 'Cần *B1, B2*? Chọn đúng lộ trình', lead: 'Để lại số Zalo, tư vấn viên gợi ý lộ trình',
      checks: [],
      formTitle: 'Nhận tư vấn lộ trình', formSub: 'Tư vấn viên nhắn Zalo trong giờ làm việc.',
      featEyebrow: '', featH2: 'Học trên app ra sao?', img: 'dien-thoai/buoi-hoc',
      feats: [{ icon: 'device', tone: '', img: 'dien-thoai/buoi-hoc', h: 'Mở link là học', p: 'Điện thoại hay máy tính đều được, không cần cài đặt.' }, { icon: 'redo', tone: 'b', img: 'dien-thoai/so-cau-sai', h: 'Câu sai được lưu lại', p: 'Làm sai câu nào, câu đó vào Sổ câu sai để ôn lại.' }, { icon: 'timer', tone: 'g', img: 'dien-thoai/thi-thu-{exImg}', h: 'Thi thử bấm giờ', p: 'Đề đúng cấu trúc từng kỳ thi. Nghe, Đọc chấm ngay, có giải thích.' }],
      trustItems: ['Do đội ngũ IELTS The Tutors biên soạn, hệ thống {branches} cơ sở tại TP.HCM', 'Tư vấn viên nhắn Zalo xác nhận trước khi thanh toán', '{goiChung} chung một học phí, đổi mục tiêu lúc nào cũng được'], faqPick: [4, 1, 10, 5], lastAsk: 'Còn phân vân thì hỏi tư vấn viên nhé.', lastBtn: 'Nhận tư vấn miễn phí' },
    'buoi-hoc': { name: 'Một bài học', shareTitle: 'Bận cả ngày, tối về vẫn luyện thi VSTEP, APTIS được', shareDesc: 'Mỗi bài chia nhiều phần ngắn. App xếp sẵn việc hôm nay và lưu câu sai để bạn ôn lại.', ogTag: 'Một bài học trên app', ogH: 'Bận cả ngày, tối về vẫn *luyện thi* được', ogSub: 'Mỗi bài nhiều phần ngắn · Học tiếp chỗ đang dở · Ôn lại câu sai', seoTitle: 'Bận cả ngày vẫn luyện thi VSTEP, APTIS: một bài học trên app ITTs', seoDesc: 'Mỗi bài học trên app khoảng {mins} phút, có đề luyện kèm giải thích và Sổ câu sai để ôn lại. Xem một bài học diễn ra thế nào.',
      eyebrow: '', checks: [], h1: 'Bận cả ngày, tối vẫn luyện *VSTEP, APTIS*', lead: 'Mỗi bài chia thành phần ngắn, học trên điện thoại', btn2: 'Xem một bài học',
      img: 'dien-thoai/trang-chu', stepsEyebrow: '', stepsH2: 'Một bài học trong app', stepsP: 'Clip quay từ app thật.',
      steps: [{ t: 'Bước 1', h: 'Mở app là biết hôm nay học gì', p: 'App chia bài theo ngày thi và đếm ngược số ngày còn lại.', img: 'dien-thoai/lo-trinh' }, { t: 'Bước 2', h: 'Học từng phần ngắn', p: 'Từ vựng, ngữ pháp, kỹ năng xen kẽ, đúng liên tiếp thì lên combo.', img: 'dien-thoai/buoi-hoc' }, { t: 'Bước 3', h: 'Làm đề đúng dạng thi', p: 'Nghe, Đọc chấm ngay, có giải thích. Viết, Nói có bài mẫu để tự chấm.', img: 'dien-thoai/doc-hieu' }, { t: 'Bước 4', h: 'Làm lại câu đã sai', p: 'Câu sai tự vào Sổ câu sai, làm lại tới khi đúng.', img: 'dien-thoai/so-cau-sai' }, { t: 'Bước 5', h: 'Thi thử có bấm giờ', p: 'Làm đủ các kỹ năng để biết mình đang ở mức nào.', img: 'dien-thoai/thi-thu-vstep' }],
      midAsk: 'Muốn học như vậy mỗi tối?', midBtn: 'Đăng ký học', gameH2: 'Làm thử 5 câu, sai có giải thích', faqPick: [1, 4, 3, 10, 5], endH2: 'Hỏi tư vấn viên', endP: 'Để lại số Zalo, tư vấn viên gợi ý chặng và số tháng hợp với bạn.' },
    'hoc-phi': { name: 'Học phí', shareTitle: 'Học phí luyện thi VSTEP, APTIS: {giaThang} một tháng', shareDesc: 'Học được cả lộ trình tới B1, B2. Nhập mục tiêu và ngày thi để biết cần học mấy tháng.', ogTag: 'Học phí VSTEP, APTIS', ogH: 'Luyện thi *VSTEP, APTIS*: {giaThang} một tháng', ogSub: 'Cả lộ trình tới B1, B2 · Tư vấn miễn phí', seoTitle: 'Học phí luyện thi VSTEP, APTIS: {giaThang} cho 1 tháng | The Tutors', seoDesc: 'Xem giá gói app từng số tháng, Mentor theo ngày, theo tháng, theo buổi và Giáo viên 1-1. Học phí trả một lần, tư vấn viên nhắn Zalo xác nhận gói rồi mới thanh toán.',
      eyebrow: '', h1: 'Học phí *VSTEP, APTIS* theo tháng', lead: '{giaThang} cho 1 tháng, bạn chọn số tháng cần học', btn: 'Đăng ký học', btn2: 'Xem giá từng số tháng',
      checks: [],
      plansEyebrow: '', plansH2: 'Gói học có gì?', plansP: '', cmpEyebrow: '', cmpH2: 'Bảng học phí', plannerEyebrow: '', plannerH2: 'Bạn cần học mấy tháng?', plannerP: 'Trả lời vài câu, app tính số tháng và học phí.',
      faqH2: 'Hỏi đáp về học phí', faqPick: [8, 7, 4, 9, 10], endH2: 'Hỏi tư vấn viên', endP: 'Để lại số Zalo, tư vấn viên tính số tháng giúp bạn.' },
    'ky-thi': { name: 'Một kỳ thi', exam: 'VSTEP', shareTitle: 'Cần {ex} B1, B2 để tốt nghiệp, học cao học? Luyện trên app', shareDesc: 'App có {practice} bài luyện đúng dạng {ex} và đề thi thử bấm giờ.', ogTag: 'Luyện thi {ex}', ogH: 'Cần *{ex} B1, B2* để tốt nghiệp, học cao học?', ogSub: 'Từ nền A1 tới B1, B2 · {practice} bài luyện · Thi thử bấm giờ', seoTitle: 'Luyện thi {ex} B1, B2 trên điện thoại | The Tutors', seoDesc: 'Lộ trình {ex} từ nền A1 tới B1, B2, gồm {sessions} bài học, {practice} bài luyện đúng dạng đề và đề thi thử bấm giờ. Tư vấn miễn phí.',
      eyebrow: '', h1: 'Cần *{ex} B1, B2* để tốt nghiệp?', lead: 'Thi thử bấm giờ để biết mình gần bậc nào', btn: 'Nhận tư vấn lộ trình', btn2: 'Xem lộ trình {ex}',
      checks: [], imgLaptop: '', imgPhone: '',
      coursesEyebrow: '', coursesH2: 'Bạn đang ở bậc nào?', coursesP: 'Bạn bắt đầu từ chặng hợp trình độ.',
      scoreEyebrow: '', scoreH2: 'Điểm 4 kỹ năng của bạn đạt bậc mấy?', scoreP: 'Nhập điểm thi thử hoặc điểm lần thi trước.', scoreAsk: 'Bạn biết bậc mình cần rồi?', scoreBtn: 'Chọn mục tiêu của bạn',
      fmtEyebrow: '', fmtH2: 'Đề {ex} gồm những phần nào?', fmtP: '', priceEyebrow: '', priceH2: 'Học phí {ex}', faqH2: 'Hỏi đáp {ex}', faqPick: [1, 2, 3, 10], endH2: 'Hỏi tư vấn viên về {ex}', endP: 'Để lại số Zalo, tư vấn viên nhắn cho bạn trong giờ làm việc.' },
    'thi-gap': { name: 'Thi gấp', exam: 'APTIS', shareTitle: 'Sắp thi {ex}? Nhập ngày thi, xem nên học mỗi ngày bao lâu', shareDesc: 'App ước tính số bài và số tháng {ex} nên học theo ngày thi và trình độ của bạn.', ogTag: 'Sắp thi {ex}', ogH: 'Sắp thi *{ex}*? Xem nên học mỗi ngày bao lâu', ogSub: 'Nhập ngày thi · Xem số bài, số tuần · Đúng dạng đề', seoTitle: 'Sắp thi {ex}? Nhập ngày thi, xem nên học bao lâu | The Tutors', seoDesc: 'Bạn nhập ngày thi và trình độ, app ước tính số bài và số tháng {ex} nên học. Tư vấn miễn phí.',
      eyebrow: '', h1: 'Sắp thi *{ex}*? Tính xem kịp không', lead: 'Nhập ngày thi, xem mỗi ngày học bao lâu', btn: 'Tính lộ trình theo ngày thi', btn2: 'Nhận tư vấn', dateLabel: 'Ngày thi của bạn', dateErr: 'Bạn chọn ngày thi trước nhé. Chưa có lịch thi thì bấm Nhận tư vấn.',
      checks: [], img: '',
      plannerEyebrow: '', plannerH2: 'Bao giờ bạn thi?', plannerP: '', coursesEyebrow: '', coursesH2: 'Bạn đang ở bậc nào?', coursesP: 'Bạn bắt đầu từ chặng hợp trình độ.',
      fmtEyebrow: '', fmtH2: 'Đề {ex} gồm những phần nào?', fmtP: '', priceEyebrow: '', priceH2: 'Học phí {ex}', faqH2: 'Hỏi đáp {ex}', faqPick: [1, 3, 5, 9, 10], endH2: 'Hỏi tư vấn viên', endP: 'Để lại số Zalo và ngày thi, tư vấn viên xếp lộ trình giúp bạn.' }
  };
  function render(C, D, env) {
    env = env || {};
    /* Kỳ thi app đang ẩn (admin app › Kỳ thi › Hiện trên app, trang bán; dữ liệu D.examsOff do sync-from-app.js ghi): không có trang, thẻ, giá, lựa chọn.
       Chữ dùng chung còn nhắc kỳ thi đó thì đổi theo exams.<kỳ thi>.offText = [{ k: đường dẫn chữ, v: câu thay khi ẩn, tim: chỉ thay đúng đoạn này (bài dài như chính sách), trống là thay cả câu }], sửa ở Quản trị web */
    /* Mã Meta Pixel: một nguồn ở admin app (Cài đặt › Đo lường quảng cáo), sync-from-app.js chép sang. Chưa có dữ liệu thì theo ô cũ của web */
    const pxId = () => { const v = String((D.doLuong ? D.doLuong.pixel : (C.analytics || {}).metaPixel) || '').trim(); return /^\d{5,20}$/.test(v) ? v : ''; };
    /* Ô riêng, không bắt buộc, để trống sẵn: cho gửi số điện thoại đã băm sang Facebook (server/meta.js). Không có Pixel thì không hỏi */
    const qcO = (L) => (pxId() && (D.doLuong || {}).sdt !== false ? `<label class="agree agree-qc"><input type="checkbox" name="qc"> <span${K('leadForm.qc')}>${T(L.qc || 'Đồng ý gửi số điện thoại đã mã hóa cho Facebook để đo quảng cáo. Không bắt buộc, từ 16 tuổi.')}</span></label>` : '');
    const XOFF = D.examsOff || [];
    if (XOFF.length) { C = JSON.parse(JSON.stringify(C));
      XOFF.forEach((e) => (((C.exams || {})[e] || {}).offText || []).forEach((x) => { const ks = String((x || {}).k || '').split('.'), last = ks.pop(), o = ks.reduce((a, k) => (a == null ? a : a[k]), C); if (!o || typeof o !== 'object' || !last) return; const cu = o[last]; if (!x.tim) o[last] = x.v || ''; else if (typeof cu === 'string') o[last] = cu.split(x.tim).join(x.v || ''); })); }
    const S = C.settings || {};
    const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const vnd = (n) => Number(n).toLocaleString('de-DE') + 'đ';
    const today = env.today || new Date().toISOString().slice(0, 10);
    const V = env.V || '1';
    /* Số phiên bản theo nội dung từng file (build.js tính, env.hashes): file không đổi thì giữ nguyên địa chỉ, máy người xem dùng lại bản đã lưu (cache 1 năm) */
    const HV = env.hashes || {}, vq = (rel) => HV[rel] || V;
    const clips = new Set(env.clips || []);
    let OV = {}; /* chữ riêng của trang kỳ thi (exams.<kỳ thi>.over): đường dẫn chữ chung → đường dẫn ô riêng, để bấm trong xem trước mở đúng ô */
    const K = (p) => env.edit ? ` data-ck="${esc(OV[p] || p)}"` : ''; /* đánh dấu chữ để bấm trong khung xem trước là mở đúng ô sửa */
    const CT = D.contact || {};
    const hotline = String(CT.hotline || '').replace(/\D/g, '');
    const hotlineText = hotline.replace(/^(\d{4})(\d{3})(\d+)$/, '$1 $2 $3');
    /* Số Zalo riêng (Quản trị web › Cài đặt › Liên kết và form), trống thì dùng hotline */
    const zaloNum = String(S.zaloPhone || CT.zalo || hotline).replace(/\D/g, '');
    const fanpages = () => { const l = (Array.isArray(S.fanpages) ? S.fanpages : []).map((u) => String(u || '').trim()).filter((u) => /^https?:\/\//.test(u)); return l.length ? l : [CT.facebook].filter(Boolean); };
    const zaloText = zaloNum.replace(/^(\d{4})(\d{3})(\d+)$/, '$1 $2 $3');
    /* Nút theo kênh (anh 31/12/2026, docs/10 mục 52b repo app): chữ trên nút có "Zalo" thì logo Zalo, màu xanh (lớp zl); chữ chỉ nói tư vấn, liên hệ thì icon chat, màu nút chính. Đổi chữ trong Quản trị web thì icon, màu tự theo */
    const laZalo = (t) => /zalo/i.test(String(t || ''));
    const nutCls = (cls, t) => 'btn ' + cls + (laZalo(t) ? ' zl' : '');
    const nutIc = (t, n = 18) => ic(laZalo(t) ? 'zalo' : 'chat', n);
    const telLabel = 'Hotline ' + hotlineText, zaloLabel = 'Zalo ' + zaloText; /* cách ghi số thống nhất mọi nơi */
    const zalo = String(S.zalo || 'https://zalo.me/{zalo}').replace('{zalo}', zaloNum).replace('{hotline}', hotline);
    const site = (S.domain ? 'https://' + S.domain.replace(/^https?:\/\//, '').replace(/\/.*$/, '') : S.githubPagesUrl).replace(/\/?$/, '/');
    /* Địa chỉ app: MỘT ô duy nhất (Quản trị web › Cài đặt › Liên kết và form › Địa chỉ app học). Mọi nút mở app, Early bird đọc content-data.js của app
       đều lấy từ đây; build.js lấy gốc (origin) của ô này ghi vào CSP script-src trong vercel.json, máy chủ tự thêm vào CSP trang quản trị. */
    const APP = /^https:\/\/[^\s"'<>]+$/.test(String(S.appUrl || '').trim()) ? String(S.appUrl).trim().replace(/\/?$/, '/') : ''; /* chỉ nhận https:// (chặn javascript:...); sai thì link không có tên miền, kiem-tra.js báo lỗi */
    /* Trang kỳ thi, landing có kỳ thi: thêm ?ky=vstep|aptis để trang khách của app chọn sẵn đúng kỳ thi (app đọc ở views/pages.js, 18/12/2026) */
    /* Đường dẫn app không còn dấu # (22/12/2026, src/js/duong-dan.js repo app). Ô trong Quản trị web ghi kiểu nào cũng nhận: '#/hoc-thu', '/hoc-thu/', 'hoc-thu' */
    const appLink = (hash = '') => { const p = String(hash).replace(/^[#/]+|\/+$/g, ''); return APP + (p ? p + '/' : '') + (VARS && EX_RE.test(VARS.ex) ? '?ky=' + VARS.ex.toLowerCase() : ''); };
    /* Giờ làm việc: chỉ hiện khi admin app đã nhập (CONTACT.hours), không tự bịa giờ */
    const HOURS = String(((D.contact || {}).hours) || '').trim(), hoursLine = () => (HOURS ? String(U('footer.hours', 'Giờ làm việc: {gio}')).replace('{gio}', HOURS.replace(/, ([^,]+)$/, (m, x) => ', ' + x.replace(/ /g, '\u00a0'))) : ''); /* phần ngày đi liền một cụm, không rớt lẻ */
    const withHours = (t) => { const h = String(((D.contact || {}).hours) || '').trim(); return h ? String(t || '').replace(/trong giờ làm việc/g, 'trong giờ làm việc (' + h + ')') : t; };
    /* Chưa ra mắt: đăng ký là giữ chỗ, giữ giá; ẩn mọi lối "mở app học"; câu ra mắt sửa ở Quản trị web › Ưu đãi & ra mắt › Ra mắt app */
    const LN = C.launch || {}, PRE_LAUNCH = LN.on !== false && !!LN.note;
    const launchNote = (cls = '') => PRE_LAUNCH ? `<p class="lp-hold lp-launch${cls ? ' ' + cls : ''}">${ic('calendar', 14)}<span${K('launch.note')}>${T(LN.note)}</span></p>` : '';

    /* ---------- Line icon: bộ icon của app (nét 2, màu theo chữ) + vài icon riêng cùng kiểu ---------- */
    const extra = render.EXTRA_ICONS;
    const ic = (k, s = 20) => {
      if (k === 'zalo') { const n = Math.round(s * 1.34); return `<svg class="ic-zl" width="${n}" height="${n}" viewBox="0 0 48 48" aria-hidden="true">${extra.zalo}</svg>`; }
      let svg = (D.icons || {})[k];
      if (!svg) svg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${extra[k] || ''}</svg>`;
      return svg.replace('<svg ', `<svg width="${s}" height="${s}" `);
    };

    /* ---------- Số liệu ---------- */
    /* App đang tạm tắt mua (admin app › Thanh toán › Cho học viên tự mua trên app): nút Mua, Đăng ký N tháng trên web cũng thành nút liên hệ tư vấn viên */
    const TV = D.buyOn === false, tvTx = (x) => x || 'Liên hệ tư vấn viên';
    const byExam = (ex) => D.courses.filter((c) => c.exam === ex);
    /* Số đề hiển thị: lấy số đặt trong admin (Cài đặt › Số liệu hiển thị), trống thì đếm từ app */
    const CN = C.counts || {}, cnt = (v, d) => (String(v == null ? '' : v).trim() || d);
    /* Danh sách kỳ thi: MỘT chỗ (EXS). Kỳ thi hiện trên web khi app có khóa của kỳ thi đó VÀ src/noi-dung.json có exams.<kỳ thi>; thêm kỳ thi mới chỉ cần hai điều này. EXTX('và') = "VSTEP, APTIS và TOEIC" */
    const EXS = ['VSTEP', 'APTIS', 'TOEIC'].filter((e) => !XOFF.includes(e) && byExam(e).length && (C.exams || {})[e] && (C.exams[e] || {}).on !== false);
    const EX_RE = new RegExp('^(' + EXS.join('|') + ')$'), EX_ICON = { VSTEP: 'cap', APTIS: 'globe', TOEIC: 'video' };
    const EXTX = (w, L = EXS) => (L.length > 1 ? L.slice(0, -1).join(', ') + ' ' + w + ' ' + L[L.length - 1] : L[0] || '');
    const alt0 = !!(D.goal && ((D.goal.G || {}).mOn !== false) && (D.goal.G || {}).mPrice); /* = MO bên dưới: bán theo tháng thì chỉ đếm các chặng của lộ trình */
    const cntOf = (ex) => byExam(ex).filter((c) => !alt0 || !c.altOf);
    const stat = (ex) => ({ courses: cntOf(ex).length, sessions: cntOf(ex).reduce((s, c) => s + (c.sessions || 0), 0), practice: cnt((CN[ex] || {}).practice, (D.practice || {})[ex] || 0), mocks: cnt((CN[ex] || {}).mocks, (D.mocks || {})[ex] || 0) });
    const ST = Object.fromEntries(EXS.map((e) => [e, stat(e)]));
    const ALL = { courses: EXS.reduce((s, e) => s + ST[e].courses, 0), sessions: EXS.reduce((s, e) => s + ST[e].sessions, 0), practice: cnt(CN.practice, EXS.reduce((s, e) => s + ((D.practice || {})[e] || 0), 0)), mocks: cnt(CN.mocks, EXS.reduce((s, e) => s + ((D.mocks || {})[e] || 0), 0)) };
    /* Dải số liệu chỉ đếm buổi app ĐÃ mở bài (courses[].open): không khoe buổi còn đang soạn. App chưa gửi open thì lấy số buổi của khóa */
    const openSes = (L) => EXS.filter((e) => !L || L.includes(e)).flatMap(cntOf).reduce((n, c) => n + (c.open == null ? c.sessions || 0 : Math.min(c.open, c.sessions || c.open)), 0);
    const numB = (v) => { const m = String(v).match(/^(\d+)(\D*)$/); return m ? `<b data-count="${m[1]}"${m[2] ? ` data-suffix="${esc(m[2])}"` : ''}>${esc(v)}</b>` : `<b>${esc(v)}</b>`; };
    const mins = Math.round(D.courses.reduce((s, c) => s + (c.mins || 45), 0) / D.courses.length / 5) * 5; const mR = (L) => { const a = L.map((c) => c.mins || 45), lo = Math.min.apply(null, a), hi = Math.max.apply(null, a); return lo === hi ? String(lo) : lo + '\u2060–\u2060' + hi; }; const minsTx = D.minsText || mR(D.courses);
    /* Giá riêng theo kỳ thi (app: APP_PLANS[].priceBy = { TOEIC: 790000 }): mọi chỗ hiện giá lấy gói qua PLANS, B0 (Trọn bộ), BM (Trọn bộ + Mentor), không đọc thẳng D.plans[i].price.
       ex bỏ trống = kỳ thi của trang đang dựng; trang chủ, landing chung = giá chung. BASE = các kỳ thi bán theo giá chung (VSTEP, APTIS), OWNP = kỳ thi có giá riêng */
    const priceEx = (p, ex) => { const v = p && ex && p.priceBy ? p.priceBy[ex] : null; return v == null || v === '' || !(+v >= 0) ? p : Object.assign({}, p, { price: +v }); };
    const curEx = (ex) => (ex === undefined ? (VARS || {}).ex || '' : ex);
    const PLANS = (ex) => (D.plans || []).map((p) => priceEx(p, curEx(ex))).sort((a, b) => a.months - b.months);
    const B0 = (ex) => priceEx((D.bundles || []).find((b) => !b.mentorMonths) || null, curEx(ex)), BM = (ex) => priceEx((D.bundles || []).find((b) => b.mentorMonths) || null, curEx(ex));
    const OWNP = EXS.filter((e) => (D.plans || []).concat(D.bundles || []).some((p) => priceEx(p, e) !== p)), BASE = EXS.filter((e) => !OWNP.includes(e));
    let VARS = {};
    /* Bán theo tháng (app: A.GOAL.mOn, đợt 22/12/2026): mua N tháng cho cả lộ trình một kỳ thi, càng nhiều tháng càng rẻ. moQ cùng công thức với A.goalMonthPrice trong assets/js/goal-calc.js
       (kiem-tra.js đối chiếu hai bên). MO = false (app tắt Bán theo tháng) thì web quay về thẻ Khóa lẻ / Trọn bộ. Phía bán không nêu tên khóa con, chỉ nói chặng đầu vào → đầu ra (stageOf) */
    const GG = (D.goal || {}).G || {}, MO = !!(D.goal && GG.mOn !== false && GG.mPrice && typeof GG.mPrice === 'object');
    const moNum = (v, d) => (v !== '' && v != null && isFinite(+v) ? +v : d);
    /* Các kỳ thi chung một học phí (GG.mPacks của app, vd "VSTEP, APTIS"): cùng luật với App.goalPack. packOf(ex) = các kỳ thi của gói đang bày trên web, packTx = "VSTEP và APTIS" */
    const packAll = (ex) => (MO ? String(GG.mPacks || '').toUpperCase().split(';').map((x) => [...new Set(x.split(/[\s,]+/).filter(Boolean))]).find((x) => x.includes(String(ex).toUpperCase())) : null) || [ex];
    const packOf = (ex) => { const L = packAll(ex).filter((e) => EXS.includes(e)); return L.length ? L : [ex]; }, andTx = (L) => (L.length > 1 ? L.slice(0, -1).join(', ') + ' và ' + L[L.length - 1] : L[0] || ''), packTx = (ex) => andTx(packOf(ex)), packOut = (ex) => EXS.filter((e) => !packOf(ex).includes(e));
    const moNm = (ex, tx) => String(tx || GG.mName || 'Gói {goi} {thang} tháng').replace(/\{goi\}/g, packTx(ex)).replace(/\{kythi\}/g, ex);
    const BAN = D.ban || {}, BTX = BAN.tx || {}, TAM = (x) => (x && x.tam ? ` <i class="tag tam">${esc(BTX.giaTam || 'Giá tạm')}</i>` : '');
    const moBase = (ex, goal) => { const M = GG.mPrice || {}, K = packAll(ex); if (K.length > 1) { ex = K.find((e) => M[e] != null && M[e] !== '') || K[0]; goal = ''; } return Math.max(0, moNum(goal ? M[ex + ' ' + goal] : null, moNum(M[ex], moNum(M.all, 0)))); };
    const moOff = (n) => Math.max(0, Math.min(moNum(GG.mStep, 2) * (n - 1), 45, moNum(GG.mMaxOff, 30))) / 100;
    /* Bảng giá từng tháng (app: GOAL.mTable, theo kỳ thi đứng đầu của gói chung); ô trống thì tính theo giá 1 tháng, như App.goalMonthPrice */
    const moO = (T, ex, n) => { const K = packAll(ex), k = K.find((e) => Array.isArray((T || {})[e])) || ex; return Math.max(0, moNum(((T || {})[k] || [])[n - 1], 0)); };
    const moQ = (n, ex, goal) => { const o1 = moO(GG.mTable, ex || EXS[0], 1), on = moO(GG.mTable, ex || EXS[0], n), b = o1 || moBase(ex || EXS[0], goal); if (on) return { months: n, base: b, full: b * n, off: Math.round((1 - on / (b * n)) * 100), price: on }; let v = 0; for (let i = 1; i <= n; i++) v = Math.max(v, Math.round(b * i * (1 - moOff(i)) / 1000) * 1000); return { months: n, base: b, full: b * n, off: Math.round(moOff(n) * 100), price: v }; }; /* giá thường; chiến dịch ưu đãi do site.js áp lúc khách mở trang */
    const MO_MAX = Math.max(1, Math.min(36, Math.round(moNum(GG.mMax, 12)))), MO_MARKS = (() => { const L = String(GG.mMarks || '1, 3, 6, 12').split(',').map((x) => Math.round(+x)).filter((m) => m >= 1 && m <= MO_MAX); return L.length ? L : [1]; })(), MO_STARS = String(GG.mStars || '').split(',').map((x) => Math.round(+x)).filter((m) => m >= 1 && m <= MO_MAX);
    const goalsOf = (ex) => { const t = byExam(ex).filter((c) => !c.altOf).map((c) => String(c.target)), L = ((GG.goals || {})[ex] || []).map((x) => String(x[0])).filter((x) => t.includes(x)); return L.length ? L : t.filter((x) => x !== 'A2'); };
    /* Mỗi gói một nhóm: kỳ thi chung học phí (mPacks) đứng cùng nhóm; đầu ra có giá riêng (mPrice["TOEIC 600"]) cùng giá thì gom lại */
    const moGroups = (exs) => { const L = [], add = (ex, goal, label) => { const k = packOf(ex).join(), b = moBase(ex, goal), h = L.find((x) => x.k === k && x.base === b); if (h) { if (!packOf(ex)[1]) h.labels.push(label); h.exs.push(ex); } else L.push({ k, base: b, ex, goal, labels: [label], exs: [ex] }); };
      exs.forEach((e) => { const g = goalsOf(e), K = packOf(e); if (!K[1] && g.some((x) => moNum((GG.mPrice || {})[e + ' ' + x], null) != null)) g.forEach((x) => add(e, x, e + ' ' + x)); else add(e, '', packTx(e)); }); return L; };
    const stageOf = (c) => (c && c.info && c.info.from && c.info.to ? c.info.from + ' → ' + c.info.to : c ? String(c.target) : '');
    const cName = (c) => (MO ? c.exam + ' ' + stageOf(c) : c.name);
    /* Chữ của Trang giới thiệu khóa (app) nhắc tên khóa con: đổi sang nói theo chặng */
    const stageTx = (t, c) => (MO ? String(t || '').replace(/Pre-VSTEP|Pre-APTIS|Foundation/g, 'chặng A1 → A2').replace(/Khóa/g, 'Chặng').replace(/khóa/g, 'chặng') : String(t || '')).replace(/VSTEP\.2/g, 'VSTEP bậc 2').replace(/(đề VSTEP bậc 3–5) rút gọn/g, '$1 bản ngắn').replace(/Mini[- ][Tt]est/g, 'bài kiểm tra ngắn').replace(/thi Mock lại/g, 'thi thử lại').replace(/Mini Mock/g, 'bài thi thử ngắn').replace(/(Full )?Mock( Test)?/g, 'bài thi thử').replace(/^bài/, 'Bài').replace(/ paraphrase/g, ' cách diễn đạt lại');
    /* Khóa bày trên web: bán theo tháng thì chỉ các chặng của lộ trình, đường nhanh (altOf) chọn ở khối Chọn lộ trình */
    const sellOf = (ex) => byExam(ex).filter((c) => !MO || !c.altOf);
    /* Landing không chọn kỳ thi: chỉ cộng các kỳ thi landing nói tới (cùng bảng giá chung: VSTEP, APTIS) */
    const LANST = ['courses', 'sessions'].reduce((o, k) => { o[k] = BASE.reduce((n, e) => n + ST[e][k], 0); return o; }, {}); ['practice', 'mocks'].forEach((k) => { LANST[k] = cnt(CN[k], BASE.reduce((n, e) => n + ((D[k] || {})[e] || 0), 0)); });
    const perMonthOf = (ex) => vnd(Math.min.apply(null, PLANS(ex).map((p) => Math.round(p.price / p.months / 100) * 100)));

    /* ---------- Chữ: điền số liệu + định dạng nhẹ ---------- */
    /* Trang không có khối Học thử (landing không có khối này, hoặc tắt khối trong quản trị): bỏ câu "Ngay trên trang này..." trong hỏi đáp (cả JSON-LD) để không hứa thứ trang không có */
    const noTry = (f) => HASTRY || !f || !/Ngay trên trang này/.test(f.a || '') ? f : Object.assign({}, f, { a: String(f.a).replace(/\s*Ngay trên trang này[^.]*\.\s*/, ' ').trim() });
    let HASTRY = false; // trang đang dựng có khối Học thử chưa (gameSec bật lên; ở landing khối này đứng trước Hỏi đáp)
    const setVars = (ex) => {
      HASTRY = false;
      const s = ex ? ST[ex] : ALL;
      VARS = { brand: CT.brand || 'The Tutors', courses: s.courses, sessions: s.sessions, openSes: openSes(ex ? [ex] : null), practice: s.practice, mocks: s.mocks, mins: ex ? mR(byExam(ex)) : minsTx, perMonth: perMonthOf(ex || ''), hotline: hotlineText, zalo: zaloText, ex: ex || '', exOr: ex || EXTX('hay'), exList: EXS.join(', '), exAnd: EXTX('và'), titles: (D.titles || []).length, branches: (CT.branches || []).length, courseNames: ex ? sellOf(ex).map((c) => (MO ? stageOf(c) : c.name)).join(', ') : '', goalNames: ex ? goalsOf(ex).join(', ') : '', privacy: PRE + 'chinh-sach-bao-mat/', dieukhoan: PRE + 'dieu-khoan-su-dung/', hoantien: PRE + 'chinh-sach-hoan-tien/' }; Object.assign(VARS, D.han || (env.k1 && env.k1.hanV ? env.k1.hanV((D.ban || {}).tutor) : {}), { hanMentor: (D.mentorRoom || {}).validMonths || '' }); { const L = ex ? byExam(ex) : D.courses, v = L.length && L.every((c) => +c.minsText && c.minsText === L[0].minsText) ? +L[0].minsText : 0; VARS.minsLen = v && v % 60 === 0 ? v / 60 + ' giờ' : ''; }
      { const bn = (D.buddies || []).map((b) => b.name); VARS.buddyCount = ['', 'một', 'hai', 'ba', 'bốn', 'năm'][bn.length] || bn.length; VARS.buddyNames = bn.length > 1 ? bn.slice(0, -1).join(', ') + ' và ' + bn[bn.length - 1] : bn[0] || ''; }
      /* Giờ trực Mentor theo app: {mentorHours} = "9:00–12:00 và 15:00–20:00" (+ phòng có giờ riêng, vd. "Phòng đặc biệt mở thêm 12:00–15:00, 20:00–22:00"), {mentorTurn} = số phút mỗi lượt */
      { const MR = D.mentorRoom || {}, hh = (t) => String(t || '').replace(/^0(\d)/, '$1'), sl = (MR.slots || []).map((x) => hh(x.from) + '–' + hh(x.to)); VARS.mentorHours = (sl.length > 1 ? sl.slice(0, -1).join(', ') + ' và ' + sl[sl.length - 1] : sl[0] || '') + (MR.extra || []).map((r) => ' (' + r.name + ' mở thêm ' + r.slots.map((x) => hh(x.from) + '–' + hh(x.to)).join(', ') + ')').join(''); VARS.trialSes = D.trialSes == null ? 1 : D.trialSes; { const GT = D.guestTry || {}; VARS.luyenThu = GT.practice == null ? 1 : GT.practice; VARS.thiThuThu = GT.mocks == null ? 1 : GT.mocks; } VARS.freeAsks = MR.freeAsks == null ? 1 : +MR.freeAsks || 0; VARS.mentorTurn = MR.turnMins || 15; }
      /* Giá tự động cho chữ (hỏi đáp, lời dẫn): luôn theo giá đang đặt trong app */
      { const P = PLANS(), Bd = [B0(), BM()].filter(Boolean), pr = (x) => (x && x.price != null ? vnd(x.price) : '');
        /* 17/12/2026 (anh: giá phải tự đồng bộ, sửa MỘT chỗ là bảng giá trong admin app): mọi số giá, số tháng, quà tặng trong chữ dùng biến, không viết tay.
           {leFrom} giá Khóa lẻ thấp nhất (một khóa), {thangLe} / {thangLeDai} số tháng gói lẻ ngắn / dài, {thangFull} hạn Trọn bộ, {thangMentor} số tháng Mentor kèm Trọn bộ + Mentor, {quaMentor} số buổi Mentor tặng */
        const B0x = Bd.find((b) => !b.mentorMonths) || Bd[0] || {}, BMx = Bd.find((b) => b.mentorMonths) || {};
        Object.assign(VARS, { leFrom: P.length ? vnd(Math.min.apply(null, P.map((p) => p.price))) : '', thangLe: P.length ? P[0].months : '', thangLeDai: P.length ? P[P.length - 1].months : '', thangFull: B0x.months || '', thangMentor: BMx.mentorMonths || '', quaMentor: B0x.giftMentor || 0 });
        Object.assign(VARS, { le6: pr(P[0]), le12: pr(P[P.length - 1]), full: pr(Bd.find((b) => !b.mentorMonths) || Bd[0]), fullm: pr(Bd.find((b) => b.mentorMonths)), mentorNgay: pr(mRow('day')), mentorTuan: pr(mRow('week')), mentorMonth: pr(mRow('month')) });
        /* Bán theo tháng: {giaThang} giá 1 tháng (trang chung: kỳ thi rẻ nhất), {giaThangMin} giá quy ra mỗi tháng khi mua dài nhất, {gia3} {gia6} {gia12} giá theo mốc tháng của app, {giamThang} mỗi tháng thêm giảm bao nhiêu %, {giamMax} giảm nhiều nhất,
           {thangMax} số tháng nhiều nhất, {giaMentor} {thangMentor} gói Mentor thêm. {leFrom}, {perMonth} (bài cũ) theo giá tháng */
        if (MO) { const e0 = ex || EXS.slice().sort((a, b) => moBase(a) - moBase(b))[0], q = (n) => moQ(n, e0), mm = moMentor();
          Object.assign(VARS, { giaThang: vnd(q(1).price), giaThangMin: vnd(Math.round(q(MO_MAX).price / MO_MAX / 1000) * 1000), giamThang: String(moNum(GG.mStep, 2)).replace('.', ','), giamMax: q(MO_MAX).off, thangMax: MO_MAX, leFrom: vnd(q(1).price), perMonth: vnd(Math.round(q(MO_MAX).price / MO_MAX / 1000) * 1000), giaMentor: mm ? vnd(mm.price) : '', thangMentor: mm ? mm.months : '', goiThi: packTx(e0), goiChung: packTx(EXS.find((x) => packOf(x)[1]) || e0), goiRieng: ((L) => (L.length ? String(BTX.packOther || '{kythi} mua riêng.').replace(/\{kythi\}/g, andTx(L)) : ''))(packOut(EXS.find((x) => packOf(x)[1]) || e0)) });
          MO_MARKS.forEach((m) => { VARS['gia' + m] = vnd(q(m).price); }); } }
    };
    /* Mentor mua thêm khi đang có gói app: một ngày, một tháng (app: A.MENTOR_UNITS). Cần có gói app; mua cùng gói app thì cộng thẳng hai giá (anh 30/12/2026: bỏ gói App kèm Mentor) */
    const mRow = (u) => ((D.mentor || {}).rows || []).find((m) => m.unit === u) || null, moMentor = () => mRow('month') || ((D.mentor || {}).rows || [])[0] || null;
    let PRE = '';
    /* Quà tặng theo app có thể về 0: dòng chỉ còn "Tặng 0 ..." thì checks ẩn */
    const gift0 = (t) => t.replace(/,?\s*(?:và|,)\s*0 (?:module tự chọn|(?:buổi|ngày) Mentor định hướng)/g, '').replace(/([Tt]ặng) 0 (?:(?:buổi|ngày) Mentor định hướng|module tự chọn) và /g, '$1 ');
    /* Khóa ghi cố định thời lượng buổi (admin app › Khóa học, vd VSTEP 2 giờ theo chính sách khóa): câu "khoảng {mins} phút" thành "2 giờ", khớp app */
    const fill = (s) => gift0(String(s == null ? '' : s).replace(/(?:khoảng |chừng |~)?\{mins\} phút/gi, (m) => (VARS.minsLen ? (m[0] === 'K' || m[0] === 'C' ? VARS.minsLen[0].toUpperCase() + VARS.minsLen.slice(1) : VARS.minsLen) : m)).replace(/\{(\w+)\}/g, (m, k) => (k in VARS ? VARS[k] : m)));
    const T = (s) => esc(fill(s)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, h) => /^(https?:|mailto:|tel:|#|\/|\.\.?\/|[\w-]+\/)/i.test(h) ? `<a href="${h}"${/^tel:/i.test(h) ? ' data-track="call"' : ""}>${t}</a>` : t); /* chỉ nhận link http(s), mailto, tel, #, đường dẫn trong web: chặn javascript: */
    const P = (s) => esc(fill(s).replace(/\*\*?|\[|\]\([^)]*\)/g, '')); /* chữ thuần cho thẻ meta, alt */
    const SEC = C.sections || {};
    /* Chữ giao diện (nhãn ô, thông báo, tiêu đề cột, trang 404, chính sách...): sửa ở Quản trị web, ngay khối chứa chữ đó; ô trống thì dùng chữ mặc định ghi ở đây */
    const U = (p, d) => { const v = String(p).split('.').reduce((a, k) => (a == null ? undefined : a[k]), C); return v == null || v === '' ? d : v; };
    const UT = (p, d) => `<span${K(p)}>${T(U(p, d))}</span>`;
    const UJ = (p, d) => fill(U(p, d)).replace(/\*\*?/g, ''); /* chữ thuần gửi cho site.js (gắn bằng textContent) */
    const logoFoot = (pre) => (S.logo ? logoSrc(pre) : pre + 'assets/img/logo-white.png'); /* chân trang nền tối: logo trắng; anh tải logo riêng thì dùng logo đó */
    const LOGO = String(S.logo || 'assets/img/logo.png').trim(), FAV = String(S.favicon || 'assets/img/favicon.png').trim(), FAV_T = /\.webp$/i.test(FAV) ? 'image/webp' : /\.jpe?g$/i.test(FAV) ? 'image/jpeg' : 'image/png', favSrc = (pre) => esc(/^(https?:)?\/\//.test(FAV) ? FAV : pre + FAV.replace(/^\//, '')), logoSrc = (pre) => esc(/^(https?:)?\/\//.test(LOGO) ? LOGO : /^\//.test(LOGO) ? (/^https?:/.test(pre) ? pre.replace(/\/$/, '') : '') + LOGO : pre + LOGO); /* logo: Quản trị web › Cài đặt › Menu và chân trang */
    /* PG: trang đang dựng. Trang chủ ngắn gọn (khối có home:false chỉ hiện ở trang kỳ thi); trang VSTEP, APTIS là trang đích đầy đủ */
    let PG = 'home';
    /* exams.<kỳ thi>.hide: khối dùng chung không hợp kỳ thi này (vd TOEIC học bằng video nên ẩn khối 5 phần của buổi học); sửa ở Quản trị web › Trang <kỳ thi> › Khối ẩn trên trang này */
    const XC = () => (C.exams || {})[(VARS || {}).ex] || {};
    const on = (id) => (!SEC[id] || (SEC[id].on !== false && !(PG === 'home' && SEC[id].home === false))) && !(XC().hide || []).includes(id);

    /* ---------- Bé đồng hành ---------- */
    const BUD = Object.fromEntries(D.buddies.map((b) => [b.id, b]));
    const DEF = BUD[S.buddy] ? S.buddy : D.buddies[0].id; /* bé mặc định: chọn trong quản trị › Cài đặt chung */
    const art = (id, mood = 'hi', cls = '') => BUD[id].art[mood].replace('<svg class="mascot"', `<svg class="mascot${cls ? ' ' + cls : ''}"`).replace(/ width="56" height="56"/, '').replace(/ style="flex:none"/, '');
    const accentCss = (a) => `--bac:${a.ac};--bacD:${a.acD};--bacT:${a.acT};--bacI:${a.acI}`;
    const themeCss = D.buddies.map((b) => `html[data-bd=${b.id}]{${accentCss(b.accent)}}`).join('\n');
    const line = (k, i = 0) => { const L = (BUD[DEF].lines || {})[k] || [BUD[DEF][k] || BUD[DEF].hi]; return String(L[i % L.length]).replace('{n}', '4'); };

    /* ---------- Ảnh: 'may-tinh/ten' hoặc 'dien-thoai/ten' (ảnh chụp app có sẵn), hoặc đường dẫn/https tới ảnh khác ---------- */
    const imgDim = { 'may-tinh': [1600, 1000], 'dien-thoai': [780, 1688] };
    const kindOf = (ref) => (String(ref).startsWith('the/') ? 'the' : String(ref).startsWith('may-tinh/') ? 'may-tinh' : String(ref).startsWith('dien-thoai/') ? 'dien-thoai' : '');
    const srcOf = (ref) => kindOf(ref) ? `${PRE}assets/img/app/${ref}.webp?v=${vq(`assets/img/app/${ref}.webp`)}` : /^https?:\/\//.test(ref) ? ref : PRE + String(ref).replace(/^\//, '');
    /* Ảnh chụp app có thêm bản nhỏ (máy tính 800px, điện thoại 480px, tạo ở scripts/sync-from-app.js): điện thoại và màn nhỏ tải bản nhỏ */
    /* Điện thoại có thêm bản 300px (16/12/2026): ảnh điện thoại chỉ hiện rộng 96–230px nên bản 480 vẫn thừa; sizes="auto" để trình duyệt chọn theo bề rộng thật của ảnh tải lười */
    const SMALL = { 'may-tinh': [[800], '(max-width: 760px) 92vw, 640px'], 'dien-thoai': [[300, 480], 'auto, (max-width: 760px) 180px, 230px'] };
    /* Có bản nhỏ không: build.js (Node) xem file trên đĩa; khung xem trước của Quản trị web (trình duyệt, không có require) dùng danh sách env.small do build.js ghi vào du-lieu.js */
    const hasSmall = Array.isArray(env.small) ? (f) => env.small.includes(f)
      : typeof require === 'function' ? ((fs_, path_) => (f) => fs_.existsSync(path_.join(__dirname, '..', 'assets/img/app', f)))(require('fs'), require('path')) : () => false;
    const hasClipSmall = Array.isArray(env.small) ? (f) => env.small.includes('video/' + f)
      : typeof require === 'function' ? ((fs_, path_) => (f) => fs_.existsSync(path_.join(__dirname, '..', 'assets/video', f)))(require('fs'), require('path')) : () => false;
    const srcset = (ref, eager) => { const k = kindOf(ref), s = SMALL[k]; const ws = s ? s[0].filter((w) => hasSmall(ref + '-' + w + '.webp')) : []; if (!ws.length) return '';
      /* sizes="auto" chỉ dùng được với ảnh tải lười; điện thoại ở màn đầu là ảnh nhỏ đặt chồng lên máy tính (rộng ~96–190px) */
      const sz = eager ? (k === 'dien-thoai' ? '(max-width: 760px) 100px, 190px' : s[1].replace(/^auto,\s*/, '')) : s[1];
      return ` srcset="${esc(ws.map((w) => `${PRE}assets/img/app/${ref}-${w}.webp?v=${vq(`assets/img/app/${ref}-${w}.webp`)} ${w}w`).concat(`${srcOf(ref)} ${imgDim[k][0]}w`).join(', '))}" sizes="${sz}"`; };
    const img = (ref, alt, eager) => {
      if (kindOf(ref) === 'the') { const [w, h] = String(HV[`assets/img/app/${ref}.webp#wh`] || '820x700').split('x'), sm = `assets/img/app/${ref}-480.webp`;
        return `<img src="${esc(srcOf(ref))}"${HV[sm] ? ` srcset="${esc(`${PRE}${sm}?v=${vq(sm)} 480w, ${srcOf(ref)} 820w`)}" sizes="(max-width: 760px) 300px, 380px"` : ''} width="${w}" height="${h}" alt="${P(alt)}"${eager ? '' : ' loading="lazy"'} decoding="async">`; }
      const [w, h] = imgDim[kindOf(ref)] || [1600, 1000];
      return `<img src="${esc(srcOf(ref))}"${srcset(ref, eager)} width="${w}" height="${h}" alt="${P(alt)}"${eager ? (kindOf(ref) === 'dien-thoai' ? ' decoding="async"' : ' fetchpriority="high"') : ' loading="lazy" decoding="async"'}>`; /* chỉ ảnh máy tính màn đầu (ảnh lớn nhất, LCP) được ưu tiên tải */
    };
    const devOf = (ref) => kindOf(ref) === 'the' ? 'cut' : kindOf(ref) === 'dien-thoai' ? 'phone' : 'laptop'; /* cut = thẻ cắt cận assets/img/app/the/ (CARDS trong sync-from-app.js): chữ trong ảnh đọc được */
    /* Ảnh chụp nào có clip quay thật thì phát clip */
    const CLIP_OF = { 'dien-thoai/toeic-video': 'video-toeic-dien-thoai', 'dien-thoai/buoi-hoc': 'hoc-buoi-dien-thoai', 'may-tinh/buoi-hoc': 'hoc-buoi-may-tinh', 'may-tinh/doc-hieu': 'doc-hieu-may-tinh', 'dien-thoai/so-cau-sai': 'so-cau-sai-dien-thoai', 'dien-thoai/thi-thu-vstep': 'thi-thu-vstep-dien-thoai', 'dien-thoai/thi-thu-aptis': 'thi-thu-aptis-dien-thoai',
      'dien-thoai/buoi-hoc-aptis': 'hoc-buoi-aptis-dien-thoai', 'may-tinh/buoi-hoc-aptis': 'hoc-buoi-aptis-may-tinh',
      'dien-thoai/lo-trinh': 'lo-trinh-dien-thoai', 'may-tinh/lo-trinh': 'lo-trinh-may-tinh', 'dien-thoai/doc-hieu': 'doc-hieu-dien-thoai', 'may-tinh/thi-thu-vstep': 'thi-thu-vstep-may-tinh', 'may-tinh/thi-thu-aptis': 'thi-thu-aptis-may-tinh' };
    /* Màn đầu (hero) gọi device(..., false) nên luôn là ảnh tĩnh: ảnh lớn nhất màn đầu quyết định điểm tốc độ (LCP). docs/hieu-ung.md mục 3 */
    /* Ảnh chờ của clip: HTML gắn sẵn bản nhỏ (-300 điện thoại, -640 máy tính) để tắt JS vẫn thấy ảnh, Google vẫn có ảnh đại diện; site.js đổi lên bản lớn (data-poster) khi clip hiện to trên màn nét */
    const posterAttr = (name) => { const w = /dien-thoai/.test(name) ? 300 : 640, big = `${PRE}assets/video/${name}.webp?v=${vq(`assets/video/${name}.webp`)}`;
      return hasClipSmall(`${name}-${w}.webp`) ? ` poster="${PRE}assets/video/${name}-${w}.webp?v=${vq(`assets/video/${name}-${w}.webp`)}" data-poster="${big}" data-poster-w="${w}"` : ` poster="${big}"`; };
    const clip = (name, alt) => `<div class="scr"><video class="clip" muted loop playsinline preload="none"${posterAttr(name)} aria-label="${P(alt)}" data-clip><source src="${PRE}assets/video/${name}.mp4?v=${vq(`assets/video/${name}.mp4`)}" type="video/mp4"></video></div>`;
    const device = (ref, alt, eager, useClip = true) => { const c = useClip && CLIP_OF[ref]; return `<div class="${devOf(ref)}">${c && clips.has(c) ? clip(c, alt) : img(ref, alt, eager)}</div>`; };

    /* Màn đầu (22/12/2026, chung cho trang chủ, trang kỳ thi, landing): một điện thoại to + một thẻ cắt cận nằm lệch mép, thay cặp laptop + điện thoại nhỏ không đọc được chữ.
       cut = '' thì chỉ còn điện thoại. say = lời bé (HTML) đặt dưới. */
    const heroPic = (phone, alt, cut, say = '') => `<div class="hp${cut ? ' hp-2' : ''}"><div class="hp-phone">${device(phone, alt, true, false).replace(/sizes="[^"]*"/, 'sizes="(max-width: 900px) 260px, 320px"')}</div>${cut ? `<div class="hp-cut" aria-hidden="true">${img(cut, '', true)}</div>` : ''}${say}</div>`;
    const cutOf = (v, def) => (v === '-' ? '' : kindOf(v || '') === 'the' ? v : def);

    /* ---------- Khối dùng chung ---------- */
    /* Trên điện thoại (admin › từng khối › Trên điện thoại): show = đầy đủ, fold = chỉ tiêu đề + nút Xem thêm, hide = ẩn, swipe = thẻ vuốt ngang (Tính năng chi tiết) */
    const mob = (k) => ({ fold: ' m-fold', hide: ' m-hide', swipe: ' m-swipe' })[(SEC[k] || {}).mobile] || '';
    /* Khối thu gọn trên điện thoại = một HÀNG bấm được (tiêu đề + mũi tên), các khối gập liền nhau thành một danh sách; bấm lần nữa thì gập lại */
    const foldBtn = () => `<button type="button" class="m-more" data-m-more aria-expanded="false"><span class="vh"${K('settings.mobileMore')}>${T(S.mobileMore || 'Xem thêm')}</span>${ic('down', 20)}</button>`;
    const moreBtn = (k) => (SEC[k] || {}).mobile === 'fold' ? foldBtn() : '';
    const sec = (id, k, inner, opt = {}) => {
      const s = SEC[k] || {}, ex = VARS.ex;
      const eb = opt.eyebrow != null ? opt.eyebrow : (ex && s.eyebrowExam) || s.eyebrow;
      const h2 = opt.h2 != null ? opt.h2 : (ex && s.h2Exam) || s.h2;
      const p = opt.p != null ? opt.p : (ex && s.pExam) || s.p;
      const kk = (f) => K(`sections.${k}.${ex && s[f + 'Exam'] && opt[f] == null ? f + 'Exam' : f}`);
      return `<section class="sec${opt.cls ? ' ' + opt.cls : ''}${mob(k)}"${id ? ` id="${id}"` : ''}><div class="wrap"><div class="sec-h${opt.center ? ' c' : ''} rv"><div class="eyebrow"${opt.ekey ? K(opt.ekey) : kk('eyebrow')}>${T(eb)}</div><h2${opt.hkey ? K(opt.hkey) : kk('h2')}>${T(h2)}</h2>${p ? `<p${opt.pkey ? K(opt.pkey) : kk('p')}>${T(p)}</p>` : ''}${moreBtn(k)}</div>${inner}</div></section>`;
    };
    const checks = (L, key) => `<ul>${L.map((t, i) => /\bTặng 0 /.test(fill(t)) ? '' : `<li>${ic('check')}<span${K(key + '.' + i)}>${T(t)}</span></li>`).join('')}</ul>`;
    const say = (mood, text, key) => `<div class="say">${art(DEF, mood)}<p class="bd-bub"><b data-bdname>${esc(BUD[DEF].name)}:</b> <span${K(key)}>${T(text)}</span></p></div>`;
    const callout = (pos, html, cls = '') => `<div class="co co-${pos}${cls ? ' ' + cls : ''}" aria-hidden="true">${html}</div>`;
    const coSay = (pos, mood, k, i) => callout(pos, `${art(DEF, mood)}<span><b data-bdname>${esc(BUD[DEF].name)}:</b> <span data-line="${k}:${i}">${esc(line(k, i))}</span></span>`, 'co-say');
    const coChip = (pos, icon, html, tone = '') => callout(pos, `<span class="ico ${tone}">${ic(icon, 18)}</span><span>${html}</span>`, 'co-chip');
    const stage = (inner, cos = '', kind = 'ph') => `<div class="stage stage-${kind} rv">${inner}${cos}</div>`;

    const statsBar = (s, ex) => (XC().stats || []).length ? `<div class="stats card rv" role="list">${XC().stats.map((x, i) => `<div class="stat" role="listitem"><b${K(`exams.${ex}.stats.${i}.n`)}>${T(x.n)}</b><span${K(`exams.${ex}.stats.${i}.t`)}>${T(x.t)}</span></div>`).join('')}</div>` : `<div class="stats card rv" role="list">
  <div class="stat" role="listitem">${numB(s.courses)}<span${K('counts.labels.courses')}>${T(String(U('counts.labels.courses', 'khóa {ex}')).replace(/\{ex\}/g, ex || EXTX('và', s === LANST ? BASE : undefined)))}</span></div>
  <div class="stat" role="listitem">${numB(openSes(ex ? [ex] : s === LANST ? BASE : null))}${UT('counts.labels.sessions', 'bài học đã mở trên app')}</div>
  <div class="stat" role="listitem">${numB(s.practice)}${UT('counts.labels.practice', 'bài luyện')}</div>
  <div class="stat" role="listitem">${numB(s.mocks)}${UT('counts.labels.mocks', 'đề thi thử có bấm giờ')}</div>
</div>`;

    /* Bốn chuyện người tự học hay vướng (chỉ nói tính năng có thật) */
    const painBlock = () => `<div class="grid g4 pains">${(C.pains || []).map((x, k) => `<a class="pain card rv" style="--d:${k * 70}ms" href="${esc(x.link || '#')}"><span class="ico ${esc(x.tone || '')}">${ic(x.icon || 'check')}</span><h3${K(`pains.${k}.h`)}>${T(x.h)}</h3><p${K(`pains.${k}.p`)}>${T(x.p)}</p><span class="go"><span${K('sections.van-de.go')}>${T((SEC['van-de'] || {}).go || 'Xem cách gỡ')}</span> ${ic('arrow', 16)}</span></a>`).join('')}</div>`;

    /* Bên trong app: 3 clip quay thật, bấm tab để đổi (giống thanh chọn .sh-seg của app). Clip quay bằng scripts/record-clips.js */
    const DEMO_SRC = [
      { k: 'hoc', icon: 'book', dev: 'laptop', ref: 'may-tinh/buoi-hoc', mRef: 'dien-thoai/buoi-hoc' },
      { k: 'doc', icon: 'read', dev: 'laptop', ref: 'may-tinh/doc-hieu' },
      { k: 'sai', icon: 'redo', dev: 'phone', ref: 'dien-thoai/so-cau-sai' }
    ];
    /* Trang APTIS chỉ chiếu cảnh APTIS: buổi học APTIS và thi thử APTIS (nút thứ 4 trong C.demos) */
    const DEMO_AP = [
      { k: 'hoc', n: 0, icon: 'book', dev: 'laptop', ref: 'may-tinh/buoi-hoc-aptis', mRef: 'dien-thoai/buoi-hoc-aptis' },
      { k: 'thi', n: 3, icon: 'clock', dev: 'laptop', ref: 'may-tinh/thi-thu-aptis', mRef: 'dien-thoai/thi-thu-aptis' }
    ];
    const demoBlock = (ex) => {
      const L = (ex === 'APTIS' && clips.has('hoc-buoi-aptis-may-tinh') && (C.demos || [])[3] ? DEMO_AP : DEMO_SRC).map((x, i) => { const n = x.n != null ? x.n : i; return Object.assign({}, x, (C.demos || [])[n] || {}, { n }); });
      return `<div class="demo rv" data-demo>
  <div class="demo-tabs" role="tablist" aria-label="Chọn đoạn xem">${L.map((x, i) => `<button type="button" role="tab" aria-selected="${i === 0}" aria-controls="demo-${x.k}" id="tab-${x.k}" data-tab="${x.k}"><span class="ico ${['', 'p', 'b'][i]}">${ic(x.icon)}</span><span><b${K(`demos.${x.n}.t`)}>${T(x.t)}</b><small${K(`demos.${x.n}.d`)}>${T(x.d)}</small></span><i class="bar"></i></button>`).join('')}</div>
  <div class="demo-stage stage stage-lg">${L.map((x, i) => `<div class="demo-pane dev-${x.dev}" role="tabpanel" id="demo-${x.k}" aria-labelledby="tab-${x.k}"${i ? ' hidden' : ''}>${x.mRef && clips.has(CLIP_OF[x.mRef]) ? `<div class="only-d">${device(x.ref, x.t + ' trong app')}</div><div class="only-m">${device(x.mRef, x.t + ' trên điện thoại')}</div>` : device(x.ref, x.t + ' trong app')}</div>`).join('')}
    ${coSay('tl', 'ok', 'ok', 1)}
  </div>
</div>`;
    };

    /* Học thử ngay trên web: một phần học mini giống hệt nhịp app (lật thẻ, chọn đáp án, đúng sai), có combo,
       bé phản ứng theo từng câu, xong phần thì ăn mừng và mời học tiếp. Câu hỏi sửa trong quản trị › Học thử. */
    const gameBlock = (dau) => { /* dau = đặt ở màn đầu: câu chọn đáp án đứng trước để nhìn là biết bấm */
      /* Trang kỳ thi có bộ câu riêng (exams.<ex>.game) thì dùng bộ đó, không lặp lại câu của trang chủ */
      const XG = VARS.ex && (((C.exams || {})[VARS.ex] || {}).game || {}), own = !!(XG && (XG.items || []).some((x) => x.on !== false)), GP = own ? `exams.${VARS.ex}.game` : 'game';
      const G = own ? Object.assign({}, C.game || {}, { items: XG.items, setNames: (XG.setNames || []).length ? XG.setNames : [] }) : (C.game || {}), L = (G.items || []).filter((x) => x.on !== false), s = SEC['lam-thu'] || {};
      if (!L.length) return '';
      const NUMS = [...new Set(L.map((x) => +x.set || 1))].sort((a, b) => a - b), SETS = NUMS.map((n) => { const Q = L.filter((x) => (+x.set || 1) === n), f = dau ? Q.find((x) => x.t === 'pick') : null; return f ? [f].concat(Q.filter((x) => x !== f)) : Q; });
      const setName = (n) => (G.setNames || [])[n - 1] || 'Bộ ' + n;
      const maxP = Math.max(1, +G.maxPlays || 5), fill = (t) => T(String(t || '').replace(/\{max\}/g, maxP));
      const AB = 'ABCD';
      const item = (x, i) => { /* i = thứ tự trong bộ */
        const k = `${GP}.items.${(G.items || []).indexOf(x)}`;
        if (x.t === 'flip') return `<div class="gm-q" data-t="flip" data-i="${i}"${i ? ' hidden' : ''}><span class="tag ac">${UT('game.tags.flip', 'Thẻ từ')}</span><p class="gm-ask"${K(k + '.ask')}>${T(x.ask || G.flipAsk)}</p><button type="button" class="gm-card" aria-label="Lật thẻ"><span class="gm-front"><b${K(k + '.word')}>${T(x.word)}</b><i${K(k + '.ex')}>${T(x.ex)}</i><small${K('game.flipHint')}>${T(U('game.flipHint', 'Bấm để xem nghĩa'))}</small></span><span class="gm-back"><b${K(k + '.mean')}>${T(x.mean)}</b><i>${T(x.word)}</i></span></button></div>`;
        if (x.t === 'match') { /* Nối cặp (như dạng match của app): bên phải xáo cố định để trang không đổi mỗi lần build */
          const P = (x.pairs || []).map((l) => String(l).split(/\s+=\s+/)).filter((r) => r.length === 2), n = P.length, ro = P.map((_, j) => (j * 3 + 1) % n);
          const R = new Set(ro).size === n ? ro : P.map((_, j) => n - 1 - j);
          return `<div class="gm-q" data-t="match" data-i="${i}"${i ? ' hidden' : ''}><span class="tag ac">${UT('game.tags.match', 'Nối cặp')}</span><p class="gm-ask"${x.ask ? K(k + '.ask') : K('game.matchAsk')}>${T(x.ask || G.matchAsk || 'Nối cặp đúng')}</p><div class="gm-match"><div>${P.map((r, j) => `<button type="button" class="tile" data-m="L${j}">${T(r[0])}</button>`).join('')}</div><div>${R.map((j) => `<button type="button" class="tile" data-m="R${j}">${T(P[j][1])}</button>`).join('')}</div></div><p class="gm-why" hidden${K(k + '.why')}>${T(x.why || '')}</p></div>`;
        }
        if (x.t === 'order') { /* Sắp xếp câu (như dạng order của app) */
          const SS = String(x.sent || '').trim(), W = (SS.includes('|') ? SS.split(/\s*\|\s*/) : SS.split(/\s+/)).filter(Boolean), n = W.length;
          let ord = W.map((_, j) => (j * 5 + 2) % n); if (new Set(ord).size !== n || ord.every((v, j) => v === j)) ord = W.map((_, j) => n - 1 - j);
          return `<div class="gm-q" data-t="order" data-n="${n}"${SS.includes('|') ? ' data-long' : ''} data-i="${i}"${i ? ' hidden' : ''}><span class="tag ac">${SS.includes('|') ? 'Sắp xếp thứ tự' : 'Sắp xếp câu'}</span><p class="gm-ask"${x.ask ? K(k + '.ask') : K('game.orderAsk')}>${T(x.ask || G.orderAsk || 'Ghép thành câu')}</p>${x.mean ? `<p class="gm-mean"${K(k + '.mean')}>${T(x.mean)}</p>` : ''}<div class="gm-line" aria-label="Câu bạn ghép"><span class="gm-ph"${K('game.orderPh')}>${T(U('game.orderPh', 'Bấm các ô chữ bên dưới…'))}</span></div><div class="gm-bank">${ord.map((j) => `<button type="button" class="tile" data-w="${j}">${esc(W[j])}</button>`).join('')}</div><p class="gm-why" hidden${K(k + '.why')}>${T(x.why || '')}</p></div>`;
        }
        if (x.t === 'fill') { /* Điền từ: gõ từ còn thiếu vào chỗ ___; chấp nhận nhiều đáp án, không phân biệt hoa thường */
          const ans = (x.ans || []).map((a) => String(a).trim()).filter(Boolean), parts = String(x.q || '').split(/_{2,}/);
          const qh = parts.length > 1 ? parts.map(T).join('<span class="gm-blank" aria-hidden="true">?</span>') : T(x.q);
          return `<div class="gm-q" data-t="fill" data-ans="${esc(JSON.stringify(ans))}" data-i="${i}"${i ? ' hidden' : ''}><span class="tag ac">${UT('game.tags.fill', 'Điền từ')}</span><p class="gm-ask"${K(k + '.q')}>${qh}</p>${x.mean ? `<p class="gm-mean"${K(k + '.mean')}>${T(x.mean)}</p>` : ''}<div class="gm-fill"><input class="gm-in" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Từ cần điền" placeholder="Gõ từ còn thiếu"><button type="button" class="btn b-f" data-check>${UT('game.checkBtn', 'Kiểm tra')}</button></div><p class="gm-why" hidden${K(k + '.why')}>${T(x.why || '')}</p></div>`;
        }
        if (x.t === 'read') { /* Đọc hiểu: đoạn ngắn, chọn đáp án; trả lời xong thì tô câu chứa thông tin */
          const S = (x.para || []).map((p) => String(p).trim()).filter(Boolean), hl = (+x.hl || 0) - 1;
          return `<div class="gm-q" data-t="read" data-a="${+x.a || 0}" data-i="${i}"${i ? ' hidden' : ''}><span class="tag ac">${UT('game.tags.read', 'Đọc hiểu')}</span><div class="gm-para">${S.map((p, j) => `<span${j === hl ? ' data-s="hl"' : ''}${K(k + '.para.' + j)}>${T(p)}</span>`).join(' ')}</div><p class="gm-ask"${K(k + '.q')}>${T(x.q)}</p><div class="gm-opts">${(x.opts || []).map((o, n) => `<button type="button" class="opt" data-k="${n}"><span class="key">${AB[n]}</span>${T(o)}</button>`).join('')}</div><p class="gm-why" hidden${K(k + '.why')}>${T(x.why || '')}</p></div>`;
        }
        if (x.t === 'gap') { /* Chọn từ cho chỗ trống: {đúng*|sai|sai} trong đoạn; chọn đủ các chỗ là tự chấm */
          const html = esc(String(x.text || '')).replace(/\{([^}]+)\}/g, (_, g) => {
            const ch = g.split('|').map((s) => s.trim()).filter(Boolean);
            return `<span class="gm-gap">${ch.map((c) => `<button type="button" class="gch"${c.endsWith('*') ? ' data-ok' : ''}>${c.replace(/\*$/, '')}</button>`).join('')}</span>`;
          });
          return `<div class="gm-q" data-t="gap" data-i="${i}"${i ? ' hidden' : ''}><span class="tag ac">${UT('game.tags.gap', 'Chọn từ cho chỗ trống')}</span><p class="gm-ask"${x.ask ? K(k + '.ask') : ''}>${T(x.ask || 'Chọn từ đúng cho mỗi chỗ trống')}</p><p class="gm-gaps">${html}</p><p class="gm-why" hidden${K(k + '.why')}>${T(x.why || '')}</p></div>`;
        }
        if (x.t === 'tf') return `<div class="gm-q" data-t="tf" data-a="${x.a ? 1 : 0}" data-i="${i}"${i ? ' hidden' : ''}><span class="tag ac">${UT('game.tags.tf', 'Đúng hay sai')}</span><p class="gm-ask"${K(k + '.q')}>${T(x.q)}</p><div class="gm-tf"><button type="button" class="opt" data-k="1">${ic('check', 18)}Đúng</button><button type="button" class="opt" data-k="0">${ic('x', 18)}Sai</button></div><p class="gm-why" hidden${K(k + '.why')}>${T(x.why)}</p></div>`;
        return `<div class="gm-q" data-t="pick" data-a="${+x.a || 0}" data-i="${i}"${i ? ' hidden' : ''}><span class="tag ac">${UT('game.tags.pick', 'Chọn đáp án')}</span><p class="gm-ask"${K(k + '.q')}>${T(x.q)}</p><div class="gm-opts">${(x.opts || []).map((o, n) => `<button type="button" class="opt" data-k="${n}"><span class="key">${AB[n]}</span>${T(o)}</button>`).join('')}</div><p class="gm-why" hidden${K(k + '.why')}>${T(x.why)}</p></div>`;
      };
      const side = `<aside class="gm-side"><div class="co co-say gm-co">${art(DEF, 'hi')}<span><b data-bdname>${esc(BUD[DEF].name)}:</b> ${dau ? `<span${K('game.heroSay')}>${T(U('game.heroSay', 'Bạn chọn thử một đáp án nhé'))}</span>` : `<span data-line="hi:0">${esc(line('hi', 0))}</span>`}</span></div>
${SETS.length > 1 ? `<div class="gm-pick"><span class="lp-l"${K('game.pickLabel')}>${T(G.pickLabel || 'Chọn bộ câu')}</span><div class="sh-seg gm-sets" role="radiogroup" aria-label="Bộ câu">${NUMS.map((n, i) => `<button type="button" role="radio" aria-checked="${i ? 'false' : 'true'}" data-pick="${i}"><span>${esc(setName(n))}<small>${SETS[i].length} câu</small></span></button>`).join('')}</div></div>` : ''}</aside>`;
      return `<div class="gm stage rv${SETS.length > 1 ? ' has-side' : ''}" data-game data-max="${maxP}"${env.edit ? ' data-nolimit' : ''}>
  ${side}
  <div class="gm-box card">
    <div class="gm-top"><div class="gm-bar" role="progressbar" aria-label="Tiến độ" aria-valuemin="0" aria-valuemax="${SETS[0].length}" aria-valuenow="0"><i></i></div><span class="gm-num"><b data-stt>1</b>/<span data-tong>${SETS[0].length}</span></span></div>
    <p class="gm-hint">${ic('tap', 18)}${UT('game.hint', 'Bạn làm thử ngay, không cần đăng ký')}</p>
    <span class="gm-combo" hidden aria-live="polite">${ic('flame', 16)}Combo <b data-combo>3</b></span>
    <div class="gm-body">${SETS.map((S, n) => `<div class="gm-set" data-set="${n}"${n ? ' hidden' : ''}>${S.map(item).join('')}</div>`).join('')}</div>
    <div class="gm-fb" hidden><div class="say">${art(DEF, 'ok')}<p class="bd-bub"><b data-bdname>${esc(BUD[DEF].name)}:</b> <span data-say></span></p></div><button type="button" class="btn b-f" data-next>${UT('game.nextBtn', 'Tiếp tục')} ${ic('next', 16)}</button></div>
    <div class="gm-end" hidden>${art(DEF, 'win')}<h3${K('game.endTitle')}>${T(G.endTitle)}</h3><div class="gm-stats"><div><b data-end="combo">0</b>${UT('game.statCombo', 'combo dài nhất')}</div><div><b data-end="right">0</b>${UT('game.statRight', 'câu đúng')}</div></div><p class="muted"${K('game.endText')}>${T(G.endText)}</p>${(D.titles || []).length ? `<div class="titles">${(D.titles || []).slice(0, 3).map((t) => `<span class="ttl" style="--c:${esc(t.color)}"><i aria-hidden="true">${t.pic}</i>${esc(t.title)}</span>`).join('')}</div>` : ''}<p class="gm-last" hidden>${ic('bulb', 16)}<span>${fill(G.outTitle)}</span></p><div class="acts"><!--gm-tv--><a class="btn b-f" href="#lap-lo-trinh">${ic('calendar', 18)}<span${K('home.btnPlan')}>${T(U('home.btnPlan', 'Tư vấn lộ trình'))}</span></a><!--gm-dk--><a class="btn b-f" href="${zalo}" target="_blank" rel="noopener" data-pop="${MO ? 'mo' : ''}">${ic('reg', 18)}<span${K('game.btnLead')}>${T(G.btnLead)}</span></a><!--gm-het-->${PRE_LAUNCH ? `<a class="btn b-o" href="${zalo}" target="_blank" rel="noopener" data-pop="full">${ic('zalo', 18)}<span${K('launch.gameBtn')}>${T(LN.gameBtn || 'Đăng ký giữ giá')}</span></a>` : `<!--gm-app--><a class="btn b-o" href="${appLink()}" data-track="app" rel="noopener">${ic('play', 18)}<span${K('game.btnApp')}>${T(G.btnApp)}</span></a><!--gm-happ-->`}</div><button type="button" class="gm-again" data-again data-tpl="${esc(G.againLeft || 'Làm bộ khác')}">${ic('redo', 16)}<span${K('game.againLeft')}>${T(String(G.againLeft || 'Làm bộ khác').replace(/\{left\}/g, maxP - 1))}</span></button></div>
    <div class="gm-out" hidden>${art(DEF, 'think')}<h3${K('game.outTitle')}>${fill(G.outTitle)}</h3><p class="muted"${K('game.outText')}>${fill(G.outText)}</p><div class="acts"><a class="btn b-f" href="${zalo}" target="_blank" rel="noopener" data-pop="${MO ? 'mo' : ''}">${ic('reg', 18)}<span>${T(G.btnLead)}</span></a><a class="btn b-o" href="${zalo}" target="_blank" rel="noopener" data-track="zalo">${ic('zalo', 18)}${UT('game.btnZalo', 'Nhắn Zalo')}</a></div></div>
  </div>
</div>`;
    };

    const stepsBlock = (ex) => `<ol class="steps">${(C.steps || []).map((x, i, A) => `<li class="card rv" style="--d:${i * 60}ms"><span class="n">${i + 1}</span><b${i === A.length - 1 && ex ? '' : K(`steps.${i}.b`)}>${i === A.length - 1 && ex ? ex : T(x.b)}</b><span${K(`steps.${i}.s`)}>${T(x.s)}</span></li>`).join('')}</ol>`;

    /* Khối tính năng chi tiết: chữ, ảnh, chú thích nổi sửa trong quản trị; vị trí chú thích và câu bé nói theo mã khối */
    const DECOR = {
      /* Câu bé nói đặt ở góc còn trống (trên/dưới khung), không đè lên ảnh app (16/12/2026: trước nằm giữa cạnh trái/phải, đè vào màn hình) */
      'buoi-hoc': { chips: [['tr', 'bolt', 'a'], ['bl', 'cards', 'p']], say: ['tl', 'think', 'think', 3] },
      'so-cau-sai': { chips: [['tl', 'redo', 'b'], ['br', 'check', 'g']], say: ['tr', 'think', 'tease', 4] },
      'lo-trinh': { chips: [['tl', 'clock', ''], ['br', 'check', 'g']] },
      'thi-thu': { chips: [['tr', 'timer', 'g'], ['bl', 'shield', 'b']] },
      'hoc-nhu-choi': { chips: [['tl', 'flame', 'a'], ['br', 'award', '']], say: ['tr', 'combo', 'combo', 0] }
    };
    const FEATS = (ex) => (C.feats || []).map((f, i) => [f, i]).filter(([f]) => f.on !== false).map(([f, i], n) => {
      const sfx = ex && ex !== 'VSTEP' ? ex[0] + ex.slice(1).toLowerCase() : '', key = `feats.${i}`;
      const pick = (k) => (sfx && f[k + sfx] ? [f[k + sfx], k + sfx] : [f[k], k]); /* bản riêng theo kỳ thi: h3Aptis, h3Toeic... */
      const [h3, hk] = pick('h3'), [p, pk] = pick('p'), [items, ik] = pick('items'), [ref] = pick('img');
      const dec = DECOR[f.id] || { chips: [['tl', 'check', 'g'], ['br', 'sparkle', '']] };
      const cos = (f.chips || []).slice(0, 2).map((t, j) => { const d = dec.chips[j] || dec.chips[0]; return coChip(d[0], d[1], T(t), d[2]); }).join('') + (dec.say && devOf(ref) === 'phone' ? coSay.apply(null, dec.say) : '');
      const extraHtml = f.id === 'hoc-nhu-choi' ? `<div class="titles">${(D.titles || []).filter((t) => !t.exam || !VARS.ex || t.exam === VARS.ex).slice(0, 6).map((t) => `<span class="ttl" style="--c:${esc(t.color)}"><i aria-hidden="true">${t.pic}</i>${esc(t.title)}</span>`).join('')}</div>` : '';
      return `<div class="feat${n % 2 ? ' rev' : ''} feat-${devOf(ref)}"${f.id ? ` id="${esc(f.id)}"` : ''}><div class="txt rv"><div class="eyebrow"${K(key + '.eyebrow')}>${T(f.eyebrow)}</div><h3${K(key + '.' + hk)}>${T(h3)}</h3><p${K(key + '.' + pk)}>${T(p)}</p>${items && items.length ? checks(items, key + '.' + ik) : ''}${extraHtml}</div><div class="pic">${stage(device(ref, f.alt || h3), cos, devOf(ref) === 'laptop' ? 'lap' : 'ph')}</div></div>`;
    }).join('');

    const MINIS = () => (C.minis || []).map((x, k) => `<div class="mini card rv" style="--d:${(k % 3) * 60}ms"><span class="ico ${esc(x.tone || '')}">${ic(x.icon || 'check')}</span><h3${K(`minis.${k}.h`)}>${T(x.h)}</h3><p${K(`minis.${k}.p`)}>${T(x.p)}</p></div>`).join('');

    /* Module mua thêm (giá và số bài dùng thử lấy từ app) */
    const MOD_ICON = { vocab: 'image', type: 'keyboard', dict: 'headphones', pic: 'image', shadow: 'mic', phrase: 'quote' };
    const modBlock = () => `<div class="grid g3 mods">${(D.modules || []).map((m, k) => `<div class="mod card rv" style="--d:${(k % 3) * 60}ms;--mc:${esc(m.color)};--mt:${esc(m.tint)}"><span class="ico">${ic(MOD_ICON[m.id] || 'grid')}</span><h3>${esc(m.name)}</h3><p>${esc(m.desc)}</p>${m.so ? `<div class="mod-f"><b>${esc(m.so)}</b></div>` : ''}</div>`).join('')}</div>
<p class="note rv">${ic('bulb')}<span${K('sections.module.note')}>${T(String((SEC.module || {}).note || ''))}</span></p>`;

    const buddyBlock = () => {
      const b = BUD[DEF], s = SEC['be-dong-hanh'] || {};
      return `<div class="buddy card rv" data-buddy>
  <div class="big">${art(DEF, 'hi')}</div>
  <div>
    <div class="sh-seg" role="radiogroup" aria-label="Chọn bạn đồng hành">${D.buddies.map((x) => `<button type="button" role="radio" aria-checked="${x.id === DEF}" data-bd="${x.id}">${art(x.id, 'hi')}<span>${esc(x.name)}<small>${esc(x.style)}</small></span></button>`).join('')}</div>
    <h3 data-f="name">${esc(b.name)} <span class="tag ac" data-f="style">${esc(b.style)}</span></h3>
    <p class="muted" data-f="desc">${esc(b.desc)}</p>
    <div class="lines">
      <p class="bd-bub"><small${K('sections.be-dong-hanh.lineHi')}>${T(U('sections.be-dong-hanh.lineHi', 'Lúc mở app'))}</small><span data-f="hi">${esc(b.hi)}</span></p>
      <p class="bd-bub"><small${K('sections.be-dong-hanh.lineOk')}>${T(U('sections.be-dong-hanh.lineOk', 'Lúc bạn làm đúng'))}</small><span data-f="ok">${esc(b.ok)}</span></p>
      <p class="bd-bub"><small${K('sections.be-dong-hanh.lineNo')}>${T(U('sections.be-dong-hanh.lineNo', 'Lúc bạn làm sai'))}</small><span data-f="no">${esc(b.no)}</span></p>
    </div>
    <p class="muted" style="font-size:14px"${K('sections.be-dong-hanh.note')}>${T(s.note)}</p>
  </div>
</div>
<script type="application/json" id="bd-data">${JSON.stringify(Object.fromEntries(D.buddies.map((x) => [x.id, { name: x.name, style: x.style, desc: x.desc, hi: x.hi, ok: x.ok, no: x.no, lines: x.lines, arts: Object.fromEntries(['hi', 'ok', 'win', 'think', 'combo', 'sad'].map((m) => [m, art(x.id, m)])) }]))).replace(/</g, '\\u003c')}</script>`;
    };

    /* Học phí theo cách bán của app (15/12/2026): Khóa lẻ / Trọn bộ (nổi bật) / Trọn bộ + Mentor, thêm nút "Chưa chắc, cần tư vấn".
       Giá, tên, quà tặng lấy từ app (A.APP_PLANS); chữ quyền lợi sửa ở Quản trị web › Khối giá & đăng ký › Học phí. {kythi} = kỳ thi của trang, {n} = số khóa trong lộ trình. */
    /* Không chọn kỳ thi (trang chủ): hai kỳ thi khác số khóa thì ghi khoảng "3–4", không lấy số lớn nhất (Trọn bộ VSTEP không có 4 khóa) */
    const PATHN = (ex) => { if (MO && ex) return sellOf(ex).length; if (ex) return ((D.paths || {})[ex] || []).length; const n = BASE.map((e) => ((D.paths || {})[e] || []).length).filter(Boolean); const lo = Math.min(...n), hi = Math.max(...n); return n.length && lo !== hi ? lo + '–' + hi : (n.length ? hi : 0); };
    const byEx = (f) => Object.fromEntries(EXS.map((e) => [e, f(e)]));
    const kyThi = (ex) => ex || EXTX('hoặc', BASE);
    const planTx = (t, ex) => String(t || '').replace(/\{kythi\}/g, kyThi(ex)).replace(/\{n\}/g, PATHN(ex)).replace(/\s+/g, ' ').trim();
    /* Chữ nhỏ sau giá (17/12/2026 anh duyệt): giá trả một lần cho một khóa / một gói, {thang} là thời hạn học; tránh "/ 6 tháng" bị hiểu là trả theo kỳ. Sửa ở Quản trị web › Học phí */
    const perTx = (k, d, m) => T(String(U('sections.hoc-phi.' + k, d)).replace(/\{thang\}/g, m));
    const perLe = (m) => perTx('leUnit', '/ khóa · học trong {thang} tháng', m), perGoi = (m) => perTx('fullUnit', '/ cả lộ trình · học trong {thang} tháng', m);
    /* Bán theo tháng: mỗi mốc tháng một thẻ (mốc, giá lấy từ app); nhiều nhóm giá thì có thanh chọn kỳ thi */
    const HP = (k, d) => T(U('sections.hoc-phi.' + k, d)), HPT = (k, d) => `<span${K('sections.hoc-phi.' + k)}>${HP(k, d)}</span>`;
    const moFill = (t, q) => String(t).replace(/\{thang\}/g, q.months).replace(/\{gia\}/g, vnd(q.price)).replace(/\{moithang\}/g, vnd(Math.round(q.price / q.months / 1000) * 1000)).replace(/\{pt\}/g, q.off);
    /* Chọn số tháng bằng thanh trượt 1 đến MO_MAX (anh chốt 22/12/2026), tên, giá, hạn học hiện ngay dưới; site.js (data-mo-buy) đổi theo tay kéo, công thức App.goalMonthPrice.
       Kỳ thi chưa mở đủ buổi thì nút chính là Hỏi lịch mở (sang Zalo), không mời mua. gon: thẻ gọn ở đầu landing Học phí */
    const moTicks = () => { const n = MO_MAX - 1 || 1, ST = MO_STARS, M = [...new Set(MO_MARKS.concat(ST, MO_MAX))].sort((a, b) => a - b); return `<div class="pl-ticks" aria-hidden="true">${M.map((v) => `<span class="${v === 1 ? 'l' : v === MO_MAX ? 'r' : ''}" style="left:${(v - 1) / n * 100}%">${v === MO_MAX ? moFill(HP('moName', '{thang} tháng'), { months: v, price: 0, off: 0 }) : v}${ST.includes(v) ? ' <i>★</i>' : ''}</span>`).join('')}</div>${saoTx()}`; };
    const saoTx = () => (MO_STARS.length && BTX.moStar ? `<p class="pl-sao"><i aria-hidden="true">★</i> ${esc(BTX.moStar)}<span class="vh">: ${MO_STARS.join(', ')}</span></p>` : ''); /* mốc giảm sâu: GOAL.mStars, chữ UI_TEXT.moStar của app */
    const moRange = (attr, m, label) => `<input type="range" class="pl-range" min="1" max="${MO_MAX}" step="1" value="${m}" autocomplete="off" ${attr} aria-label="${P(label)}" style="--p:${(m - 1) / (MO_MAX - 1 || 1) * 100}%">${moTicks()}`;
    /* Dưới thanh trượt: hạn học và một câu so số tháng với lộ trình khách vừa tính ở Chọn lộ trình (site.js moFitTx); chưa trả lời thì mời trả lời. Không giá mỗi tháng, không tiết kiệm % */
    const moFitT = () => ({ han: T(U('sections.hoc-phi.moHan', 'Học từ hôm nay tới {ngay}.')), ok: T(U('sections.hoc-phi.moFitOk', '{thang} tháng là đủ để bạn học hết lộ trình.')), less: T(U('sections.hoc-phi.moFitLess', 'Bạn cần khoảng {can} tháng để học hết lộ trình.')), more: T(U('sections.hoc-phi.moFitMore', 'Bạn chỉ cần {can} tháng để học hết lộ trình.')), late: T(U('sections.lap-lo-trinh.moLate', 'Tới ngày thi bạn chưa kịp học hết lộ trình. App gợi ý gói {goi} tháng.')), ask: T(U('sections.hoc-phi.moFitAsk', 'Chưa biết cần mấy tháng? Trả lời vài câu')) });
    const moG = () => ({ mOn: true, mTable: GG.mTable, mPrice: GG.mPrice, mStep: GG.mStep, mMaxOff: GG.mMaxOff, mMax: GG.mMax, mPacks: GG.mPacks });
    const moBuy = (G, ex, o = {}) => { const s = SEC['hoc-phi'] || {}, m0 = 1; /* data-mo=calc: site.js hiện khi trang có khối Chọn lộ trình mà khách chưa tính; lúc đó Tư vấn lộ trình là nút chính, Đăng ký {thang} tháng thành nút phụ (anh 23/12/2026: khách chưa biết giá này là sao mà đã mời mua) */
      const gs = G.map((g) => ({ ex: g.ex, goal: g.goal || '', one: ex || (g.exs.every((e) => e === g.exs[0]) ? g.exs[0] : ''), exs: g.exs, name: packOf(g.ex)[1] ? moNm(g.ex) : String(GG.mName || 'Gói {goi} {thang} tháng').replace(/\{(goi|kythi)\}/g, g.labels.join(', ')), soon: g.exs.every((e) => byOpen(e)) }));
      const g0 = gs[0], q = moQ(m0, g0.ex, G[0].goal);
      const tx = { name: '{thang} tháng', btn: TV ? tvTx(U('sections.hoc-phi.moBtnTv', '')) : U('sections.hoc-phi.moBtn', 'Đăng ký {thang} tháng'), n: U('sections.hoc-phi.moName', '{thang} tháng') };
      const data = { G: moG(), gs, tx, fit: moFitT() };
      return `<div class="card mo-buy${o.gon ? ' gon' : ''}" data-mo-buy><script type="application/json" data-mo-data>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
  ${G.length > 1 ? `<div class="sh-seg mo-seg" role="radiogroup" aria-label="${P(U('sections.hoc-phi.moPick', 'Bạn thi gì?'))}">${G.map((g, i) => `<button type="button" role="radio" aria-checked="${!i}" data-mo-tab="${i}">${esc(g.labels.join(', '))}</button>`).join('')}</div>` : ''}
  <div class="mo-l"><b${K('sections.hoc-phi.moAsk')}>${HP('moAsk', 'Bạn muốn học mấy tháng?')}</b><output data-mo="n" aria-hidden="true">${moFill(HP('moName', '{thang} tháng'), q)}</output></div>
  ${moRange('data-mo-r', m0, U('sections.hoc-phi.moAsk', 'Bạn muốn học mấy tháng?'))}
  <div class="mo-info" aria-live="polite"><div><b data-mo="name">${esc(g0.name.replace(/\{thang\}/g, m0))}</b></div>
  <div class="mo-pr"><div class="price" data-mo="price">${vnd(q.price)}</div><small class="muted" data-mo="han"></small></div></div>
  <p class="mo-fit mo-camp" data-mo="camp" aria-live="polite" hidden></p>
  <p class="mo-fit" data-mo="fit" aria-live="polite"></p>
  <div class="mo-act"${TV ? ' data-tv' : ''}><a class="btn b-f" href="#lap-lo-trinh" data-mo="calc" hidden>${ic('calendar', 18)}${HPT('moCalc', 'Tư vấn lộ trình')}</a><a class="btn b-f" href="${zalo}" target="_blank" rel="noopener" data-pop="mo" data-mo="btn" data-months="${m0}"${g0.one ? ` data-exam="${g0.one}"` : ''}${g0.goal ? ` data-goal="${esc(g0.goal)}"` : ''}${g0.soon ? ' hidden' : ''}>${TV ? ic('chat', 18) : ''}<span>${moFill(T(tx.btn), q)}</span></a><a class="${nutCls('b-f', HP('moSoon', 'Hỏi lịch mở qua Zalo'))}" href="${zalo}" target="_blank" rel="noopener" data-pop="tv" data-mo="soon"${g0.one ? ` data-exam="${g0.one}"` : ''}${g0.soon ? '' : ' hidden'}>${nutIc(HP('moSoon', 'Hỏi lịch mở qua Zalo'))}${HPT('moSoon', 'Hỏi lịch mở qua Zalo')}</a><a class="${nutCls('b-o', s.tvBtn || 'Zalo')}" href="${zalo}" target="_blank" rel="noopener" data-pop="" data-mo="ask"${g0.one ? ` data-exam="${g0.one}"` : ''}${g0.soon ? ' hidden' : ''}>${nutIc(s.tvBtn || 'Zalo')}<span${K('sections.hoc-phi.tvBtn')}>${T(s.tvBtn || 'Tư vấn qua Zalo')}</span></a></div>
  <p class="muted mo-soon" data-mo="open"${g0.soon ? '' : ' hidden'}${K('sections.hoc-phi.moOpen')}>${HP('moOpen', 'Bài học đang mở dần, thời hạn chỉ tính từ ngày mở đủ bài.')}</p>
  ${G.length === 1 ? goiLine(g0.ex, o.gon) : ''}
</div>`; };
    /* Một dòng nói gói gồm kỳ thi nào, kỳ thi nào mua riêng (app: cùng câu packNote, packOther) */
    const goiLine = (ex, gon) => { const O = packOut(ex); return packOf(ex)[1] ? `<p class="muted mo-goi">${gon ? '' /* landing Học phí: ý này đã nằm ở phần gói học có gì ngay bên cạnh */ : T(String(BTX.packNote || 'Học được mọi đầu ra {goi}, đổi mục tiêu lúc nào cũng được.').replace(/\{goi\}/g, packTx(ex)))}${O.length ? ' ' + T(String(BTX.packOther || '{kythi} mua riêng.').replace(/\{kythi\}/g, andTx(O))) : ''}</p>` : ''; };
    /* Dòng chiến dịch ưu đãi: site.js bật khi tới ngày (App.campLive), hết ngày tự ẩn */
    const campBar = (ex) => `<p class="mo-campbar" data-camp-bar="${esc(ex || '')}" aria-live="polite" hidden></p>`;
    /* Mentor 1-1 (theo ngày, tháng, buổi) và Giáo viên 1-1 (theo buổi), anh chốt 30/12/2026. Dữ liệu: A.TUTOR, A.MENTOR_UNITS của app (admin app › Bán hàng › Bảng giá). Cùng khung, cùng cách tính với app (App.k1Html, goal-calc.js: build.js đưa qua env.k1, khung xem trước lấy từ window.App).
       site.js đổi lựa chọn, kéo thanh tại chỗ; nút là nhắn tư vấn viên, chưa thanh toán trên web. Giá Mentor thật, không nhắc gói app */
    const K1 = env.k1 || (typeof window !== 'undefined' && window.App) || {}, tutorOf = (exs) => (BAN.tutor && K1.k1On ? BAN.tutor.exs.filter((e) => exs.includes(e)) : []);
    const k1Opt = (L) => ({ exs: L, h: 'h3', nut: 'btn b-f', icon: ic('chat', 18), hinh: ((BAN.tutor || {}).goi || []).reduce((H, g) => { const k = K1.k1Icon ? K1.k1Icon(g) : ''; if (k) H[k] = ic(k, 18); return H; }, {}), canApp: HP('k1App', 'Cần có gói app còn hạn.'), dau: TAM(BAN.tutor), sao: BTX.moStar || '', han: BAN.hanMentor || 6, mu: BAN.units || {}, phong: D.mentorRoom, cs: PRE + 'chinh-sach-cung-cap-dich-vu/', csH: PRE + 'chinh-sach-hoan-tien/' });
    const tutorBlock = (ex) => { const X = BAN.tutor, L = tutorOf(ex ? [ex] : EXS); if (!L.length) return ''; const o = k1Opt(L);
      return `<div class="card k1 rv" id="mentor-giao-vien" data-k1goc data-zalo="${zalo}"><span class="k1-neo" id="hoc-cung-mentor"></span><span class="k1-neo" id="giao-vien-1-1"></span><script type="application/json" data-k1-data>${JSON.stringify({ T: X, o }).replace(/</g, '\\u003c')}</script><div class="k1-o" data-k1-o>${K1.k1Html(X, { ex: L[0], lv: 'B1' }, o)}</div></div>`; };
    /* Khối Học phí gọn (anh chốt 22/12/2026): giá một tháng, nút sang phần Chọn lộ trình để biết cần mấy tháng. Không bảng so sánh, không giục mua dài.
       Tự chọn số tháng thì mở popup (thanh trượt nằm trong đó). Landing Học phí (noBuy) có thẻ thanh trượt ở đầu trang nên chỉ in phần Gói học có gì. */
    const moPlans = (noBuy) => { const s = SEC['hoc-phi'] || {}, ex = VARS.ex || '', G = moGroups(ex ? [ex] : PG === 'home' ? EXS : BASE), pl = on('lap-lo-trinh') && GO, soon = G.every((g) => g.exs.every((e) => byOpen(e)));
      const allEx = [...new Set(G.reduce((L, g) => L.concat(g.exs), []))], fullEx = allEx.filter((e) => !byOpen(e)), nOpen = (L) => openSes(L.filter(byOpen));
      const inc = checks(((soon ? s.moItemsOpen : s.moItems) || ['Học được mọi đầu ra {goiThi}, đổi mục tiêu lúc nào cũng được', 'Đủ bài học, đề luyện, đề thi thử{duky}', 'Trả một lần, hết hạn không tự trừ tiền']).map((t) => planTx(G.length > 1 ? t.replace(/\{goiThi\}/g, String(s.goiChon || 'của gói bạn chọn')) : t, ex).replace(/\{duky\}/g, fullEx.length && fullEx.length < allEx.length ? ' (' + fullEx.join(', ') + ')' : '').replace(/\{so\}/g, nOpen(allEx))), 'sections.hoc-phi.' + (soon && s.moItemsOpen ? 'moItemsOpen' : 'moItems'));
      const row = (g) => { const q = moQ(1, g.ex, g.goal); return `<div class="mo-one">${G.length > 1 ? `<b>${esc(g.labels.join(', '))}</b>` : ''}<span class="price" data-eb-price="${q.price}" data-eb-kind="mo">${vnd(q.price)}</span> <small class="muted"${K('sections.hoc-phi.moUnit')}>${HP('moUnit', 'một tháng')}</small>${G.length > 1 && g.exs.every((e) => byOpen(e)) ? `<small class="muted mo-one-s"${K('sections.hoc-phi.moOneSoon')}>${String(HP('moOneSoon', 'mới có {so} bài mẫu, đang mở dần')).replace(/\{so\}/g, nOpen(g.exs))}</small>` : ''}</div>`; };
      const cuoi = `${!noBuy && (s.trust || []).filter(Boolean).length ? `<div class="plan-trust plan-fine muted rv">${s.trust.map((t, i) => t ? `<p${K('sections.hoc-phi.trust.' + i)}>${T(t)}</p>` : '').join('')}</div>` : ''}
${PRE_LAUNCH ? `<p class="note rv" style="max-width:900px;margin:16px auto 0">${ic('calendar')}<span${K('launch.note')}>${T(LN.note)}</span></p>` : ''}
${s.note ? `<p class="note rv" style="max-width:900px;margin:16px auto 0">${ic('bulb')}<span${K('sections.hoc-phi.note')}>${T(s.note)}</span></p>` : ''}${s.fine ? `<p class="muted plan-fine rv"${K('sections.hoc-phi.fine')}>${T(s.fine)}</p>` : ''}`;
      if (noBuy) return `<div class="card mo-simple rv" data-mo-plans>${inc}</div>${cuoi}`;
      return `<div class="card mo-simple mo-rong rv" data-mo-plans>${campBar(ex)}<div class="mo-t"><h3${K('sections.hoc-phi.moTitle')}>${HP('moTitle', 'Gói app')}</h3>${inc}${G.length === 1 && packOf(G[0].ex)[1] && packOut(G[0].ex).length ? `<p class="muted mo-goi">${T(String(BTX.packOther || '{kythi} mua riêng.').replace(/\{kythi\}/g, andTx(packOut(G[0].ex))))}</p>` : ''}</div>
<div class="mo-mua"><div class="mo-ones">${G.map(row).join('')}</div><div class="mo-act">${pl ? `<a class="btn b-f" href="#lap-lo-trinh">${ic('calendar', 18)}${HPT('moCalc', 'Tư vấn lộ trình')}</a>` : ''}${soon ? `<a class="${nutCls('b-o', HP('moSoon', 'Hỏi lịch mở qua Zalo'))}" href="${zalo}" target="_blank" rel="noopener" data-pop="tv"${ex ? ` data-exam="${ex}"` : ''}>${nutIc(HP('moSoon', 'Hỏi lịch mở qua Zalo'))}${HPT('moSoon', 'Hỏi lịch mở qua Zalo')}</a>` : `<a class="btn ${pl ? 'b-o' : 'b-f'}" href="${zalo}" target="_blank" rel="noopener" data-pop="mo"${ex ? ` data-exam="${ex}"` : ''}>${HPT('moSelf', 'Tự chọn số tháng')}</a>`}</div>${soon ? `<p class="muted mo-soon"${K('sections.hoc-phi.moOpen')}>${HP('moOpen', 'Bài học đang mở dần, thời hạn chỉ tính từ ngày mở đủ bài.')}</p>` : ''}</div></div>${tutorBlock(ex)}${cuoi}`; };
    const plansBlock = (noBuy) => { if (MO) return moPlans(noBuy); const s = SEC['hoc-phi'] || {}, ex = VARS.ex || '', P6 = PLANS(), pL = P6[0], pH = P6[P6.length - 1], b0 = B0(), bm = BM();
      const card = (k, cls, tag, title, price, per, sub, ebKind, items, btnCls, pop, btnKey) => `<div class="plan card rv${cls}">
  ${tag ? `<span class="tag ac">${cls.includes('best') ? ic('star', 13) : ''}<span${K('sections.hoc-phi.' + tag[1])}>${T(tag[0])}</span></span>` : ''}
  <h3${k === 'leItems' ? K('sections.hoc-phi.leTitle') : ''}>${esc(title)}</h3>
  <div class="price"${ebKind ? ` data-eb-price="${price}" data-eb-kind="${ebKind}"` : ''}>${vnd(price)} <small>${per}</small></div>
  ${sub ? `<p class="muted" data-eb-sub>${sub}</p>` : ''}${ebKind === 'le' && s.leEbSub !== '' ? `<p class="muted" data-eb-on hidden${K('sections.hoc-phi.leEbSub')}>${T(s.leEbSub || '{thangLe} hay {thangLeDai} tháng đều cùng giá ưu đãi')}</p>` : ''}
  ${ebKind ? `<div class="eb-plan" hidden><span class="up-cd" role="timer"><b class="eb-pl" data-eb-f="label"></b>${ic('clock', 14)}<span>Còn</span><b data-eb-cd></b></span><small class="eb-who" data-eb-f="whoLine"></small></div>` : ''}
  ${checks((s[k] || []).map((t) => planTx(t, ex)), 'sections.hoc-phi.' + k)}
  <a class="${nutCls(btnCls, s[btnKey])}" href="${zalo}" target="_blank" rel="noopener" data-pop="${pop}"${ex ? ` data-exam="${ex}"` : ''}>${nutIc(s[btnKey])}<span${K('sections.hoc-phi.' + btnKey)}>${T(s[btnKey] || 'Chọn gói này')}</span></a>
</div>`;
      const subTx = (k, d, gia, thang, n) => `<span${K('sections.hoc-phi.' + k)}>${T(String(U('sections.hoc-phi.' + k, d)).replace(/\{gia\}/g, gia).replace(/\{thang\}/g, thang).replace(/\{n\}/g, n == null ? '' : n))}</span>`; /* dòng phụ dưới giá: {gia} {thang} {n} */
      const cards = [];
      if (pL) cards.push(card('leItems', '', null, U('sections.hoc-phi.leTitle', 'Khóa lẻ'), pL.price, perLe(pL.months), pH && pH !== pL ? subTx('leSub', 'hoặc **{gia}** nếu học trong {thang} tháng', vnd(pH.price), pH.months) : '', 'le', null, 'b-r', 'le', 'leBtn'));
      if (b0) cards.push(card('fullItems', ' best', s.bestTag === '-' ? null : [s.bestTag || 'Nên chọn', 'bestTag'], planTx(b0.name, ex), b0.price, perGoi(b0.months), subTx('fullSub', 'Cả {n} khóa, tương đương khoảng {gia} mỗi tháng học', vnd(Math.round(b0.price / b0.months / 100) * 100), b0.months, PATHN(ex)), 'full', null, 'b-f', 'full', 'fullBtn'));
      if (bm) cards.push(card('fullmItems', '', null, planTx(bm.name, ex), bm.price, perGoi(bm.months), subTx('fullmSub', 'Trọn bộ kèm {thang} tháng Mentor', vnd(bm.price), bm.mentorMonths, PATHN(ex)), 'fullm', null, 'b-r', 'fullm', 'fullmBtn'));
      /* Trang chung: kỳ thi bán giá riêng (TOEIC) có một dòng dẫn sang bảng giá của nó */
      const own = ex || PG !== 'home' ? '' : OWNP.map((e) => { const f = (t) => T(String(t).replace(/\{ex\}/g, e)).replace(/\{gia\}/g, `<b data-eb-price="${PLANS(e)[0].price}" data-eb-kind="le" data-eb-add="${Math.max(0, PLANS(e)[0].price - PLANS('')[0].price)}">${vnd(PLANS(e)[0].price)}</b>`); return `<p class="ex-help rv"><span${K('sections.hoc-phi.ownPrice')}>${f(U('sections.hoc-phi.ownPrice', 'Khóa {ex} có học phí riêng, từ {gia} một khóa.'))}</span> <a href="${PRE}${e.toLowerCase()}/#hoc-phi"><span${K('sections.hoc-phi.ownPriceBtn')}>${f(U('sections.hoc-phi.ownPriceBtn', 'Xem học phí {ex}'))}</span> ${ic('arrow', 16)}</a></p>`; }).join('');
      return `<div class="grid g3 plans">${cards.join('')}</div>${own}
<div class="plan-tv rv"><span${K('sections.hoc-phi.tvAsk')}>${T(s.tvAsk || 'Chưa chắc nên chọn gói nào?')}</span><a class="${nutCls('b-o', s.tvBtn)}" href="${zalo}" target="_blank" rel="noopener" data-pop=""${ex ? ` data-exam="${ex}"` : ''}>${nutIc(s.tvBtn)}<span${K('sections.hoc-phi.tvBtn')}>${T(s.tvBtn || 'Chưa chắc, cần tư vấn')}</span></a></div>
${(s.trust || []).length ? `<ul class="chk plan-trust rv">${s.trust.map((t, i) => `<li>${ic('check')}<span${K('sections.hoc-phi.trust.' + i)}>${T(t)}</span></li>`).join('')}</ul>` : ''}
${PRE_LAUNCH ? `<p class="note rv" style="max-width:900px;margin:16px auto 0">${ic('calendar')}<span${K('launch.note')}>${T(LN.note)}</span></p>` : ''}
<p class="note rv" style="max-width:900px;margin:16px auto 0">${ic('bulb')}<span data-eb-off${K('sections.hoc-phi.note')}>${T(s.note)}</span><span data-eb-on data-eb-f="upNote" hidden></span></p>${s.fine !== '' ? `<p class="muted plan-fine rv"${K('sections.hoc-phi.fine')}>${T(s.fine || 'Học phí không hoàn lại.')}</p>` : ''}`; };

    /* Trang kỳ thi: dải giá ngắn ngay dưới các khóa, để người đọc lướt thấy giá sớm (Học phí đầy đủ ở dưới). Giá theo Early bird tự đổi. */
    const priceStrip = () => { const s = SEC['hoc-phi'] || {}, P6 = PLANS(), pL = P6[0], b0 = B0(); if (!on('hoc-phi') || !pL || s.stripOn === false) return '';
      if (MO) { const e = VARS.ex || EXS[0], q = (n) => moQ(n, e);
        return `<div class="price-strip rv"><span${K('sections.hoc-phi.stripMo')}>${T(U('sections.hoc-phi.stripMo', 'Học phí một tháng'))}</span><b class="price" data-eb-price="${q(1).price}" data-eb-kind="mo">${vnd(q(1).price)}</b><a class="btn b-o btn-sm" href="${on('lap-lo-trinh') && GO ? '#lap-lo-trinh' : '#hoc-phi'}">${ic('arrow', 16)}<span${K('sections.hoc-phi.stripBtn')}>${T(s.stripBtn || 'Tư vấn lộ trình')}</span></a></div>`; }
      return `<div class="price-strip rv"><span><span${K('sections.hoc-phi.stripLe')}>${T(s.stripLe || 'Khóa lẻ')}</span> <b class="price" data-eb-price="${pL.price}" data-eb-kind="le">${vnd(pL.price)} <small>${perLe(pL.months)}</small></b></span>${b0 ? `<span><span${K('sections.hoc-phi.stripFull')}>${T(s.stripFull || 'Trọn bộ cả lộ trình')}</span> <b class="price" data-eb-price="${b0.price}" data-eb-kind="full">${vnd(b0.price)} <small>${perGoi(b0.months)}</small></b></span>` : ''}<a class="btn b-o btn-sm" href="#hoc-phi">${ic('arrow', 16)}<span${K('sections.hoc-phi.stripBtn')}>${T(s.stripBtn || 'Xem 3 gói học phí')}</span></a></div>`; };
    const faqBlock = (list, key) => `<div class="faq">${list.map(([f, i]) => `<details class="card rv"><summary><span${K(`${key(i)}.q`)}>${T(f.q)}</span>${ic('next')}</summary><p${K(`${key(i)}.a`)}>${T(f.a)}</p></details>`).join('')}</div>`;
    const faqLd = (list) => ({ '@type': 'FAQPage', mainEntity: list.map(([f]) => ({ '@type': 'Question', name: fill(f.q), acceptedAnswer: { '@type': 'Answer', text: fill(f.a).replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*?/g, '') } })) });

    /* Form đăng ký tư vấn: gửi về máy chủ của web (/api/leads, lưu database, Quản trị web › Yêu cầu tư vấn).
       Máy chủ không trả lời thì chép nội dung và mở Zalo. Đường dẫn Apps Script (Google Sheet) KHÔNG đưa vào trang công khai:
       chỉ máy chủ chép sang Sheet, để không ai lấy đường dẫn đó gửi rác thẳng vào Sheet (docs/bao-mat.md). */
    const leadAttrs = () => { const dom = S.domain ? S.domain.replace(/^https?:\/\//, '').replace(/\/.*$/, '') : ''; return dom ? ` data-api="https://${esc(dom)}/api/leads" data-dom="${esc(dom)}"` : ''; };
    const formTx = () => { const d = { errName: 'Bạn điền giúp trung tâm họ tên nhé.', errPhone: 'Số điện thoại chưa đúng. Số cần có 10 chữ số và bắt đầu bằng 0.', errAgree: 'Bạn tích ô đồng ý để trung tâm liên hệ tư vấn nhé.', sentAgain: 'Bạn gửi rồi, trung tâm sẽ sớm liên hệ.', sending: 'Đang gửi…', sendFail: 'Tin chưa gửi được. Bạn thử lại, nhắn Zalo hoặc gọi hotline cho trung tâm nhé.' }; return ` data-tx="${esc(JSON.stringify(Object.fromEntries(Object.keys(d).map((k) => [k, UJ('leadForm.' + k, d[k])]))))}"`; }; /* thông báo của form (site.js), sửa ở Quản trị web › Popup & form đăng ký */
    const zaloH3 = () => `<h3${K('leadForm.zaloTitle')} data-no="${P(U('leadForm.zaloNoCopy', 'Bạn chép đoạn tin dưới đây rồi dán vào Zalo nhé'))}">${T(U('leadForm.zaloTitle', 'Đã chép nội dung đăng ký'))}</h3>`;
    const leadBlock = (ex, o = {}) => { const L = C.leadForm || {}, slim = L.slim !== false; /* o.lean: form ngắn ở màn đầu landing (bỏ Bậc cần đạt, Ghi chú, học viên). slim (Quản trị web › Popup & form đăng ký › Form gọn, mặc định bật, anh duyệt 17/12): chỉ tên, số Zalo, kỳ thi không bắt buộc; muốn xem giá thì tích ô Xem giá và chọn gói luôn ở đầu form (mở popup chọn gói) */ return `<form class="ldf card${o.lean ? ' ldf-lean' : ''}" data-lead${leadAttrs()}${formTx()}${o.src ? ` data-src="${esc(o.src)}"` : ''} novalidate>
  <h3${o.title ? '' : K('leadForm.title')}>${T(o.title || L.title)}</h3>
  <p class="muted"${o.sub ? '' : K('leadForm.sub')}>${T(o.sub || L.sub)}</p>
  ${slim ? `<button type="button" class="agree lp-pick lp-pick-b" aria-haspopup="dialog" data-pop="full" data-lp-pickfrom${ex ? ` data-exam="${ex}"` : ''}><span${K('leadForm.priceLink')}>${T(U('leadForm.priceLink', 'Xem giá và chọn gói luôn'))}</span>${ic('next', 16)}</button>` : ''}
  <div class="field"><label for="ld-name">${UT('leadForm.nameLabel', 'Họ và tên')}</label><input id="ld-name" name="name" autocomplete="name" required maxlength="80"></div>
  <div class="field"><label for="ld-phone">${UT('leadForm.phoneLabel', 'Số điện thoại (Zalo)')}</label><input id="ld-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required maxlength="15" placeholder="${P(U('leadForm.phonePh', '09xx xxx xxx'))}"></div>
  <div class="row2${o.lean || slim ? ' lean' : ''}">
    <div class="field"><label for="ld-exam">${UT('leadForm.examLabel', 'Kỳ thi')}${slim ? ` <small class="muted"${K('leadForm.optional')}>${T(U('leadForm.optional', '(không bắt buộc)'))}</small>` : ''}</label><select id="ld-exam" name="exam">${EXS.map((e) => `<option${ex === e ? ' selected' : ''}>${e}</option>`).join('')}<option value="Chưa biết, cần tư vấn"${ex ? '' : ' selected'}>${P(U('leadForm.examUnknown', 'Chưa biết, cần tư vấn'))}</option></select></div>
    ${o.lean || slim ? '' : `<div class="field"><label for="ld-goal">${UT('leadForm.goalLabel', 'Bậc cần đạt')}</label><select id="ld-goal" name="goal"><option>B1</option><option>B2</option><option>A2</option><option value="Chưa rõ" selected>${P(U('leadForm.goalUnknown', 'Chưa rõ'))}</option></select></div>`}
  </div>
  ${(L.whenOptions || []).length && !slim ? `<div class="field"><label for="ld-when"${K('leadForm.whenLabel')}>${T(L.whenLabel || 'Dự kiến thi khi nào')}</label><select id="ld-when" name="when"><option value="" selected>${P(U('leadForm.whenPh', 'Chọn thời gian'))}</option>${L.whenOptions.map((o) => `<option>${esc(o)}</option>`).join('')}</select></div>` : ''}
  ${o.lean || slim ? '' : `<div class="field"><label for="ld-note">${UT('leadForm.noteLabel', 'Ghi chú')} <small class="muted"${K('leadForm.optional')}>${T(U('leadForm.optional', '(không bắt buộc)'))}</small></label><textarea id="ld-note" name="note" rows="3" maxlength="600" placeholder="${P(L.notePlaceholder)}"></textarea></div>`}
  <input type="text" name="website" class="vh" tabindex="-1" autocomplete="off" aria-hidden="true">
  ${L.studentLabel !== '' && !o.lean && !slim ? `<label class="agree"><input type="checkbox" name="student"> <span${K('leadForm.studentLabel')}>${T(L.studentLabel || 'Tôi đang là học viên The Tutors')}</span></label>` : ''}
  <label class="agree"><input type="checkbox" name="agree" required> <span${K('leadForm.agree')}>${T(L.agree)}</span></label>${qcO(L)}
  <p class="er-msg" data-ld="err" hidden></p>
  <button type="submit" class="btn b-f">${ic('check', 18)}<span${K('leadForm.btn')}>${T(L.btn)}</span></button>
  <a class="btn b-o zl ld-ask" href="${zalo}" target="_blank" rel="noopener" data-pop=""${ex ? ` data-exam="${ex}"` : ''}>${ic('zalo', 18)}${UT('leadForm.askZalo', 'Hoặc nhắn Zalo ngay')}</a>
  <div class="ld-done" hidden>${art(DEF, 'win')}<h3${K('leadForm.doneTitle')}>${T(U('leadForm.doneTitle', 'Đã gửi!'))}</h3><p data-ld="done"${K('leadForm.thanks')}>${T(L.thanks)}</p>${PRE_LAUNCH ? `<p class="ld-launch">${T(LN.doneNote || LN.note)}</p>` : ''}<a class="btn b-o zl btn-sm" href="${zalo}" target="_blank" rel="noopener" data-pop="">${ic('zalo', 16)}${UT('leadForm.doneZalo', 'Nhắn Zalo kèm tóm tắt')}</a></div>
  <div class="ld-done ld-zalo" hidden>${art(DEF, 'sad')}${zaloH3()}<p${K('leadForm.zaloDone')}>${T(L.zaloDone)}</p><p class="ld-msg" data-ld="msg"></p><a class="btn b-f btn-sm" href="${zalo}" target="_blank" rel="noopener" data-track="zalo" data-m="Chép form sang Zalo">${ic('zalo', 16)}${UT('leadForm.zaloAgain', 'Mở Zalo và dán tin')}</a></div>
</form>`; };

    /* Nút liên hệ nổi góc phải (mọi màn hình): bấm mở bảng gồm đăng ký (popup), Zalo, Messenger, gọi; mở nhiều kênh nên dùng icon chat, màu chính, logo từng kênh nằm ở dòng của kênh đó (anh 31/12/2026). Kênh và chữ sửa trong Quản trị web › Cài đặt › Menu và chân trang */
    const fabBlock = () => { const F = C.contactFab || {}; if (F.on === false) return '';
      const KIND = { pop: ['reg', '', 'href="' + zalo + '" target="_blank" rel="noopener" data-pop' + (MO ? '="mo"' : '')], zalo: ['zalo', 'b', `href="${zalo}" target="_blank" rel="noopener" data-track="zalo"`], messenger: ['messenger', 'p', ''], call: ['phone', 'g', `href="tel:${hotline}" data-track="call"`], link: ['ext', 'a', ''] };
      const L = (F.items || []).map((x, i) => [x, i]).filter(([x]) => x.on !== false && KIND[x.t]);
      if (!L.length) return '';
      return `<div class="fab" data-fab><div class="fab-panel card" id="fab-panel" role="dialog" aria-label="${P(F.title)}" hidden>
  <div class="fab-head">${art(DEF, 'hi')}<div><b${K('contactFab.title')}>${T(F.title)}</b>${F.sub ? `<small${K('contactFab.sub')}>${T(F.sub)}</small>` : ''}</div></div>
  <div class="fab-list">${L.map(([x, i]) => { const k = KIND[x.t]; const attr = k[2] || `href="${esc(x.href || '#')}" target="_blank" rel="noopener" data-track="${x.t === 'messenger' ? 'messenger' : 'link'}"`; return `<a class="fab-it" ${attr}><span class="ico ${k[1]}">${ic(k[0], 22)}</span><span class="sh-tx"><b${K(`contactFab.items.${i}.h`)}>${T(x.h)}</b>${x.s ? `<small${K(`contactFab.items.${i}.s`)}>${T(x.s)}</small>` : ''}</span>${ic('next', 18)}</a>`; }).join('')}</div>
</div><button type="button" class="fab-btn" aria-label="${P(F.label)}" aria-expanded="false" aria-controls="fab-panel"><span class="fab-ic">${ic('chat', 28)}</span><span class="fab-x">${ic('x', 24)}</span><span class="fab-l"${K('contactFab.label')}>${T(F.label)}</span><i class="fab-dot" aria-hidden="true"></i></button></div>`; };

    /* Popup đăng ký theo cách bán của app: 3 câu hỏi (thi gì → một khóa hay cả lộ trình → có thêm Mentor), hoặc "Chưa chắc, cần tư vấn".
       Bố cục cố định: các phần trả lời đặt chồng trong cùng một ô (.lp-slot), đổi lựa chọn không làm khung đổi chiều cao.
       Chữ sửa ở Quản trị web › Khối giá & đăng ký › Popup & form đăng ký; gói, giá, khóa lấy từ app. */
    /* Tư vấn qua Zalo (anh chốt 22/12/2026): mọi nút tư vấn mở thẳng Zalo, web viết sẵn tin nhắn kèm lựa chọn của khách để dán vào khung chat (Zalo không cho điền sẵn tin). Các câu dưới là mệnh đề viết như người nhắn tin (23/12/2026), zlJoin trong site.js ghép lại */
    const ZL_TX = { zlT: 'Tin nhắn đã được chép sẵn', zlTNo: 'Bạn chép đoạn dưới đây rồi dán vào Zalo nhé', zlHi: 'Chào trung tâm,', zlNone: 'mình muốn hỏi về khóa luyện thi trên app', zlWant: 'mình muốn hỏi về khóa luyện thi {dau} trên app', zlNow: 'hiện mình {nen}', zlWhen: 'định thi {khi}', zlWhenLp: 'còn {khi} nữa là thi', zlWhenNo: 'chưa có ngày thi', zlHpd: 'học được khoảng {gio}', zlPace: 'mình muốn học với tốc độ {nhip}', zlFocus: 'mình muốn {cach}', zlLegs: 'web gợi ý mình học {chang}, khoảng {tuan}', zlSug: 'web gợi ý tạm {goi}', zlGoi: 'mình đang xem {goi}', zlFrom: 'muốn bắt đầu từ chặng {chang}', zlUns: 'chưa biết nên chọn mức nào', zlLv: 'đang xem chặng {chang} mà chưa rõ trình độ của mình', zlSoon: 'mình cũng muốn biết khi nào mở đủ bài', zlBuy: 'mình muốn đăng ký {goi}', zlMe: 'mình tên {ten}, số điện thoại {sdt}', zlTam: 'mình chưa chọn {canh}', zlToeic: 'điểm TOEIC', zlCode: 'có dùng mã {ma}', zlBuyEnd: 'Trung tâm liên hệ giúp mình nhé.', zlEnd: 'Trung tâm tư vấn giúp mình nhé.' };
    const popBlock = (ex) => { const L = C.leadForm || {}, Q = C.leadPop || {}, CS = D.consult || {};
      const cs = (k) => Q['tv' + k[0].toUpperCase() + k.slice(1)] || CS[k] || '';
      const ex0 = ex || 'VSTEP', CRS = D.courses || [];
      const P6 = PLANS(), b0 = B0(), bm = BM();
      const cDef = (e) => (CRS.find((c) => c.exam === e && /b1$/.test(c.id)) || CRS.find((c) => c.exam === e) || {}).id || '';
      const set = (e) => { const f = B0(e), fm = BM(e); return { plans: PLANS(e).map((p) => ({ m: p.months, price: p.price })), full: f ? f.price : 0, fullm: fm ? fm.price : 0 }; };
      const op = Object.fromEntries(CRS.filter((c) => byOpen(c.exam) && c.open < c.sessions).map((c) => [c.id, [c.open || 0, c.sessions]]));
      const data = { base: set(''), open: op, openEx: EXS.filter(byOpen), by: Object.fromEntries(OWNP.map((e) => [e, set(e)])), plans: P6.map((p) => ({ m: p.months, price: p.price })), full: b0 ? { price: b0.price, months: b0.months, name: byEx((e) => planTx(b0.name, e)) } : null,
        fullm: bm ? { price: bm.price, months: bm.months, name: byEx((e) => planTx(bm.name, e)) } : null,
        n: byEx(PATHN), txt: { le: Q.cartLe || 'Khóa lẻ {khoa} · {thang} tháng', full: Q.cartFull || '{goi} · {n} khóa, {thang} tháng', tv: cs('title') || 'Hỏi tư vấn trước', tvSub: cs('sub') || '', btnTv: cs('ok') || 'Gửi yêu cầu tư vấn', btnBuy: Q.btn || 'Gửi đăng ký',
        ebWhy: Q.ebReason || '{label} · còn {left}', codeWhy: Q.codeReason || 'Mã {code} · giảm {tien}', codeEmpty: Q.codeEmpty || 'Nhập mã giới thiệu', codeBad: Q.codeBad || 'Mã không đúng hoặc không tồn tại', codeOff: Q.codeOffMsg || 'Mã này đang tạm tắt', codeExp: Q.codeExp || 'Mã đã hết hạn', codeNo: Q.codeNo || 'mã không giảm thêm' },
        mo: MO ? { G: moG(), marks: MO_MARKS, best: 1, fit: moFitT(), names: byEx((e) => moNm(e)), any: T(Q.moAny || 'Cả lộ trình {thang} tháng'), sub: Q.moSub || 'Mục tiêu {dau}, học được cả lộ trình', from: Q.moFrom || 'Bắt đầu từ chặng {chang}', btnSoon: T(U('sections.hoc-phi.moSoon', 'Hỏi lịch mở qua Zalo')), titleCls: T(Q.titleCls || 'Để lại số Zalo để nhận lịch lớp'), mts: (D.mentor || {}).rows || [], mu: (BAN.units || {}).month || null /* Mentor theo tháng mua cùng gói app: đúng số tháng của gói */, camp: BTX.whyPromoCamp || '' } : null,
        promos: D.promos || [], ownTx: Q.ownCart || 'Trung tâm trừ số tiền bạn đã trả cho khóa còn hạn. Khóa hết hạn thì tính đủ giá. Tư vấn viên sẽ báo số tiền chính xác cho bạn.', ownPrice: Q.ownPrice || 'Trả phần chênh lệch', sent: Q.sentAgain || 'Bạn đã gửi đăng ký này rồi, trung tâm sẽ sớm liên hệ lại. Nếu muốn đổi gói, bạn chọn lại rồi gửi nhé.', pickEx: Q.pickExErr || 'Bạn chọn kỳ thi ở câu 1, hoặc chọn Chưa chắc để được tư vấn.', pickExCart: Q.pickExCart || 'Chọn kỳ thi ở câu 1', from: Q.from || 'Từ', openNone: Q.openNone || 'Khóa {khoa} chưa mở bài nào. Tư vấn viên sẽ báo lịch mở bài trước khi bạn thanh toán.', openPart: Q.openPart || 'Khóa {khoa} mới mở {so}/{tong} bài, các bài sau sẽ mở dần. Tư vấn viên sẽ báo lịch mở bài trước khi bạn thanh toán.', openFull: Q.openFull || 'Bài học {ky} đang mở dần. Tư vấn viên sẽ báo lịch mở bài trước khi bạn thanh toán.' };
      const seg = (attr, items, label, cls = '') => `<div class="sh-seg lp-seg${cls}" role="radiogroup" aria-label="${P(label)}">${items.map(([v, t, sm, on, extra]) => `<button type="button" role="radio" ${attr}="${esc(v)}" aria-checked="${on ? 'true' : 'false'}"${extra || ''}><span>${t}${sm ? `<small>${sm}</small>` : ''}${/has-reco/.test(extra || '') ? `<small class="reco">${ic('star', 11)}<span${K('leadPop.kindFullTag')}>${T(Q.kindFullTag || 'Gợi ý')}</span></small>` : ''}</span></button>`).join('')}</div>`;
      /* Bán theo tháng: câu 2 là đầu ra (theo kỳ thi ở câu 1) hoặc Chưa chắc; câu 3 số tháng; câu 4 thêm Mentor */
      const moQ2 = () => seg('data-lp-goal', EXS.reduce((L, e) => L.concat(goalsOf(e).map((g, i) => [g, esc(g), '', e === ex0 && !i, ` data-ex="${esc(e)}"${e === ex0 ? '' : ' hidden'}`])), []).concat([['', T(Q.kindTv || 'Chưa chắc'), '', false, ' data-lp-kind="tv"']]), 'Mức bạn cần đạt', ' lp-goal') + `<p class="lp-pickex" data-lp-pickex hidden${K('leadPop.pickEx')}>${T(Q.pickEx || 'Bạn chọn kỳ thi ở câu 1 để xem các mục tiêu')}</p>`;
      const moPane = () => { const mm = moMentor(); return `<div class="lp-pane on" data-lp-pane="mo">
        <div class="lp-q"><span class="lp-l"><i class="lp-n">3</i><span${K('leadPop.moQ')}>${T(Q.moQ || 'Học mấy tháng?')}</span><output class="lp-mo-n" data-lp-mon aria-hidden="true"></output></span>${moRange('data-lp-mor', 1, Q.moQ || 'Học mấy tháng?')}<p class="lp-mo-i" data-lp-moi aria-live="polite"></p><p class="mo-fit mo-camp" data-lp-camp aria-live="polite" hidden></p><p class="mo-fit" data-lp-fit aria-live="polite"></p></div>
        ${mm ? `<div class="lp-q"><span class="lp-l"><i class="lp-n">4</i><span${K('leadPop.q3')}>${T(Q.q3 || 'Thêm Mentor?')}</span>${TAM(mm)}</span>${seg('data-lp-mt', [['0', T(Q.mNo || 'Không cần'), '', true]].concat(D.mentor.rows.map((m) => [m.id, esc(String(m.name).replace(/^Mentor /, '')), '+' + vnd(m.price), false])), 'Thêm Mentor', ' lp-mts')}</div>` : ''}
        <p class="sh-note" data-lp-monote${K('leadPop.moNote')}>${T(Q.moNote || 'Chưa biết học mấy tháng thì chọn Chưa chắc ở câu 2 để hỏi qua Zalo.')}</p>
      </div>`; };
      const gift = b0 && b0.giftMentor ? (Q.fullGift || 'Tặng {quaMentor} ngày Mentor định hướng.') : '';
      return `<div class="dlg-back" data-lead-pop data-more-label="${P(Q.moreLabel || 'Xem thêm bên dưới')}" data-done-tv="${P(cs('doneTitle'))}" data-done-tv-text="${P(cs('doneText'))}" hidden><section class="dlg dlg-shop dlg-lead lp2" role="dialog" aria-modal="true" aria-labelledby="lp-t">
  <button type="button" class="dlg-x" data-pop-x aria-label="Đóng">${ic('x', 20)}</button>
  <div class="mup-head">${art(DEF, 'hi')}<div class="cb-badge"${K('leadPop.badge')}>${ic('chat', 14)}<span data-lp-swap data-tv="${P(T(Q.badgeTv || Q.badge))}">${T(Q.badge)}</span></div></div>
  <h2 id="lp-t"${K('leadPop.title')} data-lp-swap data-tv="${P(T(Q.titleTv || Q.title))}"${Q.titlePlan ? ` data-lt="${P(T(Q.titlePlan))}"` : ''} data-from="${P(T(Q.titleFrom || 'Chọn số tháng'))}">${T(Q.title)}</h2>
  <p class="muted lp-sub"${K('leadPop.sub')} data-lp-swap data-tv="${P(T(Q.subTv || Q.sub))}">${T(Q.sub)}</p>
  <script type="application/json" data-lp-data>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
  <form class="lp-f" data-lead${leadAttrs()}${formTx()} novalidate>
    <div class="lp-q"><span class="lp-l"><i class="lp-n">1</i><span${K('leadPop.q1')}>${T(Q.q1 || 'Bạn thi gì?')}</span></span>${seg('data-lp-ex', EXS.map((e) => [e, e, '', e === ex0]).concat([['?', T(Q.exUnknown || 'Chưa biết'), '', false]]), 'Kỳ thi')}</div>
    <div class="lp-q"><span class="lp-l"><i class="lp-n">2</i><span${K('leadPop.q2')}>${T(Q.q2 || 'Bạn muốn học')}</span></span>${MO ? moQ2() : seg('data-lp-kind', [['le', T(Q.kindLe || 'Một khóa'), '', false], ['full', T(Q.kindFull || 'Cả lộ trình'), '', true, ' class="has-reco"'], ['tv', T(Q.kindTv || 'Chưa chắc'), '', false]], 'Bạn muốn học', ' lp-kind')}</div>
    <p class="lp-other"><button type="button" class="b-link" data-lp-other data-goal-t="${P(T(Q.otherGoal || 'Đổi kỳ thi hoặc mức cần đạt'))}"${K('leadPop.other')}>${T(Q.other || 'Chọn gói khác')}</button></p>
    <div class="lp-slot" id="lp-slot">
      ${MO ? moPane() : `<div class="lp-pane" data-lp-pane="le">
        <div class="lp-q"><span class="lp-l"><i class="lp-n">3</i><span${K('leadPop.courseLabel')}>${T(Q.courseLabel || 'Khóa')}</span></span>${seg('data-lp-cid', CRS.map((c) => [c.id, esc(c.name.replace(c.exam + ' ', '')), '', c.id === cDef(ex0), ` data-ex="${esc(c.exam)}" data-short="${esc(c.name)}"${c.exam === ex0 ? '' : ' hidden'}`]), 'Khóa', ' lp-crs')}<p class="lp-pickex" data-lp-pickex hidden${K('leadPop.pickEx')}>${T(Q.pickEx || 'Bạn chọn kỳ thi ở câu 1 để xem các khóa')}</p></div>
        <div class="lp-q"><span class="lp-l lp-l2"><span${K('leadPop.termLabel')}>${T(Q.termLabel || 'Thời hạn')}</span></span>${seg('data-lp-m', P6.map((p, k) => [String(p.months), p.months + ' tháng', vnd(p.price), k === 0]), 'Thời hạn')}</div>
        <p class="sh-note"${K('leadPop.leNote')}>${T(Q.leNote || 'Mỗi khóa có thời hạn riêng.')}</p>
      </div>
      <div class="lp-pane" data-lp-pane="full">
        ${bm ? `<div class="lp-q"><span class="lp-l"><i class="lp-n">3</i><span${K('leadPop.q3')}>${T(Q.q3 || 'Thêm Mentor kèm riêng?')}</span></span>${seg('data-lp-mt', [['0', T(Q.mNo || 'Không cần'), vnd(b0 ? b0.price : 0), true], ['1', T(Q.mYes || 'Thêm Mentor {m} tháng').replace(/\{m\}/g, bm.mentorMonths), vnd(bm.price), false]], 'Thêm Mentor')}</div>` : ''}
        <div class="lp-inc"><span class="lp-inc-l"${K('leadPop.incLabel')}>${T(Q.incLabel || 'Gồm các khóa')}</span>${EXS.map((e) => `<span class="lp-chips" data-ex="${e}"${e === ex0 ? '' : ' hidden'}>${((D.paths || {})[e] || []).map((id) => CRS.find((c) => c.id === id)).filter(Boolean).map((c) => `<i class="lp-chip">${esc(c.name.replace(c.exam + ' ', ''))}</i>`).join('')}</span>`).join('')}<span class="lp-pickex" data-lp-pickex hidden>${T(Q.pickEx || 'Bạn chọn kỳ thi ở câu 1 để xem các khóa')}</span><small${K('leadPop.incTerm')}>${T(String(Q.incTerm || '{thang} tháng, dùng chung cho các khóa').replace(/\{thang\}/g, b0 ? b0.months : 12))}</small></div>
        ${gift ? `<p class="lp-gift">${ic('award', 16)}<span${K('leadPop.fullGift')}>${T(gift)}</span></p>` : ''}
        <label class="lp-own"><input type="checkbox" name="owned" data-lp-own> <span${K('leadPop.ownLabel')}>${T(Q.ownLabel || 'Tôi đã có khóa lẻ còn hạn của kỳ thi này')}</span></label>
        <p class="sh-note" data-lp-fullnote><span data-eb-off${K('leadPop.fullNote')}>${T(Q.fullNote || 'Nếu bạn có khóa lẻ còn hạn của kỳ thi này, bạn chỉ trả phần chênh lệch.')}</span><span data-eb-on data-eb-f="upNote" hidden></span></p>
      </div>`}
      <div class="lp-pane" data-lp-pane="tv">
        <p class="lp-intro">${esc(cs('intro') || 'Tư vấn viên sẽ nhắn Zalo hỏi trình độ và ngày thi, rồi gợi ý gói vừa đủ cho bạn. Tư vấn miễn phí.')}</p>
        ${(L.whenOptions || []).length ? `<div class="lp-q lp-when"><span class="lp-l lp-l2"><span${K('leadForm.whenLabel')}>${T(L.whenLabel || 'Dự kiến thi khi nào')}</span></span>${seg('data-lp-when', L.whenOptions.map((o) => [o, esc(o), '', false]), L.whenLabel || 'Dự kiến thi khi nào', ' lp-when-seg')}</div>` : ''}
        ${checks(Q.tvPoints || ['Hỏi trình độ và ngày thi của bạn', 'Gợi ý số tháng vừa đủ', 'Miễn phí, không bắt buộc mua'], 'leadPop.tvPoints')}
      </div>
    </div>
    <p class="lp-open" data-lp-open hidden>${ic('clock', 16)}<span></span></p>
    <div class="lp-code" data-lp-code>
      <button type="button" class="lp-code-ask" data-lp-code-ask>${ic('tag', 16)}<span${K('leadPop.codeAsk')}>${T(Q.codeAsk || 'Có mã giới thiệu?')}</span></button>
      <div class="lp-code-in" hidden><input name="promo" aria-label="Mã giới thiệu" placeholder="${P(Q.codePh || 'Nhập mã giới thiệu')}" autocomplete="off" autocapitalize="characters" maxlength="30"><button type="button" class="btn btn-sm b-o" data-lp-code-go>${esc(Q.codeBtn || 'Áp dụng')}</button></div>
      <div class="lp-code-ok" hidden>${ic('check', 16)}<span data-lp-code-name></span><button type="button" class="b-link" data-lp-code-x>${esc(Q.codeX || 'Bỏ mã')}</button></div>
    </div>
    <input type="hidden" name="exam" value="${esc(ex0)}"><input type="hidden" name="course" value=""><input type="hidden" name="goal" value=""><input type="hidden" name="when" value="">
    <div class="row2">
      <div class="field"><label for="lp-name">${UT('leadForm.nameLabel', 'Họ và tên')}</label><input id="lp-name" name="name" autocomplete="name" required maxlength="80"></div>
      <div class="field"><label for="lp-phone">${UT('leadForm.phoneLabel', 'Số điện thoại (Zalo)')}</label><input id="lp-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required maxlength="15" placeholder="${P(U('leadForm.phonePh', '09xx xxx xxx'))}"></div>
    </div>
    <div class="lp-q lp-q-ex2"><span class="lp-l lp-l2"><span${K('leadPop.q1')}>${T(Q.q1 || 'Bạn thi gì?')}</span> <small class="muted"${K('leadForm.optional')}>${T(U('leadForm.optional', '(không bắt buộc)'))}</small></span>${seg('data-lp-ex', EXS.map((e) => [e, e, '', e === ex0]).concat([['?', T(Q.exUnknown || 'Chưa biết'), '', false]]), 'Kỳ thi')}</div>
    <div class="field lp-note-f"><label for="lp-note"><span${K('leadPop.noteLabel')}>${T(Q.noteLabel || 'Ghi chú hoặc câu hỏi')}</span> <small class="muted"${K('leadForm.optional')}>${T(U('leadForm.optional', '(không bắt buộc)'))}</small></label><input id="lp-note" name="note" maxlength="600" placeholder="${esc(cs('notePh') || 'Ví dụ: tháng 3 thi, cần B1')}"></div>
    <input type="text" name="website" class="vh" tabindex="-1" autocomplete="off" aria-hidden="true">
    ${L.studentLabel !== '' ? `<label class="agree agree-st"><input type="checkbox" name="student"> <span${K('leadForm.studentLabel')}>${T(L.studentLabel || 'Tôi đang là học viên The Tutors')}</span></label>` : ''}
    <label class="agree"><input type="checkbox" name="agree" required> <span${K('leadForm.agree')}>${T(L.agree)}</span></label>${qcO(L)}
    <p class="lp-hold" data-lp-hold hidden>${ic('clock', 14)}<span data-eb-f="hold"></span></p>
    ${launchNote()}
    <div class="lp-foot">
      <p class="er-msg" data-ld="err" hidden></p>
      <div class="lp-cart" data-lp-cart><span><b data-lp-cart-name></b><small data-lp-cart-sub></small></span><b class="sh-price" data-lp-cart-price></b></div>
      <button type="submit" class="btn b-f">${ic('check', 18)}<span data-lp-btn>${T(Q.btn)}</span></button>
      ${Q.noPay ? `<p class="lp-nopay"${K('leadPop.noPay')}>${T(withHours(Q.noPay))}</p>` : ''}
      <p class="lp-or"><span${K('leadPop.or')}>${T(Q.or)}</span> <a href="${zalo}" target="_blank" rel="noopener" data-track="zalo">${zaloLabel}</a> · <a href="tel:${hotline}" data-track="call">${telLabel}</a></p>
    </div>
    <div class="ld-done" hidden>${art(DEF, 'win')}<h3 data-ld="done-t"${K('leadForm.doneTitle')}>${T(U('leadForm.doneTitle', 'Đã gửi!'))}</h3><p data-ld="done"${K('leadForm.thanks')}>${T(L.thanks)}</p>${PRE_LAUNCH ? `<p class="ld-launch">${T(LN.doneNote || LN.note)}</p>` : ''}<a class="btn b-o zl btn-sm" href="${zalo}" target="_blank" rel="noopener" data-pop="">${ic('zalo', 16)}${UT('leadForm.doneZalo', 'Nhắn Zalo kèm tóm tắt')}</a></div>
    <div class="ld-done ld-zalo" hidden>${art(DEF, 'sad')}${zaloH3()}<p${K('leadForm.zaloDone')}>${T(L.zaloDone)}</p><p class="ld-msg" data-ld="msg"></p><a class="btn b-f btn-sm" href="${zalo}" target="_blank" rel="noopener" data-track="zalo" data-m="Chép form sang Zalo">${ic('zalo', 16)}${UT('leadForm.zaloAgain', 'Mở Zalo và dán tin')}</a></div>
  </form>
</section></div>
<div class="dlg-back" data-zl hidden data-tx="${esc(JSON.stringify(Object.fromEntries(Object.keys(ZL_TX).map((k) => [k, UJ('leadPop.' + k, ZL_TX[k])]))))}"><section class="dlg dlg-zl" role="dialog" aria-modal="true" aria-labelledby="zl-t">
  <button type="button" class="dlg-x" data-zl-x aria-label="Đóng">${ic('x', 20)}</button>
  <h2 id="zl-t" data-zl-t></h2><p class="muted zl-m"${K('leadPop.zlP')}>${T(U('leadPop.zlP', 'Bạn bấm nút dưới đây để mở Zalo, nhấn giữ khung chat, chọn Dán rồi gửi nhé.'))}</p><p class="muted zl-pc"${K('leadPop.zlPc')}>${T(U('leadPop.zlPc', 'Bạn bấm nút dưới đây để mở Zalo, bấm vào khung chat, nhấn {phim} rồi gửi nhé.')).replace(/\{phim\}/g, '<b data-zl-key>Ctrl + V</b>')}</p>
  <p class="ld-msg" data-zl-msg tabindex="0"></p>
  <div class="acts"><a class="btn b-f" href="${zalo}" target="_blank" rel="noopener" data-track="zalo" data-zl-go>${ic('zalo', 18)}${UT('leadPop.zlGo', 'Mở Zalo và dán tin')}</a><button type="button" class="btn b-o" data-zl-copy>${UT('leadPop.zlCopy', 'Chép lại')}</button></div>
</section></div>`; };

    const endBlock = (ex) => { const s = SEC['dang-ky'] || {}; return `<section class="sec" id="dang-ky"><div class="wrap"><div class="end card rv">
  <div>
    <div class="eyebrow"${K('sections.dang-ky.eyebrow')}>${T(s.eyebrow)}</div>
    <h2${K(ex && s.h2Exam ? 'sections.dang-ky.h2Exam' : 'sections.dang-ky.h2')}>${T(ex && s.h2Exam ? s.h2Exam : s.h2)}</h2>
    <p class="muted"${K('sections.dang-ky.p')}>${T(s.p)}</p>
    ${s.say ? say('ok', s.say, 'sections.dang-ky.say') : ''}
    <ul class="contact" id="lien-he">
      <li><span class="ico">${ic('zalo')}</span><div><b${K('sections.dang-ky.chatLabel')}>${T(U('sections.dang-ky.chatLabel', 'Nhắn Zalo'))}</b><a href="${zalo}" target="_blank" rel="noopener" data-track="zalo">${zaloLabel}</a></div></li>
      <li><span class="ico">${ic('phone')}</span><div><b${K('sections.dang-ky.callLabel')}>${T(U('sections.dang-ky.callLabel', 'Gọi điện'))}</b><a href="tel:${hotline}" data-track="call">${telLabel}</a></div></li>
      <li><span class="ico">${ic('mail')}</span><div><b${K('sections.dang-ky.mailLabel')}>${T(U('sections.dang-ky.mailLabel', 'Email'))}</b><a href="mailto:${esc(CT.email)}">${esc(CT.email)}</a></div></li>
      ${s.trustTitle ? `<li class="trust"><span class="ico">${ic('award')}</span><div><b${K('sections.dang-ky.trustLabel')}>${T(s.trustLabel || '')}</b><strong${K('sections.dang-ky.trustTitle')}>${T(s.trustTitle)}</strong>${s.trustText ? `<p${K('sections.dang-ky.trustText')}>${T(s.trustText)}</p>` : ''}${s.trustLink && CT.website ? `<a class="lk" href="${esc(CT.website)}" target="_blank" rel="noopener"><span${K('sections.dang-ky.trustLink')}>${T(s.trustLink)}</span> ${ic('ext', 14)}</a>` : ''}</div></li>` : ''}
    </ul>
  </div>
  ${leadBlock(ex)}
</div></div></section>`; };

    const exAlt = (ex) => { const s = SEC['khoa-hoc'] || {}, L = EXS.filter((e) => e !== ex), f = (t, o) => T(String(t || '').replace(/\{other\}/g, o));
      return s.alt ? `<p class="ex-help rv"><span${K('sections.khoa-hoc.alt')}>${f(s.alt, EXTX('hoặc', L))}</span> ${L.map((o) => `<a href="../${o.toLowerCase()}/#khoa-hoc"><span${K('sections.khoa-hoc.altGo')}>${f(s.altGo, o)}</span> ${ic('arrow', 16)}</a>`).join(' ')}</p>` : ''; };
    const courseInfo = (ex, id) => (((C.exams || {})[ex] || {}).courses || []).map((x, i) => [x, i]).find(([x]) => x.id === id) || [{}, -1];
    /* Thẻ khóa: bấm thẻ hoặc "Xem chi tiết" mở popup Chi tiết khóa (điện thoại: trượt từ dưới lên). Nội dung lấy từ Trang giới thiệu khóa
       của app (admin app › Khóa học › khóa › Trang giới thiệu: dành cho ai, học xong làm được gì, mốc kiểm tra), học phí lấy từ gói của app;
       chữ tiêu đề trong popup sửa ở Quản trị web › Các khóa, cấu trúc đề. Thiếu thông tin thì thẻ giữ như cũ, không có nút chi tiết. */
    const slugC = (id) => String(id).toLowerCase().replace(/[^a-z0-9-]/g, '-');
    const ciOf = (c) => { const I = c.info; return I && (I.who || (I.can || []).length || (I.checks || []).length) ? I : null; };
    const KH = (k, d) => U('sections.khoa-hoc.' + k, d), KHT = (k, d) => `<span${K('sections.khoa-hoc.' + k)}>${T(KH(k, d))}</span>`;
    const badgeOf = (c) => `<span class="badge"><span>${c.id.endsWith('-ld') ? '<small>LUYỆN</small>Đề' : `<small${K('sections.khoa-hoc.goalTag')}>${T(U('sections.khoa-hoc.goalTag', MO ? 'CHẶNG' : 'MỤC TIÊU'))}</small>${MO ? sellOf(c.exam).indexOf(c) + 1 : esc(c.target)}`}</span></span>`;
    /* Nhãn tiến độ bài học theo app: chưa có buổi nào = soonTag (Sắp mở), mới có một phần = partTag ({so}/{tong} buổi), đủ buổi = không nhãn; ghi "-" để ẩn */
    const byOpen = (e) => !!((C.exams || {})[e] || {}).byOpen; /* kỳ thi đang mở dần: bật exams.<kỳ thi>.byOpen thì thẻ khóa, popup nói rõ số buổi đã mở */
    const openTag = (c) => { if (!byOpen(c.exam)) return ''; const n = c.open, k = n === 0 ? 'soonTag' : n > 0 && n < c.sessions ? 'partTag' : ''; if (!k) return ''; const t = U('sections.khoa-hoc.' + k, k === 'soonTag' ? 'Sắp mở' : 'Đã mở {so}/{tong} bài'); return t === '-' ? '' : `<span class="tag"${K('sections.khoa-hoc.' + k)}>${ic('clock', 12)}${T(String(t).replace('{so}', n).replace('{tong}', c.sessions))}</span>`; };
    const tagsOf = (c, m) => `${openTag(c)}${m.main ? `<span class="tag ac">${ic('star', 12)}${UT('sections.khoa-hoc.mainTag', 'Nên chọn')}</span>` : ''}${byOpen(c.exam) && c.open > 0 && c.open < c.sessions && U('sections.khoa-hoc.partTag', '') !== '-' ? '' : `<span class="tag">${c.sessions} ${UT('sections.khoa-hoc.sesUnit', 'bài học')}</span>`}<span class="tag">${+c.minsText && c.minsText % 60 === 0 ? c.minsText / 60 + ' ' + UT('sections.khoa-hoc.hourUnit', 'giờ/bài học') : (c.minsText ? esc(c.minsText) : '~' + (c.mins || 45)) + ' ' + UT('sections.khoa-hoc.minUnit', 'phút/bài học')}</span>`;
    /* Chặng nền (chưa phải đầu ra bán được) thì chọn sẵn đầu ra gần nhất phía trên */
    const goalAttr = (c) => { const G = goalsOf(c.exam), P0 = sellOf(c.exam), at = P0.indexOf(c), g = P0.slice(Math.max(0, at)).map((x) => String(x.target)).find((x) => G.includes(x)) || G[0] || ''; return `data-goal="${esc(g)}" data-from="${esc(cName(c).replace(c.exam + ' ', ''))}" data-src="chặng ${esc(cName(c))}"`; };
    const courseCards = (ex) => `<div class="grid ${sellOf(ex).length === 3 ? 'g3' : 'g4'}">${sellOf(ex).map((c, k) => {
      const [m, i] = courseInfo(ex, c.id), key = `exams.${ex}.courses.${i}`, I = ciOf(c), sl = slugC(c.id);
      return `<article class="course card rv${m.main ? ' main' : ''}${I ? ' has-ci' : ''}" id="khoa-${esc(sl)}"${I ? ` data-ci-card="${esc(sl)}"` : ''} style="--d:${k * 60}ms">
  <div class="lv">${badgeOf(c)}<div><h3>${esc(cName(c)).replace(/ → /g, '\u00a0→\u00a0')}</h3>${m.out || env.edit ? `<span class="muted" style="font-size:13.5px"${i >= 0 ? K(key + '.out') : ''}>${T(m.out || '')}</span>` : ''}</div></div>
  <div class="meta">${tagsOf(c, m)}</div>
  <p${i >= 0 ? K(key + '.desc') : ''}>${T(m.desc || '')}</p>
  <div class="c-foot"><a class="lk" href="${zalo}" target="_blank" rel="noopener" data-pop="${byOpen(c.exam) ? 'tv' : MO ? 'mo' : 'le'}" data-exam="${esc(c.exam)}" ${MO ? goalAttr(c) : `data-course="${esc(c.id)}"`}>${byOpen(c.exam) ? KHT('linkSoon', 'Hỏi lịch mở qua Zalo') : `<span${K('sections.khoa-hoc.link')}>${T((SEC['khoa-hoc'] || {}).link)}</span>`} ${ic('next', 14)}</a>${I ? `<button type="button" class="ci-go" data-ci-open="${esc(sl)}" aria-haspopup="dialog" aria-controls="ci-${esc(sl)}">${KHT('ciLink', 'Xem chi tiết')}</button>` : ''}</div>
</article>`;
    }).join('')}</div>${coursePop(ex)}`;
    const coursePop = (ex) => { const L = sellOf(ex).filter(ciOf); if (!L.length) return '';
      const P6 = PLANS(), pL = P6[0], b0 = B0(), n = PATHN(ex);
      const price = MO ? `<ul class="ci-price">${MO_MARKS.map((m) => { const q = moQ(m, ex); return `<li><span>${moFill(HP('moName', '{thang} tháng'), q)}</span><b data-eb-price="${q.price}" data-eb-kind="mo">${vnd(q.price)}</b></li>`; }).join('')}</ul>` : `<ul class="ci-price">${P6.map((p) => `<li><span>${esc(p.name)}</span><b data-eb-price="${p.price}" data-eb-kind="le">${vnd(p.price)}</b></li>`).join('')}${b0 ? `<li class="ci-full"><span>${T(String(KH('ciFull', 'Hoặc học cả lộ trình {n} khóa ({goi})')).replace(/\{n\}/g, n).replace(/\{goi\}/g, planTx(b0.name, ex)))}</span><b data-eb-price="${b0.price}" data-eb-kind="full">${vnd(b0.price)}</b></li>` : ''}</ul>`;
      const sec = (k, d, body) => `<div class="ci-sec"><h3>${KHT(k, d)}</h3>${body}</div>`;
      return `<div class="dlg-back ci-back" data-ci-pop hidden>${L.map((c) => { const I = c.info, [m] = courseInfo(ex, c.id), sl = slugC(c.id), lvl = I.from && I.to ? String(KH('ciLevel', '{from} → {to}')).replace(/\{from\}/g, I.from).replace(/\{to\}/g, I.to) : '';
        return `<section class="dlg ci" id="ci-${esc(sl)}" data-ci="${esc(sl)}" data-ci-name="${esc(cName(c))}" role="dialog" aria-modal="true" aria-labelledby="ci-t-${esc(sl)}" hidden>
  <span class="ci-grip" aria-hidden="true"></span>
  <button type="button" class="dlg-x" data-ci-x aria-label="${P(KH('ciClose', 'Đóng'))}">${ic('x', 20)}</button>
  <div class="course ci-head"><div class="lv">${badgeOf(c)}<div><h2 id="ci-t-${esc(sl)}">${esc(cName(c))}</h2></div></div>
  <div class="meta">${lvl && !MO ? `<span class="tag g">${ic('chart', 12)}${esc(lvl)}</span>` : ''}${tagsOf(c, m)}</div>
  ${pL ? `<p class="ci-from">${T(String(MO ? KH('ciFromMo', 'Học phí từ {gia} mỗi tháng, gồm mọi chặng của lộ trình') : KH('ciFrom', 'Học phí từ {gia} một khóa, trả một lần')).replace(/\{gia\}/g, '\u0001'))
    .replace('\u0001', MO ? `<b data-eb-price="${moQ(1, ex).price}" data-eb-kind="mo">${vnd(moQ(1, ex).price)}</b>` : `<b data-eb-price="${pL.price}" data-eb-kind="le">${vnd(pL.price)}</b>`)}</p>` : ''}</div>
  <div class="ci-body">
  ${I.who ? sec('ciWho', 'Hợp với bạn nếu', `<p>${esc(stageTx(I.who, c))}</p>${KH('ciTest', '') ? `<a class="ci-ask" href="#lap-lo-trinh" data-ci-x>${KHT('ciTest', '')}</a>` : ''}`) : ''}
  ${(I.can || []).length ? sec('ciCan', 'Học xong, bạn có thể', `<ul class="ci-list">${I.can.slice(0, 5).map((x) => `<li>${ic('check', 16)}<span>${esc(stageTx(x, c))}</span></li>`).join('')}</ul>`) : ''}
  ${sec('ciPrice', 'Học phí', (MO && byOpen(c.exam) ? `<p>${KHT('ciSoon', 'Bài học đang mở dần, chưa có ngày mở đủ.')}</p>` : price) + (MO && byOpen(c.exam) ? '' : KH('ciPay', '') ? `<p class="ci-note">${KHT('ciPay', '')}</p>` : ''))}
  ${(I.checks || []).length ? sec('ciChecks', 'Kiểm tra và thi thử trong khóa', `<ol class="ci-steps">${I.checks.map((x) => `<li><b>${esc(x[0])}</b><span>${esc(stageTx(x[1], c))}</span></li>`).join('')}</ol>${KH('ciMock', '') && I.checks.some((x) => /mock/i.test(x[1])) ? `<p class="ci-note">${KHT('ciMock', '')}</p>` : ''}`) : ''}
  ${I.next ? sec('ciNext', 'Học xong thì đi tiếp', `<p>${esc(stageTx(I.next, c))}</p>`) : ''}
  </div>
  <div class="ci-acts"><a class="${nutCls('b-f', MO && byOpen(c.exam) ? KH('linkSoon', 'Hỏi lịch mở qua Zalo') : '')}" href="${zalo}" target="_blank" rel="noopener" ${MO ? `data-pop="${byOpen(c.exam) ? 'tv' : 'mo'}" data-exam="${esc(c.exam)}" ${goalAttr(c)}` : `data-pop="le" data-exam="${esc(c.exam)}" data-course="${esc(c.id)}" data-src="chi tiết khóa"`}>${MO && byOpen(c.exam) ? nutIc(KH('linkSoon', 'Hỏi lịch mở qua Zalo')) + KHT('linkSoon', 'Hỏi lịch mở qua Zalo') : KHT('ciBtn', 'Đăng ký khóa này')}</a><a class="ci-more" href="#${MO ? 'lap-lo-trinh' : 'hoc-phi'}" data-ci-x>${KHT('ciPlans', 'So sánh các gói học phí')}</a></div>
</section>`; }).join('')}</div>`; };

    const fmtTable = (ex) => `<div class="card fmt-wrap rv"><table class="fmt"><caption class="vh">Cấu trúc đề ${ex}</caption><thead><tr><th scope="col">${UT('sections.cau-truc-de.colSkill', 'Kỹ năng')}</th><th scope="col">${UT('sections.cau-truc-de.colTime', 'Thời gian')}</th><th scope="col">${UT('sections.cau-truc-de.colParts', 'Số phần / câu')}</th><th scope="col">${UT('sections.cau-truc-de.colWhat', 'Nội dung')}</th></tr></thead><tbody>${((D.formats || {})[ex] || []).map((r, i) => `<tr><td><span><span class="ico ${['b', 'p', 'a', 'g', ''][i % 5]}">${ic((C.skillIcons || {})[r.skill] || 'book')}</span>${esc((C.skillNames || {})[r.skill] || r.skill)}</span></td><td data-l="${P(U('sections.cau-truc-de.colTime', 'Thời gian'))}">${esc(r.time)}</td><td data-l="${P(U('sections.cau-truc-de.colParts', 'Số phần / câu'))}">${esc(r.parts)}</td><td>${esc(r.what)}</td></tr>`).join('')}</tbody></table></div>`;

    const orgLd = {
      '@type': 'EducationalOrganization', '@id': site + '#org', name: CT.brand || 'The Tutors', legalName: CT.company, url: site, logo: logoSrc(site),
      telephone: '+84' + hotline.replace(/^0/, ''), email: CT.email, sameAs: [CT.website].concat(fanpages()).filter(Boolean),
      areaServed: 'VN', contactPoint: hotline ? [{ '@type': 'ContactPoint', telephone: '+84' + hotline.replace(/^0/, ''), contactType: 'customer service', areaServed: 'VN', availableLanguage: ['vi'] }] : undefined,
      address: (CT.branches || []).map((b) => ({ '@type': 'PostalAddress', streetAddress: b.replace(/\s*\(cũ:[^)]*\)/, ''), addressLocality: 'TP. Hồ Chí Minh', addressCountry: 'VN' }))
    };
    const courseLd = (ex) => ({ '@type': 'ItemList', name: `${MO ? 'Lộ trình' : 'Khóa'} ${ex} trên app ITTs`, itemListElement: sellOf(ex).map((c, i) => {
      const [m] = courseInfo(ex, c.id);
      return { '@type': 'ListItem', position: i + 1, item: { '@type': 'Course', name: MO ? `Luyện thi ${cName(c)}` : `Khóa ${c.name} trên app ITTs`, description: m.desc || (MO ? `Luyện thi ${cName(c)} trên app ITTs` : `Khóa ${c.name} trên app ITTs`), inLanguage: 'vi', provider: { '@id': site + '#org' }, url: `${site}${ex.toLowerCase()}/#khoa-${String(c.id).toLowerCase().replace(/[^a-z0-9-]/g, '-')}`, offers: (MO ? MO_MARKS.map((n) => ({ name: moNm(ex).replace(/\{thang\}/g, n), price: moQ(n, ex).price })) : PLANS(ex)).map((p) => ({ '@type': 'Offer', category: 'Paid', name: p.name, price: p.price, priceCurrency: 'VND', availability: 'https://schema.org/' + (byOpen(c.exam) && c.open < c.sessions ? 'PreOrder' : 'InStock') + '', url: `${site}${ex.toLowerCase()}/#hoc-phi` })), hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${(c.mins || 45) * c.sessions}M` } } };
    }) });
    const crumbLd = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url })) });

    /* ---------- Công cụ chạy ngay trên trang ---------- */
    /* Lập lộ trình theo mục tiêu: cùng câu hỏi, cùng công thức với trang Chọn lộ trình của app (D.goal chép từ app, assets/js/goal-calc.js là file của app).
       Câu kết luận (kịp, sát giờ, chưa kịp...) sửa ở admin app › Bán hàng › Trang chọn lộ trình; chữ nhãn dưới đây sửa ở Quản trị web › Lập lộ trình */
    const PL_TX = { dateLeftD: 'Bạn còn {so} ngày tới ngày thi.', pickOwn: 'Gói bạn chọn', moRec: 'App gợi ý {goi} tháng', tagGone: 'Chọn lại ngày', dateAsk: 'Bạn chọn ngày thi đã đăng ký nhé.', dateLeft: 'Bạn còn khoảng {so} tới ngày thi.', pcL: 'khả năng đạt {dau}', hour: '{so} giờ', min: '{so} phút', hourMin: '{so} giờ {phut} phút', perDay: '{gio} mỗi ngày', mkWeek: '{so} tuần', mkMon: '{so} tháng', mkYear: '1 năm', nowPick: 'Chọn trình độ', askNow: 'Chọn trình độ để xem lộ trình của bạn', ptGoT: 'Chưa chắc trình độ?', ptGo: 'Làm bài {n} câu, khoảng {phut} phút', ptOn: 'Làm tiếp bài kiểm tra, câu {so}/{n}', ptAgain: 'Làm đề khác', ptT: 'Kiểm tra trình độ', ptN: 'Câu {so}/{n}', ptPrev: 'Câu trước', ptNote: 'Câu nào chưa biết, bạn chọn đáp án thấy gần đúng nhất. Bài này chưa kiểm phần nghe, nói, viết.', ptStop: 'Bạn đang ở câu {so}/{n}. Dừng bài nhé?', ptStopP: 'Bài làm được giữ lại, bạn mở lại là làm tiếp.', ptStay: 'Làm tiếp', ptLeave: 'Dừng bài', ptRes: 'Kết quả: {muc}, đúng {dung}/{n} câu', ptErr: 'Bài kiểm tra chưa tải được. Bạn thử lại, hoặc tự chọn trình độ nhé.', moBack: 'Về {goi} tháng', moOver: 'Học {gio} mỗi ngày thì {thang} tháng chưa đủ hết lộ trình. Bạn nên tăng giờ học mỗi ngày.', moreQ: 'Chỉnh cách học', moreMo: 'Đổi số tháng', nSessions: 'bài học', nMocks: 'Luyện {n} đề', adGain: '+{pct}%', pkLe: 'Khóa lẻ {thang} tháng', pkLeN: '{n} khóa lẻ {thang} tháng', pkHan: 'hạn {thang} tháng', pkCls: 'Lớp cấp tốc {khoa}', moL: 'Đăng ký mấy tháng?', moMk: '{so} tháng', moStep: 'chặng {chang}', pkClsSub: '{n} buổi học trực tuyến với giáo viên, mỗi tuần {tuan} buổi.', consult: 'Được tư vấn', dateGone: 'Ngày này đã qua, bạn chọn lại ngày thi sắp tới nhé', pkExt: 'bạn cần gia hạn thêm khoảng {thang} tháng vì lộ trình dài hơn thời hạn của gói', btnOpen: 'Hỏi lịch mở qua Zalo', btnCls: 'Hỏi lịch lớp qua Zalo', upGoal: 'Bạn đã ở mức {co} nên app tính tới {dau}.', moLate: 'Tới ngày thi bạn chưa kịp học hết lộ trình. App gợi ý gói {goi} tháng.', adSomeL: 'Không cần phần nào thì bỏ tích.' };
    const planTxt = () => Object.fromEntries(Object.keys(PL_TX).map((k) => [k, UJ('sections.lap-lo-trinh.' + k, PL_TX[k])]));
    const GO = D.goal && D.goal.G && D.goal.D ? D.goal : null;
    const planData = (exs) => { const only = (o) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => exs.includes(k))), { q, hint, test, title, intro, tabName, ...G } = GO.G; /* chỉ gửi phần của kỳ thi trên trang */
      return JSON.stringify({ G: Object.assign(G, { addons: (G.addons || []).filter((x) => !(x.notFor && exs.every((e) => x.notFor.includes(e)))).map(({ tips, tipT, ...x }) => (tips && tips[0] ? Object.assign(x, { help: tips[0] }) : x)), ladders: only(G.ladders), goals: only(G.goals) }), real: !!GO.real, D: Object.assign({}, GO.D, { PATHS: only(GO.D.PATHS), EXAMS_ORDER: GO.D.EXAMS_ORDER && GO.D.EXAMS_ORDER.filter((e) => exs.includes(e)), COURSES: GO.D.COURSES.filter((c) => exs.includes(c.exam)), APP_PLANS: GO.D.APP_PLANS.map((p) => (p.priceBy ? Object.assign({}, p, { priceBy: only(p.priceBy) }) : p)) }), tutor: tutorOf(exs).length ? { on: true, mins: BAN.tutor.mins, exams: BAN.tutor.exams, packs: BAN.tutor.packs, max: BAN.tutor.max, gia: BAN.tutor.gia, ask: BAN.tutor.ask, askS: BAN.tutor.askS, text: BAN.tutor.text, goi: (BAN.tutor.goi || []).map(({ id, on, name, mentor, gv, buoi, exams }) => ({ id, on, name, mentor, gv, buoi, exams })) /* lời khuyên cần mục, giá theo buổi Giáo viên 1-1 */, thu: BAN.tutor.thu } : null, zalo, exs, cur: curInfo(exs), names: Object.fromEntries(D.courses.map((c) => [c.id, MO ? cName(c) : c.name])), stages: MO ? Object.fromEntries(D.courses.map((c) => [c.id, stageOf(c)])) : null, dau: Object.fromEntries(D.courses.map((c) => [c.id, c.exam + ' ' + c.target])), mo: MO ? { names: Object.fromEntries(exs.map((e) => [e, moNm(e)])), step: moNum(GG.mStep, 2) } : null, full: Object.fromEntries(exs.map((e) => [e, Object.fromEntries((D.bundles || []).map((b) => [b.id, planTx(b.name, e)]))])), open: exs.filter((e) => byOpen(e) && byExam(e).some((c) => c.open < c.sessions)), soon: D.courses.filter((c) => exs.includes(c.exam) && c.open < c.sessions).map((c) => c.id), app: APP, test: ptInfo(exs), tx: planTxt() }).replace(/</g, '\\u003c'); };
    /* Bài kiểm tra trình độ trong popup (anh chốt 22/12/2026): đề ở assets/data/kiem-tra-trinh-do.json (build.js ghi từ D.goalTest, chép từ app), chỉ tải khi khách mở bài */
    const ptInfo = (exs) => { const o = {}; exs.forEach((e) => { const x = ((D.goalTest || {}).sets || []).find((y) => y.exam === e); if (x) o[e] = { n: x.questions.length, phut: (D.goalTest || {}).minutes || 5 }; }); return Object.keys(o).length ? { src: PRE + 'assets/data/kiem-tra-trinh-do.json?v=' + String(D.appCommit || '').slice(0, 8), ex: o } : null; };
    /* Chương trình từng tốc độ: số buổi để ghi trên nút, chữ dùng chung với app; danh sách buổi ở assets/data/chuong-trinh.json */
    const curInfo = (exs) => { const C = D.curricula; if (!C) return null; const L = Object.entries(C.c || {}).filter(([, x]) => exs.includes(x.exam)); return L.length ? { src: PRE + 'assets/data/chuong-trinh.json?v=' + String(D.appCommit || '').slice(0, 8), tx: C.tx, n: Object.fromEntries(L.map(([id, x]) => [id, x.gd.reduce((t, g) => t + g.length, 0)])) } : null; };
    const seg = (name, label, opts, cur) => `<div class="field"><span class="lbl" id="lb-${name}">${label}</span><div class="sh-seg sm" role="radiogroup" aria-labelledby="lb-${name}">${opts.map(([v, t]) => `<button type="button" role="radio" aria-checked="${v === cur}" data-v="${v}" data-k="${name}">${t}</button>`).join('')}</div></div>`;
    const plSel = (k, label, opts, cur, more) => `<div class="field"><label for="pl-${k}">${label}</label><select id="pl-${k}" data-k="${k}">${opts.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(cur) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>${more || ''}</div>`;
    const TT = (GO && GO.G.text) || {}, TIPS = (exs) => (GO ? GO.G.addons || [] : []).filter((a) => (a.tips || []).length && !(a.notFor && exs.every((e) => a.notFor.includes(e)))); /* popup nút chữ i cạnh Bạn có muốn thêm người kèm: chữ theo app (admin app › Trang chọn lộ trình, ô addons › tips và text › tip*) */
    const plannerBlock = (ex, lan) => { if (!GO) return ''; const s = SEC['lap-lo-trinh'] || {}, S = 'sections.lap-lo-trinh.', G = GO.G, TX0 = planTxt(), h = (n) => String(n).replace('.', ',');
      const exs = ex ? [ex] : (PG === 'home' ? EXS : BASE), e0 = exs[0], opt3 = (L) => (L || []).map((x) => [x[0], esc(x[1])]);
      const nums = (L, d) => { const a = (L || []).map(Number).filter((x) => x > 0).sort((x, y) => x - y); return a.length ? a : d; }, WW = nums(G.whenWeeks, [4, 8, 13, 26]), HP0 = nums(G.hpdOptions, [0.5, 1, 1.5, 2, 3]), HP1 = HP0.filter((x) => x <= (+G.mHpdCap || 3)), HP = HP1.length ? HP1 : HP0; /* công thức tính số tháng dừng ở mHpdCap giờ: không cho chọn hơn, để số tuần luôn đúng với số giờ đang chọn */
      const mkW = (w) => (w >= 52 ? TX0.mkYear : w >= 4 ? TX0.mkMon.replace('{so}', h(Math.round(w * 7 / 30.44 * 2) / 2)) : TX0.mkWeek.replace('{so}', w)) /* như A.goalWhenTx của app */, mkH = (n) => (n < 1 ? TX0.min.replace('{so}', Math.round(n * 60)) : n % 1 ? TX0.hourMin.replace('{so}', Math.floor(n)).replace('{phut}', Math.round(n % 1 * 60)) : TX0.hour.replace('{so}', h(n)));
      /* Thanh trượt theo mốc như app (.gl-sl): thanh chạy theo thứ tự mốc nên các mốc cách đều; marks = mốc có nhãn dưới thanh */
      const slider = (k, L, cur, label, marks, mk) => { const n = L.length - 1, i = L.reduce((b, x, j) => (Math.abs(x - cur) < Math.abs(L[b] - cur) ? j : b), 0), at = (j) => (n ? j / n * 100 : 0);
        return `<div class="pl-sl" data-pl="sl-${k}"><output class="pl-slv" aria-live="off" for="pl-${k}" data-pl="o-${k}"></output><input type="range" class="pl-range" id="pl-${k}" min="0" max="${n}" step="1" value="${i}" data-k="${k}" data-stops="${L.join(',')}" aria-label="${label.replace(/<[^>]*>/g, '')}" style="--p:${at(i)}%"><div class="pl-ticks" aria-hidden="true">${L.map((v, j) => (marks.includes(v) ? `<span class="${j === 0 ? 'l' : j === n ? 'r' : ''}" style="left:${at(j)}%">${esc(mk(v))}</span>` : '')).join('')}</div></div>`; };
      return `<div class="planner cho card rv" data-planner${ex ? ` data-ex="${ex}"` : ''}>
  <form class="pl-in" onsubmit="return false" aria-label="${P(U(S + 'formL', 'Câu hỏi để chọn lộ trình'))}">
    ${exs.length < 2 ? '' : seg('exam', UT(S + 'lbEx', 'Bạn thi gì?'), exs.map((e) => [e, e]), e0)}
    ${seg('goal', UT(S + 'lbGoal', 'Bạn cần đạt mức nào?'), [], '')}
    <p class="pl-hint pl-up" data-pl="up" role="status" hidden></p>
    ${plSel('now', UT(S + 'lbNow', 'Hiện bạn đang ở trình độ nào?'), [], '', `<div class="pl-now"><span class="pl-res" data-pl="res" role="status"></span><button type="button" class="pl-test" data-pl="test" hidden><i>${ic('test', 20)}</i><span><b></b><small></small></span>${ic('next', 18)}</button></div>`)}
    <div class="pl-when">${seg('when', UT(S + 'lbWhen', 'Khi nào bạn thi?'), WW.map((w) => [w, esc(mkW(w))]).concat([['date', esc(G.whenDate || 'Chọn ngày')], ['none', esc(G.whenNone || 'Chưa có lịch')]]), WW.includes(8) ? 8 : WW[0])}<input id="pl-date" type="date" data-k="date" aria-label="${P(U(S + 'lbDate', 'Ngày thi'))}" hidden><small class="muted" data-pl="dh" hidden></small><small class="muted" data-pl="wh">${esc((G.hint || {}).when || '')}</small></div>
    ${seg('hpd', UT(S + 'lbMin', 'Mỗi ngày bạn học được bao lâu?'), HP.map((n) => [n, esc(mkH(n).replace(/(\d) phút$/, (m, d) => (n > 1 ? d : m)))]), HP.includes(1.5) ? 1.5 : HP[0])}
    <p class="pl-hint" data-pl="hint" hidden></p>
    <p class="pl-cho" data-pl="cho" role="status">${UT(S + 'askNow', PL_TX.askNow)}</p>
  </form>
  <div class="pl-out pl-wait">
    <div class="gl-kn" data-pl="kn" aria-live="polite" hidden></div>
    <div class="pl-top" aria-live="polite"><span class="tag" data-pl="tag"></span><h3 class="pl-vh" data-pl="vh"></h3><p class="pl-open" data-pl="open" hidden></p></div>
    <p class="pl-fix" data-pl="fix" hidden>${ic('book', 18)}<span data-pl="tong"></span></p>
    <div class="pl-speed" data-pl="spd" hidden><h4 id="lb-pace">${esc(TT.paceT || 'Chọn tốc độ học')}</h4><div class="pl-paces" role="radiogroup" aria-labelledby="lb-pace"></div><div class="pl-spa" data-pl="spa" role="group" hidden><p data-pl="spq"></p><div><button type="button" class="btn b-f" data-pace-ok="1"></button><button type="button" class="btn b-o" data-pace-ok=""></button></div></div></div>
    ${MO ? `<div class="pl-mo" data-pl="mobox"><h4><label for="pl-months"${K(S + 'moL')}>${UT(S + 'moL', PL_TX.moL)}</label></h4>${slider('months', Array.from({ length: MO_MAX }, (_, i) => i + 1), 1, PL_TX.moL, MO_MARKS.concat(MO_STARS, MO_MAX), (v) => (v === MO_MAX ? TX0.moMk.replace('{so}', v) : String(v)) + (MO_STARS.includes(v) ? ' ★' : '')).replace(/ ★</g, ' <i>★</i><')}${saoTx()}<small class="muted" data-pl="mon"></small><p class="mo-fit mo-camp" data-pl="camp" aria-live="polite" hidden></p> <button type="button" class="b-link pl-back" data-pl="moback" hidden></button></div>` : ''}
    <div class="pl-adw" data-pl="adbox" hidden><div class="pl-ad"><span class="lbl"><span${K(S + 'adH')}>${UT(S + 'adH', 'Thêm để học hiệu quả hơn')}</span>${TIPS(exs).length ? `<button type="button" class="pl-i" data-adtip aria-haspopup="dialog" aria-label="${P(TT.tipBtn || 'Xem mỗi gói làm được gì')}" title="${P(TT.tipBtn || 'Xem mỗi gói làm được gì')}">${ic('info', 20)}</button>` : ''}</span>${Object.keys(GO.D.MENTOR_UNITS || {}).length > 1 ? `<div class="sh-seg sm pl-adm" role="radiogroup" aria-label="Cách mua Mentor" data-pl="adm">${Object.entries(GO.D.MENTOR_UNITS).map(([k, x]) => `<button type="button" role="radio" aria-checked="false" data-adm="${k}"><span>${esc(x.lab)}</span><small role="img" title="${P(TT.addOn || 'đang chọn')}" aria-label="${P(TT.addOn || 'đang chọn')}" hidden>${ic('check', 14)}</small></button>`).join('')}</div>` : ''}<div data-pl="ads"></div></div></div>
    <div class="pl-pick" data-pl="pick"><span class="pl-pick-l"${K(S + 'pickLabel')}>${T(s.pickLabel || 'Học phí lộ trình này')}</span><div class="pl-pick-r"><span><b data-pl="pk-name"></b><small data-pl="pk-why"></small></span><b class="pl-pick-p" data-pl="pk-price"></b></div></div>
    <div class="acts"${TV ? ' data-tv' : ''}><a class="btn b-f" href="#dang-ky" data-pl="cta" data-pop="mo">${TV ? ic('chat', 18) : ''}<span${K(S + (TV ? 'btnTv' : 'btn'))} data-t="${esc(TV ? tvTx(s.btnTv) : s.btn)}">${T(TV ? tvTx(s.btnTv) : String(s.btn || '').replace('{thang}', 1))}</span></a><a class="${nutCls('b-o', s.btnAsk || 'Zalo')}" href="${zalo}" target="_blank" rel="noopener" data-pl="ask" data-pop="">${nutIc(s.btnAsk || 'Zalo')}<template data-ic="zalo">${ic('zalo', 18)}</template><template data-ic="chat">${ic('chat', 18)}</template><span data-pl="asktx"${K(S + 'btnAsk')}>${T(s.btnAsk || 'Tư vấn qua Zalo')}</span></a></div>
    <details class="pl-more pl-xem" data-pl="xem"><summary>${esc(TT.moreT || 'Xem chi tiết lộ trình')}${ic('down', 18)}</summary><div><p class="pl-sub" data-pl="sub"></p><p class="muted" data-pl="vt"></p><ol class="pl-path" data-pl="path"></ol><button type="button" class="b-link cur-b" data-pl="curcmp" data-cur=""></button><div class="pl-odds" data-pl="odds" hidden></div><p class="muted pl-note"${K(S + 'note')}>${T(s.note)}</p></div></details>
  </div>
  <script type="application/json" data-plan-data>${planData(exs)}</script>
</div>
<div class="dlg-back pt-back" data-pt hidden><section class="dlg dlg-pt" role="dialog" aria-modal="true" aria-labelledby="pt-t" tabindex="-1"><button type="button" class="dlg-x" data-pt-x aria-label="Đóng">${ic('x', 20)}</button><h2 id="pt-t">${UT(S + 'ptT', PL_TX.ptT)}</h2><div data-pt-b></div></section></div>
<div class="dlg-back ci-back" data-cur-pop hidden><section class="dlg ci dlg-cur" role="dialog" aria-modal="true" aria-labelledby="cur-t" tabindex="-1"><span class="ci-grip" aria-hidden="true"></span><button type="button" class="dlg-x" data-cur-x aria-label="Đóng">${ic('x', 20)}</button><h2 id="cur-t"></h2><div class="cur-box" data-cur-b></div></section></div>${TIPS(exs).length ? `
<div class="dlg-back" data-adtip-pop hidden><section class="dlg dlg-tip" role="dialog" aria-modal="true" aria-labelledby="adt-t" tabindex="-1"><button type="button" class="dlg-x" data-adtip-x aria-label="Đóng">${ic('x', 20)}</button><h2 id="adt-t">${T(TT.tipTitle || 'Mentor giúp bạn được gì?')}</h2>${TIPS(exs).map((a) => `<div data-tip="${esc(a.id)}"><h3>${T(a.tipT || a.name)}</h3><ul>${a.tips.map((t) => `<li>${T(t)}</li>`).join('')}</ul></div>`).join('')}${TT.tipNote ? `<p class="muted">${T(TT.tipNote)}</p>` : ''}<button type="button" class="btn b-f" data-adtip-x>${T(TT.tipOk || 'Đã hiểu')}</button></section></div>` : ''}`; };

    /* Quy đổi điểm VSTEP: trung bình 4 kỹ năng, làm tròn đến 0,5; xếp bậc theo bảng Quy đổi điểm của app */
    const SC_TX = { empty: 'Nhập điểm 4 kỹ năng', level: 'Bậc {bac}', below: 'Chưa đạt', need: 'Bạn cần thêm {diem} điểm trung bình để lên {bac}.', top: 'Bạn đã ở bậc cao nhất của bảng.' }; /* {bac} bậc, {diem} điểm còn thiếu */
    const scoreBlock = () => `<div class="score card rv" data-score-calc data-tx="${esc(JSON.stringify(Object.fromEntries(Object.keys(SC_TX).map((k) => [k, UJ('sections.quy-doi.' + k, SC_TX[k])]))))}">
  <div class="sc-in">${['listening', 'reading', 'writing', 'speaking'].map((k) => `<div class="field"><label for="sc-${k}"><span class="ico ${{ listening: 'b', reading: 'p', writing: 'a', speaking: 'g' }[k]}">${ic((C.skillIcons || {})[k] || 'book', 16)}</span>${esc((C.skillNames || {})[k] || k)}</label><input id="sc-${k}" type="number" inputmode="decimal" min="0" max="10" step="0.5" placeholder="0 – 10" data-sk="${k}"></div>`).join('')}</div>
  <div class="sc-out" aria-live="polite"><span class="muted"${K('sections.quy-doi.avgLabel')}>${T(U('sections.quy-doi.avgLabel', 'Điểm trung bình'))}</span><b data-sc="avg">–</b><span class="tag ac" data-sc="lv">${T(U('sections.quy-doi.empty', SC_TX.empty))}</span><p class="muted" data-sc="note"></p></div>
  <table class="sc-tab"><caption class="vh">Bảng quy đổi điểm VSTEP</caption><thead><tr><th scope="col">${UT('sections.quy-doi.colBand', 'Điểm trung bình')}</th><th scope="col">${UT('sections.quy-doi.colLevel', 'Bậc')}</th><th scope="col">${UT('sections.quy-doi.colNote', 'Mô tả')}</th></tr></thead><tbody>${(D.vstepLevels || []).map((r) => `<tr data-band="${esc(r.band)}" data-lv="${esc(r.level)}"><td>${esc(r.band)}</td><td><b>${esc(r.level)}</b></td><td>${esc(r.note)}</td></tr>`).join('')}</tbody></table>
  <p class="muted sc-foot"${K('sections.quy-doi.foot')}>${T((SEC['quy-doi'] || {}).foot)}</p>
</div>`;

    /* Early bird trên web (Quản trị web › Ưu đãi & ra mắt › Early bird trên web): mode 'app' = theo app (mặc định, đọc cả bản app đang chạy),
       'web' = web tự đặt giờ, giá (không đọc app), 'off' = tắt trên web. Chữ điền ở web (label, title, text, btn) thay chữ của app ở cả hai chế độ. */
    /* Ô giá Early bird: trống (cả dấu cách) = '' = giữ giá thường; "990.000đ" lấy phần số (giống A.ebNum của app) */
    const ebNum = (x) => { if (x == null) return ''; if (typeof x === 'number') return isNaN(x) ? '' : Math.max(0, Math.round(x)); const d = String(x).replace(/[^\d]/g, ''); return d === '' ? '' : +d; };
    const ebData = () => {
      const EW = C.earlyWeb || {}, mode = EW.mode || 'app', txt = {};
      ['label', 'title', 'text', 'btn'].forEach((k) => { if (String(EW[k] || '').trim()) txt[k] = EW[k]; });
      txt.short = EW.short || (MO ? 'Giảm thêm {phantram}% mọi gói tháng' : '') || (!VARS.ex && OWNP.length ? BASE.join(', ') + ': ' : '') + 'Khóa lẻ {gia}, Trọn bộ {giatb}'; txt.barBtn = EW.barBtn || 'Nhận ưu đãi'; txt.hold = EW.hold || 'Nếu gửi trong giờ Early bird, bạn được giữ giá này kể cả khi trung tâm liên hệ lại sau đó.'; txt.launch = (C.launch || {}).on !== false ? ((C.launch || {}).barNote || '') : ''; txt.who = EW.who || (MO ? 'Áp dụng cho mọi gói tháng' : 'Áp dụng khi mua mới hoặc nâng lên Trọn bộ, không áp dụng khi gia hạn'); txt.upNote = EW.upNote || (MO ? ' ' : '') || 'Nếu đã có khóa lẻ, bạn nâng lên Trọn bộ lúc này vẫn được giá Early bird.';
      const cfg = mode === 'off' ? null : mode === 'web' ? Object.assign({}, D.early || {}, { on: true, start: EW.start || '', hours: +EW.hours || 0, price: ebNum(EW.price), priceFull: ebNum(EW.priceFull), moPct: EW.moPct == null ? '' : EW.moPct }) : (env.earlyOverride || D.early || null);
      if (MO && cfg) ['text', 'title', 'btn'].forEach((k) => { if (/khóa lẻ|chọn khóa|trọn bộ|\{gia(tb)?\}/i.test(txt[k] || (k === 'title' && cfg.title) || '')) { delete txt[k]; if (k === 'title') txt.title = 'Giá ưu đãi trong {gio} giờ'; } }); /* chữ riêng của web còn theo cách bán cũ thì bỏ, lấy textMo, btnMo của app (site.js ebCalc) */
      const bf = B0(), bz = B0(''), d0 = (a, b) => (a && b ? a.price - b.price : 0); /* add: trang kỳ thi có giá riêng giảm cùng số tiền với giá chung (đúng A.earlyPrice, A.earlyBundle của app) */
      return { cfg, txt, mo: MO, full: bf ? bf.price : 0, add: { le: Math.max(0, d0(PLANS()[0], PLANS('')[0])), full: d0(bf, bz) }, app: mode === 'app' && (!D.xuatBan || D.xuatGoc === APP) /* đã lấy bản admin app vừa xuất bản lúc dựng (scripts/app-xuat-ban.js) thì không đọc content-data.js của địa chỉ app học nữa: file đó có thể là bản cũ hơn */ ? APP : '', goal: MO ? moG() : null, camps: BAN.camps || [], ctx: BTX };
    };
    /* Early bird: cấu hình lấy từ app (admin app › Bán hàng › Early bird); site.js đọc thêm content-data.js đang chạy của app */
    /* Thanh Early bird mảnh, cố định cạnh dưới màn hình (nút Tư vấn nổi nhích lên trên thanh), có nút đóng; tự ẩn khi tới Học phí, form cuối trang */
    const ebStrip = () => `<div class="eb-bar" data-eb data-eb-bar hidden role="region" aria-label="Early bird"><span class="eb-ic" aria-hidden="true">${ic('sparkle', 18)}</span><p class="eb-tx"><b class="eb-l" data-eb-f="label"></b> <span class="eb-long"><span data-eb-f="short"></span><span class="eb-who" data-eb-f="whoLine"></span></span><span class="eb-short" data-eb-f="short"></span></p><span class="up-cd" role="timer">${ic('clock', 14)}<span>Còn</span><b data-eb-cd></b></span><a class="btn btn-sm b-f" href="${zalo}" target="_blank" rel="noopener" data-pop="${MO ? 'mo' : 'full'}" data-eb-f="barBtn"></a><button type="button" class="eb-x" data-eb-x aria-label="Ẩn thông báo Early bird">${ic('x', 18)}</button></div>
<script type="application/json" id="eb-data">${JSON.stringify(ebData()).replace(/</g, '\\u003c')}</script>`;

    /* ---------- Khung trang ---------- */
    const NV = C.nav || {}, HT = PRE_LAUNCH ? '' : String(NV.trial == null ? 'Học thử' : NV.trial).trim();
    const NAV = [...EXS.map((e) => { const k = e.toLowerCase(); return [k + '/', NV[k] || 'Luyện thi ' + e, k, 'nav.' + k]; }), ['#lap-lo-trinh', NV.planner, null, 'nav.planner', 'lap-lo-trinh'],
      ['#hoc-phi', NV.price, null, 'nav.price', 'hoc-phi'],
      /* Hai mục nhảy tới khối Mentor, Giáo viên 1-1 ở Học phí, chọn sẵn đúng người (site.js); cùng tên với thanh trên của app (anh 30/12/2026) */
      ...[['#hoc-cung-mentor', 'mentor', 'mentor'], ['#giao-vien-1-1', 'teacher', 'gv']].filter((x) => tutorOf(EXS).some((e) => (x[2] === 'gv' ? K1.k1Goi(BAN.tutor, e, 'gv').length : K1.k1Cach(BAN.tutor, { ex: e, ai: 'mentor' }, k1Opt([e])).length))).map((x) => [x[0], NV[x[1]], null, 'nav.' + x[1], 'hoc-phi']), ['#hoi-dap', NV.faq, null, 'nav.faq', 'hoi-dap']].filter((x) => x[1]);
    /* Mã đo lường chỉ nhận đúng dạng của từng hãng: dán nhầm, dán cả đoạn mã thì bỏ qua, không để chữ lạ lọt vào thẻ script của mọi trang */
    const okId = (v, re) => { v = String(v || '').trim(); return re.test(v) ? v : ''; }, A0 = C.analytics || {};
    const A = Object.assign({}, A0, { ga4: okId(A0.ga4, /^G-[A-Z0-9]+$/i), googleAds: okId(A0.googleAds, /^AW-\d+$/i), googleAdsLead: okId(A0.googleAdsLead, /^AW-\d+\/[\w-]+$/i), metaPixel: pxId(), tiktokPixel: okId(A0.tiktokPixel, /^[A-Z0-9]{8,40}$/i) });
    /* Google Tag Manager (Quản trị web › Đo lường quảng cáo): đoạn mã chuẩn của GTM ở đầu <head>, khung noscript ngay sau <body> */
    const gtmId = () => { const m = String(A.gtm || '').match(/GTM-[A-Z0-9]+/i); return m ? m[0].toUpperCase() : ''; };
    const gtmBody = () => gtmId() && !env.edit ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${gtmId()}" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>\n` : '';
    /* Thanh đồng ý cookie: chỉ có khi web gắn công cụ đo lường; chữ sửa ở Quản trị web › Trang › Chính sách bảo mật › Thanh cookie */
    const hasTrack = () => !!(gtmId() || A.ga4 || A.googleAds || A.metaPixel || A.tiktokPixel);
    const ckBar = (pre) => hasTrack() && !env.edit ? `<div class="ck" data-ck-bar hidden role="region" aria-label="Cookie"><p class="ck-s"><a href="${pre}chinh-sach-bao-mat/"${K('cookie.short')}>${T(U('cookie.short', 'Cookie đo lượt xem, quảng cáo'))}</a></p><p class="ck-l"${K('cookie.text')}>${T(U('cookie.text', 'Trang web dùng cookie để đo lượt xem và hiệu quả quảng cáo.'))} <a href="${pre}chinh-sach-bao-mat/"${K('cookie.link')}>${T(U('cookie.link', 'Xem chính sách'))}</a></p><div class="ck-b"><button type="button" class="btn btn-sm b-o" data-ck="n"${K('cookie.no')}>${T(U('cookie.no', 'Từ chối'))}</button><button type="button" class="btn btn-sm b-f" data-ck="y"${K('cookie.yes')}>${T(U('cookie.yes', 'Đồng ý'))}</button></div></div>` : '';
    const analytics = () => {
      let s = '';
      /* Đồng ý cookie (Luật BVDLCN 2025: phải có đồng ý trước khi đo lường bằng cookie). Google Consent Mode: mặc định từ chối, chỉ bật khi người xem bấm Đồng ý ở thanh cookie (site.js, khóa localStorage 'itts-ck' = y/n) */
      if (gtmId() || A.ga4 || A.googleAds || A.metaPixel || A.tiktokPixel) s += `<script>window.dataLayer=window.dataLayer||[];dataLayer.push({site:'web'});function gtag(){dataLayer.push(arguments)}(function(){var c='';try{c=localStorage.getItem('itts-ck')||''}catch(e){}c=(document.cookie.match(/(?:^|; )itts-ck=([yn])/)||[])[1]||c;window.ITTS_CK=c;var g=c==='y'?'granted':'denied';gtag('consent','default',{analytics_storage:g,ad_storage:g,ad_user_data:g,ad_personalization:g,wait_for_update:500})})();</script>`;
      if (gtmId()) s += `<script>window.ITTS_GTM=1;(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId()}');</script>`;
      const gtagIds = [A.ga4, A.googleAds].filter(Boolean);
      if (gtagIds.length) s += `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(gtagIds[0])}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());${gtagIds.map((id) => `gtag('config','${esc(id)}');`).join('')}window.ITTS_ADS_LEAD=${JSON.stringify(A.googleAdsLead || '')};</script>`;
      /* Meta Pixel chỉ tải khi đã đồng ý cookie: lúc mở trang (đã đồng ý từ trước) hoặc ngay khi bấm Đồng ý (site.js gọi ITTS_FB). autoConfig tắt: không tự gửi chữ trên nút, nội dung trang.
         disablePushState: popup của web đẩy mục lịch sử, không tính là một lượt xem trang */
      if (A.metaPixel) s += `<script>window.ITTS_PX='${esc(A.metaPixel)}';window.ITTS_FB=function(){if(window.fbq)return;!function(f,b,e,v,n,t,s){n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq.disablePushState=true;fbq('set','autoConfig',false,'${esc(A.metaPixel)}');fbq('init','${esc(A.metaPixel)}');fbq('track','PageView')};if(window.ITTS_CK==='y')ITTS_FB();</script>`;
      if (A.tiktokPixel) s += `<script>if(window.ITTS_CK==='y')!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e){var n="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=n,ttq._t=ttq._t||{},ttq._t[e]=+new Date;var o=d.createElement("script");o.type="text/javascript",o.async=!0,o.src=n+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load('${esc(A.tiktokPixel)}');ttq.page()}(window,document,'ttq');</script>`;
      return env.edit ? '' : s; /* xem trước trong quản trị không gắn mã đo lường */
    };

    /* Khung chia sẻ link (Facebook, Zalo, Messenger, Google): tiêu đề, mô tả riêng cho người lướt feed (để trống thì dùng tiêu đề, mô tả SEO)
       và chữ trên ảnh chia sẻ tự dựng. OG = danh sách ảnh cần dựng, scripts/og-image.js đọc qua render(...).og rồi chụp 1200 × 630 */
    const OG = [], OG_LOOKS = ['a', 'b', 'c'];
    const ogSpec = (file, X, d) => { const g = (k) => { const v = X && X[k]; return v != null && String(v).trim() !== '' ? v : d[k]; }; const sh = (v) => String(v || '').replace(/^dien-thoai\//, '');
      return { file, look: OG_LOOKS.includes(S.ogLook) ? S.ogLook : 'b', tag: fill(g('ogTag') || ''), h: fill(g('ogH') || ''), sub: fill(g('ogSub') || ''), shot: sh(g('ogShot')), shot2: sh(g('ogShot2')), title: fill(g('shareTitle') || ''), desc: fill(g('shareDesc') || '') }; };
    function layout({ slug, title, desc, body, ld = [], navKey, ogImg = 'og-trang-chu', ogOwn = '', lean = false, exam = '', og = null }) {
      if (og && !OG.some((x) => x.file === og.file)) OG.push(og);
      const shTitle = og && og.title || title, shDesc = og && og.desc || desc, ogAlt = og && og.h ? og.h + (og.sub ? (/[.?!:]$/.test(og.h) ? ' ' : '. ') + og.sub.split(/\s*·\s*/).join(', ') : '') : title;
      /* lean = trang landing chạy quảng cáo (/landing/vN/): đầu trang chỉ logo + gọi + đăng ký (không menu, không bánh răng để người xem không đi lạc), chân trang gọn, noindex */
      const pre = PRE, url = site + slug, F = C.footer || {};
      /* Ảnh chia sẻ có số phiên bản theo nội dung: đổi ảnh thì Facebook, Zalo lấy ảnh mới thay vì ảnh cũ đã lưu */
      /* Ảnh chia sẻ tải lên ở Quản trị web (ogOwn, đã cắt 1200 × 630) thay ảnh tự tạo; tên file theo mã băm nên đổi ảnh là đổi đường dẫn */
      const OWN = String(ogOwn || '').trim(), ogType = /\.png$/i.test(OWN) ? 'image/png' : /\.webp$/i.test(OWN) ? 'image/webp' : 'image/jpeg';
      const ogUrl = OWN ? (/^https?:\/\//.test(OWN) ? esc(OWN) : site + esc(OWN.replace(/^\//, ''))) : `${site}assets/img/${ogImg}.jpg${HV['assets/img/' + ogImg + '.jpg'] ? '?v=' + HV['assets/img/' + ogImg + '.jpg'] : ''}`;
      const crumb = ld.find((x) => x['@type'] === 'BreadcrumbList');
      const pageLd = slug === '404.html' ? [] : [{ '@type': 'WebPage', '@id': url + '#page', url, name: fill(title).replace(/\*\*?|\[|\]\([^)]*\)/g, ''), description: fill(desc).replace(/\*\*?|\[|\]\([^)]*\)/g, '') /* điền {sessions}, {practice}... như thẻ meta description, không để lộ ngoặc nhọn trong dữ liệu có cấu trúc */, inLanguage: 'vi', isPartOf: { '@id': site + '#web' }, about: { '@id': site + '#org' }, primaryImageOfPage: { '@type': 'ImageObject', url: ogUrl, width: 1200, height: 630 }, ...(crumb ? { breadcrumb: crumb } : {}) }];
      const graph = { '@context': 'https://schema.org', '@graph': [orgLd, { '@type': 'WebSite', '@id': site + '#web', url: site, name: S.siteName, inLanguage: 'vi', publisher: { '@id': site + '#org' } }, ...pageLd, ...ld.filter((x) => x !== crumb)] };
      /* Thanh hai tầng (anh chọn 31/12/2026): tầng trên là các trang khóa, Học thử, Zalo; tầng dưới là các phần của trang đang xem. Trang không có các phần đó (chính sách, 404) chỉ có tầng trên, menu điện thoại ở đó giữ đủ mục */
      const coPhan = !lean && (navKey === 'home' || EXS.some((e) => e.toLowerCase() === navKey)), laPhan = (x) => x[0].startsWith('#');
      const navHtml = (loc = () => true) => NAV.filter((x) => (!x[4] || on(x[4])) && loc(x)).map(([href, label, key, ck], i, NL) => {
        const sep = !coPhan && href.startsWith('#') && !(NL[i - 1] || ['#'])[0].startsWith('#') ? `<span class="nsep" aria-hidden="true"><span${K('nav.jumpLabel')}>${T(NV.jumpLabel || '')}</span></span>` : '';
        const h = href.startsWith('#') ? (navKey === 'home' || EXS.some((e) => e.toLowerCase() === navKey) ? href : pre + href) : (pre + href || './');
        return `${sep}<a href="${h || './'}"${key === navKey ? ' aria-current="page"' : ''}${K(ck)}>${T(label)}</a>`;
      }).join('');
      /* Học thử (anh 31/12/2026): sang chế độ dùng thử của app, mở thẻ mới (hình mũi tên ra ngoài) để trang đang tư vấn còn nguyên. Địa chỉ lấy từ ô Địa chỉ app học; trang kỳ thi thêm ?ky=. Chưa ra mắt hoặc để trống chữ thì ẩn */
      const htLink = appLink('hoc-thu').split('?')[0] + (EXS.some((e) => e.toLowerCase() === navKey) ? '?ky=' + navKey : '');
      /* Cuộn xuống chỉ còn tầng dưới: logo xuống theo, đang ở trang khóa nào thì có tên khóa đó; trang chủ chỉ có logo (anh 31/12/2026). Chật thì tên khóa rút còn tên kỳ thi */
      const kNay = EXS.find((e) => e.toLowerCase() === navKey), ghimDau = `<div class="t2-d"><div class="t2-di"><a class="logo" href="${pre || './'}" aria-label="The Tutors, về trang chủ"><img src="${logoSrc(pre)}" width="320" height="164" alt="The Tutors"></a>${kNay ? `<a class="t2-k" href="${pre}${navKey}/" aria-current="page" aria-label="${P(NV[navKey] || 'Luyện thi ' + kNay)}"><span class="dai"${K('nav.' + navKey)}>${T(NV[navKey] || 'Luyện thi ' + kNay)}</span><span class="gon">${esc(kNay)}</span></a>` : ''}</div></div>`;
      const nutThu = (cls, src) => (HT ? `<a class="btn b-o hth${cls}" href="${htLink}" target="_blank" rel="noopener" data-track="app" data-m="Học thử, ${src}" aria-label="${P(HT)}, mở app ở thẻ mới"><span class="t"${K('nav.trial')}>${T(HT)}</span>${ic('ext', 15)}</a>` : '');
      const nutZalo = (cls, src) => `<a class="${nutCls(laZalo(NV.cta) ? 'b-o' : 'b-f', NV.cta)}${cls}" href="${zalo}" target="_blank" rel="noopener" data-pop${src ? ` data-src="${src}"` : ''} aria-label="${P(NV.cta)}">${nutIc(NV.cta)}<span class="t"${K('nav.cta')}>${T(NV.cta)}</span></a>`;
      /* Nhịp nền (22/12/2026): các khối .sec xen kẽ trắng (t0) và xám nhạt (t1); khối có class tone-dark (Mentor) là vùng tối duy nhất của trang, đếm lại từ đầu sau nó */
      /* Làm xong câu thử (31/12/2026): nút chính sang Tư vấn lộ trình ngay trên trang; trang không có khối đó (landing v2, v4) thì giữ nút Đăng ký mở popup */
      body = body.replace(/<!--gm-tv-->([\s\S]*?)<!--gm-dk-->([\s\S]*?)<!--gm-het-->/g, (m, tv, dk) => (body.includes('id="lap-lo-trinh"') ? tv : dk)).replace(/<!--gm-app-->([\s\S]*?)<!--gm-happ-->/g, lean ? '' : '$1'); /* landing quảng cáo: không có nút rời trang sang app */
      /* Landing: câu hỏi đáp, nút dùng chung có thể trỏ tới khối trang này không có (#lap-lo-trinh, #hoc-phi) hoặc trang kỳ thi (toeic/): đưa sang đúng trang */
      if (lean) body = body.replace(/href="(vstep|aptis|toeic)\//g, (m, e) => `href="${pre}${e}/`).replace(/href="#(lap-lo-trinh|hoc-phi|khoa-hoc|lam-thu|hoc-cung-mentor|giao-vien-1-1)"/g, (m, k) => (body.includes(`id="${k}"`) ? m : `href="${pre}${exam ? exam.toLowerCase() + '/' : ''}#${k}"`));
      let tn = 0; body = body.replace(/<section class="sec(?=[ "])([^"]*)"/g, (m, c) => (/tone-dark/.test(c) ? (tn = 0, m) : /lan-last/.test(c) ? m : `<section class="sec t${tn++ % 2}${c}"`));
      return `<!DOCTYPE html>
<html lang="vi" data-bd="${DEF}" data-bd-def="${DEF}"${S.rememberBuddy === false ? ' data-bd-nosave' : ''}>
<head>
<meta charset="utf-8">
<script>document.documentElement.className+=' js'</script>
<script src="${pre}assets/js/ngat-dong.js?v=${vq('assets/js/ngat-dong.js')}"></script>
<script src="${pre}assets/js/o-chon.js?v=${vq('assets/js/o-chon.js')}"></script>
<script>/* Cỡ hiển thị như app (admin app › Cài đặt › Cỡ hiển thị): thu cả trang bằng zoom trên màn từ 1024px, điện thoại giữ cỡ gốc. Trình duyệt đã tự thu nhỏ (outerWidth/innerWidth < 1) thì bớt phần thu của trang để cỡ thật không nhỏ hơn cài đặt; xem nguyên tắc hiển thị ở docs/10 của repo app */window.ITTS_ZOOM=function(v){var d=document.documentElement,m=window.matchMedia&&matchMedia('(min-width:1024px)');if(v!=null)window.ITTS_Z=Math.max(70,Math.min(110,+v||100));var u=(window.ITTS_Z||100)/100,o=window.outerWidth,i=window.innerWidth,r=o&&i?o/i:1,bz=r<0.97&&r>0.2?r:1,z=m&&m.matches?(u<1?Math.round(Math.min(1,u/bz)*100)/100:u):1;d.style.zoom=z===1?'':String(z);if(m&&!window.ITTS_ZL){window.ITTS_ZL=1;(m.addEventListener?m.addEventListener('change',function(){window.ITTS_ZOOM()}):m.addListener(function(){window.ITTS_ZOOM()}));var t;window.addEventListener('resize',function(){clearTimeout(t);t=setTimeout(function(){window.ITTS_ZOOM()},150)})}};window.ITTS_ZOOM(${+(D.uiZoom || 100)})</script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${P(title)}</title>
<meta name="description" content="${P(desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="${slug === '404.html' ? 'noindex' : lean || S.googleOn !== true ? 'noindex,follow' : 'index,follow,max-image-preview:large'}">
<meta name="theme-color" content="#FFFFFF">
<meta name="color-scheme" content="only light">
<meta name="darkreader-lock">
${A.googleVerify && !env.edit ? String(A.googleVerify).split(/[,\s]+(?=[^"]*(?:"[^"]*"[^"]*)*$)|\n/).map((x) => x.replace(/^.*content="([^"]+)".*$/, '$1').trim()).filter((x) => /^[\w-]{20,}$/.test(x)).map((x) => `<meta name="google-site-verification" content="${esc(x)}">\n`).join('') : ''}${A.bingVerify && !env.edit ? `<meta name="msvalidate.01" content="${esc(String(A.bingVerify).replace(/^.*content="([^"]+)".*$/, '$1').trim())}">\n` : ''}<meta property="og:type" content="website">
<meta property="og:locale" content="vi_VN">
<meta property="og:site_name" content="${esc(S.siteName)}">
<meta property="og:title" content="${P(shTitle)}">
<meta property="og:description" content="${P(shDesc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ogUrl}">
<meta property="og:image:type" content="${ogType}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${P(ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${P(shTitle)}">
<meta name="twitter:description" content="${P(shDesc)}">
<meta name="twitter:image" content="${ogUrl}">
<link rel="icon" type="${FAV_T}" href="${favSrc(pre)}">
<link rel="apple-touch-icon" href="${favSrc(pre)}">
<link rel="preload" href="${pre}assets/fonts/plus-jakarta-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${pre}assets/fonts/plus-jakarta-sans-vietnamese-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${pre}assets/css/site.css?v=${vq('assets/css/site.css')}">
<style>${themeCss}</style>
${S.rememberBuddy === false ? '' : `<script>try{var b=localStorage.getItem('itts-web-bd2');if(/^(${D.buddies.map((b) => b.id).join('|')})$/.test(b))document.documentElement.dataset.bd=b}catch(e){}</script>`}
<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>
${analytics()}
</head>
<body${EX_RE.test(navKey.toUpperCase()) || exam ? ` data-exam="${exam || navKey.toUpperCase()}"` : ''}${lean ? ` class="lan" data-landing="${esc(navKey)}"` : ''}>
${gtmBody()}<a class="skip" href="#noi-dung">Bỏ qua menu</a>
<header class="top${coPhan ? ' hai' : ''}" id="top">
  <div class="wrap">
    <a class="logo" href="${pre || './'}" aria-label="The Tutors, về trang chủ"><img src="${logoSrc(pre)}" width="320" height="164" alt="The Tutors"></a>
    ${lean ? `<a class="btn b-o lan-call" href="${zalo}" target="_blank" rel="noopener" data-track="zalo" aria-label="${zaloLabel}" title="${zaloLabel}">${ic('zalo', 18)}<span class="t">Zalo<span class="n"> ${zaloText}</span></span></a>` : `<nav class="nav" aria-label="Khóa luyện thi">${navHtml((x) => !laPhan(x))}</nav>
    <details class="mnav"><summary aria-label="Mở menu">${ic('menu', 22)}</summary><nav class="menu card" aria-label="Menu">${navHtml((x) => !coPhan || !laPhan(x))}${env.edit ? '' : `<a class="${nutCls(laZalo(NV.cta) ? 'b-o' : 'b-f', NV.cta)}" href="${zalo}" target="_blank" rel="noopener" data-pop="" data-src="menu điện thoại">${nutIc(NV.cta)}<span>${T(NV.cta)}</span></a><a class="m-app" href="tel:${hotline}" data-track="call">${ic('phone', 16)} ${telLabel}</a>${PRE_LAUNCH ? '' : `<a class="m-app" href="${appLink()}" data-track="app" rel="noopener">${UT('footer.appLink', 'Mở app học')} ${ic('ext', 14)}</a>`}`}</nav></details>`}
    ${lean ? `<a class="btn b-f cta" href="${zalo}" target="_blank" rel="noopener" data-pop="${MO ? 'mo' : ''}" aria-label="${P(NV.ctaLan || 'Đăng ký học')}"><span class="t"${K('nav.ctaLan')}>${T(NV.ctaLan || 'Đăng ký học')}</span></a>` : nutThu('', 'thanh đầu trang') + nutZalo(' cta', '')}
    ${S.adminLink !== false && !env.edit && !lean ? `<details class="nav-gear"><!-- liên kết quản trị không có href cho tới khi người đăng nhập mở; role=menuitem để công cụ kiểm SEO không tính là link hỏng --><summary aria-label="Quản trị web" title="Quản trị web">${ic('gear', 20)}</summary><div class="menu card"><a data-adm="" rel="nofollow" role="menuitem">${ic('gear', 18)}<span>Vào trang quản trị</span></a><a data-adm="?song=1&amp;page=${encodeURIComponent(/\.html$/.test(slug) ? slug : slug + 'index.html')}" rel="nofollow" role="menuitem">${ic('edit', 18)}<span>Sửa trực tiếp trên giao diện</span></a></div></details>` : ''}
  </div>${coPhan ? `
  <div class="t2"><div class="w2">${ghimDau}<nav class="nav2" aria-label="${P(NV.jumpLabel || 'Các phần trong trang')}">${navHtml(laPhan)}${HT ? `<a class="hth-m" href="${htLink}" target="_blank" rel="noopener" data-track="app" data-m="Học thử, thanh khi cuộn" aria-label="${P(HT)}, mở app ở thẻ mới">${T(HT)}${ic('ext', 15)}</a>` : ''}</nav><div class="t2-n">${nutThu('', 'thanh khi cuộn')}${nutZalo('', 'thanh khi cuộn')}</div></div></div>` : ''}
</header>
${ebStrip()}
<main id="noi-dung">
${body}
</main>
<footer class="foot${lean ? ' lan-foot' : ''}">
  <div class="wrap">
    ${lean ? `<div class="lan-fl"><img src="${logoFoot(pre)}" width="320" height="164" alt="The Tutors" class="flogo" loading="lazy"><p><a href="${zalo}" target="_blank" rel="noopener" data-track="zalo">${zaloLabel}</a> <a href="tel:${hotline}" data-track="call">${telLabel}</a> <a href="${pre}"${K('ui.toWeb')}>${T(U('ui.toWeb', 'Trang web The Tutors'))}</a> ${POLICIES().map((x) => `<a href="${pre}${x.slug}/">${T(x.name)}</a>`).join(' ')}</p></div>` : `<div class="cols">
      <div>
        <img src="${logoFoot(pre)}" width="320" height="164" alt="The Tutors" class="flogo" loading="lazy">
        <p class="muted"${K('footer.about')}>${T(F.about)}</p>
      </div>
      <div><h2${K('footer.colCourses')}>${T(U('footer.colCourses', 'Khóa học'))}</h2><ul>${EXS.map((x) => `<li><a href="${pre}${x.toLowerCase()}/">${T(NV[x.toLowerCase()] || 'Luyện thi ' + x)} ${esc(MO ? goalsOf(x).join(', ') : byExam(x).map((c) => String(c.name).replace(new RegExp('^' + x + '\\s*'), '')).join(', '))}</a></li>`).join('')}${on('hoc-phi') ? `<li><a href="${navKey === 'home' || EXS.some((e) => e.toLowerCase() === navKey) ? '' : pre}#hoc-phi">${T(NV.price)}</a></li>` : ''}${on('hoi-dap') && NV.faq ? `<li><a href="${navKey === 'home' || EXS.some((e) => e.toLowerCase() === navKey) ? '' : pre}#hoi-dap">${T(NV.faq)}</a></li>` : ''}${PRE_LAUNCH ? '' : `${HT ? `<li><a href="${htLink}" target="_blank" rel="noopener" data-track="app" data-m="Học thử">${T(HT)}</a></li>` : ''}<li><a href="${appLink()}" data-track="app" rel="noopener">${UT('footer.appLink', 'Mở app học')}</a></li>`}</ul></div>
      <div><h2${K('footer.colContact')}>${T(U('footer.colContact', 'Liên hệ'))}</h2><ul><li><a href="${zalo}" target="_blank" rel="noopener" data-track="zalo">${zaloLabel}</a></li><li><a href="tel:${hotline}" data-track="call">${telLabel}</a></li><li><a href="mailto:${esc(CT.email)}">${esc(CT.email)}</a></li><li><a href="${esc(CT.website)}" rel="noopener">${esc(String(CT.website || '').replace(/^https?:\/\//, ''))}</a></li>${fanpages().map((u) => `<li><a href="${esc(u)}" target="_blank" rel="noopener" data-track="fanpage">${esc(u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')).replace('/', '/<wbr>')}</a></li>`).join('')}${hoursLine() ? `<li class="f-gio">${esc(hoursLine())}</li>` : ''}</ul></div>
      <div class="f-cs"><h2${K('policies.nav')}>${T(U('policies.nav', 'Chính sách'))}</h2><ul>${POLICIES().map((x) => `<li><a href="${pre}${x.slug}/">${T(x.name)}</a></li>`).join('')}</ul></div>
    </div>`}
    <div class="legal">
      <p>© ${new Date().getFullYear()} ${esc(CT.company)}.${U('footer.biz', '') ? ` <span${K('footer.biz')}>${T(F.biz)}</span>` : ''}</p>
      <p${K('footer.legal')}>${T(F.legal)}</p>${hasTrack() && !env.edit ? `<p><button type="button" class="ck-open" data-ck-open${K('cookie.open')}>${T(U('cookie.open', 'Cài đặt cookie'))}</button></p>` : ''}
    </div>
  </div>
</footer>
${popBlock(exam || (EX_RE.test(navKey.toUpperCase()) ? navKey.toUpperCase() : ''))}
${lean ? lanBar(exam) : ''}${fabBlock()}
${ckBar(pre)}
${body.includes('data-planner') || MO ? `<script src="${pre}assets/js/goal-calc.js?v=${vq('assets/js/goal-calc.js')}" defer></script>\n` : ''}<script src="${pre}assets/js/site.js?v=${vq('assets/js/site.js')}" defer></script>
</body>
</html>
`;
    }

    /* Các khối giữa trang, dùng chung cho trang chủ và trang kỳ thi */
    /* Khối Video tương tác (exams.<kỳ thi>.video): cách học của kỳ thi học bằng video, hiện nay là TOEIC */
    const videoSec = (ex) => { const V = XC().video, k = `exams.${ex}.video`; if (!V || V.on === false) return '';
      return `<section class="sec" id="video-tuong-tac"><div class="wrap"><div class="sec-h rv"><div class="eyebrow"${K(k + '.eyebrow')}>${T(V.eyebrow)}</div><h2${K(k + '.h2')}>${T(V.h2)}</h2>${V.p ? `<p${K(k + '.p')}>${T(V.p)}</p>` : ''}</div><div class="feat vt-feat${phimOf(ex, ex.toLowerCase()) ? ' vt-chu' : ''}"><ol class="gd-steps">${(V.steps || []).map((x, i) => `<li class="card rv"><span class="ico ${esc(x.tone || '')}">${ic(x.icon || 'check', 22)}</span><div><h3${K(`${k}.steps.${i}.h`)}>${T(x.h)}</h3><p class="muted"${K(`${k}.steps.${i}.p`)}>${T(x.p)}</p></div></li>`).join('')}${V.btn && !PRE_LAUNCH ? `<li class="vt-act"><a class="btn b-o" href="${esc(appLink(V.hash || ''))}" data-track="app" rel="noopener">${ic('play', 18)}<span${K(k + '.btn')}>${T(V.btn)}</span></a>${V.btnNote ? `<small class="muted"${K(k + '.btnNote')}>${T(V.btnNote)}</small>` : ''}</li>` : ''}</ol>${V.img && !phimOf(ex, ex.toLowerCase()) ? `<div class="pic">${stage(device(V.img, V.alt || V.h2), '', devOf(V.img) === 'laptop' ? 'lap' : 'ph')}</div>` : ''}</div></div></section>`; };
    /* Video giới thiệu (22/12/2026): quay tự động từ app thật, máy tự quay lại khi app đổi. Kịch bản video/, máy quay scripts/video/, hướng dẫn docs/video.md.
       PHIM = src/video.json (build.js chỉ đưa vào video có đủ file). Chọn video cho từng trang: videos.cho (home, VSTEP, APTIS, TOEIC, lan-<đường dẫn>), "-" là không hiện. Không có video thì khối tự ẩn */
    const VD = C.videos || {}, PHIM = env.phim || {};
    const phimOf = (noi, def) => { const v = (VD.cho || {})[noi], F = VD.on === false || v === '-' ? null : PHIM[v && PHIM[v] ? v : def]; return F && F.ngang && F.doc && !XOFF.some((e) => (F.cau || []).join(' ').includes(e)) /* video còn nhắc kỳ thi đang ẩn thì chờ bản quay lại (video.yml) */ ? F : null; };
    const phimSec = (noi, def) => { const F = phimOf(noi, def); if (!F) return '';
      const u = (f) => `${PRE}assets/video/gt/${f}`, ph = P(U('ui.vdPlay', 'Phát video')), du = P(U('ui.vdPause', 'Dừng video'));
      return `<section class="sec" id="video"><div class="wrap"><div class="sec-h rv"><h2${K('videos.h2')}>${T(VD.h2 || F.ten)}</h2>${VD.p ? `<p${K('videos.p')}>${T(VD.p)}</p>` : ''}</div>
<div class="vd" data-vd><video muted loop playsinline preload="none" width="${F.ngang.w}" height="${F.ngang.h}" aria-label="${P(`${F.ten}. ${(F.cau || []).join(' ')}`)}" data-ngang="${u(F.ngang.tep)}" data-doc="${u(F.doc.tep)}" data-bia-ngang="${u(F.ngang.bia)}" data-bia-doc="${u(F.doc.biaNho)}"></video>
<button type="button" class="vd-b" data-vd-b aria-label="${ph}" data-play="${ph}" data-pause="${du}"><svg class="i-play" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg><svg class="i-pause" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5.5" width="4" height="13" rx="1"/><rect x="13.5" y="5.5" width="4" height="13" rx="1"/></svg></button><i class="vd-p" data-vd-p></i>
<noscript><video controls playsinline preload="none" poster="${u(F.ngang.biaNho)}" src="${u(F.ngang.tep)}"></video></noscript></div>
<div class="vd-duoi"><small class="muted" data-vd-len="${P(U('ui.vdLen', 'Video dài {giay} giây, không có tiếng'))}">${esc(U('ui.vdLen', 'Video dài {giay} giây, không có tiếng').replace('{giay}', Math.round(F.ngang.dai)))}</small></div></div></section>`; };
    const phimLd = (noi, def) => { const F = phimOf(noi, def); return F ? [{ '@context': 'https://schema.org', '@type': 'VideoObject', name: F.ten, description: (F.cau || []).join(' '), thumbnailUrl: [`${site}assets/video/gt/${F.ngang.bia}`], uploadDate: F.ngang.ngay + 'T00:00:00+07:00', duration: `PT${Math.round(F.ngang.dai)}S`, contentUrl: `${site}assets/video/gt/${F.ngang.tep}` }] : []; };
    const middle = (ex) => [
      on('van-de') ? sec('van-de', 'van-de', painBlock()) + `<a class="btn btn-sm b-o back-pill" href="#van-de" data-back-pill hidden>${ic('up', 16)}<span${K('sections.van-de.back')}>${T((SEC['van-de'] || {}).back || 'Quay lại')}</span></a>` : '',
      on('xem-app') ? sec('xem-app', 'xem-app', demoBlock(ex)) : '',
            on('tinh-nang') ? sec('tinh-nang', 'tinh-nang', stepsBlock(ex)) : '',
      on('chi-tiet') ? `<section class="sec sec-tight${mob('chi-tiet')}"><div class="wrap"><div class="feats">${FEATS(ex)}</div>${mob('chi-tiet') === ' m-swipe' ? `<div class="sw-nav"><span class="sw-dots" aria-hidden="true"></span><span class="sw-hint">${UT('ui.swipeHint', 'Vuốt ngang để xem thêm')}</span></div>` : ''}${ctaRow('chiTiet', 'Bạn thấy cách học này hợp với mình?', 'Đăng ký học', 'full', ex, 'Xem học phí')}</div></section>` : '',
    ].join('\n');
    /* Tiện ích, Bạn đồng hành đặt sau Học phí (16/12/2026): người xem tới bảng giá sớm hơn, các khối phụ đọc thêm sau khi đã biết giá */
    const extras = () => [
      on('tien-ich') ? sec('tien-ich', 'tien-ich', `<div class="grid g3 minis">${MINIS()}</div>`) : '',
      on('be-dong-hanh') ? sec('be-dong-hanh', 'be-dong-hanh', buddyBlock()) : ''
    ].join('\n');
    /* Học từng bước (app dẫn đường) + Mentor mua thêm: giá Mentor lấy từ app (admin app › Bán hàng › Bảng giá, thẻ Mentor) */
    const guideBlock = () => {
      return `<div class="guide solo"><ol class="gd-steps">${(C.guideSteps || []).map((x, i) => `<li class="card rv${x.img ? kindOf(x.img) === 'the' ? ' has-cut' : ' has-shot' : ''}" style="--d:${i * 60}ms">${kindOf(x.img || '') === 'the' ? `<div class="gd-cut" aria-hidden="true"><div class="phone"><div class="gd-scr">${img(x.img, '')}</div></div></div>` : x.img ? `<div class="gd-shot" aria-hidden="true"><div class="phone">${img(x.img, '')}</div></div>` : `<span class="ico ${esc(x.tone || '')}">${ic(x.icon || 'check', 22)}</span>`}<div><span class="gd-n">Bước ${i + 1}</span><h3${K(`guideSteps.${i}.h`)}>${T(x.h)}</h3><p class="muted"${K(`guideSteps.${i}.p`)}>${T(x.p)}</p></div></li>`).join('')}</ol></div>`; };
    const guideSec = () => on('dan-buoc') ? sec('dan-buoc', 'dan-buoc', guideBlock()) : '';
    /* Mentor là gói thêm, không bắt buộc: đặt sau Học phí để người xem biết giá app trước (theo audit 15/12) */
    /* Khối Mentor (sau Học phí): giới thiệu theo style các khối tính năng của web (chữ + hình bé), điểm nhấn là gói Trọn bộ + Mentor.
       Bảng giá Mentor lẻ, chấm Mock chỉ bán trong app. Chữ sửa ở Quản trị web › Khối giới thiệu app › Học từng bước, Mentor. */
    const mentorSec = () => { const M = C.mentorCard || {}, bm = BM(), s = SEC['mentor-them'] || {};
      const mm = MO ? moMentor() : null; if (M.on === false || !on('mentor-them') || (MO ? !mm : !bm)) return '';
      const ex = VARS.ex || '', pts = (M.points || []);
      /* Minh họa: ảnh chụp thật trang Hỏi Mentor của app (scripts/sync-from-app.js chụp lại mỗi khi app đổi; đổi ảnh ở Quản trị web › Khối giới thiệu app › Học từng bước, Mentor › Ảnh minh họa) */
      const ref = M.img || 'dien-thoai/hoi-mentor';
      const pic = `<div class="pic">${stage(device(ref, M.alt || 'Trang Hỏi Mentor trong app: phòng Mentor đang mở, thời gian chờ để gọi video'), callout('tl', `<span class="ico b">${ic('chat', 18)}</span><span${K('mentorCard.chip1')}>${T(M.chip1 || 'Hỏi bài')}</span>`) + callout('br', `<span class="ico g">${ic('pen', 18)}</span><span${K('mentorCard.chip2')}>${T(M.chip2 || 'Chữa bài ngắn')}</span>`), devOf(ref) === 'laptop' ? 'lap' : 'ph')}</div>`;
      const txt = `<div class="txt rv"><span class="cb-badge"${K('mentorCard.tag')}>${ic('mentor', 14)}${T(M.tag)}</span>${M.h ? `<h3${K('mentorCard.h')}>${T(M.h)}</h3>` : ''}<p${K('mentorCard.p')}>${T(M.p)}</p>
  ${pts.length ? `<ul>${pts.map((t, i) => `<li>${ic('check')}<span${K('mentorCard.points.' + i)}>${T(t)}</span></li>`).join('')}</ul>` : ''}
  ${MO ? `<div class="mt-offer mt-rows">${D.mentor.rows.map((m) => `<div><b>${esc(m.name)}${TAM(m)}</b><b class="mt-price">${vnd(m.price)}</b></div>`).join('')}<small${K('mentorCard.offerSub')}>${T(U('mentorCard.offerSub', 'Trong thời gian đã mua, bạn gọi hỏi bài, chữa bài ngắn mấy lượt cũng được.'))}</small></div>` : `<div class="mt-offer"><span><b>${esc(planTx(bm.name, ex))}</b><small${K('mentorCard.offerSub')}>${T(M.offerSub || 'Mentor chỉ bắt đầu tính khi bạn bấm Bắt đầu Mentor')}</small></span><b class="mt-price" data-eb-price="${bm.price}" data-eb-kind="fullm">${vnd(bm.price)}</b></div>`}
  <div class="acts"><a class="btn b-f" href="${zalo}" target="_blank" rel="noopener" data-pop="fullm"${ex ? ` data-exam="${ex}"` : ''}>${ic('reg', 18)}<span${K('mentorCard.btn')}>${T(M.btn)}</span></a></div></div>`;
      return sec('mentor-them', 'mentor-them', `<div class="feat rev mt-feat">${txt}${pic}</div>`, { cls: 'tone-dark' }); };
    /* Nút màn đầu: có form Chọn lộ trình thì đó là nút chính (khách biết ngay cần mấy tháng, bao nhiêu tiền), Zalo là nút phụ */
    const heroActs = () => { const hz = (C.home || {}).btnZalo, z = (c) => `<a class="${nutCls(c, hz)}" href="${zalo}" target="_blank" rel="noopener" data-pop>${nutIc(hz)}<span${K('home.btnZalo')}>${T((C.home || {}).btnZalo)}</span></a>`;
      return on('lap-lo-trinh') && GO ? `<a class="btn b-f" href="#lap-lo-trinh">${ic('calendar', 18)}<span${K('home.btnPlan')}>${T(U('home.btnPlan', 'Tư vấn lộ trình'))}</span></a>${z('b-o')}` : z('b-f'); };
    /* Màn đầu có câu hỏi làm được ngay (22/12/2026): khách trả lời câu đầu tiên ngay cạnh tiêu đề, không phải cuộn xuống. Dùng chung khối Học thử (id lam-thu, bật tắt ở mục Học thử).
       Tắt Học thử thì trả về ảnh điện thoại như cũ. */
    const heroThu = (anh) => { const html = on('lam-thu') ? gameBlock(true) : ''; if (!html) return anh; HASTRY = true;
      return `<div class="hq" id="lam-thu"><h2 class="vh"${K('sections.lam-thu.h2')}>${T((SEC['lam-thu'] || {}).h2)}</h2>${html}</div>`; };
    const gameSec = (h2) => { if (!on('lam-thu')) return ''; const X = VARS.ex ? ((C.exams || {})[VARS.ex] || {}) : {}, html = gameBlock(); if (!html) return ''; HASTRY = true;
      return sec('lam-thu', 'lam-thu', html, Object.assign({}, X.gameH2 ? { h2: X.gameH2, hkey: `exams.${VARS.ex}.gameH2` } : {}, X.gameP ? { p: X.gameP, pkey: `exams.${VARS.ex}.gameP` } : {}, h2 ? { h2 } : {})); };
    /* Cảm nhận học viên: nguyên văn từ học viên thật (sửa trong quản trị › Cảm nhận học viên). Không có ảnh thì hiện chữ cái đầu tên. */
    const initials = (n) => String(n || '').trim().split(/\s+/).slice(-2).map((w) => w[0]).join('').toUpperCase();
    const revSec = () => {
      const L = (C.reviews || []).map((r, i) => [r, i]).filter(([r]) => r.on !== false && r.quote && (PG === 'home' || !r.exam || r.exam === VARS.ex));
      if (!on('hoc-vien') || !L.length) return '';
      const s = SEC['hoc-vien'] || {};
      return sec('hoc-vien', 'hoc-vien', `<div class="grid g3 revs">${L.map(([r, i], k) => `<figure class="rev card rv${r.photo ? ' has-ph' : ''}" style="--d:${(k % 3) * 60}ms">${r.photo ? `<div class="rev-ph"><img src="${esc(r.photo.startsWith('http') ? r.photo : PRE + r.photo)}" alt="${P(r.name)}" width="800" height="500" loading="lazy"${K(`reviews.${i}.photo`)}>${r.score ? `<span class="rev-sc"${K(`reviews.${i}.score`)}>${T(r.score)}</span>` : ''}</div>` : ''}<span class="rev-q" aria-hidden="true">${ic('quote', 22)}</span><blockquote${K(`reviews.${i}.quote`)}>${T(r.quote)}</blockquote><figcaption>${r.photo ? '' : `<span class="rev-av" aria-hidden="true">${esc(initials(r.name))}</span>`}<span><b${K(`reviews.${i}.name`)}>${T(r.name)}</b><small${K(`reviews.${i}.info`)}>${T(r.info)}</small></span>${r.score && !r.photo ? `<span class="tag ac"${K(`reviews.${i}.score`)}>${T(r.score)}</span>` : ''}</figcaption>${r.link ? `<a class="rev-src" href="${esc(r.link)}" target="_blank" rel="noopener nofollow">Xem bài gốc ${ic('ext', 13)}</a>` : ''}</figure>`).join('')}</div>${s.note ? `<p class="muted rev-note"${K('sections.hoc-vien.note')}>${T(s.note)}${C.reviewsSource ? ` <a href="${esc(C.reviewsSource)}" target="_blank" rel="noopener">Xem bảng vàng</a>` : ''}</p>` : ''}`);
    };
    /* Giáo viên và cơ sở (22/12/2026): ảnh thật của trung tâm (team.teachers, team.places). Giáo viên trong khối dạy IELTS tại trung tâm:
       lời dẫn và dòng phụ phải nói rõ, không để hiểu nhầm là họ trực tiếp dạy khóa trên app. Chưa có ảnh nào thì khối tự ẩn.
       Sửa ở Quản trị web › Khối uy tín & hỏi đáp › Giáo viên và cơ sở */
    const teamSec = (gon) => { /* gon = trang kỳ thi: chỉ ảnh, tên, điểm; đầy đủ và các cơ sở ở trang chủ */
      const M = C.team || {}, s = SEC['doi-ngu'] || {}, src = (u) => esc(/^https?:/.test(u) ? u : PRE + u);
      const pick = (L) => (L || []).map((x, i) => [x, i]).filter(([x]) => x && x.on !== false && x.photo);
      const GV = pick(M.teachers), CS = pick(M.places);
      if (!on('doi-ngu') || !(GV.length + CS.length)) return '';
      /* Dòng đầu dạng "8.0 IELTS Overall": số điểm hiện to */
      const fact = (t, key, n) => { const m = !n && /^(\d+(?:[.,]\d+)?)\s+(.+)$/.exec(String(t)); return m ? `<p class="tm-sc"${K(key)}><b>${esc(m[1])}</b> <span>${T(m[2])}</span></p>` : `<p class="tm-f"${K(key)}>${T(t)}</p>`; };
      const gv = GV.length ? `<ul class="tm-l rv${gon ? ' tm-gon' : ''}">${GV.map(([x, i]) => `<li class="tm"><div class="tm-ph"><img src="${src(x.photo)}" alt="${P(x.name)}" width="560" height="432" loading="lazy"${K(`team.teachers.${i}.photo`)}></div><div class="tm-t"><h3${K(`team.teachers.${i}.name`)}>${T(x.name)}</h3>${x.info ? `<p class="tm-r"${K(`team.teachers.${i}.info`)}>${T(x.info)}</p>` : ''}<div class="tm-b">${(gon ? (x.facts || []).slice(0, 1) : x.facts || []).map((t, n) => fact(t, `team.teachers.${i}.facts.${n}`, n)).join('')}</div></div></li>`).join('')}</ul>` : '';
      const more = U('sections.doi-ngu.moreEx', 'Xem đội ngũ và {n} cơ sở'), cs = gon ? (more ? `<p class="tm-more"><a href="${PRE}#doi-ngu"${K('sections.doi-ngu.moreEx')}>${T(String(more).replace('{n}', CS.length))}</a></p>` : '') : CS.length ? `<div class="tm-cs">${s.placesH ? `<h3${K('sections.doi-ngu.placesH')}>${T(s.placesH)}</h3>` : ''}<ul class="tm-p rv">${CS.map(([x, i]) => `<li><img src="${src(x.photo)}" alt="${P(x.name || s.placesH)}" width="660" height="426" loading="lazy"${K(`team.places.${i}.photo`)}>${x.name ? `<div><b${K(`team.places.${i}.name`)}>${T(x.name)}</b>${x.sub ? `<span${K(`team.places.${i}.sub`)}>${T(String(x.sub).replace(/\([^()]*\)/g, (m) => m.replace(/ /g, '\u00a0')))}</span>` : ''}</div>` : ''}</li>`).join('')}</ul></div>` : '';
      return sec('doi-ngu', 'doi-ngu', gv + cs);
    };
    const modSec = () => on('module') && (D.modules || []).length ? sec('module', 'module', modBlock()) : '';
    const faqFor = (ex) => {
      const own = ex ? (((C.exams || {})[ex] || {}).faq || []).map((f, i) => [f, i, `exams.${ex}.faq`]) : [];
      const all = (C.faq || []).map((f, i) => [f, i, 'faq']).filter(([f]) => !XOFF.includes(f.only) && !(ex && (f.homeOnly || String(f.skip || '').includes(ex))));
      return own.concat(all).map(([f, i, b]) => [noTry(f), i, b]);
    };
    /* Nút đăng ký giữa trang: đặt ở chỗ người đọc vừa có lý do muốn mua (cùng kiểu dòng Chưa chắc ở Học phí). Sửa ở Quản trị web › Khối giá & đăng ký › Nút đăng ký giữa trang */
    const ctaRow = (id, ask, btn, pop = '', ex = '', price = '') => { const X = (C.ctas || {})[id] || {}; if (X.on === false) return ''; return `<div class="plan-tv cta-mid rv"><span${K('ctas.' + id + '.ask')}>${T(X.ask || ask)}</span><a class="${nutCls('b-f', X.btn || btn)}" href="${zalo}" target="_blank" rel="noopener" data-pop="${X.pop != null ? (X.pop === 'tv' ? '' : esc(X.pop)) : pop}" data-src="giữa trang"${ex ? ` data-exam="${ex}"` : ''}>${!laZalo(X.btn || btn) && (X.pop != null ? X.pop !== 'tv' && X.pop : pop) ? ic('reg', 18) : nutIc(X.btn || btn)}<span${K('ctas.' + id + '.btn')}>${T(X.btn || btn)}</span></a>${price && on('hoc-phi') && X.price !== '' ? `<a class="btn b-o" href="#hoc-phi" data-src="giữa trang"><span${K('ctas.' + id + '.price')}>${T(X.price || price)}</span></a>` : ''}</div>`; };
    /* Hỏi đáp chia theo chủ đề (thanh .sh-seg như phần chọn bộ câu của Học thử): mỗi lúc chỉ hiện một chủ đề, các chủ đề xếp chồng trong cùng một ô nên bố cục không nhảy khi đổi.
       Tên chủ đề: sections.hoi-dap.groupNames (dòng 1 = chủ đề 1…); mỗi câu chọn chủ đề ở ô g. Chỉ có 1 chủ đề có câu thì hiện danh sách thường. Sửa ở Quản trị web › Khối uy tín & hỏi đáp › Hỏi đáp */
    const faqSec = (ex) => {
      if (!on('hoi-dap')) return ['', []];
      const L = faqFor(ex), item = ([f, i, b]) => `<details class="card rv"><summary><span${K(`${b}.${i}.q`)}>${T(f.q)}</span>${ic('next')}</summary><p${K(`${b}.${i}.a`)}>${T(f.a)}</p></details>`;
      /* Số chủ đề theo đúng dòng trong Tên các chủ đề (dòng trống vẫn giữ số); câu chưa gán hoặc gán chủ đề đã xóa thì vào chủ đề 1 */
      const names = ((SEC['hoi-dap'] || {}).groupNames || []).map((x) => String(x || '').trim());
      const gOf = ([f]) => { const g = +f.g || 1; return g >= 1 && g <= names.length && names[g - 1] ? g : (names.findIndex(Boolean) + 1 || 1); };
      const G = names.map((n, k) => [n, L.filter((x) => gOf(x) === k + 1)]).filter(([n, l]) => n && l.length);
      const sid = 'faq' + (ex ? '-' + ex.toLowerCase() : '');
      const body = G.length < 2 ? `<div class="faq">${L.map(item).join('')}</div>`
        : `<div class="faq-box" data-faq><div class="sh-seg faq-tabs" role="tablist" aria-label="Chủ đề câu hỏi">${G.map(([n, l], k) => `<button type="button" role="tab" id="${sid}-t${k}" aria-controls="${sid}-p${k}" aria-selected="${!k}"${k ? ' tabindex="-1"' : ''}><span>${esc(n)} <small>${l.length} câu</small></span></button>`).join('')}</div><div class="faq-panes">${G.map(([n, l], k) => `<div class="faq${k ? ' off' : ''}" role="tabpanel" id="${sid}-p${k}" aria-labelledby="${sid}-t${k}"><h3 class="faq-h">${esc(n)}</h3>${l.map(item).join('')}</div>`).join('')}</div></div>`;
      return [sec('hoi-dap', 'hoi-dap', body, { center: true }), L];
    };

    /* ---------- Trang chủ ---------- */
    function home() {
      PRE = ''; PG = 'home'; setVars('');
      const H = C.home || {};
      const exCard = (e) => { const L = byExam(e), X = (C.exams || {})[e] || {}; return `<a class="exam card rv" href="${e.toLowerCase()}/${on('khoa-hoc') ? '#khoa-hoc' : ''}">
    <div class="exam-top"><span class="ico ${{ APTIS: 'b', TOEIC: 'p' }[e] || ''}">${ic(EX_ICON[e] || 'cap', 22)}</span><span class="tag">${openSes([e]) < ST[e].sessions ? `${openSes([e])} bài đã mở` : `${ST[e].sessions} bài`}${ST[e].practice ? ` · ${ST[e].practice} bài luyện` : ''}</span></div>
    <h3${K(`exams.${e}.name`)}>${T(X.name)}</h3>
    <p class="muted"${K(`exams.${e}.card`)}>${T(X.card)}</p>
    <div class="chain">${(MO ? [((sellOf(e)[0] || {}).info || {}).from].filter(Boolean).concat(sellOf(e).map((c) => c.target)) : L.map((c) => c.name.replace(e + ' ', ''))).map((t, i) => `<span class="ch-i">${i ? ic('next') : ''}<span class="tag${(MO ? String(t) === goalsOf(e)[0] : i === 1) ? ' ac' : ''}">${esc(t)}</span></span>`).join('')}</div>
    <span class="go"><span${K('sections.chon-ky-thi.go')}>${T(String((SEC['chon-ky-thi'] || {}).go || '').replace('{ex}', e))}</span> ${ic('arrow', 18)}</span>
  </a>`; };
      HASTRY = on('lam-thu') && !!gameBlock(); // trang chủ, trang kỳ thi dựng Hỏi đáp trước khối Học thử
      const [faqHtml, faqList] = faqSec('');
      const body = `<div class="hero-band"><div class="wrap"><section class="hero">
  <div class="hero-txt">
    ${H.eyebrow ? `<div class="eyebrow"${K('home.eyebrow')}>${T(H.eyebrow)}</div>` : ''}
    <h1${K('home.h1')}>${T(H.h1)}</h1>
    <p class="lead"${K('home.lead')}>${T(H.lead)}</p>
    <div class="acts">${heroActs()}</div>
    ${H.by ? `<p class="by"${K('home.by')}>${ic('award', 18)}<span>${T(H.by)}</span></p>` : ''}
    ${(H.checks || []).length ? `<ul class="chk">${H.checks.map((t, i) => `<li>${ic('check')}<span${K('home.checks.' + i)}>${T(t)}</span></li>`).join('')}</ul>` : ''}
  </div>
  ${heroThu(heroPic(H.imgPhone || 'dien-thoai/buoi-hoc', 'Học một bài trên điện thoại', cutOf(H.imgCut, '')))}
</section></div></div>
${on('chon-ky-thi') ? sec('chon-ky-thi', 'chon-ky-thi', `<div class="grid g${EXS.length > 2 ? 3 : 2} exams">${EXS.map(exCard).join('')}</div>${(SEC['chon-ky-thi'] || {}).help ? `<p class="ex-help rv"><span${K('sections.chon-ky-thi.help')}>${T(SEC['chon-ky-thi'].help)}</span> <a href="${zalo}" target="_blank" rel="noopener" data-pop><span${K('sections.chon-ky-thi.helpBtn')}>${T(SEC['chon-ky-thi'].helpBtn)}</span></a>.</p>` : ''}`) : ''}
${phimSec('home', 'trang-chu')}
${on('lap-lo-trinh') ? sec('lap-lo-trinh', 'lap-lo-trinh', plannerBlock()) : ''}
${guideSec()}
${middle('')}
${revSec()}
${teamSec()}
${on('hoc-phi') ? sec('hoc-phi', 'hoc-phi', plansBlock(), { center: true }) : ''}
${mentorSec()}
${modSec()}
${extras()}
${faqHtml}
${on('dang-ky') ? endBlock('') : ''}`;
      return layout({ slug: '', navKey: 'home', ogOwn: H.ogImage, og: ogSpec('og-trang-chu', H, { ogH: H.h1, ogShot: 'trang-chu', ogShot2: 'buoi-hoc' }), title: H.seoTitle, desc: H.seoDesc, body, ld: (faqList.length ? [faqLd(faqList)] : []).concat(phimLd('home', 'trang-chu')) });
    }

    /* ---------- Trang kỳ thi ---------- */
    /* Chữ dùng chung nhưng trang kỳ thi này cần câu khác (vd TOEIC không có Viết, Nói): exams.<kỳ thi>.over = [{ k: đường dẫn chữ chung, v: câu riêng }].
       Thay tạm trong C lúc dựng trang đó rồi trả lại */
    function examPage(ex) {
      const undo = []; OV = {};
      (((C.exams || {})[ex] || {}).over || []).forEach((x, i) => { if (!x || !x.k || !String(x.v || '').trim()) return; const ks = String(x.k).split('.'), last = ks.pop(), o = ks.reduce((a, k) => (a == null ? undefined : a[k]), C); if (!o || typeof o !== 'object') return; undo.push([o, last, o[last]]); o[last] = x.v; OV[x.k] = `exams.${ex}.over.${i}.v`; });
      try { return examBody(ex); } finally { undo.reverse().forEach(([o, k, v]) => { if (v === undefined) delete o[k]; else o[k] = v; }); OV = {}; }
    }
    function examBody(ex) {
      PRE = '../'; PG = 'exam'; setVars(ex);
      const X = (C.exams || {})[ex] || {}, slug = ex.toLowerCase() + '/', k = `exams.${ex}`;
      HASTRY = on('lam-thu') && !!gameBlock(); // trang chủ, trang kỳ thi dựng Hỏi đáp trước khối Học thử
      const [faqHtml, faqList] = faqSec(ex);
      const body = `<div class="hero-band"><div class="wrap">
<nav class="crumb" aria-label="Đường dẫn"><a href="../">Trang chủ</a><span aria-hidden="true">›</span><span aria-current="page">${T(X.name)}</span></nav>
<section class="hero">
  <div class="hero-txt">
    ${X.eyebrow ? `<div class="eyebrow"${K(k + '.eyebrow')}>${T(X.eyebrow)}</div>` : ''}
    <h1${K(k + '.h1')}>${T(X.h1)}</h1>
    <p class="lead"${K(k + '.lead')}>${T(X.lead)}</p>
    <div class="acts">${heroActs()}</div>
    ${(X.checks || []).length ? `<ul class="chk">${X.checks.map((t, i) => `<li>${ic('check')}<span${K(k + '.checks.' + i)}>${T(t)}</span></li>`).join('')}</ul>` : ''}
  </div>
  ${heroThu(heroPic(X.imgPhone || 'dien-thoai/buoi-hoc', ex + ' trên điện thoại', cutOf(X.imgCut, '')))}
</section></div></div>
<div class="wrap">${statsBar(ST[ex], ex)}</div>
${phimSec(ex, ex.toLowerCase())}
${videoSec(ex)}
${on('khoa-hoc') ? sec('khoa-hoc', 'khoa-hoc', courseCards(ex) + priceStrip() + exAlt(ex), { h2: X.coursesH2, p: X.coursesP, hkey: k + '.coursesH2', pkey: k + '.coursesP' }) : ''}
${middle(ex)}
${on('lap-lo-trinh') ? sec('lap-lo-trinh', 'lap-lo-trinh', plannerBlock(ex)) : ''}
${revSec()}
${teamSec(true)}
${on('hoc-phi') ? sec('hoc-phi', 'hoc-phi', plansBlock(), Object.assign({ center: true, h2: X.priceH2, hkey: k + '.priceH2' }, X.priceP ? { p: X.priceP, pkey: k + '.priceP' } : {})) : ''}
${mentorSec()}
${modSec()}
${extras()}
${on('cau-truc-de') ? sec('cau-truc-de', 'cau-truc-de', fmtTable(ex), Object.assign({ h2: X.formatH2, hkey: k + '.formatH2' }, X.formatP ? { p: X.formatP, pkey: k + '.formatP' } : {})) : ''}
${ex === 'VSTEP' && on('quy-doi') ? sec('quy-doi', 'quy-doi', scoreBlock() + ctaRow('quyDoi', 'Bạn biết bậc mình cần rồi?', 'Chọn mục tiêu của bạn', 'le', ex)) : ''}
${faqHtml}
${on('dang-ky') ? endBlock(ex) : ''}`;
      return layout({ slug, navKey: ex.toLowerCase(), ogImg: 'og-' + ex.toLowerCase(), ogOwn: X.ogImage, og: ogSpec('og-' + ex.toLowerCase(), X, { ogH: X.h1, ogShot: 'luyen-tap-' + ex.toLowerCase(), ogShot2: 'thi-thu-' + ex.toLowerCase() }), title: X.seoTitle, desc: X.seoDesc,
        body, ld: [courseLd(ex)].concat(phimLd(ex, ex.toLowerCase()), faqList.length ? [faqLd(faqList)] : [], [crumbLd([['Trang chủ', site], [fill(X.name), site + slug]])]) });
    }

    /* ---------- Các trang chính sách (28/12/2026): chữ ở policies.list, sửa ở Quản trị web › Trang › Chính sách. Đối chiếu từng ý với app, web: docs/chinh-sach.md ----------
       body là chữ thường: "## " tiêu đề, "### " tiêu đề nhỏ, "- " gạch đầu dòng, "1. " đánh số, "| a | b |" bảng (dòng "|---|" sau dòng đầu = hàng tên cột, " // " = xuống dòng trong ô) */
    const POLICIES = () => (U('policies.list', []) || []).map((x, i) => Object.assign({ i }, x)).filter((x) => /^[a-z0-9-]+$/.test(x.slug || ''));
    const iso = (x) => String(x || '').trim().split('/').reverse().map((v) => v.padStart(2, '0')).join('-'), NGAY = () => { const d = String(U('policies.date', '')).trim(); return iso(D.ngayCS) > iso(d) ? D.ngayCS : d; }; /* D.ngayCS: ngày giá, thời hạn trong chính sách đổi theo app (build.js) */
    function policyVars() {
      const g = (n) => ((D.ban && D.ban.tutor && D.ban.tutor.gia) || []).find((r) => +r.buoi === n) || {}, pay = D.pay || {}, p1 = +g(1).gv || 0, p15 = +g(15).gv || 0;
      const MR = D.mentorRoom || {}; Object.assign(VARS, { gioMentor: K1.k1Gio(MR), phutLuot: MR.turnMins || '', soLanGoi: MR.maxCalls || '', giayGoi: MR.callSecs || '', company: CT.company || '', email: CT.email || '', hotline: CT.hotline || '', hotlineSo: hotline, zalo: CT.zalo || '', ngay: NGAY(), nganHang: pay.bankName || '', soTaiKhoan: pay.accountNo || '', gia1: vnd(p1), gia1M: vnd(+g(1).mentor || 0), gia15: vnd(p15), giaDaHoc5: vnd(p1 * 5), giaHoan15: vnd(Math.max(0, p15 - p1 * 5)), giaBuoi15: vnd(p15 / 15), giaBuoi15M: vnd((+g(15).mentor || 0) / 15), giaDoi: vnd((p15 - (+g(15).mentor || 0)) / 15 * 10) }, D.bienGiu || {}); /* bienGiu: ô admin app đang trống thì chính sách giữ số cũ (noi-gia.js) */
    }
    const policyBody = (t) => {
      const out = [], L = String(t || '').split('\n').map((x) => x.trim()), cell = (x) => x.split(' // ').map(T).join('<br>');
      for (let i = 0; i < L.length; i++) {
        const l = L[i], gom = (re) => { const r = []; while (i < L.length && re.test(L[i])) r.push(L[i++]); i--; return r; };
        if (!l) continue;
        if (l.startsWith('### ')) out.push(`<h3>${T(l.slice(4))}</h3>`);
        else if (l.startsWith('## ')) out.push(`<h2>${T(l.slice(3))}</h2>`);
        else if (l.startsWith('- ')) out.push(`<ul>${gom(/^- /).map((x) => `<li>${T(x.slice(2))}</li>`).join('')}</ul>`);
        else if (/^\d+\. /.test(l)) out.push(`<ol>${gom(/^\d+\. /).map((x) => `<li>${T(x.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`);
        else if (l[0] === '|') {
          const r = gom(/^\|/), h = /^\|\s*-{3}/.test(r[1] || ''), o = (x) => x.replace(/^\||\|$/g, '').split(' | ').map((y) => y.trim());
          out.push(`<table class="pol-tb">${h ? `<thead><tr>${o(r[0]).map((x) => `<th scope="col">${T(x)}</th>`).join('')}</tr></thead>` : ''}<tbody>${r.slice(h ? 2 : 0).map((x) => { const c = o(x); return `<tr><th scope="row">${cell(c[0])}</th>${c.slice(1).map((y) => `<td>${cell(y)}</td>`).join('')}</tr>`; }).join('')}</tbody></table>`);
        } else out.push(`<p>${T(l)}</p>`);
      }
      return out.join('\n');
    };
    function policyPage(X) {
      PRE = '../'; PG = 'home'; setVars(''); policyVars();
      const k = 'policies.list.' + X.i;
      const body = `<div class="wrap"><nav class="crumb" aria-label="Đường dẫn"><a href="../">Trang chủ</a><span aria-hidden="true">›</span><span aria-current="page">${P(X.name)}</span></nav>
<div class="pol">
<nav class="pol-nav" aria-label="${P(U('policies.nav', 'Chính sách'))}">${POLICIES().map((y) => `<a href="../${y.slug}/"${y.slug === X.slug ? ' aria-current="page"' : ''}>${T(y.name)}</a>`).join('')}</nav>
<article class="doc card">
<div class="eyebrow"${K('policies.updated')}>${T(U('policies.updated', 'Có hiệu lực từ {ngay}'))}</div>
<h1${K(k + '.h1')}>${T(X.h1 || X.name)}</h1>
<div${K(k + '.body')}>${policyBody(X.body)}</div>
</article></div></div>`;
      return layout({ slug: X.slug + '/', navKey: 'policy', title: P(X.seoTitle || X.name), desc: P(X.seoDesc || ''), body, ld: [crumbLd([['Trang chủ', site], [fill(X.name), site + X.slug + '/']])] });
    }

    function notFound() {
      PRE = env.edit ? '../' : site; PG = 'home'; setVars(''); /* xem trước trong Quản trị web: đường dẫn tương đối để có CSS */
      const body = `<div class="hero-band"><div class="wrap"><section class="hero" style="grid-template-columns:auto 1fr"><div style="width:140px">${art(DEF, 'think')}</div><div><div class="eyebrow"${K('notFound.eyebrow')}>${T(U('notFound.eyebrow', 'Lỗi 404'))}</div><h1${K('notFound.h1')}>${T(U('notFound.h1', 'Trang này không có'))}</h1><p class="lead"${K('notFound.p')}>${T(U('notFound.p', 'Bạn về trang chủ hoặc chọn kỳ thi đang luyện nhé.'))}</p><div class="acts"><a class="btn b-f" href="${site}">${UT('notFound.btn', 'Về trang chủ')}</a>${EXS.map((e) => `<a class="btn b-o" href="${site}${e.toLowerCase()}/">${T(NV[e.toLowerCase()] || 'Luyện thi ' + e)}</a>`).join('')}</div></div></section></div></div>`;
      /* 404 có thể hiện ở bất kỳ đường dẫn nào nên dùng đường dẫn tuyệt đối */
      return layout({ slug: '404.html', navKey: '', title: U('notFound.title', 'Không tìm thấy trang | The Tutors'), desc: U('notFound.desc', 'Trang bạn tìm không có.'), body }).replace(/<link rel="canonical"[^>]*>\n/, ''); /* trang lỗi không đặt canonical */
    }

    /* ---------- Landing chạy quảng cáo: /landing/<đường dẫn>/ (16/12/2026, nối Quản trị web 17/12/2026) ----------
       Danh sách landing nằm ở C.landings (Quản trị web › Landing quảng cáo): mỗi landing chọn 1 trong 5 mẫu bố cục (LAN_STYLE),
       kỳ thi, bật/tắt, đường dẫn, mọi chữ. Ô để trống thì dùng chữ mặc định của mẫu (LAN_DEF), nên landing mới tạo vẫn đầy đủ.
       Số liệu, giá, khóa, ảnh, Early bird, popup, form lấy từ chỗ chung như trang chính. Form gửi /api/leads: cột Trang = /landing/<đường dẫn>/.
       noindex, không vào sitemap. Xem docs/landing-quang-cao.md. */
    const LANS = () => { const seen = {}; return (Array.isArray(C.landings) ? C.landings : []).map((X, i) => [X || {}, i]).map(([X, i]) => [X, i, String(X.id || '').toLowerCase().replace(/[^a-z0-9-]/g, '')]).filter(([X, i, slug]) => /[a-z0-9]/.test(slug) && LAN_STYLE[X.style] && !seen[slug] && (seen[slug] = 1)); };
    let LX = {}, LI = 0, LS = 'nhanh';
    const lv = (k) => { const v = LX[k]; return v != null && v !== '' && !(Array.isArray(v) && !v.length) ? v : (LAN_DEF[LS] || {})[k] != null ? LAN_DEF[LS][k] : LAN_DEF._[k]; };
    const LK = (k) => K(`landings.${LI}.${k}`);
    const lt = (k) => `<span${LK(k)}>${T(lv(k))}</span>`;
    const lanHero = (cls, txt, side) => `<div class="hero-band lan-hero ${cls}"><div class="wrap"><section class="hero">${txt}${side}</section></div></div>`;
    const lanTxt = (acts, extra = '') => { const chk = (lv('checks') || []).map((t, i) => [t, i]).filter(([t]) => fill(t).trim()); return `<div class="hero-txt">${lv('eyebrow') ? `<div class="eyebrow"${LK('eyebrow')}>${T(lv('eyebrow'))}</div>` : ''}<h1${LK('h1')}>${T(lv('h1'))}</h1><p class="lead"${LK('lead')}>${T(lv('lead'))}</p>${acts ? `<div class="acts">${acts}</div>` : ''}${chk.length ? `<ul class="chk">${chk.map(([t, i]) => `<li>${ic('check')}<span${LK('checks.' + i)}>${T(t)}</span></li>`).join('')}</ul>` : ''}${extra}</div>`; };
    const lanBtn = (k, pop = '', ex = '', src = 'đầu trang', cls = 'b-f') => `<a class="${nutCls(cls, lv(k))}" href="${zalo}" target="_blank" rel="noopener" data-pop="${pop}"${ex ? ` data-exam="${ex}"` : ''} data-src="${src}">${nutIc(lv(k))}${lt(k)}</a>`;
    const lanJump = (href, k, icon = 'down', cls = 'b-o') => `<a class="btn ${cls}" href="${href}">${ic(icon, 18)}${lt(k)}</a>`;
    const lsec = (id, pre, inner, o = {}) => { const eb = lv(pre + 'Eyebrow'), p = lv(pre + 'P'); return `<section class="sec${o.cls ? ' ' + o.cls : ''}${o.fold ? ' m-fold' : ''}"${id ? ` id="${id}"` : ''}><div class="wrap"><div class="sec-h${o.center ? ' c' : ''} rv">${eb ? `<div class="eyebrow"${LK(pre + 'Eyebrow')}>${T(eb)}</div>` : ''}<h2${LK(pre + 'H2')}>${T(lv(pre + 'H2'))}</h2>${p ? `<p${LK(pre + 'P')}>${T(p)}</p>` : ''}${o.fold ? foldBtn() : ''}</div>${inner}</div></section>`; };
    const lanFaqSec = (ex) => { const own = Array.isArray(LX.faq) && LX.faq.some((f) => f && f.q); const L = own ? LX.faq.map((f, i) => [f, `landings.${LI}.faq.${i}`]).filter(([f]) => f && f.q) : (lv('faqPick') || []).map((i) => [(C.faq || [])[i], 'faq.' + i]).filter(([f]) => f && !XOFF.includes(f.only)).concat(ex ? (((C.exams || {})[ex] || {}).faq || []).map((f, i) => [f, `exams.${ex}.faq.${i}`]) : []);
      L.forEach((x) => { x[0] = noTry(x[0]); });
      return L.length ? `<section class="sec lan-narrow" id="hoi-dap"><div class="wrap"><div class="sec-h rv"><h2${LK('faqH2')}>${T(lv('faqH2'))}</h2></div><div class="faq">${L.map(([f, k]) => `<details class="card rv"><summary><span${K(k + '.q')}>${T(f.q)}</span>${ic('next')}</summary><p${K(k + '.a')}>${T(f.a)}</p></details>`).join('')}</div></div></section>` : ''; };
    const lanEnd = (ex, src = 'cuối trang') => `<section class="sec" id="dang-ky"><div class="wrap"><div class="end card rv lan-end">
  <div><div class="eyebrow"${LK('endEyebrow')}>${T(lv('endEyebrow'))}</div><h2${LK('endH2')}>${T(lv('endH2'))}</h2><p class="muted"${LK('endP')}>${T(lv('endP'))}</p>${say('ok', (SEC['dang-ky'] || {}).say || 'Cứ hỏi cho kỹ rồi hãy quyết nhé!', 'sections.dang-ky.say')}
  <ul class="contact"><li><span class="ico">${ic('zalo')}</span><div><b>Nhắn Zalo</b><a href="${zalo}" target="_blank" rel="noopener" data-track="zalo">${zaloLabel}</a></div></li><li><span class="ico">${ic('phone')}</span><div><b>Gọi điện</b><a href="tel:${hotline}" data-track="call">${telLabel}</a></div></li></ul>
  ${lanTrust().replace('lan-trust rv', 'lan-trust lan-trust-end')}</div>
  ${leadBlock(ex, { src, lean: true })}
</div></div></section>`;
    const lanTrust = () => { const L = (lv('trustItems') || []).filter((t) => String(t).trim()), IC = [['award', ''], ['phone', 'g'], ['redo', 'b']]; const pick = (t, k) => /zalo/i.test(t) ? ['zalo', 'g'] : /gọi|điện thoại/i.test(t) ? ['phone', 'g'] : /đổi|hoàn/i.test(t) ? ['redo', 'b'] : IC[k % 3]; /* icon theo nội dung câu, không theo vị trí */
      return L.length ? `<ul class="lan-trust rv">${L.map((t, k) => `<li><span class="ico ${pick(t, k)[1]}">${ic(pick(t, k)[0], 18)}</span><span${LK('trustItems.' + (lv('trustItems') || []).indexOf(t))}>${T(t)}</span></li>`).join('')}</ul>` : ''; };
    const lanImg = (k, def) => lv(k) || def;

    /* Khối "Học trên app ra sao?" của landing Đăng ký nhanh (17/12/2026): cùng thành phần Xem app chạy của trang chủ (.demo):
       bấm thẻ ý chính thì điện thoại bên cạnh phát clip quay thật từ app của ý đó (tự sang ý sau khi hết clip). Ảnh mỗi thẻ chọn ở
       Quản trị web (feats.N.img); ảnh nào có clip (CLIP_OF) thì phát clip, không thì hiện ảnh. Mặc định: buổi học, sổ câu sai, thi thử. */
    const lanFeatDemo = (ex) => { const F = lv('feats') || [], DEF_IMG = ['dien-thoai/buoi-hoc', 'dien-thoai/so-cau-sai', 'dien-thoai/thi-thu-' + (ex || 'VSTEP').toLowerCase()];
      const ref = (x, k) => String(x.img || DEF_IMG[k] || lanImg('img', 'dien-thoai/buoi-hoc')).replace('{exImg}', (ex || 'VSTEP').toLowerCase());
      return `<div class="demo lan-demo" data-demo>
  <div class="demo-tabs" role="tablist" aria-label="${P(lv('featH2') || 'Học trên app')}">${F.map((x, k) => `<button type="button" role="tab" aria-selected="${k === 0}" aria-controls="demo-lf${k}" id="tab-lf${k}" data-tab="lf${k}"><span class="ico ${esc(x.tone || '')}">${ic(x.icon || 'check')}</span><span><b${LK('feats.' + k + '.h')}>${T(x.h)}</b><small${LK('feats.' + k + '.p')}>${T(x.p)}</small></span><i class="bar"></i></button>`).join('')}</div>
  <div class="demo-stage">${F.map((x, k) => `<div class="demo-pane dev-phone" role="tabpanel" id="demo-lf${k}" aria-labelledby="tab-lf${k}"${k ? ' hidden' : ''}>${device(ref(x, k), fill(x.h) + ' trong app ITTs')}</div>`).join('')}</div>
${priceStrip().replace('class="price-strip rv"', 'class="price-strip lan-strip"').replace('href="#hoc-phi"', MO ? `href="${zalo}" target="_blank" rel="noopener" data-pop="mo" data-src="dải giá"` : 'href="#dang-ky-nhanh"').replace(/Xem 3 gói học phí/, 'Hỏi gói hợp với bạn')}
</div>${lanTrust().replace('lan-trust rv', 'lan-trust lan-trust-low rv')}`; };

    /* Thanh đáy của landing trên điện thoại: hiện khi nút màn đầu đã trôi khuất, ẩn khi form đăng ký trong tầm nhìn hoặc đang gõ (site.js, body.lb-show). Mẫu Đăng ký nhanh thì cuộn về form đầu trang */
    function lanBar(ex) { return `<div class="lan-bar" data-lan-bar><a class="btn b-f" href="${LS === 'nhanh' && !MO ? '#dang-ky-nhanh' : zalo}"${LS === 'nhanh' && !MO ? '' : ` target="_blank" rel="noopener" data-pop="${MO ? 'mo' : ''}"${ex ? ` data-exam="${ex}"` : ''} data-src="thanh đáy"`}>${ic('check', 18)}${lt('barBtn')}</a><a class="btn b-o" href="${zalo}" target="_blank" rel="noopener" data-track="zalo" aria-label="${zaloLabel}">${ic('zalo', 20)}<span>Zalo</span></a></div>`; }
    /* Mẫu Đăng ký nhanh: form ngắn ngay màn đầu */
    const lanNhanh = (ex) => `${lanHero('lan-v1', lanTxt('', `<div class="lan-be" aria-hidden="true">${art(DEF, 'hi')}</div>`), `<div class="lan-form" id="dang-ky-nhanh">${leadBlock(ex, { lean: true, src: 'đầu trang', title: fill(lv('formTitle')), sub: fill(lv('formSub')) }).replace('<h3>', `<h3${LK('formTitle')}>`).replace('<p class="muted">', `<p class="muted"${LK('formSub')}>`)}</div>`)}
<div class="wrap">${statsBar(ex ? ST[ex] : LANST, ex)}${lanTrust()}</div>
${lsec('vi-sao', 'feat', lanFeatDemo(ex))}
${teamSec()}
${lanFaqSec(ex)}
<section class="sec lan-last"><div class="wrap"><div class="plan-tv rv">${lt('lastAsk')}${lanJump('#dang-ky-nhanh', 'lastBtn', 'chat', 'b-f')}</div></div></section>`;

    /* Mẫu Một buổi học: các bước bên trái, MỘT điện thoại bên phải phát clip của bước đang chọn (cùng thành phần .demo, tự sang bước sau) */
    const lanSteps = () => { const L = lv('steps') || []; return `<div class="demo lan-steps" data-demo>
  <div class="demo-tabs" role="tablist" aria-label="${P(lv('stepsH2') || 'Một bài học')}">${L.map((x, i) => `<button type="button" role="tab" aria-selected="${i === 0}" aria-controls="demo-st${i}" id="tab-st${i}" data-tab="st${i}"><span class="ls-n" aria-hidden="true">${i + 1}</span><span><b${LK('steps.' + i + '.h')}>${T(x.h)}</b><small${LK('steps.' + i + '.p')}>${T(x.p)}</small></span><i class="bar"></i></button>`).join('')}</div>
  <div class="demo-stage">${L.map((x, i) => `<div class="demo-pane dev-phone" role="tabpanel" id="demo-st${i}" aria-labelledby="tab-st${i}"${i ? ' hidden' : ''}>${device(x.img || 'dien-thoai/buoi-hoc', fill(x.h))}</div>`).join('')}</div>
</div>`; };
    /* Mẫu Một buổi học: kể theo từng bước, mỗi bước một ảnh chụp app */
    const lanBuoi = (ex) => `${lanHero('lan-v2', lanTxt(lanBtn('btn', '', ex) + lanJump('#buoi-toi', 'btn2')), heroPic(lanImg('img', 'dien-thoai/trang-chu'), 'Trang chủ app ITTs: việc hôm nay, số ngày đến kỳ thi', cutOf(LX.imgCut, '')))}
${lsec('buoi-toi', 'steps', `${lanSteps()}
<div class="plan-tv cta-mid rv">${lt('midAsk')}${lanBtn('midBtn', 'full', ex, 'giữa trang')}</div>${priceStrip().replace('href="#hoc-phi"', MO ? `href="${zalo}" target="_blank" rel="noopener" data-pop="mo" data-src="dải giá"` : 'href="#dang-ky"').replace(/Xem 3 gói học phí/, 'Hỏi gói hợp với bạn')}`)}
${gameSec(fill(lv('gameH2')))}
${revSec()}
${teamSec()}
${lanFaqSec(ex)}
${lanEnd(ex)}`;

    /* Mẫu Học phí: thẻ gói nên chọn, 3 thẻ giá, bảng so sánh, tính học phí */
    const lanPhi = (ex) => {
      if (MO) { /* bán theo tháng: thẻ đầu trang là thanh trượt chọn số tháng, bảng dưới là giá đủ từ 1 đến số tháng nhiều nhất */
        const G = moGroups(ex ? [ex] : BASE);
        const tab = (g) => `<div class="card lan-cmp-wrap rv">${G.length > 1 ? `<h3 class="lan-mo-h">${esc(g.labels.join(', '))}</h3>` : ''}<table class="lan-mo"><caption class="vh">Học phí theo số tháng ${esc(g.labels.join(', '))}</caption><thead><tr><th scope="col">${HPT('moColM', 'Số tháng')}</th><th scope="col">${HPT('moColP', 'Học phí')}</th></tr></thead><tbody>${Array.from({ length: MO_MAX }, (_, i) => moQ(i + 1, g.ex, g.goal)).map((q) => `<tr><th scope="row">${moFill(HP('moName', '{thang} tháng'), q)}</th><td data-eb-price="${q.price}" data-eb-kind="mo" data-mo-n="${q.months}" data-mo-ex="${esc(g.ex)}">${vnd(q.price)}</td></tr>`).join('')}</tbody></table></div>`;
        return `${lanHero('lan-v3', lanTxt('', `<div class="lan-v3ok" id="hoc-phi">${plansBlock(true)}</div>`), /* nút Đăng ký, link tính số tháng nằm ngay trên thẻ bên cạnh; gói có gì nói luôn ở đây, không mở thêm một khối nhỏ (22/12/2026) */
        `<div class="lan-v3mo">${moBuy(G, ex, { gon: true })}</div>`)}
${lsec('so-sanh', 'cmp', campBar(ex) + G.map(tab).join('') + tutorBlock(ex), { center: true })}
${lsec('lap-lo-trinh', 'planner', plannerBlock(ex, true))}
${teamSec()}
${lanFaqSec(ex)}
${lanEnd(ex)}`; }
      const P6 = PLANS(), pL = P6[0], pH = P6[P6.length - 1], b0 = B0(), bm = BM();
      const n = PATHN(ex), per = (x) => vnd(Math.round(x.price / x.months / 100) * 100);
      const y = ic('check', 18), no = '<span class="lan-no" aria-label="Không">–</span>';
      const rows = [
        ['Số khóa', '1 khóa tùy chọn', `Cả lộ trình (${n} khóa)`, `Cả lộ trình (${n} khóa)`],
        ['Thời hạn', `${pL.months} hoặc ${pH.months} tháng`, b0 ? b0.months + ' tháng' : '', bm ? bm.months + ' tháng' : ''],
        ['Bài học, đề luyện, thi thử của khóa', y, y, y],
        ['Học thử miễn phí trước khi mua', `${VARS.trialSes} bài đầu`, `${VARS.trialSes} bài đầu`, `${VARS.trialSes} bài đầu`],
        ['Buổi Mentor định hướng', no, b0 && b0.giftMentor ? 'Tặng ' + b0.giftMentor + ' buổi' : no, bm && bm.giftMentor ? 'Tặng ' + bm.giftMentor + ' buổi' : no],
        ['Mentor hỏi bài, chữa bài ngắn', 'Mua thêm trong app', 'Mua thêm trong app', bm ? `Có sẵn ${bm.mentorMonths} tháng` : ''],
        ['Tính ra mỗi tháng', `từ ${per(pH)}`, b0 ? per(b0) : '', bm ? per(bm) : '']
      ];
      const head = ['', `Khóa lẻ<small data-eb-price="${pL.price}" data-eb-kind="le">${vnd(pL.price)}</small>`, b0 ? `Trọn bộ<small data-eb-price="${b0.price}" data-eb-kind="full">${vnd(b0.price)}</small>` : '', bm ? `Trọn bộ + Mentor<small data-eb-price="${bm.price}" data-eb-kind="fullm">${vnd(bm.price)}</small>` : ''];
      const table = `<div class="card lan-cmp-wrap rv"><table class="lan-cmp"><caption class="vh">Xem giá từng số tháng học phí</caption><thead><tr>${head.map((h, i) => `<th scope="col"${i === 2 ? ' class="best"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c, i) => `<td${i === 1 ? ' class="best"' : ''} data-l="${P(head[i + 1].replace(/<small.*$/, ''))}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      return `${lanHero('lan-v3', lanTxt(lanBtn('btn', 'full', ex) + lanJump('#so-sanh', 'btn2')),
        `<div class="lan-v3card card"><span class="tag ac">${ic('star', 13)}<span>${T((SEC['hoc-phi'] || {}).bestTag || 'Nên chọn')}</span></span><h3>${esc(planTx(b0 ? b0.name : 'Trọn bộ', ex))}</h3><div class="price" data-eb-price="${b0 ? b0.price : pL.price}" data-eb-kind="${b0 ? 'full' : 'le'}">${vnd(b0 ? b0.price : pL.price)} <small>${b0 ? perGoi(b0.months) : perLe(pL.months)}</small></div><p class="muted">Cả ${n} khóa của kỳ thi, tương đương khoảng ${b0 ? per(b0) : per(pL)} mỗi tháng học</p><div class="eb-plan" hidden><span class="up-cd" role="timer"><b class="eb-pl" data-eb-f="label"></b>${ic('clock', 14)}<span>Còn</span><b data-eb-cd></b></span></div><p class="lan-or">hoặc 1 khóa lẻ <b>${vnd(pH.price)}</b> <span>${perLe(pH.months)}</span> (tương đương khoảng ${per(pH)} mỗi tháng học)</p></div>`)}
${lsec('hoc-phi', 'plans', plansBlock(), { center: true })}
${lsec('so-sanh', 'cmp', table, { center: true })}
${lsec('lap-lo-trinh', 'planner', plannerBlock(ex, true))}
${teamSec()}
${lanFaqSec(ex)}
${lanEnd(ex)}`; };

    /* Mẫu Một kỳ thi: các khóa, quy đổi điểm (VSTEP), học thử, cấu trúc đề, học phí */
    const lanKyThi = (ex) => {
      const k = ex.toLowerCase();
      return `${lanHero('lan-v4', lanTxt(lanBtn('btn', '', ex) + lanJump('#khoa-hoc', 'btn2')),
        heroPic(lanImg('imgPhone', 'dien-thoai/thi-thu-' + k), 'Thi thử ' + ex + ' trên điện thoại', cutOf(LX.imgCut, '')))}
<div class="wrap">${statsBar(ST[ex], ex)}</div>
${lsec('khoa-hoc', 'courses', courseCards(ex))}
${gameSec()}
${lsec('hoc-phi', 'price', plansBlock(), { center: true })}
${ex === 'VSTEP' ? lsec('quy-doi', 'score', scoreBlock() + `<div class="plan-tv cta-mid rv">${lt('scoreAsk')}${lanBtn('scoreBtn', 'le', ex, 'giữa trang')}</div>`, { fold: true }) : ''}
${lsec('cau-truc-de', 'fmt', fmtTable(ex), { fold: true })}
${teamSec()}
${lanFaqSec(ex)}
${lanEnd(ex)}`; };

    /* Ô ngày thi ở màn đầu: bấm nút thì site.js điền ngày vào khối Chọn lộ trình rồi cuộn tới kết quả; để trống thì nhắc chọn ngày */
    const lanDate = () => `<form class="hd" data-hero-date onsubmit="return false"><label for="hd-date"${LK('dateLabel')}>${T(lv('dateLabel'))}</label><div><input id="hd-date" type="date"><button type="submit" class="btn b-f">${ic('calendar', 18)}${lt('btn')}</button></div><p class="hd-err" role="alert" hidden${LK('dateErr')}>${T(lv('dateErr'))}</p></form>`;
    /* Mẫu Thi gấp: mở đầu bằng tính lộ trình theo ngày thi */
    const lanGap = (ex) => `${lanHero('lan-v5', lanTxt(lanDate() + lanBtn('btn2', '', ex, 'đầu trang', 'b-o')), heroPic(lanImg('img', 'dien-thoai/lo-trinh'), 'Lộ trình đếm ngược tới ngày thi trong app ITTs', cutOf(LX.imgCut, '')))}
${lsec('lap-lo-trinh', 'planner', plannerBlock(ex, true))}
${lsec('khoa-hoc', 'courses', courseCards(ex))}
${gameSec()}
${lsec('hoc-phi', 'price', plansBlock(), { center: true })}
${lsec('cau-truc-de', 'fmt', fmtTable(ex), { fold: true })}
${teamSec()}
${lanFaqSec(ex)}
${lanEnd(ex)}`;

    const LAN_FN = { nhanh: lanNhanh, 'buoi-hoc': lanBuoi, 'hoc-phi': lanPhi, 'ky-thi': lanKyThi, 'thi-gap': lanGap };
    /* Ảnh chia sẻ riêng từng landing: og-lan-<đường dẫn>.jpg (mỗi landing một góc quảng cáo nên một ảnh) */
    const ogLan = (slug) => 'og-lan-' + String(slug).toLowerCase().replace(/[^a-z0-9-]/g, '-');
    /* Ảnh điện thoại mặc định trên ảnh chia sẻ theo mẫu landing (ảnh thứ hai chỉ dùng ở kiểu Hai điện thoại) */
    const OG_SHOT = { nhanh: () => ({ ogShot: 'trang-chu', ogShot2: 'buoi-hoc' }), 'buoi-hoc': () => ({ ogShot: 'buoi-hoc', ogShot2: 'trang-chu' }), 'hoc-phi': () => ({ ogShot: 'trang-chu', ogShot2: 'buoi-hoc' }),
      'ky-thi': (e) => (e ? { ogShot: 'luyen-tap-' + e, ogShot2: 'thi-thu-' + e } : { ogShot: 'trang-chu', ogShot2: 'buoi-hoc' }), 'thi-gap': (e) => (e ? { ogShot: 'thi-thu-' + e, ogShot2: 'luyen-tap-' + e } : { ogShot: 'trang-chu', ogShot2: 'buoi-hoc' }) };
    const OG_KEYS = ['shareTitle', 'shareDesc', 'ogTag', 'ogH', 'ogSub', 'ogShot', 'ogShot2'];
    /* Video giới thiệu trên landing: ngay dưới màn đầu; landing mà khối đầu tiên là lời hứa chính (thi gấp: tính lộ trình, học phí: bảng giá) thì đứng sau khối đó */
    const lanVideo = (body, slug, ex) => { const h = phimSec('lan-' + slug, LS === 'buoi-hoc' ? 'buoi-hoc' : ex ? ex.toLowerCase() : 'trang-chu'); if (!h) return body;
      let n = LS === 'thi-gap' || LS === 'hoc-phi' ? 1 : 0, at = -1; for (const m of body.matchAll(/<section class="sec[ "]/g)) if (n-- === 0) { at = m.index; break; } return at < 0 ? body + h : body.slice(0, at) + h + '\n' + body.slice(at); };
    const landing = (X, i, slug) => {
      LX = X; LI = i; LS = X.style;
      const ex = EXS.includes(lv('exam')) ? lv('exam') : (LS === 'ky-thi' ? 'VSTEP' : LS === 'thi-gap' ? 'APTIS' : '');
      PRE = '../../'; PG = 'exam'; setVars(ex);
      /* Landing không chọn kỳ thi viết cho VSTEP, APTIS (bậc A2 đến B2): số khóa, số buổi không cộng TOEIC */
      if (!ex) Object.assign(VARS, LANST, { mins: mR(D.courses.filter((c) => BASE.includes(c.exam))), exList: BASE.join(', '), exAnd: EXTX('và', BASE) });
      /* Biến riêng landing: khóa rút gọn (Fast Track) của kỳ thi, nếu app có */
      const ft = ex && byExam(ex).find((c) => /ft$/.test(c.id)), full = ex && byExam(ex).find((c) => /b1$/.test(c.id));
      VARS.fastTrack = ft ? `Khóa ${ft.name.replace(ex + ' ', '')} ${ft.sessions} bài, dành cho người đã có nền khá` : '';
      VARS.fastTrackP = ft && full ? `Khóa ${ft.name} rút gọn còn ${ft.sessions} bài (khóa ${full.name} đầy đủ ${full.sessions} bài), hợp với người đã có nền khá và cần thi sớm.` : 'Bạn bắt đầu từ chặng hợp với trình độ, tư vấn viên sẽ giúp bạn chọn.';
      return layout({ slug: `landing/${slug}/`, navKey: 'landing-' + slug, lean: true, exam: ex, ogOwn: lv('ogImage'), ogImg: HV['assets/img/' + ogLan(slug) + '.jpg'] ? ogLan(slug) : ex ? 'og-' + ex.toLowerCase() : 'og-trang-chu', og: ogSpec(ogLan(slug), Object.fromEntries(OG_KEYS.map((k) => [k, lv(k)])), Object.assign({ ogH: lv('h1') }, OG_SHOT[LS](ex ? ex.toLowerCase() : ''))), title: fill(lv('seoTitle')), desc: fill(lv('seoDesc')), body: lanVideo(LAN_FN[LS](ex), slug, ex) }).replace(LS === 'nhanh' ? /(<a class="btn b-f cta") href="[^"]*" target="_blank" rel="noopener" data-pop / : /$^/, '$1 href="#dang-ky-nhanh" '); /* mẫu Đăng ký nhanh: nút đầu trang cuộn tới form đầu trang, không mở popup khác */
    };
    const pages = { 'index.html': home(), ...Object.fromEntries(EXS.map((e) => [e.toLowerCase() + '/index.html', examPage(e)])), ...Object.fromEntries(POLICIES().map((x) => [x.slug + '/index.html', policyPage(x)])), '404.html': notFound() };
    /* Landing đang tắt vẫn dựng trong khung xem trước của Quản trị web (env.edit) để sửa trước khi bật */
    LANS().forEach(([X, i, slug]) => { if (X.on !== false || env.edit) pages[`landing/${slug}/index.html`] = landing(X, i, slug); });
    /* Sitemap tự lập mỗi lần dựng (17/12/2026): mọi trang .../index.html cho Google lập chỉ mục (không có noindex) đều vào sitemap, trang mới thêm cũng tự vào.
       Tự loại: landing quảng cáo, 404 (noindex), trang quản trị (không nằm trong pages), /api. SITEMAP_SKIP: trang vẫn cho Google đọc nhưng không đẩy (chính sách bảo mật).
       Ngày sửa (lastmod) do build.js ghi theo lúc nội dung trang thật sự đổi (src/sitemap-ngay.json), không phải ngày dựng. */
    /* settings.googleOn (Quản trị web › Liên kết và form › Hiện trên Google, anh chốt chặn tới lúc mở bán 23/12/2026): khác true thì mọi trang noindex, thiếu khóa cũng là chặn.
       Lúc chặn, sitemap và robots.txt VẪN để như thường: Google phải vào đọc được trang thì mới thấy noindex mà gỡ khỏi kết quả tìm kiếm. */
    const SITEMAP_SKIP = POLICIES().map((x) => x.slug + '/');
    const smUrls = Object.keys(pages).filter((f) => /(^|\/)index\.html$/.test(f) && !/^landing\//.test(f)).map((f) => f.replace(/index\.html$/, '')).filter((u) => !SITEMAP_SKIP.includes(u)).sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b));
    const smDate = env.sitemapDates || {};
    pages['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${smUrls.map((u) => `  <url><loc>${site}${u}</loc>${smDate[u] ? `<lastmod>${smDate[u]}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
    /* Không ghi đường dẫn trang quản trị vào robots.txt (ghi vào là chỉ chỗ cho người dò). Trang quản trị tự chặn lập chỉ mục bằng noindex. */
    pages['robots.txt'] = `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${site}sitemap.xml\n`;
    setVars(''); policyVars(); PRE = site;
    const BIEN = ['nganHang', 'soTaiKhoan', 'gioMentor', 'phutLuot', 'soLanGoi', 'giayGoi', 'gia1', 'gia1M', 'gia15', 'giaBuoi15', 'giaBuoi15M', 'giaDaHoc5', 'giaHoan15', 'giaDoi', 'thangMax', 'hanMentor'].concat(Object.keys(D.han || {}));
    const policies = { date: NGAY(), bien: Object.fromEntries(BIEN.map((k) => [k, String(VARS[k] == null ? '' : VARS[k])])), pages: POLICIES().map((x) => ({ slug: x.slug, name: x.name, h1: x.h1, html: policyBody(x.body).replace(/href="\.\.\//g, 'href="' + site) })) };
    /* Chữ chân trang cho app (build.js ghi assets/data/chan-trang.json; app: next/man/nen/ChanTrang.tsx). Đổi mục ở chân trang trên thì đổi cả đây */
    const tho = (x) => fill(x).replace(/\*+/g, ''), F0 = C.footer || {};
    const chan = { about: tho(F0.about), legal: tho(F0.legal), biz: tho(F0.biz), colCourses: tho(U('footer.colCourses', 'Khóa học')), colContact: tho(U('footer.colContact', 'Liên hệ')), colPolicy: tho(U('policies.nav', 'Chính sách')),
      exams: EXS.map((x) => ({ ex: x, slug: x.toLowerCase(), name: `${NV[x.toLowerCase()] || 'Luyện thi ' + x} ${MO ? goalsOf(x).join(', ') : byExam(x).map((c) => String(c.name).replace(new RegExp('^' + x + '\\s*'), '')).join(', ')}` })), policies: POLICIES().map((x) => ({ slug: x.slug, name: tho(x.name) })) };
    const lienHe = [[zalo, zaloLabel], ['tel:' + hotline, telLabel], ['mailto:' + CT.email, CT.email], ...[CT.website].concat(fanpages()).filter(Boolean).map((u) => [u, String(u).replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')]), ...(HOURS ? [['', hoursLine()]] : [])];
    return { pages, policies, chan, lienHe, site, og: OG, landings: LANS().map(([X, i, slug]) => ({ i, slug, on: X.on !== false, name: X.name || (LAN_DEF[X.style] || {}).name || slug, style: X.style })), domain: S.domain ? S.domain.replace(/^https?:\/\//, '').replace(/\/.*$/, '') : '' };
  }

  render.LAN_STYLE = LAN_STYLE; render.LAN_STYLE_D = LAN_STYLE_D; render.LAN_DEF = LAN_DEF;
  render.EXTRA_ICONS = {
    /* Logo Zalo thật, cùng hình với A.icon.zalo của app (util.js). Nút mở thẳng Zalo có logo này tự sang màu xanh (site.css .ic-zl); nút data-pop có chữ Zalo thêm lớp zl (nutCls); nút chỉ nói tư vấn dùng ic('chat') */
    zalo: '<circle cx="24" cy="24" r="24" fill="#fff"/><g fill="#0068FF"><path d="M13 5C4 12 3 32 10 38c7 6 21 5 30 0-8 8-26 9-33 2C-1 32 2 11 13 5z"/><path stroke="#0068FF" stroke-width=".55" transform="translate(9.6 6.2) scale(1.36)" d="M12.49 10.2722v-.4496h1.3467v6.3218h-.7704a.576.576 0 01-.5763-.5729l-.0006.0005a3.273 3.273 0 01-1.9372.6321c-1.8138 0-3.2844-1.4697-3.2844-3.2823 0-1.8125 1.4706-3.2822 3.2844-3.2822a3.273 3.273 0 011.9372.6321l.0006.0005zM6.9188 7.7896v.205c0 .3823-.051.6944-.2995 1.0605l-.03.0343c-.0542.0615-.1815.206-.2421.2843L2.024 14.8h4.8948v.7682a.5764.5764 0 01-.5767.5761H0v-.3622c0-.4436.1102-.6414.2495-.8476L4.8582 9.23H.1922V7.7896h6.7266zm8.5513 8.3548a.4805.4805 0 01-.4803-.4798v-7.875h1.4416v8.3548H15.47zM20.6934 9.6C22.52 9.6 24 11.0807 24 12.9044c0 1.8252-1.4801 3.306-3.3066 3.306-1.8264 0-3.3066-1.4808-3.3066-3.306 0-1.8237 1.4802-3.3044 3.3066-3.3044zm-10.1412 5.253c1.0675 0 1.9324-.8645 1.9324-1.9312 0-1.065-.865-1.9295-1.9324-1.9295s-1.9324.8644-1.9324 1.9295c0 1.0667.865 1.9312 1.9324 1.9312zm10.1412-.0033c1.0737 0 1.945-.8707 1.945-1.9453 0-1.073-.8713-1.9436-1.945-1.9436-1.0753 0-1.945.8706-1.945 1.9436 0 1.0746.8697 1.9453 1.945 1.9453z"/></g>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    tap: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10"/><path d="M12 9.5a1.5 1.5 0 0 1 3 0V11"/><path d="M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.5a6 6 0 0 1-4.9-2.6L4.3 15a1.5 1.5 0 0 1 2.5-1.7L9 15.5"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
    tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    device: '<rect x="2" y="4" width="14" height="11" rx="2"/><rect x="15" y="8" width="7" height="13" rx="2"/><path d="M6 19h6"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    speed: '<path d="M12 14l4-4"/><path d="M3.5 18a9 9 0 1 1 17 0"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    messenger: '<path d="M12 3C7 3 3 6.6 3 11c0 2.4 1.2 4.6 3.1 6.1V21l3.3-1.8c.8.2 1.7.3 2.6.3 5 0 9-3.6 9-8.5S17 3 12 3z"/><path d="m7.5 13 3-3 2.5 2 3.5-3.5"/>'
  };

  /* Ảnh chia sẻ link 1200 × 630: HTML dựng từ một mục của render(...).og. Dùng chung cho scripts/og-image.js (chụp thành og-*.jpg)
     và ô Xem trước ảnh chia sẻ trong Quản trị web. A = { fonts: css @font-face, logo, logoWhite, shot(tên ảnh điện thoại) → địa chỉ ảnh, D: dữ liệu app }.
     Thiết kế cho người lướt feed trên điện thoại (ảnh chỉ còn 360–500px ngang): một thông điệp chữ to, logo The Tutors, màu thương hiệu,
     một điện thoại phóng to (bỏ thanh đầu app để không lặp logo), bé Cam nhỏ ở góc. Xong thì body có data-ok (đã có phông, đã thu cỡ chữ). */
  /* Phông Plus Jakarta Sans tự host (assets/fonts), chia theo bảng chữ như site.css; url(f) → địa chỉ file (data: khi dựng ảnh, đường dẫn web khi xem trước) */
  render.ogFonts = (url) => [['plus-jakarta-sans-vietnamese-wght-normal.woff2', 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB'],
    ['plus-jakarta-sans-latin-ext-wght-normal.woff2', 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'],
    ['plus-jakarta-sans-latin-wght-normal.woff2', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD']]
    .flatMap((x) => [560, 700, 800].map((w) => [...x, w])).map(([f, r, w]) => `@font-face{font-family:'Plus Jakarta Sans';font-weight:${w};src:url(${url(f)}) format('woff2');unicode-range:${r}}`).join('');
  render.OG_LOOKS = { a: 'Nền sáng, một điện thoại', b: 'Nền đỏ thương hiệu, chữ trắng', c: 'Nền xám như app, hai điện thoại' };
  render.ogHtml = function (s, A) {
    const D = A.D || {}, BR = Object.assign({ ac: '#E11D2A', acD: '#A91620', acT: '#FCE8EA', acI: '#C61A25' }, D.brandAccent || {});
    const cam = (D.buddies || []).find((b) => b.id === 'cam') || (D.buddies || [])[0];
    const mascot = (mood, n) => (cam && cam.art ? String(cam.art[mood] || cam.art.win || '') : '').replace(/width="\d+" height="\d+"/, `width="${n}" height="${n}"`);
    const e = (x) => String(x == null ? '' : x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const em = (x) => e(x).replace(/\*\*?([^*]+)\*\*?/g, '<em>$1</em>');
    const chips = String(s.sub || '').split(/\s*·\s*/).map((x) => x.trim()).filter(Boolean).slice(0, 4).map((x) => `<span>${e(x)}</span>`).join('');
    const phone = (n, cls) => `<div class="ph ${cls}"><div class="scr"><img src="${e(A.shot(n))}" alt=""></div></div>`;
    const look = render.OG_LOOKS[s.look] ? s.look : 'a';
    const left = (logo) => `<div class="l"><img class="logo" src="${e(logo)}" alt="">${s.tag ? `<span class="tag">${e(s.tag)}</span>` : ''}<h1>${em(s.h || s.title)}</h1>${chips ? `<div class="chips">${chips}</div>` : ''}</div>`;
    const css = {
      a: `body{background:radial-gradient(760px 560px at 86% 42%,${BR.acT},#fff 72%)}.tag{background:${BR.acT};color:${BR.acI}}h1 em{color:${BR.ac}}
        .chips span{background:#fff;box-shadow:0 0 0 1.5px rgba(18,21,28,.09)}.ph.p1{left:780px;top:64px;width:360px;transform:rotate(4deg)}.m{left:1070px;top:500px}`,
      b: `body{background:linear-gradient(135deg,${BR.ac},${BR.acD});color:#fff}
        body::after{content:"";position:absolute;right:-200px;top:-170px;width:780px;height:780px;border-radius:50%;border:72px solid rgba(255,255,255,.07);box-shadow:0 0 0 110px rgba(255,255,255,.04)}
        .tag{background:rgba(255,255,255,.16);color:#fff}h1 em{background:rgba(255,255,255,.16);border-radius:14px;padding:0 12px;margin:0 -4px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
        .chips span{background:rgba(255,255,255,.15);color:#fff}.ph.p1{left:790px;top:64px;width:360px;transform:rotate(4deg);box-shadow:0 40px 80px -20px rgba(0,0,0,.5)}.m{left:1070px;top:500px}`,
      c: `body{background:#F2F3F6}.tag{background:#fff;color:${BR.acI}}h1 em{color:${BR.ac}}.chips span{background:#fff}
        .ph{width:300px}.ph.p1{left:720px;top:110px;transform:rotate(-6deg)}.ph.p2{left:890px;top:52px;transform:rotate(5deg)}.m{left:1080px;top:500px}`
    }[look];
    const body = look === 'b' ? left(A.logoWhite) + phone(s.shot, 'p1') + `<div class="m">${mascot('win', 120)}</div>`
      : look === 'c' ? left(A.logo) + phone(s.shot2, 'p1') + phone(s.shot, 'p2') + `<div class="m">${mascot('hi', 116)}</div>`
        : left(A.logo) + phone(s.shot, 'p1') + `<div class="m">${mascot('win', 120)}</div>`;
    return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><style>${A.fonts || ''}
*{box-sizing:border-box;word-spacing:.07em}html,body{margin:0}body{width:1200px;height:630px;font-family:'Plus Jakarta Sans',sans-serif;color:#12151C;position:relative;overflow:hidden}
h1{margin:0;font-weight:700;letter-spacing:-.5px;line-height:1.12;text-wrap:pretty}h1 em{font-style:normal;white-space:nowrap}
.l{position:absolute;left:72px;top:56px;bottom:56px;width:640px;display:flex;flex-direction:column;align-items:flex-start;z-index:2}
.logo{height:84px;display:block;margin-bottom:auto}
.tag{font-size:24px;font-weight:600;padding:8px 18px;border-radius:999px;margin:24px 0 16px}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:26px}.chips span{font-size:23px;font-weight:600;padding:9px 15px;border-radius:14px}
.ph{position:absolute;background:#12151C;border-radius:54px;padding:14px;box-shadow:0 40px 80px -24px rgba(18,21,28,.45);z-index:1}
.ph .scr{border-radius:40px;overflow:hidden;background:#fff}.ph img{display:block;width:100%;margin-top:-23%}
.m{position:absolute;z-index:3;filter:drop-shadow(0 10px 18px rgba(18,21,28,.25))}
${css}</style></head><body>${body}
<script>/* Chữ lớn tự thu cỡ (76 → 50px) cho vừa khung chữ và tối đa 3 dòng, để chữ dài sửa trong quản trị không tràn đè điện thoại */
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function(){var l=document.querySelector('.l'),h=document.querySelector('h1'),f=76;h.style.fontSize=f+'px';while(f>50&&(l.scrollHeight>l.clientHeight+1||h.scrollWidth>l.clientWidth+1||h.offsetHeight>f*1.12*3+4)){f-=2;h.style.fontSize=f+'px'}document.body.setAttribute('data-ok',f)});</script></body></html>`;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = render; else root.ITTS_RENDER = render;
})(typeof window !== 'undefined' ? window : this);
