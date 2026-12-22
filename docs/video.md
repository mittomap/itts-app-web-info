# Video giới thiệu tự cập nhật

> Làm 22/12/2026 theo yêu cầu của anh: web và landing phải có video để khách hình dung được app; video lần trước cảnh tĩnh, phụ đề hiện quá nhanh; app và web còn sửa nhiều nên video phải tự đổi theo mà không tốn token.
> Bộ dựng này thay bộ cũ `scripts/demo-video/` của repo app.

## Cách chạy, trong 5 dòng

1. Mỗi đêm 4:45 (giờ VN), GitHub (`.github/workflows/video.yml`) mở app bản mới nhất và **dò** từng cảnh: làm đúng các thao tác trong kịch bản, ghi lại chữ và hình ở mỗi bước.
2. Cảnh nào khác lần trước thì **quay lại cảnh đó**; cảnh khác giữ nguyên. Video nào có cảnh đổi thì ghép lại.
3. File video nằm ở GitHub Release tên `video` (kho file, không làm phình repo). Repo chỉ giữ `src/video.json`.
4. Có video mới thì tự gọi `dong-bo-app.yml` đăng web. `npm run build` tải video về `assets/video/gt/` rồi dựng trang.
5. Không cần Claude, không tốn token. Repo công khai nên phút GitHub Actions miễn phí.

App đẩy code cả ngày cũng chỉ quay một lần mỗi đêm. Muốn quay ngay: tab Actions › Video giới thiệu › Run workflow.

## Thêm hoặc sửa video

Thêm video là **thêm một file**, không viết code:

| File | Là gì |
|---|---|
| `video/canh/<tên>.json` | Một cảnh: vào trang nào, câu phụ đề, các thao tác. Nhiều video dùng chung một cảnh thì chỉ quay một lần |
| `video/phim/<tên>.json` | Một video: `ten`, `canh` (thứ tự các cảnh), `ket.chu` (câu kết) |

Trang nào chiếu video nào: Quản trị web › Video giới thiệu. Mặc định: trang chủ `trang-chu`; trang kỳ thi `vstep`, `aptis`, `toeic`; landing Một buổi học `buoi-hoc`; landing có kỳ thi theo kỳ thi; còn lại `trang-chu`.

Đầu một cảnh:

| Khóa | Ý nghĩa |
|---|---|
| `ten`, `duong` | Tên cảnh; trang mở đầu (`#/lo-trinh`) |
| `vai` | `khach` (chưa đăng nhập) hoặc `hoc-vien` (học viên mẫu) |
| `trang` | Trang khác của app, vd `admin.html`, `mentor.html`. Bỏ trống là app học viên |
| `chuanBi` | Việc làm trước khi quay: đoạn JS, đường dẫn `#/...`, hoặc `lo-trinh-vua-suc` |
| `mo`, `moPhong`, `moVi` | Mở cảnh bằng cận cảnh một chỗ; độ phóng (chỉ khổ ngang); chỗ đó nằm ở mấy phần chiều cao màn (0.3 khi đầu trang có thanh dính che mất) |
| `an` | Ẩn thứ che màn (bộ chọn CSS). Thông báo nổi của app đã ẩn sẵn |

Các bước trong `buoc` (bộ chọn viết kiểu Playwright, vd `button:has-text('Bắt đầu thi')`). Thêm `"chi": "ngang"` hoặc `"chi": "doc"` thì bước đó chỉ có ở một khổ:

| Bước | Làm gì |
|---|---|
| `noi` | Hiện câu phụ đề, tối đa 13 tiếng, `*chữ*` là tô đỏ. Bước đầu tiên của cảnh phải là `noi` |
| `cham` | Đưa con trỏ tới rồi bấm. `sau`: số giây chờ xem kết quả. `veDau`: bấm xong sang màn khác thì cắt cảnh (`true` về đầu trang, hoặc bộ chọn để cắt thẳng tới đó, kèm `phong`, `vi`) |
| `go` + `chu` | Bấm vào ô rồi gõ từng chữ |
| `cuon`, `nhin`, `toan` | Cuộn tới; máy quay tiến vào một chỗ (`phong` là độ phóng); lùi về toàn màn |
| `doi`, `cho` | Đợi tới khi thấy; chờ số giây. Thêm `"bo": true` thì đoạn chờ không vào video |
| `lam` | Bấm nhanh vài chỗ mà không quay (cắt bớt đoạn lặp lại) |

Thử tại máy: `node scripts/video/dung.js ../itts-appweb --chi trang-chu`, xem file trong `video/_kho/`. Không cần `--len` (chỉ GitHub đưa file lên kho).

## Phụ đề: thời gian cho người đọc thật

`scripts/video/luat.js`, máy quay tự giữ hình, không ai phải canh tay:

- Mỗi câu ở trên màn ít nhất **1 giây + 0,36 giây mỗi tiếng** (khoảng 165 tiếng một phút, vì người xem vừa đọc vừa nhìn hình), không câu nào dưới 2,5 giây. Bản dọc thêm 15%.
- Câu hiện trước, người xem đọc được hơn nửa câu thì thao tác mới bắt đầu. Kết quả thao tác được giữ gần 1 giây rồi mới sang câu khác.
- Câu quá 13 tiếng thì kịch bản bị chặn. Câu nào hiện ngắn hơn luật thì `dung.js` báo lỗi, không dùng clip đó.
- Câu nói tới thứ gì thì phóng vào đúng thứ đó ngay sau câu (`nhin`), giữ ít nhất 2 giây. Lúc giữ hình, máy vẫn tiến rất chậm nên không có cảnh đứng yên.
- Không để giá tiền, nút mua lọt vào khung (`an`): giá đổi thì video nói sai. Dòng "Video mẫu, giọng đọc máy" nằm sẵn trong bài giảng TOEIC mẫu thì để nguyên, vì đó là sự thật; có buổi TOEIC thật thì đổi `duong` sang buổi đó.
- Mỗi lúc một câu, nằm ở dải riêng, không che app. Viết theo `docs/giong-van.md`.

## Khi một cảnh hỏng

App đổi nút, đổi trang làm kịch bản không bấm được: web **giữ video cũ**, lượt chạy đỏ (GitHub gửi email), nhật ký ghi cảnh nào, bước nào, bộ chọn nào; ảnh màn hình lúc hỏng ở mục Artifacts `canh-hong`. Sửa đúng file `video/canh/<tên>.json` rồi đẩy, workflow tự chạy lại. Báo cáo sức khỏe mỗi sáng cũng nhắc.

## Máy quay

| File `scripts/video/` | Việc |
|---|---|
| `may.js` | Chạy một cảnh. Đồng hồ của trang bị giữ lại, mỗi khung hình nhích đúng 1/30 giây, nên video mượt như nhau trên máy nhanh hay chậm và lần nào cũng ra giống nhau |
| `san-khau.html` | Khung hình: nền, cửa sổ app (iframe chạy app thật), phụ đề, con trỏ, thẻ kết |
| `trong-app.js` | Chạy trong app lúc quay: cố định số ngẫu nhiên, đẩy hoạt cảnh và video theo từng khung, ẩn nút quản trị và bé nổi |
| `dung.js` | Dò, quay cảnh đổi, ghép, đưa lên kho |
| `kich-ban.js`, `luat.js`, `tai.js` | Đọc và kiểm kịch bản; luật phụ đề; tải file từ kho |

Ngày trong video là ngày 5 của tháng hiện tại, nên đầu mỗi tháng cảnh có ngày tháng tự quay lại một lần. Sửa máy quay thì mọi cảnh quay lại.
Trên web: `phimSec` trong `render.js`, `.vd` trong `site.css`, `[data-vd]` trong `site.js`. Máy tính bản ngang 16:9, điện thoại bản dọc 3:4; chỉ tải khi khách cuộn gần tới, tự chạy không tiếng, có nút dừng; máy bật giảm chuyển động thì đợi khách bấm.
Không có nhạc và giọng đọc: video tự chạy trên web luôn tắt tiếng.

## Danh sách chỗ nên có video (rà 22/12/2026)

Chỗ nào một ảnh hay một câu là đủ thì giữ nguyên. Clip ngắn vài giây cạnh từng tính năng vẫn dùng `scripts/record-clips.js` (`docs/hieu-ung.md`).

| Mức | Chỗ | Video | Tình trạng |
|---|---|---|---|
| 1 | Web: trang chủ, VSTEP, APTIS, TOEIC, 5 landing | 5 video ở `video/phim/` | Đã có |
| 2 | App, trang tài trợ thành viên câu lạc bộ | Trưởng nhóm gửi mã, thành viên nhập mã và vào học | Chờ màn mới lên thật |
| 2 | App, thanh toán | Quét QR, chờ xác nhận, khóa mở | Chờ trang mua mới lên thật |
| 2 | App, Hỏi Mentor | Đặt câu hỏi, chờ tới lượt, vào phòng | Cần dữ liệu phòng mẫu |
| 3 | App, Sổ tay: nộp bài thầy giao, đăng ký thi, lập lộ trình | Mỗi việc một đoạn dưới 25 giây, đặt đầu trang Sổ tay của việc đó | Chưa làm |
| 3 | Cổng Mentor | Vào ca, nhận câu hỏi, chấm bài | Chưa làm |
| 3 | Admin app, Quản trị web | Nhập bài từ Word, sửa giá, xuất bản | Chưa làm |
| Không | Học phí, hỏi đáp, giáo viên, danh hiệu, chính sách | | Chữ và ảnh đủ rõ |
