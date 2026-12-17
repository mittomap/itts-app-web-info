# Ảnh tải lên từ Quản trị web (17/12/2026)

Mọi ô ảnh trong Quản trị web có nút **Tải ảnh lên** và **Ảnh đã tải**; không còn ảnh nào phải sửa repo mới đổi được.

## Ô nào có nút tải ảnh

| Ô | Ở đâu trong Quản trị web | Cỡ tự xử lý (`UPK` trong `assets/admin/admin.js`) |
|---|---|---|
| Logo (`settings.logo`) | Cài đặt › Menu và chân trang › Logo và biểu tượng tab | thu nhỏ còn tối đa 800px, giữ tỉ lệ, PNG nền trong giữ nền trong |
| Biểu tượng tab (`settings.favicon`) | cùng thẻ trên | cắt vuông 512 × 512 PNG (dùng cho favicon và apple-touch-icon) |
| Ảnh khi chia sẻ link (`home.ogImage`, `exams.<VSTEP/APTIS>.ogImage`, `landings[i].ogImage`) | Thẻ Chia sẻ link của Trang chủ, Trang VSTEP/APTIS, từng landing | cắt đúng 1200 × 630 JPG; để trống thì dùng ảnh tự tạo `assets/img/og-*.jpg` (chữ trên ảnh sửa ngay trong thẻ đó, có ô xem trước; README mục Khung chia sẻ link) |
| Ảnh khối, ảnh điện thoại ở phần đầu trang, ảnh Học từng bước, ảnh thẻ Mentor, ảnh landing | các trang khối tương ứng (ô chọn ảnh app có thêm "Ảnh đã tải lên") | tối đa 1600px (ảnh điện thoại 1000px) |
| Ảnh thẻ cảm nhận học viên (`reviews[i].photo`) | Khối uy tín & hỏi đáp › Cảm nhận học viên | 1200 × 750 |

Trang **Cài đặt › Thư viện ảnh** liệt kê mọi ảnh đã tải (cỡ, dung lượng, người tải, nhãn *Đang dùng*), có nút tải thêm ảnh vào thư viện và nút Xóa (ảnh đang dùng ở bản nháp hoặc bản đã xuất bản thì máy chủ không cho xóa). Hộp **Ảnh đã tải** ở từng ô chỉ để chọn (có nút Tải ảnh mới, không có nút Xóa). Chọn ảnh lệch cỡ cho ô có cỡ cố định (biểu tượng tab, ảnh chia sẻ, ảnh học viên) thì admin tự cắt lại thành ảnh mới đúng cỡ, ảnh gốc giữ nguyên. Ảnh gốc nhỏ hơn cỡ cần thì vẫn phóng cho đủ cỡ (thẻ `og:image` luôn ghi 1200 × 630) và báo có thể hơi mờ.

## Đường đi của một ảnh

1. **Trình duyệt** (`shrink()` trong admin.js): chỉ nhận JPG, PNG, WebP (không nhận SVG vì SVG chạy được mã; không nhận GIF, HEIC), tối đa 25 MB; vẽ lại qua canvas (bỏ luôn dữ liệu EXIF, vị trí GPS), thu nhỏ hoặc cắt theo bảng trên, nén WebP (máy không hỗ trợ thì JPG/PNG), hạ chất lượng dần cho tới dưới 1,9 MB.
2. **Máy chủ** `POST /api/images` (vai trò Quản trị, Soạn nội dung): nhận data URL, kiểm lại loại bằng byte đầu file (không tin phần mở rộng), tối đa 2 MB; tên file = 20 ký tự đầu mã sha256 của nội dung (ảnh trùng không lưu hai lần); lưu vào bảng `web_images` (`server/migrations/004_anh.sql`), ghi nhật ký `image.add`.
3. **Ô ảnh** nhận đường dẫn `assets/img/up/<mã>.<webp|png|jpg>`; khung xem trước hiện ngay. Bấm *Lưu thay đổi* rồi *Xuất bản* như mọi chữ khác.
4. **Trước khi workflow kịp chép**: `vercel.json` có rewrite `/assets/img/up/:f` → máy chủ (`/api/__anh`) trả ảnh từ database (chỉ khi chưa có file tĩnh), kèm cache 1 năm `immutable` và CSP `default-src 'none'`.
5. **Khi xuất bản**: `scripts/lay-noi-dung.js` (workflow `dong-bo-app.yml`) kéo bản xuất bản về `src/noi-dung.json`, đồng thời chép mọi ảnh tải lên mà bản đó dùng ra `assets/img/up/` và commit vào main. Từ đó ảnh là file tĩnh (Vercel CDN và bản dự phòng GitHub Pages đều có), database chỉ còn là kho gốc.

Chép tay ảnh đang dùng về máy dev: `URL_DATABASE=postgres://... node scripts/lay-noi-dung.js --anh`.

## Bảo mật, giới hạn

- Không phụ thuộc dịch vụ ngoài (không S3, không Vercel Blob): ảnh nằm trong Postgres sẵn có. Ảnh đã nén thường 20 đến 300 KB; 500 ảnh cũng chỉ khoảng 100 MB của 0,5 GB gói miễn phí Neon. Báo cáo sức khỏe hằng ngày có đo dung lượng.
- CSP trang công khai đã cho `img-src 'self' data: blob: https:`; ảnh tải lên cùng tên miền nên không phải mở thêm gì. Trang quản trị `connect-src 'self'` đủ để gửi ảnh.
- Đường dẫn công khai chỉ khớp `^[0-9a-f]{20}\.(webp|png|jpg)$`; sai là 404. Ảnh trả về có `X-Content-Type-Options: nosniff`.
- Xóa ảnh: chỉ khi không còn trong bản nháp và bản xuất bản mới nhất. File đã chép vào `assets/img/up/` thì nằm lại trong repo (lịch sử git), không ảnh hưởng gì.

## Việc dev còn có thể làm

- Dọn `assets/img/up/`: file không còn trang nào dùng thì xóa bớt (hiện để nguyên, mỗi file nhỏ).
- Ảnh tải lên vào thư viện ngay cả khi không bấm Lưu; ảnh thừa xóa tay ở Thư viện ảnh (chưa có dọn tự động).
- Danh sách thư viện hiện 500 ảnh mới nhất (chưa phân trang).
- Cắt ảnh theo vùng người dùng chọn (hiện cắt ở giữa ảnh cho ảnh chia sẻ, biểu tượng tab, ảnh học viên).
