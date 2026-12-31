# Bảo trì web giới thiệu thetutors.edu.vn

Tài liệu cho **người không biết code**. Mục tiêu (anh chốt 17/12/2026): **một ngày không còn ai sửa code, web vẫn chạy ổn định.**
Vì vậy web ưu tiên ổn định hơn mới: khóa cứng phiên bản, không tự cập nhật, chỉ nâng cấp khi buộc phải.

## 1. Web được làm bằng gì

- **Trang công khai** (trang chủ, VSTEP, APTIS, chính sách, landing): file HTML, CSS, JavaScript thuần, không dùng framework.
  Đã dựng sẵn, nằm trên mạng phân phối của Vercel. Không cần máy chủ hay database để hiển thị.
- **Máy chủ nhỏ `/api`** (Node.js, khoảng 470 dòng, `server/app.js`): nhận form tư vấn, đăng nhập và lưu Quản trị web.
- **Database Postgres** của Vercel (do Neon cung cấp): đăng ký tư vấn, tài khoản và nội dung Quản trị web. Chỉ dùng các bảng `web_*`.
- **GitHub Actions** (máy chạy tự động của GitHub): dựng và đăng bản mới, đồng bộ với app, xuất bản nội dung từ Quản trị web, sao lưu, kiểm tra sức khỏe.
- **Thư viện ngoài:** chỉ 4 thư viện. `pg` chạy trên máy chủ để nối database. `terser`, `clean-css`, `html-minifier-terser` chỉ dùng lúc dựng trang để nén file.
- **Phông chữ** Plus Jakarta Sans đã tự host trong `assets/fonts` (không gọi Google Fonts, kể cả lúc tạo ảnh chia sẻ).

## 2. Nếu không ai đụng tới, web còn phụ thuộc vào gì

Xếp theo mức quan trọng. Cột "Nếu mất" là điều xảy ra với web.

| Thứ | Cần gì để sống | Nếu mất | Việc định kỳ |
|---|---|---|---|
| **Tên miền thetutors.edu.vn** (PA Việt Nam) | Gia hạn mỗi năm | **Web biến mất** với mọi người | Gia hạn trước hạn ít nhất 1 tháng; nên bật tự gia hạn ở PA Việt Nam |
| **Tài khoản Vercel** | Tài khoản còn hoạt động, thẻ thanh toán còn hạn (nếu dùng gói trả phí) | **Web biến mất** | Xem mục 4. Lưu ý: gói miễn phí Hobby của Vercel chỉ cho dùng cá nhân, không thương mại; web bán khóa học nên cân nhắc gói Pro |
| **Database (Neon qua Vercel)** | Tài khoản còn, chưa vượt 0,5 GB của gói miễn phí | Trang vẫn chạy. Form tư vấn tự chuyển sang Zalo; Quản trị web không vào được | Báo cáo sức khỏe hằng ngày có đo dung lượng |
| **GitHub** (repo + Actions, khóa `GH_DISPATCH_TOKEN`) | Repo còn, Actions còn bật, khóa còn hạn (mục 9) | Web vẫn chạy **bản cuối cùng**. Sửa trong Quản trị web không lên web được nữa (khóa hết hạn thì chỉ chậm, vài giờ); không còn sao lưu, kiểm tra | Xem issue "Sức khỏe web (tự động)" mỗi tuần |
| **App học** (ô đang trỏ `mittomap.github.io/ITTs-Appweb`; app đã có bản `app.thetutors.edu.vn`, chưa mở cho khách) | App còn chạy ở địa chỉ trong ô **Địa chỉ app học** | Nút "Mở app" dẫn vào trang lỗi, Early bird chỉ theo bản đồng bộ hằng ngày | Đổi địa chỉ app: chỉ sửa ô Địa chỉ app học rồi Xuất bản (mục 7) |
| Zalo, hotline | Số còn dùng | Khách không liên hệ được | Đổi số trong Quản trị web › Cài đặt |
| Google Analytics, Pixel Facebook, TikTok | Không bắt buộc | Chỉ mất số liệu quảng cáo, web vẫn chạy | |
| Google Sheet (bản chép phụ của form) | Không bắt buộc | Đăng ký vẫn lưu trong database | |

**Phiên bản Node trên Vercel** là việc duy nhất *buộc* phải có người làm dev, khoảng 2 năm một lần (mục 5).
Kể cả khi quá hạn, web **đang chạy vẫn sống**: Vercel chỉ chặn *đăng bản mới*, không tắt bản đang chạy.

## 3. Những gì đã làm để web bền (17/12/2026)

- **Khóa cứng phiên bản:** thư viện ghi đúng số bản trong `package.json` (không có `^`), cài bằng `npm ci` theo `package-lock.json` ở mọi nơi (Vercel, Actions). Công cụ dùng trong máy chạy tự động cũng khóa bản: Playwright `1.66.0`, Vercel CLI `69.4.0`, Postgres `16` (kiểm thử), `18` (sao lưu; phải cùng hoặc mới hơn bản của Neon, hiện là 18).
- **Không bật cập nhật tự động** (Dependabot hay tương tự). Lý do: repo không có bước duyệt tự động trước khi vào `main`, tự cập nhật không chắc 100% không gây lỗi. Thay vào đó báo cáo sức khỏe hằng ngày **chỉ báo** khi thư viện máy chủ có lỗ hổng mức cao.
- **Không dựng và đăng lại khi không có gì đổi:** lượt đồng bộ mỗi sáng chỉ đăng web khi app có commit mới hoặc có nội dung vừa xuất bản. Ít lần đăng = ít dịp hỏng.
- **Workflow hỏng không làm hỏng web:** mọi bước đăng web đều nằm sau bước kiểm tra; kiểm tra lỗi thì dừng, web giữ bản cũ. Đồng bộ ảnh hay quay clip lỗi thì giữ ảnh, clip cũ.
- **Node 26** (bản hỗ trợ dài hạn từ 10/2026, tới 30/4/2029; cùng bản project Vercel đang đặt) cho Vercel và máy chạy tự động; các action GitHub đã lên bản chạy Node 24 trở lên (`checkout@v5`, `setup-node@v5`, `upload-artifact@v6`, `upload-pages-artifact@v5`, `deploy-pages@v5`).
- **Kiểm tra sức khỏe mỗi sáng** (mục 4).
- **Sao lưu giữ 90 ngày** (mức tối đa của repo công khai) và **mỗi lượt tự thử khôi phục** vào một database tạm.
- **Giữ lịch chạy:** GitHub tự tắt lịch chạy của repo công khai sau 60 ngày không có commit. Workflow sức khỏe tự ghi một dòng vào `docs/nhat-ky-suc-khoe.md` khi đã 40 ngày không ai sửa (commit có `[skip ci]`, không đăng lại web).

## 4. Lịch bảo trì

**Mỗi sáng, tự động (7:30 giờ Việt Nam):** workflow **Sức khỏe web** (`.github/workflows/suc-khoe-web.yml`) kiểm và ghi báo cáo vào issue **"Sức khỏe web (tự động)"** của repo (tab Issues). Mỗi lượt đều ghi, kể cả khi ổn. Có mục đỏ thì commit mang thêm dấu ✗ *Sức khỏe web*. Không gửi mail, nên phải tự mở xem.
Báo cáo gồm: tên miền trỏ đúng Vercel không (còn bản ghi sai 127.0.0.1 là đỏ), các trang mở được không, `www` chuyển hướng, máy chủ và database, đường nhận form (gửi thử một form thiếu tên, máy chủ phải từ chối, không tạo đăng ký giả), cổng đăng nhập Quản trị web, chứng chỉ HTTPS còn bao nhiêu ngày, dung lượng database và số đăng ký 7 ngày qua, phút GitHub Actions (mục 8), lượt Actions đỏ trong 24 giờ, sao lưu gần nhất, phiên bản Node trên Vercel và ngày hết hỗ trợ, lỗ hổng thư viện.

**Mỗi tuần (1 phút, ai cũng làm được):** mở issue "Sức khỏe web (tự động)". Đầu issue có 🟢 / 🟡 / 🔴. Xanh thì thôi. Vàng hay đỏ: xem mục 6.

**Mỗi năm:**
- Gia hạn tên miền `thetutors.edu.vn` ở PA Việt Nam (nên bật tự gia hạn).
- Kiểm tra thẻ thanh toán của Vercel, Neon (nếu dùng gói trả phí) còn hạn.
- Nếu `VERCEL_TOKEN` tạo có ngày hết hạn: tạo token mới trước hạn (vercel.com › Account Settings › Tokens), dán vào GitHub › repo › Settings › Secrets and variables › Actions › `VERCEL_TOKEN`.
- Tải một bản sao lưu về máy cất riêng (Actions › Sao lưu database web › lượt gần nhất › Artifacts). Bản trên GitHub chỉ giữ 90 ngày. Cần mật khẩu `BACKUP_PASSPHRASE` để mở, cất cùng chỗ.

**Mốc cố định, cần dev:**
- **Trước 1/2029: nâng Node 26 lên Node 28** (Node 26 hết hỗ trợ 30/4/2029). Tiền lệ: Node 20 hết hỗ trợ 30/4/2026, Vercel chặn đăng bản mới từ 1/10/2026. Báo cáo sức khỏe tự báo vàng khi còn dưới 180 ngày.

## 5. Nguyên tắc nâng cấp (cho người làm dev)

**Chỉ nâng khi buộc phải:** Vercel hay GitHub sắp chặn (Node, action), hoặc lỗ hổng bảo mật mức cao trong thư viện **chạy trên máy chủ** (`pg`). Không nâng vì có bản mới.
Thư viện chỉ dùng lúc dựng trang (`terser`, `clean-css`, `html-minifier-terser`) không chạy trên web thật, lỗ hổng của chúng gần như không ảnh hưởng: để nguyên.

**Nâng Node** (ví dụ 26 → 28): sửa `"engines": {"node": "28.x"}` trong `package.json` và mọi `node-version: 26` trong `.github/workflows/`; thêm hạn mới vào bảng `NODE_EOL` trong `scripts/suc-khoe.js`; xem action nào trong workflow còn chạy Node cũ (đọc `action.yml` của bản đó, dòng `using:`) thì lên bản mới nhất.

**Cập nhật một thư viện:** `npm install <tên>@<bản chính xác> --save-exact`, rồi chạy đủ bộ kiểm tra như mọi lần đẩy:
`npm run build`, `node scripts/kiem-tra.js`, `TEST_DATABASE_URL=postgres://.../db_tam node scripts/api-test.js`. Đạt hết mới đẩy `main`; sau khi đăng, workflow tự mở thử web thật.
Ghi lại bảng phiên bản ở mục 3.

## 6. Khi có lỗi

Web đang chạy luôn được giữ nguyên khi máy chạy tự động lỗi. Nên **mục vàng không gấp**, mục đỏ thì xem ngay.

| Báo cáo ghi | Nghĩa là | Làm gì |
|---|---|---|
| 🔴 Trang … không mở được | Web hỏng hoặc tên miền có vấn đề | 1) Kiểm tên miền còn hạn ở PA Việt Nam. 2) Vercel › Project › Deployments › chọn bản cũ đang tốt › **Promote to Production** (tức thì, không cần code). 3) Gọi dev |
| 🔴 Tên miền còn bản ghi sai 127.0.0.1 | Một phần khách gõ địa chỉ web sẽ không vào được | Đăng nhập PA Việt Nam › quản lý DNS thetutors.edu.vn › xóa bản ghi A `127.0.0.1` của `@`; `www` đổi thành CNAME `cname.vercel-dns.com` (README mục Tên miền riêng) |
| 🟡 Sao lưu: chưa có bản sao lưu | Thiếu secret `BACKUP_PASSPHRASE` | GitHub › repo › Settings › Secrets and variables › Actions › New secret `BACKUP_PASSPHRASE`, mật khẩu ≥ 20 ký tự, cất ở nơi an toàn (mất là không mở được bản sao lưu) |
| 🔴 Máy chủ chạy nhưng không nối được database | Database Neon tạm nghỉ, hết hạn mức hoặc đổi mật khẩu | Vercel › Storage › xem database còn không, có báo vượt hạn mức không. Form vẫn chuyển sang Zalo trong lúc chờ |
| 🔴 Form đăng ký tư vấn trả lời lạ | Đường nhận form hỏng | Như dòng trên; khách vẫn liên hệ được qua Zalo |
| 🔴 / 🟡 Chứng chỉ HTTPS còn ít ngày | Vercel không tự gia hạn được (thường do DNS trỏ sai) | Vercel › Project › Settings › Domains xem có cảnh báo; DNS ở PA Việt Nam phải trỏ đúng Vercel (README mục Tên miền riêng) |
| 🔴 / 🟡 Dung lượng database | Gần hết 0,5 GB gói miễn phí | Nâng gói Neon, hoặc nhờ dev dọn bảng cũ |
| 🔴 Sao lưu lỗi | Không sao lưu hoặc không khôi phục thử được | Actions › Sao lưu database web › mở lượt gần nhất xem dòng báo; thường do đổi secret `URL_DATABASE` hay `BACKUP_PASSPHRASE` |
| 🔴 Phiên bản Node đã hết hỗ trợ | Vercel sẽ chặn đăng bản mới (web đang chạy vẫn sống) | Cần dev, mục 5 "Nâng Node" |
| 🟡 Máy chạy tự động: hỏng trong 24 giờ qua | Một lượt tự động lỗi, web giữ bản cũ | Mở commit có dấu ✗, bấm Details. Thường tự hết ở lượt sau; lặp lại nhiều ngày thì gọi dev |
| 🟡 Vercel: token không mở được project | `VERCEL_TOKEN` hết hạn hoặc bị thu hồi. Lượt đăng đã tự hỏi lại 5 lần; nhật ký ghi mã lỗi và `tokenHong` (true = token hỏng thật) | Tạo token mới (mục 4, Mỗi năm). Chưa làm thì web vẫn chạy nhưng không đăng bản mới |
| 🟡 Lỗ hổng mức cao trong thư viện | Có lỗi bảo mật đã biết trong `pg` | Báo dev, mục 5. Không tự cập nhật |

**Không gửi mail nào (anh dặn 23/12/2026):** GitHub gửi mail cho mỗi lượt đỏ, mỗi lượt bị hủy, mỗi issue và bình luận mới, nên mọi workflow nay đều xong xanh và ghi kết quả thật vào commit (✓ / ✗). Đọc lỗi của hai repo: `node scripts/bao-loi.js xem`. Bản hỏng vẫn không được đăng. Bấm Xuất bản mà hỏng thì Quản trị web vẫn báo "chưa lên web" kèm nút Thử lại. Báo cáo sức khỏe mỗi sáng gom cả lỗi trong 24 giờ qua. Code và mẫu cho workflow mới: đầu file `scripts/bao-loi.js`, giống hệt file cùng tên ở repo app.

**Khôi phục database từ bản sao lưu:** xem `docs/bao-mat.md`, mục Vận hành.
**Quay về bản web trước:** Vercel › Deployments › Promote to Production (không cần code).

## 7. Việc tồn: chuyển app sang app.thetutors.edu.vn

Từ 17/12/2026 web chỉ còn **một chỗ** giữ địa chỉ app: **Quản trị web › Cài đặt › Liên kết và form › Địa chỉ app học** (`settings.appUrl`). Mọi thứ khác tự theo ô này:

| Chỗ dùng địa chỉ app | Tự theo thế nào |
|---|---|
| Nút, link "Mở app", "Vào app học tiếp" (menu điện thoại, chân trang, làm xong câu thử) | `render.js`: `appLink()` = `APP` + đường dẫn không dấu # (`hoc-thu/`) |
| Early bird đọc `content-data.js` đang chạy của app (chỉ khi admin app chưa xuất bản lần nào) | `site.js` lấy từ dữ liệu trong trang (`eb-data`), cũng là `APP` |
| Tư vấn lộ trình (nút mở app, bài kiểm tra đầu vào) | `planData().app` = `APP` |
| Sự kiện đo lường bấm mở app (GA4 `select_content`, Pixel `ViewContent`, TikTok) | gắn theo `data-track="app"` trên nút, không theo địa chỉ, nên không phải sửa |
| CSP trang công khai (`script-src` trong `vercel.json`) | `build.js` ghi gốc của ô vào `vercel.json` mỗi lần dựng (gốc cũ dạng `*.github.io` hoặc `app.*` tự bỏ); `kiem-tra.js` báo lỗi nếu lệch |
| CSP trang quản trị (khung xem trước) | `server/app.js` `appOrigins()` đọc ô ở bản đã xuất bản và file đi kèm (mỗi phút; không đọc bản nháp để tài khoản Soạn nội dung không tự mở quyền chạy mã lạ) |
| Link "Sửa trong admin app", "Mở admin app" trong Quản trị web | `APP_ADMIN()` trong `admin.js` = ô + `admin/<mục>/` |
| Đồng bộ dữ liệu, ảnh, clip từ app (`sync-from-app.js`, `og-image.js`, `record-clips.js`) | mở bản build của **repo app** ngay trong workflow, không qua địa chỉ web nên không bị ảnh hưởng |

**Các bước khi chuyển** (bước 1 xong 28/12/2026: `app.thetutors.edu.vn` đã chạy bản Next.js, HTTPS; các bước còn lại chờ anh chốt ngày mở, web vẫn trỏ GitHub Pages):

0. [app] Sửa `goc` trong `src/dia-chi.json` của repo app rồi `scripts/build.sh` (thẻ chia sẻ, canonical, 404.html theo đó).
1. [app] Đưa app lên `app.thetutors.edu.vn` (thêm bản ghi CNAME `app` ở PA Việt Nam trỏ về nơi chạy app; chờ có HTTPS). Kiểm: `curl -I https://app.thetutors.edu.vn/` và `https://app.thetutors.edu.vn/content-data.js` đều 200.
2. [app] Giữ địa chỉ cũ `mittomap.github.io/ITTs-Appweb/` chuyển tiếp sang địa chỉ mới (link cũ trong bài fanpage, quảng cáo, tin nhắn vẫn mở được). Học viên đang đăng nhập ở địa chỉ cũ sẽ phải đăng nhập lại ở địa chỉ mới (trình duyệt tách dữ liệu theo tên miền): báo trước cho học viên.
3. [web] Quản trị web › Cài đặt › Liên kết và form › **Địa chỉ app học**: đổi thành `https://app.thetutors.edu.vn/` → Lưu thay đổi → Xuất bản. Khoảng 10 đến 15 phút sau web đổi theo (workflow dựng lại, `vercel.json` tự đổi CSP, commit vào main).
4. [web] Kiểm sau khi lên: `curl -sI https://thetutors.edu.vn/ | grep -i content-security` có `https://app.thetutors.edu.vn`; bấm Mở app ở trang chủ, VSTEP, APTIS, một landing; Early bird bật thử ở admin app thì web hiện ngay (không có lỗi CSP trong Console); link "Sửa trong admin app" mở đúng.
5. [web] Rà link cũ ngoài web: link trong bài fanpage đã hẹn, mẫu tin nhắn Zalo, quảng cáo đang chạy, Google Business; sửa sang địa chỉ mới (không gấp nếu bước 2 đã chuyển tiếp).
6. [web] Sửa tài liệu: bảng mục 2 ở file này, `docs/luong/dong-bo-app.md` (dòng "hiện `https://mittomap.github.io/ITTs-Appweb/`"), README mục "Web luôn đi theo app".

Nếu tên miền mới không có dạng `app.<tên miền>`, `build.js` vẫn thêm gốc mới vào CSP nhưng không tự bỏ gốc cũ: xóa tay gốc cũ trong `vercel.json` (để lại cũng không hại gì).

## 8. Giữ GitHub miễn phí (đo 17/12/2026)

**Cả 2 repo (`itts-app-web-info` và `ITTs-Appweb`) đang CÔNG KHAI**, nên máy chạy tự động (GitHub Actions, máy chuẩn) **miễn phí, không giới hạn phút**. Đây là lý do chính GitHub đang tốn 0đ. **Đừng chuyển repo sang riêng tư** nếu không có kế hoạch giảm lịch chạy: gói Free của repo riêng tư chỉ có 2.000 phút/tháng cho cả tài khoản, mỗi việc làm tròn lên 1 phút.

Đo thực tế 2 ngày 15–17/12/2026 (lúc đang sửa web và app liên tục), quy ra một tháng:

| Repo | Việc chạy nhiều nhất | Phút/tháng (ước) |
|---|---|---|
| Web | Đồng bộ với app (chạy mỗi lần đẩy code, khoảng 60 lượt/ngày khi đang sửa nhiều) | ~4.400 |
| Web | Các việc còn lại (tên miền, Google, sao lưu, sức khỏe, tường lửa, xuất bản, canh tấn công) | ~400 |
| App | Dựng GitHub Pages + Kiểm tra và đưa lên (mỗi lần đẩy code) | ~6.100 |
| App | Cập nhật mã Apps Script | ~400 |
| **Cộng** | | **~11.300** (gấp hơn 5 lần 2.000 phút của repo riêng tư) |

Khi **không ai sửa code** (đúng mục tiêu của tài liệu này), chỉ còn các lịch chạy: đồng bộ mỗi sáng (không đổi gì thì bỏ qua, khoảng 1–2 phút), sao lưu, sức khỏe, Apps Script mỗi ngày; kiểm tên miền mỗi 3 giờ; xuất bản và canh tấn công mỗi 10 phút. Nếu GitHub chạy đủ mọi lượt thì khoảng **9.000 phút/tháng**, chủ yếu do 2 việc mỗi 10 phút (mỗi lượt dù chỉ vài giây vẫn tính 1 phút). Với repo công khai con số này không tốn tiền.

**Báo cáo sức khỏe mỗi sáng có mục "Phút GitHub Actions":** báo xanh khi cả 2 repo công khai. Nếu repo nào bị chuyển sang riêng tư, nó đếm phút 30 ngày qua: vàng khi quá 60% (1.200 phút), đỏ khi quá 1.800.

**Nếu buộc phải chuyển sang riêng tư**, giảm theo thứ tự (dev làm): 1) "Xuất bản từ Quản trị web" và "Canh tấn công web" từ mỗi 10 phút xuống mỗi giờ (`cron` trong `.github/workflows/xuat-ban.yml`, `giam-sat-tan-cong.yml`); 2) "Kiểm tra tên miền" từ 3 giờ xuống 1 lần/ngày (báo cáo sức khỏe đã kiểm tên miền mỗi sáng); 3) app: tắt "pages-build-deployment" nếu GitHub Pages của app không còn dùng.

**Lưu ý về lịch chạy của GitHub:** lịch dày (mỗi 10 phút, mỗi 3 giờ) là "cố gắng", GitHub hay trễ hoặc bỏ lượt khi quá tải. Đo 16–17/12/2026: "Xuất bản từ Quản trị web" chỉ tự chạy khoảng 2 lượt trong 14 giờ. Vì vậy từ 17/12/2026 bấm Xuất bản gọi GitHub chạy ngay (mục 9), lịch 10 phút chỉ còn là dự phòng.

## 9. Bấm Xuất bản là lên web ngay (17/12/2026)

Bấm **Xuất bản** trong Quản trị web: máy chủ của web gọi GitHub chạy ngay việc dựng + kiểm tra + đăng web. Khoảng **4 đến 6 phút** sau web đổi theo. Trang Xuất bản hiện thẻ trạng thái (đang đưa lên, đã X phút / bị lỗi, nút Thử lại / đã lên web lúc …), tự cập nhật mỗi 20 giây. Không tốn thêm tiền.

**Cần một "khóa" GitHub** (làm một lần, người có tài khoản GitHub chủ repo):
1. github.com › ảnh đại diện › Settings › Developer settings › Personal access tokens › **Fine-grained tokens** › Generate new token.
2. Tên: `itts-web-xuat-ban`. Expiration: chọn dài nhất có thể (hoặc No expiration nếu GitHub cho). Repository access: **Only select repositories** › `itts-app-web-info`. Permissions › Repository permissions › **Actions: Read and write** (chỉ quyền này). Generate, chép khóa.
3. Repo `itts-app-web-info` › Settings › Secrets and variables › Actions › New repository secret: tên `GH_DISPATCH_TOKEN`, dán khóa.
4. Lần đăng web kế tiếp (hoặc Actions › Đồng bộ với app › Run workflow) tự chép khóa sang Vercel (biến cùng tên). Từ đó Xuất bản là lên ngay.

Khóa chỉ cho phép bấm chạy việc tự động của đúng repo web; lộ ra thì người khác cũng chỉ bấm dựng lại web được. **Báo cáo sức khỏe mỗi sáng** có mục "Xuất bản lên web ngay": báo vàng khi khóa còn dưới 45 ngày, đỏ khi dưới 14 ngày hoặc đã hết hạn. Hết hạn thì làm lại bước 1–4; trong lúc đó Xuất bản vẫn chạy, chỉ chậm (lịch dự phòng, có khi vài giờ).

**Kỹ thuật:** `server/app.js` (`triggerBuild` gọi `POST /repos/.../actions/workflows/dong-bo-app.yml/dispatches` với ô `chi_dung` = không chụp lại ảnh app; `buildState` hỏi GitHub trạng thái lượt chạy, nhớ 15 giây; `POST /api/content/build` cho nút Thử lại). Cột `build_at`, `build_err` của `web_content_versions` (migration `005_xuat-ban-ngay.sql`). Chỉ bản Vercel production mới gọi GitHub (máy dev, kiểm thử, preview không đăng web thật). Nhiều lần bấm liền nhau: GitHub chỉ giữ một lượt chờ (`concurrency: dong-bo`), lượt sau lấy bản mới nhất.

Từ 31/12/2026 nút Xuất bản của **admin app** cũng vậy: giá, thời hạn, giờ trực mới tự sang web (docs/luong/dong-bo-app.md, mục đầu).

## 10. Web theo app sau khi app "coi như đã ra mắt" (18/12/2026)

Anh bỏ lệnh chờ (18/12/2026): web đồng bộ theo app hiện tại, app đổi thì cập nhật tiếp. Còn để ý:

- **Trang Khóa học của app** (kiểu A/D/E, mặc định D) và **màn khách** (thread [app] khách/đăng nhập đang làm: khách chỉ thấy Trang chủ, Luyện tập, Thi thử; tab Khóa học thành "Khóa của tôi") chưa chốt: web chưa có ảnh trang Khóa học. Khi chốt, thêm ảnh vào `SHOTS` (`sync-from-app.js`), `IMGS`/`IMG_NAME` (`assets/admin/admin.js`) và một thẻ `feats` nếu cần.
- **Luồng mua trên web vẫn là form tư vấn** (tư vấn viên nhắn Zalo hướng dẫn thanh toán): app đã có chuyển khoản QR thật, đơn vào admin, nhưng chưa mở bán. Khi mở bán, đổi nút Chọn gói trên web sang trang thanh toán của app, sửa `sections.hoc-phi.trust`, `leadPop.title`, `seoDesc` trang Học phí, hỏi đáp "đăng ký thế nào".
- **Chính sách bảo mật mục 3** nói tài khoản app lưu trên trình duyệt: khi app lưu tài khoản lên máy chủ hoặc có nút xóa tài khoản, sửa lại mục này.
- Mục "Ra mắt app" (`launch.*`) giữ TẮT: chữ trong đó (1/2027, kích hoạt, giữ chỗ) đã cũ.

## Nhật ký

- 18/12/2026: đồng bộ web theo app mới (anh bỏ lệnh chờ): lấy lại dữ liệu + chụp lại 24 ảnh app; bỏ "từ tháng 1/2027" ở khối Mentor; hỏi đáp học thử theo chế độ khách (`{luyenThu}`, `{thiThuThu}`); popup đăng ký bỏ chữ "kích hoạt"; chính sách bảo mật mục 3 có tài khoản app; nút mở app thêm `?ky=`.
- 17/12/2026: nâng Node 20 → 26 (khớp cài đặt project Vercel) và các action GitHub (Node 20 hết hỗ trợ 30/4/2026; Vercel chặn đăng bản Node 20 từ 1/10/2026). Khóa cứng phiên bản thư viện, công cụ; không bật tự cập nhật. Lượt đồng bộ hằng ngày không đổi gì thì không đăng lại. Thêm kiểm tra sức khỏe mỗi sáng có báo cáo, sao lưu giữ 90 ngày kèm thử khôi phục, giữ lịch chạy khi lâu không ai sửa. Ảnh chia sẻ dùng phông tự host.
- 17/12/2026: Thư viện ảnh (tải ảnh lên Quản trị web, bảng `web_images`, `docs/anh-tai-len.md`); địa chỉ app gom về một ô Địa chỉ app học, CSP tự theo (mục 7).
- 17/12/2026: đo phút GitHub Actions của 2 repo (mục 8). Cả 2 công khai nên miễn phí; báo cáo sức khỏe thêm mục cảnh báo nếu repo bị chuyển riêng tư.
- 17/12/2026: bấm Xuất bản là gọi GitHub dựng web ngay (mục 9), thẻ trạng thái trong trang Xuất bản, báo cáo sức khỏe canh hạn khóa `GH_DISPATCH_TOKEN`.
