# 7 trang chính sách: nối từng ý với app, web, máy chủ

Đăng 28/12/2026; bản đang áp dụng có hiệu lực 30/12/2026 (Mentor theo ngày, tháng, buổi; Giáo viên 1-1; giờ trực và số phút mỗi lượt). Một nguồn chữ: `policies` trong `src/noi-dung.json`, sửa ở **Quản trị web › Chính sách**. Từ đó sinh ra 7 trang, cột Chính sách ở chân trang, và `assets/data/chinh-sach.json` cho hợp đồng trong app (`src/js/hop-dong.js` của repo app). Không chép chữ chính sách sang chỗ khác.

## Đổi chính sách thì làm gì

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
| Buổi Mentor 1-1, Giáo viên 1-1 dài 60 phút, dùng trong 6 tháng, dời lịch báo trước 24 giờ | Cung cấp dịch vụ 2 | `app: A.TUTOR.mins`; lịch, số buổi đã học: tư vấn viên ghi ở Google Sheet của trung tâm | làm tay |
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
| Không học cùng lúc hai máy; nhắc, khóa tài khoản vi phạm | Điều khoản 4, 5 | Quy định, nhân viên làm tay (`app: docs/04` dòng 8d2) | làm tay |
| Nút "Đổi, bảo lưu, dừng gói" | Đổi gói, hoàn tiền 3 | `app: UI_TEXT.dsT`, `hop-dong.js`, Hồ sơ | cả hai bài |
| Hoàn 100% trong 3 ngày, chưa dùng, từ 3 tháng | Đổi gói, hoàn tiền 1 | Câu ngắn: `app: UI_TEXT.noRefund`, `dsDungS`; web: `sections.hoc-phi.trust`, Hỏi đáp | đọc lại |
| Đổi gói trong 7 ngày, chưa quá 3 bài | Đổi gói, hoàn tiền 1 | `app: UI_TEXT.swapNote`, `dsDoiS`, trợ lý bé `doi-khoa` | đọc lại |
| Bảo lưu một lần, 30 ngày, từ 3 tháng | Cung cấp dịch vụ 3 | `app: UI_TEXT.dsLuuS`, trợ lý bé `bao-luu`; nhân viên bù bằng Cấp khóa | đọc lại |
| Chưa đạt thì học tiếp miễn phí | Cung cấp dịch vụ 4 | Nhân viên xét, cấp bằng admin app › Cấp khóa | làm tay |
| Mentor chỉ mua khi có gói app, không dài hơn gói app | Cung cấp dịch vụ 1 | `app: account.js` `mentorCap`, `mentorKem` | `app: ban-test.js` |
| Báo trước khi hết hạn | Điều khoản 2 | App hiện Sắp hết hạn; nhân viên nhắn (`app: docs/04` dòng 8d2) | làm tay |
| Trả lời trong 3 ngày, chuyển tiền ngày 10 hoặc 25 | Đổi gói, hoàn tiền 3, Khiếu nại 3 | Nhân viên (`app: docs/03`) | làm tay |
| Dữ liệu thu, bên nhận (Vercel, Google, Zoom, VietQR...), thời hạn lưu | Bảo mật 2, 3 | `server/`, `app: scripts/apps-script/`, `app: next/lib/may-chu/`, `THI_KEEP`, `bnClean` | đọc lại khi đổi máy chủ |
| Tên công ty, mã số, trụ sở, người đại diện | Thông tin doanh nghiệp, chân trang `footer.biz`; app: dòng cuối trang khách `UI_TEXT.csChan` | Giấy đăng ký doanh nghiệp | đọc lại |

**Khi chuyển máy chủ, dữ liệu sang nhà cung cấp khác:** sửa bảng bên nhận ở Chính sách bảo mật mục 3 và mục hosting của tờ khai trong cùng đợt.

## Mã nguồn

`scripts/render.js` (`POLICIES`, `policyVars`, `policyBody`, `policyPage`), `scripts/chinh-sach-ds.js` (danh sách đường dẫn cho mọi script và máy chủ), `scripts/build.js` (ghi JSON), `vercel.json` (đường dẫn, CORS), `server/nang-cap-noi-dung.js` (bản trong database chưa có `policies`), `assets/admin/admin.js`. Thêm trang: thêm vào `policies.list` rồi `vercel.json`.
