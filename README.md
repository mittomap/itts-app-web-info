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
| 10 ảnh máy tính + 10 ảnh điện thoại | chụp thật từ app (tài khoản mẫu), ẩn nút sửa trực tiếp và link quản trị |
| 4 clip thao tác (học một buổi, đọc hiểu, sổ câu sai) | quay thật trong app bằng `scripts/record-clips.js` (cần ffmpeg) |
| Bài Làm thử trên web | bài đọc mẫu của app (`A.PRACTICE`, câu hỏi, đáp án, giải thích, mẹo, đoạn chứa đáp án) |
| 6 module mua thêm, danh hiệu | `A.MODULES`, `A.COURSE_TITLES` |
| Early bird: bật/tắt, giờ bắt đầu, số giờ, giá, chữ trên dải | admin › Gói & giá › Early bird (`A.EARLY`) |
| Bảng quy đổi điểm VSTEP, điểm XP mỗi câu | `A.VSTEP_LEVELS`, `A.xpRule` (admin › Cài đặt app) |

**Tự động:** GitHub Actions (`.github/workflows/dong-bo-app.yml`) chạy mỗi sáng 8:00 giờ Việt Nam. Nếu `main` của app có commit mới, nó lấy lại dữ liệu, chụp lại ảnh, tạo lại ảnh chia sẻ, dựng lại trang, lưu vào `main` của repo này và đăng lên Pages. Muốn cập nhật ngay: tab **Actions › Đồng bộ với app › Run workflow** (tick “Chụp lại ảnh” nếu cần chụp lại dù app không đổi).

**Chạy tay trên máy** (cần Node 18+ và Playwright có Chromium), đặt hai repo cạnh nhau:

```bash
node scripts/sync-from-app.js ../ITTs-Appweb   # dữ liệu + ảnh (thêm --chi-du-lieu nếu không cần chụp ảnh)
node scripts/og-image.js                         # ảnh chia sẻ 1200x630 cho Facebook, Zalo
node scripts/record-clips.js ../ITTs-Appweb     # quay lại 4 clip thao tác (cần ffmpeg; thêm tên clip để quay một clip)
node scripts/build.js                            # dựng các trang HTML, sitemap, robots
python3 -m http.server 8000                      # xem thử ở http://localhost:8000
```

Khi app thêm màn hình hay tính năng đáng khoe: thêm dòng vào `SHOTS` trong `scripts/sync-from-app.js` và thêm khối giới thiệu trong `scripts/build.js`.

## Phần tương tác trên trang

Website vẫn là web tĩnh (không có máy chủ), mọi tính năng dưới đây chạy ngay trên trình duyệt người xem (`assets/js/site.js`):

- **Xem app chạy**: clip quay thật, tự chạy khi cuộn tới, xem hết một clip tự sang tab sau. Máy bật giảm chuyển động thì không tự chạy.
- **Làm thử**: bài đọc thật của app, chấm đúng sai, tô sáng đoạn chứa đáp án, bé đồng hành nói và giải thích, cộng XP như app.
- **Lập lộ trình thử**: chọn kỳ thi, trình độ, bậc cần đạt, ngày thi, phút học mỗi ngày; tính khóa nên học, số buổi, số tuần, kịp hay không và học phí tham khảo từ đúng số buổi, giá gói của app.
- **Quy đổi điểm VSTEP** (trang VSTEP): trung bình 4 kỹ năng làm tròn 0,5, xếp bậc theo bảng Quy đổi điểm của app.
- **Form Đăng ký tư vấn** (cuối mỗi trang): kiểm tra họ tên, số điện thoại; nút "Gửi lộ trình này" điền sẵn kết quả lập lộ trình vào ghi chú.
- Chọn bé đồng hành đổi màu nhấn, hình và câu thoại của bé trên cả trang.
- **Early bird**: trong đúng khung giờ cấu hình ở admin app (Gói & giá › Early bird), web hiện dải đếm ngược dưới thanh menu, gạch giá ở Học phí, hiện giá ưu đãi và nút mở trang Khóa học của app; Lập lộ trình tính học phí theo giá ưu đãi. Ngoài khung giờ hoặc đang tắt thì không hiện gì, hết giờ là tự ẩn. Quy tắc giống hệt `A.early()` của app (giờ Việt Nam, chỉ gói App Tự học mua mới). Web đọc bản đồng bộ hằng ngày, sau khi trang tải xong còn đọc thêm `content-data.js` đang chạy của app, nên xuất bản trong admin là web theo ngay, không cần chờ đồng bộ.

## Form đăng ký tư vấn

Chưa cấu hình gì thì form vẫn dùng được: bấm Gửi là trang chép sẵn nội dung đăng ký và mở Zalo của trung tâm để người học dán và gửi.

Muốn nhận thẳng vào **Google Sheet** (miễn phí):

1. Tạo Google Sheet mới bằng tài khoản của trung tâm.
2. **Tiện ích mở rộng › Apps Script**, xóa mã mẫu, dán toàn bộ `scripts/google-apps-script.gs`, bấm Lưu. Muốn nhận email báo mỗi lượt đăng ký thì điền `NOTIFY_EMAIL`.
3. **Triển khai › Tùy chọn triển khai mới › Ứng dụng web**. Thực thi với tư cách: *Tôi*. Người có quyền truy cập: *Bất kỳ ai*. Bấm Triển khai và cấp quyền.
4. Chép đường dẫn kết thúc bằng `/exec` vào `leadForm.endpoint` trong `src/noi-dung.js`, đẩy lên `main`. Chính sách bảo mật tự đổi câu chữ cho đúng.

Dùng Formspree hay dịch vụ nhận form khác cũng được: dán đường dẫn nhận form vào `leadForm.endpoint`. Khi đã gắn mã quảng cáo, mỗi lượt gửi form ghi sự kiện `generate_lead` (Google), `Lead` (Meta), `SubmitForm` (TikTok).

## Sửa nội dung

| Muốn sửa | Sửa ở |
|---|---|
| Giá, khóa, liên hệ, bé, cấu trúc đề | **Sửa trong admin app**, web tự theo (không sửa ở đây) |
| Lời giới thiệu từng khóa, quyền lợi từng gói, ghi chú học phí, hỏi đáp | `src/noi-dung.js` |
| Đường dẫn app, tên miền web, link Zalo | `src/noi-dung.js` (`appUrl`, `domain`, `zalo`) |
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
- **Mọi khối trên trang phải giúp người xem quyết định**, không dư mà không thiếu. Đã bỏ khối “12 dạng câu hỏi” (tên dạng câu là chữ của người soạn đề) và 2 thẻ tiện ích trùng ý; module mua thêm đặt sau Học phí để không chen trước giá chính. Thêm khối mới thì tự hỏi: người lần đầu xem có cần nó để quyết định không.
- Gọi thống nhất là **Luyện thi VSTEP**, **Luyện thi APTIS** (không dùng lẫn “ôn thi”).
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

1. **Gắn tên miền riêng** (dự kiến `thetutors.edu.vn`), xem mục dưới. Trên địa chỉ `github.io/itts-app-web-info/` hiện tại, `robots.txt` không nằm ở gốc tên miền nên Google bỏ qua; có tên miền riêng thì có hiệu lực.
2. Thêm trang vào **Google Search Console**, gửi `sitemap.xml`.
3. Khi chạy quảng cáo có gắn mã đo lường, kiểm tra lại mục 1 của Chính sách bảo mật (trang tự ghi tên công cụ đang dùng).

## Tên miền riêng

Tên miền dự kiến: **thetutors.edu.vn**. Trong lúc chưa trỏ, web chạy ở địa chỉ GitHub Pages. Đổi sang tên miền chỉ sửa **một chỗ**: `domain` trong `src/noi-dung.js`.

1. **Trỏ DNS** ở nơi quản lý tên miền (nhà đăng ký .edu.vn):
   - Dùng tên miền gốc `thetutors.edu.vn`: tạo 4 bản ghi **A** trỏ về `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (và nếu có IPv6, 4 bản ghi **AAAA** `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`). Thêm bản ghi **CNAME** `www` → `mittomap.github.io`.
   - Hoặc dùng tên miền con, ví dụ `app.thetutors.edu.vn`: một bản ghi **CNAME** `app` → `mittomap.github.io`.
   - Nếu tên miền gốc đang chạy website khác thì không sửa bản ghi A, dùng tên miền con.
2. **Khai báo trên GitHub:** repo › Settings › Pages › Custom domain, nhập tên miền, bấm Save, đợi kiểm tra DNS xong thì tick **Enforce HTTPS**. Nên xác minh tên miền ở Settings của tài khoản › Pages › Verified domains để không ai khác dùng được.
3. **Sửa cấu hình:** điền `domain: 'thetutors.edu.vn'` trong `src/noi-dung.js` rồi đẩy lên main. Workflow tự build lại: canonical, sitemap, robots, ảnh chia sẻ, dữ liệu cấu trúc đổi sang tên miền mới và tạo file `CNAME`.
4. **Google:** thêm tên miền vào Search Console (xác minh bằng bản ghi TXT), gửi `https://thetutors.edu.vn/sitemap.xml`. Địa chỉ github.io cũ tự chuyển hướng 301 sang tên miền mới nên không mất link đã chia sẻ.
5. **Quảng cáo:** đổi link đích trong Google Ads, Meta, TikTok sang tên miền mới; xác minh tên miền trong Meta Business nếu chạy Pixel.
