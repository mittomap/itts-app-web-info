# Landing chạy quảng cáo (/landing/<đường dẫn>/)

Làm ngày 16/12/2026 theo yêu cầu của anh: 5 mẫu landing nhiều phong cách để chạy quảng cáo Facebook, Google, TikTok, đo xem mẫu nào ra đăng ký tốt nhất rồi giữ lại, sửa tiếp.

## Năm mẫu bố cục (5 landing đầu tiên v1 … v5)

Từ 17/12/2026 landing quản lý trong **Quản trị web › Landing quảng cáo**: thêm landing mới theo 1 trong 5 mẫu dưới đây, nhân bản, ẩn/hiện, xóa, sửa mọi chữ. Bảng là 5 landing tạo sẵn ngày 16/12.

| Đường dẫn | Phong cách | Dành cho ai | Bố cục |
|---|---|---|---|
| `/landing/v1/` | Đăng ký nhanh, tối giản | Người đã biết mình cần B1/B2, ít kiên nhẫn (quảng cáo chuyển đổi, retarget) | Màn đầu: tiêu đề + form ngắn (tên, số, kỳ thi, dự kiến thi). Dưới: số liệu, 3 điểm chính + ảnh app, dòng tin cậy, 4 hỏi đáp |
| `/landing/v2/` | Kể chuyện: một bài học | Người bận đi làm, chưa tin tự học được (quảng cáo nhận thức) | 5 bước của một bài học, mỗi bước một ảnh chụp app thật, dải giá, học thử 30 giây, hỏi đáp, form |
| `/landing/v3/` | Học phí theo tháng | Người đang so giá nhiều nơi | Thẻ thanh trượt chọn số tháng ở màn đầu, gói học có gì, bảng giá đủ từ 1 đến 12 tháng, Tư vấn lộ trình để biết cần mấy tháng, hỏi đáp học phí, form |
| `/landing/v4/` | Tập trung VSTEP | Người tìm VSTEP B1/B2 (tốt nghiệp, cao học) | Các khóa VSTEP + dải giá, quy đổi điểm, học thử VSTEP, cấu trúc đề, học phí, hỏi đáp VSTEP, form |
| `/landing/v5/` | APTIS thi gấp | Người đã có lịch thi APTIS, sợ không kịp | Nút đầu là tính lộ trình theo ngày thi, các khóa APTIS (có B1 Fast Track), cấu trúc đề, học thử APTIS, học phí, hỏi đáp, form |

Chung cho cả 5: đầu trang chỉ có logo, nút Zalo (từ 17/12, trước là nút gọi hotline), nút Đăng ký tư vấn (không menu, không bánh răng quản trị, để người xem không đi lạc); chân trang gọn (Zalo, hotline, website app, chính sách bảo mật, lời miễn trừ không phải đơn vị tổ chức thi); vẫn có popup đăng ký chọn gói và nút Tư vấn nổi như trang chính; Early bird (nếu đang chạy) tự hiện thanh và đổi giá như trang chính.

## Bố cục từ 22/12/2026 (chuyên gia thiết kế, UX, câu chữ, quảng cáo chấm)

| Landing | Màn đầu | Thứ tự khối |
|---|---|---|
| v1 | Chữ + form | Số liệu, điểm mạnh kèm clip, giá, hỏi nhanh |
| v2 | Điện thoại + thẻ Việc hôm nay | Năm bước trong một khung bấm chuyển (`lanSteps`), làm thử, hỏi nhanh, form |
| v3 | Chữ, gói học có gì (3 dòng) + thanh trượt số tháng | Bảng giá 1 đến 12 tháng (chỉ số tháng và học phí), Tư vấn lộ trình, hỏi đáp, form |
| v4 | Điện thoại + thẻ đề thi | Số liệu, khóa, làm thử, giá, quy đổi điểm, cấu trúc đề (gập trên điện thoại), hỏi đáp, form |
| v5 | Ô ngày thi (`lanDate`: `dateLabel`, `dateErr`) | Tư vấn lộ trình điền sẵn ngày, khóa, làm thử, giá, cấu trúc đề, hỏi đáp, form |

- v5: chưa chọn ngày thì nhắc tại chỗ; có ngày thì điện thoại cuộn thẳng tới kết quả.
- Thanh đáy trên điện thoại (`lanBar`, chữ `barBtn`, nút mở popup Đăng ký học, kế bên là Zalo): hiện khi cuộn qua màn đầu, tự ẩn khi form hoặc một nút chính khác đang trong tầm nhìn.
- Dải cookie trên điện thoại chỉ hiện sau khi cuộn gần một màn, để không đè form.
- TOEIC chưa có landing riêng (chuyên gia quảng cáo đề nghị khi khóa TOEIC mở đủ bài học).

## Nội dung ở đâu, sửa thế nào

- **Quản trị web › Landing quảng cáo › Tất cả landing**: bảng mọi landing (tên, link, mẫu, kỳ thi, trạng thái, số đăng ký tư vấn từ landing đó), nút Sửa / Nhân bản / Xóa, khung Thêm landing (chọn mẫu). Mỗi landing có một trang sửa riêng trong menu; khung Xem trước là landing thật, bấm chữ để sửa.
- Dữ liệu ở `src/noi-dung.json` khóa `landings` (mảng). Mỗi landing: `id` (đường dẫn, chữ thường không dấu, số, gạch ngang), `on`, `name` (tên trong quản trị, hiện ở cột Nguồn của Yêu cầu tư vấn), `style` (`nhanh`, `buoi-hoc`, `hoc-phi`, `ky-thi`, `thi-gap`), `exam` (trống = cả hai; mẫu ky-thi, thi-gap bắt buộc VSTEP hoặc APTIS), các ô chữ, `faq` (trống = dùng câu hỏi chung chọn sẵn của mẫu + câu của kỳ thi). `landingsRetired`: đường dẫn đã xóa, để landing mới không dùng lại.
- Chữ mặc định của từng mẫu: `LAN_DEF` đầu `scripts/render.js` (dùng chung build và Quản trị web). Ô để trống thì web dùng chữ mặc định. Landing mới chép sẵn chữ mặc định vào ô cho dễ sửa. Đổi mẫu bố cục: ô còn đúng chữ mặc định của mẫu cũ đổi sang chữ của mẫu mới, chữ đã tự sửa giữ nguyên.
- Landing mới, bản nhân bản luôn bắt đầu ở trạng thái ẩn. Ẩn, xóa, đổi đường dẫn chỉ có hiệu lực sau Lưu thay đổi + Xuất bản. Đổi đường dẫn landing đang hiện thì admin nhắc đổi link trong quảng cáo (link cũ sẽ 404).
- `scripts/build.js` xóa thư mục `landing/` rồi dựng lại các landing đang hiện, nên landing ẩn/xóa biến khỏi web. Bản nội dung cũ không có khóa `landings` (lưu trước 17/12) thì không xóa: `lay-noi-dung.js` giữ danh sách landing đang có trong file, Quản trị web cũng tự lấy danh sách đang chạy khi mở bản cũ.
- **Số liệu, giá, khóa, ảnh app, Early bird, popup, form lấy từ chỗ chung**: giá và khóa theo admin app (đồng bộ hằng sáng), popup và form sửa ở Khối giá & đăng ký.
- CSS riêng ở cuối `assets/css/site.css` (tiền tố `.lan-`).

## Đo hiệu quả

- Form và popup gửi `/api/leads` như mọi trang, lưu vào Quản trị web › Yêu cầu tư vấn. Cột *Trang* là `/landing/<đường dẫn>/`, cột nguồn hiện "Landing <đường dẫn> · tên landing · utm_source · utm_campaign". Form đầu trang (v1) ghi *Loại* = "Form đầu trang", *Nút bấm* = "Form đăng ký @ đầu trang".
- Link quảng cáo nên gắn UTM, ví dụ: `https://thetutors.edu.vn/landing/v4/?utm_source=facebook&utm_medium=cpc&utm_campaign=vstep-b1-thang12&utm_content=v4`. Facebook tự thêm `fbclid`, Google tự thêm `gclid`; web giữ các mã này trong phiên và gửi kèm đăng ký. Tên chiến dịch có tên khóa (vd `vstep-b1`) thì popup chọn sẵn khóa đó.
- Mã đo lường (GA4, Google Ads, Meta Pixel, TikTok Pixel) điền ở Quản trị web như trang chính; landing dùng chung, nút liên hệ ghi sự kiện `generate_lead` / `Contact`.
- So sánh mẫu: lọc Yêu cầu tư vấn theo trang, chia cho số lượt click quảng cáo của từng link.

## Không lập chỉ mục Google

Landing có `<meta name="robots" content="noindex,follow">` và header `X-Robots-Tag: noindex, follow` (vercel.json), không nằm trong sitemap. Lý do: chỉ dùng cho quảng cáo, nội dung trùng ý trang VSTEP, APTIS nên không để tranh từ khóa với trang chính. Không chặn trong robots.txt (chặn thì Google không đọc được noindex, AdsBot vẫn vào kiểm trang được). `/landing/v1` (không dấu /) chuyển sang `/landing/v1/`.

## Kiểm tra

`scripts/kiem-tra.js` mở mọi landing vừa dựng (thư mục `landing/`) trên máy tính và điện thoại: không lỗi JS, có form và popup, có noindex, không có bánh răng, không tràn ngang; mở từng landing trong khung xem trước Quản trị web (dựng được, bấm chữ mở đúng ô); mở Landing quảng cáo › Tất cả landing, bấm Thêm landing, khung xem trước phải dựng được landing mới. Workflow sau khi đăng mở thử mọi `landing/*/` vừa dựng trên tên miền thật, phải trả 200. `vercel.json` nhận mọi đường dẫn `[a-z0-9-]+` (chuyển `/landing/x` sang `/landing/x/`, noindex).

## Tóm tắt nghiên cứu (16/12/2026)

**Đối thủ luyện VSTEP, APTIS đang làm gì**
- Prep (prepedu.com) chạy trang "Cam kết đầu ra VSTEP" có thời hạn khuyến mãi (16/9 đến 31/12/2026), kèm nhiều điều kiện (đầu vào, xem đủ video, làm đủ bài) mới được hoàn tiền. Mẫu chung của đối thủ: tiêu đề hứa kết quả, đếm ngược ưu đãi, form ngắn ngay đầu, nhiều số liệu "tỷ lệ đậu".
- Nhiều trung tâm quảng cáo "tỷ lệ đậu 95%", "B1 sau 1 tháng"; báo Tuổi Trẻ đã cảnh báo kiểu quảng cáo này. Học phí phổ biến 1,5 đến 3,5 triệu một khóa.
- APTIS ít đối thủ online tiếng Việt hơn VSTEP; có app nước ngoài (Aptis Trainer) tự chấm Viết, Nói bằng AI, miễn phí tải và bán trong app. Lệ phí thi APTIS khoảng 2.000.000đ.
- Cách mình khác: giá thấp hơn rõ (từ 22/12/2026 bán theo tháng, giá theo app), học thử bài đầu, đề có giải thích, không hứa đậu. Landing nhấn vào các điểm này, không chạy theo lời hứa kết quả.

**Chính sách quảng cáo cần giữ**
- Meta duyệt cả trang đích, không chỉ mẫu quảng cáo: trang vi phạm thì quảng cáo bị từ chối. Cấm hứa kết quả phi thực tế trong khoảng thời gian cụ thể, số liệu phần trăm không có bằng chứng, lời chứng thực phóng đại. Trang đích phải chạy được, không bị popup chặn hết nội dung.
- Meta cấm nói thẳng thuộc tính cá nhân trong nội dung quảng cáo ("Bạn sắp thi…", "Bạn trượt…"): tiêu đề landing dùng được, nhưng chữ trong mẫu quảng cáo nên viết kiểu "Luyện thi APTIS kịp ngày thi".
- Google Ads chấm trải nghiệm trang đích và tốc độ trên điện thoại (Google nêu chậm 1 giây có thể giảm tới 20% chuyển đổi), nội dung trang phải khớp quảng cáo.
- Luật Việt Nam: quảng cáo dịch vụ giáo dục không được gây nhầm lẫn về chất lượng, kết quả; giá ghi đúng giá bán.

**Yêu cầu của một landing tốt (đã áp dụng)**
- Một hành động chính, lặp ở đầu, giữa và cuối trang; form ngắn; số điện thoại bấm gọi được.
- Tải nhanh: HTML dựng sẵn, không thư viện, ảnh webp có bản nhỏ cho điện thoại, ảnh ngoài màn đầu tải lười.
- Tin cậy bằng điều có thật: đơn vị biên soạn, tư vấn gọi xác nhận trước khi thanh toán, một gói học mọi đầu ra VSTEP và APTIS, ảnh chụp app thật, chính sách bảo mật, thông tin công ty. Chưa có cảm nhận học viên VSTEP, APTIS thật nên chưa đưa.
- Đo được: UTM, gclid, fbclid, trang và vị trí nút đi theo từng đăng ký.

Nguồn: [Prep, Cam kết đầu ra VSTEP](https://prepedu.com/vi/vstep/score-guarantee-programme), [Tuổi Trẻ, Từ IELTS, TOEIC sinh viên rẽ sang thi VSTEP](https://tuoitre.vn/tu-ielts-toeic-sinh-vien-re-sang-thi-vstep-20240525083525688.htm), [Prep, Lệ phí thi Aptis](https://prepedu.com/vi/blog/le-phi-thi-aptis), [Aptis Trainer trên App Store](https://apps.apple.com/app/id6756222548), [Meta, Unrealistic outcomes](https://transparency.meta.com/policies/ad-standards/deceptive-content/unrealistic-outcomes), [Meta, Non-functional landing page](https://transparency.meta.com/policies/ad-standards/product-format-specific-policies/non-functional-landing-page/), [Google Ads, Evaluate the performance of your landing pages](https://support.google.com/google-ads/answer/7543502), [Google Ads, Mobile speed score](https://support.google.com/google-ads/answer/9238823). Ghi chú: một số trang (prepedu.com, transparency.meta.com) không mở được từ máy làm việc, phần tóm tắt dựa trên kết quả tìm kiếm.

## Form gọn theo mục đích bấm (17/12/2026, anh duyệt phác thảo)

Nút tư vấn mở form gọn (tên, số Zalo, kỳ thi không bắt buộc), ô tích "Xem giá và chọn gói luôn" ở đầu form mở rộng thành form chi tiết, bỏ tích thì thu gọn; nút chọn gói mở thẳng form chi tiết. Áp cho trang chính và 5 landing (README mục Form đăng ký tư vấn). Chuyên gia CRO: giữ 1 câu kỳ thi tùy chọn, giữ tên/số khi mở rộng, so sánh theo số đơn chốt chứ không chỉ số lead (cột Loại "Tư vấn (form gọn)"), sale cần mẫu tin Zalo mở đầu hỏi trình độ và ngày thi. Người duyệt độc lập bắt: kỳ thi bị nhớ sai khi bấm lại link Xem giá, tên/số không chép đè, mở lại sau khi mở rộng không về dạng gọn, link nhỏ hơn 44px, ô trùng trong Quản trị web, câu ra mắt bị ẩn nhầm (đã sửa hết). 
Cập nhật cùng ngày:
- Nút Quay lại điện thoại khi form đang mở rộng thì thu về dạng gọn, bấm lần nữa mới đóng popup (mở rộng đẩy thêm mục lịch sử `{lp:2}`; X/Esc lùi đủ 2 mục; nút Tới mở rộng lại; đã gửi xong thì Quay lại đóng luôn; mở lại ngay khi đang lùi lịch sử thì chờ lùi xong mới đẩy mục mới).
- Anh góp ý link "Xem giá và chọn gói" dưới chân form không ai thấy: đổi thành **ô tích "Xem giá và chọn gói luôn" ở đầu form** (kiểu ô tích `.agree` của web, nền nhạt, không viền màu), cả popup và form trên trang, trang chính và 5 landing. Form trên trang không chứa phần chọn gói nên ô tích ở đó mở popup đã mở rộng (chép tên, số, kỳ thi); trong popup bỏ tích là thu gọn. Bỏ ô Quản trị web "câu trước link xem giá" (`leadForm.priceAsk`).
- Người duyệt độc lập bắt: nút Tới đóng popup, đóng rồi mở lại nhanh làm lệch lịch sử, Quay lại sau khi gửi xong, ô tích ở form trên trang đọc sai trạng thái với trình đọc màn hình (đổi thành nút có ô vuông), focus khi mở, ghi chú Quản trị web khi tắt form gọn của popup. Đã sửa hết. Chuyên gia chuyển đổi: giữ hành vi Quay lại thu gọn, cần lối quay về form gọn nhìn thấy được trên máy tính (ô tích giải quyết), đề xuất đo số người xem giá rồi quay lại tư vấn (chưa làm, cột Loại lead đã phân biệt form gọn và chi tiết).

## Thẻ chọn gọn 1 hàng (17/12/2026, anh yêu cầu)

Anh góp ý thẻ "Dự kiến thi khi nào" rớt 2 hàng. Đổi sang thanh chọn đều cột (`.lp-seg`, như Bạn thi gì?) với chữ ngắn sửa ở Quản trị web. Rà mọi nhóm thẻ ở popup (cả 3 lựa chọn Một khóa / Cả lộ trình / Chưa chắc, 3 kỳ thi) và 8 trang ở 360, 390, 1366px bằng script Playwright đếm số hàng: sửa thêm thanh Kỳ thi / Trình độ hiện tại / Bậc cần đạt của Lập lộ trình (v3, v5) trên điện thoại thành đều cột 1 hàng. Khi rà phát hiện thêm lỗi: form mở rộng hiện trùng câu "Bạn thi gì?" của form gọn (CSS yếu hơn `.lp2 .lp-q`), đã sửa. Còn lại danh sách Bộ câu ở Học thử trên máy tính là cột dọc có chủ đích. Người duyệt độc lập: cách đoán Dự kiến thi theo ngày phụ thuộc thứ tự, nếu bỏ Chưa rõ thì chưa nhập ngày sẽ để trống (đã sửa); trên máy tính 2 ô "Dưới 1 tháng", "Trên 6 tháng" xuống 2 dòng trong ô (giữ, vì cột đều quan trọng hơn).

## v1 thêm ảnh app và dải giá (17/12/2026, anh chọn)

Anh hỏi sao v1 ngắn: v1 cố ý ngắn cho người đã biết trung tâm (quảng cáo nhắm lại, quảng cáo lấy số). Anh chọn thêm cho người lạ:
- Khối "Học trên app ITTs thế nào?" (17/12/2026, lần 2): 3 thẻ ý chính bấm được, điện thoại bên cạnh phát **clip quay thật từ app** của thẻ đang chọn (bài học, sổ câu sai, thi thử theo kỳ thi), hết clip tự sang thẻ sau; dùng đúng thành phần Xem app chạy của trang chủ (`.demo`). Thay cho bản 3 ảnh tĩnh làm cùng ngày, theo yêu cầu landing có video / ảnh động. Ảnh/clip mỗi thẻ: Quản trị web › Landing › v1 › Khối Học trên app › Các thẻ › Ảnh app (`{exImg}` = vstep/aptis). Bố cục máy tính (lần 3, sau góp ý anh): không vạch màu dưới thẻ (thẻ đang chọn nền nhạt, thanh thời gian là nền mờ dần), dải giá nằm trong cột trái dưới các thẻ, khối rộng hết khung, điện thoại 270px sát cột chữ. Landing Một bài học: cả 5 bước đều phát clip (lộ trình, học bài học, đọc hiểu, sổ câu sai, thi thử), điện thoại 250px để đọc được chữ. Màn đầu mọi landing giữ ảnh tĩnh (điểm tốc độ). Chi tiết: `docs/hieu-ung.md`.
- Dải giá (`priceStrip`, giá tự lấy từ bảng giá chung, ghi theo khóa và cả lộ trình, không "/tháng") ngay dưới, rộng bằng hàng thẻ; nút "Hỏi gói hợp với bạn" cuộn về form đầu trang.
- Câu yên tâm chọn icon theo nội dung (Zalo, gọi, đổi khóa) thay vì theo vị trí.
- Người duyệt độc lập lưu ý: khi Early bird chạy, dải giá đổi sang giá ưu đãi còn dòng "Từ … một khóa" đầu trang vẫn là giá thường (không sai, vì là "từ" giá gốc) — cần xem lại lúc bật Early bird; nút dải giá chưa ghi nguồn riêng cho lead.

## Ưu tiên Zalo (17/12/2026, anh yêu cầu)

Nguyên tắc: **liên hệ ưu tiên Zalo, không phải gọi điện. Chỗ nào chỉ hiện 1 số thì là Zalo; chỗ có 2 số thì Zalo đứng trước, hotline sau.** Áp dụng cho cả trang chính, 5 landing, nút Tư vấn nổi, chân trang, chính sách bảo mật.

- Đầu landing: nút `.lan-call` mở `zalo.me/<số Zalo>` (`data-track="zalo"`), icon line `zalo` (bong bóng chữ Z, `render.EXTRA_ICONS.zalo`). Máy tính: "Zalo <số>"; điện thoại: "Zalo"; màn hẹp dưới 360px: chỉ icon (có `aria-label`, `title`). Số lấy từ Quản trị web › Cài đặt (Số Zalo), không viết cứng.
- Khối liên hệ trang chính, landing: "Nhắn Zalo" trước "Gọi điện" (nhãn sửa ở Quản trị web › Khối Đăng ký: `chatLabel`, `callLabel`).
- Chữ hứa liên hệ: "tư vấn viên sẽ gọi lại" → "tư vấn viên sẽ nhắn Zalo…" (lead, tiêu đề popup, form cuối, mô tả SEO/chia sẻ, Hỏi đáp, Early bird). Câu cảm ơn: "sẽ nhắn Zalo… (chưa thấy bạn trên Zalo thì gọi điện)". Câu dự phòng khi gửi trùng: "liên hệ lại sớm".
- Chuyên gia CRO + người duyệt độc lập góp ý: giữ hotline ở chân trang cho người không dùng Zalo; giữ chữ "Zalo" trên điện thoại (icon Z đơn độc khó nhận ra); sự kiện đầu landing đổi từ `call` sang `zalo` nên **kiểm lại trigger chuyển đổi trong GTM/Ads** nếu đang đếm `call`.
- Còn lại (chưa làm): chữ `consult.intro`, `consult.doneText` ("trung tâm gọi lại tư vấn…") nằm trong dữ liệu **admin app** (`src/app-data.json` chép từ app), phải sửa ở admin app rồi đồng bộ; dòng phụ dưới ô số điện thoại "Không dùng Zalo? Tư vấn viên sẽ gọi"; trạng thái lead nội bộ thêm "Đã nhắn Zalo".

## Soát lại 17/12/2026 (anh yêu cầu xem nội dung, thiết kế đủ tốt chưa)

Có 4 lượt duyệt độc lập: người duyệt chung, chuyên gia quảng cáo/CRO, copywriter (giọng The Tutors), chuyên gia giao diện. Đã sửa:
- **Chữ**: v1 tiêu đề lợi ích trước ("Cần B1, B2? Chọn đúng khóa ngay từ đầu"); dòng giá "Từ {perMonth}/tháng, trả 1 lần cho 12 tháng" (không đọc nhầm là trả theo tháng); bỏ "như thật" và "luật nghe" (đề do trung tâm soạn theo cấu trúc); bỏ "chỉ mất 30 giây" ở khối làm thử (cả trang chính, vì 5 câu không xong trong 30 giây); v3 ghi rõ học phí không hoàn lại ngay màn đầu; Mentor ghi đúng "hỏi bài, chữa bài ngắn" (cả trang chính); bỏ "IELTS The Tutors" (tên thương hiệu là The Tutors); câu Core chỉ nói cho APTIS; v2 bước 2 không còn "bài học ngắn" (mâu thuẫn 50–60 phút), lời mời cuối nói rõ học thử bài đầu; v4 lời dẫn "4 kỹ năng, điện thoại hoặc máy tính, biết gần bậc nào"; v5 lời dẫn, dòng Fast Track; tiêu đề khối không lặp nhãn nhỏ.
- **Bố cục**: v1 thêm 3 dòng yên tâm ở cột trái đầu trang (máy tính), nút Đăng ký tư vấn trên đầu trang và nút cuối cuộn về form đầu trang (một form, không mở popup khác); v2 đổi ảnh đầu trang sang Trang chủ app (ảnh Lộ trình có cảnh báo "quá dày" làm người bận thấy mình trễ), thêm 2 dòng đánh dấu cho người bận (luyện nhanh 5 phút, app chia việc theo ngày thi), thẻ bước gọn hơn, thẳng lề; v3 dòng dưới thẻ giá ghi khóa lẻ 12 tháng khớp con số /tháng ở tiêu đề, thẻ giá hiện cả trên điện thoại; v4 bỏ dãy chip A2 › B1 (trông như nút mà không bấm được), điện thoại chỉ hiện ảnh điện thoại (ảnh máy tính thu nhỏ không đọc được); v4, v5 bỏ dải giá trùng với khối Học phí; v5 ảnh đầu trang là Lộ trình đếm ngược ngày thi, khối làm thử xuống sau Học phí; v2, v5 thêm câu hỏi "Viết, Nói chấm thế nào".
- **Form, popup**: form cuối mọi landing dùng bản gọn (tên, số, kỳ thi, khi nào thi, đồng ý), cột trái thêm 3 dòng yên tâm; popup mở từ nút tư vấn có tiêu đề tư vấn ("Để lại số, tư vấn viên gọi lại giúp bạn chọn khóa"), mở từ nút chọn gói giữ tiêu đề đăng ký học (sửa ở Popup & form đăng ký: `leadPop.titleTv`, `badgeTv`; áp dụng cả trang chính).
- **Giao diện chung**: dấu tích nằm ở dòng đầu khi chữ xuống 2 dòng; tên gói dài không đẩy giá lệch hàng; nút chọn trong Lập lộ trình và link "Đăng ký khóa này" cao 44px trên điện thoại; họa tiết nền chỉ quanh ảnh, không sau chữ, nút (18/12/2026, app docs/10 mục 35); điện thoại không còn họa tiết đè chữ.
- **Đo lường**: giữ thêm `ttclid` (TikTok) trong phiên và gửi kèm đăng ký; sự kiện có `landing_variant` (landing nào) để so 5 bản.

## Việc dev còn có thể làm

1. (Đã làm 17/12/2026) Nối landing vào Quản trị web: nhóm "Landing quảng cáo". Còn có thể làm: id cố định cho từng landing (trang sửa hiện đánh theo thứ tự `#/lp-<số>`, xóa landing thì số các landing sau dời), ô tạo link UTM có nút chép, đếm đăng ký theo khoảng ngày.
2. (Góp ý CRO 17/12, chưa làm vì đổi popup chung của cả web) Popup mở từ nút tư vấn: đưa ô Họ tên, Số điện thoại lên đầu, các câu chọn kỳ thi, gói xuống dưới (không bắt buộc); trang đã cố định kỳ thi thì ẩn câu "Bạn thi gì". Bộ tính lộ trình: gửi kèm trình độ, bậc, ngày thi vào ghi chú đăng ký, hoặc đặt ô số điện thoại ngay trong thẻ kết quả. Thêm sự kiện `popup_open`, `form_start` để đo tỷ lệ rơi.
2b. (Góp ý giao diện 17/12, chưa làm vì là nút chung cả web) Nút Đăng ký tư vấn trên đầu trang là kiểu đặc, đứng gần nút chính màn đầu: cân nhắc kiểu viền khi chưa cuộn qua màn đầu. Chữ nhỏ dưới 14px trên điện thoại ở bộ tính lộ trình, khối làm thử. Thẻ khóa: chữ "Mục tiêu A2" lặp với huy hiệu.
2c. Tin cậy (chỉ dùng dữ liệu thật): địa chỉ 5 cơ sở kèm bản đồ, mã số doanh nghiệp, video quay màn hình app 20–30 giây; cảm nhận học viên khi có.
2d. Anh đã chốt (17/12/2026): bỏ câu "Hơn 300 học viên đã đạt mục tiêu IELTS" (khối Đăng ký cuối trang chủ, VSTEP, APTIS); app ghi rõ Mentor "hỏi bài, chữa bài ngắn khi gọi video" ở gói Trọn bộ + Mentor và Mentor 3 tháng; popup tư vấn app nói "nhắn Zalo".
2e. **Việc tồn: chờ sale gửi chính sách** (học phí, quyền lợi Mentor, đổi khóa, hoàn phí, số học viên đạt mục tiêu). Có chính sách thì rà lại: khối Học phí, Hỏi đáp, landing v3 (checks, trustItems), câu chính sách trong popup, `trustText` khối Đăng ký, và bảng giá trong admin app.
3. Nhận tham số `?ky-thi=VSTEP|APTIS` cho v1, v2, v3 để chọn sẵn kỳ thi trong form, popup, lập lộ trình theo quảng cáo.
3. Lập lộ trình: khi "chưa kịp" thì gợi ý khóa APTIS B1 Fast Track (hiện chỉ gợi ý khi trình độ đã B1).
4. Khi có cảm nhận học viên VSTEP, APTIS thật: bật Cảm nhận học viên (v2 tự hiện).
5. (Đã làm 16/12/2026) Bỏ viền màu dùng để nhấn trên toàn web: thẻ khóa nên chọn có nhãn "Nên chọn" + nền nhạt, thẻ giá Nên chọn chỉ còn nền nhạt + nhãn, module bỏ vạch màu trên, ô Gói gợi ý, dòng tổng popup, chip khóa, thanh Early bird bỏ viền màu.
6. Mô tả khóa VSTEP B1 dùng chữ "Mini Mock, Full Mock" (lấy từ Quản trị web): nên đổi thành "đề thi thử ngắn / đầy đủ".
