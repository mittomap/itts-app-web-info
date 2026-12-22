# Chữ giao diện: không còn chữ cố định trong code (17/12/2026)

Web đã chạy thật nên mọi chữ người xem thấy phải sửa được trong **Quản trị web** (và bấm chữ trên trang ở chế độ Sửa trực tiếp là mở đúng ô), không phải nhờ dev sửa code.

## Cách làm trong code

- `scripts/render.js`: `U(path, mặc định)` đọc chữ trong `src/noi-dung.json`, ô trống thì dùng chữ mặc định ghi ngay trong code. `UT(path, mặc định)` in chữ kèm `data-ck` để bấm sửa trực tiếp. `UJ(path, mặc định)` trả chữ thuần để gửi cho `assets/js/site.js`.
- Chữ do `site.js` hiện sau khi người xem bấm (báo lỗi form, kết quả Tư vấn lộ trình, kết quả Quy đổi điểm) được trang gửi kèm: form có `data-tx` (JSON), Quy đổi điểm có `data-tx`, Tư vấn lộ trình nằm ở `tx` trong `<script data-plan-data>`. `site.js` đọc bằng `txOf()`, điền biến bằng `tpl()`; thiếu thì dùng chữ mặc định.
- Chữ mặc định đã được ghi sẵn vào `src/noi-dung.json`, nên ô trong admin hiện đúng chữ đang chạy.
- **Thêm chữ mới trên web:** dùng `UT`/`U`, thêm ô vào thẻ đúng chỗ trong `PAGES` (`assets/admin/admin.js`), ghi chữ mặc định vào `src/noi-dung.json`. Không viết chữ trần trong HTML.

## Những ô mới (theo trang trong Quản trị web)

| Trang trong Quản trị web | Ô mới | Khóa trong noi-dung.json |
|---|---|---|
| Trang › Chính sách bảo mật (trang mới) | Ngày cập nhật, tiêu đề, lời mở đầu, tiêu đề và nội dung mục 1–5, các quyền, **mục thêm**, chữ trước email, dòng cuối, SEO, chữ liên kết ở chân trang. Danh sách những gì web thu thập ở mục 1 vẫn tự viết theo cài đặt để luôn đúng sự thật | `privacy.*` (`{company}` = tên công ty trong app) |
| Trang › Trang không tìm thấy (trang mới) | Nhãn, tiêu đề, lời dẫn, nút, tiêu đề tab, mô tả của trang 404 | `notFound.*` |
| Khối giá & đăng ký › Popup & form đăng ký | Thẻ **Nhãn ô và form** (họ tên, số điện thoại, gợi ý số, kỳ thi, chưa biết, bậc, chưa rõ, dự kiến thi, ghi chú, không bắt buộc) và thẻ **Thông báo khi gửi** (3 báo lỗi, gửi trùng, đang gửi, gửi không được, gửi xong, chép sang Zalo, nút mở lại Zalo) | `leadForm.*` |
| Khối giá & đăng ký › Tư vấn lộ trình | Thẻ **Câu hỏi**, **Kết quả**, **Cách tăng khả năng đạt và gói**. Lựa chọn, số %, câu kết luận sửa ở admin app › Bán hàng › Trang chọn lộ trình | `sections.lap-lo-trinh.*` |
| Khối giá & đăng ký › Học phí, Tư vấn lộ trình, Popup (22/12/2026) | Chữ bán theo tháng: thẻ mốc tháng, cách tính giá, thanh số tháng, câu 3 và 4 của popup | `sections.hoc-phi.mo*`, `sections.lap-lo-trinh.mo*`, `leadPop.mo*`, `mentorCard.offerMo` |
| Khối giá & đăng ký › Học phí (cách bán cũ) | Tên thẻ Khóa lẻ, chữ nhỏ ngay sau giá (`leUnit` khóa lẻ, `fullUnit` Trọn bộ; `{thang}`; ghi rõ giá một khóa / một gói, trả một lần), dòng dưới giá của 3 thẻ (`{gia}`, `{thang}`, `{n}`) | `sections.hoc-phi.leTitle, leUnit, fullUnit, leSub, fullSub, fullmSub` |
| Khối giới thiệu app › Các khóa, cấu trúc đề | Nhãn MỤC TIÊU, Nên chọn, chữ sau số buổi, số phút; tên 4 cột bảng cấu trúc đề; Quy đổi điểm: nhãn, kết quả bậc, chưa đạt, gợi ý lên bậc, cột bảng | `sections.khoa-hoc.*`, `sections.cau-truc-de.col*`, `sections.quy-doi.*` |
| Khối giới thiệu app › Khối Bạn đồng hành | Nhãn ba câu thoại (lúc mở app, làm đúng, làm sai) | `sections.be-dong-hanh.line*` |
| Khối uy tín & hỏi đáp › Khối Đăng ký cuối trang | Nhãn Gọi điện, Nhắn tin, Email | `sections.dang-ky.*Label` |
| Khối giới thiệu app › Học thử | Thẻ **Nhãn và nút trong lúc làm**: nhãn 7 kiểu câu, chữ trên thẻ lật, ô ghép câu, nút Kiểm tra, Tiếp tục, chữ ở màn xong, nút Zalo khi hết lượt | `game.tags.*`, `game.flipHint, orderPh, checkBtn, nextBtn, statCombo, statHearts, btnZalo` |
| Khối giới thiệu app › Học thử, Tính năng chi tiết | Dòng mời bấm thử trên khung Học thử; chữ dưới thẻ vuốt ngang trên điện thoại | `game.hint`, `ui.swipeHint` |
| Khối giới thiệu app › Video giới thiệu (22/12/2026) | Tiêu đề khối, nút Làm thử, dòng thời lượng, tên nút phát / dừng, phụ đề từng cảnh, câu kết từng video | `videos.*`, `ui.vdTry, vdLen, vdPlay, vdPause` |
| Cài đặt › Số liệu hiển thị | Thẻ **Chữ cạnh số liệu** (dải 4 con số đầu trang) | `counts.labels.*` |
| Cài đặt › Menu và chân trang | Tiêu đề cột Khóa học, Liên hệ, liên kết Mở app học; thẻ **Logo và biểu tượng tab** (tải ảnh lên, xem `docs/anh-tai-len.md`) | `footer.*`, `settings.logo`, `settings.favicon` |

Kiểm tra: dựng lại toàn bộ trang và so chữ người xem thấy với bản trước: không đổi một chữ. `scripts/kiem-tra.js` qua hết.

## Còn để trong code (có lý do)

- **Landing quảng cáo** (`/landing/…`): do mục Landing quảng cáo quản lý (đã có chữ mặc định từng mẫu trong `LAN_DEF`, sửa được ở Quản trị web).
- **Schema, sitemap**: thuộc việc SEO đang làm riêng. Ảnh chia sẻ (thumbnail), tiêu đề và mô tả khi chia sẻ link: thẻ Chia sẻ link của từng trang, landing (chữ trên ảnh tự tạo, ô xem trước, ô tải ảnh riêng); README mục Khung chia sẻ link.
- **Chữ "tháng" sau giá, "Còn" trên đồng hồ Early bird, "Phần 1…" ở Một buổi học, "Bỏ qua menu", nhãn cho trình đọc màn hình (aria-label), "Trang chủ" ở đường dẫn trang**: là đơn vị hay chữ kỹ thuật đi theo số liệu, không có nhu cầu đổi; thêm ô chỉ làm admin rối.
- **Nội dung tin nhắn chép sang Zalo, dữ liệu gửi về Sheet**: là dữ liệu nội bộ cho tư vấn viên đọc, giữ cố định để cột Sheet không lệch.
