# 7 trang chính sách: nối từng ý với app, web, máy chủ

Đăng 28/12/2026; bản đang áp dụng có hiệu lực 31/12/2026 (Chính sách bảo mật thêm Meta Pixel, Conversions API, ô đồng ý gửi số điện thoại đã mã hóa; trước đó 30/12/2026: Mentor theo ngày, tháng, buổi; Giáo viên 1-1; giờ trực và số phút mỗi lượt). Một nguồn chữ: `policies` trong `src/noi-dung.json`, sửa ở **Quản trị web › Chính sách**. Từ đó sinh ra 7 trang, cột Chính sách ở chân trang, và `assets/data/chinh-sach.json` cho hợp đồng trong app (`src/js/hop-dong.js` của repo app). Không chép chữ chính sách sang chỗ khác.

## Đổi chính sách thì làm gì

0. **Đổi giá, giờ trực, thời hạn, tài khoản nhận tiền: chỉ sửa ở admin app rồi Xuất bản** (anh 31/12/2026). Chính sách tự lấy số mới, ngày hiệu lực tự thành ngày đó (`src/chinh-sach-bien.json` giữ số của bản trước để so), hợp đồng cũ vẫn mở bản cũ. Mỗi lần đổi là một file kèm giờ phút (`chinh-sach-2026-12-31-1432.json`), nên đổi mấy lần trong ngày cũng không lẫn. Ô nào admin app để trống hay nhóm bán đang tắt thì chính sách giữ số cũ, lượt dựng ghi cảnh báo (`scripts/noi-gia.js`). Tức là bấm Xuất bản ở admin app cũng là đổi chính sách đang công khai. Không cần sửa gì ở đây.
1. Sửa chữ trong Quản trị web. **Đổi quyền lợi hay nghĩa vụ thì đổi luôn Ngày hiệu lực** (`policies.date`): mỗi ngày là một file `chinh-sach-<ngày>.json`, hợp đồng cũ vẫn mở đúng bản lúc mua. Sửa lỗi chính tả thì giữ ngày. Không xóa file ngày cũ.
2. Tra bảng dưới, sửa chỗ tương ứng ở app. App đổi trước thì cũng tra ngược từ bảng này.
3. `node scripts/kiem-tra-chinh-sach.js ../itts-appweb` và, ở repo app, `node scripts/chinh-sach-test.js`.
4. Tờ khai Sở Công Thương ghi cùng thông tin: sửa theo, kiểm bằng `kiem.js` (bộ nhớ dự án `thong-bao-bct`).

Cách viết nội dung: `## ` và `### ` là đề mục, `- ` gạch đầu dòng, `1. ` đánh số, `| a | b |` là bảng, ` // ` xuống dòng trong ô, `[chữ](../duong-dan/)` là link. Mỗi thông tin một dòng. Số tiền, tài khoản, liên hệ dùng biến, web tự điền từ app: `{gia1}` `{gia1M}` `{gia15}` `{giaDaHoc5}` `{giaHoan15}` `{giaBuoi15}` `{giaBuoi15M}` `{giaDoi}` `{gioMentor}` `{phutLuot}` `{soLanGoi}` `{giayGoi}` `{nganHang}` `{soTaiKhoan}` `{email}` `{hotline}` `{hotlineSo}` `{zalo}`.

## Bảng nối

Đường dẫn bắt đầu bằng `app:` là repo app.

| Ý trong chính sách | Trang, mục | Chỗ thật | Kiểm |
|---|---|---|---|
| Giá gói app, Mentor | Giá và thanh toán 1 | Không ghi số, dẫn tới Học phí; giá sửa ở admin app › Bán hàng | giá: `kiem-tra-ban.js` |
| Giá Mentor 1-1, Giáo viên 1-1, ví dụ hoàn, ví dụ đổi người dạy | Đổi gói, hoàn tiền 1 | Biến lấy từ `A.TUTOR.gia` của app (mốc 1 buổi, 15 buổi) | `kiem-tra-chinh-sach.js` |
| Buổi Mentor 1-1, Giáo viên 1-1 dài 60 phút, mua 1 đến 20 buổi, dùng trong 6 tháng, dời lịch báo trước 24 giờ | Cung cấp dịch vụ 2 | Biến `{phutBuoi}`, `{buoiMax}`, `{hanBuoi}`, `{doiGio}` từ `app: A.TUTOR` (`mins`, `max`, `han`, `doi`), admin app › Bảng giá; lịch, số buổi đã học: tư vấn viên ghi ở Google Sheet của trung tâm | `kiem-tra-noi-gia.js` |
| Giờ trực Mentor, mỗi lượt mấy phút, gọi mấy lần | Cung cấp dịch vụ 2 | Biến lấy từ `app: A.MENTOR_ROOM` (`slots`, `turnMins`, `maxCalls`, `callSecs`), đổi ở admin app › Mentor › Khung giờ & phòng | `kiem-tra-chinh-sach.js` |
| Mentor theo ngày, theo tháng cần có gói app còn hạn; Mentor 1-1, Giáo viên 1-1 thì không | Cung cấp dịch vụ 2 | `app: A.mentorCap` | `app: kem1-test.js` |
| Tài khoản nhận tiền | Giá và thanh toán 2 | `app: A.PAYMENT` (admin app › Bán hàng › Thanh toán) | `kiem-tra-chinh-sach.js` |
| QR hiện sau khi gửi đơn, mở gói khi nhận đủ tiền | Điều khoản 2, Giá và thanh toán 2 | `app: views/checkout.js`, `order.gs`, `don.ts` | `app: order-test.js` |
| Đánh dấu đồng ý trước khi gửi đơn | Điều khoản 2 | `app: UI_TEXT.coAgree`, `ThanhToan.tsx` `DongY`; máy chủ ghi giờ: `order.gs` `dongY`, `orders.terms_agreed_at`; admin app › Đơn chuyển khoản | `app: chinh-sach-test.js` |
| Đơn giữ 24 giờ, quá hạn trung tâm có thể hủy | Giá và thanh toán 2 | Nhân viên hủy ở admin app › Đơn chuyển khoản | làm tay |
| Mua trên web: đồng ý ở form, hợp đồng trong Hồ sơ sau khi được cấp gói | Giá và thanh toán 2 | `leadForm.agree`; `app: hop-dong.js` `laCap` (mã CAP) | `app: chinh-sach-test.js` |
| Hợp đồng xem lại, tải về trong tài khoản | Điều khoản 2 | `app: hop-dong.js`, nút ở biên nhận và Lịch sử mua | `app: chinh-sach-test.js` |
| Dưới 18 tuổi cha mẹ đồng ý khi mua | Điều khoản 1, Cung cấp dịch vụ 5 | `app: UI_TEXT.coAgree` | `app: chinh-sach-test.js` |
| Dưới 16 tuổi cha mẹ đồng ý khi tạo tài khoản, đăng ký thi | Bảo mật 4 | `app: UI_TEXT.signupPrivacy`, `erTeen` | `app: chinh-sach-test.js` |
| Tối đa 3 thiết bị | Điều khoản 4, Cung cấp dịch vụ 5 | `app: tk.gs` `tkOpen`, `tai-khoan.ts` `mo`, `UI_TEXT.tkDev` | `app: chinh-sach-test.js` |
| Không học cùng lúc hai máy; nhắc, khóa tài khoản vi phạm | Điều khoản 4, 5 | Quy định. Nhân viên khóa ở admin app › Học viên › Tạm khóa; hai máy cùng lúc chưa chặn (`app: docs/04` dòng 8d2) | `app: hoc-vien-test.js` |
| Nút "Đổi, bảo lưu, dừng gói" | Đổi gói, hoàn tiền 3 | `app: UI_TEXT.dsT`, `hop-dong.js`, Hồ sơ | cả hai bài |
| Hoàn 100% trong 3 ngày, chưa dùng, từ 3 tháng | Đổi gói, hoàn tiền 1 | Biến `{hoanNgay}`, `{hoanThang}` từ `app: A.PAYMENT` (admin app › Thanh toán); câu ngắn `app: UI_TEXT.noRefund`, `dsDungS`, web `sections.hoc-phi.trust`, Hỏi đáp dùng cùng biến | `kiem-tra-noi-gia.js`, `app: noi-gia-test.js` |
| Đổi gói trong 7 ngày, chưa quá 3 bài | Đổi gói, hoàn tiền 1 | Biến `{doiNgay}`, `{doiBai}` từ `app: A.PAYMENT`; `app: UI_TEXT.swapNote`, `dsDoiS`, trợ lý bé `doi-khoa` dùng cùng biến | như trên |
| Bảo lưu một lần, 30 ngày, từ 3 tháng | Cung cấp dịch vụ 3 | Biến `{luuNgay}`, `{hoanThang}` từ `app: A.PAYMENT`; `app: UI_TEXT.dsLuuS`, trợ lý bé `bao-luu`; nhân viên bù ở admin app › Học viên › Cấp gói | như trên |
| Chưa đạt thì học tiếp miễn phí | Cung cấp dịch vụ 4 | Nhân viên xét, cấp ở admin app › Học viên › Cấp gói | làm tay |
| Mentor chỉ mua khi có gói app, không dài hơn gói app | Cung cấp dịch vụ 1 | `app: account.js` `mentorCap`, `mentorKem` | `app: ban-test.js` |
| Báo trước khi hết hạn | Điều khoản 2 | App hiện Sắp hết hạn; nhân viên nhắn (`app: docs/04` dòng 8d2) | làm tay |
| Trả lời trong 3 ngày, chuyển tiền ngày 10 hoặc 25 | Đổi gói, hoàn tiền 3, Khiếu nại 3 | Nhân viên (`app: docs/03`) | làm tay |
| Dữ liệu thu, bên nhận (Vercel, Google, Zoom, VietQR...), thời hạn lưu | Bảo mật 2, 3 | `server/`, `app: scripts/apps-script/`, `app: next/lib/may-chu/`, `THI_KEEP`, `bnClean` | đọc lại khi đổi máy chủ |
| Tên công ty, mã số, trụ sở, người đại diện | Thông tin doanh nghiệp, chân trang `footer.biz`; app: chân trang trang khách đọc `assets/data/chan-trang.json` (build.js ghi) | Giấy đăng ký doanh nghiệp | `app: chan-trang-test.js` |

**Khi chuyển máy chủ, dữ liệu sang nhà cung cấp khác:** sửa bảng bên nhận ở Chính sách bảo mật mục 3 và mục hosting của tờ khai trong cùng đợt.

## Luật đòi gì, đối chiếu ngày 30/12/2026

Nguồn: Luật Thương mại điện tử số 122/2025/QH15 (Công báo số 41), Nghị định 248/2026/NĐ-CP (Công báo số 407). Bài chia sẻ của một chủ web bán điện thoại trong nhóm Facebook chỉ là kinh nghiệm cá nhân, điểm nào dùng được đã kiểm lại ở đây.

| Điều | Luật đòi | Mình đang có |
|---|---|---|
| NĐ 248 Điều 4 | Tên, trụ sở, người đại diện; số, ngày cấp, nơi cấp đăng ký doanh nghiệp | Chân trang web, trang Thông tin doanh nghiệp |
| NĐ 248 Điều 17 khoản 1a | Mọi nội dung Chương II hoặc link tới chúng nằm trên màn hình chính, dễ phân biệt | Chân trang web và chân trang khách của app, đủ 7 link |
| Luật Điều 3 khoản 8 | Chức năng đặt hàng trực tuyến là chức năng cho giao kết hợp đồng điện tử trên nền tảng | App: `PAYMENT.buyOn`. Tắt thì khách mua qua tư vấn viên. Form đăng ký trên web có ô đồng ý, có thể vẫn bị coi là đặt hàng, nên cứ nộp thông báo sớm |
| Luật Điều 12 | Trước khi đặt hàng: khách thấy và đồng ý gói, giá, thời hạn, cách trả tiền, sửa được. Sau khi đặt: xem lại được trong tài khoản | Ô đồng ý và hợp đồng trong Hồ sơ của app |
| Luật Điều 14 khoản 1 | Thông báo với cơ quan nhà nước trước khi vận hành nền tảng có đặt hàng trực tuyến | Chưa nộp |
| NĐ 248 Điều 23 khoản 1 | Phải được xác nhận thông báo trước khi vận hành | Giữ `buyOn` tắt tới khi được xác nhận |
| NĐ 248 Điều 23 khoản 3 | Đổi tên miền, người chịu trách nhiệm, đăng ký doanh nghiệp, điều kiện hoạt động hoặc điều kiện giao dịch đã công khai thì nộp sửa đổi trong 20 ngày làm việc (đổi mã số thuế thì chấm dứt thông báo, khoản 4c) | Sau khi nộp, lần nào sửa 7 trang này cũng phải xem có cần nộp sửa đổi |
| NĐ 248 Điều 23 khoản 5a | Không trả lời yêu cầu trên hệ thống quá 30 ngày thì bị chấm dứt thông báo | Cần người canh tài khoản và email đã khai |

Nghị định không đòi giờ hoạt động ở chân trang; The Tutors vẫn ghi: 9:00 đến 21:00, thứ Hai đến thứ Bảy (`CONTACT.hours`, admin app › Thông tin trung tâm; chữ quanh giờ: ô `footer.hours`). Giờ này khác giờ trực Mentor ở trang Cung cấp dịch vụ. Cá nhân cũng thông báo được (Điều 4 nhắc tới cá nhân), nhưng The Tutors khai theo công ty.

## Mã nguồn

`scripts/render.js` (`POLICIES`, `policyVars`, `policyBody`, `policyPage`), `scripts/chinh-sach-ds.js` (danh sách đường dẫn cho mọi script và máy chủ), `scripts/build.js` (ghi JSON), `vercel.json` (đường dẫn, CORS), `server/nang-cap-noi-dung.js` (bản trong database chưa có `policies`), `assets/admin/admin.js`. Thêm trang: thêm vào `policies.list` rồi `vercel.json`.
