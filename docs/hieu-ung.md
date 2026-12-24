# Hiệu ứng tương tác, popup Chi tiết khóa, clip minh họa

> Làm 17/12/2026 theo yêu cầu anh: web thiếu phản hồi khi bấm, thẻ khóa nên mở popup thông tin, landing nên có clip app thật.
> Nguyên tắc chung: chỉ thêm hiệu ứng giúp người xem hiểu chuyện gì vừa xảy ra; không thêm hiệu ứng chỉ để trang trí.
> Code: `assets/css/site.css` (khối "Phản hồi tương tác" và "Thẻ khóa + popup Chi tiết khóa" ở cuối file), `assets/js/site.js`, `scripts/render.js`.

## 1. Bảng hiệu ứng: giữ, thêm, bỏ và lý do

| Hiệu ứng | Quyết định | Lý do |
|---|---|---|
| Nút nhấn lún (`.btn:active` lún 1px, thu .98) | Thêm | Cùng cảm giác nút app (`.btn:active` của app lún 3px); người bấm biết đã chạm |
| Hover nâng thẻ, nút | Giữ nhưng chỉ khi `(hover:hover)` | Trên điện thoại hover bị "kẹt" sau khi chạm, thẻ đứng lơ lửng. Máy cảm ứng thay bằng lún nhẹ lúc đang chạm |
| Thanh chọn `.sh-seg`, ô chọn `.sh-opt`, câu hỏi đáp: đổi nền khi rê chuột | Thêm | Trước đây không có phản hồi, khó biết bấm được |
| Mũi tên liên kết nhích sang phải khi rê | Thêm | Báo liên kết dẫn đi tiếp, cùng kiểu thẻ "Bốn chuyện" đã có |
| Vòng xoay trong nút khi gửi form (`.spin`, `aria-busy`), nút khóa lại | Thêm | Cùng `.co-spin` của app; mạng chậm người xem không bấm hai lần, không tưởng nút hỏng. Không làm mờ nút (dễ hiểu nhầm là nút tắt) |
| Khối "Đã gửi" hiện mờ lên, bé nảy một nhịp | Thêm | Gửi xong là chuyển đổi chính, cần thấy rõ |
| Hộp thoại hiện lên nhẹ (.2s); popup Chi tiết khóa trên điện thoại trượt từ dưới lên (.28s) | Thêm | Người xem thấy popup mở ra từ đâu; trượt lên là kiểu quen trên điện thoại |
| Thẻ hiện dần khi cuộn (`.rv`) | Giữ | Có sẵn. Sửa: hiện xong gắn `.rvd` để hover sau đó phản hồi ngay (.2s), không bị trễ .6s + độ trễ thẻ |
| Hỏi đáp: câu trả lời mờ dần khi mở | Thêm | Nhẹ, không đẩy bố cục (không dùng hiệu ứng cao dần) |
| Bong bóng thông báo cạnh chỗ bấm (như app) | Không làm | Mọi thao tác trên web đã hiện kết quả ngay tại chỗ (nút, khối Đã gửi, popup). Thêm bong bóng là thừa |
| Parallax, con trỏ đặc biệt, băng chuyền tự chạy, pháo giấy khi gửi | Không làm | Gây rối, tốn pin, làm chậm, trái "mỗi vùng một điểm nhấn" |
| Đóng popup có hiệu ứng | Không làm | Đóng ngay là nhanh nhất; mở có hiệu ứng đã đủ để định hướng |
| Vuốt xuống để đóng popup điện thoại | Không làm (không vẽ thanh kéo) | Chưa có cử chỉ thì không vẽ thanh kéo để khỏi gây hiểu nhầm; đóng bằng X (dính trên đầu khi cuộn), bấm nền, nút Quay lại |
| Khung lời thoại các bé cạnh ảnh app (màn đầu, nhãn nổi, landing v2/v5) | Thêm 17/12 (anh yêu cầu): lắc lư nhẹ theo đợt (nghiêng tối đa 2,5°, lắc 1,4 giây rồi nghỉ, 5 đợt rồi đứng yên), xoay quanh góc đuôi khung; cùng kiểu `camWiggle` nút Bé Cam của app nhưng biên độ nhỏ. Khung chữ để đọc (khối bạn đồng hành, phản hồi trò chơi) đứng yên | `sayWig` cuối `site.css`, dùng thuộc tính `rotate` riêng nên không đè `bob` |
| Máy bật giảm chuyển động | Tắt hết | Luật toàn cục đầu `site.css`; clip không tự chạy, không tự chuyển thẻ |

Mọi chuyển động chỉ dùng `transform`/`opacity` (không làm trang tính lại bố cục), dài tối đa .3s (riêng hiện dần khi cuộn .6s có sẵn).

### 1b. Hiệu ứng "wow" đúng chỗ (17/12, anh hỏi có nên thêm nhiều chỗ; chuyên gia motion rà cả web)

Nguyên tắc:
- **Một điểm động tự chạy mỗi khung nhìn.** Clip đang chạy cũng tính. Cạnh clip thì nhãn nổi đứng yên, lời bé chỉ lắc 2 đợt ngắn.
- **Tự chạy thì dừng sau vài đợt** (WCAG 2.2.2): nhãn nổi 3 đợt, nút tư vấn nổi 3 đợt, chấm xanh 5 đợt, lời bé 5 đợt (cạnh form cuối trang 2 đợt).
- **Ưu tiên hiệu ứng gắn với hành động** (bấm, trả lời), chạy một lần, không tính vào quy tắc tự chạy. Lấy từ ngôn ngữ chuyển động của app (`camWiggle`, `drHop`, `pop`), biên độ nhỏ hơn trên web.
- Dùng thuộc tính `rotate`, `scale`, `translate` riêng để không đè `transform` sẵn có. Giảm chuyển động thì tắt hết.
- **Không thêm** ở: ảnh màn đầu và clip (đã là điểm động), bảng giá ngoài nhãn "Nên chọn", Hỏi đáp, bảng cấu trúc đề, chân trang, thẻ khóa (nhiều thẻ cạnh nhau), form khi đang gõ, 3 điện thoại nhỏ khối Dẫn bước.

Đã làm:
| Chỗ | Hiệu ứng | Kích hoạt |
|---|---|---|
| Trang chủ, khối Bạn đồng hành | Bé lớn nhảy một lần (`drHop` .45s) | Bấm đổi bé |
| Thẻ gói gợi ý | Nhãn "Nên chọn" nảy một lần (`tagPop` .45s) | Thẻ hiện ra khi cuộn tới |
| Trò chơi thử | Bé trong lời phản hồi lắc nhanh một đợt (`wigQ` .6s) | Mỗi lần trả lời |
| Cuối mọi trang, lời bé cạnh form | Lắc 2 đợt (`sayWig`) | Khối hiện ra khi cuộn tới |

Làm thử 17/12 (anh bảo "làm thử đi", chờ anh xem clip rồi bỏ cái nào không hợp; mỗi cái là vài dòng cuối `site.css`, khối "Làm thử 17/12"):
| Chỗ | Hiệu ứng | Kích hoạt |
|---|---|---|
| Số liệu màn đầu (8 khóa, 190 bài...) | Đếm từ 0 lên một lần, 1,2 giây (đã có từ trước, kéo dài từ 0,9 giây cho rõ) | Lúc tải trang / cuộn tới |
| Thẻ khó khăn đầu tiên trang kỳ thi | Mũi tên "Xem app giúp thế nào" nhích 2 lần (`goNudge`), chỉ thẻ đầu | Thẻ hiện ra |
| Nút gửi form cuối trang | Vệt sáng mờ (trắng 28%) chạy qua một lần (`btnShine`) | Khối form hiện ra |
| Nút tư vấn nổi | Bé Cam vẫy một lần rồi đứng yên (`fabWave`), thay cho nhún 3 đợt | Nút vừa hiện ra |

**22/12/2026:** bỏ số liệu chạy từ 0 (chụp hay lướt nhanh thấy số sai); khối gập trên điện thoại là nút tròn mũi tên, bấm lại thì gập; vùng tiến độ ở thẻ bước là thanh mảnh dưới đáy; menu điện thoại đóng bằng Esc.

### 1c. Cho người xem biết chỗ nào bấm được (17/12, anh hỏi "làm sao người ta biết đây là ảnh, hay chỗ có thể tương tác")

Nguyên tắc: khối tương tác phải có ít nhất 2 tín hiệu (chữ mời bấm, hình dạng nút, sáng lên khi rê chuột, một gợi ý chuyển động ngắn khi hiện ra). Khung chữ không bấm được thì không được trông như nút (không đổ bóng như nút). Chuyên gia UX đã rà mọi khối; kết quả:

| Khối | Đã làm |
|---|---|
| Học thử (`.gm`) | Dòng mời nền nhạt có icon bàn tay (`game.hint`, ẩn khi bấm ô đầu); ô trả lời đầu tiên sáng nền nhạt 3 lần khi khối hiện ra (`.gm-try`, `tryPulse`); ô sáng khi rê chuột; con trỏ bàn tay |
| Tính năng chi tiết, thẻ vuốt ngang trên điện thoại (`.m-swipe`) | Chấm vị trí + chữ "Vuốt ngang để xem thêm" (`ui.swipeHint`, Quản trị web › Tính năng chi tiết) |
| Xem app chạy (`.demo-tabs`) | Thẻ chưa chọn sáng khi rê chuột |
| Bạn đồng hành | Bỏ đổ bóng câu nói của bé (không bấm được, trước trông như nút) |
| Ô chọn (Lập lộ trình...) | Con trỏ bàn tay |
| Nút Tư vấn nổi (mọi trang) | Tự ẩn khi đang đè lên chỗ bấm (nút, ô nhỏ, ô nhập, khung Học thử, form, video), hiện lại sau 300ms không đè; link chữ trong đoạn văn và thẻ lớn cả khối bỏ qua; đang gõ trong ô nhập thì ẩn. Dò bằng `elementsFromPoint` (`fabAvoid` trong `site.js`) nên khối thêm sau cũng tự đúng. Đo 17/12 ở 390px: nút ẩn ở 14–33% vị trí cuộn (v4 cao nhất); 1280px: 0%. Đo lại bằng cách cuộn từng 180px và đếm lớp `fab-tuck` |
| Đã ổn, không đổi | Thẻ khó khăn, thẻ khóa (popup Chi tiết), thẻ kỳ thi, bảng gói, Hỏi đáp, nút đổi bé, Xem thêm trên điện thoại |

## 2. Popup Chi tiết khóa

- Ở đâu: thẻ khóa trang VSTEP, APTIS, landing Một kỳ thi, Thi gấp (`courseCards` trong `render.js`). Bấm cả thẻ hoặc "Xem chi tiết" đều mở; "Đăng ký khóa này" trên thẻ vẫn mở thẳng popup đăng ký như cũ.
- Nội dung lấy từ **admin app › Khóa học › khóa › Trang giới thiệu** (`A.COURSE_INFO`: dành cho ai, học xong làm được gì, mốc kiểm tra, bước tiếp theo, từ bậc → bậc), `sync-from-app.js` chép vào `src/app-data.json` (`courses[].info`). Web không tự viết lại nội dung khóa để không lệch app. Khóa chưa có Trang giới thiệu thì thẻ giữ như cũ, không có nút chi tiết.
- Học phí lấy theo tháng từ app (giá 1 tháng), tự đổi theo Early bird (`data-eb-price`).
- Chữ tiêu đề, nút, ghi chú trong popup: **Quản trị web › Các khóa, cấu trúc đề › Khối Các khóa** (`sections.khoa-hoc.ci*`). Ô để trống thì ẩn dòng đó (trừ các tiêu đề).
- Nút Quay lại điện thoại đóng popup (popup Chi tiết khóa và popup đăng ký đều đẩy một mục lịch sử). Mở popup đăng ký từ popup chi tiết thì dùng lại mục lịch sử đó, nên Quay lại chỉ đóng popup đăng ký, không rời trang. Popup đăng ký đang mở rộng từ dạng gọn (tích ô Xem giá và chọn gói luôn): Quay lại thu về dạng gọn trước, lần sau mới đóng.
- Đo lường: mở popup gửi `view_item` (method = tên khóa), xem `docs/do-luong.md`. Lead gửi từ popup có vị trí nút "chi tiết khóa" trong cột nút bấm của Yêu cầu tư vấn.

## 3. Clip minh họa quay từ app thật

| Clip (`assets/video/`) | Dùng ở |
|---|---|
| `hoc-buoi-dien-thoai`, `hoc-buoi-may-tinh`, `doc-hieu-may-tinh`, `so-cau-sai-dien-thoai` | Xem app chạy (trang chủ), ảnh điện thoại đầu trang chủ, trang kỳ thi. Hai clip `hoc-buoi-*` quay trang Mini-test nhiều câu của VSTEP B1 bài 5 (hàm `lessonRun` trong `record-clips.js`), vì bài học của app nay lấy nội dung từ OLMS và không còn mở đầu bằng thẻ từ |
| `thi-thu-vstep-dien-thoai`, `thi-thu-aptis-dien-thoai` (mới 17/12) | Thẻ "Thi thử bấm giờ" landing Đăng ký nhanh, bước Thi thử landing Một bài học, mọi chỗ dùng ảnh `dien-thoai/thi-thu-*` trừ màn đầu |
| `video-toeic-dien-thoai` (22/12) | Khối Video tương tác và khung điện thoại đầu trang TOEIC: video chạy, dừng hỏi, trả lời sai, rẽ sang đoạn giảng lại |
| `thi-thu-vstep-may-tinh`, `thi-thu-aptis-may-tinh`, `lo-trinh-may-tinh` (17/12, lần 3) | Khối tính năng Thi thử, Lộ trình (khung laptop) trang VSTEP, APTIS |
| `lo-trinh-dien-thoai`, `doc-hieu-dien-thoai` (17/12, lần 3) | Bước 1 (Lộ trình), bước Đọc hiểu landing Một bài học; mọi chỗ dùng ảnh `dien-thoai/lo-trinh`, `dien-thoai/doc-hieu` trừ màn đầu |

### Nguyên tắc: chỗ nào phải dùng clip (anh dặn 17/12: "chỗ nào cần dùng video hoặc ảnh động là phải dùng")

- **Dùng clip** ở mọi khối minh họa một thao tác thật trong app (học bài học, làm đề, thi thử, sổ câu sai, lộ trình...). Ảnh tĩnh chỉ khi có lý do dưới đây. Thêm khối mới có ảnh app thì kiểm `CLIP_OF` có clip hợp chưa; chưa có thì quay thêm (`CLIPS` + `CLIP_OF`).
- **Giữ ảnh tĩnh, có lý do**: ảnh màn đầu (hero) mọi trang (tốc độ tải, LCP); 3 điện thoại nhỏ khối "Dẫn bước" trang chủ (3 clip cùng chạy cạnh nhau rối mắt và chữ quá nhỏ); ảnh Mentor (màn tĩnh, không có thao tác); landing v3, v4, v5 (màn đầu tĩnh, v4/v5 đã có trò chơi tương tác thay cho clip).
- **Nhẹ trang**: clip `preload="none"`, chỉ tải khi cuộn tới, ảnh chờ bản nhỏ; không đặt nhiều clip chạy cùng lúc trong một khung nhìn.
- **Khung clip**: video nằm trong `.scr` (khung có tỉ lệ cố định, video phủ tuyệt đối) nên không có dải trắng đầu màn và không nhảy khi clip tải. Khung không có ảnh giữ cỡ: chỗ cha là flex căn giữa (thẻ trượt điện thoại `.m-swipe`) phải cho `.pic` giãn hết bề ngang, không thì khung co về 0 (lỗi đã gặp 17/12). Kiểm nhanh: đo mọi `.scr` ở 390px và 1440px, không cái nào đang hiện mà rộng 0.
- **Còn cần làm**: chữ trong clip khung laptop (trang VSTEP, APTIS, Xem app chạy) nhỏ khó đọc vì quay ở cỡ màn máy tính rồi thu nhỏ; nếu muốn đọc rõ thì quay clip máy tính ở khung hẹp hơn hoặc phóng to vùng nội dung. Chấm chỉ chỗ chạm trong clip đôi khi đè chữ; có thể làm nhạt hơn khi quay lại.

- Ảnh nào có clip thì `device()` trong `render.js` tự phát clip (bảng `CLIP_OF`). Ảnh màn đầu landing (hero) cố ý giữ ảnh tĩnh: ảnh lớn nhất màn đầu quyết định điểm tốc độ (LCP).
- Landing Đăng ký nhanh: khối "Học trên app ITTs thế nào?" dùng đúng thành phần Xem app chạy của trang chủ (`.demo`, `data-demo`): bấm thẻ ý chính thì điện thoại phát clip của ý đó, hết clip tự sang thẻ sau; trên điện thoại dải thẻ cuộn ngang và tự kéo thẻ đang chọn vào giữa. Ảnh mỗi thẻ chọn ở Quản trị web (Landing › khối Học trên app › Các thẻ › Ảnh app).
- Clip nhẹ: không tiếng, `preload="none"`, chỉ tải và chạy sau khi trang tải xong và khi lọt khung nhìn, có ảnh chờ bản nhỏ; 130 đến 450 KB mỗi clip.

### Tự đồng bộ khi app đổi (không cần anh nhắc)

- Workflow `dong-bo-app.yml` (8:00, 13:00, 20:00 mỗi ngày, hoặc bấm tay) thấy `main` app có commit mới thì chạy `sync-from-app.js` (dữ liệu + ảnh) **và** `record-clips.js` (quay lại mọi clip trong `CLIPS`), commit vào `main` rồi đăng. Popup Chi tiết khóa theo `courses[].info` mới cùng lượt đó.
- Thêm clip mới: thêm kịch bản vào `CLIPS` trong `scripts/record-clips.js`, chạy `node scripts/record-clips.js ../itts-appweb <tên>` (cần ffmpeg), thêm vào `CLIP_OF` trong `render.js` nếu thay cho một ảnh chụp.
- App đổi giao diện làm kịch bản quay hỏng (không thấy nút "Bắt đầu thi", lớp `.opts`, `.opt`, nút `[data-ex=APTIS]`...): workflow báo cảnh báo và giữ clip cũ. Thread sửa app có đổi những chỗ này thì sửa luôn kịch bản trong `record-clips.js` (đã ghi trong `docs/checklist-dong-bo.md`). App nối vài chữ bằng dấu cách dính (U+00A0): tìm nút bằng biểu thức chính quy thì viết `\s+` thay dấu cách (`/Xem\s+trong\s+bài/`), viết dấu cách thường là không thấy nút.
- Video giới thiệu dài khoảng một phút, có phụ đề, cũng tự cập nhật nhưng là bộ dựng khác: `docs/video.md`. Clip ở đây là clip minh họa vài giây cạnh từng tính năng.

## Luôn nền sáng (anh 22/12/2026: "mặc định nền sáng toàn bộ, ko có dùng nền tối")

- Web, landing, Quản trị web không theo chế độ tối của máy: `<meta name="color-scheme" content="only light">` + `<meta name="darkreader-lock">` (`render.js`, `build.js`) và `color-scheme:only light` ở `:root` (`site.css`, `web-admin.css`). Không viết `prefers-color-scheme`. Chân trang màu đậm là thiết kế có chủ ý, giữ.
- `kiem-tra.js` mở mọi trang trên máy giả lập chế độ tối. App: docs/10 mục 44 của repo app.
