# Luồng [afi] Tài trợ thành viên (web giữ, app đọc theo)

Từ 22/12/2026 toàn bộ quản lý, lấy mã, kích hoạt nằm ở web; app chỉ mở khóa. Một danh sách mã duy nhất trong Postgres của web (`web_tt_*`).

## Mô hình

| Thứ | Là gì | Giữ gì |
|---|---|---|
| **Trường** `T` | Đại học Văn Hiến... | tên, đang hợp tác |
| **Câu lạc bộ** `C` | câu lạc bộ, hội, khoa của một trường | trường, tên, đang hoạt động, giới hạn suất theo từng đợt (trống = không giới hạn) |
| **Trưởng nhóm** `L` | một NGƯỜI, đăng nhập bằng một mã TN-... | tên, số, đang được lấy mã, trần suất theo từng đợt |
| **Phân công** `A` | ai phụ trách câu lạc bộ nào | người, câu lạc bộ, từ ngày, đến ngày (trống = chưa hẹn ngày nghỉ) |
| **Đợt tài trợ** `P` | mức giảm, khóa, số tháng, hạn | áp dụng cho trường nào (trống = mọi trường trừ trường demo), trần cả đợt |
| **Mã** `G` | TV-XXXXXXXX, dùng một lần | đợt, câu lạc bộ, người cấp `l`, người đang giữ `o` (trống = người cấp), lúc cấp, người nhận |
| **Nhật ký** | ai làm gì, lúc nào | thêm vào, không sửa, không xóa |

Quan hệ người và câu lạc bộ là nhiều với nhiều, kể cả khác trường.

## Trần suất
Lấy N mã chỉ được khi N ≤ **mức nhỏ nhất** trong: trần của người đó ở đợt này trừ số mã họ đang giữ; giới hạn câu lạc bộ ở đợt này trừ số mã của câu lạc bộ (nếu có đặt); trần cả đợt trừ số mã cả đợt (nếu có đặt).
Mã đang tính vào trần: chưa dùng còn hạn, đã giữ chỗ, đã kích hoạt. Thu hồi hoặc hết hạn khi chưa dùng thì suất tự về người đang giữ mã. Mọi thay đổi chạy trong một khóa chung nên hai người bấm cùng lúc không vượt.

## Bảng quyền

| Việc | Quản trị | Trưởng nhóm | Thành viên |
|---|---|---|---|
| Tạo, sửa trường, câu lạc bộ, người, phân công, đợt, trần | có | không | không |
| Lấy mã | không (đặt trần cho người lấy) | câu lạc bộ mình đang phụ trách | không |
| Xem danh sách mã | tất cả | mọi mã của câu lạc bộ mình đang phụ trách, kể cả người cùng phụ trách cấp; số điện thoại chỉ 3 số cuối | mã của mình |
| Thu hồi mã chưa ai nhận | tất cả | mã mình đang giữ | không |
| Chuyển mã chưa ai nhận sang câu lạc bộ khác (cấp nhầm) | tất cả | mã mình đang giữ, sang câu lạc bộ mình đang phụ trách | không |
| Thu hồi mã đã có người nhận, cho đổi máy | có | không | không |
| Nhật ký | tất cả | không (thấy người cấp trên từng mã) | không |

## Tình huống
1. **Một câu lạc bộ, một trưởng nhóm**: không thấy bước chọn câu lạc bộ, không thấy cột người cấp. Quản trị nhập tên câu lạc bộ, tên người, số suất trong MỘT ô nhập.
2. **Một người, nhiều câu lạc bộ (kể cả khác trường)**: đăng nhập một lần, chọn câu lạc bộ ở đầu trang; đợt hiện theo trường của câu lạc bộ đó. Trần tính chung cho người trong một đợt.
3. **Hai người, một câu lạc bộ**: cùng thấy danh sách, mã có tên người cấp, mỗi người trần riêng, chỉ thu hồi mã mình giữ.
4. **Đổi trưởng nhóm giữa đợt** (Bàn giao): kết thúc phân công người cũ hôm nay, bắt đầu người mới. Mã đã phát vẫn dùng được. Mã chưa ai nhận của câu lạc bộ đó chuyển sang người mới giữ (người cấp giữ nguyên trong hồ sơ). Suất chưa lấy: chuyển cho người mới, hoặc thu về. Người cũ còn câu lạc bộ khác thì mặc định giữ lại suất.
5. **Trưởng nhóm nghỉ, chưa có người thay**: tắt Được lấy mã hoặc đặt đến ngày. Mã đã phát vẫn dùng được; sau này vẫn bàn giao được.
6. **Lộ mã TN**: đổi mã; có nút thu hồi một lượt mã chưa ai nhận.
7. **Câu lạc bộ ngừng, trường ngừng hợp tác**: không lấy thêm được mã, danh sách vẫn xem được, mã đã phát vẫn dùng được.
8. **Cấp nhầm câu lạc bộ**: chuyển mã chưa ai nhận sang câu lạc bộ đúng, cùng đợt áp dụng được, không vượt giới hạn câu lạc bộ nhận.
9. **Hạ trần thấp hơn số đã cấp**: mã đã cấp giữ nguyên, còn lại hiện 0.
10. **Đã có mã thì không xóa** được đợt, câu lạc bộ, người; chỉ tắt.

## Thành viên
Nhập mã trên web → chọn khóa → nhập số điện thoại → mã giữ cho số đó (chưa mở khóa) → sang app tạo tài khoản → khóa mở, lúc này mã mới tính là đã dùng. Thoát giữa chừng thì mở lại link, nhập đúng mã và số là làm tiếp. Mã đã giữ cho số khác thì báo rõ. Quản trị gỡ được số gõ nhầm.
Mã đã giữ chỗ mà quá hạn mã thì hết hạn như mã thường, suất về lại.
