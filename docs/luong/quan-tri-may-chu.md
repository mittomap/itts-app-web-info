# Luồng Quản trị web, máy chủ, bảo mật

> Luồng của repo [web]. Bảng chọn luồng, file dùng chung: `docs/00-so-do-tri-thuc.md`. Đổi file, hàm chính của luồng thì sửa file này cùng lần đẩy. Repo CÔNG KHAI: không ghi bí mật.

Trang quản trị của web (đường dẫn bí mật), `/api`, database, đăng nhập, form lưu về. **Không phải** admin app.

## File

| Đường dẫn | Lo việc gì |
|---|---|
| `assets/admin/` | Mã nguồn Quản trị web (`admin.js` là CỦA WEB, khác `src/admin/admin.js` của app; chỉ `admin.css` là chép từ app) |
| `server/` | `app.js` (API + `ADMIN_FILES` trang quản trị), `db.js`, `migrate.js`, `migrations/` (001 quản trị web, 002 báo email, 003 bảo mật, 004 ảnh tải lên, 005 xuất bản theo ngày, 007 ý kiến trang bản duyệt) |
| `scripts/api-test.js`, `scripts/api-dev.js` | Kiểm thử API trên Postgres trống; chạy API + web trên máy dev |
| `scripts/google-apps-script.gs` | Mã nhận form chép sang Google Sheet (bản chép phụ). Workflow `apps-script.yml` của **repo app** đẩy file này lên Apps Script (mỗi sáng 8:15 giờ VN hoặc bấm tay ở repo app; đẩy repo web không tự kích hoạt) |
| `scripts/kiem-tra-web-that.js` | Sau khi đăng: mở Quản trị web trên tên miền thật, có lượt giả lập chặn quảng cáo |
| `assets/img/up/` | Ảnh tải lên từ Quản trị web, `lay-noi-dung.js` chép ra khi xuất bản (tên = mã sha256). Xem `docs/anh-tai-len.md` |

Mục mới trong Quản trị web: một dòng trong danh sách `{ g: ..., id: ..., name: ... }` ở `assets/admin/admin.js` (`grep -n "{ g: '" assets/admin/admin.js`).

## Việc gì sửa ở đâu

| Muốn đổi | Sửa ở |
|---|---|
| Tài trợ thành viên (đã về app, chỉ đưa tiếp yêu cầu cũ) | `server/tai-tro.js`, `docs/luong/tai-tro.md` |
| Lưu form, đăng nhập, tài khoản, xuất bản, Yêu cầu tư vấn (bảng `web_leads`) | `server/app.js`; bảng mới: thêm `server/migrations/00N_*.sql` (tên bảng bắt buộc tiền tố `web_`), thêm tên vào `LEAK` trong `scripts/dong-goi.js`, cập nhật bảng trong README mục "Máy chủ API" |
| Gửi sự kiện cho Facebook từ máy chủ (Conversions API) | `server/meta.js`, `fbLead`, `fbBao` trong `server/app.js`; docs/do-luong.md |
| Menu và trang của Quản trị web | `assets/admin/admin.js` (`web-admin.css` cho kiểu riêng; hình và màu từng nhóm menu: `GIC`, `GMAU`, `GCON`, mỗi nhóm một màu, mỗi mục con một màu, hình ở `icon` không trùng trong cùng nhóm; docs/10 mục 67 repo app) |

## Docs

| Loại việc | Đọc |
|---|---|
| Quản trị web, Sửa trực tiếp, xuất bản, vai trò | README "Sửa nội dung: Quản trị web" |
| API, bảng, bảo mật | README "Máy chủ API", `docs/bao-mat.md` |
| Tải ảnh lên (logo, biểu tượng tab, ảnh chia sẻ, ảnh khối, Thư viện ảnh, bảng `web_images`) | `docs/anh-tai-len.md` |

Kiểm: `api-test.js` trên Postgres trống khi sửa `server/`; `kiem-tra.js` (khung xem trước, kiểu dáng `qt-`).
