# CLAUDE.md: repo WEB GIỚI THIỆU (mittomap/itts-app-web-info)

> **LUÔN GIỮ (anh, 22/12/2026): đổi một nơi thì mọi nơi liên quan đổi theo trong cùng đợt** (app, admin, Cổng Mentor, web, Quản trị web, video, tour, trợ lý bé, docs, sơ đồ tri thức, trang gom link, voucher và QR). Tra bảng "Đổi cái này, phải xem những nơi này" ở đầu [docs/checklist-dong-bo.md](docs/checklist-dong-bo.md), chạy `node scripts/kiem-tra-dong-bo.js ../itts-appweb --chat`. Còn sót thì chưa báo xong.

> **GitHub không gửi mail cho anh (anh dặn 23/12/2026):** lượt chạy hỏng vẫn xanh, lỗi ghi ở commit. Đẩy xong, đợi lượt chạy xong rồi tự đọc: `node scripts/bao-loi.js xem`; có ✗ của mình thì sửa. Không hủy tay lượt chạy, không tạo issue, bình luận, không để workflow mới đỏ.

> **Repo này = [web]**: web giới thiệu https://thetutors.edu.vn (trang chủ, `/vstep/`, `/aptis/`, `/toeic/`, `/landing/...`), **Quản trị web** (đường dẫn bí mật) và máy chủ `/api` + Postgres trên Vercel.
> **KHÔNG phải** app học: app học viên, admin app (`admin.html`), Cổng Mentor nằm ở repo **mittomap/itts-appweb** ([app], có `CLAUDE.md` riêng).
> "Web" anh nói mặc định là repo này. Admin app ≠ Quản trị web: giá, khóa, Early bird của app, liên hệ, bé, cấu trúc đề sửa ở **admin app** (web đọc bản app **đã build**); web chỉ đọc theo. Trùng tên giữa hai admin (Yêu cầu tư vấn, Tổng quan, Sửa trực tiếp, Early bird): docs/00 mục 5.
> **Repo CÔNG KHAI**: không đưa mật khẩu, token, số điện thoại học viên, link Sheet, đường dẫn trang quản trị vào repo hay nhật ký Actions.

Đọc tiếp: **[docs/00-so-do-tri-thuc.md](docs/00-so-do-tri-thuc.md)** để **chọn luồng**, rồi mở **đúng một file** trong `docs/luong/`:

| Luồng | File |
|---|---|
| Trang chủ, trang kỳ thi , học phí, cách bán, popup, landing | `docs/luong/trang-ban-hang.md` |
| Lấy dữ liệu, ảnh, clip từ app; build, đăng, workflow | `docs/luong/dong-bo-app.md` |
| Quản trị web, máy chủ, database, bảo mật | `docs/luong/quan-tri-may-chu.md` |
| **[afi]** Tài trợ thành viên: đã về app; web chỉ chuyển link, QR cũ | `docs/luong/tai-tro.md` |
| SEO, chia sẻ link, đo lường, fanpage | `docs/luong/seo-do-luong-fanpage.md` |

**Bản đồ tri thức đi cùng mọi lần đẩy (anh, 28/12/2026):** không chỉ khi đổi cấu trúc. Trước khi đẩy chạy `node scripts/so-do-test.js --doi`: đọc lại dòng nó chỉ ra trong `docs/00`, `docs/luong/` và bảng "Đổi cái này", dòng nào còn tả kiểu cũ thì sửa trong lần đẩy đó. Báo cáo nào cũng có dòng **"Bản đồ tri thức"**: đã sửa gì, hoặc vì sao không cần. File, trang mới chưa ai nhắc thì commit mang dấu ✗.

**Nhiều thread cùng lúc:** mỗi thread giữ một luồng; sửa file chung (`noi-dung.json`, `render.js`, `site.js`, `admin.js`) thì theo luật ở docs/00 mục 3.

**Tiết kiệm token (anh dặn, bắt buộc):** đi từ sơ đồ tới đúng luồng, đúng file, không đọc hết các luồng, không dò cả repo. Không đọc trọn file dài (README, `render.js`, `site.js`, `assets/admin/admin.js`, `noi-dung.json`): `grep -n` tên trong sơ đồ rồi đọc đoạn quanh đó. Lệnh in nhiều thì cắt bằng `| head`, `| tail`, `| cut -c1-200`; không in diff của trang sinh ra (`index.html`, `vstep/`, `landing/`, `quan-tri/`). Kiểm tra lỗi thì chạy lại phần lỗi. Sơ đồ sai hay thiếu chỗ mình vừa phải tự dò thì sửa sơ đồ luôn trong lần đẩy đó.

## Lệnh (Node theo `engines` trong package.json, hiện 26.x; `npm ci`; Playwright KHÔNG có trong package.json: `npm install --no-save playwright@1.66.0` như CI, máy có sẵn Chromium thì khỏi `playwright install`)

```bash
node scripts/sync-from-app.js ../itts-appweb --chi-du-lieu   # lấy dữ liệu từ app (bỏ --chi-du-lieu để chụp lại ảnh); repo app đặt cạnh repo này
npm run build                                                 # (tải video rồi build.js; chạy build.js không thôi trên máy mới thì trang mất khối video) dựng mọi trang + quan-tri/ (sau mọi sửa render.js, noi-dung.json, assets/)
node scripts/video/dung.js ../itts-appweb                      # quay lại cảnh video giới thiệu nào đã đổi (docs/video.md; mỗi đêm video.yml tự chạy)
node scripts/kiem-tra.js                                      # BẮT BUỘC trước khi đẩy (đối chiếu đo lường + SEO/og/sitemap/liên hệ qua kiem-tra-seo.js + mọi trang + khung xem trước Quản trị web, máy tính + điện thoại)
node scripts/so-do-test.js --doi                           # MỌI LẦN ĐẨY: bản đồ tri thức, bảng "đổi cái này" có theo kịp code không, file vừa đổi phải đọc lại dòng nào (dưới 2 giây)
node scripts/kiem-tra-dong-bo.js ../itts-appweb --chat         # TRƯỚC KHI BÁO XONG: giá, số buổi, liên hệ khác app; link chết giữa app và web; tên gọi cũ; ảnh, clip cũ hơn màn hình (~15 giây); kiem-tra.js tự gọi (không --chat)
node scripts/kiem-tra-noi-gia.js                              # khi thêm chỗ ghi giá, giờ trực, thời hạn, số máy; sau mỗi lần thiết kế lại: đổi thử mọi số, trang nào còn số cũ là chép tay (~2 giây); kiem-tra.js tự gọi
node scripts/kiem-tra-hoc-thu.js                             # khi thêm nút, link nhắc học thử, làm thử: học thử chỉ ở menu, chân trang, hỏi đáp (vài giây); kiem-tra.js tự gọi
node scripts/kiem-tra-an.js                                   # khi ẩn, mở lại một kỳ thi, thêm chữ nhắc TOEIC: soi mọi trang, sitemap, chuyển hướng (vài giây); kiem-tra.js tự gọi
node scripts/kiem-tra-ngat-dong.js                           # khi thêm khối, đổi cột, cỡ chữ: chữ rớt lẻ, gãy cụm, xuống dòng sớm, tràn (~30 giây, cần máy chủ 8799); kiem-tra.js tự gọi
node scripts/kiem-tra-nut.js                                 # khi thêm nút tư vấn, Zalo, gọi: logo, màu đúng kênh (docs/10 mục 52b repo app; ~15 giây, cần máy chủ 8799); kiem-tra.js tự gọi
node scripts/kiem-tra-thanh-dau.js                           # khi thêm, đổi mục hay nút trên thanh đầu trang: số mục, khoảng thở, không tràn, kể cả khi có nút quản trị (docs/10 mục 87 repo app; ~15 giây, cần máy chủ 8799); kiem-tra.js tự gọi
node scripts/kiem-tra-can-doi.js                             # khi thêm khối, thẻ, cột, form: khối lệch trục, nhãn xa nút, thẻ rỗng ruột, trộn canh lề (docs/10 mục 66 repo app; ~15 giây, cần máy chủ 8799); kiem-tra.js tự gọi
node scripts/kiem-tra-ban.js                                  # khi đụng giá tháng, gói chung kỳ thi, chiến dịch ưu đãi, Mentor, Giáo viên 1-1; kiem-tra.js tự gọi (~30 giây)
node scripts/kiem-tra-chinh-sach.js ../itts-appweb            # khi đụng 7 trang chính sách, hoàn tiền, tài khoản nhận tiền, đường dẫn (docs/chinh-sach.md); kiem-tra.js tự gọi (vài giây)
node scripts/kiem-tra-toc-do.js                              # khi đụng tốc độ học, hộp chương trình từng tốc độ (data-cur trong site.js); kiem-tra.js tự gọi (~10 giây)
node scripts/kiem-tra-lo-trinh.js                            # khi đụng form Chọn lộ trình, goal-calc.js: quét mọi tổ hợp số liệu (~20 giây, cần máy chủ 8799); kiem-tra.js tự gọi
TEST_DATABASE_URL=postgres://... URL_DATABASE= node scripts/api-test.js   # khi sửa server/ (cần Postgres TRỐNG, script xóa bảng)
```

File SINH RA (không sửa tay, nhưng có commit): `index.html`, `vstep/`, `aptis/`, `toeic/`, `chinh-sach-bao-mat/`, 6 trang chính sách còn lại (`dieu-khoan-su-dung/`..., docs/chinh-sach.md), `landing/`, `404.html`, `quan-tri/`, `sitemap.xml`, `robots.txt`, `src/app-data.json`, `src/sitemap-ngay.json`, `assets/data/` (đề kiểm tra trình độ, chương trình từng tốc độ, chữ chính sách theo ngày), `assets/admin/admin.css` (chép từ app), ảnh `assets/img/app/`, `assets/img/og-*.jpg`, clip `assets/video/`, ảnh tải lên `assets/img/up/` (`lay-noi-dung.js` chép từ database khi xuất bản, `docs/anh-tai-len.md`). Gốc app trong CSP `script-src` của `vercel.json` do `build.js` ghi theo `settings.appUrl` (Địa chỉ app học: ô DUY NHẤT giữ địa chỉ app, không viết cứng địa chỉ app ở chỗ khác).

## Đẩy code

**Trước khi báo xong: chạy hết [docs/checklist-dong-bo.md](docs/checklist-dong-bo.md)** (Danh sách việc kèm theo cho web, Quản trị web, landing, SEO, đo lường GTM/GA4 và **fanpage**; có mẫu báo cáo). Gợi ý nhanh: `node scripts/viec-kem-theo.js`; fanpage: `node scripts/kiem-tra-fanpage.js` (chỉ đọc). App: `docs/checklist-dong-bo.md` của repo app.


1. `git fetch origin main && git merge origin/main` ngay trước khi đẩy (nhiều thread song song, và bot `itts-dong-bo` / Quản trị web cũng ghi vào `main`).
2. `build.js` → `kiem-tra.js` → commit cả file sinh ra → `git push origin HEAD:main`. Không mở PR. Workflow `dong-bo-app.yml` tự dựng lại, kiểm tra, đăng Vercel + GitHub Pages. Không `vercel --prod` tay.
3. Cùng lần đẩy cập nhật README (mục tương ứng) / `docs/`; **bản đồ tri thức theo `so-do-test.js --doi` (và docs/00, file này nếu đổi luồng, file chung)**. Báo cáo liệt kê file docs đã sửa.
4. Nội dung chữ do Quản trị web xuất bản nằm ở `src/noi-dung.json` (workflow ghi vào). Sửa tay file này được, nhưng kéo main trước để không đè bản anh vừa xuất bản.

## QUAN TRỌNG: đo lường (GTM, GA4) phải theo kịp web

Thêm, sửa, bỏ nút liên hệ, form, landing, học thử hay sự kiện (`data-track`, `track()`, `EVN` trong `site.js`) thì trong cùng lần đẩy sửa `src/do-luong.json` (nguồn chung cho GTM) và bảng trong `docs/do-luong.md`. `scripts/kiem-tra-do-luong.js` (chạy trong `kiem-tra.js`) chặn đăng web nếu lệch; đẩy `main` có đổi `src/do-luong.json` thì workflow `google.yml` tự xuất bản GTM; 8:00 thứ Hai tự kiểm GTM đang chạy. Chi tiết: `docs/do-luong.md` mục đầu.

**Hiệu quả trước, tiết kiệm sau (anh dặn 22/12/2026):**
- Anh nhớ đâu gõ đó, góp ý tới lẻ tẻ: thread tự ghi từng ý vào checklist để không sót, gom các ý cùng một màn vào một lần sửa, một lần kiểm, một lần đẩy. Tin tới giữa lúc đang làm thì gộp luôn vào lượt đó. Hết ý đang có thì đẩy, không ngồi chờ thêm; lỗi đang làm hỏng app, web thật thì sửa và đẩy ngay.
- Luật tiết kiệm nào làm giảm chất lượng việc đang làm thì không áp dụng cứng: chọn cách tốt hơn, ghi một dòng lý do trong báo cáo. Điều anh đã yêu cầu rõ thì nêu đề xuất để anh quyết, không tự bỏ.

## Mời người duyệt: chuẩn mà ít tốn token (anh dặn 22/12/2026)

1. **Mô hình:** audit, tư vấn, kiểm tra chéo dùng Fable (`Agent`, `model: "fable"`), phần làm giữ mô hình của thread. **Sửa rất nhỏ** (một chữ, một màu, một khoảng cách; không đụng giá, con số, công thức, luồng dùng, lời hứa với học viên) thì không mời ai, không cần ảnh trước / sau: tự kiểm, báo một dòng (anh đồng ý 22/12/2026). Phân vân thì mời Fable.
2. **Soi đúng người trước, mời chuyên gia sau** (docs/14 mục 9 repo app, anh dặn 28/12/2026): đổi con số, lời khuyên, luồng thì kể từng tình trạng người dùng thành ca mẫu có đáp án viết trước, máy chạy hết, chụp màn từng ca (đã chọn xong, nội dung dài nhất, cả điện thoại), rồi mới đưa đúng các ảnh đó cho người duyệt. Không ai viết "đạt" trống không: ghi ca đã soi, ca chưa soi. Anh bắt lỗi nào thì thành ca mẫu.
   **Đúng lúc:** luồng mới, công thức, cách bán thì hỏi Fable phương án một lượt ngắn (dưới 15 dòng) trước khi làm. Còn lại gom xong cả màn hay cả luồng, tự xem ảnh, test qua, rồi mời duyệt một lượt. Một người đóng được nhiều vai (UX, sale, học viên); chỉ thêm người khi cần chuyên môn khác hẳn.
3. **Đưa đủ, không thừa:** yêu cầu gốc của anh, đường dẫn ảnh màn đã đổi (máy tính + điện thoại; không có giao diện thì ca vào / ra mong đợi), lệnh `git diff <mốc> -- <file nguồn>` để người duyệt tự chạy (không dán diff, bỏ file sinh ra), số mục nguyên tắc liên quan của docs/10 repo app. Không đưa kết luận của mình. Dặn: không sửa file, không đọc cả repo, không chạy lại bộ test; riêng giá, công thức, quyền thì tự thử 2 đến 3 ca, có ca biên.
4. **Trả về ngắn:** tối đa 10 lỗi, nặng trước, mỗi lỗi có chỗ sai, bằng chứng, cách sửa; dòng cuối ghi phần chưa kiểm được. Lỗi nặng (sai tiền, quyền, mất dữ liệu, học viên kẹt, hứa điều app không có) thì báo hết. Chỉ mời lượt sau khi có lỗi nặng, và chỉ kiểm phần vừa sửa; qua 2 lượt vẫn còn thì đổi cách làm, không lặp tiếp.
5. **Lỗi có thể lặp lại** thì viết thành bài kiểm tự động (`kiem-tra.js`, `kiem-tra-seo.js`), lần sau không nhờ người dò tay.

## Nguyên tắc tóm tắt

- Web chỉ nói điều app **đang có thật**; không để web hứa thứ app không có. Ảnh minh họa phải chụp từ app thật.
- Viết theo giọng văn The Tutors: `docs/giong-van.md` (tên thương hiệu của app, web là **The Tutors**; câu nói nguồn gốc nội dung "đội ngũ IELTS The Tutors" là cố ý, giữ; xưng "bạn"; không hứa chắc, không thúc ép).
- Mọi chữ, khối mới phải sửa được trong Quản trị web (`src/noi-dung.json` + ô trong `assets/admin/admin.js`), không code cứng trong `render.js` (câu trong `render.js` chỉ là dự phòng khi ô trống; dùng `U`/`UT`/`UJ`, xem `docs/chu-giao-dien.md`).
- **Vẽ khung trước, đặt khối sau** (docs/10 mục 66 repo app, anh chê phần Học phí 30/12/2026): khối cùng cấp chung mép trái, bề rộng, khuôn; nhãn sát nút; thẻ cao theo nội dung; một thẻ một kiểu canh lề.
- Đồng bộ kiểu với app (Plus Jakarta Sans, `.sh-seg`, `.tag`, icon nét Tabler lấy từ app, không vẽ tay (docs/10 mục 94 repo app), không viền màu để nhấn). Nguyên tắc hiển thị chung: `docs/10-nguyen-tac-hien-thi.md` của **repo app**.
- `scripts/render.js` chạy cả trong Node lẫn trình duyệt (khung xem trước): không dùng `require`, `fs`, `__dirname` trực tiếp; cần đọc đĩa thì `build.js` tính sẵn rồi truyền qua `env` (chỗ cũ có dùng thì phải sau kiểm `typeof require === 'function'`).
- Tiền tố class: mã nguồn `assets/admin/` (admin.js, web-admin.css) dùng `ad-`, `admin.css` chép từ app (dùng `qtr-` từ lần đồng bộ 17/12/2026); `build.js` đổi cả hai sang `qt-` cho bản đăng. Trang công khai không đặt class `ad-`, `ads`, `banner`...
- Hiệu ứng tương tác (hover chỉ khi có chuột, nhấn lún, vòng xoay khi gửi, popup đẩy mục lịch sử để nút Quay lại đóng popup, tắt khi giảm chuyển động), popup Chi tiết khóa, clip minh họa từ app: `docs/hieu-ung.md`. Clip tự quay lại khi app đổi (`dong-bo-app.yml` chạy `record-clips.js`); thêm clip = thêm kịch bản `CLIPS` + `CLIP_OF`.
- Thay đổi giao diện: người duyệt độc lập soát (trừ sửa rất nhỏ, mục "Mời người duyệt"), tự chụp ảnh máy tính + điện thoại. Không dùng remote-browser.
