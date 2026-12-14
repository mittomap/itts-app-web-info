/* =========================================================
   NỘI DUNG WEBSITE GIỚI THIỆU APP ITTs
   Mọi chữ, giá, liên hệ, đường dẫn đều sửa ở file này rồi chạy:
     node scripts/build.js
   Không sửa trực tiếp các file .html ở gốc repo (sẽ bị ghi đè khi build).

   Nguyên tắc nội dung (rút ra từ đánh giá landing cũ):
   - Chỉ nói tính năng app đang có thật (đối chiếu docs/ của repo ITTs-Appweb).
   - Không hứa khóa C1, Mentor có sẵn, giáo viên chấm bài, cam kết đầu ra hay "trọn đời".
   - Không dùng logo của đơn vị tổ chức thi.
   ========================================================= */
module.exports = {
  /* TÊN MIỀN RIÊNG: điền đúng một chỗ này, ví dụ 'thetutors.edu.vn' hoặc 'app.thetutors.edu.vn' (không có https://),
     rồi build lại. Canonical, sitemap, robots, ảnh chia sẻ, dữ liệu cấu trúc và file CNAME tự đổi theo.
     Để trống = chạy trên địa chỉ GitHub Pages bên dưới. Các bước trỏ tên miền: README, mục Tên miền riêng. */
  domain: '',
  githubPagesUrl: 'https://mittomap.github.io/itts-app-web-info/',
  siteName: 'App ITTs · The Tutors',

  /* Đường dẫn app học. Nút "Học thử" mở đúng khóa trong app. */
  appUrl: 'https://mittomap.github.io/ITTs-Appweb/',

  /* Mã đo lường quảng cáo. Để trống = không tải gì, không đặt cookie.
     Điền mã rồi build lại là trang tự gắn và tự ghi sự kiện khi bấm nút liên hệ / học thử. */
  analytics: {
    ga4: '',          // ví dụ 'G-XXXXXXXXXX'
    googleAds: '',    // ví dụ 'AW-123456789'
    googleAdsLead: '',// nhãn chuyển đổi, ví dụ 'AW-123456789/AbCdEf'
    metaPixel: '',    // ví dụ '123456789012345'
    tiktokPixel: ''   // ví dụ 'CXXXXXXXXXXXXXXX'
  },

  /* Form "Đăng ký tư vấn" cuối trang. Website tĩnh nên form gửi tới một dịch vụ nhận form miễn phí:
     - Google Sheet: dán mã scripts/google-apps-script.gs vào Apps Script của một Google Sheet, triển khai Web app,
       chép đường dẫn .../exec vào endpoint. Mỗi lượt đăng ký thành một dòng trong Sheet (hướng dẫn: README).
     - Hoặc Formspree / dịch vụ tương tự: dán đường dẫn nhận form vào endpoint.
     Để trống = form vẫn chạy: chép sẵn nội dung đăng ký rồi mở Zalo của trung tâm để người học dán và gửi. */
  leadForm: {
    endpoint: '',
    thanks: 'Trung tâm đã nhận thông tin. Tư vấn viên sẽ gọi hoặc nhắn Zalo cho bạn trong giờ làm việc.'
  },

  /* Học phí: TÊN GÓI, GIÁ, DÒNG PHỤ tự lấy từ app (admin › Gói & giá, chỉ gói App Tự học).
     Ở đây chỉ ghi các dòng quyền lợi theo số tháng của gói. */
  planItems: {
    6: ['Toàn bộ buổi học của khóa đã chọn', 'Đề luyện tập và thi thử theo kỳ thi', 'Sổ câu sai, lộ trình, bé đồng hành'],
    12: ['Mọi thứ của gói 6 tháng', 'Thời gian học gấp đôi, hợp người ôn chậm và chắc', 'Còn hạn mà gia hạn thì cộng nối tiếp']
  },
  bestPlanMonths: 12,
  planNote: 'Đăng ký và thanh toán qua tư vấn viên của trung tâm. Giá có thể thay đổi theo chương trình ưu đãi, tư vấn viên sẽ báo giá chính xác khi bạn liên hệ.',

  /* Lời giới thiệu từng khóa (theo mã khóa trong app). Tên khóa, số buổi, phút mỗi buổi tự lấy từ app;
     khóa mới thêm trong app mà chưa có dòng ở đây vẫn hiện, chỉ thiếu lời giới thiệu.
     Không chép nguyên câu giới thiệu trong app vì có câu hứa chữa 1-1, đề chính thức. */
  courses: {
    VSTEP: [
      { id: 'vstep-a2', out: 'Đầu ra A2', desc: 'Xây nền ngữ pháp, từ vựng A1–A2 và làm quen dạng đề VSTEP trước khi vào khóa B1.' },
      { id: 'vstep-b1', out: 'Đầu ra B1', desc: 'Đủ 4 kỹ năng theo đúng dạng đề VSTEP, có Mini Mock và 2 Full Mock làm trên máy.', main: true },
      { id: 'vstep-b2', out: 'Đầu ra B2', desc: 'Đọc bài dài, nghe bài giảng, viết luận và nói lập luận về chủ đề xã hội.' },
      { id: 'vstep-ld', out: 'Ôn cấp tốc', desc: 'Luyện đề theo đúng giờ thi thật: Nghe, Đọc, Viết, Nói xen kẽ, buổi cuối lập kế hoạch đến ngày thi.' }
    ],
    APTIS: [
      { id: 'aptis-a2', out: 'Nền tảng A2', desc: 'Xây nền A2 và làm quen 5 phần thi Aptis: Core, Đọc, Nghe, Nói, Viết.' },
      { id: 'aptis-b1', out: 'Đầu ra B1', desc: 'Luyện đủ 4 kỹ năng và phần Core để đạt B1, có Mock giữa khóa và cuối khóa.', main: true },
      { id: 'aptis-b1ft', out: 'B1 rút gọn', desc: 'Lộ trình rút gọn cho người đã có nền khá, mỗi buổi gộp 2 kỹ năng, đi thẳng vào dạng đề.' },
      { id: 'aptis-b2', out: 'Đầu ra B2', desc: 'Ngữ pháp nâng cao, đọc nghe bài dài và email trang trọng, Mock đủ 5 phần.' }
    ]
  },

  /* Biểu tượng cho từng kỹ năng ở bảng cấu trúc đề (tên icon trong bộ line icon của app) */
  skillIcons: { listening: 'ear', reading: 'read', writing: 'pen', speaking: 'mic', core: 'cards' },
  skillNames: { listening: 'Nghe', reading: 'Đọc', writing: 'Viết', speaking: 'Nói', core: 'Core' },

  /* Zalo và hotline tư vấn: lấy hotline trong app (admin › Thông tin trung tâm); đổi link Zalo ở đây nếu khác số hotline */
  zalo: 'https://zalo.me/{hotline}',

  /* Câu hỏi thường gặp. Trả lời đúng tình trạng app hiện tại. */
  faq: [
    { q: 'Học trên app có cần cài đặt gì không?', a: 'Không. App chạy ngay trên trình duyệt của máy tính hoặc điện thoại, mở link là học. Giao diện tự co giãn theo màn hình.' },
    { q: 'Đề trong app có phải đề thi chính thức không?', a: 'Không. Bài học và đề do trung tâm soạn theo đúng cấu trúc và dạng câu của kỳ thi để bạn quen tay. Đề chính thức chỉ có ở kỳ thi thật.' },
    { q: 'Phần Viết và Nói được chấm thế nào?', a: 'Nghe, Đọc, Core chấm ngay và có giải thích. Viết và Nói trong app là tự đánh giá: có tiêu chí, đồng hồ, ghi âm và bài mẫu để bạn so sánh. Nếu cần giáo viên chấm, hãy hỏi tư vấn viên về lịch của trung tâm.' },
    { q: 'Tôi nên chọn VSTEP hay APTIS?', a: 'Tùy nơi bạn nộp chứng chỉ: trường, cơ quan hay chương trình bạn đăng ký sẽ quy định chấp nhận chứng chỉ nào. Hãy kiểm tra yêu cầu đó trước, rồi nhắn tư vấn viên để chọn khóa vừa trình độ.' },
    { q: 'Học xong có chắc đậu không?', a: 'Không ai cam kết được kết quả thi thay bạn. App giúp bạn học đều mỗi ngày, biết mình sai ở đâu và còn cách mục tiêu bao xa, phần còn lại là sự chăm chỉ của bạn.' },
    { q: 'Tiến độ học được lưu ở đâu?', a: 'Ở bản hiện tại, tiến độ, câu sai và bài làm dở lưu trên trình duyệt của máy bạn đang học. Học trên một máy quen thuộc để không mất dữ liệu; đổi máy hoặc xóa dữ liệu trình duyệt thì tiến độ không đi theo.' },
    { q: 'Đăng ký và thanh toán thế nào?', a: 'Nhắn Zalo hoặc gọi hotline. Tư vấn viên giúp bạn chọn khóa, báo giá và hướng dẫn thanh toán, sau đó mở khóa học cho bạn.' }
  ]
};
