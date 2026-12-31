# Sơ đồ trang: web giới thiệu, Quản trị web

> File SINH RA bởi `scripts/so-do-trang.js` (`build.js` tự gọi), không sửa tay. Thêm trang thì thêm một dòng vào `TRANG` trong script đó.
> App học viên, trang quản trị app, Cổng Mentor: file cùng tên ở repo app. Đây là sơ đồ để người tra; `sitemap.xml` cho Google là việc khác (`scripts/build.js`).

## Web giới thiệu (https://thetutors.edu.vn/)

### Giới thiệu

| Trang | Địa chỉ | Ai xem | Để làm gì |
|---|---|---|---|
| Trang chủ | `/` | Mọi người | Giới thiệu app, học phí, tư vấn lộ trình, hỏi đáp |
| Trang VSTEP | `/vstep/` | Mọi người | Khóa, cấu trúc đề, học phí VSTEP |
| Trang APTIS | `/aptis/` | Mọi người | Khóa, cấu trúc đề, học phí APTIS |

### Tài trợ thành viên (afi)

| Trang | Địa chỉ | Ai xem | Để làm gì |
|---|---|---|---|
| Trang nhận voucher | `/thanh-vien-dac-biet/` | Mọi người | Người được tài trợ nhập mã, nhận voucher |
| Trang trưởng nhóm | `/thanh-vien-dac-biet/truong-nhom` | Trưởng nhóm có mã đăng nhập | Lấy mã, gửi cho thành viên |

### Chính sách

| Trang | Địa chỉ | Ai xem | Để làm gì |
|---|---|---|---|
| Thông tin doanh nghiệp | `/thong-tin-doanh-nghiep/` | Mọi người | Tên công ty, mã số thuế, địa chỉ |
| Điều khoản sử dụng | `/dieu-khoan-su-dung/` | Mọi người | Quy định khi dùng app và web |
| Chính sách bảo mật | `/chinh-sach-bao-mat/` | Mọi người | Thu thập, giữ, xóa thông tin cá nhân |
| Giá và thanh toán | `/chinh-sach-thanh-toan/` | Mọi người | Giá, cách trả tiền |
| Cung cấp dịch vụ | `/chinh-sach-cung-cap-dich-vu/` | Mọi người | Mở khóa học lúc nào, học ở đâu |
| Đổi gói, hoàn tiền | `/chinh-sach-hoan-tien/` | Mọi người | Đổi gói, hoàn tiền |
| Giải quyết khiếu nại | `/chinh-sach-giai-quyet-khieu-nai/` | Mọi người | Gửi khiếu nại, thời hạn trả lời |

### Nội bộ

| Trang | Địa chỉ | Ai xem | Để làm gì |
|---|---|---|---|
| Bản chờ duyệt | `/ban-duyet/` | Chỉ người có link riêng | Bản chính sách, tờ khai chờ giám đốc duyệt |
| Bảng giá cho sale | `/ban-gia/` | Chỉ người có link riêng | Bảng giá cho nhóm bán hàng |

### Landing quảng cáo

| Trang | Địa chỉ | Ai xem | Để làm gì |
|---|---|---|---|
| Đăng ký nhanh | `/landing/v1/` | Mọi người | Trang nhận khách từ quảng cáo |
| Một bài học | `/landing/v2/` | Mọi người | Trang nhận khách từ quảng cáo |
| Học phí | `/landing/v3/` | Mọi người | Trang nhận khách từ quảng cáo |
| Kỳ thi VSTEP | `/landing/v4/` | Mọi người | Trang nhận khách từ quảng cáo |
| APTIS thi gấp | `/landing/v5/` | Mọi người | Trang nhận khách từ quảng cáo |

Kỳ thi đang ẩn, địa chỉ tạm chuyển về trang chủ: TOEIC.

## Quản trị web (nhân sự có tài khoản; đường dẫn không ghi ở đây, xem `docs/bao-mat.md`)

| Nhóm menu | Trang |
|---|---|
| Hôm nay | Tổng quan `#/tong-quan` |
| Việc cần xử lý | Yêu cầu tư vấn `#/dang-ky-nhan` |
| Tài trợ thành viên | Câu lạc bộ, phòng `#/tai-tro`<br>Trưởng nhóm `#/tai-tro-nguoi`<br>Đợt tài trợ `#/tai-tro-dot`<br>Mã đã phát `#/tai-tro-ma`<br>Cài đặt `#/tai-tro-cai-dat`<br>Chữ và đường dẫn `#/tai-tro-chu` |
| Trang | Trang chủ `#/trang-chu`<br>Trang VSTEP `#/trang-vstep`<br>Trang APTIS `#/trang-aptis`<br>Trang TOEIC `#/trang-toeic`<br>Chính sách `#/chinh-sach`<br>Trang không tìm thấy `#/trang-404` |
| Khối giới thiệu app | Học thử `#/lam-thu`<br>Học từng bước, Mentor `#/dan-buoc`<br>Chọn kỳ thi `#/chon-ky-thi`<br>Vì sao hay bỏ dở `#/van-de`<br>Video giới thiệu `#/video`<br>Bên trong app `#/xem-app`<br>Một bài học `#/tinh-nang`<br>Tính năng chi tiết `#/chi-tiet`<br>Tiện ích `#/tien-ich`<br>Khối Bạn đồng hành `#/be-dong-hanh`<br>Các khóa, cấu trúc đề `#/khoa-hoc` |
| Khối giá & đăng ký | Học phí `#/hoc-phi`<br>Tư vấn lộ trình `#/lap-lo-trinh`<br>Module học thêm `#/module`<br>Popup & form đăng ký `#/popup-dang-ky`<br>Nút đăng ký giữa trang `#/nut-giua-trang` |
| Ưu đãi & ra mắt | Early bird trên web `#/early-bird`<br>Ra mắt app `#/ra-mat` |
| Khối uy tín & hỏi đáp | Cảm nhận học viên `#/hoc-vien`<br>Giáo viên và cơ sở `#/doi-ngu`<br>Hỏi đáp `#/hoi-dap`<br>Khối Đăng ký cuối trang `#/dang-ky` |
| Landing quảng cáo | Tất cả landing `#/landing` |
| Cài đặt | Bé và giao diện `#/be-giao-dien`<br>Thư viện ảnh `#/thu-vien-anh`<br>Menu và chân trang `#/menu`<br>Số liệu hiển thị `#/so-lieu`<br>Liên kết và form `#/lien-ket`<br>Đo lường quảng cáo `#/do-luong`<br>Dữ liệu lấy từ app `#/tu-app`<br>Xuất bản `#/xuat-ban`<br>Tài khoản `#/tai-khoan` |
