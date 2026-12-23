# Bảo mật website giới thiệu (thetutors.edu.vn)

Cập nhật 16/12/2026. Repo này **công khai** trên GitHub: mọi thứ trong repo (mã, nội dung, nhật ký Actions) ai cũng đọc được. Vì vậy không có bí mật nào nằm trong repo; bí mật nằm ở GitHub Secrets, biến môi trường Vercel và database.

## Đã có

| Lớp | Cách làm | Ở đâu |
|---|---|---|
| Trang quản trị ẩn | Không có thư mục công khai. Máy chủ trả trang quản trị chỉ khi đúng **đường dẫn bí mật** (bảng `web_settings`, khóa `admin_path`), sai thì trả đúng trang 404 như mọi trang không có. Không nằm trong robots.txt, sitemap, mã trang công khai. Header `X-Robots-Tag: noindex`, `Referrer-Policy: no-referrer`. Đổi ở **Quản trị web › Tài khoản › Địa chỉ trang quản trị** (chỉ vai trò Quản trị). Chưa đặt thì tạm ở `/quan-tri/` và trang quản trị nhắc đổi. | `server/app.js` (`adminPage`), `vercel.json` (rewrites), `scripts/dong-goi.js` |
| Bánh răng trên web | Trang công khai không chứa đường dẫn quản trị. Máy đã vào Quản trị web tự nhớ đường dẫn (`localStorage itts-web-admin`); bánh răng chỉ hiện khi `/api/me` xác nhận còn đăng nhập, và lấy đường dẫn hiện tại từ `/api/me`. | `assets/js/site.js` |
| Phiên đăng nhập | Cookie `__Host-itts_ss`: HttpOnly (JavaScript không đọc được, lỗi XSS cũng không lấy cắp được phiên), Secure, SameSite=Strict, Path=/. Database chỉ giữ mã băm. Tự gia hạn 7 ngày khi còn dùng, tối đa 30 ngày từ lúc đăng nhập. Không còn mã phiên trong localStorage. | `server/app.js` |
| Chống CSRF | SameSite=Strict + mọi yêu cầu thay đổi dữ liệu (kể cả đăng nhập) phải có tiêu đề `X-ITTs: 1` và `Origin` đúng tên miền. CORS chỉ mở cho đường dẫn công khai (`GET /api/health`, `POST /api/leads`, `GET /api/leads/notify`). | `server/app.js` (`sameOrigin`, `PUBLIC`) |
| Mã tài trợ, mã trưởng nhóm | Mã trưởng nhóm chỉ lưu bản băm; số điện thoại trả ra trang chỉ 3 số cuối, mã người khác cấp chỉ 4 ký tự cuối. Dò mã bị dừng (theo mạng và theo từng mã). Mọi trần kiểm trong một khóa ở database. Hai trường demo in mã trưởng nhóm công khai để thử: **xóa trước khi bán thật** (`docs/luong/tai-tro.md`) |
| Chống dò mật khẩu | Trong 15 phút: một máy sai 8 lần với một tài khoản, hoặc 30 lần với mọi tên, thì máy đó phải đợi (nhật ký `login.locked`). Một tài khoản bị sai từ 50 lần thì chỉ mạng đã từng đăng nhập đúng tài khoản đó trong 30 ngày được thử tiếp, nên người ngoài không dò tiếp được và cũng không khóa được nhân sự ở chỗ làm quen. Tên không tồn tại vẫn băm giả để không dò được tên qua thời gian trả lời. IP lấy từ `x-vercel-forwarded-for` (không giả được). | `server/app.js` (`login`) |
| Mật khẩu | Băm scrypt. Mật khẩu tạm bắt đổi lần đầu và **hết hạn sau 3 ngày** (cả phiên đã mở bằng mật khẩu tạm). Mật khẩu mới ≥ 8 ký tự, không trùng tên/email, không kiểu `admin…`, `123…`. | `server/app.js`, migration `003_bao-mat.sql` |
| Phân quyền | Kiểm ở máy chủ cho từng đường dẫn: Quản trị (mọi việc, tài khoản, địa chỉ trang quản trị), Soạn nội dung (nội dung, trừ Mã đo lường và Địa chỉ app học: máy chủ giữ nguyên như cũ, `giuMa`), Tư vấn (đăng ký tư vấn). Giao diện ẩn mục không có quyền chỉ là phụ. | `server/app.js` (`CAN`, `need`) |
| SQL injection | Mọi câu SQL dùng tham số `$1, $2…`; tên cột chỉ lấy từ danh sách cố định. | `server/app.js` |
| XSS | Trang quản trị và web thoát ký tự (`esc`) mọi dữ liệu người dùng gửi lên (đăng ký tư vấn). Link trong nội dung chỉ nhận `http(s)`, `mailto`, `tel`, `#`, đường dẫn trong web (chặn `javascript:`). CSP chặn nạp mã từ nơi lạ. | `assets/admin/admin.js`, `scripts/render.js`, `vercel.json` |
| Chống spam form | Ô bẫy `website`; gửi chưa tới 1,5 giây sau khi mở trang thì bỏ qua lặng lẽ (trên trang, ô bẫy bị trình duyệt tự điền mà gửi sau 4 giây thì vẫn nhận); 15 lượt/giờ mỗi máy; 5 lượt/ngày mỗi số điện thoại; 300 lượt/giờ cả web (quá thì form chuyển sang Zalo). | `server/app.js` (`addLead`), `assets/js/site.js` |
| Google Sheet | Đường dẫn Apps Script **không còn đưa ra trang công khai**; chỉ máy chủ chép sang Sheet. Apps Script bản mới chỉ ghi lượt do máy chủ chép (máy chủ xác nhận `_lead` + `_k` một lần qua `/api/leads/notify`, trả `valid`). | `scripts/google-apps-script.gs` (`ONLY_FROM_SERVER`) |
| Header bảo mật | Mọi trang: HSTS 2 năm, CSP, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`. Trang quản trị có CSP riêng chặt hơn (`frame-ancestors 'none'`, chỉ gọi `/api` cùng tên miền). | `vercel.json`, `server/app.js` (`ADMIN_CSP`) |
| Bản build không lộ ghi chú | `scripts/dong-goi.js` thu gọn HTML/CSS/JS, bỏ chú thích cho bản đăng (Vercel và GitHub Pages); soát lại không còn chú thích, `/quan-tri/`, tên bảng `web_*`, tên secret. Mã nguồn trong repo giữ nguyên chú thích cho dev. | `scripts/dong-goi.js` |
| Secret | Không có secret trong repo (đã rà cả lịch sử git 16/12/2026: chỉ có URL Postgres thử trên localhost). Nhật ký máy chủ chỉ ghi lời báo lỗi, không in yêu cầu. Nhật ký quản trị không ghi đường dẫn bí mật. CI không in đường dẫn trang quản trị. | |
| Sao lưu | Workflow `sao-luu-db.yml` mỗi ngày 2 giờ sáng: xuất các bảng `web_*`, nén, **mã hóa AES-256** bằng `BACKUP_PASSPHRASE`, giữ 90 ngày ở mục Artifacts, mỗi lượt **tự thử khôi phục** vào một Postgres tạm (phải ra đủ bảng `web_*` và có tài khoản quản trị, không thì commit mang dấu ✗ *Sao lưu database*). Chưa có secret thì không lưu gì (repo công khai, không bao giờ lưu bản không mã hóa). | `.github/workflows/sao-luu-db.yml` |
| Kiểm tra tự động | `scripts/api-test.js` (58 kiểm tra, trong đó cookie, CSRF, CORS, khóa dò, mật khẩu tạm quá hạn, phiên 30 ngày, đường dẫn bí mật, spam). Sau mỗi lần đăng, `scripts/kiem-tra-web-that.js` kiểm trên web thật (chỉ đọc, không gửi form): header, robots, `/quan-tri/` 404 khi đã đổi, API 401/403, CORS, màn đăng nhập. | |

## Vận hành

**Đổi địa chỉ trang quản trị:** Quản trị web › Tài khoản › Địa chỉ trang quản trị › Tạo ngẫu nhiên › chép cất kỹ › Đổi địa chỉ. Địa chỉ cũ ngừng mở được sau khoảng 1 phút. Gửi riêng địa chỉ mới cho nhân sự.

**Quên địa chỉ trang quản trị** (một trong hai cách):
1. Vercel › project › Settings › Environment Variables: thêm `ADMIN_PATH_FORCE` = địa chỉ tạm (chữ thường, số, gạch), Redeploy. Địa chỉ này thắng database. Vào trang quản trị, rồi **xóa biến** và Redeploy (còn biến thì không đổi được địa chỉ trong admin).
2. Đọc trong database: `select value from web_settings where key = 'admin_path';`

**Quên mật khẩu, không còn tài khoản Quản trị nào vào được:** dev chạy trên máy (cần `URL_DATABASE`):
```
node -e "const db=require('./server/db');const {hashPw}=require('./server/app');db.q(\"update web_users set password_hash=\$1, must_change=true, temp_until=now()+interval '1 day', disabled=false where username='admin'\",[hashPw(process.argv[1])]).then(()=>db.close())" 'mat-khau-tam-moi'
```
rồi đăng nhập bằng mật khẩu tạm đó và đặt mật khẩu mới.

**Khôi phục từ bản sao lưu:** Actions › Sao lưu database web › lượt chạy › Artifacts › tải file `.sql.gz.gpg`, rồi:
```
gpg --decrypt web-db-....sql.gz.gpg | gunzip > web-db.sql
psql "$URL_DATABASE" -f web-db.sql   # chỉ khôi phục vào database trống hoặc sau khi đã xóa các bảng web_* hỏng
```
Bản trên GitHub chỉ giữ 90 ngày: mỗi năm tải một bản về cất riêng cùng mật khẩu `BACKUP_PASSPHRASE` (`docs/bao-tri.md`, Lịch bảo trì). Postgres của Vercel (Neon) còn có khôi phục theo thời điểm trong bảng điều khiển của Vercel (tùy gói).

### Tường lửa Vercel (màn "Vercel Security Checkpoint / verifying your browser")

Màn đen "verifying your browser" là **Vercel Firewall** (Attack Challenge Mode hoặc Bot Protection), bật trong bảng điều khiển Vercel, không do code. Ngày 17/12/2026 nó chặn mọi lượt mở trang chủ (kể cả máy đọc link Facebook, Zalo): khách từ quảng cáo phải chờ, link chia sẻ không có ảnh, Google chậm lập chỉ mục.
- Xem / tắt: Actions › **Tường lửa Vercel** › Run workflow › `xem` hoặc `tat-thu-thach` (tắt Attack Challenge Mode, Bot Protection và AI bots chỉ ghi nhật ký, tắt luật tự đặt có hành động challenge; xong mở thử như trình duyệt, Facebook, Zalo).
- Làm tay: vercel.com › project › **Firewall** › tắt **Attack Challenge Mode**; mục **Bot Management**: Bot Protection để **Log** (hoặc Off); xem tab **Rules** không có luật Challenge áp cho mọi đường dẫn.
- Chỉ bật Attack Challenge Mode khi đang bị tấn công thật, và tắt ngay khi hết. Chống spam form và dò mật khẩu đã có ở máy chủ (bảng trên), không cần màn thử thách.

### Tự canh tấn công (workflow `giam-sat-tan-cong.yml`, 10 phút/lần)

- **Vercel tự chống DDoS sẵn** (mọi gói, không cần bật): lọc tấn công tầng mạng và lượng truy cập dồn dập ở tầng web trước khi tới trang. Trang công khai là file tĩnh trên CDN của Vercel nên rất khó làm sập.
- **Lớp của mình:** mỗi 10 phút mở trang chủ và `/api/health` (trục trặc = lỗi 5xx, không mở được, hoặc chậm quá 8 giây), đọc database 15 phút gần nhất: lượt đăng nhập sai (ngưỡng 150), số máy đăng nhập sai (30), lượt gửi form (80). Ngưỡng đặt cao để ngày chạy quảng cáo đông khách không bật nhầm; đổi bằng biến `NG_DANG_NHAP_SAI`, `NG_MAY_DANG_NHAP_SAI`, `NG_DANG_KY` trong workflow.
- Có dấu hiệu dồn dập: commit mang dấu ✗ **Canh tấn công web**, chi tiết ở tóm tắt lượt chạy (không gửi mail, 23/12/2026; đọc: `node scripts/bao-loi.js xem`; lượt sau yên thì thành ✓, báo cáo sức khỏe mỗi sáng vẫn nhắc lại). Máy chủ vốn đã tự chặn (khóa dò mật khẩu, giới hạn form) nên chỉ báo.
- Web trục trặc 2 lượt liền **và** có dấu hiệu dồn dập: tự bật Attack Challenge Mode 60 phút, Vercel tự tắt khi hết hạn; còn bị thì lượt sau bật tiếp. Web trục trặc mà không có dấu hiệu tấn công (lỗi code, database, Vercel) thì không bật màn chặn, chỉ ghi dấu ✗ như trên.
- Không đọc được lượng truy cập trang tĩnh của Vercel qua API ở gói hiện tại, nên tín hiệu lấy từ máy chủ của mình. Nhật ký công khai không in IP, số điện thoại.
- Giới hạn: repo công khai nên phút GitHub Actions miễn phí, không hết; lịch chạy của GitHub có thể trễ vài phút lúc đông. Attack Challenge Mode, Bot Protection có ở mọi gói Vercel; luật tường lửa tự đặt (vd. giới hạn tần suất riêng cho `/api`) gói Hobby có ít luật hơn Pro, hiện chưa cần vì máy chủ đã tự giới hạn.

## Việc còn cần người làm

- Đã xong 17/12/2026: anh đã đổi mật khẩu tài khoản `admin` (mật khẩu tạm ban đầu từng nằm trong repo công khai) và chuyển Google Sheet nhận đăng ký sang "Bị hạn chế" (link Sheet còn trong lịch sử commit cũ). Tạo tài khoản mới thì không ghi mật khẩu tạm vào repo, chỉ báo riêng.
- **Anh:** đổi địa chỉ trang quản trị (Tài khoản › Địa chỉ trang quản trị).
- **Anh / dev:** thêm secret `BACKUP_PASSPHRASE` (≥ 20 ký tự, cất ở nơi an toàn) ở GitHub › Settings › Secrets and variables › Actions để bật sao lưu.
- **Anh / dev:** dán lại `scripts/google-apps-script.gs` vào Apps Script của Sheet và triển khai phiên bản mới (giữ đường dẫn), để Sheet chỉ nhận lượt do máy chủ chép. Chưa làm thì ai biết đường dẫn `/exec` cũ vẫn gửi thẳng vào Sheet được.
- **Tùy chọn:** captcha nhẹ (Cloudflare Turnstile, miễn phí) nếu sau này vẫn bị spam; xác thực 2 bước cho tài khoản Quản trị; email báo đăng nhập lạ.
- 17/12/2026: JSON-LD trong <head> đổi `<` thành `\u003c` (trước có thể chèn </script> qua câu Hỏi đáp: XSS trên trang công khai và khung xem trước Quản trị web). Mọi JSON chèn vào <script> phải làm vậy.
