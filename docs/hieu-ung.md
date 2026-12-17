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
| Máy bật giảm chuyển động | Tắt hết | Luật toàn cục đầu `site.css`; clip không tự chạy, không tự chuyển thẻ |

Mọi chuyển động chỉ dùng `transform`/`opacity` (không làm trang tính lại bố cục), dài tối đa .3s (riêng hiện dần khi cuộn .6s có sẵn).

## 2. Popup Chi tiết khóa

- Ở đâu: thẻ khóa trang VSTEP, APTIS, landing Một kỳ thi, Thi gấp (`courseCards` trong `render.js`). Bấm cả thẻ hoặc "Xem chi tiết" đều mở; "Đăng ký khóa này" trên thẻ vẫn mở thẳng popup đăng ký như cũ.
- Nội dung lấy từ **admin app › Khóa học › khóa › Trang giới thiệu** (`A.COURSE_INFO`: dành cho ai, học xong làm được gì, mốc kiểm tra, bước tiếp theo, từ bậc → bậc), `sync-from-app.js` chép vào `src/app-data.json` (`courses[].info`). Web không tự viết lại nội dung khóa để không lệch app. Khóa chưa có Trang giới thiệu thì thẻ giữ như cũ, không có nút chi tiết.
- Học phí lấy từ gói của app (Khóa lẻ 6/12 tháng, Trọn bộ), tự đổi theo Early bird (`data-eb-price`).
- Chữ tiêu đề, nút, ghi chú trong popup: **Quản trị web › Các khóa, cấu trúc đề › Khối Các khóa** (`sections.khoa-hoc.ci*`). Ô để trống thì ẩn dòng đó (trừ các tiêu đề).
- Nút Quay lại điện thoại đóng popup (popup Chi tiết khóa và popup đăng ký đều đẩy một mục lịch sử). Mở popup đăng ký từ popup chi tiết thì dùng lại mục lịch sử đó, nên Quay lại chỉ đóng popup đăng ký, không rời trang. Popup đăng ký đang mở rộng từ dạng gọn (tích ô Xem giá và chọn gói luôn): Quay lại thu về dạng gọn trước, lần sau mới đóng.
- Đo lường: mở popup gửi `view_item` (method = tên khóa), xem `docs/do-luong.md`. Lead gửi từ popup có vị trí nút "chi tiết khóa" trong cột nút bấm của Yêu cầu tư vấn.

## 3. Clip minh họa quay từ app thật

| Clip (`assets/video/`) | Dùng ở |
|---|---|
| `hoc-buoi-dien-thoai`, `hoc-buoi-may-tinh`, `doc-hieu-may-tinh`, `so-cau-sai-dien-thoai` | Xem app chạy (trang chủ), ảnh điện thoại đầu trang chủ, trang kỳ thi |
| `thi-thu-vstep-dien-thoai`, `thi-thu-aptis-dien-thoai` (mới 17/12) | Thẻ "Thi thử bấm giờ" landing Đăng ký nhanh, bước Thi thử landing Một buổi học, mọi chỗ dùng ảnh `dien-thoai/thi-thu-*` trừ màn đầu |

- Ảnh nào có clip thì `device()` trong `render.js` tự phát clip (bảng `CLIP_OF`). Ảnh màn đầu landing (hero) cố ý giữ ảnh tĩnh: ảnh lớn nhất màn đầu quyết định điểm tốc độ (LCP).
- Landing Đăng ký nhanh: khối "Học trên app ITTs thế nào?" dùng đúng thành phần Xem app chạy của trang chủ (`.demo`, `data-demo`): bấm thẻ ý chính thì điện thoại phát clip của ý đó, hết clip tự sang thẻ sau; trên điện thoại dải thẻ cuộn ngang và tự kéo thẻ đang chọn vào giữa. Ảnh mỗi thẻ chọn ở Quản trị web (Landing › khối Học trên app › Các thẻ › Ảnh app).
- Clip nhẹ: không tiếng, `preload="none"`, chỉ tải và chạy sau khi trang tải xong và khi lọt khung nhìn, có ảnh chờ bản nhỏ; 200 đến 450 KB mỗi clip.

### Tự đồng bộ khi app đổi (không cần anh nhắc)

- Workflow `dong-bo-app.yml` (8:00 mỗi sáng, hoặc bấm tay) thấy `main` app có commit mới thì chạy `sync-from-app.js` (dữ liệu + ảnh) **và** `record-clips.js` (quay lại mọi clip trong `CLIPS`), commit vào `main` rồi đăng. Popup Chi tiết khóa theo `courses[].info` mới cùng lượt đó.
- Thêm clip mới: thêm kịch bản vào `CLIPS` trong `scripts/record-clips.js`, chạy `node scripts/record-clips.js ../itts-appweb <tên>` (cần ffmpeg), thêm vào `CLIP_OF` trong `render.js` nếu thay cho một ảnh chụp.
- App đổi giao diện làm kịch bản quay hỏng (không thấy nút "Bắt đầu thi", lớp `.opts`, `.opt`, nút `[data-ex=APTIS]`...): workflow báo cảnh báo và giữ clip cũ. Thread sửa app có đổi những chỗ này thì sửa luôn kịch bản trong `record-clips.js` (đã ghi trong `docs/checklist-dong-bo.md`).
- Video giới thiệu app dài (`scripts/demo-video/` của repo app) vẫn TẠM DỪNG; clip ở đây là clip minh họa vài giây, khác việc đó.
