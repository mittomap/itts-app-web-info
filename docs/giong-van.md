# Giọng văn The Tutors (áp dụng cho web giới thiệu và app)

> Tóm tắt từ skill giọng văn thương hiệu anh gửi 17/12/2026 (bản đầy đủ: `/mnt/project-files/skills/ielts-the-tutors-voice/SKILL.md`, viết cho blog IELTS). Ở đây chỉ giữ phần áp dụng cho web, app luyện thi **VSTEP, APTIS**. Bản giống hệt nằm ở `docs/10-nguyen-tac-hien-thi.md` mục 19 của repo app.
> **Tên thương hiệu của app, web là "The Tutors"** (anh chốt 17/12/2026), không dùng "IELTS The Tutors" làm tên thương hiệu. **Ngoại lệ cố ý, giữ nguyên:** câu nói về nguồn gốc nội dung, trung tâm đứng sau app (vd. "Nội dung do đội ngũ IELTS The Tutors biên soạn", khối Uy tín trung tâm, bảng vàng học viên IELTS). Tên app vẫn là "App ITTs". Tên fanpage và đường link có chữ `ielts` là tên, link thật, giữ nguyên. Không chắc thì để nguyên và hỏi anh.

## Câu nghe tự nhiên (22/12/2026, anh: "đọc nhiều chỗ ghê thật sự")

Đọc to từng câu trước khi xuất bản. Đủ chủ ngữ và từ nối, mỗi câu một ý, điều kiện viết đủ "Nếu / Khi bạn …". Gói không tự "học": viết "Với một gói, bạn học được cả lộ trình". Không dùng chữ nội bộ: đầu ra, kịp hạn, vừa trình độ, đường nhanh, nhịp học. 10 quy tắc và bảng câu cũ / câu mới: `docs/12-cach-viet-cau-chu.md` của **repo app**. `scripts/kiem-tra-cau-chu.js` (chạy trong `kiem-tra.js`) chặn đăng web khi còn câu cũ.

## Ngắn, cụ thể, không khẩu hiệu (22/12/2026, anh: "1 nùi chữ", "rất chi là vô tri", "học mấy tháng, trả bấy nhiêu =))))")

1. **Bỏ trước khi sửa.** Tiêu đề đã đủ ý thì để trống dòng phụ. Mỗi khối nhiều nhất một dòng phụ. Chỉ giữ dòng mà thiếu nó thì người xem làm sai hoặc hiểu nhầm giá, thời hạn.
2. **Thử tiêu đề bằng 4 câu:** app khác nói câu này có đúng không (đúng thì bỏ)? Người đọc kể lại được app làm gì không? Có con số, tên kỳ thi hay thứ nhìn thấy trên màn hình không? Đọc to có giống người nói không?
3. **Không câu đối hai vế, chơi chữ, giả tục ngữ.** Khối quen thuộc gọi thẳng tên: Học phí, Hỏi đáp, Các cơ sở.
4. **Không giục mua nhiều tháng.** Không "rẻ hơn", "tiết kiệm %", giá chia theo tháng. Nói giá một tháng rồi mời trả lời vài câu ở Tư vấn lộ trình, app tính số tháng. Không viết chữ "cá nhân hóa" cho khách đọc.
5. **Số từ nhiều nhất** (máy kiểm `MUC` trong `scripts/kiem-tra-cau-chu.js`): tiêu đề 13, dòng phụ 30 (nên dưới 15), gạch đầu dòng 20 (nên dưới 10), nút 7, câu trả lời Hỏi đáp 75. Dài hơn thì cắt, đừng nới số.

| Câu cũ | Câu mới |
|---|---|
| Từ hôm nay tới ngày thi, app hướng dẫn từng bước | Mở app là biết hôm nay học gì |
| Bạn học mấy tháng thì trả bấy nhiêu | Học phí |
| Bạn làm thử vài câu, câu nào sai có giải thích ngay | Làm thử 5 câu, sai có giải thích |
| Bạn cần đạt mức nào và khi nào thi? | Bạn cần mức nào, bao giờ thi? |
| Mỗi buổi có nhiều phần ngắn, bạn học lần lượt | Một buổi học có gì? |
| 4 khó khăn khi tự luyện thi và cách app giúp bạn | Tự luyện thi, bạn hay kẹt ở đâu? |
| Khi quên cách dùng, bạn mở Sổ tay | Không rõ nút nào thì mở Sổ tay |
| Tự học nhưng vẫn có người để hỏi | Có Mentor để hỏi bài |
| Chưa biết nên học thế nào? Bạn cứ hỏi tư vấn viên. | Hỏi tư vấn viên |

Cách viết học từ trang quen (đọc đoạn trích trên Google 22/12/2026): Cake "Mở Cake 2 phút, nhận voucher 100k", MoMo "Mua sắm tháng này, trả vào tháng sau", STUDY4 "Thư viện đề thi". Điểm chung: tiêu đề ngắn, gọi đúng tên thứ đang nói, có số hoặc thời gian, không giải thích thêm.

## Tin viết sẵn cho khách gửi đi (23/12/2026)

Tin chép sẵn để dán vào Zalo là lời của khách, đọc lên phải giống một người đang nhắn: "Chào trung tâm, mình muốn hỏi về khóa luyện thi VSTEP trên app. Trung tâm tư vấn giúp mình nhé." Không nhãn có dấu hai chấm, gạch đầu dòng, link trang. `kiem-tra.js` chặn.

## Viết như ai, cho ai

Viết như người tư vấn am hiểu luyện thi đang trả lời đúng câu hỏi của một người học: trả lời trước, đặt điều kiện ngay cạnh nhận định, rồi chỉ một việc họ làm được tiếp theo. Chuyên môn thể hiện qua cách giải thích (chỗ hay sai, cách tự kiểm), không qua lời tự khen.

| Đặc trưng | Trong câu chữ |
|---|---|
| Tự nhiên | Động từ quen: "chọn khóa", "làm lại", "nghe lại", "đối chiếu". Không "thực hiện việc...", "tiến hành...". |
| Đi thẳng vào việc | Câu đầu trả lời câu hỏi. Tiêu đề viết như người Việt hỏi ("Học bao lâu thì kịp ngày thi?"). |
| Thiết thực | Sau một lời khuyên có lý do, dấu hiệu nhận biết hoặc một việc người đọc làm thử được. |
| Có chừng mực | Không hứa chắc (đậu, tăng bậc, "về đích", "chắc chắn đúng"); cũng không trả lời kiểu "tùy mỗi người". Ước tính luôn ghi là để tham khảo. |
| Không gây sức ép | Không "nhanh tay kẻo lỡ", "đừng bỏ lỡ", "thần tốc", "bứt phá". Ưu đãi nói rõ giá, hạn, điều kiện là đủ. |
| Lấy người học làm trung tâm | Không lên lớp, không gắn nhãn ("lười", "mất gốc"), không đổ phần còn lại lên "sự chăm chỉ của bạn". |

## Xưng hô

- Nói với học viên, người xem web: **"bạn"**, nhất quán trên mọi trang. Không lẫn "các em", "anh chị", "quý học viên".
- Bạn đồng hành (các bé) xưng "mình" hoặc tên bé, gọi "bạn", giọng vui, có thể dùng "nha", "nè". Đây là lời nhân vật, được phép tếu hơn phần còn lại, nhưng vẫn không hứa chắc kết quả.
- Người trực phòng Mentor: chữ học viên thấy gọi là **"Mentor"** (Mentor có thể là thầy hoặc cô). "Thầy/Cô" chỉ dùng ở chỗ đã có cài đặt cách gọi riêng từng Mentor (câu gọi ghi âm, tên hiển thị như "Thầy Danh").
- Câu mẫu học viên tự viết gửi Mentor (gợi ý trong ô nhập) giữ giọng của học viên ("em"), vì đó là lời học viên.
- Chữ cho nhân sự (Quản trị web, admin app, Cổng Mentor) gọi người đọc là "bạn", nói theo việc cần làm, tránh thuật ngữ kỹ thuật khi không cần.

## Rà trước khi đăng

- Đọc riêng tiêu đề và câu đầu: người đọc đã biết câu trả lời chưa?
- Các cụm cần đọc lại (không phải danh sách cấm, mà là dấu hiệu câu đang rỗng): "Trong bối cảnh hiện nay", "đóng vai trò vô cùng quan trọng", "không chỉ... mà còn..." lặp lại, "hoàn toàn miễn phí", "giúp bạn" ở mọi câu. Thử bỏ cụm đó; câu còn mơ hồ thì thay bằng hành động hoặc hệ quả cụ thể.
- Không bịa số liệu, lời học viên, kết quả thi. Giá, chính sách, số buổi lấy từ app (biến `{...}`), không ghi cứng. Câu đã được anh duyệt giữ nguyên ý. Câu "Hơn 300 học viên đã đạt mục tiêu IELTS" đã bỏ (17/12/2026, chưa có số đối chiếu); có số thật từ sale thì mới thêm lại.
- Bỏ lời mời đăng ký đi, phần còn lại vẫn phải có ích.

## Độ dài cho người đọc lướt (gọt toàn web 17/12/2026)

Học viên lướt trên điện thoại, nhiều khối thu lại chỉ còn nhãn + tiêu đề. Đo chữ bằng cách đếm tiếng hiển thị từng khối (trang chủ 1.523 → 1.273, VSTEP 3.171 → 2.711, APTIS 3.063 → 2.642; phần chữ được gọt giảm 25%, trò chơi Học thử, bảng đề, bảng quy đổi, lời các bé giữ nguyên).

| Thành phần | Tối đa |
|---|---|
| Tiêu đề khối | khoảng 10 chữ, không quá 2 dòng ở 390px |
| Đoạn dưới tiêu đề | 1 câu, khoảng 20 chữ; tiêu đề đã đủ ý thì để trống (ô trống = không hiện) |
| Mô tả thẻ, bước | 1 câu, khoảng 15 chữ |
| Gạch đầu dòng | khoảng 10 chữ; danh sách 3 đến 4 mục |

- **Mỗi cam kết nói một lần, ở chỗ người xem cần:** đổi mục tiêu trong gói và không hoàn lại nằm trong dòng tin cậy ngay dưới bảng giá (không để chữ nhỏ cuối khối); "không mất phí, không ép mua" nằm cạnh form; "tháng Mentor tính từ lúc bấm Bắt đầu" ở thẻ giá.
- Không lặp ý giữa tiêu đề và đoạn dưới, giữa dòng phụ dưới giá và gạch đầu dòng, giữa câu bé nói và chữ quanh nó.
- Không gọt: giá, thời hạn, gói gồm kỳ thi nào, học phí không hoàn lại, xác nhận gói rồi mới thanh toán, giờ Mentor, các câu "chỉ để tham khảo", chữ "tự chấm", đoạn pháp lý chân trang, câu nguồn gốc nội dung.
- Liên hệ ưu tiên Zalo: nút liên hệ nổi để Nhắn Zalo đầu tiên; câu trả lời nhắc kênh liên hệ thì nói Zalo trước.

## Ví dụ đã sửa (17/12/2026)

| Trước | Sau | Vì sao |
|---|---|---|
| Học xong có chắc chắn đậu không? … phần còn lại nằm ở sự chăm chỉ của bạn. | Học xong có chắc đậu không? … Trước ngày thi, làm vài đề thi thử bấm giờ để thấy phần nào còn yếu và ôn thêm đúng phần đó. | Bỏ câu lên lớp, thay bằng một việc làm được |
| Lộ trình này ổn áp đó! / Học đều … là về đích. | Nhịp này vừa sức, mình bắt đầu thôi nha! / Giữ đều mỗi ngày một buổi ngắn nha. | Không hứa "về đích", không lặp tiêu đề "Kịp ngày thi" ngay bên dưới |
| Học xong một buổi, bạn có cả kiến thức lẫn kỹ năng làm bài. | Mỗi buổi đi từ từ vựng, ngữ pháp tới bài làm đúng dạng đề, nên học xong là làm thử được ngay dạng câu đó. | Nói cụ thể buổi học có gì |
| … thi thử có chấm điểm (landing kỳ thi) | … thi thử bấm giờ, Nghe Đọc chấm ngay | Viết, Nói trong app là tự chấm |
| Chỉ {gio} giờ thôi, nhanh tay kẻo lỡ (app, Early bird) | Giá ưu đãi trong {gio} giờ | Bỏ giọng thúc ép |
| Thầy tạm nghỉ chút, quay lại ngay (app, Hỏi Mentor) | Mentor tạm nghỉ một lát, sẽ quay lại | Mentor có thể là cô |
| Chưa biết chọn khóa nào? Để lại số điện thoại, tư vấn viên sẽ nhắn Zalo cho bạn. (4 dòng trên điện thoại) | Chưa biết chọn khóa nào? Tư vấn viên nhắn Zalo giúp bạn. | Việc "để lại số" đã có ở câu dưới và form |
| Thêm Mentor kèm riêng? (popup) | Thêm Mentor? | Mentor là xếp hàng gọi video, không phải kèm riêng |
| SVTEP & APTIS by The Tutors | VSTEP & APTIS by The Tutors | Lỗi chính tả ở màn đầu trang chủ |
