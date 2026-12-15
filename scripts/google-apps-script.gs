/* =========================================================
   Nhận đăng ký từ website vào Google Sheet (miễn phí, không cần máy chủ).
   Mã này gắn vào chính Sheet nhận đăng ký (Tiện ích mở rộng › Apps Script), ghi vào tab "Dang ky".
   Cách dùng:
   1. Mở Google Sheet nhận đăng ký › Tiện ích mở rộng › Apps Script.
   2. Xóa mã mẫu, dán toàn bộ file này, bấm Lưu.
   3. Triển khai › Tùy chọn triển khai mới › bánh răng › Ứng dụng web.
      Thực thi với tư cách: Tôi · Người có quyền truy cập: Bất kỳ ai › Triển khai › cấp quyền.
   4. Chép đường dẫn kết thúc bằng /exec, dán vào Quản trị web › Cài đặt › Nơi nhận form, Lưu và xuất bản.
   Đổi sang Sheet khác: làm lại 4 bước trên ở Sheet mới rồi dán đường dẫn /exec mới vào admin.
   Sửa mã này sau khi đã triển khai: Triển khai › Quản lý triển khai › bút chì › Phiên bản: Phiên bản mới › Triển khai (giữ nguyên đường dẫn).
   Muốn báo qua email mỗi khi có người đăng ký: điền NOTIFY_EMAIL bên dưới.
   ========================================================= */
var SHEET_NAME = 'Dang ky';
var NOTIFY_EMAIL = ''; // ví dụ 'tuvan@thetutors.edu.vn', để trống = không gửi email
var FIELDS = ['time', 'name', 'phone', 'kind', 'plan', 'promo', 'exam', 'course', 'goal', 'when', 'note', 'page', 'button', 'source', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid', 'landing', 'ref'];
var HEADERS = ['Thời gian', 'Họ tên', 'Số điện thoại', 'Loại', 'Gói chọn', 'Mã giới thiệu', 'Kỳ thi', 'Khóa', 'Bậc cần đạt', 'Dự kiến thi', 'Ghi chú', 'Trang', 'Nút bấm', 'Nguồn', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid', 'Trang vào đầu tiên', 'Trang giới thiệu'];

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
    if (sh.getLastRow() === 0) { sh.appendRow(HEADERS.concat(['Xử lý'])); sh.setFrozenRows(1); }
    var row = FIELDS.map(function (k) {
      var v = k === 'phone' ? "'" + phone : String(p[k] || '').slice(0, 600);
      return /^[=+\-@]/.test(v) ? "'" + v : v; // không cho công thức chạy trong Sheet
    });
    row[0] = new Date();
    sh.appendRow(row.concat(['Mới']));
    if (NOTIFY_EMAIL) MailApp.sendEmail(NOTIFY_EMAIL, 'Đăng ký tư vấn mới: ' + p.name, HEADERS.map(function (h, i) { return h + ': ' + row[i]; }).join('\n'));
    return out({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/* Mở đường dẫn /exec trên trình duyệt để kiểm tra: thấy {"ok":true,"sheet":"..."} là đã chạy */
function doGet() {
  return out({ ok: true, sheet: SpreadsheetApp.getActiveSpreadsheet().getName() });
}
