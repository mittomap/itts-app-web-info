# [afi] Tài trợ thành viên: đã chuyển về app

Từ 31/12/2026 anh cho chuyển toàn bộ về app: trang nhập mã, trang trưởng nhóm, quản lý trong admin app, danh sách mã. Đọc **repo app `docs/luong/afi.md`**.

Web chỉ còn hai việc:

| File | Việc |
|---|---|
| `scripts/tai-tro-link.js` | Link, QR đã phát trỏ vào web (`/thanh-vien-dac-biet`, `/thanh-vien-dac-biet/TV-...`, `/truong-nhom`) chuyển thẳng sang cùng trang ở app, giữ nguyên mã. `build.js` ghi vào `vercel.json` theo Địa chỉ app học (Quản trị web › Cài đặt chung): app đổi địa chỉ thì link cũ đi theo. **Không gỡ**, voucher in ra vẫn còn trong tay người nhận |
| `server/tai-tro.js` | `POST /api/tai-tro`: đưa tiếp yêu cầu của trang, app mở từ trước sang máy chủ app. Bản app nào cũng đã gọi thẳng máy chủ app thì gỡ được |

Bảng `web_tt_*` (`server/migrations/006_tai-tro.sql`) giữ làm bản lưu trước ngày chuyển: không đọc, không ghi, không xóa khi anh chưa bảo.
