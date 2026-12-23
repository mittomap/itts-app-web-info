# Danh sách việc kèm theo: repo WEB (itts-app-web-info) và FANPAGE

<!-- bang-doi-theo: hai repo giữ y hệt nhau, scripts/kiem-tra-dong-bo.js so -->
## Quy tắc luôn giữ: đổi một nơi thì mọi nơi đổi theo (anh, 22/12/2026)

Mọi nơi liên quan đổi **trong cùng một đợt làm**. Còn sót thì chưa báo xong. Trước khi báo, chạy ở repo app: `node scripts/dong-bo-test.js --chat` (soi cả app lẫn web khi hai repo đặt cạnh nhau), rồi rà tay cột cuối. Mỗi nhóm phải đi hết cả màn **dùng sau khi mua**, không chỉ màn mua (23/12/2026: đổi cách bán mà dải gói ở Hỏi Mentor còn kiểu cũ). Đổi tên gọi hay cách bán thì thêm chữ cũ vào `NHOM`, `TEN_CU` ở `scripts/dong-bo-chung.js` (repo app): `node scripts/nhom-viec-test.js` mở mọi màn của 10 vai và chỉ ra màn còn chữ cũ.

| Đổi cái này | Phải xem những nơi này | Máy tự bắt | Phải tự rà |
|---|---|---|---|
| **Giá, cách bán, số tháng, gói, số bài** | *Trước khi mua:* Khóa học, Tư vấn đạt mục tiêu, Học phí của khách, Mua thêm (3 tab), thanh toán, giỏ hàng, học thử. *Sau khi mua:* Trang chủ, Hồ sơ (thời hạn, Chi tiết từng gói, Lịch sử mua), thẻ khóa ở Khóa học, **Hỏi Mentor (dải gói)**, trang đơn hàng, hộp gia hạn, tài khoản demo. *Nhân viên:* Bảng giá, Chiến dịch, Đơn chuyển khoản, Tour quản trị, thư viện trợ lý. *Web:* trang chủ, 3 trang kỳ thi, landing, popup. Thêm: Sổ tay, phụ đề video, email, tin Zalo | giá và số bài web khác app; giá trên web sai công thức; chữ kiểu bán cũ ở mọi màn, mọi vai (`nhom-viec-test.js`) | số ghi trong câu chữ, phụ đề video, bài fanpage đã hẹn |
| **Quyền học, hạn học** | Khóa học, Trang chủ, Hồ sơ, Lộ trình, Luyện tập, Thi thử, trang một chặng, Mua thêm (nhãn đầu hộp), thanh toán, trang nhận voucher (app, web), trang trưởng nhóm, Quản trị web, Đơn chuyển khoản (cả ô Cấp khóa, ngày Mentor), `docs/16` | khối đúng loại học viên (`loai-hv-test.js`), hạn lúc mua thêm (`da-mua-test.js`) | cùng một gói thì tên gói và ngày hết hạn ở mọi màn trên phải giống nhau; gói chưa tính hạn, gói hết hạn |
| **Mentor** (gói, giờ trực, phòng, cách gọi) | Hỏi Mentor, nút hỏi trong bài học, Trang chủ, Hồ sơ, Mua thêm tab Mentor, thanh toán, Cổng Mentor, admin (Mentor, Giá Mentor, Bảng giá), `mentor.gs`, Sổ tay, tour, trợ lý bé, web (khối Mentor, popup, landing) | chữ gói theo buổi còn sót (`nhom-viec-test.js`); app nối máy chủ thật (`tester-that.js`); hai phía (`mentor-e2e.js`) | mở học viên và Mentor cùng lúc trên bản thật; máy chủ chậm, mất mạng |
| **Tài khoản, đăng nhập** | hộp Đăng nhập, Tạo tài khoản, Hồ sơ, Quên mật khẩu, trang nhận voucher, đơn hàng, Hỏi Mentor (tên, số), admin Học viên, `tk.gs`, tài khoản demo, chính sách bảo mật trên web | `tk-test.js`, `afi-test.js` | đổi máy, đăng nhập máy thứ hai, hai người dùng chung một máy |
| **Tên gọi, cách bán** | app, admin, Cổng Mentor, tour, Sổ tay, trợ lý bé, web, Quản trị web, video, docs, bộ nhớ dự án | tên cũ có trong `TEN_CU` (`scripts/dong-bo-chung.js` repo app). Đổi tên thì thêm một dòng vào đó | nội dung anh đã sửa tay trong admin, Quản trị web; fanpage |
| **Màn hình, nút, bố cục** | tour, Sổ tay và ảnh Sổ tay, trợ lý bé (câu chỉ đường), ảnh và clip trên web, video giới thiệu (`video/canh/`), video hướng dẫn trong app | tour chỉ vào chỗ không còn; ảnh Sổ tay, ảnh và clip web cũ hơn màn hình; cảnh video không quay lại được | câu mô tả còn đúng với màn mới không; video hướng dẫn trong app |
| **Đường link** | nút trong app, tour, Sổ tay, trợ lý bé, web, video, email, tin Zalo, voucher và QR, trang gom link, docs. Link cũ đã gửi ra ngoài vẫn phải mở được | link chết trong app (đã đăng nhập và khách), từ web sang app, từ app sang web, trong trang gom link | QR đã in, link trong bài fanpage và quảng cáo |
| **Nội dung bài, đề, thêm bài học** | số bài và số đề ở app và web, đề Tổng hợp, trợ lý bé, trang giới thiệu khóa, `docs/06` | số bài, số đề web khác app; web ghi nhiều đề hơn app có | nội dung chuyên môn, lời thoại nghe |
| **Tài trợ thành viên** | web: trang nhận voucher, trang trưởng nhóm, Quản trị web; app: đăng nhập, kích hoạt, tài khoản; voucher, QR, video hướng dẫn, trang gom link, `docs/luong/tai-tro.md` (web), `docs/luong/afi.md` (app) | `tai-tro-test.js` (web), `afi-test.js` (app), link giữa hai bên | chữ trên voucher, tin nhắn gửi trưởng nhóm |
| **Liên hệ** (hotline, Zalo, email, cơ sở) | admin app là gốc; web chân trang, nút gọi, landing, chính sách bảo mật; trợ lý bé, Sổ tay, email; fanpage | liên hệ web khác app; `kiem-tra-seo.js`; `kiem-tra-fanpage.js` | ảnh, video có chữ số điện thoại |
| **Tính năng thêm, bỏ** | docs 02, 03, 04, sơ đồ tri thức, `docs/luong/`, tour, Sổ tay, trợ lý bé, web, danh sách trước khi mở bán, bộ nhớ dự án | sơ đồ tri thức nhắc file không còn | docs có tả đúng cách chạy hiện nay không |

Trang gom link: `/mnt/project-files/trang-link/index.html`, sửa xong đăng lại đúng artifact cũ. Video giới thiệu tự quay lại 4:45 mỗi sáng, web tự lấy số và ảnh từ app lúc 8:00, 13:00, 20:00; cần có ngay thì chạy tay.
<!-- /bang-doi-theo -->

> Lập 17/12/2026 theo yêu cầu của anh: "đừng chờ anh nhắc mấy cái hiển nhiên cần làm để mọi thứ đồng bộ". Rút từ các lần anh phải nhắc (commit, README, docs/, project chat). Ví dụ gốc: sửa nội dung landing mà không kiểm lại tiêu đề, mô tả, ảnh chia sẻ.
> **Trước khi báo xong**, thread chạy hết phần A, rồi mọi dòng ở phần B (web) hoặc C (fanpage) khớp với việc vừa làm. Báo cáo ghi ngắn đã làm dòng nào, dòng nào không áp dụng vì sao.
> App học, admin app, Cổng Mentor: danh sách riêng ở `docs/checklist-dong-bo.md` của repo `itts-appweb`.
> **Việc kèm theo là tự làm, không hỏi anh** (anh dặn 17/12), **nhưng phải báo**: tin báo xong luôn có mục ngắn **"Đã đồng bộ kèm theo"** liệt kê việc kèm đã tự làm (clip, ảnh, SEO, đo lường, giá, tour, Sổ tay...). Riêng việc công khai ra ngoài (đăng, sửa bài fanpage, gửi tin) vẫn chờ anh duyệt.
> **Thấy việc kèm theo mới** (anh phải nhắc thêm một lần, hoặc tự phát hiện) thì thêm một dòng vào bảng trong cùng lần đẩy. Kiểm được bằng máy thì thêm vào `scripts/kiem-tra-seo.js` / `kiem-tra.js` / `kiem-tra-fanpage.js` thay vì chỉ ghi chữ.
> Repo CÔNG KHAI: không ghi mật khẩu, token, số điện thoại học viên, link Sheet, đường dẫn Quản trị web vào file này.

**Gợi ý nhanh từ những file vừa đổi:** `node scripts/viec-kem-theo.js` (đọc `git diff` so với `origin/main`, in các dòng phần B liên quan). Chỉ là lời nhắc, vẫn đọc bảng.

**Thứ tự khi việc chạm nhiều nơi:** app đẩy xong → đồng bộ web (`node scripts/sync-from-app.js ../itts-appweb --chi-du-lieu`, hoặc chạy tay `dong-bo-app.yml`; đẩy `main` web KHÔNG lấy lại dữ liệu app, tự chờ thì 8:00, 13:00, 20:00) → `kiem-tra.js` → fanpage `kiem-tra-fanpage.js`. Kiểm trước khi đồng bộ thì so dữ liệu cũ với dữ liệu cũ, báo ok giả.

**Mẫu báo cáo** (chép vào tin báo xong). Quy định của anh (17/12/2026): **mỗi lần báo kết quả (trừ sửa rất nhỏ, CLAUDE.md mục "Mời người duyệt") phải kèm ảnh trước và sau, chụp thật, đặt cạnh nhau**.
```
Đã đồng bộ kèm theo: <việc kèm đã tự làm: clip ..., ảnh ..., SEO/og ..., đo lường ..., giá ..., tour/Sổ tay ...>
Việc kèm theo (docs/checklist-dong-bo.md): đã làm B/C: <dòng...>; không áp dụng: <dòng> vì <...>
Kiểm: kiem-tra.js <all passed>; kiem-tra-fanpage.js <số LỆCH / XEM LẠI>; sau khi đăng: Sharing Debugger <link đã Scrape Again>
Ảnh TRƯỚC / SAU đặt cạnh nhau (máy tính + điện thoại, chụp thật cùng trạng thái, cùng khổ; bản trước dựng từ commit cũ bằng `git worktree add /tmp/old <commit>`): <đường dẫn>; người duyệt độc lập / chuyên gia: <bắt được gì>
docs đã sửa: <danh sách file>
```

## A. Mọi lần đẩy web (không có ngoại lệ)

| Bước | Kiểm bằng |
|---|---|
| Kéo `main` ngay trước khi đẩy: `git fetch origin main && git merge origin/main` (thread song song, bot đồng bộ và nút Xuất bản của Quản trị web cũng ghi `main`, nhất là `src/noi-dung.json`) | `git log origin/main..HEAD` |
| `node scripts/build.js` rồi `node scripts/kiem-tra.js` (gồm `kiem-tra-seo.js`) | in `all passed`; commit cả file sinh ra |
| `git push origin HEAD:main`; workflow `dong-bo-app.yml` tự dựng ảnh chia sẻ, kiểm, đăng Vercel. Không `vercel --prod` tay | xem lượt workflow xanh; sau khi đăng `curl -sI https://thetutors.edu.vn/<trang>` 200 |
| Cập nhật README (mục tương ứng) / `docs/`; đổi cấu trúc thì file luồng trong `docs/luong/` (+ `docs/00-so-do-tri-thuc.md`, `CLAUDE.md` nếu đổi luồng, file chung) | báo cáo liệt kê **file docs đã sửa** |
| Thay đổi giao diện (trừ sửa rất nhỏ, CLAUDE.md mục "Mời người duyệt"): chụp **máy tính + điện thoại**, tự xem tận mắt; **người duyệt độc lập** (subagent mới) soát; chuyên gia đúng lĩnh vực góp ý | docs/09 repo app (`float-audit.js` 0,3s/1s/3s, 5 cỡ màn, vai khách + admin) |

Thói quen ngoài lần đẩy: dùng Chrome của anh (khi được phép) thì xong việc tự đóng mọi tab, nhóm tab Claude đã mở; cuối ngày ghi `docs/nhat-ky.md` của repo app, rà README, docs/ và bảng theo dõi cho khớp web thật.

## B. Web: khi bạn đổi X → làm kèm Y → kiểm bằng Z

| Khi đổi | Phải làm kèm | Kiểm bằng |
|---|---|---|
| **Sửa hoặc viết chữ bất kỳ** | Đọc to từng câu theo `docs/giong-van.md` mục Câu nghe tự nhiên | `node scripts/kiem-tra-cau-chu.js` (kiem-tra.js tự gọi) |
| **Nội dung trang, landing** (tiêu đề, chữ lớn, ưu đãi, đối tượng, giá nhắc trong chữ) | Kiểm lại **SEO và khung chia sẻ**: `seoTitle`, `seoDesc`, `shareTitle` (≤ 60), `shareDesc` (≤ 110), chữ ảnh chia sẻ `ogTag`/`ogH`/`ogSub`/`ogShot` còn khớp nội dung mới (landing để trống thì xem `LAN_DEF`); schema (Course, Offer, FAQ) khớp; ảnh `og-*.jpg` dựng lại (`node scripts/og-image.js`, workflow cũng tự dựng); **sau khi đăng**: Facebook Sharing Debugger từng link, bấm Scrape Again; xem trước link Zalo; gửi anh ảnh xem trước. Giọng văn `docs/giong-van.md` | `kiem-tra-seo.js` (title, description, og, twitter, canonical, ảnh 1200×630 và `?v=` khớp file, landing có ảnh riêng, một h1, JSON-LD); mở `assets/img/og-*.jpg` xem tận mắt |
| **Viết thêm, sửa chữ dài** (đoạn mô tả, gạch đầu dòng, hỏi đáp) | Giữ độ dài cho người đọc lướt theo bảng ở `docs/giong-van.md` mục "Độ dài cho người đọc lướt"; một cam kết chỉ nói một lần; không bỏ giá, chính sách, liên hệ Zalo; đếm chữ trước và sau, báo số giảm | người: xem 390px không có đoạn quá 3 dòng dưới tiêu đề; đếm chữ hiển thị từng khối (`innerText`) |
| **Thêm, bỏ, đổi đường dẫn trang hoặc landing** | `sitemap.xml` tự lập (landing, 404 tự bị loại; bỏ riêng thì `SITEMAP_SKIP`); landing phải `noindex` và có `og-lan-<đường dẫn>.jpg`; link nội bộ, nút trong Quản trị web; quảng cáo, bài fanpage đang trỏ link cũ; `docs/landing-quang-cao.md` | `kiem-tra-seo.js` (sitemap khớp, noindex); `kiem-tra.js` (landing có form, popup, không tràn); `node scripts/kiem-tra-fanpage.js` (link trong bài hẹn giờ có trang thật) |
| **Nút, form, popup, liên hệ, landing** (thêm, bỏ, đổi chỗ, đổi kênh Zalo / gọi) | **Đo lường đi theo** (anh dặn 17/12, mục QUAN TRỌNG đầu `docs/do-luong.md`): nút có `data-track` (loại đã có) hoặc `data-pop`; sự kiện mới thì `track(...)` / `EVN` trong `assets/js/site.js` + **`src/do-luong.json`** (nguồn chung, đẩy `main` là GTM tự xuất bản lại) + bảng trong `docs/do-luong.md`; đổi `channel` thì kiểm trigger GTM / Ads đang đếm kênh cũ | `kiem-tra-do-luong.js` (nút, form, sự kiện khớp `do-luong.json`) và `kiem-tra-seo.js` (mọi nút tel:, Zalo, Messenger, mở app có `data-track`/`data-pop`), cả hai chạy trong `kiem-tra.js`; GTM Preview / GA4 DebugView theo `docs/do-luong.md` |
| **Tên gọi, nhãn, câu khẳng định, số liệu** (đã xảy ra: "Chơi thử" → "Học thử"; câu số học viên phải gỡ) | Sửa cả `src/noi-dung.json` **và bản nháp đang có trong database Quản trị web** (nếu không, lần Xuất bản sau đưa chữ cũ trở lại: báo anh hoặc sửa trong Quản trị web), nhãn `method` của sự kiện GA4, ảnh chia sẻ, bài fanpage hẹn giờ; số liệu lấy từ biến app hoặc có nguồn thật | `grep -rn "<chữ cũ>"` cả hai repo; xem bản nháp trong Quản trị web |
| **Chữ mới, khối mới** | Sửa được trong Quản trị web: `src/noi-dung.json` + ô trong `assets/admin/admin.js`; câu trong `render.js` chỉ là dự phòng (`U`/`UT`/`UJ`, `docs/chu-giao-dien.md`); bấm chữ trong khung xem trước mở đúng ô | `kiem-tra.js` (khung xem trước dựng được, bấm chữ mở ô sửa) |
| **Sale gửi chính sách khóa học mới** | Làm theo dòng cùng tên ở `docs/checklist-dong-bo.md` repo app và bảng đối chiếu `docs/chinh-sach-khoa-hoc.md` repo app. Phần web: sửa `exams.<kỳ thi>.courses` (mục tiêu, mô tả thẻ khóa), FAQ, SEO / chia sẻ nếu nhắc khóa; đồng bộ app; fanpage: đọc bài hẹn giờ có nhắc khóa, bài học, định dạng đề, sửa cần anh duyệt. Link Sheet không đưa vào repo (công khai) | `node scripts/sync-from-app.js ../itts-appweb --chi-du-lieu`, `build.js`, `kiem-tra.js`; `node scripts/kiem-tra-fanpage.js` |
| **Giá, gói, quà, số tháng** | Không sửa ở web: sửa ở **admin app › Bán hàng › Bảng giá**, app build, rồi đồng bộ (8:00, 13:00, 20:00 hoặc bấm tay `dong-bo-app.yml`). Chữ web không ghi tay số: dùng biến `{giaThang}` `{thangMax}`, không nói mức giảm hay giá chia theo tháng; cách bán cũ: `{leFrom}` `{le6}` `{le12}` `{full}` `{fullm}` `{thangLe}` `{thangLeDai}` `{thangFull}` `{thangMentor}` `{quaMentor}` `{quaModule}` `{perMonth}`. Kèm: **đồng bộ web ngay** (Thứ tự ở trên), tên gói, schema Offer, ảnh chia sẻ, landing có giá, bài fanpage hẹn giờ có nhắc giá | sau đồng bộ: `curl -s https://thetutors.edu.vn/ \| grep -o '[0-9.]*đ'` thấy giá mới; `kiem-tra-fanpage.js` (giá trong bài có nhắc app); xem trang học phí, popup trên điện thoại |
| **Liên hệ** (hotline, Zalo, email, cơ sở), **tên thương hiệu** | Sửa ở admin app (`A.CONTACT`), không viết tay số trong `noi-dung.json`; rà `grep -rn "<số cũ>"` cả hai repo; schema `ContactPoint`, chân trang, landing, form lỗi chép sang Zalo; **fanpage** (thông tin trang, nút CTA, bài hẹn giờ, phần C); thương hiệu là **The Tutors** | `kiem-tra-seo.js` (mọi số, Zalo, email trên mọi trang khớp app); `kiem-tra-fanpage.js` |
| **App đổi tính năng, giao diện** (thread app báo) | Web không hứa điều app không có; ảnh chụp lại từ app thật (`node scripts/sync-from-app.js ../itts-appweb`, bỏ `--chi-du-lieu`), clip `record-clips.js` nếu cảnh quay đổi; `IMGS`/`IMG_NAME` trong `assets/admin/admin.js` nếu thêm ảnh | xem `assets/img/app/` mới; tìm từ khóa tính năng trong `noi-dung.json`, `render.js` |
| **App đổi giao diện, luồng có trong clip** (học buổi, sổ câu sai, luyện tập, thi thử, Hỏi Mentor...) | Tự quay lại clip từ app thật (`scripts/record-clips.js`, hoặc script quay clip mới khi có; cần ffmpeg): clip ngắn, tự lặp, không tiếng, nhẹ để trang tải nhanh; ảnh chờ `-300`/`-640` tự tạo; xem trên máy tính + điện thoại; báo trong mục "Đã đồng bộ kèm theo" | xem `assets/video/` mới tận mắt; `kiem-tra.js` |
| **App đổi màn có trong video giới thiệu** (tư vấn 5 câu, làm câu trong bài học, đọc hiểu, thi thử, kết quả thi, sổ câu sai, lộ trình, video TOEIC), hoặc **thêm / sửa video, phụ đề** | Video tự quay lại mỗi đêm. Đổi nút, đường dẫn mà kịch bản đang bấm thì sửa `video/canh/`; quên thì web giữ video cũ, lượt `video.yml` báo đỏ kèm tên cảnh. Phụ đề theo luật thời gian đọc ở `docs/video.md` | `node scripts/video/kich-ban.js`; `node scripts/video/dung.js ../itts-appweb` rồi xem cả video |
| **App đổi biến dữ liệu, route, class, `admin.css`** | `sync-from-app.js` (`SHOTS`, `HIDE`), `record-clips.js`, `og-image.js`, tiền tố `AD_CSS`/`AD_JS` trong `build.js` | `kiem-tra.js` (kiểu dáng Quản trị web đủ, không còn `.ad-`/`.qtr-`) |
| **App đổi Trang giới thiệu khóa** (admin app › Khóa học › Trang giới thiệu: dành cho ai, học xong làm được gì, mốc kiểm tra) hoặc thêm/bỏ khóa | Popup Chi tiết khóa tự theo ở lượt đồng bộ (`courses[].info` trong `src/app-data.json`); app đổi tên `A.COURSE_INFO` hay cấu trúc `checks` thì sửa `info()` trong `sync-from-app.js`; khóa chưa có Trang giới thiệu thì thẻ không có nút chi tiết (đúng) | mở popup một khóa VSTEP + APTIS trên máy tính, điện thoại (`docs/hieu-ung.md` mục 2) |
| **App mở thêm bài học của khóa đang mở dần** (TOEIC) | Đồng bộ web: nhãn "Đã mở n/tổng bài học", nhắc trong popup tự theo app. Đủ bài học thì tắt `exams.TOEIC.byOpen` (Quản trị web › Trang TOEIC › Khóa đang mở dần) và rà chữ "mở dần", "mở đủ bài", "bài học mẫu" (app: điền `openDate` của khóa, `RULES.termOpenEx`) trong `exams.TOEIC`, `faq` | `grep -n "mở dần\|bài học mẫu" src/noi-dung.json` |
| **App đổi màn thi thử** (nút Bắt đầu thi, lớp `.opts`/`.opt`, nút `[data-ex=APTIS]`) | Sửa `mockRun` và clip `thi-thu-*` trong `scripts/record-clips.js`, quay lại |
| **Web thêm, đổi khối có ảnh app** (trang chủ, trang kỳ thi, landing) | Khối minh họa một thao tác thật thì dùng clip (`CLIP_OF`; chưa có thì quay thêm `CLIPS`); ảnh tĩnh chỉ ở hero, Dẫn bước, Mentor (lý do: `docs/hieu-ung.md` mục 3). Đo mọi khung `.scr` ở 390px và 1440px không bị co về 0; xem ảnh chụp máy tính + điện thoại | xem clip mới tận mắt (đồng hồ chạy, chọn đáp án) |
| **Thêm nút, thẻ bấm được, hộp thoại, tab mới trên web** | Theo bảng hiệu ứng `docs/hieu-ung.md`: hover chỉ trong `@media (hover:hover)`, có `:active` cho máy cảm ứng, focus bàn phím thấy được, chuyển động chỉ `transform`/`opacity` ≤ .3s; popup đẩy mục lịch sử để nút Quay lại điện thoại đóng popup; nút gửi có vòng xoay `.spin` | Playwright: bật `reducedMotion: 'reduce'` thấy không còn chuyển động; thử Quay lại trên điện thoại |
| **Tài trợ thành viên** (`server/tai-tro.js`, `assets/tai-tro/`, `assets/admin/tai-tro.*`) | Đổi dạng trả lời của `/api/tai-tro` thì sửa `src/js/afi.js` và máy chủ giả `scripts/web-tai-tro-gia.js` của repo app; đổi chữ thì cả `src/tai-tro-chu.js` lẫn `taiTro.text`; đổi thứ lưu về học viên thì sửa `privacy` | `node scripts/tai-tro-test.js`; đi thử từ web sang app (`docs/luong/tai-tro.md`) |
| **Máy chủ `server/`, bảng database** | Bảng mới tiền tố `web_`, thêm vào `LEAK` trong `dong-goi.js`, README "Máy chủ API"; `docs/bao-mat.md` nếu đụng đăng nhập | `TEST_DATABASE_URL=... node scripts/api-test.js` |
| **Địa chỉ app** | Chỉ ô `settings.appUrl`; CSP `vercel.json` do `build.js` ghi; `docs/bao-tri.md` mục 7 | `kiem-tra.js` (CSP có gốc app, mọi link mở app trỏ đúng) |
| **Mã đo lường, xác minh Google / Bing** | Chính sách bảo mật mục 1 tự ghi công cụ đang dùng (kiểm lại); không xóa mã xác minh đang dùng | xem `/chinh-sach-bao-mat/` |
| **Workflow, phút GitHub Actions** | `docs/bao-tri.md` mục 8 (giữ miễn phí); không in bí mật ra nhật ký (repo công khai) | |
| **Anh báo lỗi / góp ý ở một chỗ** | Tìm nguyên nhân gốc, rà web, Quản trị web, landing, app, fanpage cùng loại; thiết kế thì đúc vào docs/10 repo app | báo cáo ghi đã rà những đâu |

## C. Fanpage ([page], không có repo; Graph API trang `1480702765125621` The Tutors Education, `2099160833665158` IELTS The Tutors)

Tư liệu, ảnh đã làm: `/mnt/project-files/fanpage-tuan-thu/`. Lịch bài trên bảng theo dõi (`/mnt/project-files/bang-theo-doi/CACH-CAP-NHAT.md`). **Đăng, sửa, xóa bài, đổi ảnh bìa, đổi thông tin trang là việc công khai: cần anh duyệt nội dung trước.**

| Khi đổi | Phải làm kèm | Kiểm bằng |
|---|---|---|
| **Ảnh bìa, ảnh đại diện** | Xem cả **điện thoại và máy tính** (Facebook cắt bìa khác nhau: chữ, logo nằm trong vùng an toàn giữa ảnh), độ nét (tải ảnh đủ lớn, bìa ≥ 1640 × 924, ảnh đại diện ≥ 720 × 720, PNG nếu có chữ nhỏ); thông tin liên hệ trên ảnh (ưu tiên **Zalo**) khớp app, web; tên thương hiệu The Tutors | người: chụp trang thật ở 390px và 1440px, xem tận mắt (script không kiểm ảnh) |
| **Đăng bài, hẹn giờ bài** | Giọng The Tutors (`docs/giong-van.md`: không hứa chắc, không thúc ép, xưng "bạn"); không nói tính năng app **không có thật**, số liệu lấy từ app (số khóa, bài học, đề, giá); link về web / landing **đúng trang, có UTM** (`?utm_source=facebook&utm_medium=social&utm_campaign=...`); ảnh, video chụp từ app thật; **đặt lịch theo dõi** bình luận, tin nhắn sau khi bài lên (lượt nào cũng báo, kể cả khi ổn); cập nhật lịch trên bảng theo dõi | máy: `kiem-tra-fanpage.js` (số lạ, link không có trang, link thiếu UTM, giá ngoài bảng giá ở bài nhắc app, cụm thúc ép); người: đọc lại bài trên điện thoại |
| **Giá, liên hệ, thương hiệu, tính năng đổi trên app / web** | Cập nhật fanpage: phần Giới thiệu, số điện thoại, email, website, **nút CTA** (Nhắn tin / Gọi / Zalo / Tìm hiểu thêm trỏ đúng), bài ghim, **bài đã hẹn giờ** còn nhắc cách cũ; bài đã đăng sai thông tin quan trọng thì báo anh để chọn sửa hay ẩn | máy: `kiem-tra-fanpage.js` (số điện thoại, email, website, địa chỉ trang; bài hẹn giờ); người: nút CTA, bài ghim, bài đã đăng (script chưa đọc) |
| **Chạy quảng cáo trỏ về web** | Landing đúng (`noindex`, có ảnh chia sẻ riêng), UTM, sự kiện GTM / Pixel đếm được (`docs/do-luong.md`) | web `kiem-tra-seo.js`; GTM Preview |
| **Việc theo dõi** (bài đã hẹn, bình luận, tin nhắn) | Thread tự đặt lịch kiểm định kỳ, lượt nào cũng báo | lịch đã tạo |

Lệnh: `node scripts/kiem-tra-fanpage.js` (chỉ đọc; cần quyền đọc Graph API của trang, máy Claude có sẵn qua proxy; máy khác in "BỎ QUA"). Dòng **LỆCH** phải sửa (báo anh duyệt trước khi sửa trên Facebook), **XEM LẠI** là người đọc quyết định.

## D. Kiểm tự động đang có

- `scripts/kiem-tra-seo.js` (kiem-tra.js gọi đầu tiên, chạy riêng được): mỗi trang công khai, landing, 404 có title, description, og, twitter; canonical = og:url đúng tên miền; trang chính index, landing và 404 noindex; ảnh chia sẻ có thật, 1200×630, `?v=` khớp file, landing có ảnh riêng; một h1; JSON-LD đọc được; sitemap khớp trang cho lập chỉ mục; robots.txt; **số, Zalo, email khớp liên hệ app**; **nút liên hệ / mở app có `data-track` hoặc `data-pop`**. Cảnh báo độ dài tiêu đề, mô tả, tiêu đề chia sẻ trùng.
- `scripts/kiem-tra-do-luong.js` (kiem-tra.js gọi): nút, form, sự kiện của web khớp `src/do-luong.json` (GTM).
- `scripts/kiem-tra.js`: lỗi JS từng trang (máy tính, điện thoại), bánh răng, landing có form + popup + không tràn, khung xem trước Quản trị web dựng được và bấm chữ mở ô sửa, kiểu dáng Quản trị web, CSP có gốc app.
- `scripts/kiem-tra-fanpage.js` (chỉ đọc): số điện thoại, email, website, địa chỉ của trang; bài hẹn giờ (số lạ, link không có trang, thiếu UTM, giá, cụm thúc ép). Không kiểm ảnh bìa, ảnh đại diện, nút CTA, bài ghim, bài đã đăng.
- `scripts/viec-kem-theo.js`: in việc kèm theo theo file vừa đổi.
- Sau khi đăng: `kiem-tra-web-that.js` (workflow), `suc-khoe.js` (hằng ngày).

## Chính sách bảo mật theo dữ liệu app gửi (22/12/2026)

App thêm chỗ gửi dữ liệu của học viên lên máy chủ (nộp bài, đơn chuyển khoản, mã tài trợ, Hỏi Mentor...) thì cùng lần đó sửa `privacy` trong `src/noi-dung.json`: mục 3 (gửi gì, lúc nào, ai xem), mục 6 (bên lưu), mục 7 (lưu bao lâu). Đối chiếu với mã máy chủ trong `scripts/apps-script/` của app, không viết theo trí nhớ.

Tự chạy `sync-from-app.js` bằng tay thì chạy luôn `node scripts/record-clips.js ../itts-appweb`: đẩy lên kèm dữ liệu app mới nhất thì workflow coi là đã đồng bộ và KHÔNG quay lại clip.
