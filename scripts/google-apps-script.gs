/* =========================================================
   Nhận form "Đăng ký tư vấn" của website vào Google Sheet (miễn phí, không cần máy chủ).
   Cách dùng (chi tiết: README, mục Form đăng ký tư vấn):
   1. Tạo một Google Sheet mới, đặt tên tab đầu là  Dang ky
   2. Tiện ích mở rộng › Apps Script, xóa mã mẫu, dán toàn bộ file này, Lưu.
   3. Triển khai › Tùy chọn triển khai mới › Loại: Ứng dụng web
      Thực thi với tư cách: Tôi · Người có quyền truy cập: Bất kỳ ai › Triển khai, cấp quyền.
   4. Chép đường dẫn .../exec vào src/noi-dung.js › leadForm.endpoint rồi build lại website.
   Muốn báo qua email mỗi khi có người đăng ký: điền NOTIFY_EMAIL bên dưới.
   ========================================================= */
var SHEET_NAME = 'Dang ky';
var NOTIFY_EMAIL = ''; // ví dụ 'tuvan@thetutors.edu.vn', để trống = không gửi email
var FIELDS = ['time', 'name', 'phone', 'kind', 'plan', 'promo', 'exam', 'course', 'goal', 'when', 'note', 'page', 'button', 'source', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid', 'landing', 'ref'];
var HEADERS = ['Thời gian', 'Họ tên', 'Số điện thoại', 'Loại', 'Gói chọn', 'Kỳ thi', 'Khóa', 'Bậc cần đạt', 'Dự kiến thi', 'Ghi chú', 'Trang', 'Nút bấm', 'Nguồn', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid', 'Trang vào đầu tiên', 'Trang giới thiệu'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    var p = (e && e.parameter) || {};
    if (p.website) return out({ ok: true }); // ô ẩn chống máy tự điền
    var phone = String(p.phone || '').replace(/\D/g, '');
    if (!/^0\d{9}$/.test(phone) || !String(p.name || '').trim()) return out({ ok: false, error: 'invalid' });
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) sh.appendRow(HEADERS);
    var row = FIELDS.map(function (k) {
      var v = k === 'phone' ? "'" + phone : String(p[k] || '').slice(0, 600);
      return /^[=+\-@]/.test(v) ? "'" + v : v; // không cho công thức chạy trong Sheet
    });
    row[0] = new Date();
    sh.appendRow(row);
    if (NOTIFY_EMAIL) MailApp.sendEmail(NOTIFY_EMAIL, 'Đăng ký tư vấn mới: ' + p.name, HEADERS.map(function (h, i) { return h + ': ' + row[i]; }).join('\n'));
    return out({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
