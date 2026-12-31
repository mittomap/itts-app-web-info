# 00. Sơ đồ tri thức: repo WEB GIỚI THIỆU (itts-app-web-info)

> Phạm vi: **[web]** = web giới thiệu thetutors.edu.vn + Quản trị web + máy chủ `/api`. Repo `mittomap/itts-app-web-info` (công khai).
> App học, admin app (`admin.html`), Cổng Mentor nằm ở repo khác: `mittomap/itts-appweb` (có `docs/00-so-do-tri-thuc.md` riêng).
> Từ 22/12/2026 sơ đồ chia theo luồng: file này chỉ để **chọn luồng**, chi tiết ở `docs/luong/`. Lần đẩy nào cũng chạy `node scripts/so-do-test.js --doi` rồi đọc lại dòng nó chỉ ra; dòng nào còn tả kiểu cũ thì sửa cùng lần đẩy.

## 1. Cách đọc (tiết kiệm token)

1. Tìm việc ở mục 2, mở **đúng một** file luồng. Việc chạm hai luồng thì mở hai file, không mở hết.
2. Sửa file có tên ở mục 3 thì đọc luật ở đó trước.
3. README, `render.js`, `site.js`, `admin.js`, `noi-dung.json` rất dài: `grep -n` tên hàm, tên mục rồi đọc đoạn quanh đó.
4. Không tìm thấy trong file luồng thì `grep`, rồi ghi thêm vào file luồng.
5. Sửa xong muốn biết còn chỗ nào phải theo: bảng đầu `docs/checklist-dong-bo.md` (`--doi` in sẵn các hàng đụng tới).

## 2. Chọn luồng

| Việc nói tới | Mở |
|---|---|
| Nội dung trang chủ, trang kỳ thi (VSTEP, APTIS, TOEIC), học phí, cách bán, **form Tư vấn lộ trình, lời khuyên chọn gói**, Mentor, Giáo viên 1-1, popup đăng ký, học thử, hỏi đáp, landing | `docs/luong/trang-ban-hang.md` |
| Trang nội bộ chỉ người có link xem: `/ban-duyet/` (bản chờ giám đốc duyệt), `/ban-gia/` (bảng giá cho nhóm bán hàng) | `docs/luong/trang-ban-hang.md` mục Trang bản duyệt |
| Lấy khóa, giá, ảnh, clip từ app; build, đăng Vercel, workflow, tên miền | `docs/luong/dong-bo-app.md` |
| **Video giới thiệu** (tự quay lại khi app đổi): thêm video, sửa cảnh, câu phụ đề, đặt ở trang nào | `docs/video.md` |
| Quản trị web, đăng nhập, xuất bản, `/api`, database, Yêu cầu tư vấn, ảnh tải lên, bảo mật | `docs/luong/quan-tri-may-chu.md` |
| **[afi]** Tài trợ thành viên: đã về app (repo app `docs/luong/afi.md`); web chỉ chuyển link, QR cũ sang app | `docs/luong/tai-tro.md` |
| **7 trang chính sách** (điều khoản, bảo mật, hoàn tiền...), hợp đồng trong app; ý nào nằm ở đâu | `docs/chinh-sach.md` |
| SEO, ảnh chia sẻ link, GTM, GA4, Search Console, fanpage | `docs/luong/seo-do-luong-fanpage.md` |
| **Web, Quản trị web có những trang nào, ai xem** | `docs/so-do-trang.md` (máy dựng, `scripts/so-do-trang.js`); app: file cùng tên ở repo app |
| **Trước khi báo xong mọi việc** | `docs/checklist-dong-bo.md` |

Đồng bộ web theo cách bán mới của app thường cần hai file: `trang-ban-hang.md` và `dong-bo-app.md`.

## 3. File nhiều luồng cùng sửa

Kéo `main` ngay trước khi sửa và trước khi đẩy; commit nhỏ; không sắp xếp lại hay đổi định dạng cả file.

| File chung | Luật |
|---|---|
| `assets/js/goal-calc.js`, `assets/js/ngat-dong.js`, `assets/js/o-chon.js` | CHÉP NGUYÊN từ app khi đồng bộ: sai thì sửa ở app |
| `src/noi-dung.json` | Quản trị web cũng ghi vào `main`: kéo trước, chỉ sửa đúng khóa cần, không ghi lại cả file bằng công cụ đổi định dạng |
| `scripts/render.js`, `assets/js/site.js`, `assets/css/site.css` | Khối mới là hàm riêng, chữ lấy từ `noi-dung.json`; chỉ thêm một chỗ gọi trong `home` / `examPage` |
| `assets/admin/admin.js` | Thêm ô cạnh ô cùng khối, không đổi `id` mục cũ |
| `src/do-luong.json` | Thêm nút, form thì thêm sự kiện trong cùng lần đẩy (`kiem-tra.js` chặn nếu lệch) |
| `src/app-data.json`, `assets/admin/admin.css`, ảnh app, clip, `src/video.json`, mọi trang HTML | SINH RA: xung đột thì lấy bản nào cũng được rồi chạy lại script đồng bộ / `build.js` |

## 4. Kiến trúc trong 6 dòng

- Trang công khai là HTML tĩnh dựng sẵn: `scripts/build.js` gọi hàm thuần `render(C, D, env)` trong `scripts/render.js` với `C` = `src/noi-dung.json` (chữ của web) và `D` = `src/app-data.json` (dữ liệu lấy từ app).
- Tương tác phía người xem (học thử, tư vấn lộ trình, popup đăng ký, Early bird, hỏi đáp...): một file `assets/js/site.js`. Kiểu: `assets/css/site.css`.
- Máy chủ: `api/index.js` (hàm Vercel) → `server/app.js` (mọi route `/api/*` và trang quản trị ở đường dẫn bí mật), `server/db.js`, bảng ở `server/migrations/*.sql` (chỉ bảng `web_*`, database dùng chung với dev).
- Quản trị web: mã nguồn `assets/admin/admin.js` + `web-admin.css` + `admin.css` (chép từ app) + `canh-gac.js`; `build.js` gói thành `quan-tri/` (`trang.js`, `trang.css`, `render.js`, `du-lieu.js`, `index.html`). Xem trước = chạy `render.js` ngay trong trình duyệt.
- Đăng: `vercel.json` (`npm run build && node scripts/dong-goi.js public`); `dong-goi.js` chỉ chép trang công khai, thu gọn, bỏ chú thích; trang quản trị do máy chủ trả.
- Xuất bản từ Quản trị web: nháp / bản xuất bản nằm trong database → máy chủ gọi GitHub chạy ngay `dong-bo-app.yml` (`triggerBuild` trong `server/app.js`, secret `GH_DISPATCH_TOKEN`; dự phòng: lịch `xuat-ban.yml`) → kéo về `src/noi-dung.json` (`scripts/lay-noi-dung.js`), commit vào `main`, dựng, kiểm, đăng.

## 5. Liên kết web ↔ app, và trùng tên

- Dữ liệu chảy **app → web** qua bản **đã build** của app. Giá, khóa, Early bird, liên hệ, bé sửa ở **admin app**, không sửa `src/app-data.json`. Chi tiết: `docs/luong/dong-bo-app.md`.
- **Tài trợ thành viên** nằm trọn ở app từ 31/12/2026; link `/thanh-vien-dac-biet/` trên web tự chuyển sang app (`docs/luong/tai-tro.md`).
- Trùng tên, đừng nhầm: "Yêu cầu tư vấn" (Quản trị web: bảng `web_leads`; admin app: `A.consults()` lưu trên máy), "Tổng quan", "Sửa trực tiếp", "Early bird" có ở cả hai admin; file `admin.js`, `admin.css` có ở cả hai repo.

## 6. Ngoài repo

- Nơi chạy: https://thetutors.edu.vn (Vercel), dự phòng https://mittomap.github.io/itts-app-web-info/. Quản trị web: đường dẫn bí mật (`docs/bao-mat.md` nói cách tìm lại), không ghi vào repo.
- Ảnh audit, báo cáo web: `/mnt/project-files/audit-web-gioi-thieu/`, `/mnt/project-files/web-gioi-thieu/`, `/mnt/project-files/landing-quang-cao/`. Bảng theo dõi: `/mnt/project-files/bang-theo-doi/`.
- Fanpage ([page]) không có repo riêng; danh sách việc kèm theo của fanpage ở `docs/checklist-dong-bo.md` mục C và script chỉ đọc `scripts/kiem-tra-fanpage.js` nằm ở repo này.
