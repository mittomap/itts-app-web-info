# Đo lường web: GTM, GA4, Search Console

Viết cho người không đọc code. Cập nhật 17/12/2026.

## Tóm tắt

| Công cụ | Mã | Gắn ở đâu |
|---|---|---|
| Google Tag Manager (GTM) | `GTM-PDNMTF9N` | Mọi trang công khai, 5 landing quảng cáo, trang 404. Không gắn trang quản trị. Sửa mã ở Quản trị web › Cài đặt › Đo lường quảng cáo |
| Google Analytics 4 (GA4) | `G-NHVF5JDW84` (thuộc tính "The Tutors App", luồng thetutors.edu.vn) | Chạy **bên trong GTM**, không gắn riêng lên web. Ô GA4 trong Quản trị web để trống, để khỏi đếm hai lần |
| Google Search Console | Thuộc tính `https://thetutors.edu.vn/` | Xác minh bằng thẻ HTML (2 mã: của anh và của tài khoản máy web-bot). Sitemap đã gửi 17/12/2026 |

Tài khoản máy `web-bot@thetutors-web.iam.gserviceaccount.com` làm các việc trên bằng workflow chạy tay **Actions › Google: Search Console, GA4, GTM** (khóa ở secret `GOOGLE_SA_KEY`). Để nó dựng được GTM, GA4 thì phải thêm email này vào GTM (quyền Xuất bản ở vùng chứa) và GA4 (quyền Biên tập).

## Web gửi những sự kiện nào

Web tự đẩy sự kiện vào GTM khi người xem làm các việc sau. GTM chuyển sang GA4 (và Google Ads, Meta, TikTok nếu có điền mã).

| Sự kiện | Khi nào | Ghi chú |
|---|---|---|
| `generate_lead` | Gửi form Đăng ký tư vấn **thành công** (popup hoặc form cuối trang, kể cả form đầu trang của landing) | **Sự kiện chính** trong GA4. Dùng làm chuyển đổi cho quảng cáo. Chỉ tính khi máy chủ nhận được, bấm nút mà lỗi thì không tính |
| `contact` | Bấm Nhắn Zalo, Gọi hotline, Messenger, fanpage, Gửi lộ trình; hoặc form lỗi phải chép sang Zalo | Người quan tâm nhưng chưa để lại số |
| `select_content` | Bấm Mở app học | |
| `try_demo` | Học thử trên web: bắt đầu, làm xong, hết lượt | Không tính là liên hệ |

Mỗi sự kiện gửi kèm các thông tin sau (tham số). Ô trống thì không gửi.

| Tham số | Nghĩa | Ví dụ |
|---|---|---|
| `method` | Nút hoặc form cụ thể | Popup đăng ký, Form đăng ký, Nhắn Zalo, Gọi hotline, Học thử xong 4/5 |
| `channel` | Loại thao tác | lead, zalo, call, app, try, plan (từ 17/12 nút đầu landing là `zalo`, không còn `call`; nếu GTM/Ads đếm `call` ở landing thì đổi trigger) |
| `landing` | Trang đầu tiên người xem vào trong phiên | /landing/v4/ |
| `landing_variant` | Sự kiện xảy ra trên landing quảng cáo nào (đường dẫn landing), để so hiệu quả từng landing | v4 |
| `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` (và `gclid`, `fbclid`, `ttclid` của TikTok, cột riêng trong Yêu cầu tư vấn) | Nguồn quảng cáo lấy từ link (giữ suốt phiên, kể cả khi người xem chuyển trang) | facebook, cpc, vstep-b1-thang12, v4 |

Link quảng cáo nên luôn gắn UTM, ví dụ `https://thetutors.edu.vn/landing/v4/?utm_source=facebook&utm_medium=cpc&utm_campaign=vstep-b1-thang12&utm_content=v4`.

## Trong GTM có gì

Mọi thứ do tài khoản máy tạo có tên bắt đầu bằng **"ITTs · "** và có ghi chú tiếng Việt. Thẻ người khác tạo tay được giữ nguyên.

- **Biến** `ITTs · DL method`, `ITTs · DL channel`, `ITTs · DL landing`, `ITTs · DL utm_source`… đọc từng tham số ở trên.
- **Trigger** `ITTs · Sự kiện generate_lead`, `… contact`, `… select_content`, `… try_demo` (loại Custom Event, đúng tên sự kiện).
- **Thẻ** `ITTs · GA4 <sự kiện>` gửi sự kiện sang GA4 kèm các tham số. Thẻ Google GA4 chạy mọi trang: nếu đã có sẵn một thẻ Google cùng mã `G-NHVF5JDW84` thì giữ thẻ đó, không tạo thêm.

## Trong GA4 có gì

- `generate_lead` là **sự kiện chính** (key event), đếm mỗi lần gửi.
- Thứ nguyên tùy chỉnh **Nút hoặc form** (`method`), **Loại thao tác** (`channel`), **Trang vào đầu tiên** (`landing`), để xem trong báo cáo và Khám phá.
- Giữ dữ liệu sự kiện 14 tháng (mặc định chỉ 2 tháng).
- Chưa đặt bộ lọc lưu lượng nội bộ: trung tâm chưa có địa chỉ IP cố định để loại. Khi có thì vào GA4 › Luồng dữ liệu › Định cấu hình cài đặt thẻ › Xác định lưu lượng truy cập nội bộ.

## Cách kiểm

1. **Xem nhanh:** Actions › Google: Search Console, GA4, GTM › Run workflow › chọn `gtm-kiem`. Kết quả phải ghi "có" cho mã GA4 và cả 4 sự kiện.
2. **Bằng mắt:** GTM › Xem trước (Preview) › nhập `https://thetutors.edu.vn/` › bấm Nhắn Zalo hoặc gửi form thử trên trang thử của dev. Trong cửa sổ Tag Assistant phải thấy sự kiện `contact` / `generate_lead` và thẻ `ITTs · GA4 …` ở mục Tags Fired.
3. **Trong GA4:** Báo cáo › Thời gian thực, mở web ở tab khác, bấm thử. Sự kiện hiện sau vài giây. Báo cáo thường mất 24–48 giờ mới có số.
4. **Không gửi form thử lên web thật** (sẽ thành lead giả trong Quản trị web). Muốn thử `generate_lead` thì dùng bản chạy trên máy dev.

## Lệnh của workflow

| Lệnh | Làm gì |
|---|---|
| `kiem-tra` | Xem tài khoản máy vào được Search Console, GA4, GTM chưa |
| `lay-ma`, `xac-minh` | Xin mã và xác minh tài khoản máy làm chủ Search Console (đã làm 17/12/2026) |
| `gui-sitemap` | Gửi lại sitemap (sitemap tự cập nhật mỗi lần web build, thường không cần gửi lại) |
| `gtm-xem` | In tên các thẻ, trigger, biến đang có trong GTM |
| `gtm-dung` | Dựng thẻ, trigger, biến như trên nhưng chưa xuất bản |
| `gtm-xuat-ban` | Dựng rồi xuất bản GTM, sau đó kiểm như `gtm-kiem` |
| `ga-dung` | Đặt sự kiện chính, thứ nguyên, thời gian giữ dữ liệu trong GA4 |

Thêm sự kiện mới: sửa `track(...)` và bảng `EVN` trong `assets/js/site.js`, thêm vào `EVENTS` trong `scripts/google-bot.js` và bảng ở trên, rồi chạy `gtm-xuat-ban`.
