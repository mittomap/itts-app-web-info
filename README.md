# Website giới thiệu app ITTs

Trang tĩnh giới thiệu **app tự học tiếng Anh ITTs của The Tutors** (khóa VSTEP và APTIS), dùng để chạy quảng cáo và lên Google. Không có backend: mọi trang là HTML dựng sẵn, đăng bằng GitHub Pages.

- Trang chủ chung: `/`
- Trang đích VSTEP: `/vstep/`
- Trang đích APTIS: `/aptis/`
- Chính sách bảo mật: `/chinh-sach-bao-mat/`

Địa chỉ hiện tại: https://mittomap.github.io/itts-app-web-info/

## Web luôn đi theo app

Website lấy dữ liệu và ảnh từ **nhánh `main` của repo [ITTs-Appweb](https://github.com/mittomap/ITTs-Appweb)** (bản app đã chốt), không lấy từ nhánh đang làm dở.

| Thứ trên web | Lấy từ đâu trong app |
|---|---|
| Tên khóa, số buổi, số phút mỗi buổi | `A.COURSES`, lộ trình buổi `A.SYLLABUS`, `A.lessonMins` |
| Số đề luyện tập, đề thi thử theo kỳ thi | `A.PRACTICE`, `A.MOCKS` |
| Bảng cấu trúc đề VSTEP, APTIS | admin › Thông tin kỳ thi (`VSTEP_FORMAT`, `APTIS_FORMAT`) |
| Giá gói App Tự học 6 / 12 tháng | admin › Gói & giá (`APP_PLANS`, bỏ gói có Mentor) |
| Hotline, email, website, 5 cơ sở | admin › Cài đặt app › Thông tin trung tâm (`CONTACT`) |
| Ba bé: tên, tính cách, câu thoại, màu nhấn, hình | admin › Bạn đồng hành (`BUDDIES`, `A.buddyArt`, `A.accentSet`) |
| Họa tiết nền theo bé | CSS app (`html[data-bd=…]{--bdm:…}`) |
| Bộ line icon | `A.icon` |
| 12 ảnh máy tính + 12 ảnh điện thoại | chụp thật từ app (tài khoản mẫu), ẩn nút sửa trực tiếp và link quản trị |

**Tự động:** GitHub Actions (`.github/workflows/dong-bo-app.yml`) chạy mỗi sáng 8:00 giờ Việt Nam. Nếu `main` của app có commit mới, nó lấy lại dữ liệu, chụp lại ảnh, tạo lại ảnh chia sẻ, dựng lại trang, lưu vào `main` của repo này và đăng lên Pages. Muốn cập nhật ngay: tab **Actions › Đồng bộ với app › Run workflow** (tick “Chụp lại ảnh” nếu cần chụp lại dù app không đổi).

**Chạy tay trên máy** (cần Node 18+, Python 3 + Pillow, Playwright có Chromium), đặt hai repo cạnh nhau:

```bash
node scripts/sync-from-app.js ../ITTs-Appweb   # dữ liệu + ảnh (thêm --chi-du-lieu nếu không cần chụp ảnh)
node scripts/og-image.js                         # ảnh chia sẻ 1200x630 cho Facebook, Zalo
node scripts/build.js                            # dựng các trang HTML, sitemap, robots
python3 -m http.server 8000                      # xem thử ở http://localhost:8000
```

Khi app thêm màn hình hay tính năng đáng khoe: thêm dòng vào `SHOTS` trong `scripts/sync-from-app.js` và thêm khối giới thiệu trong `scripts/build.js`.

## Sửa nội dung

| Muốn sửa | Sửa ở |
|---|---|
| Giá, khóa, liên hệ, bé, cấu trúc đề | **Sửa trong admin app**, web tự theo (không sửa ở đây) |
| Lời giới thiệu từng khóa, quyền lợi từng gói, ghi chú học phí, hỏi đáp | `src/noi-dung.js` |
| Đường dẫn app, tên miền web, link Zalo | `src/noi-dung.js` (`appUrl`, `siteUrl`, `zalo`) |
| Mã quảng cáo (GA4, Google Ads, Meta Pixel, TikTok Pixel) | `src/noi-dung.js` › `analytics` |
| Bố cục, chữ các khối tính năng | `scripts/build.js` |
| Màu, khoảng cách | `assets/css/site.css` (giữ đúng bộ màu app) |

Không sửa tay `index.html`, `vstep/`, `aptis/`, `chinh-sach-bao-mat/`, `404.html`, `sitemap.xml`, `src/app-data.json`: chúng được tạo lại mỗi lần build hoặc đồng bộ.

## Nguyên tắc nội dung

Rút ra từ bản đánh giá landing cũ:

- Chỉ nói tính năng **app đang có thật**. Không hứa khóa C1, Mentor có sẵn, giáo viên chấm bài, cam kết đậu hay “trọn đời”.
- Viết, Nói trong app là **tự đánh giá**; câu hỏi gửi giáo viên chưa đi tới đâu nên không quảng cáo tính năng Hỏi giáo viên.
- Nhà tiên tri (tỷ lệ đậu) luôn ghi là ước tính để tham khảo.
- Không dùng logo của đơn vị tổ chức thi. Chân trang ghi rõ trung tâm không phải đơn vị tổ chức thi, đề trong app không phải đề chính thức.
- App chưa có thanh toán thật nên mọi nút đăng ký dẫn tới **Zalo / hotline** của trung tâm; nút “xem thử” mở đúng trang khóa trong app.
- Lời giới thiệu khóa trên web viết riêng, không chép câu giới thiệu trong app (trong app còn câu “chữa 1-1”, “đề mẫu chính thức của Hội đồng Anh”). Ảnh chụp cũng tránh trang chi tiết khóa vì lý do này.

## Thiết kế

Đồng bộ với app: font Lexend, nền `#F2F3F6`, thẻ trắng bo 16px, nút `.btn.b-r` nền nhạt viền màu nhấn, thanh chọn dạng viên `.sh-seg`, nhãn `.tag`, lời bé `.bd-bub`, line icon nét 2 của app, khung chào có họa tiết theo bé. Chọn bé ở mục Bạn đồng hành thì màu nhấn cả trang đổi theo bé (giống app, lưu ở `localStorage['itts-web-bd']`). Trên điện thoại có thanh Gọi / Nhắn Zalo dính đáy, trang chừa sẵn khoảng trống để thanh không che nội dung.

## SEO và quảng cáo

Đã có:

- HTML dựng sẵn, đọc được khi tắt JavaScript; mỗi trang một `title`, `description`, `canonical`, một `h1`, đường dẫn tiếng Việt không dấu.
- Dữ liệu cấu trúc schema.org: `EducationalOrganization` (5 cơ sở, hotline), `WebSite`, `Course` cho từng khóa kèm giá, `FAQPage`, `BreadcrumbList`.
- Open Graph + ảnh chia sẻ riêng từng trang (`assets/img/og-*.jpg`), `sitemap.xml`, `robots.txt`, trang 404 `noindex`.
- Ảnh webp có sẵn kích thước, tải lười ngoài màn hình đầu; font `display=swap`; không thư viện JS.
- Nút liên hệ / mở app có `data-track`: khi điền mã trong `analytics`, trang tự ghi sự kiện `generate_lead` (GA4), chuyển đổi Google Ads, `Contact` (Meta, TikTok). Tham số `utm_*`, `gclid`, `fbclid` được giữ khi mở app.

Việc cần làm để SEO tốt hơn:

1. **Gắn tên miền riêng** (ví dụ `app.ieltsthetutors.edu.vn`): thêm file `CNAME` chứa tên miền vào gốc repo, trỏ DNS CNAME về `mittomap.github.io`, bật “Enforce HTTPS” trong Settings › Pages, rồi đổi `siteUrl` trong `src/noi-dung.js` và build lại. Trên địa chỉ `github.io/itts-app-web-info/` hiện tại, `robots.txt` không nằm ở gốc tên miền nên Google bỏ qua; với tên miền riêng thì có hiệu lực.
2. Thêm trang vào **Google Search Console**, gửi `sitemap.xml`.
3. Khi chạy quảng cáo có gắn mã đo lường, kiểm tra lại mục 1 của Chính sách bảo mật (trang tự ghi tên công cụ đang dùng).
