# 00. Sơ đồ tri thức: repo WEB GIỚI THIỆU (itts-app-web-info)

> Phạm vi: **[web]** = web giới thiệu thetutors.edu.vn + Quản trị web + máy chủ `/api`. Repo `mittomap/itts-app-web-info` (công khai).
> App học, admin app (`admin.html`), Cổng Mentor nằm ở repo khác: `mittomap/itts-appweb` (xem `docs/00-so-do-tri-thuc.md` bên đó).
> File này là mục lục trỏ tới file thật, không thay README / docs. Đổi cấu trúc thì sửa file này cùng lần đẩy. Kiểm lần cuối: 18/12/2026 (đối chiếu mọi commit 17-18/12: đo lường GTM/GA4, ảnh tải lên, tường lửa, canh tấn công, học thử, `?ky=`).

## 1. Kiến trúc trong 6 dòng

- Trang công khai là HTML tĩnh dựng sẵn: `scripts/build.js` gọi hàm thuần `render(C, D, env)` trong `scripts/render.js` với `C` = `src/noi-dung.json` (chữ của web) và `D` = `src/app-data.json` (dữ liệu lấy từ app).
- Tương tác phía người xem (học thử, lập lộ trình, popup đăng ký, Early bird, hỏi đáp...): một file `assets/js/site.js`. Kiểu: `assets/css/site.css`.
- Máy chủ: `api/index.js` (hàm Vercel) → `server/app.js` (mọi route `/api/*` và trang quản trị ở đường dẫn bí mật), `server/db.js`, bảng ở `server/migrations/*.sql` (chỉ bảng `web_*`, database dùng chung với dev).
- Quản trị web: mã nguồn `assets/admin/admin.js` + `web-admin.css` + `admin.css` (chép từ app) + `canh-gac.js`; `build.js` gói thành `quan-tri/` (`trang.js`, `trang.css`, `render.js`, `du-lieu.js`, `index.html`). Xem trước = chạy `render.js` ngay trong trình duyệt.
- Đăng: `vercel.json` (`npm run build && node scripts/dong-goi.js public`); `dong-goi.js` chỉ chép trang công khai, thu gọn, bỏ chú thích; trang quản trị do máy chủ trả.
- Xuất bản từ Quản trị web: nháp / bản xuất bản nằm trong database → máy chủ gọi GitHub chạy ngay `dong-bo-app.yml` (`triggerBuild` trong `server/app.js`, secret `GH_DISPATCH_TOKEN`; dự phòng: lịch `xuat-ban.yml`) → kéo về `src/noi-dung.json` (`scripts/lay-noi-dung.js`), commit vào `main`, dựng, kiểm, đăng.

## 2. Bản đồ thư mục

| Đường dẫn | Lo việc gì |
|---|---|
| `src/noi-dung.json` | Mọi chữ, khối, hỏi đáp, học thử, landing (`landings`), liên kết, mã quảng cáo, `earlyWeb`, `appUrl` |
| `src/app-data.json` | SINH RA bởi `sync-from-app.js`: khóa, buổi, giá, Early bird, liên hệ, bé, cấu trúc đề... của app (`appCommit` = commit app đã lấy) |
| `src/do-luong.json` | Sửa tay: sự kiện đo lường, loại thao tác (`data-track`) → sự kiện, tham số GTM đọc. Nguồn chung cho `google-bot.js` (dựng GTM) và `kiem-tra-do-luong.js` (docs/do-luong.md) |
| `src/sitemap-ngay.json` | SINH RA bởi `build.js`: ngày sửa từng trang cho sitemap |
| `scripts/render.js` | Bố cục mọi trang, khối, landing (chạy cả Node và trình duyệt) |
| `scripts/build.js` | Ghi `index.html`, `vstep/`, `aptis/`, `chinh-sach-bao-mat/`, `landing/`, `404.html`, `sitemap.xml`, `robots.txt`, `quan-tri/`; đổi tiền tố cho Quản trị web: CSS `.ad-`/`.qtr-` → `.qt-` (`AD_CSS`), JS `ad-` → `qt-` (`AD_JS`) |
| `scripts/sync-from-app.js` | Mở `index.html` **đã build** của repo app trong Chromium (tham số đường dẫn; mặc định `../ITTs-Appweb` sai hoa thường trên Linux, luôn truyền `../itts-appweb`), đọc `window.App` → `src/app-data.json`, chép `src/admin/admin.css`, chụp ảnh `SHOTS` (ẩn phần tử theo `HIDE`) vào `assets/img/app/{may-tinh,dien-thoai}/` |
| `scripts/og-image.js`, `scripts/record-clips.js` | Ảnh chia sẻ link `assets/img/og-*.jpg` (trang chủ, `og-vstep`, `og-aptis`, `og-lan-<đường dẫn landing>`; chữ lấy qua `render(...).og`, bố cục `render.ogHtml`, dựng mỗi lượt workflow); clip thao tác `assets/video/` (cần ffmpeg) |
| `scripts/kiem-tra.js` | Kiểm trước khi đẩy (giả lập `/api`, không đụng database); có bước kiểm kiểu dáng Quản trị web (class `qt-` nào cũng có luật CSS); gọi `kiem-tra-seo.js` trước |
| `scripts/kiem-tra-seo.js` | Kiểm tĩnh trang đã dựng: title, description, og, twitter, canonical, ảnh chia sẻ (1200×630, `?v=` khớp file, landing ảnh riêng), h1, JSON-LD, sitemap, robots, liên hệ khớp app, nút liên hệ / mở app có `data-track`/`data-pop` |
| `scripts/kiem-tra-fanpage.js` | Fanpage, CHỈ ĐỌC Graph API: số điện thoại, email, website, địa chỉ trang; bài hẹn giờ (số lạ, link, UTM, giá, cụm thúc ép). Máy không có quyền thì in BỎ QUA |
| `scripts/viec-kem-theo.js` | In việc kèm theo (theo `docs/checklist-dong-bo.md`) từ các file vừa đổi so với `origin/main` |
| `scripts/kiem-tra-web-that.js` | Sau khi đăng: mở Quản trị web trên tên miền thật, có lượt giả lập chặn quảng cáo |
| `scripts/api-test.js`, `scripts/api-dev.js` | Kiểm thử API trên Postgres trống; chạy API + web trên máy dev |
| `scripts/lay-noi-dung.js`, `scripts/dong-goi.js`, `scripts/suc-khoe.js` | Lấy bản xuất bản về; gói bản đăng (soát lộ thông tin bằng `LEAK`, có liệt kê tên bảng `web_*`); kiểm sức khỏe hằng ngày (chỉ đọc) |
| `scripts/google-apps-script.gs` | Mã nhận form chép sang Google Sheet (bản chép phụ). Workflow `apps-script.yml` của **repo app** đẩy file này lên Apps Script (mỗi sáng 8:15 giờ VN hoặc bấm tay ở repo app; đẩy repo web không tự kích hoạt) |
| `server/` | `app.js` (API + `ADMIN_FILES` trang quản trị), `db.js`, `migrate.js`, `migrations/` (001 quản trị web, 002 báo email, 003 bảo mật, 004 ảnh tải lên, 005 xuất bản theo ngày) |
| `index.html.txt`, `vstep/index.html.txt` | Bản chữ của trang, lưu tay khi audit 17/12; không script nào đọc hay sinh, không phải nguồn của trang |
| `assets/admin/` | Mã nguồn Quản trị web (`admin.js` là CỦA WEB, khác `src/admin/admin.js` của app; chỉ `admin.css` là chép từ app) |
| `assets/js/site.js`, `assets/css/site.css`, `assets/fonts/`, `assets/img/`, `assets/video/` | Trang công khai |
| `index.html`, `vstep/`, `aptis/`, `chinh-sach-bao-mat/`, `landing/v*/`, `404.html`, `quan-tri/`, `sitemap.xml`, `robots.txt` | SINH RA, không sửa tay |
| `vercel.json` | Lệnh build Vercel, chuyển hướng (www, dấu `/`), rewrite `/api`, ảnh tải lên `/assets/img/up/` (khi chưa có file tĩnh) và đường dẫn bí mật; CSP (gốc app trong `script-src` do `build.js` ghi) |
| `assets/img/up/` | Ảnh tải lên từ Quản trị web, `lay-noi-dung.js` chép ra khi xuất bản (tên = mã sha256). Xem `docs/anh-tai-len.md` |
| `CNAME`, `.nojekyll` | GitHub Pages (bản dự phòng) |
| `.github/workflows/` | `dong-bo-app.yml`: khi đẩy `main` chỉ dựng (gồm dựng lại ảnh chia sẻ link), kiểm, đăng (không lấy lại dữ liệu, ảnh app); 8:00 VN mỗi sáng hoặc bấm tay thì lấy lại dữ liệu + ảnh nếu `main` app có commit mới (hoặc tick Chụp lại ảnh), commit vào `main` rồi đăng; app và nội dung không đổi thì bỏ qua. `xuat-ban.yml` (10 phút/lần, dự phòng khi bấm Xuất bản chưa gọi được GitHub; có bản xuất bản mới thì gọi `dong-bo-app.yml`), `suc-khoe-web.yml` (7:30 VN), `sao-luu-db.yml` (2:00 VN, tự gồm mọi bảng `web_*`), `kiem-tra-ten-mien.yml` (3 giờ/lần), `giam-sat-tan-cong.yml` (10 phút/lần: web sống không, dồn dập đăng nhập sai / gửi form; báo issue, khi web sập vì tấn công thì tự bật Attack Challenge Mode 60 phút; `scripts/giam-sat-tan-cong.js`), `vercel-tuong-lua.yml` (chạy tay: xem / tắt màn thử thách "Vercel Security Checkpoint" của tường lửa Vercel; `scripts/vercel-tuong-lua.js`, docs/bao-mat.md), `google.yml` (tài khoản máy Google: chạy tay kiểm quyền, xác minh Search Console, gửi sitemap, dựng GTM/GA4; tự `gtm-xuat-ban` khi đẩy `main` có đổi `src/do-luong.json`, tự `gtm-kiem` 8:00 thứ Hai; `scripts/google-bot.js`, khóa ở secret `GOOGLE_SA_KEY`) |

## 3. Việc gì sửa ở đâu

| Muốn đổi | Sửa ở |
|---|---|
| Chữ, ảnh, bật tắt khối, học thử, landing | Quản trị web (`src/noi-dung.json`) + ô tương ứng trong `assets/admin/admin.js` nếu là trường mới |
| Hỏi đáp | `faq` (chung) và `exams.<VSTEP\|APTIS>.faq` (riêng trang kỳ thi) trong `src/noi-dung.json`; tên chủ đề `sections.hoi-dap.groupNames` |
| Bố cục một khối / trang / landing | `scripts/render.js` (+ `site.css`, `site.js` nếu có tương tác) |
| Chữ popup đăng ký, form | `leadPop`, `leadForm` trong `src/noi-dung.json` (Quản trị web › Khối giá & đăng ký › Popup & form đăng ký); câu dự phòng ở `popBlock` trong `render.js`; ý "Chưa chắc, cần tư vấn" để trống thì lấy `A.CONSULT` của app (admin app › Bán hàng › Được tư vấn trước) |
| Hành vi popup, form, học thử, lập lộ trình, Early bird trên trang | `assets/js/site.js` |
| Popup Chi tiết khóa (thẻ khóa) | Nội dung: **admin app** › Khóa học › khóa › Trang giới thiệu (`courses[].info`); chữ tiêu đề: Quản trị web › Các khóa, cấu trúc đề (`sections.khoa-hoc.ci*`); bố cục `coursePop` trong `render.js`. `docs/hieu-ung.md` |
| Clip minh họa (`assets/video/`) | Kịch bản `CLIPS` trong `scripts/record-clips.js` (workflow tự quay lại khi app đổi); ảnh nào phát clip: `CLIP_OF` trong `render.js` |
| Early bird trên web | Mặc định theo app (`A.EARLY`, admin app › Bán hàng › Early bird); Quản trị web › Ưu đãi & ra mắt › Early bird trên web chọn Theo app / Web tự đặt / Tắt (`earlyWeb`) |
| Lưu form, đăng nhập, tài khoản, xuất bản, Yêu cầu tư vấn (bảng `web_leads`) | `server/app.js`; bảng mới: thêm `server/migrations/00N_*.sql` (tên bảng bắt buộc tiền tố `web_`), thêm tên vào `LEAK` trong `scripts/dong-goi.js`, cập nhật bảng trong README mục "Máy chủ API" |
| Menu và trang của Quản trị web | `assets/admin/admin.js` (`web-admin.css` cho kiểu riêng) |
| Giá, gói, khóa, Early bird của app, liên hệ, bé, cấu trúc đề | **Admin app (repo app)** (code: `src/js/account.js`, `src/js/data/settings.js`, `courses.js`), app phải build, rồi đồng bộ (8:00 VN hoặc bấm tay `dong-bo-app.yml`). Không sửa `src/app-data.json` tay |
| Ảnh chụp app trên web | Thêm dòng `SHOTS` trong `scripts/sync-from-app.js`, chạy không `--chi-du-lieu`; thêm tên ảnh vào `IMGS`, `IMG_NAME` trong `assets/admin/admin.js` (ô chọn ảnh); chọn ảnh trong `noi-dung.json` hoặc `render.js`; `og-image.js` nếu ảnh chia sẻ cần đổi |
| **Chính sách khóa học** (sale gửi Sheet mới: tên khóa, buổi, thời lượng, học liệu, đầu vào, đầu ra, giá, Mentor) | Nguồn chuẩn ở **repo app**: `docs/chinh-sach-khoa-hoc.md` (nơi hiện, bản cũ / bản mới, bảng đối chiếu). Ở web chỉ có chữ riêng: `exams.<kỳ thi>.courses` (dòng mục tiêu, mô tả thẻ khóa), `exams.*.faq`, `seo*` trong `src/noi-dung.json`; phần còn lại web đọc từ app qua `src/app-data.json` |
| Thời lượng buổi cố định của khóa (vd VSTEP 2 giờ, 3 buổi/tuần theo Sheet sale 17/12/2026) | App ghi `mins`, `perWeek` trong `A.COURSES`; `sync-from-app.js` đưa sang `src/app-data.json` (`courses[].mins`, `minsText`, `perWeek`). `render.js`: thẻ khóa ghi "2 giờ/buổi" (`sections.khoa-hoc.hourUnit`), câu "khoảng {mins} phút" tự thành "2 giờ" khi mọi khóa của trang ghi cố định (`VARS.minsLen`). Khóa không ghi cố định (APTIS) vẫn "~N phút" ước từ bài |
| SEO, schema, sitemap | `scripts/render.js`, `scripts/build.js` |
| Tiêu đề, mô tả, ảnh khi chia sẻ link (Facebook, Zalo) | Chữ: Quản trị web, thẻ "Chia sẻ link …" (`shareTitle`, `shareDesc`, `ogTag`, `ogH`, `ogSub`, `ogShot`, `ogShot2`; kiểu ảnh `settings.ogLook`), mặc định landing ở `LAN_DEF`; bố cục ảnh `render.ogHtml` trong `scripts/render.js`; dựng ảnh `scripts/og-image.js`. README mục "Khung chia sẻ link" |

## 4. Đọc tài liệu nào

| Loại việc | Đọc (`grep -n '^#' README.md` để tìm mục) |
|---|---|
| **Trước khi báo xong mọi việc (web, landing, đo lường, fanpage)** | **`docs/checklist-dong-bo.md`** (Danh sách việc kèm theo, mẫu báo cáo) |
| Dữ liệu nào lấy từ app | README "Web luôn đi theo app" |
| Tương tác trên trang, popup, Early bird | README "Phần tương tác trên trang", "Các khối bán hàng mới" |
| Form tư vấn, Sheet | README "Form đăng ký tư vấn" |
| Quản trị web, Sửa trực tiếp, xuất bản, vai trò | README "Sửa nội dung: Quản trị web" |
| API, bảng, bảo mật | README "Máy chủ API", `docs/bao-mat.md` |
| Lời văn, điều được nói / không được nói | README "Nguyên tắc nội dung" + `docs/giong-van.md` (giọng văn The Tutors, xưng hô, cụm cần rà) |
| Kiểu dáng | README "Thiết kế" + `docs/10-nguyen-tac-hien-thi.md` của repo app |
| CI/CD, Vercel, tên miền | README "Triển khai tự động", "Tên miền riêng" |
| Vận hành lâu dài, báo cáo sức khỏe, sao lưu, phút GitHub Actions (giữ miễn phí) | `docs/bao-tri.md` (mục 8: phút Actions) |
| Landing quảng cáo | `docs/landing-quang-cao.md` |
| Hiệu ứng tương tác (hover, nhấn, đang gửi, popup), popup Chi tiết khóa, clip minh họa quay từ app (dùng ở đâu, tự quay lại khi app đổi) | `docs/hieu-ung.md` |
| Đo lường (GTM, GA4, Search Console, sự kiện, tài khoản máy web-bot) | `docs/do-luong.md`; danh sách sự kiện, tham số dùng chung: `src/do-luong.json`; kiểm khớp với web: `scripts/kiem-tra-do-luong.js` (chạy trong `kiem-tra.js`) |
| Chữ giao diện (nhãn ô, thông báo, chính sách, 404...): ô nào ở đâu, cách thêm chữ mới bằng `U`/`UT` | `docs/chu-giao-dien.md` |
| Tải ảnh lên (logo, biểu tượng tab, ảnh chia sẻ, ảnh khối, Thư viện ảnh, bảng `web_images`) | `docs/anh-tai-len.md` |
| Địa chỉ app (một ô `settings.appUrl`), việc tồn chuyển app sang app.thetutors.edu.vn | `docs/bao-tri.md` mục 7 |

## 5. Liên kết web ↔ app (repo `itts-appweb`)

- Chiều dữ liệu: **app → web**. `sync-from-app.js` mở bản **đã build** của app (`index.html` + `content-data.js`, tức gồm cả phần admin app đã xuất bản) và đọc `window.App` (`A.COURSES`, `A.SYLLABUS`, `A.APP_PLANS`, `A.EARLY`, `A.CONTACT`, `A.CONSULT`, `A.BUDDIES`, `VSTEP_FORMAT`, `APTIS_FORMAT`, `A.PRACTICE`, `A.MOCKS`, `A.MODULES`, `A.DISPLAY.uiZoom`...), rồi chụp ảnh app; workflow lấy nhánh `main` của app. `record-clips.js`, `og-image.js` cũng mở app.
- **Địa chỉ app là MỘT ô** (`settings.appUrl`, Quản trị web › Cài đặt › Liên kết và form › Địa chỉ app học): nút mở app, Early bird, Lập lộ trình, link admin app, CSP (`build.js` ghi vào `vercel.json`, máy chủ tự thêm cho trang quản trị) đều theo ô này. Chuyển sang `app.thetutors.edu.vn`: các bước ở `docs/bao-tri.md` mục 7.
- Lúc chạy, `site.js` đọc thêm `content-data.js` của app tại `appUrl` (hiện `https://mittomap.github.io/ITTs-Appweb/`) để Early bird theo ngay bản admin app vừa xuất bản.
- Nút "Mở app", "xem thử" dẫn tới `appUrl` + hash route của app (`appLink` trong `render.js`; trang VSTEP, APTIS, landing có kỳ thi thêm `?ky=vstep|aptis` để trang khách của app mở đúng kỳ thi).
- Học thử của app (số buổi, số đề khách làm thử) vào web qua `guestTry` trong `src/app-data.json`, biến chữ `{trialSes}`, `{luyenThu}`, `{thiThuThu}`.
- App đổi tên biến dữ liệu, class mà `sync-from-app.js` bấm khi chụp, hay `src/admin/admin.css` → kiểm web. Web không ghi gì vào repo app.
- Cùng dự án Apps Script: `scripts/google-apps-script.gs` (form web) và `mentor.gs` (repo app) được workflow repo app đẩy chung.
- Trùng tên, đừng nhầm: "Yêu cầu tư vấn" (Quản trị web: bảng `web_leads`; admin app: `A.consults()` lưu trên máy), "Tổng quan", "Sửa trực tiếp", "Early bird" có ở cả hai admin; file `admin.js`, `admin.css`, `render.js` có ở cả hai repo; app build bằng `scripts/build.sh`, web bằng `scripts/build.js`.
- Tên repo: workflow ghi `mittomap/ITTs-Appweb` (GitHub không phân biệt hoa thường) nhưng thư mục clone trên Linux là `itts-appweb`.

## 6. Ngoài repo

- Nơi chạy: https://thetutors.edu.vn (Vercel), dự phòng https://mittomap.github.io/itts-app-web-info/. Quản trị web: đường dẫn bí mật (`docs/bao-mat.md` nói cách tìm lại), không ghi vào repo.
- Ảnh audit, báo cáo web: `/mnt/project-files/audit-web-gioi-thieu/`, `/mnt/project-files/web-gioi-thieu/`, `/mnt/project-files/landing-quang-cao/`. Bảng theo dõi: `/mnt/project-files/bang-theo-doi/`.
- Fanpage ([page]) không có repo riêng; danh sách việc kèm theo của fanpage ở `docs/checklist-dong-bo.md` mục C và script chỉ đọc `scripts/kiem-tra-fanpage.js` nằm ở repo này.
