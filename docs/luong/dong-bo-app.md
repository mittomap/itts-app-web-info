# Luồng đồng bộ từ app, ảnh, clip, đăng web

> Luồng của repo [web]. Bảng chọn luồng, file dùng chung: `docs/00-so-do-tri-thuc.md`. Đổi file, hàm chính của luồng thì sửa file này cùng lần đẩy. Repo CÔNG KHAI: không ghi bí mật.

App đổi khóa, giá, giao diện thì web lấy theo bằng luồng này. Cả việc dựng, đăng, workflow.

## Liên kết web ↔ app

- Chiều dữ liệu: **app → web**. `sync-from-app.js` mở bản **đã build** của app (`index.html` + `content-data.js`, tức gồm cả phần admin app đã xuất bản) và đọc `window.App` (`A.COURSES`, `A.SYLLABUS`, `A.APP_PLANS`, `A.EARLY`, `A.CONTACT`, `A.CONSULT`, `A.BUDDIES`, `VSTEP_FORMAT`, `APTIS_FORMAT`, `A.PRACTICE`, `A.MOCKS`, `A.MODULES`, `A.DISPLAY.uiZoom`...), rồi chụp ảnh app; workflow lấy nhánh `main` của app. `record-clips.js`, `og-image.js` cũng mở app.
- **Địa chỉ app là MỘT ô** (`settings.appUrl`, Quản trị web › Cài đặt › Liên kết và form › Địa chỉ app học): nút mở app, Early bird, Lập lộ trình, link admin app, CSP (`build.js` ghi vào `vercel.json`, máy chủ tự thêm cho trang quản trị) đều theo ô này. Chuyển sang `app.thetutors.edu.vn`: các bước ở `docs/bao-tri.md` mục 7.
- **Giá và cách bán đi theo nút Xuất bản của admin app** (anh 31/12/2026: "nhớ tạo liên kết động, ko để chỗ nào bị lỗi thời"):
  - Nguồn: `content-data.js` của admin app đang chạy (Quản trị web › Cài đặt › Địa chỉ admin app, `settings.appAdmin`, trống là app.thetutors.edu.vn). `scripts/app-xuat-ban.js` chỉ ĐỌC, chỉ lấy các khóa ở `KHOA` (giá, Mentor, Giáo viên, thanh toán, thời hạn, giờ trực, liên hệ, chữ), không lấy bài học, chỉ `JSON.parse`, không chạy mã trong file. Số bản đã lấy ghi ở `src/app-xuat-ban.json`.
  - Lúc nào chạy: admin app gọi `POST /api/app-moi` ngay khi xuất bản (`theoApp()` ở `server/app.js`, tự so số bản nên gọi thừa cũng vô hại); không gọi được thì `xuat-ban.yml` so số bản mỗi 10 phút. Mỗi số bản chỉ được gọi dựng một lần trong 2 giờ (`xinGoi`, dòng `app_moi` ở `web_settings`), để bản dựng hỏng không gọi lặp. Có bản mới thì `dong-bo-app.yml` dựng lại, kiểm, đăng.
  - Đọc không được thì `sync-from-app.js` thoát mã 3, web giữ số đang có, không quay về giá gốc trong mã.
  - Ra tới: mọi trang bán, 7 chính sách (kèm ngày hiệu lực, docs/chinh-sach.md), `assets/data/gia-niem-yet.json` cho bảng giá của sale. Kiểm: `kiem-tra-noi-gia.js` (đổi thử mọi số), `kiem-tra-web-that.js` (web đang chạy có theo kịp số bản không).
  - Không nối được, phải rà khi đổi giá: clip có giá (ảnh thì tự chụp lại khi có bản mới), video giới thiệu, bài fanpage (`kiem-tra-fanpage.js`), file in, tờ khai Sở Công Thương (bài kiểm ở kho file dự án, bộ nhớ `thong-bao-bct`), giá IELTS và câu mô tả sale tự gõ.
- Early bird: `site.js` đọc thẳng `content-data.js` tại `appUrl` khi đó cũng là nơi admin xuất bản; hai địa chỉ còn khác nhau (web trỏ GitHub Pages, admin xuất bản ở app.thetutors.edu.vn) thì lấy theo đường trên, trễ một lượt dựng.
- Nút "Mở app", "Vào app học tiếp" dẫn tới `appUrl` + đường dẫn của app, không có dấu # (`appLink` trong `render.js`, vd `…/hoc-thu/?ky=vstep`; link cũ có # app tự đổi, `src/js/duong-dan.js` repo app; trang VSTEP, APTIS, landing có kỳ thi thêm `?ky=vstep|aptis` để trang khách của app mở đúng kỳ thi).
- Học thử của app (số bài, số đề khách làm thử) vào web qua `guestTry` trong `src/app-data.json`, biến chữ `{trialSes}`, `{luyenThu}`, `{thiThuThu}`. `{luyenThu}` lấy từ `A.tryCount` của app (22/12/2026: gồm cả đề Tổng hợp mở cho khách).
- App đổi tên biến dữ liệu, class mà `sync-from-app.js` bấm khi chụp, hay `src/admin/admin.css` → kiểm web. Web không ghi gì vào repo app.
- Cùng dự án Apps Script: `scripts/google-apps-script.gs` (form web) và `mentor.gs` (repo app) được workflow repo app đẩy chung.
- Trùng tên, đừng nhầm: "Yêu cầu tư vấn" (Quản trị web: bảng `web_leads`; admin app: `A.consults()` lưu trên máy), "Tổng quan", "Sửa trực tiếp", "Early bird" có ở cả hai admin; file `admin.js`, `admin.css`, `render.js` có ở cả hai repo; app build bằng `scripts/build.sh`, web bằng `scripts/build.js`.
- Tên repo: workflow ghi `mittomap/ITTs-Appweb` (GitHub không phân biệt hoa thường) nhưng thư mục clone trên Linux là `itts-appweb`.

- **Công thức chọn lộ trình**: `src/js/goal-calc.js` + `A.GOAL` của app → `assets/js/goal-calc.js` + `D.goal` (22/12/2026). Đổi tên hàm hay hình dạng kết quả ở app thì sửa khối `data-planner` trong `site.js`.
- **Kỳ thi đang ẩn**: `A.EXAMS[x].on=false` → `D.examsOff` (TOEIC đang ẩn từ 30/12/2026; xem `trang-ban-hang.md` › Ẩn, mở lại một kỳ thi).
- **Ảnh, clip video TOEIC** chụp từ `buoi-1/phan-1` (video trung tâm tự dựng `be-tu-loai.mp4`, ba bé giảng). Các bài này là DEMO: web chỉ gọi là "bài học mẫu", không giới thiệu như bài học chính thức. App đổi bài làm hỏng thao tác chụp thì script giữ ảnh, clip cũ và ghi cảnh báo, không chặn đồng bộ.

## File

| Đường dẫn | Lo việc gì |
|---|---|
| `assets/data/kiem-tra-trinh-do.json` | SINH RA bởi `build.js` từ `goalTest` trong `src/app-data.json`: đề kiểm tra trình độ (admin app › Trang chọn lộ trình). Trang chỉ tải khi khách mở bài |
| `src/app-data.json` | SINH RA bởi `sync-from-app.js`: khóa, bài học, giá, Early bird, liên hệ, bé, cấu trúc đề... của app (`appCommit` = commit app đã lấy) |
| `src/app-xuat-ban.json`, `src/chinh-sach-bien.json`, `assets/data/gia-niem-yet.json` | SINH RA: số bản admin app đã lấy; số trong chính sách bản trước (để tự đổi ngày hiệu lực); giá niêm yết cho bảng giá của sale |
| `scripts/build.js` | Ghi `index.html`, `vstep/`, `aptis/`, `toeic/`, 7 trang chính sách (`docs/chinh-sach.md`), `landing/`, `404.html`, `sitemap.xml`, `robots.txt`, `quan-tri/`; đổi tiền tố cho Quản trị web: CSS `.ad-`/`.qtr-` → `.qt-` (`AD_CSS`), JS `ad-` → `qt-` (`AD_JS`) |
| `scripts/app-html.js` | Repo app không giữ trang html từ 29/12/2026: file này gọi `scripts/khung.js` của repo app để dựng ra trước khi đọc, chụp, quay (`sync-from-app.js`, `record-clips.js`, `kiem-tra-dong-bo.js`, `video/dung.js` tự gọi) |
| `scripts/sync-from-app.js` | Mở `index.html` **đã build** của repo app trong Chromium (tham số đường dẫn; mặc định `../ITTs-Appweb` sai hoa thường trên Linux, luôn truyền `../itts-appweb`), đọc `window.App` → `src/app-data.json`, chép `src/admin/admin.css`, chụp ảnh `SHOTS` (ẩn phần tử theo `HIDE`) vào `assets/img/app/{may-tinh,dien-thoai}/` |
| `scripts/noi-gia.js` | Phép tính giá niêm yết, số trong chính sách, ngày hiệu lực, mã bản (`build.js` dùng, `kiem-tra-noi-gia.js` kiểm) |
| `scripts/app-xuat-ban.js` | Đọc bản admin app vừa xuất bản; `--moi` in số bản nếu mới hơn bản đã lấy |
| `scripts/kiem-tra-noi-gia.js` | Đổi thử mọi giá, thời hạn, giờ trực, số máy trong bộ nhớ, dựng lại, trang nào còn số cũ thì kêu |
| `scripts/lo-trinh-mau.js` | `vuaSuc`: đặt ngày thi, số phút học mẫu về mức app báo "Kịp" trước khi chụp ảnh, quay clip Lộ trình (dùng chung cho `sync-from-app.js` và `record-clips.js`) |
| `video/canh/`, `video/phim/`, `scripts/video/`, `src/video.json` | Video giới thiệu quay tự động từ app thật: kịch bản từng cảnh, danh sách cảnh của từng video, máy quay, danh sách file. File mp4 nằm ở GitHub Release `video`, không vào repo; `npm run build` tự tải về. Hướng dẫn: `docs/video.md` |
| `scripts/og-image.js`, `scripts/record-clips.js` | Ảnh chia sẻ link `assets/img/og-*.jpg` (trang chủ, `og-vstep`, `og-aptis`, `og-toeic`, `og-lan-<đường dẫn landing>`; chữ lấy qua `render(...).og`, bố cục `render.ogHtml`, dựng mỗi lượt workflow); clip thao tác `assets/video/` (cần ffmpeg) |
| `scripts/kiem-tra.js` | Kiểm trước khi đẩy (giả lập `/api`, không đụng database); có bước kiểm kiểu dáng Quản trị web (class `qt-` nào cũng có luật CSS); gọi `kiem-tra-seo.js` trước |
| `scripts/so-do-trang.js` | Dựng `docs/so-do-trang.md`: web, Quản trị web có trang nào, ai xem (`build.js` tự gọi). Thêm trang thì thêm một dòng vào `TRANG`, quên thì `so-do-test.js` báo |
| `scripts/so-do-test.js`, `so-do-hang.js` | Bản đồ tri thức, bảng "đổi cái này thì xem những nơi này" có theo kịp code không (dưới 2 giây). `so-do-test.js` giống hệt bản ở repo app, `so-do-hang.js` riêng từng repo. Thiếu thì commit mang dấu ✗, web vẫn đăng |
| `scripts/kiem-tra-dong-bo.js` | Web có khớp app không: giá, số bài, liên hệ (`sync-from-app.js --so`), link chết giữa app và web, tên gọi cũ, ảnh và clip cũ hơn màn hình (`src/anh-chup.json` ghi lúc chụp), sơ đồ tri thức. `--chat`: chạy trước khi báo xong. `kiem-tra.js` tự gọi, trên GitHub chỉ báo chứ không chặn xuất bản khi lỗi do app |
| `assets/js/ngat-dong.js`, `scripts/ngat-dong-do.js`, `scripts/can-doi-do.js` (thước đo bố cục, `kiem-tra-can-doi.js` dùng), `scripts/nut-kenh-do.js` (thước đo nút theo kênh, `kiem-tra-nut.js` dùng), `scripts/chu-thuong.js` (bài kiểm đọc chữ thì `require` file này thay cho playwright) | CHÉP từ app bởi `sync-from-app.js` (sửa ở repo app): giữ số với đơn vị, A2 → B1, hai chữ cuối đi cùng nhau; máy đo chỗ xuống dòng. Luật: docs/10 mục 62 repo app |
| `assets/js/o-chon.js`, phần giữa `o-chon:dau` và `o-chon:cuoi` trong `site.css` | CHÉP từ app bởi `sync-from-app.js` (sửa ở repo app): danh sách xổ xuống của mọi thẻ `<select>` trên web và Quản trị web. Luật: docs/10 mục 67 repo app |
| `scripts/kiem-tra-ngat-dong.js` | Đo chữ rớt lẻ, gãy cụm, xuống dòng khi còn chỗ, tràn ở 12 trang, 4 cỡ màn (`kiem-tra.js` tự gọi, ~30 giây). Không dùng `text-wrap` cho chữ canh trái |
| `scripts/kiem-tra-cot.js` | Đo khối nhiều cột trống lệch một bên, phần dính bị che hay cắt đáy (`kiem-tra.js` tự gọi; luật ở `trang-ban-hang.md`) |
| `scripts/kiem-tra-nut.js` | Nút nói Zalo phải có logo, màu Zalo; nút tư vấn, nút mở nhiều kênh thì không (docs/10 mục 52b repo app); mọi trang, máy tính và điện thoại. `kiem-tra.js` tự gọi |
| `scripts/kiem-tra-thanh-dau.js` | Thanh đầu trang không ngợp: số mục, khoảng cách, không tràn, khách và người quản trị, 6 bề rộng (docs/10 mục 87 repo app). Con số ở `scripts/thanh-dau-do.js`, CHÉP từ app bởi `sync-from-app.js`. `kiem-tra.js` tự gọi |
| `scripts/kiem-tra-can-doi.js` | Đo khối lệch trục, nhãn xa nút, thẻ rỗng ruột, trộn canh lề ở mọi trang, 3 cỡ máy tính (`kiem-tra.js` tự gọi, ~15 giây; docs/10 mục 66 repo app). Chỗ chờ thay ghi `cho: 1` trong `BO_QUA`, thay xong thì xóa dòng |
| `scripts/viec-kem-theo.js` | In việc kèm theo (theo `docs/checklist-dong-bo.md`) từ các file vừa đổi so với `origin/main` |
| `scripts/lay-noi-dung.js`, `scripts/dong-goi.js`, `scripts/suc-khoe.js` | Lấy bản xuất bản về; gói bản đăng (soát lộ thông tin bằng `LEAK`, có liệt kê tên bảng `web_*`, gồm `web_tt_`); kiểm sức khỏe hằng ngày (chỉ đọc) |
| `vercel.json` | Lệnh build Vercel, chuyển hướng (www, dấu `/`), rewrite `/api`, ảnh tải lên `/assets/img/up/` (khi chưa có file tĩnh) và đường dẫn bí mật; CSP (gốc app trong `script-src` do `build.js` ghi) |
| `index.html`, `vstep/`, `aptis/`, `toeic/`, 7 trang chính sách (`docs/chinh-sach.md`), `landing/v*/`, `404.html`, `quan-tri/`, `sitemap.xml`, `robots.txt` | SINH RA, không sửa tay |
| `CNAME`, `.nojekyll` | GitHub Pages (bản dự phòng) |
| `.github/workflows/` | Xếp hàng, ghi lỗi vào commit, không gửi mail: `scripts/bao-loi.js`, đọc lỗi `node scripts/bao-loi.js xem` (giống hệt bên repo app, `docs/bao-tri.md` mục 6). `dong-bo-app.yml`: khi đẩy `main` chỉ dựng (gồm dựng lại ảnh chia sẻ link), kiểm, đăng (không lấy lại dữ liệu, ảnh app); 8:00, 13:00, 20:00 VN mỗi ngày hoặc bấm tay thì lấy lại dữ liệu + ảnh nếu `main` app có commit mới (hoặc tick Chụp lại ảnh), commit vào `main` rồi đăng; app và nội dung không đổi thì bỏ qua. `xuat-ban.yml` (10 phút/lần, dự phòng khi bấm Xuất bản chưa gọi được GitHub; có bản xuất bản mới thì gọi `dong-bo-app.yml`), `suc-khoe-web.yml` (7:30 VN), `sao-luu-db.yml` (2:00 VN, tự gồm mọi bảng `web_*`), `kiem-tra-ten-mien.yml` (3 giờ/lần), `giam-sat-tan-cong.yml` (10 phút/lần: web sống không, dồn dập đăng nhập sai / gửi form; báo issue, khi web sập vì tấn công thì tự bật Attack Challenge Mode 60 phút; `scripts/giam-sat-tan-cong.js`), `vercel-tuong-lua.yml` (chạy tay: xem / tắt màn thử thách "Vercel Security Checkpoint" của tường lửa Vercel; `scripts/vercel-tuong-lua.js`, docs/bao-mat.md), `google.yml` (tài khoản máy Google: chạy tay kiểm quyền, xác minh Search Console, gửi sitemap, dựng GTM/GA4; tự `gtm-xuat-ban` khi đẩy `main` có đổi `src/do-luong.json`, tự `gtm-kiem` 8:00 thứ Hai; `scripts/google-bot.js`, khóa ở secret `GOOGLE_SA_KEY`) `video.yml`: 4:45 VN mỗi sáng dò từng cảnh video, cảnh nào đổi thì quay lại cảnh đó, rồi gọi `dong-bo-app.yml` đăng web. Thread khác đẩy web đúng lúc lượt đồng bộ đang chạy: `scripts/gop-main.sh` gộp main rồi mới đẩy, file bên kia đã xóa thì để xóa |

## Việc gì sửa ở đâu

| Muốn đổi | Sửa ở |
|---|---|
| Giá, gói, khóa, Early bird của app, liên hệ, bé, cấu trúc đề | **Admin app (repo app)** (code: `src/js/account.js`, `src/js/data/settings.js`, `courses.js`), app phải build, rồi đồng bộ (8:00, 13:00, 20:00 VN hoặc bấm tay `dong-bo-app.yml`). Không sửa `src/app-data.json` tay |
| Thẻ cắt cận (`assets/img/app/the/`, một thẻ của app chụp to) | Thêm dòng `CARDS` trong `scripts/sync-from-app.js`, chạy với `--chi-the` (chỉ chụp thẻ); thêm tên vào `CUT_NAME` trong `assets/admin/admin.js` |
| Ảnh chụp app trên web | Thêm dòng `SHOTS` trong `scripts/sync-from-app.js`, chạy không `--chi-du-lieu` (đẩy bằng `--chi-du-lieu` thì lượt hằng ngày của `dong-bo-app.yml` thấy ảnh cũ hơn app sẽ tự chụp lại; muốn ngay thì chạy tay với `chup_lai`); thêm tên ảnh vào `IMGS`, `IMG_NAME` trong `assets/admin/admin.js` (ô chọn ảnh); chọn ảnh trong `noi-dung.json` hoặc `render.js`; `og-image.js` nếu ảnh chia sẻ cần đổi |
| Clip minh họa (`assets/video/`) | Kịch bản `CLIPS` trong `scripts/record-clips.js` (workflow tự quay lại khi app đổi); ảnh nào phát clip: `CLIP_OF` trong `render.js` |

## Docs

| Loại việc | Đọc |
|---|---|
| Dữ liệu nào lấy từ app | README "Web luôn đi theo app" |
| CI/CD, Vercel, tên miền | README "Triển khai tự động", "Tên miền riêng" |
| Vận hành lâu dài, báo cáo sức khỏe, sao lưu, phút GitHub Actions (giữ miễn phí) | `docs/bao-tri.md` (mục 8: phút Actions) |
| Địa chỉ app (một ô `settings.appUrl`), việc tồn chuyển app sang app.thetutors.edu.vn | `docs/bao-tri.md` mục 7 |

Clip: `docs/hieu-ung.md`. Kiểm: xem ảnh `assets/img/app/` và clip mới tận mắt; `kiem-tra.js`.
