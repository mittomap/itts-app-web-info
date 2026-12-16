/* =========================================================
   BẢN CHÉP PHỤ, KHÔNG BẮT BUỘC (từ 16/12/2026): đăng ký tư vấn đã lưu vào database của web (thetutors.edu.vn/api,
   xem README mục "Máy chủ API") và xem, xử lý ở Quản trị web › Yêu cầu tư vấn. Mã này chỉ dùng khi muốn có thêm
   một bản chép trong Google Sheet: máy chủ chép từng lượt sang đây nếu Liên kết và form còn điền đường dẫn /exec;
   web cũng gửi thẳng đây khi máy chủ không trả lời.
   Nhận đăng ký từ website vào Google Sheet (miễn phí).
   Mã này gắn vào chính Sheet nhận đăng ký (Tiện ích mở rộng › Apps Script), ghi vào tab "Dang ky".
   Cách dùng:
   1. Mở Google Sheet nhận đăng ký › Tiện ích mở rộng › Apps Script.
   2. Xóa mã mẫu, dán toàn bộ file này, bấm Lưu.
   3. Triển khai › Tùy chọn triển khai mới › bánh răng › Ứng dụng web.
      Thực thi với tư cách: Tôi · Người có quyền truy cập: Bất kỳ ai › Triển khai › cấp quyền.
   4. Chép đường dẫn kết thúc bằng /exec, dán vào Quản trị web › Cài đặt › Liên kết và form, Lưu và xuất bản.
   Đổi sang Sheet khác: làm lại 4 bước trên ở Sheet mới rồi dán đường dẫn /exec mới vào admin.
   Sửa mã này sau khi đã triển khai: Triển khai › Quản lý triển khai › bút chì › Phiên bản: Phiên bản mới › Triển khai (giữ nguyên đường dẫn).
   Muốn báo qua email mỗi khi có người đăng ký: điền NOTIFY_EMAIL bên dưới.
   ADMIN_KEY và các action list / set / edit / del: Quản trị web KHÔNG dùng nữa (16/12/2026 chuyển sang database).
   Giữ lại để bản đã triển khai không lỗi; để trống ADMIN_KEY là tắt hẳn.
   Hỏi Mentor qua Zoom (chạy thử): cùng dự án Apps Script này có thêm file mentor.gs (lấy ở repo app: scripts/apps-script/mentor.gs).
   Cả dự án chỉ được có MỘT doGet và MỘT doPost (ở file này). Yêu cầu có action bắt đầu bằng "mentor_" được chuyển sang
   mentorRoute(e) trong mentor.gs, các yêu cầu khác (đăng ký, trang quản lý đăng ký) chạy như cũ.
   ========================================================= */
var SHEET_NAME = 'Dang ky';
var NOTIFY_EMAIL = '';
var ADMIN_KEY = ''; // mật khẩu cho trang quản lý đăng ký, ví dụ 'TT-2026-xyz' (ít nhất 8 ký tự)
var STATUS = ['Mới', 'Đã gọi', 'Hẹn gọi lại', 'Đã chốt', 'Không nghe máy', 'Không mua']; // ví dụ 'tuvan@thetutors.edu.vn', để trống = không gửi email
var FIELDS = ['time', 'name', 'phone', 'kind', 'plan', 'months', 'price', 'discount', 'promo', 'promoBad', 'owned', 'student', 'exam', 'course', 'goal', 'when', 'note', 'page', 'button', 'source', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid', 'landing', 'ref'];
var HEADERS = ['Thời gian', 'Họ tên', 'Số điện thoại', 'Loại', 'Gói chọn', 'Thời hạn', 'Giá', 'Lý do giảm', 'Mã giới thiệu', 'Mã nhập sai', 'Đã có khóa lẻ', 'Học viên The Tutors', 'Kỳ thi', 'Khóa', 'Bậc cần đạt', 'Dự kiến thi', 'Ghi chú', 'Trang', 'Nút bấm', 'Nguồn', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid', 'Trang vào đầu tiên', 'Trang giới thiệu'];

function doPost(e) {
  if (isMentor(e)) return mentorRoute(e); // Hỏi Mentor: xử lý ở file mentor.gs
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    var p = (e && e.parameter) || {};
    if (p.action) return admin(p);
    if (p.website) return out({ ok: true }); // ô ẩn chống máy tự điền
    var phone = String(p.phone || '').replace(/\D/g, '');
    if (!/^0\d{9}$/.test(phone) || !String(p.name || '').trim()) return out({ ok: false, error: 'invalid' });
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) { sh.appendRow(HEADERS.concat(['Xử lý', 'Ghi chú xử lý'])); sh.setFrozenRows(1); }
    else fixHeaders(sh);
    var row = FIELDS.map(function (k) {
      var v = k === 'phone' ? "'" + phone : String(p[k] || '').slice(0, 600);
      return /^[=+\-@]/.test(v) ? "'" + v : v; // không cho công thức chạy trong Sheet
    });
    row[0] = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm:ss'); // giờ Việt Nam, không theo múi giờ của Sheet
    sh.appendRow(row.concat(['Mới', '']));
    if (NOTIFY_EMAIL) MailApp.sendEmail(NOTIFY_EMAIL, 'Đăng ký tư vấn mới: ' + p.name, HEADERS.map(function (h, i) { return h + ': ' + row[i]; }).join('\n'));
    return out({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

/* Trang quản lý đăng ký (Quản trị web): action=list đọc danh sách; set đổi Xử lý / Ghi chú xử lý; edit sửa thông tin; del xóa dòng */
function admin(p) {
  if (!ADMIN_KEY || ADMIN_KEY.length < 8) return out({ ok: false, error: 'off' });
  if (String(p.key || '') !== ADMIN_KEY) { Utilities.sleep(1500); return out({ ok: false, error: 'key' }); }
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(SHEET_NAME);
  if (sh && sh.getLastRow() >= 1) fixHeaders(sh);
  if (!sh || sh.getLastRow() < 1) return out({ ok: true, head: [], rows: [], status: STATUS, sheet: ss.getUrl() });
  var nc = HEADERS.length + 2, cs = nc - 1, cn = nc;
  var EDIT = ['name', 'phone', 'kind', 'plan', 'promo', 'exam', 'course', 'goal', 'when', 'note'];
  var clean = function (v) { v = String(v).slice(0, 600); return /^[=+\-@]/.test(v) ? "'" + v : v; };
  if (p.action === 'set' || p.action === 'edit' || p.action === 'del') {
    var r = parseInt(p.row, 10); if (!(r >= 2 && r <= sh.getLastRow())) return out({ ok: false, error: 'row' });
    /* Dòng phải đúng là dòng trang quản lý đang xem (thời gian + SĐT), tránh sửa nhầm khi Sheet vừa thêm hoặc xóa dòng */
    var cur = sh.getRange(r, 1, 1, 3).getDisplayValues()[0];
    if (String(p.check || '') !== cur[0] + '|' + cur[2]) return out({ ok: false, error: 'moved' });
    if (p.action === 'del') { sh.deleteRow(r); return out({ ok: true }); }
    if (p.status != null && p.status !== '') { if (STATUS.indexOf(p.status) < 0) return out({ ok: false, error: 'status' }); sh.getRange(r, cs).setValue(p.status); }
    if (p.handled != null) sh.getRange(r, cn).setValue(clean(String(p.handled).slice(0, 500)));
    if (p.action === 'edit') EDIT.forEach(function (k) {
      if (p['f_' + k] == null) return;
      var v = String(p['f_' + k]);
      if (k === 'phone') { v = v.replace(/\D/g, ''); if (!/^0\d{9}$/.test(v)) return; v = "'" + v; } else v = clean(v);
      sh.getRange(r, FIELDS.indexOf(k) + 1).setValue(v);
    });
    return out({ ok: true });
  }
  var last = sh.getLastRow(), from = Math.max(2, last - 999), vals = last >= 2 ? sh.getRange(from, 1, last - from + 1, nc).getDisplayValues() : [];
  var rows = vals.map(function (v, i) { return { row: from + i, v: v }; }).reverse();
  return out({ ok: true, head: sh.getRange(1, 1, 1, nc).getDisplayValues()[0], fields: FIELDS.concat(['status', 'handled']), rows: rows, status: STATUS, sheet: ss.getUrl() });
}

/* Sheet tạo từ bản mã cũ (ít cột hơn): chèn các cột mới vào đúng chỗ, dữ liệu cũ giữ nguyên và để trống ở cột mới */
function fixHeaders(sh) {
  var want = HEADERS.concat(['Xử lý', 'Ghi chú xử lý']);
  var have = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getDisplayValues()[0];
  if (have.slice(0, want.length).join('|') === want.join('|')) return;
  for (var i = 0; i < want.length; i++) {
    var cur = String(sh.getRange(1, i + 1).getDisplayValue());
    if (cur === want[i]) continue;
    if (have.indexOf(want[i]) >= 0 && cur) break; // thứ tự cột đã bị sửa tay: không tự chèn để tránh lệch
    if (cur) sh.insertColumnBefore(i + 1);
    sh.getRange(1, i + 1).setValue(want[i]);
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/* Mở đường dẫn /exec trên trình duyệt để kiểm tra: thấy {"ok":true,"sheet":"...","v":"2026-12-15","admin":true} là đúng bản mới và đã đặt ADMIN_KEY */
function doGet(e) {
  if (isMentor(e)) return mentorRoute(e);
  return out({ ok: true, sheet: SpreadsheetApp.getActiveSpreadsheet().getName(), v: '2026-12-15', admin: ADMIN_KEY.length >= 8 }); // v = bản mã; admin = đã đặt ADMIN_KEY hợp lệ
}

/* Yêu cầu của Hỏi Mentor (app gửi action mentor_...). Chưa thêm file mentor.gs thì trả lỗi rõ ràng, không làm hỏng phần đăng ký */
function isMentor(e) {
  var a = String(((e && e.parameter) || {}).action || '');
  if (a.indexOf('mentor_') !== 0) return false;
  if (typeof mentorRoute !== 'function') throw new Error('Chưa thêm file mentor.gs vào dự án Apps Script');
  return true;
}
