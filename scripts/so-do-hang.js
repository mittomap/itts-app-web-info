/* Nối file nguồn của repo WEB với hàng trong bảng "Đổi cái này, phải xem những nơi này" (đầu docs/checklist-dong-bo.md). so-do-test.js đọc:
     - tên ở đây phải có trong bảng (chữ đậm đầu hàng). Bảng chung hai repo, hàng chỉ thuộc app thì không cần có ở đây,
     - file nguồn của web phải thuộc ít nhất một hàng hoặc nằm trong NEN; thêm file mới thì thêm vào đây,
     - node scripts/so-do-test.js --doi  in ra hàng phải xem cho những file vừa đổi. */
const HANG = {
  'Giá, cách bán, số tháng, gói, số bài': /^scripts\/(render|sync-from-app|app-xuat-ban|noi-gia|kiem-tra-noi-gia)\.js$|^assets\/js\/(site|goal-calc)\.js$|^src\/noi-dung\.json$|^ban-gia\//,
  'Nhịp học, số bài, tổng giờ, lời khuyên chọn gói': /^assets\/js\/(site|goal-calc)\.js$|^scripts\/(render|sync-from-app)\.js$/,
  'Mentor': /^scripts\/render\.js$|^src\/noi-dung\.json$|^video\/canh\/mentor/,
  'Tên gọi, cách bán': /^src\/noi-dung\.json$|^scripts\/render\.js$|^video\//,
  'Màn hình, nút, bố cục': /^assets\/(css|js)\/|^scripts\/(render|og-image|record-clips|sync-from-app)\.js$|^video\/|^scripts\/video\//,
  'Thêm, đổi icon nét': /^scripts\/render\.js$|^src\/app-data\.json$/,
  'Trang quản trị, Cổng Mentor': /^assets\/admin\//,
  'Nút liên hệ, form, landing, sự kiện đo lường, SEO': /^src\/do-luong\.json$|^assets\/js\/site\.js$|^scripts\/(render|build|og-image|google-bot)\.js$|^src\/noi-dung\.json$/,
  'Đường link': /^vercel\.json$|^scripts\/(render|build|dong-goi)\.js$/,
  'Máy chủ': /^server\/|^api\//,
  'Database': /^server\/(migrations\/|db\.js|migrate\.js)/,
  'Ẩn, mở lại một kỳ thi': /^scripts\/(kiem-tra-an|sync-from-app|render|build)\.js$|^src\/noi-dung\.json$/,
  'Chính sách, điều khoản, thanh toán': /^scripts\/(chinh-sach-ds|kiem-tra-chinh-sach|noi-gia)\.js$|^server\/nang-cap-noi-dung\.js$/,
  'Liên hệ': /^src\/noi-dung\.json$|^scripts\/sync-from-app\.js$/,
  'Tính năng thêm, bỏ': /^assets\/admin\/|^ban-duyet\//
};
const NEN = /^src\/(anh-chup|app-data|app-xuat-ban|chinh-sach-bien|sitemap-ngay|video)\.json$/;
const XET = /^(assets\/(js|css|admin)|server|api|video|src|ban-gia|ban-duyet)\//;
module.exports = { HANG, NEN, XET };
