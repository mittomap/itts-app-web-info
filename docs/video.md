# Video giới thiệu tự cập nhật

> Làm 22/12/2026 theo yêu cầu của anh: web và landing phải có video để khách hình dung được app; video lần trước cảnh tĩnh, phụ đề hiện quá nhanh; app và web còn sửa nhiều nên video phải tự đổi theo mà không tốn token.
> Bộ dựng này thay bộ cũ `scripts/demo-video/` của repo app.

## Cách chạy, trong 5 dòng

1. Mỗi đêm 4:45 (giờ VN), GitHub (`.github/workflows/video.yml`) mở app bản mới nhất và **dò** từng cảnh: làm đúng các thao tác trong kịch bản, ghi lại chữ và hình ở mỗi bước.
2. Cảnh nào khác lần trước thì **quay lại cảnh đó**; cảnh khác giữ nguyên. Video nào có cảnh đổi thì ghép lại.
3. File video nằm ở GitHub Release tên `video` (kho file, không làm phình repo). Repo chỉ giữ `src/video.json`. GitHub chỉ cho 1.000 file một kho: `tai.js` tự xóa bản không còn dùng (quá 7 ngày, hoặc cũ nhất trước khi kho quá 700 file), không đụng file web đang gọi.
4. Có video mới thì tự gọi `dong-bo-app.yml` đăng web. `npm run build` tải video về `assets/video/gt/` rồi dựng trang.
5. Không cần Claude, không tốn token. Repo công khai nên phút GitHub Actions miễn phí.

App đẩy code cả ngày cũng chỉ quay một lần mỗi đêm. Muốn quay ngay: tab Actions › Video giới thiệu › Run workflow.

## Thêm hoặc sửa video

Thêm video là **thêm một file**, không viết code:

| File | Là gì |
|---|---|
| `video/canh/<tên>.json` | Một cảnh: vào trang nào, câu phụ đề, các thao tác. Nhiều video dùng chung một cảnh thì chỉ quay một lần |
| `video/phim/<tên>.json` | Một video: `ten`, `canh` (thứ tự các cảnh), `ket.chu` (câu kết) |

Trang nào chiếu video nào: Quản trị web › Video giới thiệu. Mặc định: trang chủ `trang-chu`; trang kỳ thi `vstep`, `aptis`, `toeic`; landing Một bài học `buoi-hoc`; landing có kỳ thi theo kỳ thi; còn lại `trang-chu`.

**Video chiếu trong app:** thêm `"app": true` vào `video/phim/<tên>.json`. `tai.js` chép thêm bản tên cố định `assets/vd/<tên>-ngang.mp4`, `-doc.mp4` (không lưu đệm vĩnh viễn như `assets/video/`). App gọi bằng `A.xemVideo('<tên>', '<khóa chữ>')` (`src/js/xem-video.js` repo app); web chưa có file thì nút tự ẩn.

Đầu một cảnh:

| Khóa | Ý nghĩa |
|---|---|
| `ten`, `duong` | Tên cảnh; trang mở đầu của app (`#/lo-trinh`), hoặc trang tài trợ của web: `duong` bắt đầu bằng `/` (`/thanh-vien-dac-biet/truong-nhom`). Bấm từ web sang app thì máy quay tự đi theo (lúc đó app chạy ở `/ITTs-Appweb/`, giống GitHub Pages) |
| `vai` | `khach` (chưa đăng nhập) hoặc `hoc-vien` (học viên mẫu) |
| `trang` | Trang khác của app, vd `admin.html`, `mentor.html`. Bỏ trống là app học viên |
| `chuanBi` | Việc làm trước khi quay: đoạn JS, đường dẫn `#/...`, hoặc `lo-trinh-vua-suc` |
| `mo`, `moPhong`, `moVi` | Mở cảnh bằng cận cảnh một chỗ; độ phóng (chỉ khổ ngang); chỗ đó nằm ở mấy phần chiều cao màn (0.3 khi đầu trang có thanh dính che mất) |
| `gio` | Giờ trong cảnh (mặc định 9 giờ sáng); vd `21` để quay lúc ngoài giờ trực |
| `mayChu` | Cảnh cần máy chủ (Hỏi Mentor): danh sách lệnh dựng dữ liệu trước khi quay, hoặc `true`. Chạy `mentor.gs` thật trong bộ nhớ (`may-chu.js`), không bao giờ gọi máy chủ thật. `giu: {"T": "tok"}` nhớ một giá trị, chỗ khác viết `@T`; `lap: true` cho lệnh phải nhắc đều (Mentor đang trực). Lệnh có `web` (`{"web": "prog", ...}`) chạy `server/tai-tro.js` thật với Postgres trong bộ nhớ (`may-chu-web.js`), không bao giờ nối database thật; máy mình cần `npm install --no-save @electric-sql/pglite@0.6.4` |
| `an` | Ẩn thứ che màn (bộ chọn CSS). Thông báo nổi của app đã ẩn sẵn |

Các bước trong `buoc` (bộ chọn viết kiểu Playwright, vd `button:has-text('Bắt đầu thi')`). Thêm `"chi": "ngang"` hoặc `"chi": "doc"` thì bước đó chỉ có ở một khổ:

| Bước | Làm gì |
|---|---|
| `noi` | Hiện câu phụ đề, tối đa 13 tiếng, `*chữ*` là tô đỏ. Bước đầu tiên của cảnh phải là `noi` |
| `cham` | Đưa con trỏ tới rồi bấm. `sau`: số giây chờ xem kết quả. `veDau`: bấm xong sang màn khác thì cắt cảnh (`true` về đầu trang, hoặc bộ chọn để cắt thẳng tới đó, kèm `phong`, `vi`) |
| `go` + `chu` | Bấm vào ô rồi gõ từng chữ |
| `cuon`, `nhin`, `toan` | Cuộn tới; máy quay tiến vào một chỗ (`phong` là độ phóng); lùi về toàn màn. `nhin` thêm `"ngay": true` thì lia máy ngay, không đợi đọc hết nửa câu (sau khi app sang màn khác) |
| `tro` | Đưa con trỏ tới một nút mà không bấm |
| `nhay` | Nhảy mấy giờ sau: hình mờ đi rồi hiện lại. `lam2`: lệnh máy chủ giả chạy trong lúc đó; `taiLai`: tải lại trang để thấy kết quả; `toi`: chỗ hiện ra |
| `doi`, `cho` | Đợi tới khi thấy; chờ số giây. Thêm `"bo": true` thì đoạn chờ không vào video |
| `may` | Việc của phía bên kia (Mentor gọi vào phòng, trả lời): lệnh gửi máy chủ giả, người xem chỉ thấy kết quả |
| `thay` | Màn phải có chữ này (một chữ hoặc danh sách) thì mới quay tiếp, không có thì cảnh hỏng và web giữ video cũ. **Bắt buộc đặt sau câu phụ đề nói tới nội dung bài học**, vì OLMS đổi bài mà nút vẫn bấm được (22/12/2026 video APTIS từng nói "giải thích vì sao" trong khi màn là bài nghe không có giải thích) App và web chèn dấu cách dính để chữ khỏi gãy dòng: máy quay tự coi như dấu cách thường, ở `thay` và ở bộ chọn `text=/.../` |
| `chon` | `"sai"` hoặc `"dung"`: chọn đáp án sai / đúng của câu trắc nghiệm đang hiện trong bài học. Đáp án lấy từ dữ liệu app nên bài đổi câu khác vẫn chọn trúng. Dạng đúng / sai, chọn nhiều ý thì vẫn dùng `cham` |
| `lam` | Bấm nhanh vài chỗ mà không quay (cắt bớt đoạn lặp lại) |

**Phim của kỳ thi nào thì màn phải là kỳ thi đó:** tài khoản mẫu có đủ ba kỳ thi và mặc định ở VSTEP, nên cảnh chung (lộ trình, trang chủ) dùng trong phim APTIS, TOEIC phải đặt `App.setFocus('APTIS')` ở `chuanBi` (27/12/2026 phim APTIS từng ghi "ngày thi VSTEP").

**Không dựa vào chữ của bài học** (câu hỏi, đáp án, ví dụ) ở `cham`, `doi`, `thay`: bài từ OLMS tự đổi mỗi sáng, cảnh hỏng thì web giữ mãi video cũ (25/12/2026 cảnh `lam-cau-aptis` kẹt vì tìm "have breakfast"). Dùng `chon`, thuộc tính `data-...`, hoặc chữ của app như "Đáp án đúng", "Kiểm tra". Cảnh hỏng ghi ở `loi` trong `src/video.json`.

Thử tại máy: `node scripts/video/dung.js ../itts-appweb --chi trang-chu`, xem file trong `video/_kho/`. Xem nhanh từng bước mà chưa quay: `XEM=1` cho ảnh dò to hơn. Không cần `--len` (chỉ GitHub đưa file lên kho).

## Phụ đề: thời gian cho người đọc thật

`scripts/video/luat.js`, máy quay tự giữ hình, không ai phải canh tay:

- Mỗi câu ở trên màn ít nhất **1,3 giây + 0,36 giây mỗi tiếng** (khoảng 165 tiếng một phút, vì người xem vừa đọc vừa nhìn hình; 0,3 giây đầu chữ còn hiện dần; VSTEP, APTIS, TOEIC tính 2 tiếng), không câu nào dưới 3,2 giây. Bản dọc thêm 15%.
- Câu hiện trước, người xem đọc được hơn nửa câu thì thao tác mới bắt đầu. Kết quả thao tác được giữ gần 1 giây rồi mới sang câu khác.
- Câu quá 13 tiếng thì kịch bản bị chặn. Câu nào hiện ngắn hơn luật thì `dung.js` báo lỗi, không dùng clip đó.
- Không để nút điền sẵn của bản demo lọt vào khung (`trong-app.js` tự ẩn). Màn sắp đổi hẳn thì `toan` trước khi bấm, máy đang phóng to mà đổi màn sẽ cắt lệch.
- Câu nói tới thứ gì thì phóng vào đúng thứ đó ngay sau câu (`nhin`), giữ ít nhất 2 giây. Lúc giữ hình, máy vẫn tiến rất chậm nên không có cảnh đứng yên.
- Không để giá tiền, nút mua lọt vào khung (`an`): giá đổi thì video nói sai. Dòng "Video mẫu, giọng đọc máy" nằm sẵn trong bài giảng TOEIC mẫu thì để nguyên, vì đó là sự thật; có bài học TOEIC thật thì đổi `duong` sang bài đó.
- Bản ngang: cảnh cả cửa sổ chỉ giữ khoảng 2 giây cho người xem định vị, rồi phóng vào chỗ câu đang nói (`nhin` với `ngay`, `phong` 1.3 tới 2). Bản dọc đã to sẵn, thường không cần `phong`.
- Video đầu tiên khách thấy phải nói ngay app là gì trong câu đầu, mở bằng cả màn hình rồi mới phóng vào. Phụ đề hiện SAU khi màn đã đổi (`cham` rồi mới `noi`), không nói trước màn. Video hướng dẫn phải đủ các bước mà trang đang ghi, kể cả bước đầu của người chỉ có mã (người duyệt bắt lỗi 22/12/2026).
- Mỗi lúc một câu, nằm ở dải riêng, không che app. Viết theo `docs/giong-van.md`.

## Khi một cảnh hỏng

App đổi nút, đổi trang làm kịch bản không bấm được: web **giữ video cũ**, commit mang dấu ✗ *Video giới thiệu* (không gửi mail; đọc: `node scripts/bao-loi.js xem`), nhật ký ghi cảnh nào, bước nào, bộ chọn nào; ảnh màn hình lúc hỏng ở mục Artifacts `canh-hong`. Sửa đúng file `video/canh/<tên>.json` rồi đẩy, workflow tự chạy lại. Báo cáo sức khỏe mỗi sáng cũng nhắc.

## Máy quay

| File `scripts/video/` | Việc |
|---|---|
| `may.js` | Chạy một cảnh. Đồng hồ của trang bị giữ lại, mỗi khung hình nhích đúng 1/30 giây, nên video mượt như nhau trên máy nhanh hay chậm và lần nào cũng ra giống nhau |
| `san-khau.html` | Khung hình: nền, cửa sổ app (iframe chạy app thật), phụ đề, con trỏ, thẻ kết |
| `trong-app.js` | Chạy trong app lúc quay: cố định số ngẫu nhiên, đẩy hoạt cảnh và video theo từng khung, ẩn nút quản trị và bé nổi |
| `may-chu.js`, `may-chu-web.js` | Máy chủ giả cho cảnh Hỏi Mentor; cho cảnh Tài trợ thành viên trên web |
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
| 2 | Web, trang Tài trợ thành viên | `cap-ma` (trưởng nhóm lấy mã, nút ở form vào trang trưởng nhóm) và `nhan-voucher` (mở link, tạo tài khoản, vào học, nút ở form nhập mã). Nút: `A.xemVideo` trong `assets/tai-tro/xem-video.js` | Đã có |
| 2 | App: màn mở đầu của khách, Dùng thử như học viên | Cảnh `mo-dau`, `dung-thu`, nằm trong video `trang-chu`. Trong app các màn khách đã có clip cận cảnh riêng (`scripts/clip-khach.js` repo app) nên không gắn thêm nút video | Đã có |
| Không | App, thanh toán | | Trang đã có khối các bước; app ngân hàng mỗi người một khác, số tiền đổi theo gói nên video dễ nói sai |
| 2 | App, Hỏi Mentor | `hoi-mentor`: xếp hàng tới lượt được gọi, nhắn câu hỏi và nhận trả lời | Đã có |
| 3 | App, Sổ tay: nộp bài thầy giao, đăng ký thi, lập lộ trình | Mỗi việc một đoạn dưới 25 giây, đặt đầu trang Sổ tay của việc đó | Chưa làm |
| 3 | Cổng Mentor | Vào ca, nhận câu hỏi, chấm bài | Chưa làm |
| 3 | Admin app, Quản trị web | Nhập bài từ Word, sửa giá, xuất bản | Chưa làm |
| Không | Học phí, hỏi đáp, giáo viên, danh hiệu, chính sách | | Chữ và ảnh đủ rõ |

## Khung hình và dữ liệu: rút từ các vòng chấm (23/12/2026)

- Phụ đề và hình đổi cùng lúc: bước `cham`, `cuon`, `nhin` ngay sau `noi` thêm `"ngay": true`, không thì máy chờ người xem đọc hơn nửa câu rồi mới làm (thành ra chữ đi trước hình).
- Cảnh mở phim cho thấy cả cửa sổ app khoảng 2 giây rồi mới phóng vào (bỏ `mo`, dùng `nhin` với `"ngay": true` sau câu phụ đề). Mở ngay bằng cận cảnh thì người xem không biết đang ở đâu.
- Hai video không dùng chung cảnh nếu người xem dễ gặp cả hai: `vstep` giữ thi thử, chấm điểm, đọc hiểu; `buoi-hoc` giữ từ vựng (`tu-vung`), làm câu, sổ câu sai.
- Tranh bài học lấy từ kho ảnh OLMS (máy quay chỉ cho tải ảnh, lượt nào treo quá 6 giây thì gọi lại, nhiều nhất 5 lần). Ảnh trong màn không tải được thì cảnh báo hỏng, web giữ video cũ.
- Phụ đề kết quả thi thử nói đúng app: Nghe, Đọc có điểm ngay; Viết, Nói tự chấm.
- Video TOEIC quay từ bài mẫu trong app (bé làm giảng viên, từ 23/12/2026). Có bài TOEIC thật thì đổi `duong` trong `video/canh/toeic-video.json`.
- TOEIC đang ẩn (30/12/2026): phim `toeic` có `kyThi` nên không quay lại, câu mở đầu trang chủ dùng `noiAn`. App mở lại TOEIC thì hai thứ này tự trở về.
- `so-cau-sai` bản dọc có `kieu` cho khung nghe xuống dòng vì app đang ép hẹp nút lời thoại trên điện thoại (đã báo luồng bài học). App sửa xong thì bỏ `kieu` đó.
