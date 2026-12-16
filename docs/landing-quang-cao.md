# Landing chạy quảng cáo (/landing/v1/ … /landing/v5/)

Làm ngày 16/12/2026 theo yêu cầu của anh: 5 mẫu landing nhiều phong cách để chạy quảng cáo Facebook, Google, TikTok, đo xem mẫu nào ra đăng ký tốt nhất rồi giữ lại, sửa tiếp.

## Năm mẫu

| Đường dẫn | Phong cách | Dành cho ai | Bố cục |
|---|---|---|---|
| `/landing/v1/` | Đăng ký nhanh, tối giản | Người đã biết mình cần B1/B2, ít kiên nhẫn (quảng cáo chuyển đổi, retarget) | Màn đầu: tiêu đề + form ngắn (tên, số, kỳ thi, dự kiến thi). Dưới: số liệu, 3 điểm chính + ảnh app, dòng tin cậy, 4 hỏi đáp |
| `/landing/v2/` | Kể chuyện: một buổi học | Người bận đi làm, chưa tin tự học được (quảng cáo nhận thức) | 5 bước của một buổi học, mỗi bước một ảnh chụp app thật, dải giá, chơi thử 30 giây, hỏi đáp, form |
| `/landing/v3/` | Học phí, so sánh gói | Người đang so giá nhiều nơi | Thẻ gói nên chọn ở màn đầu (ẩn trên điện thoại), 3 thẻ giá, bảng so sánh 3 gói (điện thoại xếp dọc), lập lộ trình tính học phí, hỏi đáp học phí, form |
| `/landing/v4/` | Tập trung VSTEP | Người tìm VSTEP B1/B2 (tốt nghiệp, cao học) | Các khóa VSTEP + dải giá, quy đổi điểm, chơi thử VSTEP, cấu trúc đề, học phí, hỏi đáp VSTEP, form |
| `/landing/v5/` | APTIS thi gấp | Người đã có lịch thi APTIS, sợ không kịp | Nút đầu là tính lộ trình theo ngày thi, các khóa APTIS (có B1 Fast Track), cấu trúc đề, chơi thử APTIS, học phí, hỏi đáp, form |

Chung cho cả 5: đầu trang chỉ có logo, nút gọi hotline, nút Đăng ký tư vấn (không menu, không bánh răng quản trị, để người xem không đi lạc); chân trang gọn (hotline, Zalo, website app, chính sách bảo mật, lời miễn trừ không phải đơn vị tổ chức thi); vẫn có popup đăng ký chọn gói và nút Tư vấn nổi như trang chính; Early bird (nếu đang chạy) tự hiện thanh và đổi giá như trang chính.

## Nội dung ở đâu, sửa thế nào

- **Chữ riêng của landing đang viết cứng** trong `scripts/render.js` (tìm "Landing chạy quảng cáo": `LAN`, `lanV1` … `lanV5`). Anh dặn tạm thời chưa nối Quản trị web. Muốn đổi chữ thì sửa ở đó rồi build như mọi lần.
- **Số liệu, giá, khóa, ảnh app, Early bird, popup, form, hỏi đáp lấy từ chỗ chung**: giá và khóa theo admin app (đồng bộ hằng sáng), câu hỏi đáp chọn từ danh sách hỏi đáp của Quản trị web (`faqPick([số thứ tự])`), chữ trong form và popup theo Quản trị web › Popup & form đăng ký.
- CSS riêng ở cuối `assets/css/site.css` (tiền tố `.lan-`).
- Trang landing hiện cả trong khung xem trước của Quản trị web nhưng chưa có ô sửa.

## Đo hiệu quả

- Form và popup gửi `/api/leads` như mọi trang, lưu vào Quản trị web › Yêu cầu tư vấn. Cột *Trang* là `/landing/vN/`, cột nguồn hiện "Landing vN · tên mẫu · utm_source · utm_campaign". Form đầu trang (v1) ghi *Loại* = "Form đầu trang", *Nút bấm* = "Form đăng ký @ đầu trang".
- Link quảng cáo nên gắn UTM, ví dụ: `https://thetutors.edu.vn/landing/v4/?utm_source=facebook&utm_medium=cpc&utm_campaign=vstep-b1-thang12&utm_content=v4`. Facebook tự thêm `fbclid`, Google tự thêm `gclid`; web giữ các mã này trong phiên và gửi kèm đăng ký. Tên chiến dịch có tên khóa (vd `vstep-b1`) thì popup chọn sẵn khóa đó.
- Mã đo lường (GA4, Google Ads, Meta Pixel, TikTok Pixel) điền ở Quản trị web như trang chính; landing dùng chung, nút liên hệ ghi sự kiện `generate_lead` / `Contact`.
- So sánh mẫu: lọc Yêu cầu tư vấn theo trang, chia cho số lượt click quảng cáo của từng link.

## Không lập chỉ mục Google

Landing có `<meta name="robots" content="noindex,follow">` và header `X-Robots-Tag: noindex, follow` (vercel.json), không nằm trong sitemap. Lý do: chỉ dùng cho quảng cáo, nội dung trùng ý trang VSTEP, APTIS nên không để tranh từ khóa với trang chính. Không chặn trong robots.txt (chặn thì Google không đọc được noindex, AdsBot vẫn vào kiểm trang được). `/landing/v1` (không dấu /) chuyển sang `/landing/v1/`.

## Kiểm tra

`scripts/kiem-tra.js` mở cả 5 landing trên máy tính và điện thoại: không lỗi JS, có form và popup, có noindex, không có bánh răng, không tràn ngang. Workflow sau khi đăng mở thử `/landing/v1/` … `/landing/v5/` trên tên miền thật, phải trả 200.

## Tóm tắt nghiên cứu (16/12/2026)

**Đối thủ luyện VSTEP, APTIS đang làm gì**
- Prep (prepedu.com) chạy trang "Cam kết đầu ra VSTEP" có thời hạn khuyến mãi (16/9 đến 31/12/2026), kèm nhiều điều kiện (đầu vào, xem đủ video, làm đủ bài) mới được hoàn tiền. Mẫu chung của đối thủ: tiêu đề hứa kết quả, đếm ngược ưu đãi, form ngắn ngay đầu, nhiều số liệu "tỷ lệ đậu".
- Nhiều trung tâm quảng cáo "tỷ lệ đậu 95%", "B1 sau 1 tháng"; báo Tuổi Trẻ đã cảnh báo kiểu quảng cáo này. Học phí phổ biến 1,5 đến 3,5 triệu một khóa.
- APTIS ít đối thủ online tiếng Việt hơn VSTEP; có app nước ngoài (Aptis Trainer) tự chấm Viết, Nói bằng AI, miễn phí tải và bán trong app. Lệ phí thi APTIS khoảng 2.000.000đ.
- Cách mình khác: giá thấp hơn rõ (Khóa lẻ 490.000đ, Trọn bộ 1.290.000đ), học thử buổi đầu, đề có giải thích, không hứa đậu. Landing nhấn vào các điểm này, không chạy theo lời hứa kết quả.

**Chính sách quảng cáo cần giữ**
- Meta duyệt cả trang đích, không chỉ mẫu quảng cáo: trang vi phạm thì quảng cáo bị từ chối. Cấm hứa kết quả phi thực tế trong khoảng thời gian cụ thể, số liệu phần trăm không có bằng chứng, lời chứng thực phóng đại. Trang đích phải chạy được, không bị popup chặn hết nội dung.
- Meta cấm nói thẳng thuộc tính cá nhân trong nội dung quảng cáo ("Bạn sắp thi…", "Bạn trượt…"): tiêu đề landing dùng được, nhưng chữ trong mẫu quảng cáo nên viết kiểu "Luyện thi APTIS kịp ngày thi".
- Google Ads chấm trải nghiệm trang đích và tốc độ trên điện thoại (Google nêu chậm 1 giây có thể giảm tới 20% chuyển đổi), nội dung trang phải khớp quảng cáo.
- Luật Việt Nam: quảng cáo dịch vụ giáo dục không được gây nhầm lẫn về chất lượng, kết quả; giá ghi đúng giá bán.

**Yêu cầu của một landing tốt (đã áp dụng)**
- Một hành động chính, lặp ở đầu, giữa và cuối trang; form ngắn; số điện thoại bấm gọi được.
- Tải nhanh: HTML dựng sẵn, không thư viện, ảnh webp có bản nhỏ cho điện thoại, ảnh ngoài màn đầu tải lười.
- Tin cậy bằng điều có thật: đơn vị biên soạn, tư vấn gọi xác nhận trước khi thanh toán, đổi khóa 7 ngày (chưa học quá 3 buổi), ảnh chụp app thật, chính sách bảo mật, thông tin công ty. Chưa có cảm nhận học viên VSTEP, APTIS thật nên chưa đưa.
- Đo được: UTM, gclid, fbclid, trang và vị trí nút đi theo từng đăng ký.

Nguồn: [Prep, Cam kết đầu ra VSTEP](https://prepedu.com/vi/vstep/score-guarantee-programme), [Tuổi Trẻ, Từ IELTS, TOEIC sinh viên rẽ sang thi VSTEP](https://tuoitre.vn/tu-ielts-toeic-sinh-vien-re-sang-thi-vstep-20240525083525688.htm), [Prep, Lệ phí thi Aptis](https://prepedu.com/vi/blog/le-phi-thi-aptis), [Aptis Trainer trên App Store](https://apps.apple.com/app/id6756222548), [Meta, Unrealistic outcomes](https://transparency.meta.com/policies/ad-standards/deceptive-content/unrealistic-outcomes), [Meta, Non-functional landing page](https://transparency.meta.com/policies/ad-standards/product-format-specific-policies/non-functional-landing-page/), [Google Ads, Evaluate the performance of your landing pages](https://support.google.com/google-ads/answer/7543502), [Google Ads, Mobile speed score](https://support.google.com/google-ads/answer/9238823). Ghi chú: một số trang (prepedu.com, transparency.meta.com) không mở được từ máy làm việc, phần tóm tắt dựa trên kết quả tìm kiếm.

## Việc dev còn có thể làm

1. Nối chữ landing vào Quản trị web (nhóm "Landing quảng cáo", mỗi mẫu một trang sửa) khi anh muốn tự sửa.
2. Nhận tham số `?ky-thi=VSTEP|APTIS` cho v1, v2, v3 để chọn sẵn kỳ thi trong form, popup, lập lộ trình theo quảng cáo.
3. Lập lộ trình: khi "chưa kịp" thì gợi ý khóa APTIS B1 Fast Track (hiện chỉ gợi ý khi trình độ đã B1).
4. Khi có cảm nhận học viên VSTEP, APTIS thật: bật Cảm nhận học viên (v2 tự hiện).
5. (Đã làm 16/12/2026) Bỏ viền màu dùng để nhấn trên toàn web: thẻ khóa nên chọn có nhãn "Nên chọn" + nền nhạt, thẻ giá Nên chọn chỉ còn nền nhạt + nhãn, module bỏ vạch màu trên, ô Gói gợi ý, dòng tổng popup, chip khóa, thanh Early bird bỏ viền màu.
6. Mô tả khóa VSTEP B1 dùng chữ "Mini Mock, Full Mock" (lấy từ Quản trị web): nên đổi thành "đề thi thử ngắn / đầy đủ".
