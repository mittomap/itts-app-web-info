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

## Gói của một mã (30/12/2026)
Anh: "bỏ hoa hồng, quản lý được tài khoản áp dụng mã đó sẽ được dùng gói level bao nhiêu, kèm theo add-on gì, giá trị từng addon". Gói = cấp học (`cids`) + số tháng + phần kèm theo `add: [{ k, n, gia }]`.

| `k` | Món | Vào tài khoản thế nào |
|---|---|---|
| `md` | ngày Mentor | dùng ngay trong app |
| `mm` | tháng Mentor | dùng ngay trong app |
| `m1`, `g1` | buổi Mentor 1-1, Giáo viên 1-1 | app chỉ ghi nhận, học viên nhắn trung tâm xếp lịch |

- **Cấp**: `F.capOf` trong `chung.js` (cấp 1 VSTEP và APTIS, cấp 2 TOEIC, cấp 3 IELTS). Thêm kỳ thi thì sửa `CAP`.
- **Giá trị** (`gia`, đồng): form tự điền theo bảng giá của app (`giaBang` trong `assets/admin/tai-tro.js`), sửa tay được, chép vào mã lúc lấy nên bảng giá đổi sau này không đổi mã cũ. Giá trị phần app (`F.giaApp`) tính theo bảng giá hôm nay.
- **Đặt ở đợt**: mã lấy từ đó mang gói của đợt. Lưu đợt mà gói đổi thì hỏi có đổi cả mã chưa ai nhận không (`ma: true`).
- **Sửa một mã**: Mã đã phát › Chi tiết › Sửa gói (`#/tai-tro-ma/<id>`, act `goi`). Mã đã có người nhận hay đang giữ số thì chỉ thêm. Mã giảm một phần đã nhận thì chỉ thêm add-on, vì thêm khóa hay tháng là đổi số tiền phải trả. Mỗi lần sửa tăng `v`, app thấy `v` mới thì cộng phần chênh (`nang` trong `src/js/afi.js`).
- **Lưu ở đâu**: khóa `add` trong JSON của `web_tt_dot`, `snap.add` và `v` trong JSON của `web_tt_ma`. Không thêm bảng, cột.
- **Mở tài khoản**: popup của mã có nút sang trang Học viên của admin app (`admin/hoc-vien#sdt=<số>`).
- Hoa hồng đã bỏ hẳn khỏi máy chủ và màn hình.

## Trần suất
Lấy N mã chỉ được khi N ≤ **mức nhỏ nhất** trong: trần của người đó ở đợt này trừ số mã họ đang giữ; giới hạn câu lạc bộ ở đợt này trừ số mã của câu lạc bộ (nếu có đặt); trần cả đợt trừ số mã cả đợt (nếu có đặt).
Người chưa đặt trần ở đợt nào thì trần đợt đó là 0; tạo đợt mới bằng cách chép đợt trước thì trần chép theo. Mã đang tính vào trần: chưa dùng còn hạn, đã giữ chỗ, đã kích hoạt. Thu hồi hoặc hết hạn khi chưa dùng thì suất tự về người đang giữ mã. Mọi thay đổi chạy trong một khóa chung nên hai người bấm cùng lúc không vượt. Bàn giao thì trần đi theo mã và suất, tổng của câu lạc bộ không đổi. Giới hạn riêng của câu lạc bộ và của cả đợt nằm trong Tùy chọn thêm.

## Bảng quyền

| Việc | Quản trị | Trưởng nhóm | Thành viên |
|---|---|---|---|
| Tạo, sửa trường, câu lạc bộ, người, phân công, đợt, trần | có | không | không |
| Lấy mã | không (đặt trần cho người lấy) | câu lạc bộ mình đang phụ trách | không |
| Xem danh sách mã | tất cả | mọi mã của câu lạc bộ mình đang phụ trách, kể cả người cùng phụ trách cấp; số điện thoại chỉ 3 số cuối, mã người khác cấp chỉ 4 ký tự cuối | mã của mình |
| Thu hồi mã chưa ai nhận | tất cả | mã mình đang giữ | không |
| Chuyển mã chưa ai nhận sang câu lạc bộ khác (cấp nhầm) | tất cả | mã mình đang giữ, sang câu lạc bộ mình đang phụ trách | không |
| Gỡ số điện thoại khỏi mã đã giữ chỗ, chưa tạo tài khoản | có | mã mình đang giữ | không |
| Thu hồi mã đã có người nhận (kể cả mã giảm giá đã nhận mà chưa trả tiền), cho đổi máy | có | không | không |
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
Nhập mã trên web → (chỉ hỏi khóa khi voucher có nhiều hơn một học phí, vd kèm TOEIC; VSTEP và APTIS chung một học phí nên không hỏi) → nhập số điện thoại → mã giữ cho số đó (chưa mở khóa) → sang app tạo tài khoản → khóa mở, lúc này mã mới tính là đã dùng. Thoát giữa chừng thì mở lại link, nhập đúng mã và số là làm tiếp. Mã đã giữ cho số khác thì báo rõ. Tạo tài khoản bằng số khác thì mã tự ghi theo số của tài khoản. Trưởng nhóm, quản trị gỡ được số gõ nhầm. Giữ chỗ 3 ngày mà chưa tạo tài khoản thì mã tự nhả ra cho người khác. Mở lại link trên máy đã nhận thì thấy "Bạn đã mở..." và nút Vào học.
Mã đã giữ chỗ mà quá hạn mã thì hết hạn như mã thường, suất về lại.

Một số điện thoại chỉ là của một trưởng nhóm. Hết phân công thì hết quyền xem và thu hồi mã của câu lạc bộ đó.

## Popup chi tiết một mã
Trang trưởng nhóm: mỗi dòng có nút Chi tiết (`see` trong `trang.js`): khóa, ngày kích hoạt, học đến, máy đang học, đợt, người cấp, ghi chú; số điện thoại và mã người khác cấp che như danh sách. Chuyển câu lạc bộ, Thu hồi mã nằm trong popup, không ở dòng. Quản trị web có popup riêng (thêm gói học và giá trị từng món, sửa gói, mở tài khoản, đổi máy, nhật ký); các dòng khóa, ngày tháng dùng chung `F.mocs`. Web chỉ biết suất tài trợ, không biết tiến độ học hay khóa tự mua thêm trong app.

## ITTs: trung tâm tặng học viên của mình
Anh giao 23/12/2026. `ITTS`, `seedItts` trong `server/tai-tro.js`: đơn vị IELTS The Tutors (dấu `tt: 1`), Phòng Tư vấn, Trưởng Phòng Tư vấn, đợt "Tặng học viên" 100%, mở cả VSTEP và APTIS, 6 tháng, 100 suất. Tạo một lần (cài đặt `seed_itts`), không có dữ liệu đặt ra. **Đơn vị dùng thật, giữ lại khi mở bán**, sửa và xóa như mọi đơn vị khác.
- Đơn vị có dấu `tt`: voucher, lời nhắn chỉ ghi tên trung tâm, không ghi tên phòng; Quản trị web gọi "phòng" thay cho "câu lạc bộ".
- Đang xem thử nên mã TN cũng nằm ở nút Bấm để điền. Ở trang nhập mã, nút chỉ dùng mã do chính nó lấy (ghi chú "Xem thử"), không đụng mã Trưởng Phòng lấy sẵn; lọc ghi chú này để thu hồi trước khi mở bán. Chỉ được giao suất của đợt riêng ITTs khi mã còn công khai. Tạo mã mới trong Quản trị web (Gửi mã đăng nhập › Tạo mã mới) thì mã công khai hết dùng, nút tự mất (`itts_mo` = 0), không cần sửa code. Mã này nằm trong repo công khai: mở bán xong thì đổi luôn `ITTS.tok` thành chuỗi trống trong code, để lỡ dựng lại database trống cũng không sống lại.
- Chữ chung của trang (đăng nhập, nhập mã, hết suất, ảnh chia sẻ link) không gọi tên "câu lạc bộ", vì người gửi có thể là trung tâm.

## Hai trường demo
Dữ liệu (23/12/2026): `G` là phần gốc, `G2` là phần thêm để trang trưởng nhóm có đủ tình huống: kích hoạt VSTEP, APTIS, chưa gửi, đang tạo tài khoản, chưa chọn khóa, sắp hết hạn mã, hết hạn mã, thu hồi, hết hạn học. Tên, số đều đặt ra, không có tài khoản trên app. Máy chủ đã có demo cũ thì `seedThem` thêm `G2` một lần (cài đặt `demo_ban`, đang là 3: đợt Văn Hiến kèm 3 ngày Mentor, `seedAdd`; lần sau thêm nữa thì tăng số này), chỉ thêm, không đổi trạng thái mã đang có. Mã demo chưa ai đụng (`mau` còn khớp `dauMau`) mỗi ngày tự dời mốc thời gian theo ngày thật (`doiMau`, cài đặt `demo_ngay`), nên mở lúc nào cũng đủ tình huống. Nhãn trạng thái dùng chung trang trưởng nhóm và Quản trị web: `F.tt` trong `chung.js`. Trang trưởng nhóm ghi khóa và ngày học hết (`F.hocDen`: ngày mở khóa cộng số tháng bằng `A.moAdd`, đúng cách app tính hạn), thanh suất tách đã / chưa kích hoạt.

Văn Hiến, Văn Lang (`DEMO` trong `server/tai-tro.js`): tên, số đặt ra, mỗi trường ba câu lạc bộ. Mã trưởng nhóm in ngay trên trang để bấm là điền, nên **ai mở trang cũng lấy được mã thật của hai trường này**. Trước khi bán thật: Quản trị web › Tài trợ thành viên › Cài đặt, xóa từng trường demo và tắt nút điền mã (Chữ và đường dẫn). Xóa demo chỉ xóa bản ghi có dấu `demo`; câu lạc bộ, người, mã thật tạo thêm trong trường đó vẫn còn. Tên trường chỉ hiện ở trang trưởng nhóm, voucher, Quản trị web; trang chặn Google (noindex, không vào sitemap).

## File

| File | Việc |
|---|---|
| `server/tai-tro.js` | Toàn bộ luật: trần, quyền, bàn giao, giữ chỗ, kích hoạt, gói và add-on, demo, chuyển dữ liệu cũ |
| `server/migrations/006_tai-tro.sql` | Bảng `web_tt_*` |
| `src/tai-tro-chu.js` | Chữ gốc. Chữ đang dùng ở `taiTro.text` trong `src/noi-dung.json`, sửa ở Quản trị web. **Đổi câu gốc thì đổi cả hai nơi** |
| `assets/tai-tro/chung.js` | Dùng chung cho trang và Quản trị: định dạng mã, ngày, thay chữ, hộp thoại |
| `assets/tai-tro/voucher.js`, `qr.js` | Ảnh voucher, QR |
| `assets/tai-tro/xem-video.js` | Nút "Xem cách nhận voucher", "Xem cách cấp mã" (chữ `vdNhan`, `vdCap`). Video tự quay từ chính trang này mỗi đêm, kịch bản `video/canh/nhom-lay-ma.json`, `thanh-vien-nhan.json`: đổi nút, đổi id ô nhập thì sửa kịch bản (docs/video.md) |
| `assets/tai-tro/trang.js`, `trang.css` | Trang thành viên và trang trưởng nhóm (`/thanh-vien-dac-biet/truong-nhom`) |
| `assets/tai-tro/app.css` | SINH RA từ kiểu của app (`scripts/tai-tro-css.js`, tự chạy khi đồng bộ app) |
| `scripts/tai-tro-dung.js` | Dựng `/thanh-vien-dac-biet/` và các đường dẫn cũ |
| `assets/admin/tai-tro.js`, `tai-tro.css` | Mục Tài trợ thành viên trong Quản trị web (chỉ vai trò Quản trị) |
| `scripts/tai-tro-test.js` | Bộ kiểm luật (Postgres trống): `TEST_DATABASE_URL=... URL_DATABASE= node scripts/tai-tro-test.js`; workflow tự chạy |

Link gửi qua Zalo, Messenger hiện ảnh `assets/img/og-voucher.jpg` (`scripts/og-image.js`, chữ `og*`). Không đặt `og:url`, canonical cho trang này: app nhắn tin sẽ mở địa chỉ đó và mất mã.

Đường dẫn trang, địa chỉ app sau khi kích hoạt, bật tắt: Quản trị web › Tài trợ thành viên › Chữ và đường dẫn. Ô App trống thì theo Địa chỉ app học ở Cài đặt chung. **Đổi sang app thật: điền ô này, app đó phải có `src/js/afi.js` và gọi được `/api/tai-tro`.**

## API

`POST /api/tai-tro` (form, `action`), ai cũng gọi được, quyền nằm ở mã:

| `action` | Ai | Việc |
|---|---|---|
| `look` | web, app | Xem voucher. Không trả tên trường, số chỉ có 3 số cuối |
| `hold` | web | Giữ mã cho số điện thoại và khóa đã chọn, trả vé `ve` để chuyển sang app |
| `act` | app | Mở khóa sau khi có tài khoản |
| `paid` | app | Báo đã trả phần còn lại (mã giảm dưới 100%) |
| `check` | app | Các mã trên máy này còn hiệu lực không, kèm `goi` (khóa, tháng, add-on hiện có) của mã đang dùng |
| `me`, `give`, `drop`, `doi`, `goso`, `sent`, `vid`, `viddel` | trang trưởng nhóm, kèm mã TN | Danh sách, lấy mã, thu hồi, chuyển, gỡ số, đã gửi, video |
| `nhap`, `quen`, `ping` | máy chủ app (`afi.gs`), kiểm tra | Chuyển dữ liệu cũ; tìm suất theo số khi tạo tài khoản lại; tình trạng |

`POST /api/tai-tro/quan-tri` (JSON, `act`): cần đăng nhập Quản trị web, vai trò `admin`, tiêu đề `X-ITTs`.

Chặn dò mã: sai 200 lần trong 15 phút từ một mạng, hoặc sai số điện thoại 10 lần một giờ trên một mã thì trả `cham`. Máy chủ bận quá 6 giây cũng trả `cham`; app coi như mất mạng, giữ việc dở để làm tiếp.

## Mã cũ
Trước 22/12/2026 mã nằm ở Google Sheet của app. Web chạy lần đầu thì gọi máy chủ app gửi toàn bộ sang (`askSheet` → `afiChuyen` trong `afi.gs` → `nhap`), chỉ nhận một lần, bằng khóa dùng một lần. Mã, link, QR, mã trưởng nhóm cũ giữ nguyên; link cũ trên app tự dẫn sang web. Xem đã chuyển chưa: `ping`, trường `nhap`.
