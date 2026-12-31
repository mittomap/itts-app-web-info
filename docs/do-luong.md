# Đo lường web: GTM, GA4, Meta Pixel, Search Console

**Một lần bấm, một sự kiện (22/12/2026):** khi web có GTM, `track()` chỉ đẩy vào `dataLayer`, GTM gửi sang GA4; không gọi thẳng `gtag('event')` nữa vì sẽ đếm đôi. Riêng chuyển đổi Google Ads (ô Nhãn chuyển đổi Google Ads) vẫn gửi thẳng. `kiem-tra.js` bấm thử từng nút tư vấn và báo lỗi nếu ra khác một sự kiện.

Viết cho người không đọc code. Cập nhật 17/12/2026.

> 22/12/2026: nút tư vấn mở khung tóm tắt (`consult_open`, thao tác `tuvan`); khách bấm **Mở Zalo và dán tin** trong khung mới tính `contact` (thao tác `zalo`, `method` là nút đã bấm lúc đầu). Không còn thành `generate_lead`. Link Zalo bất kỳ trên trang cũng đi qua khung này. `generate_lead` chỉ còn khi gửi popup Đăng ký hoặc form trên trang. So sánh số lead trước và sau ngày này thì cộng cả hai.

## Tóm tắt

**Đồng ý cookie (18/12/2026, Luật BVDLCN 2025):** mọi trang có công cụ đo lường đặt Google Consent Mode mặc định *từ chối* ở đầu `<head>` (trước GTM), thanh cookie góc dưới hỏi Đồng ý / Từ chối (`ckBar` trong `render.js`, xử lý ở cuối `site.js`, lưu `localStorage 'itts-ck'` = y/n), nút "Cài đặt cookie" ở chân trang mở lại. Chưa đồng ý thì GA4 trong GTM chạy chế độ không cookie (số liệu GA4 ít hơn, GA4 tự ước lượng phần thiếu); Meta/TikTok Pixel (nếu điền mã) chỉ chạy khi đã đồng ý. Chữ: Quản trị web › Trang › Chính sách bảo mật › Thanh cookie. Thẻ mới trong GTM phải bật kiểm tra đồng ý (Consent settings) như thẻ GA4.

| Công cụ | Mã | Gắn ở đâu |
|---|---|---|
| Google Tag Manager (GTM) | `GTM-PDNMTF9N` | Mọi trang công khai, 5 landing quảng cáo, trang 404. Không gắn trang quản trị. Sửa mã ở Quản trị web › Cài đặt › Đo lường quảng cáo |
| Google Analytics 4 (GA4) | `G-NHVF5JDW84` (thuộc tính "The Tutors App", luồng thetutors.edu.vn) | Chạy **bên trong GTM**, không gắn riêng lên web. Ô GA4 trong Quản trị web để trống, để khỏi đếm hai lần |
| Meta Pixel (Facebook) | `1229117753094846` (anh đưa 31/12/2026) | Một nguồn: admin app › Cài đặt › Đo lường quảng cáo (`RULES.doLuong`), `sync-from-app.js` chép sang `app-data.json` (`doLuong`). Gắn thẳng ở `render.js` (`ITTS_FB`), KHÔNG đặt thêm trong GTM (đếm đôi). Chỉ tải khi khách bấm Đồng ý cookie: lần sau mở trang, hoặc ngay lúc bấm. Bấm Từ chối sau đó thì ngừng gửi. `autoConfig` tắt nên Pixel không tự gửi chữ trên nút; `disablePushState` bật nên mở popup không tính là lượt xem trang |
| Conversions API (Facebook) | `server/meta.js`, biến môi trường trên Vercel: `META_CAPI_ACCESS_TOKEN` (bí mật, không ghi vào đâu khác), `META_DATASET_ID`, `META_API_VERSION`, `META_TEST_EVENT_CODE` (chỉ đặt lúc thử) | Sự kiện `Lead` gửi cùng lúc nhận form (`/api/leads`), `Contact` qua `/api/do-luong-fb` (chỉ nhận tên này, 20 lần mỗi phút mỗi IP). Cùng mã sự kiện với Pixel (`fbId` trong `site.js`) nên Facebook gộp làm một. Mã trình duyệt, IP chỉ gửi khi đã đồng ý cookie; số điện thoại chỉ gửi bản băm khi người điền tích ô `qc` (lưu cùng đăng ký trong `web_leads.data`). Nhật ký chỉ ghi `[meta] <sự kiện> <mã trả về>`. Đổi sang Pixel khác thì phải đổi cả khóa và `META_DATASET_ID` |
| Google Search Console | Thuộc tính `https://thetutors.edu.vn/` | Xác minh bằng thẻ HTML (2 mã: của anh và của tài khoản máy web-bot). Sitemap đã gửi 17/12/2026 |

Tài khoản máy `web-bot@thetutors-web.iam.gserviceaccount.com` làm các việc trên bằng workflow chạy tay **Actions › Google: Search Console, GA4, GTM** (khóa ở secret `GOOGLE_SA_KEY`). Để nó dựng được GTM, GA4 thì phải thêm email này vào GTM (quyền Xuất bản ở vùng chứa) và GA4 (quyền Biên tập).

## QUAN TRỌNG: giữ đo lường khớp với web

Trigger trong GTM chỉ bắt được những sự kiện web thật sự gửi. Web đổi mà GTM không đổi theo thì số liệu quảng cáo âm thầm sai (mất lead, đếm nhầm), không ai báo lỗi. Vì vậy:

- **Nguồn chung là `src/do-luong.json`**: danh sách sự kiện (`events`), loại thao tác trên nút hoặc form và sự kiện tương ứng (`kinds`), tham số GTM đọc (`params`). GTM được dựng theo đúng file này.
- **Mỗi lần thêm, sửa, bỏ nút liên hệ, form, landing, học thử hay sự kiện** trên web (`data-track="..."` trong `scripts/render.js`, `track(...)` hoặc `EVN` trong `assets/js/site.js`), trong cùng lần đẩy phải: sửa `src/do-luong.json`, sửa bảng sự kiện, tham số bên dưới. Nút liên hệ mới chỉ cần gắn `data-track` với loại đã có (zalo, call, messenger, fanpage, link, app) là tự được đo.
- **Kiểm tự động khi build:** `scripts/kiem-tra-do-luong.js` (chạy trong `scripts/kiem-tra.js`, tức mỗi lần đẩy `main`) báo LỖI và chặn đăng web nếu: có nút mang loại thao tác chưa khai, `site.js` gửi sự kiện khác với file chung, GTM đọc tham số web không gửi, hoặc tài liệu này thiếu sự kiện, tham số.
- **GTM tự đồng bộ:** đẩy `main` có đổi `src/do-luong.json` hoặc `scripts/google-bot.js` thì workflow **Google: Search Console, GA4, GTM** tự chạy `gtm-xuat-ban` (dựng lại trigger, biến, thẻ rồi xuất bản GTM, sau đó kiểm `gtm.js` đang chạy).
- **Kiểm định kỳ:** 8:00 sáng thứ Hai (giờ VN) workflow tự chạy `gtm-kiem` và đối chiếu web. Thiếu mã GA4, sự kiện hay tham số nào thì commit mang dấu ✗ *Google (GTM, GA4)* (`node scripts/bao-loi.js xem`). Thread phụ trách đo lường đọc kết quả mỗi tuần và báo anh, kể cả khi mọi thứ ổn.
- Google giới hạn số lệnh GTM mỗi phút: `google-bot.js` gặp lỗi 429 thì tự chờ 15–60 giây rồi thử lại (thêm 17/12/2026, sau lần xuất bản view_item bị báo đỏ dù đã xuất bản xong).
- Ai sửa tay trong giao diện GTM: đừng đổi tên hay xóa thứ có tiền tố "ITTs · ", và đừng xóa các thẻ GA4 có sẵn đang được bổ sung tham số. Thêm thẻ mới (Google Ads, Meta...) thì gắn vào trigger có sẵn của sự kiện đó (`generate_lead`, `contact`, `select_content` là trigger tạo tay; `ITTs · Sự kiện try_demo` do bot tạo). Bot sửa GTM trong không gian làm việc riêng "ITTs · tự động", nên phần anh đang sửa dở ở Default Workspace không bị xuất bản theo.
- Đã có GTM thì **để trống ô GA4** trong Quản trị web: điền cả hai thì mọi sự kiện bị đếm hai lần (kiểm tự động sẽ báo lỗi).

## Web gửi những sự kiện nào

Web tự đẩy sự kiện vào GTM khi người xem làm các việc sau. GTM chuyển sang GA4 (và Google Ads, Meta, TikTok nếu có điền mã).

| Sự kiện | Khi nào | Ghi chú |
|---|---|---|
| `generate_lead` | Gửi form Đăng ký tư vấn **thành công** (popup hoặc form cuối trang, kể cả form đầu trang của landing) | **Sự kiện chính** trong GA4. Dùng làm chuyển đổi cho quảng cáo. Chỉ tính khi máy chủ nhận được, bấm nút mà lỗi thì không tính |
| `consult_open` | Bấm nút tư vấn hoặc link Zalo, khung tóm tắt hiện ra, chưa sang Zalo | Đo số người dừng ở khung; không phải chuyển đổi |
| `contact` | Bấm mở Zalo trong khung tóm tắt, Gọi hotline, Messenger, fanpage, Gửi lộ trình; hoặc mở Zalo từ form lỗi | Người quan tâm nhưng chưa để lại số |
| `select_content` | Bấm Mở app học (chân trang, menu điện thoại), Học thử trên thanh đầu trang (method "Học thử, thanh đầu trang" hoặc "Học thử, thanh khi cuộn"), Học thử ở chân trang (method "Học thử") hoặc Vào app học tiếp (làm xong câu thử) | |
| `try_demo` | Học thử trên web: bắt đầu, làm xong, hết lượt; mở bài kiểm tra trình độ (nhãn "Kiểm tra trình độ VSTEP"...) | Không tính là liên hệ |
| `view_item` | Mở popup Chi tiết khóa (bấm thẻ khóa hoặc "Xem chi tiết" ở trang VSTEP, APTIS, TOEIC, landing Một kỳ thi, Thi gấp); `method` = tên khóa | Từ 17/12/2026. Đo khóa nào được xem nhiều, không phải chuyển đổi. Trigger, thẻ `ITTs · GA4 view_item` do bot tự tạo khi đẩy |

Mỗi sự kiện gửi kèm các thông tin sau (tham số). Ô trống thì không gửi.

| Tham số | Nghĩa | Ví dụ |
|---|---|---|
| `method` | Nút hoặc form cụ thể | Popup đăng ký, Form đăng ký, Nhắn Zalo, Gọi hotline, Học thử xong 4/5 |
| `channel` | Loại thao tác | lead, tuvan, zalo, call, app, try, plan, course (từ 17/12 nút đầu landing là `zalo`, không còn `call`; nếu GTM/Ads đếm `call` ở landing thì đổi trigger) |
| `landing` | Trang đầu tiên người xem vào trong phiên | /landing/v4/ |
| `landing_variant` | Sự kiện xảy ra trên landing quảng cáo nào (đường dẫn landing), để so hiệu quả từng landing | v4 |
| `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term` (và `gclid`, `fbclid`, `ttclid` của TikTok, cột riêng trong Yêu cầu tư vấn) | Nguồn quảng cáo lấy từ link (giữ suốt phiên, kể cả khi người xem chuyển trang) | facebook, cpc, vstep-b1-thang12, v4 |

Link quảng cáo nên luôn gắn UTM, ví dụ `https://thetutors.edu.vn/landing/v4/?utm_source=facebook&utm_medium=cpc&utm_campaign=vstep-b1-thang12&utm_content=v4`.

## Trong GTM có gì

Mọi thứ do tài khoản máy tạo có tên bắt đầu bằng **"ITTs · "** và có ghi chú tiếng Việt. Thẻ người khác tạo tay được giữ tên và trigger, chỉ được bổ sung tham số.

- **Biến** `ITTs · DL method`, `ITTs · DL channel`, `ITTs · DL landing`, `ITTs · DL utm_source`… đọc từng tham số ở trên.
- **Thẻ sự kiện GA4:** sự kiện nào đã có thẻ tạo tay từ trước (hiện có `GA4 - generate_lead`, `GA4 - contact`, `GA4 - select_content` cùng trigger tay tên `generate_lead`, `contact`, `select_content`) thì giữ thẻ và trigger đó, chỉ thêm bảng tham số vào thẻ. Sự kiện chưa có thẻ (hiện là `try_demo`) thì tạo trigger `ITTs · Sự kiện <tên>` (Custom Event, đúng tên sự kiện) và thẻ `ITTs · GA4 <tên>` kèm tham số.
- **Thẻ Google GA4** chạy mọi trang: đã có sẵn thẻ `Google Analytics G-NHVF5JDW84` nên giữ thẻ đó, không tạo thêm (tránh đếm lượt xem trang hai lần).

## Trong GA4 có gì

- `generate_lead` là **sự kiện chính** (key event), đếm mỗi lần gửi.
- Thứ nguyên tùy chỉnh **Nút hoặc form** (`method`), **Loại thao tác** (`channel`), **Trang vào đầu tiên** (`landing`), để xem trong báo cáo và Khám phá.
- Giữ dữ liệu sự kiện 14 tháng (mặc định chỉ 2 tháng).
- Chưa đặt bộ lọc lưu lượng nội bộ: trung tâm chưa có địa chỉ IP cố định để loại. Khi có thì vào GA4 › Luồng dữ liệu › Định cấu hình cài đặt thẻ › Xác định lưu lượng truy cập nội bộ.

## Cách kiểm

1. **Xem nhanh:** Actions › Google: Search Console, GA4, GTM › Run workflow › chọn `gtm-kiem`. Mọi dòng phải là "ok", dòng cuối "GTM đang chạy khớp danh sách sự kiện của web". Lịch thứ Hai tự chạy lệnh này.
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
| `gtm-xuat-ban` | Dựng rồi xuất bản GTM, sau đó kiểm như `gtm-kiem`. Tự chạy khi đẩy `main` có đổi `src/do-luong.json` |
| `gtm-kiem` | Đọc bản GTM đang chạy: thẻ Google GA4, mỗi sự kiện có đúng một thẻ GA4 bật gắn trigger đúng tên, đủ tham số; gtm.js tải được. Tự chạy 8:00 thứ Hai |
| `ga-dung` | Đặt sự kiện chính, thứ nguyên, thời gian giữ dữ liệu trong GA4 |

Thêm sự kiện mới: sửa `track(...)` và hàm `EVN` trong `assets/js/site.js`, thêm vào `src/do-luong.json` và bảng ở trên, chạy `node scripts/kiem-tra-do-luong.js`, rồi đẩy `main` (GTM tự xuất bản). Xem mục QUAN TRỌNG ở đầu.
