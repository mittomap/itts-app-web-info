# Website giới thiệu app ITTs

> **Bắt đầu ở đây:** [CLAUDE.md](CLAUDE.md) (lệnh, quy trình đẩy) và [docs/00-so-do-tri-thuc.md](docs/00-so-do-tri-thuc.md) (bản đồ file, việc gì sửa ở đâu). App học, admin app, Cổng Mentor là repo khác: `mittomap/itts-appweb`.

Trang tĩnh giới thiệu **app tự học tiếng Anh ITTs của The Tutors** (khóa VSTEP và APTIS), dùng để chạy quảng cáo và lên Google. Mọi trang là HTML dựng sẵn, đăng lên **thetutors.edu.vn** (Vercel) và GitHub Pages (bản dự phòng). Từ 16/12/2026 có thêm **máy chủ API nhỏ** trên chính Vercel (`/api`, database Postgres của Vercel) cho 3 việc: đăng nhập Quản trị web, lưu form Đăng ký tư vấn, lưu nháp và xuất bản nội dung. Xem mục "Máy chủ API".

- Trang chủ chung: `/`
- Trang đích VSTEP: `/vstep/`
- Trang đích APTIS: `/aptis/`
- Chính sách bảo mật: `/chinh-sach-bao-mat/`
- Landing chạy quảng cáo: `/landing/<đường dẫn>/` (đang có v1 … v5; noindex; thêm, sửa, ẩn ở Quản trị web › Landing quảng cáo; xem `docs/landing-quang-cao.md`)

Địa chỉ chính: https://thetutors.edu.vn/ (bản dự phòng: https://mittomap.github.io/itts-app-web-info/)

## Web luôn đi theo app

Website lấy dữ liệu và ảnh từ **nhánh `main` của repo [ITTs-Appweb](https://github.com/mittomap/ITTs-Appweb)** (bản app đã chốt), không lấy từ nhánh đang làm dở.

| Thứ trên web | Lấy từ đâu trong app |
|---|---|
| Tên khóa, số buổi, số phút mỗi buổi | `A.COURSES`, lộ trình buổi `A.SYLLABUS`, `A.lessonMins` |
| Số đề luyện tập, đề thi thử theo kỳ thi | `A.PRACTICE`, `A.MOCKS` |
| Bảng cấu trúc đề VSTEP, APTIS | admin app › Kỳ thi › Thông tin kỳ thi (`VSTEP_FORMAT`, `APTIS_FORMAT`) |
| Giá Khóa lẻ 6 / 12 tháng, Trọn bộ, Trọn bộ + Mentor, quà tặng | admin app › Bán hàng › Bảng giá, thẻ Gói khóa học (`APP_PLANS`: `plans` = Khóa lẻ, `bundles` = Trọn bộ; `PATHS` cho số khóa trong lộ trình) |
| Mentor lẻ, module, chấm Mock | Chỉ bán trong app, web không đưa bảng giá (vẫn đồng bộ `mentor`, `modules` để dùng khi cần) |
| Hotline, email, website, 5 cơ sở | admin app › Cài đặt › Thông tin trung tâm (`CONTACT`) |
| Ba bé: tên, tính cách, câu thoại, màu nhấn, hình | admin app › Trải nghiệm học viên › Bạn đồng hành (`BUDDIES`, `A.buddyArt`, `A.accentSet`) |
| Họa tiết nền theo bé | CSS app (`html[data-bd=…]{--bdm:…}`) |
| Bộ line icon | `A.icon` |
| 12 ảnh máy tính + 12 ảnh điện thoại (gồm Sổ tay, Hỏi Mentor) | chụp thật từ app (tài khoản mẫu; ảnh APTIS chụp khi học viên mẫu có thêm khóa APTIS), ẩn nút sửa trực tiếp, bánh răng Quản trị và link quản trị. Mỗi ảnh có thêm bản nhỏ (`-800` máy tính, `-480` điện thoại) để điện thoại tải nhẹ hơn (`srcset`) |
| 11 clip thao tác (học một buổi, đọc hiểu, sổ câu sai, lộ trình, thi thử VSTEP + APTIS; điện thoại và máy tính) | quay thật trong app bằng `scripts/record-clips.js` (cần ffmpeg) |
| Bài Làm thử trên web | bài đọc mẫu của app (`A.PRACTICE`, câu hỏi, đáp án, giải thích, mẹo, đoạn chứa đáp án) |
| 6 module mua thêm, danh hiệu | `A.MODULES`, `A.COURSE_TITLES` |
| Cỡ hiển thị trên máy tính (zoom 90% như app, màn từ 1024px; điện thoại giữ cỡ gốc) | admin app › Cài đặt › Cỡ hiển thị (`A.DISPLAY.uiZoom` → `uiZoom` trong `src/app-data.json`; sau khi trang tải xong web đọc thêm bản đang chạy của app). Áp bằng `zoom` trên thẻ `html` (script đầu trang trong `scripts/render.js`, `window.ITTS_ZOOM`); CSS mới tránh `vh`/`vw` trần cho chiều cao, đặt vị trí theo số đo thì chia mức zoom. Trình duyệt đã tự thu nhỏ (Ctrl −, tỉ lệ màn hình nhỏ) thì web bớt phần thu 90% như app (16/12/2026); chữ nhỏ nhất 12px, theo docs/10 của repo app |
| Early bird: bật/tắt, giờ bắt đầu, số giờ, giá, chữ trên dải | admin app › Bán hàng › Early bird (`A.EARLY`) |
| Học thử: số buổi đầu mỗi khóa, số đề khách chưa đăng nhập làm thử (`{trialSes}`, `{luyenThu}`, `{thiThuThu}`) | admin app › Cài đặt › Quy tắc học (`trialSes`, `guestPractice`, `guestMocks` → `trialSes`, `guestTry` trong `src/app-data.json`) |
| Nút mở app trên trang VSTEP, APTIS, landing có kỳ thi | thêm `?ky=vstep` / `?ky=aptis` (`appLink` trong `render.js`) để trang khách của app chọn sẵn kỳ thi |
| Bảng quy đổi điểm VSTEP, điểm XP mỗi câu | `A.VSTEP_LEVELS`, `A.xpRule` (admin app › Cài đặt › Quy tắc học & điểm XP) |

**Tự động:** GitHub Actions (`.github/workflows/dong-bo-app.yml`) chạy mỗi sáng 8:00 giờ Việt Nam. Nếu `main` của app có commit mới, nó lấy lại dữ liệu, chụp lại ảnh, tạo lại ảnh chia sẻ, dựng lại trang, lưu vào `main` của repo này, kiểm tra rồi đăng lên thetutors.edu.vn và Pages (xem mục Triển khai tự động). Muốn cập nhật ngay: tab **Actions › Đồng bộ với app › Run workflow** (tick “Chụp lại ảnh” nếu cần chụp lại dù app không đổi).

**Chạy tay trên máy** (cần Node 26 và Playwright có Chromium; cài thư viện bằng `npm ci`), đặt hai repo cạnh nhau:

```bash
node scripts/sync-from-app.js ../ITTs-Appweb   # dữ liệu + ảnh (thêm --chi-du-lieu nếu không cần chụp ảnh)
node scripts/og-image.js                         # ảnh chia sẻ 1200x630 cho Facebook, Zalo (chữ từ noi-dung.json; --thu DIR: trang chủ ở 3 kiểu)
node scripts/record-clips.js ../ITTs-Appweb     # quay lại 11 clip thao tác (cần ffmpeg; thêm tên clip để quay một clip)
node scripts/build.js                            # dựng các trang HTML, sitemap, robots
node scripts/kiem-tra.js                         # BẮT BUỘC trước khi đẩy: mở mọi trang web và khung xem trước của Quản trị web (máy tính + điện thoại)
python3 -m http.server 8000                      # xem thử ở http://localhost:8000
```

**Kiểm tra tự động (16/12/2026):** `scripts/kiem-tra.js` chạy trong workflow sau bước dựng trang, lỗi thì không đăng. Nó mở từng trang web (không được có lỗi JS) và Quản trị web ở chế độ Sửa trực tiếp cho từng trang (khung xem trước phải dựng được trang, bấm chữ phải mở đúng ô). Lưu ý: `scripts/render.js` chạy cả trong Node (build.js) lẫn trong trình duyệt (khung xem trước), nên không dùng `require`, `fs`, `__dirname` trực tiếp; thứ gì cần đọc đĩa thì build.js tính sẵn rồi truyền qua `env` (vd. `env.small` = danh sách ảnh có bản nhỏ).

**Ảnh APTIS (sửa 16/12/2026):** tài khoản mẫu của app chỉ có khóa VSTEP nên app ẩn nút chọn APTIS; trước đây 4 ảnh `luyen-tap-aptis`, `thi-thu-aptis` thực ra là màn VSTEP (trang APTIS dùng nhầm). `sync-from-app.js` giờ cho tài khoản mẫu tạm có khóa APTIS ngay trong trình duyệt chụp ảnh rồi mới chụp, và báo lỗi nếu màn chưa ra APTIS; nút Quản trị trên thanh đầu app (`.adm-menu`, `.chip-adm`) cũng được ẩn khi chụp.

Khi app thêm màn hình hay tính năng đáng khoe: thêm dòng vào `SHOTS` trong `scripts/sync-from-app.js` và thêm khối giới thiệu trong `scripts/build.js`.

## Phần tương tác trên trang

Trang web vẫn là HTML tĩnh; mọi tính năng dưới đây chạy ngay trên trình duyệt người xem (`assets/js/site.js`), chỉ riêng gửi form Đăng ký tư vấn gọi máy chủ `/api/leads`:

- **Xem app chạy**: clip quay thật, tự chạy khi cuộn tới, xem hết một clip tự sang tab sau. Máy bật giảm chuyển động thì không tự chạy. Landing Đăng ký nhanh dùng cùng thành phần cho khối "Học trên app ITTs thế nào?" (17/12/2026).
- **Chi tiết khóa** (17/12/2026): bấm thẻ khóa hoặc "Xem chi tiết" mở popup (điện thoại trượt từ dưới lên): hợp với ai, học xong làm được gì, học phí, mốc kiểm tra, bước tiếp theo, nút Đăng ký khóa này. Nội dung lấy từ Trang giới thiệu khóa của admin app. Chi tiết, bảng hiệu ứng tương tác: `docs/hieu-ung.md`.
- **Làm thử**: bài đọc thật của app, chấm đúng sai, tô sáng đoạn chứa đáp án, bé đồng hành nói và giải thích, cộng XP như app.
- **Lập lộ trình thử**: chọn kỳ thi, trình độ, bậc cần đạt, ngày thi, phút học mỗi ngày; tính khóa nên học, số buổi, số tuần, kịp hay không và học phí tham khảo từ đúng số buổi, giá gói của app. Khóa đi nhanh (trường `altOf` của khóa, vd VSTEP B1 Cấp tốc, APTIS B1 Fast Track) không cộng vào lộ trình chính; chỉ gợi ý khi người xem đã ở bậc cần đạt (sửa 17/12/2026: trước cộng B1 Cấp tốc vào mọi lộ trình B1/B2). Trang chủ ghi số khóa Trọn bộ theo khoảng "3–4" khi hai kỳ thi khác nhau.
- **Quy đổi điểm VSTEP** (trang VSTEP): trung bình 4 kỹ năng làm tròn 0,5, xếp bậc theo bảng Quy đổi điểm của app.
- **Form Đăng ký tư vấn** (cuối mỗi trang): kiểm tra họ tên, số điện thoại; nút "Gửi lộ trình này" điền sẵn kết quả lập lộ trình vào ghi chú.
- **Nút nổi Tư vấn** tự ẩn khi người xem đang ở chỗ đã có nút đăng ký: bảng Học phí, Mentor, kết quả Lập lộ trình, form cuối trang (để không che nút "Đăng ký gói này").
- **Thẻ "Bốn chuyện"** (trang VSTEP/APTIS): bấm thẻ cuộn tới tính năng, kèm nút "Quay lại 4 khó khăn" (sửa chữ ở Quản trị web › Khối giới thiệu app › Vì sao hay bỏ dở). Nút tự ẩn khi đã quay về.
- **Học thử** giới hạn 5 lượt tính riêng cho từng trang (trang chủ, VSTEP, APTIS).
- Trên màn cảm ứng mọi nút, ô nhập trong menu và popup cao tối thiểu 44px.
- Chọn bé đồng hành đổi màu nhấn, hình và câu thoại của bé trên cả trang.
- **Early bird**: trong đúng khung giờ cấu hình ở admin app (Bán hàng › Early bird), web hiện thanh mảnh cố định cạnh dưới màn hình (từ 16/12/2026: không hiện ngay khi trang vừa tải, chỉ trượt lên khi người xem đã cuộn qua khoảng 70% màn đầu, cuộn về đầu thì lặn xuống; bản gọn một dòng, điều kiện áp dụng chỉ ghi ở thẻ Học phí; điện thoại: chữ + đồng hồ xếp hai dòng nhỏ bên trái, nút và dấu tắt bên phải) (đếm ngược, nút mở popup chọn sẵn Trọn bộ, nút ẩn nhớ trong phiên; tự lùi xuống khi tới Học phí, Mentor, Lập lộ trình, form; trên điện thoại nút Tư vấn nổi nhích lên trên thanh), gạch giá ở Học phí (Khóa lẻ theo `price`, Trọn bộ theo `priceFull`, Trọn bộ + Mentor không giảm), hiện giá ưu đãi và nút mở trang Khóa học của app; Lập lộ trình tính học phí theo giá ưu đãi. Ngoài khung giờ hoặc đang tắt thì không hiện gì, hết giờ là tự ẩn. Quy tắc giống hệt `A.early()` của app (giờ Việt Nam, chỉ gói App Tự học mua mới). Web đọc bản đồng bộ hằng ngày, sau khi trang tải xong còn đọc thêm `content-data.js` đang chạy của app, nên xuất bản trong admin là web theo ngay, không cần chờ đồng bộ. **Quản trị web › Ưu đãi & ra mắt › Early bird trên web** chọn chế độ: *Theo app* (mặc định, nên dùng vì người học mua trong app thấy đúng giá), *Web tự đặt* (web tự đặt giờ bắt đầu, số giờ, giá; không đọc app; chỉ dùng cho đợt chốt qua tư vấn vì app vẫn bán giá của app) hoặc *Tắt trên web*. Chữ (nhãn, dòng chính, lời giải thích, nút) điền ở web thì thay chữ app ở mọi chế độ, để trống là dùng chữ app. Cấu hình nằm ở `earlyWeb` trong `src/noi-dung.json`.

## Form đăng ký tư vấn

**Form gọn (từ 17/12/2026, anh duyệt):** bấm nút tư vấn (data-pop rỗng) mở popup dạng gọn: họ tên, số Zalo, "Bạn thi gì?" (không bắt buộc), đồng ý, nút "Nhận tư vấn qua Zalo"; ô tích **Xem giá và chọn gói luôn** ở đầu form (anh đổi từ link dưới chân form, 17/12) tích thì mở rộng ngay tại chỗ thành form chi tiết (kỳ thi, một khóa / cả lộ trình, thời hạn, Mentor, mã, giá), bỏ tích thì thu gọn lại, giữ tên và số đã gõ. Nút Quay lại (điện thoại) khi đang mở rộng thì thu về dạng gọn, bấm lần nữa mới đóng popup; nút Tới mở rộng lại. Nút Chọn gói ở Học phí, Lập lộ trình… mở thẳng form chi tiết. Form trên trang (cuối trang, đầu landing v1) cũng gọn: tên, số, kỳ thi không bắt buộc; ô tích Xem giá và chọn gói luôn ở đầu form (là nút có ô vuông, `aria-haspopup="dialog"`) mở popup đã mở rộng và chép tên, số, kỳ thi sang; bỏ tích trong popup thì về dạng gọn. Chữ ô tích: `leadForm.priceLink`. Lead từ popup gọn ghi cột Loại là **"Tư vấn (form gọn)"** (form chi tiết chọn Chưa chắc vẫn là "Tư vấn trước"). Tắt ở Quản trị web › Popup & form đăng ký: ô **Form gọn khi mở từ nút tư vấn** (`leadPop.slim`) và **Form gọn trên trang** (`leadForm.slim`); tắt thì hiện lại Bậc cần đạt, Dự kiến thi, Ghi chú, ô học viên. Khi form gọn bật, ô Dự kiến thi khi nào không hiện (tư vấn viên hỏi qua Zalo). **Dự kiến thi khi nào** trong popup (chọn Chưa chắc) là thanh chọn đều cột 1 hàng như Bạn thi gì? (anh yêu cầu 17/12, trước là thẻ rớt 2 hàng); chữ ngắn ở `leadForm.whenOptions`: Dưới 1 tháng, 1–3 tháng, 3–6 tháng, Trên 6 tháng, Chưa rõ. Thứ tự có nghĩa (Lập lộ trình tự chọn theo ngày thi), giữ 5 lựa chọn và Chưa rõ ở cuối. Sheet nhận đúng chữ này (dòng cũ còn chữ dài trước đây).

Form cuối trang có ô **Dự kiến thi khi nào** (nhãn và các lựa chọn sửa ở Quản trị web › Khối giá & đăng ký › Popup & form đăng ký; để trống danh sách là ẩn ô). Bấm "Gửi lộ trình này" ở Lập lộ trình thì ô này tự chọn theo ngày thi đã nhập. Google Sheet nhận thêm các cột Loại, Gói chọn, Khóa, Dự kiến thi, Nút bấm và nguồn quảng cáo (utm, gclid, fbclid): nếu đã triển khai Apps Script bản cũ thì dán lại `scripts/google-apps-script.gs` và xóa dòng tiêu đề cũ trong Sheet.

Chưa cấu hình gì thì form vẫn dùng được: bấm Gửi là trang chép sẵn nội dung đăng ký và mở Zalo của trung tâm để người học dán và gửi.

**Sheet đang dùng (15/12/2026):** "ITTs - Ghi nhận mua app qua web" của anh, tab `Dang ky` đã có sẵn dòng tiêu đề (23 cột khớp `FIELDS` trong script, thêm cột **Xử lý** có danh sách Mới / Đã gọi / Hẹn gọi lại / Đã chốt / Không nghe máy / Không mua; mỗi dòng mới tự ghi "Mới"). Link Sheet không đưa lên web vì Sheet chứa số điện thoại học viên. Apps Script đã triển khai và đường dẫn `/exec` đã đặt ở `leadForm.endpoint`; đã gửi thử từ popup và thấy dòng vào Sheet (dòng thử đã xóa). Mở đường dẫn `/exec` trên trình duyệt thấy `{"ok":true,...}` là script đã chạy. Đổi Sheet: làm lại các bước ở Sheet mới, dán đường dẫn `/exec` mới.

**Cột Sheet từ bản 15/12 (audit vòng 4):** thêm cột riêng *Thời hạn, Giá, Lý do giảm, Mã nhập sai, Đã có khóa lẻ, Học viên The Tutors* (web gửi `months, price, discount, promoBad, owned, student`). Thời gian ghi theo giờ Việt Nam (`Utilities.formatDate(..., 'Asia/Ho_Chi_Minh')`). Cột *Nút bấm* ghi chữ trên nút + vị trí: `@ menu`, `@ đầu trang`, `@ giữa trang`, `@ nút nổi`, `@ thanh Early bird`, `@ <mã khối>`, form cuối trang là `Form đăng ký @ cuối trang`. Web đọc trả lời của Apps Script (không dùng `no-cors`): script trả `{ok:false}` thì người xem thấy báo chưa gửi được. **Việc của anh:** dán lại `scripts/google-apps-script.gs` vào Apps Script, Triển khai › Quản lý triển khai › bút chì › Phiên bản mới. Lần gửi đầu tiên sau đó script tự chèn các cột mới vào đúng chỗ, dữ liệu cũ giữ nguyên. Chưa cập nhật script thì Sheet vẫn nhận như cũ, chỉ chưa có các cột mới.

**Nút đăng ký giữa trang** chọn được phần popup mở ra (`ctas.<id>.pop`: tv, le, full, fullm). "Đăng ký học" sau tính năng chi tiết mặc định mở Trọn bộ, "Chọn khóa vừa sức" sau quy đổi điểm mở Khóa lẻ. Tên mã giới thiệu không đồng bộ lên web nữa (chỉ mã băm và mức giảm); popup hiện "MÃ · giảm 100%". "Đã có khóa lẻ" ghi rõ *còn hạn*: khóa đã hết hạn tính đủ giá như app. Web tự đặt Early bird có ô giá Trọn bộ riêng (`earlyWeb.priceFull`, để trống = Trọn bộ không giảm). Biến `{freeAsks}` = số câu hỏi Mentor thử miễn phí (`A.MENTOR_ROOM.freeAsks` của app). Biến `{trialSes}` = số buổi học thử miễn phí mỗi khóa (`A.RULES.trialSes`, app ed706ea): chưa mua hoặc khóa hết hạn chỉ học được bấy nhiêu buổi đầu; hỏi đáp "Có được học thử…" dùng biến này.

**Từ 16/12/2026 form lưu vào database của web** (bảng `web_leads`, xem mục "Máy chủ API"): web gửi `POST /api/leads`, máy chủ kiểm họ tên, số điện thoại (0 + 9 số, +84 tự đổi), chặn gửi dồn (15 lượt/giờ mỗi máy, 5 lượt/ngày mỗi số, 300 lượt/giờ cả web, trùng số trong 2 phút thì không ghi lại, gửi chưa tới 1,5 giây sau khi mở trang thì bỏ qua), rồi trả lời; người xem chỉ thấy "đã gửi" khi máy chủ đã lưu. Máy chủ lỗi hoặc mất mạng thì form chép nội dung và mở Zalo (từ 16/12/2026 web không gửi thẳng Apps Script nữa và đường dẫn Apps Script không đưa ra trang công khai, xem `docs/bao-mat.md`). Đường dẫn Apps Script ở Liên kết và form giờ chỉ là **bản chép phụ không bắt buộc**: còn điền thì máy chủ chép thêm từng lượt sang Sheet (cột như trên), để trống thì thôi.

**Trang Yêu cầu tư vấn (Quản trị web › Việc cần xử lý):** đọc thẳng database (2.000 lượt mới nhất), đếm và lọc theo cột Xử lý, tìm theo tên/SĐT/gói, chia trang 20 dòng (đổi lọc hay chữ tìm thì về trang 1; cùng cách chia trang với admin app, docs/10 mục 20 của repo app), đổi Xử lý, sửa thông tin và Ghi chú xử lý, xóa (hỏi xác nhận), **Xuất Excel** (file CSV mở bằng Excel, chặn công thức lạ). Các mức Xử lý sửa ở Cài đặt › Liên kết và form (`leadForm.statuses`). Ai đăng nhập tài khoản Quản trị hoặc Tư vấn cũng thấy cùng một danh sách, đổi ở máy này máy kia thấy ngay khi bấm Tải lại. Không còn mật khẩu `ADMIN_KEY` trong Apps Script (bỏ từ 16/12/2026).

Muốn có thêm bản chép trong **Google Sheet** (miễn phí, không bắt buộc):

1. Tạo Google Sheet mới bằng tài khoản của trung tâm.
2. **Tiện ích mở rộng › Apps Script**, xóa mã mẫu, dán toàn bộ `scripts/google-apps-script.gs`, bấm Lưu. Muốn nhận email báo mỗi lượt đăng ký thì điền `NOTIFY_EMAIL`.
3. **Triển khai › Tùy chọn triển khai mới › Ứng dụng web**. Thực thi với tư cách: *Tôi*. Người có quyền truy cập: *Bất kỳ ai*. Bấm Triển khai và cấp quyền.
4. Chép đường dẫn kết thúc bằng `/exec` vào **Quản trị web › Cài đặt › Liên kết và form**, rồi Xuất bản. Chính sách bảo mật tự đổi câu chữ cho đúng.

Dùng Formspree hay dịch vụ nhận form khác cũng được: dán đường dẫn nhận form vào `leadForm.endpoint`. Khi đã gắn mã quảng cáo, mỗi lượt gửi form ghi sự kiện `generate_lead` (Google), `Lead` (Meta), `SubmitForm` (TikTok).

## Sửa nội dung: Quản trị web (đường dẫn bí mật)

Mọi chữ, ảnh, bé mặc định, bật tắt khối, hỏi đáp, cảm nhận học viên, câu hỏi học thử, liên kết, mã quảng cáo đều sửa ở **Quản trị web**. Từ 16/12/2026 trang này nằm ở **đường dẫn bí mật** `https://thetutors.edu.vn/<địa-chỉ-riêng>/`, đặt và đổi ở Quản trị web › Tài khoản › Địa chỉ trang quản trị (chưa đặt thì tạm ở `/quan-tri/`); máy chủ trả trang, sai đường dẫn ra 404, không lập chỉ mục Google. Chi tiết, cách lấy lại khi quên địa chỉ: `docs/bao-mat.md`. Trên menu có biểu tượng bánh răng mở thẳng trang này, **chỉ hiện trên máy đang đăng nhập Quản trị web** (cookie phiên còn hạn, `site.js` hỏi `/api/me`, đường dẫn lấy từ máy chủ, không nằm trong mã trang); khách xem web không thấy. Tắt hẳn ở Cài đặt › Liên kết và form. Giao diện dùng lại bộ khung admin app (`assets/admin/admin.css` chép từ app mỗi lần đồng bộ). Bản đăng KHÔNG dùng tiền tố `ad-` vì tiện ích chặn quảng cáo (AdBlock, uBlock) ẩn mọi class `ad-…` làm mất nút Đăng nhập, trang trắng: `scripts/build.js` đổi `ad-` thành `qt-` và gộp thành `quan-tri/trang.css`, `quan-tri/trang.js` (mã nguồn `assets/admin/admin.js`, `web-admin.css` giữ `ad-`; `admin.css` chép từ app, từ 16/12/2026 app dùng `qtr-`, nên build đổi cả `.ad-` lẫn `.qtr-` về `.qt-`; thêm file mới thì nhớ thêm vào `ADMIN_FILES` trong `server/app.js` và rewrite trong `vercel.json`). Trang có "canh gác" `assets/admin/canh-gac.js` (chèn thẳng vào HTML): trắng 3 giây hoặc đứng ở màn chờ 10 giây thì hiện khung báo lỗi với nút xóa dữ liệu cũ trên máy và tải lại; lỗi mã trong 4 giây đầu thì tự dọn và tải lại một lần. `scripts/kiem-tra-web-that.js` có lượt giả lập chặn quảng cáo ở 1150px và 390px. Bánh răng nằm ở góc phải menu, sau nút Đăng ký tư vấn; đăng xuất Quản trị web là bánh răng ẩn đi.

**Menu Quản trị web (16/12/2026, đặt tên theo việc để không lẫn với admin app):**
- *Hôm nay*: Tổng quan.
- *Việc cần xử lý*: **Yêu cầu tư vấn** (danh sách người để lại số; trước đây tên "Đăng ký tư vấn", dễ lẫn với chữ trên form).
- *Trang*: Trang chủ, Trang VSTEP, Trang APTIS (phần đầu từng trang), **Chính sách bảo mật**, **Trang không tìm thấy** (404) (17/12/2026).
- *Khối giới thiệu app*: Học thử, Học từng bước và Mentor, Chọn kỳ thi, Vì sao hay bỏ dở, Bên trong app, Một buổi học, Tính năng chi tiết, Tiện ích, **Khối Bạn đồng hành** (chỉ chữ của khối trên web; tên, tính cách, hình các bé vẫn sửa ở admin app › Trải nghiệm học viên › Bạn đồng hành), Các khóa và cấu trúc đề.
- *Khối giá & đăng ký*: Học phí, Lập lộ trình, Module mua thêm, Popup & form đăng ký, Nút đăng ký giữa trang.
- *Ưu đãi & ra mắt*: **Early bird trên web** (chế độ theo app hoặc riêng cho web; Early bird của app ở admin app › Bán hàng › Early bird), Ra mắt app.
- *Khối uy tín & hỏi đáp*: Cảm nhận học viên, Hỏi đáp, Khối Đăng ký cuối trang.
- *Landing quảng cáo* (17/12/2026): Tất cả landing (`#/landing`: bảng, số đăng ký, thêm theo mẫu, nhân bản, xóa) và mỗi landing một trang sửa (`#/lp-<thứ tự>`). Xem `docs/landing-quang-cao.md`.
- *Cài đặt*: như cũ, thêm **Thư viện ảnh** (17/12/2026). Mọi ô ảnh (logo, biểu tượng tab, ảnh chia sẻ link, ảnh khối, ảnh landing, ảnh học viên) có nút **Tải ảnh lên** và **Ảnh đã tải**: tự nén, cắt đúng cỡ, không phải sửa repo (`docs/anh-tai-len.md`). Ô **Địa chỉ app học** ở Liên kết và form là chỗ duy nhất giữ địa chỉ app (`docs/bao-tri.md` mục 7).
Đường dẫn từng trang (`#/<id>`) giữ nguyên nên link cũ vẫn mở đúng chỗ. Tên menu của admin app đổi cùng ngày, xem `docs/02-ghi-chu-tinh-nang.md` mục "Menu quản trị theo việc" ở repo app.

0. **Đăng nhập** bằng tài khoản Quản trị web (tên đăng nhập hoặc email + mật khẩu). Tài khoản đầu tiên `admin` (email t8mclub@gmail.com) có mật khẩu tạm, lần đầu vào phải đổi mật khẩu mới.
1. Chọn mục bên trái, hoặc bấm thẳng vào chữ trong khung xem trước: admin nhảy tới đúng ô sửa. Khung xem trước đổi ngay, xem được bản máy tính và điện thoại.
2. **Lưu thay đổi** ở thanh dưới: bản nháp lưu lên máy chủ, dùng chung (máy khác đăng nhập thấy ngay). Hai người cùng sửa thì người lưu sau thấy thẻ báo ngay đầu trang: Ghi đè bằng bản của tôi, Tải bản của tôi về máy, Lấy bản của người kia, hoặc Để sau. Phiên đăng nhập hết hạn khi đang sửa dở: đăng nhập lại là thay đổi chưa lưu vẫn còn. Xuất bản gửi kèm số bản nháp đang xem; người khác vừa lưu thì máy chủ từ chối, trang tải bản mới để xem lại. Trang Xuất bản tự hỏi lại mỗi phút cho tới khi bản mới hiện "Đã lên web". Trên điện thoại, bảng Yêu cầu tư vấn và Tài khoản hiện thành từng thẻ.
3. **Cài đặt › Xuất bản** (lưu xong, thanh dưới đổi thành *N chỗ đã lưu, chưa lên web* với nút **Xuất bản** dẫn sang trang này; thanh không hiện ở chính trang Xuất bản và với tài khoản Tư vấn): ghi chú ngắn (tùy chọn) rồi bấm **Xuất bản**. Từ 17/12/2026 máy chủ gọi GitHub chạy **ngay** `dong-bo-app.yml` (ô `chi_dung`: không chụp lại ảnh app) lấy bản đó về `src/noi-dung.json`, lưu vào main, dựng, kiểm tra rồi đăng; **khoảng 4 đến 6 phút** sau web đổi theo. Cần secret `GH_DISPATCH_TOKEN` (docs/bao-tri.md mục 9); thiếu khóa hoặc GitHub lỗi thì lịch `xuat-ban.yml` (mỗi 10 phút, GitHub hay trễ vài giờ) đưa lên sau. Trang Xuất bản có thẻ trạng thái: *Đang đưa bản N lên web* (đã X phút; quá 8 phút ghi lâu hơn thường lệ), *Cập nhật web bị lỗi* (lượt dựng lỗi hoặc quá 15 phút, nút Thử lại), *Chờ lượt tự động* (chưa gửi được, nút Đưa lên web ngay; chưa cài khóa thì không có nút), *Đã lên web* (toast + thẻ xanh khi vừa lên trong lúc đang mở trang). Bấm **Quay lại bản này** ở bản cũ để đưa bản đó về nháp (xem lại rồi Xuất bản). Vẫn có nút Sao lưu (tải file nội dung về máy) và Nhập từ file.

**Tài khoản và vai trò (Cài đặt › Tài khoản, chỉ vai trò Quản trị thấy):** *Quản trị* làm mọi việc và thêm, khóa tài khoản; *Soạn nội dung* sửa và xuất bản web; *Tư vấn* chỉ xem và xử lý Yêu cầu tư vấn. Thêm tài khoản thì đặt mật khẩu tạm, gửi riêng cho người đó, lần đầu đăng nhập họ phải đổi. Quên mật khẩu: Quản trị đặt lại mật khẩu tạm (người đó bị đăng xuất khỏi mọi máy). Mỗi người đổi mật khẩu của mình ở nút tên trên thanh đầu trang (Tài khoản của tôi).

**Sửa trực tiếp trên web (15/12/2026, giống công tắc Sửa trực tiếp của app):** bấm **bánh răng** trên thanh đầu trang (`.nav-gear`, dựng trong `scripts/render.js`, ẩn khi tắt `adminLink`) sẽ hiện 2 lựa chọn: **Vào trang quản trị** và **Sửa trực tiếp trên giao diện** (16/12/2026 gộp nút nổi cũ vào đây cho gọn). Chọn Sửa trực tiếp mở Quản trị web ở chế độ sửa trực tiếp (`<địa-chỉ-quản-trị>/?song=1&page=<trang>`): trang thật chiếm phần lớn màn hình, cột sửa bên trái. Hai chiều:
- Bấm chữ hay ảnh trên trang → cột sửa tới đúng ô (chữ có `data-ck` mở thẳng; chữ, ảnh chưa gắn thì tìm theo chữ / link ảnh trong `noi-dung.json`). Chữ lấy từ app (giá, bé, khóa, liên hệ...) thì báo và có link mở đúng mục trong admin app.
- Bấm vào một ô → trang tô sáng và cuộn tới chỗ hiện ô đó. Ô đang sửa có nút **Xem trên web**: mở trang thật với `?hl=<chữ>`, web cuộn tới và tô sáng chữ đó.
- Lưu vẫn vào cùng chỗ với Quản trị web (bản nháp chung trên máy chủ, Xuất bản ở Cài đặt › Xuất bản).

**Lưu và xác thực (đổi 16/12/2026):** phải đăng nhập mới vào được Quản trị web và Sửa trực tiếp; bỏ cách tải file `noi-dung.json` lên GitHub. Nội dung vẫn nằm trong `src/noi-dung.json` của repo (workflow ghi vào khi xuất bản), dev sửa thẳng file này trong git cũng được: bản đã lên web trong database không ghi đè lại.

| Muốn sửa | Sửa ở |
|---|---|
| Giá, khóa, hotline, email, cơ sở, bé, cấu trúc đề, Early bird | **Admin app**, web tự theo (Quản trị web có mục "Lấy từ app" với link sang đúng trang admin app) |
| Mọi chữ, ảnh, khối, hỏi đáp, cảm nhận học viên, học thử, bé mặc định, liên kết, mã quảng cáo | **Quản trị web** (lưu trong `src/noi-dung.json`) |
| Nhãn ô form, thông báo lỗi, kết quả Lập lộ trình và Quy đổi điểm, chữ cạnh số liệu, chân trang, logo, Chính sách bảo mật, trang 404 (17/12/2026) | **Quản trị web**, đúng trang chứa chữ đó; danh sách và cách thêm chữ mới: `docs/chu-giao-dien.md` |
| Bố cục khối | `scripts/render.js` (dùng chung cho build và khung xem trước của admin) |
| Màu, khoảng cách | `assets/css/site.css` (giữ đúng bộ màu app) |

Cấu trúc: `scripts/render.js` là hàm thuần `render(C, D, env)` trả về toàn bộ trang, chạy được cả trong Node (`scripts/build.js` ghi file) lẫn trình duyệt (khung xem trước admin). `env.edit` gắn `data-ck` vào chữ để bấm là nhảy tới ô sửa. Chữ trong nội dung dùng được `**đậm**`, `*nghiêng*`, `[chữ](link)` và các biến tự điền số thật của app: `{brand} {courses} {sessions} {practice} {mocks} {mins} {perMonth} {ex} {exOr} {hotline} {zalo} {titles} {branches} {courseNames} {privacy} {discount}`.

Không sửa tay `index.html`, `vstep/`, `aptis/`, `chinh-sach-bao-mat/`, `landing/`, `404.html`, `quan-tri/`, `sitemap.xml`, `src/app-data.json`: chúng được tạo lại mỗi lần build hoặc đồng bộ.

## Máy chủ API (`/api`, từ 16/12/2026)

Viết bằng JavaScript (Node 26) + SQL, chạy như hàm serverless trên chính project Vercel của web (`api/index.js` → `server/app.js`), database Postgres của Vercel (secret `URL_DATABASE`). Không có máy chủ riêng để thuê hay bảo trì.

| Đường dẫn | Ai dùng | Việc |
|---|---|---|
| `GET /api/health` | ai cũng gọi được | `{ok, db}`: máy chủ chạy, nối được database chưa |
| `POST /api/leads` | form trên web | lưu đăng ký tư vấn (kiểm số, chặn gửi dồn, ô bẫy chống bot `website`) |
| `POST /api/auth/login`, `/logout`, `/password`; `GET /api/me` | Quản trị web | đăng nhập (tên hoặc email, đặt cookie phiên), đăng xuất, đổi mật khẩu; `/api/me` trả kèm địa chỉ trang quản trị |
| `GET /api/leads/notify?id&k` | Apps Script | xác nhận lượt do máy chủ chép sang (một lần, 15 phút) và người nhận email báo |
| `GET/PUT /api/settings/security` | Quản trị | địa chỉ (đường dẫn bí mật) của trang quản trị |
| `/<địa-chỉ-quản-trị>/` → `/api/__trang` | ai có địa chỉ | máy chủ trả file trang quản trị (`server/_admin` bản thu gọn, máy dev đọc `quan-tri/`) |
| `GET/PATCH/DELETE /api/leads[/:id]` | Quản trị, Tư vấn | Yêu cầu tư vấn |
| `GET /api/content`, `PUT /api/content/draft`, `POST /api/content/publish`, `/restore` | Quản trị, Soạn nội dung | nháp chung, xuất bản, lịch sử bản |
| `GET/POST/PATCH /api/users[/:id]` | Quản trị | tài khoản, vai trò, khóa, đặt mật khẩu tạm |
| `GET/POST /api/images`, `DELETE /api/images/:id` | Quản trị, Soạn nội dung | Thư viện ảnh: tải ảnh lên (JPG/PNG/WebP đã nén, tối đa 2 MB), danh sách, xóa ảnh không còn dùng (17/12/2026, `docs/anh-tai-len.md`) |
| `/assets/img/up/<mã>.<đuôi>` → `/api/__anh` | ai cũng xem được | ảnh tải lên chưa được workflow chép thành file tĩnh: máy chủ trả từ bảng `web_images` |

**Bảng** (`server/migrations/001_quan-tri-web.sql`, workflow tự chạy `server/migrate.js`, chỉ thêm, không xóa dữ liệu): `web_users`, `web_sessions`, `web_login_fails`, `web_leads`, `web_content_draft`, `web_content_versions`, `web_admin_log`, `web_settings` (từ `003_bao-mat.sql`: địa chỉ trang quản trị), `web_schema_migrations` (mọi bảng có tiền tố `web_` vì database dùng chung với bảng sẵn có của dev: không tạo, sửa, xóa bảng nào khác) (ai làm gì: xuất bản, quay lại bản, xóa đăng ký, đổi mật khẩu, thêm hay sửa tài khoản).

**Bảo mật** (đầy đủ ở `docs/bao-mat.md`): mật khẩu chỉ lưu dạng băm scrypt (repo chỉ có mã băm của mật khẩu tạm ban đầu); phiên đăng nhập nằm trong cookie HttpOnly, Secure, SameSite=Strict (`__Host-itts_ss`), database chỉ giữ mã băm, gia hạn 7 ngày khi còn dùng, tối đa 30 ngày; yêu cầu thay đổi dữ liệu phải có tiêu đề `X-ITTs` và đúng tên miền (chống CSRF), CORS chỉ mở cho đường dẫn công khai; sai mật khẩu quá 8 lần (mỗi tên) hoặc 30 lần (mỗi máy) trong 15 phút thì khóa tạm; tài khoản có mật khẩu tạm phải đổi trước khi làm gì khác, mật khẩu tạm hết hạn sau 3 ngày; mật khẩu mới ít nhất 8 ký tự, không trùng tên, không dùng kiểu `admin…`, `123…`. Secret chỉ nằm ở GitHub Secrets và biến môi trường Vercel. Chỉ bản production trên Vercel (`VERCEL_ENV=production`) mới chép đăng ký sang Google Sheet; máy dev, kiểm thử, CI không chép (16/12/2026 dữ liệu thử từng lọt vào Sheet thật và bắn email báo).

**Chạy thử trên máy dev** (cần Postgres): `URL_DATABASE=postgres://... node server/migrate.js` rồi `URL_DATABASE=postgres://... node scripts/api-dev.js 8787`, mở http://localhost:8787/quan-tri/ (máy dev chưa đặt địa chỉ riêng; trình duyệt nhận cookie Secure trên localhost). Kiểm thử: `TEST_DATABASE_URL=postgres://.../db_tam node scripts/api-test.js` (chỉ chạy với database trên localhost, xóa sạch bảng mỗi lần; không bao giờ trỏ vào database thật).

**Sao lưu:** workflow `sao-luu-db.yml` mỗi ngày xuất các bảng `web_*`, mã hóa bằng secret `BACKUP_PASSPHRASE` (cần thêm), giữ 30 ngày; cách khôi phục ở `docs/bao-mat.md`.

**Bản đăng thu gọn:** Vercel chạy `npm run build && node scripts/dong-goi.js public` (vercel.json): chỉ chép trang công khai, bỏ chú thích và thu gọn HTML/CSS/JS, soát không lộ đường dẫn quản trị, tên bảng, tên secret; GitHub Pages dùng `node scripts/dong-goi.js _site --pages`.

**Việc dev còn có thể làm:** gửi mail báo có đăng ký mới (cần dịch vụ gửi mail, ví dụ Resend), quên mật khẩu tự đặt lại qua email, xác thực 2 bước cho tài khoản Quản trị, captcha nhẹ (Cloudflare Turnstile) nếu vẫn bị spam.

## Vai trò từng trang

- **Landing quảng cáo** `/landing/<đường dẫn>/` (Quản trị web › Landing quảng cáo: thêm theo mẫu, nhân bản, ẩn/hiện, sửa chữ, đếm đăng ký): 5 mẫu bố cục (đăng ký nhanh, một buổi học, học phí, VSTEP, APTIS thi gấp), đầu trang không menu, noindex, đăng ký ghi rõ landing nào + UTM. Chi tiết, cách đo, tóm tắt nghiên cứu: `docs/landing-quang-cao.md`.
- **Trang chủ** ngắn gọn: thương hiệu, học thử, học từng bước + Mentor, chọn kỳ thi, bạn đồng hành, cảm nhận học viên, học phí, hỏi đáp chung, đăng ký. Thẻ chọn kỳ thi mở thẳng danh sách khóa của trang kỳ thi.
- **Trang VSTEP, APTIS** là trang đích chạy quảng cáo, đầy đủ: thêm các khóa, cấu trúc đề, quy đổi điểm (VSTEP), bốn vấn đề, xem app chạy, một buổi học, tính năng chi tiết, tiện ích, lập lộ trình, module. Tiêu đề các khối chung viết theo đúng kỳ thi (`h2Exam`, `pExam` với `{ex}`). Thứ tự đi theo hành trình mua: đầu trang, học thử, học từng bước, các khóa, bốn vấn đề, xem app, tính năng (cuối khối có nút Đăng ký học và nút Xem học phí, chữ sửa ở Quản trị web › Khối giá & đăng ký › Nút đăng ký giữa trang), lập lộ trình, học phí, Mentor, module, tiện ích, bạn đồng hành (hai khối này dời xuống sau Học phí ngày 16/12/2026 để người xem tới bảng giá sớm hơn khoảng 2.000px trên điện thoại), rồi mới tới phần tra cứu (cấu trúc đề, quy đổi điểm), hỏi đáp và đăng ký.
- Khối nào hiện ở trang chủ chỉnh bằng công tắc "Hiện cả ở trang chủ" trong Quản trị web (`sections.<khối>.home`). Thẻ cảm nhận học viên gắn được kỳ thi để chỉ hiện ở trang kỳ thi đó. Menu tự ẩn mục nhảy khi trang không có khối tương ứng.

## Các khối bán hàng mới

- **Học từng bước + Mentor** (ngay sau Học thử): 3 bước app dẫn đường (lộ trình theo ngày thi, Học tiếp mỗi ngày, hướng dẫn trong app) và thẻ Mentor mua thêm theo buổi hoặc theo tháng, nút mở popup chọn sẵn Gói Mentor. Sửa ở Quản trị web › Khối giới thiệu app › Học từng bước, Mentor.

- **Đăng ký mở popup tại chỗ** (không trượt xuống cuối trang): nút trên menu, nút ở đầu trang, nút trên thẻ học phí (chọn sẵn gói), học thử, lập lộ trình (điền sẵn lộ trình). Popup cùng kiểu hộp thoại mua gói của app: chọn *tư vấn trước* hoặc *gói muốn mua*, họ tên, số điện thoại, kỳ thi; gửi theo cùng đường với form cuối trang (Google Sheet hoặc chép sang Zalo, gói muốn mua ghi vào ghi chú). Các kênh trong nút liên hệ nổi, link Zalo ở khối liên hệ và chân trang vẫn mở thẳng kênh đó. Chữ trong popup sửa ở Quản trị web › Khối giá & đăng ký › Popup & form đăng ký.
- **Học thử nhiều bộ câu**: câu hỏi gán vào Bộ 1, 2, 3…, tên bộ đặt trong `game.setNames`; người xem bấm chọn bộ ở cột trái cạnh bé (điện thoại: hàng nút trên khung, bộ đã làm có dấu ✓), làm lại là sang bộ kế tiếp. Mỗi máy làm tối đa `game.maxPlays` lượt (mặc định 5, lưu ở `localStorage['itts-web-game']`, trang kỳ thi thêm `-VSTEP`/`-APTIS`). Năm dạng câu giống app: **Nối cặp** (`pairs`, mỗi dòng `trái = phải`), **Sắp xếp câu** (`sent`, tự tách ô chữ; `mean` là nghĩa gợi ý), Chọn đáp án, Đúng sai, Thẻ lật. Mỗi bộ mở đầu bằng Nối cặp cho bắt mắt, nội dung bám đúng tên bộ. **Trang VSTEP, APTIS có bộ câu riêng** (`exams.<ex>.game`, tiêu đề `gameH2`, `gameP`) theo dạng đề kỳ thi đó: VSTEP gồm từ vựng hay gặp, đọc thông báo, viết thư; APTIS gồm Core ngữ pháp, Core từ vựng, Đọc sắp xếp câu (Sắp xếp câu ngăn các câu bằng `|` để sắp thứ tự câu). Mỗi trang có một kiểu câu khác nhau: trang chủ dùng Nối cặp, Thẻ lật, Sắp xếp câu; **VSTEP** dùng **Điền từ** (`fill`: `q` có `___`, `ans` mỗi dòng một cách viết đúng, không phân biệt hoa thường) và **Đọc hiểu** (`read`: `para` mỗi dòng một câu, `q`, `opts`, `a`, `hl` = số thứ tự câu chứa ý, tô vàng sau khi trả lời); **APTIS** dùng **Chọn từ cho chỗ trống** (`gap`: `text` viết `{đúng*|sai|sai}`, chọn đủ các chỗ là tự chấm) và Sắp xếp thứ tự câu. Để trống thì trang kỳ thi dùng lại câu trang chủ. Sửa ở Quản trị web › Trang VSTEP/APTIS › Học thử riêng, hết lượt hiện lời mời đăng ký tư vấn hoặc mua gói.
- **Chọn kỳ thi ở trang chủ** mở thẳng tới danh sách khóa của trang kỳ thi (`vstep/#khoa-hoc`) để người xem không phải xem lại đầu trang và học thử; dưới danh sách khóa có link sang kỳ thi còn lại. Người chưa chọn được có dòng mời đăng ký tư vấn ngay dưới hai thẻ.

- **Học thử 30 giây** (ngay dưới màn chào): 5 câu ngắn lật thẻ, chọn đáp án, đúng sai, có XP, combo, tim y như app (số XP, tim lấy từ app). Hết lượt hiện danh hiệu thật của app và nút Mở app học tiếp. Câu hỏi sửa ở Quản trị web › Khối giới thiệu app › Học thử.
- **Cảm nhận học viên** (trước Học phí; ĐANG TRỐNG VÀ TẮT: dữ liệu mẫu và ảnh đã xóa theo yêu cầu, chỉ giữ code; nhập thẻ mới rồi bật ở Quản trị web › Khối uy tín & hỏi đáp › Cảm nhận học viên): trích **nguyên văn** từ bảng vàng IELTS The Tutors, mỗi thẻ có ảnh học viên (ảnh ở `assets/img/hoc-vien/`, đổi trong Quản trị web › Khối uy tín & hỏi đáp › Cảm nhận học viên, ô Ảnh) và điểm nổi trên ảnh; điện thoại vuốt ngang, ghi rõ là học viên IELTS học trên OLMS, có link bài gốc. Không sửa lời học viên thành lời khen app (sẽ thành đánh giá giả). Khi có học viên VSTEP, APTIS thật thì thay dần trong Quản trị web › Khối uy tín & hỏi đáp › Cảm nhận học viên.
- **"Chơi thử" đổi thành "Học thử" (17/12/2026, anh góp ý):** web luyện thi chứng chỉ nên không gọi việc người học là "chơi". Nút đầu trang "Học thử 30 giây", nhãn khối "Học thử", tiêu đề "Làm thử vài câu…" (cả mặc định landing mẫu Một buổi học), màn xong "Bạn đã học thử xong!", nút "Làm bộ khác", hết lượt "Bạn đã hết lượt học thử / Bạn đã làm đủ {max} bộ câu", quản trị web mục "Học thử"; nhãn sự kiện đo lường thành "Bắt đầu học thử / Học thử xong / Hết lượt học thử" (tên sự kiện `try` giữ nguyên, báo cáo lọc theo nhãn cũ cần lọc thêm nhãn mới). Giữ "học như chơi game" vì là so sánh cách học. Câu hỏi đáp "Ngay trên trang này bạn làm thử…" tự bỏ ở trang không có khối Học thử (landing không có khối này, hoặc khi tắt khối), kể cả JSON-LD (`noTry` trong `scripts/render.js`). Nguyên tắc ghi ở docs/10 mục 17 của repo app.
- **Dev sửa chữ trong git không bị bản nháp cũ đè (17/12/2026):** Quản trị web so bản xuất bản mới nhất (đã lên web) với bản đang chạy; nếu `src/noi-dung.json` được commit sau lúc bản đó lên web và khác nó (dev sửa thẳng file), quản trị gộp ba bên vào bản đang sửa và nhắc bấm Lưu thay đổi. Thời điểm so là giờ commit của `src/noi-dung.json` (`builtAt` trong `quan-tri/du-lieu.js`), nên tab mở từ trước lần đăng web không gộp ngược chữ cũ. Danh sách mà nháp đã thêm, bớt mục thì giữ bản nháp. Việc tồn: chưa thử trên database thật (cần xuất bản một lần rồi mở lại quản trị).
- **Hỏi đáp chia chủ đề (17/12/2026):** trang chủ, VSTEP, APTIS có 11 đến 12 câu nên không xếp dọc một mạch nữa. Đầu khối có thanh chọn dạng viên (cùng kiểu phần chọn bộ câu của Học thử, `.sh-seg`) gồm *Về khóa học*, *Đề và thi cử*, *Học phí*, mỗi nút ghi số câu; mỗi lúc chỉ hiện 3 đến 4 câu của một chủ đề. Các chủ đề xếp chồng trong cùng một ô lưới (`.faq-panes`), ô cao bằng chủ đề dài nhất nên đổi chủ đề không làm trang nhảy; đổi chủ đề thì câu đang mở ở chủ đề cũ tự đóng. Câu riêng của trang kỳ thi đứng đầu chủ đề của nó. Mọi câu vẫn nằm trong HTML và trong `FAQPage` cho Google. Nút "Xem trên web" (`?hl=`) và bấm chữ trong Sửa trực tiếp mở đúng câu ở chủ đề đang ẩn thì tự chuyển sang chủ đề đó. Không có JS thì hiện hết, có tiêu đề từng chủ đề. Phím mũi tên, Home, End đổi chủ đề. Sửa ở Quản trị web › Khối uy tín & hỏi đáp › Hỏi đáp: ô *Tên các chủ đề* (`sections.hoi-dap.groupNames`, dòng 1 = chủ đề 1) và ô *Chủ đề* của từng câu (`g`, cả câu riêng VSTEP, APTIS ở Trang › VSTEP/APTIS). Câu chưa chọn hoặc chọn chủ đề đã xóa thì vào chủ đề đầu (admin ghi rõ "Chủ đề N không còn"); chủ đề không có câu thì ẩn (admin ghi "chưa có câu, đang ẩn"); chỉ còn 1 chủ đề có câu thì hiện danh sách thường. Landing quảng cáo giữ 4 đến 5 câu nên không chia. Bản nháp, bản xuất bản cũ trong database (lưu trước khi có chủ đề) được máy chủ tự bổ sung `groupNames` và `g` theo `src/noi-dung.json` (khớp theo nội dung câu hỏi) khi Quản trị web đọc, khi xuất bản và khi workflow lấy bản về (`server/nang-cap-noi-dung.js`, dùng trong `server/app.js` và `scripts/lay-noi-dung.js`), nên xuất bản bản cũ không làm Hỏi đáp quay lại danh sách dài. Đã có ô (kể cả để trống có chủ ý) thì giữ nguyên. Sau này thêm trường mới vào nội dung thì bổ sung vào file này theo cùng cách. `scripts/api-test.js` có lượt kiểm tra.
- **Uy tín trung tâm** (khối Đăng ký tư vấn): thay cho danh sách 5 cơ sở, nói rõ đứng sau app là trung tâm IELTS The Tutors và dẫn tới website trung tâm. Địa chỉ các cơ sở vẫn nằm trong dữ liệu cấu trúc cho Google (SEO địa phương), không hiện trên trang.

## Nguyên tắc nội dung

**Giọng văn và tên thương hiệu:** xem [`docs/giong-van.md`](docs/giong-van.md) (viết tự nhiên, trả lời trước, có chừng mực, không thúc ép, xưng "bạn"; tên thương hiệu của app, web là **The Tutors**; câu nói về nguồn gốc nội dung như "đội ngũ giáo viên IELTS The Tutors biên soạn" là cố ý, giữ nguyên). Landing Đăng ký nhanh: ba dòng uy tín dưới khối Học trên app sửa được ở Quản trị web (`landings.<i>.trustItems`, 17/12/2026).

Rút ra từ bản đánh giá landing cũ:

- Chỉ nói tính năng **app đang có thật**. Không hứa khóa C1, giáo viên chấm bài, cam kết đậu hay “trọn đời”. Mentor chỉ nói đúng như app bán: hỏi bài và chữa bài ngắn, có trong gói Trọn bộ + Mentor (tháng Mentor bắt đầu khi học viên bấm Bắt đầu Mentor); Trọn bộ tặng 1 buổi Mentor định hướng.
- Viết, Nói trong app là **tự đánh giá**; câu hỏi gửi giáo viên chưa đi tới đâu nên không quảng cáo tính năng Hỏi giáo viên.
- Nhà tiên tri (tỷ lệ đậu) luôn ghi là ước tính để tham khảo.
- Không dùng logo của đơn vị tổ chức thi. Chân trang ghi rõ trung tâm không phải đơn vị tổ chức thi, đề trong app không phải đề chính thức.
- App chưa có thanh toán thật nên mọi nút đăng ký dẫn tới **Zalo / hotline** của trung tâm; nút “xem thử” mở đúng trang khóa trong app.
- **Mọi khối trên trang phải giúp người xem quyết định**, không dư mà không thiếu. Đã bỏ khối “12 dạng câu hỏi” (tên dạng câu là chữ của người soạn đề) và 2 thẻ tiện ích trùng ý; module mua thêm đặt sau Học phí để không chen trước giá chính. Thêm khối mới thì tự hỏi: người lần đầu xem có cần nó để quyết định không.
- Nhãn, tiêu đề nói với người học ("Khi bạn cần", "Học viên nói gì"), không tự khen kiểu "Điểm khác biệt", "Uy tín", "tốt nhất".
- Gọi thống nhất là **Luyện thi VSTEP**, **Luyện thi APTIS** (không dùng lẫn “ôn thi”).
- **Khối Mentor (16/12/2026, sửa lại cùng ngày):** minh họa là **ảnh chụp thật trang Hỏi Mentor của app** (`assets/img/app/dien-thoai/hoi-mentor.webp`, có bản máy tính), không còn hình gọi video dựng bằng HTML (đã bỏ `.mc`, `mentorCard.callTitle/callName/callNote/callFix`). Đổi ảnh, mô tả ảnh ở Quản trị web › Khối giới thiệu app › Học từng bước, Mentor (`mentorCard.img`, `mentorCard.alt`; ô chọn ảnh có thêm Hỏi Mentor, Sổ tay). `scripts/sync-from-app.js` chụp ảnh này ở bản demo của app: giờ Việt Nam 10:05 (trong giờ gặp), mỗi phòng một Mentor mẫu vào trực, tên trung tính "Mentor", hàng trống (xếp hàng là vào ngay); sai trạng thái thì script báo lỗi. Phía học viên không nhắc tên Zoom (nói "xếp hàng gọi video với Mentor ngay trong app") và không dùng "giờ trực/ca trực" (nói "giờ gặp Mentor"). Lời giới thiệu ghi Mentor bắt đầu từ tháng 1/2027 (theo docs/07 của app): tới lúc đó thì xóa vế này trong Quản trị web. Ô giá Trọn bộ + Mentor dùng nền nhạt, viền thường (không viền màu). Trên điện thoại khối Mentor không có nhãn nổi.
- **Nhãn nổi quanh ảnh app (16/12/2026):** nhãn góc và câu bé nói không được đè lên ảnh app. Từ 641px khung điện thoại, khung máy tính chừa 86px trên, dưới cho nhãn; câu bé nói ở góc còn trống (`DECOR` trong `scripts/render.js`, không còn vị trí giữa cạnh `ml`/`mr` cho khối tính năng); điện thoại ẩn câu bé nói ở khung điện thoại.
- **Ảnh APTIS (16/12/2026):** từ khi app chỉ hiện kỳ thi học viên đã mua, script chụp không chọn được APTIS nên ảnh Luyện tập, Thi thử APTIS trùng byte ảnh VSTEP. Script giờ cho học viên mẫu có thêm khóa APTIS B1 rồi bấm nút APTIS; không bấm được hoặc ảnh 2 kỳ thi giống nhau thì DỪNG (lỗi), không chụp nhầm. Ảnh chụp và clip cũng ẩn bánh răng Quản trị trên thanh trên cùng của app (`.adm-menu`, `.chip-adm`).
- **Điện thoại gọn hơn (16/12/2026):** mỗi khối có ô *Trên điện thoại* ở Quản trị web (`sections.<khối>.mobile`): Hiện đầy đủ / Thu gọn (chỉ nhãn + tiêu đề + nút "Xem thêm", chữ nút ở Cài đặt chung `settings.mobileMore`) / Ẩn; Tính năng chi tiết có thêm *Thẻ vuốt ngang* (mỗi tính năng một thẻ, bỏ dòng đánh dấu và chú thích nổi). Mặc định thu gọn: Học từng bước, 4 khó khăn, Bên trong app, Lập lộ trình, Mentor, Tiện ích, Bạn đồng hành, Cấu trúc đề, Quy đổi điểm, Module; Tính năng chi tiết vuốt ngang. Bấm link (menu, thẻ 4 khó khăn) tới chỗ nằm trong khối thu gọn thì khối tự mở. Máy tính (trên 760px) luôn hiện đầy đủ. Độ dài trên điện thoại: trang chủ 14,8 → 11,7 màn, VSTEP 30,6 → 15,8 màn, APTIS 29,5 → 15,6 màn.
- **Màn đầu không trống (16/12/2026):** khối ngay sau dải số liệu có khoảng trên nhỏ hơn (`.hero-band+.wrap+.sec`) để tiêu đề mục kế tiếp ló ra ở cuối màn đầu; phần `.rv` đã nằm trong màn hình lúc vừa tải thì hiện luôn, không chờ cuộn.
- **Lời văn tự nhiên (viết lại 16/12/2026):** viết như người Việt nói, giống các web luyện thi phổ biến: tiêu đề ngắn, hỏi thẳng hoặc nói lợi ích ("Học 1 khóa hay trọn lộ trình?", "Điểm 4 kỹ năng của bạn đạt bậc mấy?"). Tránh câu ép vần, cụm dịch máy ("cho chắc phần", "gỡ rõ ràng", "Bốn chuyện", "Đứng sau app", "gửi câu hỏi bằng chữ", "mỗi lượt", "không áp gia hạn"). Số đếm viết bằng số (4 khó khăn, 5 phần). Dùng "nhắn tin hỏi Mentor", "lần gặp", "thời hạn", "bù phần chênh lệch", "đề thi thử". Chữ sửa ở Quản trị web như cũ (`src/noi-dung.json`); câu dự phòng trong `scripts/render.js` chỉ hiện khi ô admin để trống.
- Lời giới thiệu khóa trên web viết riêng, không chép câu giới thiệu trong app (trong app còn câu “chữa 1-1”, “đề mẫu chính thức của Hội đồng Anh”). Ảnh chụp cũng tránh trang chi tiết khóa vì lý do này.

## Thiết kế

**Không viền màu để nhấn (16/12/2026):** thẻ nổi bật (khóa nên chọn, gói Nên chọn, Gói gợi ý, dòng tổng popup, module, Mentor, thanh Early bird) nhấn bằng nền nhạt `var(--acT)` và nhãn chữ, không dùng viền hay vạch màu. Viền màu chỉ còn ở ô nhập đang gõ, ô báo lỗi và nút lựa chọn đang chọn (giống app).

**Sidebar Quản trị web (16/12/2026):** cùng kiểu app học viên và admin app: logo, cỡ dòng, bo góc, line icon, màu mục đang chọn. Sửa kiểu ở một chỗ thì sửa cả ba để giữ đồng bộ.

Đồng bộ với app: font Lexend, nền `#F2F3F6`, thẻ trắng bo 16px, nút `.btn.b-r` nền nhạt viền màu nhấn, thanh chọn dạng viên `.sh-seg`, nhãn `.tag`, lời bé `.bd-bub`, line icon nét 2 của app, khối đầu trang (`.hero-band`) và chân trang tràn hết bề ngang màn hình, nền nhạt theo màu bé, nội dung vẫn canh theo khung giữa; khung chào có họa tiết theo bé. Menu: VSTEP, APTIS là trang riêng; Lập lộ trình, Học phí, Hỏi đáp là mục nhảy tới khối trên trang đang xem, ngăn bằng một vạch (điện thoại có nhãn nhóm, sửa ở Quản trị web › Cài đặt › Menu và chân trang). Chọn bé ở mục Bạn đồng hành thì màu nhấn cả trang đổi theo bé (giống app, lưu ở `localStorage['itts-web-bd']`). Góc phải mọi trang có nút liên hệ nổi hình bé mặc định (Quản trị web › Cài đặt › Bé và giao diện, đổi theo nếu người xem chọn bé khác ở mục Bạn đồng hành) kèm nhãn ngắn và chấm xanh; nút chính dạng viên bo tròn, bóng mềm. Bấm mở bảng gồm Đăng ký (mở popup), Zalo, Messenger, Gọi; nút tự ẩn khi người xem đang ở form đăng ký cuối trang. Kênh và chữ sửa ở Quản trị web › Cài đặt › Menu và chân trang.

## SEO và quảng cáo

Đã có:

- HTML dựng sẵn, đọc được khi tắt JavaScript; mỗi trang một `title`, `description`, `canonical`, một `h1`, đường dẫn tiếng Việt không dấu.
- Dữ liệu cấu trúc schema.org: `EducationalOrganization` (các cơ sở, hotline), `WebSite`, `Course` cho từng khóa kèm giá, `FAQPage`, `BreadcrumbList`.
- Open Graph + ảnh chia sẻ riêng từng trang (`assets/img/og-*.jpg`), `sitemap.xml`, `robots.txt`, trang 404 `noindex`.
- Ảnh webp có sẵn kích thước, tải lười ngoài màn hình đầu; font `display=swap`; không thư viện JS.
- **Tài khoản máy Google** (17/12/2026): `web-bot@thetutors-web.iam.gserviceaccount.com`, khóa JSON ở secret `GOOGLE_SA_KEY` (không bao giờ đưa vào repo). Workflow chạy tay **Google: Search Console, GA4, GTM** (`.github/workflows/google.yml`, mã `scripts/google-bot.js`, tự ký JWT, không thư viện): `kiem-tra` (vào được API nào, có quyền thuộc tính nào), `lay-ma` (xin mã thẻ meta để tài khoản máy tự xác minh làm chủ Search Console), `xac-minh`, `gui-sitemap`. Repo công khai nên script chỉ in có/không và mã lỗi, không in khóa, token, email, mã tài khoản. Ô mã xác minh Google trong Quản trị web nhận nhiều mã (cách nhau dấu phẩy): mã của anh và mã của tài khoản máy cùng gắn.
- **Google Tag Manager** (17/12/2026, mã `GTM-PDNMTF9N`): Quản trị web › Cài đặt › Đo lường quảng cáo › ô Google Tag Manager. Gắn đoạn mã chuẩn của GTM ở `<head>` và khung `noscript` ngay sau `<body>` trên mọi trang công khai, landing và 404; không gắn khung xem trước trong Quản trị web và trang quản trị. `site.js` đẩy sự kiện vào `dataLayer`: `generate_lead`, `contact`, `select_content`, `try_demo` kèm `method`, `channel`, `landing`, UTM. Bảng đầy đủ, thẻ và trigger trong GTM, cách kiểm: **docs/do-luong.md**. Danh sách sự kiện, tham số dùng chung ở `src/do-luong.json`; đổi nút, form, sự kiện thì sửa file này (kiểm tự động `scripts/kiem-tra-do-luong.js`, GTM tự xuất bản lại khi đẩy `main`). GA4 `G-NHVF5JDW84` chạy trong GTM, ô GA4 riêng để trống để khỏi đếm hai lần. CSP trong `vercel.json` đã cho phép googletagmanager.com.
- Mã xác minh **Google Search Console** và **Bing Webmaster**: Quản trị web › Cài đặt › Đo lường quảng cáo › Xác minh với Google, Bing (dán nguyên dòng thẻ HTML hoặc chỉ mã; trang tự gắn `google-site-verification`, `msvalidate.01`). Google chọn loại "Tiền tố URL"; loại "Miền" phải xác minh bằng bản ghi TXT ở PA Việt Nam.
- `og:image:alt` mỗi trang; trang 404 `noindex`, không có canonical.
- **Ảnh chia sẻ và schema (17/12/2026):** `og:image` có `?v=` theo nội dung ảnh (đổi ảnh thì Facebook, Zalo lấy ảnh mới), thêm `og:image:type`, `twitter:title/description/image`. Mỗi landing có ảnh riêng `og-lan-<đường dẫn>.jpg` (xem mục Khung chia sẻ link bên dưới). Schema: thêm `WebPage` mỗi trang (kèm ảnh chính, breadcrumb), `ContactPoint` và `areaServed` cho tổ chức; `Course` có đường dẫn riêng từng khóa (`#khoa-<mã khóa>`, thẻ khóa có id tương ứng), `Offer` ghi `category: Paid`, tên gói, `availability`. Lưu ý: Google đã ngừng hiện kết quả nổi bật cho Course (từ 2025) và FAQ chỉ hiện cho trang chính phủ, y tế; schema vẫn giữ vì đúng chuẩn, giúp Google và công cụ AI hiểu trang.
- **Khung chia sẻ link (17/12/2026, làm lại theo góp ý của anh):** khi dán link lên Facebook, Zalo, Messenger, người xem chủ yếu lướt feed trên điện thoại (ảnh còn 360–500px ngang, Facebook hay ẩn mô tả), nên ảnh và tiêu đề phải tự nói đủ một ý. Mỗi trang (trang chủ, VSTEP, APTIS, từng landing) có:
  - **Tiêu đề, mô tả chia sẻ riêng** (`shareTitle` ≤ 60 ký tự, `shareDesc` ≤ 110) cho `og:title`, `og:description`, `twitter:*`; để trống thì dùng tiêu đề, mô tả SEO (`seoTitle`, `seoDesc` vẫn là của Google và tab trình duyệt). Landing để trống ô nào thì lấy chữ mặc định theo mẫu (`LAN_DEF` trong `render.js`), viết theo góc quảng cáo của mẫu.
  - **Ảnh tự tạo 1200 × 630** từ `ogTag` (nhãn nhỏ), `ogH` (chữ lớn, `*nhấn*`), `ogSub` (tối đa 3 ý ngắn, ngăn bằng ·), `ogShot`/`ogShot2` (ảnh chụp thật màn điện thoại của app), logo The Tutors, bé Cam. Kiểu ảnh chung mọi trang `settings.ogLook`: `b` nền đỏ thương hiệu (đang dùng, người duyệt độc lập chọn vì nổi nhất trong feed), `a` nền sáng, `c` nền xám hai điện thoại. Chữ lớn tự thu cỡ 76 → 50px, tối đa 3 dòng.
  - Bố cục ảnh: `render.ogHtml` trong `scripts/render.js`, dùng chung cho `scripts/og-image.js` (chụp ra `assets/img/og-*.jpg`, bỏ ảnh landing đã xóa) và ô **Xem trước ảnh chia sẻ** trong Quản trị web (vẽ ngay theo chữ đang sửa). Danh sách ảnh cần dựng: `render(...).og`. Workflow `dong-bo-app.yml` chạy `og-image.js` ở mọi lượt dựng (kể cả khi xuất bản từ Quản trị web), trước `build.js`. So sánh 3 kiểu: `node scripts/og-image.js --thu thu-muc`.
  - Quản trị web: Trang chủ / Trang VSTEP / Trang APTIS › thẻ **Chia sẻ link …**; từng landing › thẻ **Chia sẻ link landing**. Tải ảnh riêng (`ogImage`) thì ảnh đó thay ảnh tự tạo.
  - Landing quảng cáo: `noindex,follow` + canonical về chính nó (nội dung trùng ý trang chủ, VSTEP, APTIS và chỉ dành cho người đến từ quảng cáo, nên không để Google xếp hạng thay trang chính); robots.txt không chặn để Google đọc được `noindex` và Facebook, Zalo vẫn lấy được ảnh, tiêu đề (đã thử 17/12/2026 với user agent `facebookexternalhit`, `Zalo`: trang và ảnh đều 200, ảnh 1200 × 630). Đổi tiêu đề lớn của landing thì sửa luôn tiêu đề chia sẻ và chữ trên ảnh ở thẻ Chia sẻ link landing cho khớp.
  - Sau khi đăng: mở Facebook Sharing Debugger (developers.facebook.com/tools/debug), dán từng link, bấm **Scrape Again** để Facebook bỏ bản cũ đã lưu.
- **Sitemap tự lập:** mỗi lần dựng, mọi trang `…/index.html` không có `noindex` tự vào sitemap (trang mới thêm cũng vậy); landing quảng cáo, 404, trang quản trị tự bị loại; danh sách bỏ riêng `SITEMAP_SKIP` trong `render.js` (hiện là chính sách bảo mật). `lastmod` là ngày nội dung trang thật sự đổi: `build.js` so dấu nội dung từng trang với `src/sitemap-ngay.json` (workflow tự lưu file này). `robots.txt`: cho đọc tất cả, chặn `/api/`, trỏ sitemap; không ghi đường dẫn quản trị (bí mật). Landing không chặn trong robots để Google đọc được thẻ `noindex`.

### Tốc độ (16/12/2026)

Đo Lighthouse trên web thật trước khi tối ưu (điện thoại, mạng 4G giả lập): trang chủ 96 điểm, LCP 2,4 giây; VSTEP 89, LCP 3,4 giây; APTIS 82, LCP 4,1 giây. Máy tính 98–99. Số đo sau tối ưu ghi ở báo cáo của thread.

- **Phông Lexend tự lưu** ở `assets/fonts/` (bản variable 100–900, 3 tệp theo bảng chữ: latin, latin-ext, vietnamese; giấy phép `assets/fonts/OFL.txt`), khai báo `@font-face` đầu `assets/css/site.css` và `assets/admin/web-admin.css`, tải trước (`preload`) tệp latin và vietnamese. Không còn gọi Google Fonts (bớt một vòng chặn hiển thị ~0,7–0,9 giây trên điện thoại, không gửi IP người xem sang Google). **Thay phông thì đặt tên tệp mới**, vì tệp phông được lưu đệm 1 năm.
- **Số phiên bản theo nội dung**: `scripts/build.js` tính sha1 (8 ký tự) của từng tệp css, js, ảnh app, clip và truyền cho `render.js` (`env.hashes`, cả khung xem trước Quản trị web qua `quan-tri/du-lieu.js`). Tệp không đổi thì địa chỉ `?v=` không đổi, nên lần dựng mới (đồng bộ app mỗi sáng, xuất bản) không làm người xem tải lại mọi thứ.
- **Cache** (`vercel.json`): `assets/css|js|video|fonts` và `assets/img/app` lưu 1 năm `immutable` (mọi chỗ gọi đều có `?v=` theo nội dung); ảnh khác trong `assets/img` (logo, favicon, ảnh chia sẻ) 1 ngày + dùng tạm bản cũ 7 ngày; `sitemap.xml`, `robots.txt` 1 giờ; HTML và `/api` giữ như cũ (không lưu đệm). GitHub Pages không đọc `vercel.json`, chỉ khác thời gian lưu đệm.
- **Ảnh điện thoại bản 300px** (`-300.webp`, cạnh `-480`): ảnh điện thoại trên web chỉ rộng 96–230px. Ảnh tải lười dùng `sizes="auto, …"` để trình duyệt chọn theo bề rộng thật; ảnh điện thoại ở màn đầu không còn `fetchpriority="high"` (chỉ ảnh máy tính màn đầu, là phần tử LCP). `scripts/sync-from-app.js` tự tạo bản 300 khi chụp lại.
- **Ảnh chờ clip**: HTML gắn sẵn bản nhỏ (`-300` clip điện thoại, `-640` clip máy tính, `scripts/record-clips.js` tự tạo), `site.js` đổi lên bản lớn khi clip hiện to trên màn nét. Clip chỉ tự chạy sau khi trang tải xong để không giành mạng với màn đầu.
- Phần thu gọn mã (minify), header bảo mật: do thread bảo mật làm, xem mục của thread đó.
- Nút liên hệ / mở app có `data-track`: khi điền mã trong `analytics`, trang tự ghi sự kiện `generate_lead` (GA4), chuyển đổi Google Ads, `Contact` (Meta, TikTok). Tham số `utm_*`, `gclid`, `fbclid` được giữ khi mở app.

- **Kiểm tự động (17/12/2026):** `scripts/kiem-tra-seo.js` (kiem-tra.js gọi, CI chạy mỗi lần dựng) chặn khi trang thiếu title, description, og, twitter, canonical sai, ảnh chia sẻ không đúng 1200×630 hoặc `?v=` lệch file, landing thiếu ảnh riêng hay mất noindex, sitemap lệch, số điện thoại / Zalo / email khác liên hệ app, nút liên hệ / mở app thiếu `data-track`. Phần phải xem tận mắt (ảnh chia sẻ, Sharing Debugger sau khi đăng): `docs/checklist-dong-bo.md`.

Việc cần làm để SEO tốt hơn:

1. **Tên miền riêng** `thetutors.edu.vn`: đã gắn (16/12/2026), xem mục dưới. Canonical, sitemap, robots đã trỏ về tên miền này.
2. **Google Search Console (17/12/2026):** đã gắn mã xác minh (thuộc tính Tiền tố URL, mã `okEop2xJhUI0JfK2D-E-HiSo6kZ8EdkxyFkSp9iXE8g`, ở Quản trị web › Cài đặt › Đo lường quảng cáo › Xác minh với Google, Bing; đừng xóa ô này, xóa là Google mất xác minh) để anh tự bấm Xác minh. **Anh đồng ý gửi (17/12/2026), dev làm sau khi xác minh:** gửi `https://thetutors.edu.vn/sitemap.xml` ở mục Sơ đồ trang web của Search Console, xin lập chỉ mục các trang chính. Sitemap đã rà (17/12/2026, nay tự lập, xem trên), hiện **giữ**: trang chủ, `/vstep/`, `/aptis/`. **Bỏ**: `/chinh-sach-bao-mat/` (vẫn cho Google đọc, không đẩy), 5 landing quảng cáo `/landing/v1–v5/` (noindex, tránh tranh từ khóa với trang chính), trang 404 (noindex), trang quản trị (đường dẫn bí mật), `/api/` (robots.txt chặn). Không ghi lastmod, priority. Thêm trang mới muốn lên Google (vd Cẩm nang) thì thêm vào danh sách trong `scripts/render.js` (tìm `sitemap.xml`).
3. Khi chạy quảng cáo có gắn mã đo lường, kiểm tra lại mục 1 của Chính sách bảo mật (trang tự ghi tên công cụ đang dùng).

## Tên miền riêng

Web chạy ở **https://thetutors.edu.vn/**, đặt trên **Vercel** (dev dựng 16/12/2026). Tên miền quản lý ở **PA Việt Nam** (máy chủ tên `ns1.pavietnam.vn`). Tên miền trong trang (canonical, sitemap, robots, ảnh chia sẻ, dữ liệu cấu trúc, file `CNAME`) lấy từ **một chỗ**: ô Tên miền trong Quản trị web › Cài đặt › Liên kết và form (`settings.domain`, hiện là `thetutors.edu.vn`).

1. **DNS ở PA Việt Nam** (xong 17/12/2026): `@` bản ghi **A** `216.150.1.1` (Vercel), `www` **CNAME** → `cname.vercel-dns.com`. Không thêm bản ghi `127.0.0.1`.
   - `www.thetutors.edu.vn` **chuyển hướng 308 cả trang về `thetutors.edu.vn`** (anh chốt 16/12/2026), bằng 2 luật đầu trong `redirects` của `vercel.json` (`/` và `/(.*)` theo host www). Phải chuyển hướng cả trang: nếu trang hiện ở www mà chỉ file CSS, JS bị chuyển sang tên chính thì CSP (`style-src 'self'`) chặn, trang vỡ thành chữ trơn (lỗi 17/12/2026).
   - Workflow **Kiểm tra tên miền** (`.github/workflows/kiem-tra-ten-mien.yml`) chạy mỗi 3 giờ: in bản ghi DNS của `@` và `www`, mở trang chủ và mọi file CSS, JS của trang (không mở được thì báo đỏ), báo vàng nếu có `127.0.0.1` hoặc `www` chưa chuyển hướng.
2. **Google:** đã xác minh bằng thẻ HTML (thuộc tính Tiền tố URL, mã ở Quản trị web, 17/12/2026); gửi sitemap là việc tồn, xem mục SEO. Địa chỉ github.io vẫn chạy làm bản dự phòng; canonical trỏ về thetutors.edu.vn nên Google tính cho tên miền chính.
3. **Quảng cáo:** đổi link đích trong Google Ads, Meta, TikTok sang tên miền mới; xác minh tên miền trong Meta Business nếu chạy Pixel.

## Triển khai tự động (CI/CD)

Mỗi lần có commit vào `main` (người sửa code, Quản trị web xuất bản, hoặc lượt đồng bộ với app mỗi sáng), workflow `.github/workflows/dong-bo-app.yml` tự:

1. dựng trang (`scripts/build.js`),
2. kiểm tra mọi trang và khung xem trước Quản trị web (`scripts/kiem-tra.js`); **lỗi thì dừng, không đăng gì**,
3. đăng lên **thetutors.edu.vn** bằng Vercel CLI (`vercel pull` → `vercel build --prod` theo `vercel.json` → `vercel deploy --prebuilt --prod`),
4. mở thử trang chủ, VSTEP, APTIS, chính sách, sitemap, robots trên tên miền thật, phải trả 200,
5. đăng bản dự phòng lên GitHub Pages.

Từ 16/12/2026 workflow còn: lấy bản Quản trị web vừa xuất bản (database) về `src/noi-dung.json` và lưu vào main trước khi dựng; kiểm thử máy chủ API trên Postgres tạm (`scripts/api-test.js`, không đụng database thật); tạo/cập nhật bảng trong database thật (`server/migrate.js`, chỉ thêm); chép secret `URL_DATABASE` sang biến môi trường của project Vercel; sau khi đăng, mở `/api/health` phải thấy `"db":true`, rồi ghi bản nội dung "đã lên web". Workflow `xuat-ban.yml` chạy mỗi 10 phút, chỉ gọi `dong-bo-app.yml` khi có bản xuất bản mới.

**Bền lâu, ít đụng (17/12/2026, xem `docs/bao-tri.md`):** phiên bản thư viện và công cụ khóa cứng, cài bằng `npm ci`, không tự cập nhật; lượt đồng bộ mỗi sáng mà app và nội dung không đổi thì **không dựng, không đăng lại**. Workflow **Sức khỏe web** (`suc-khoe-web.yml`) mỗi sáng 7:30 kiểm web, form, đăng nhập, database, sao lưu, Node trên Vercel và ghi báo cáo vào issue "Sức khỏe web (tự động)".

Theo dõi ở tab **Actions** của repo. Lượt chạy đỏ thì GitHub gửi mail cho người đẩy commit; trang trên mạng giữ nguyên bản trước.

**Cài một lần** (repo › Settings › Secrets and variables › Actions › New repository secret):

| Secret | Lấy ở đâu |
|---|---|
| `VERCEL_TOKEN` | vercel.com › Account Settings › Tokens › Create (phạm vi: team chứa project) |
| `VERCEL_ORG_ID` (không bắt buộc, thiếu thì workflow tự hỏi Vercel) | file `.vercel/project.json` trên máy đã chạy `vercel link` (khóa `orgId`), hoặc Vercel › Team Settings › Team ID |
| `VERCEL_PROJECT_ID` | cùng file đó (khóa `projectId`), hoặc Vercel › Project › Settings › Project ID |
| `URL_DATABASE` | chuỗi kết nối Postgres (Vercel › Storage › database của project › `.env.local`, khóa `POSTGRES_URL` hoặc `DATABASE_URL`) |

Chưa có `VERCEL_TOKEN` và `VERCEL_PROJECT_ID` thì bước Vercel tự bỏ qua (có dòng nhắc trong Actions), chỉ GitHub Pages được cập nhật.

**Không đưa tay bằng `vercel --prod` từ máy cá nhân nữa**: bản đưa tay không qua kiểm tra và sẽ bị lượt đẩy sau đè. Nếu project Vercel có nối Git (Settings › Git), có thể để nguyên hoặc tắt; nối Git thì Vercel đăng cả khi kiểm tra lỗi, nên nên tắt để chỉ workflow đăng.

Lượt đăng thật đầu tiên qua CI: 16/12/2026 (commit `test - deploy`, thử theo yêu cầu anh).

**Quay lại bản trước:** Vercel › Project › Deployments › chọn bản cũ › **Promote to Production** (tức thì), rồi sửa lỗi trên `main`.

**Nhãn nhỏ trên tiêu đề khối** (`.eyebrow`) dạng viên nền nhạt có chấm màu, cỡ 13,5px để dễ thấy. Thanh trên của Quản trị web có nút **Xem web** mở trang chủ ở thẻ mới.

**Thanh cuộn** theo quy chuẩn app: mảnh 4px màu nhấn của bé, nền trong suốt (trang dày 8px); hộp thoại (popup đăng ký) ẩn thanh cuộn như app. Quản trị web dùng cùng kiểu.

**Cách bán (anh chốt 15/12/2026, giống app):** Học phí có 3 thẻ *Khóa lẻ* (490.000đ / 6 tháng hoặc 790.000đ / 12 tháng, cũng là giá gia hạn), *Trọn bộ* (nổi bật "Nên chọn", 1.290.000đ / 12 tháng, mở cả lộ trình của kỳ thi, tặng 1 buổi Mentor định hướng + 1 module), *Trọn bộ + Mentor 3 tháng* (1.990.000đ) và nút *Chưa chắc, cần tư vấn*. Đổi khóa trong 7 ngày nếu chưa học quá 3 buổi, không hoàn tiền; đã có Khóa lẻ thì nâng lên Trọn bộ chỉ trả chênh lệch. Mentor lẻ, module, chấm Mock bán trong app, không đưa lên web (khối Module đang tắt; khối Mentor là khối giới thiệu, điểm nhấn gói Trọn bộ + Mentor).

**Popup đăng ký (3 câu hỏi như app):** 1) Bạn thi gì  2) Một khóa / Cả lộ trình (Nên chọn) / Chưa chắc  3) Một khóa: chọn khóa + thời hạn; Cả lộ trình: có thêm Mentor 3 tháng không. Các phần trả lời đặt chồng trong cùng ô `.lp-slot` nên khung **không đổi chiều cao** khi đổi lựa chọn (đã đo bằng Playwright). Dòng tổng luôn hiện (tên gói, giá, giá Early bird gạch giá thường). `data-pop`: trống = tư vấn, `le`/`6`/`12` = Khóa lẻ, `full` = Trọn bộ, `fullm` hoặc `mentor` = Trọn bộ + Mentor; `data-exam`, `data-course` chọn sẵn. Lập lộ trình gợi ý Trọn bộ khi lộ trình từ 2 khóa, Khóa lẻ đủ hạn khi 1 khóa, nút gửi mở popup chọn sẵn đúng gói. Chữ sửa ở Quản trị web › Khối giá & đăng ký › Popup & form đăng ký.

**Sửa theo audit vòng 2 (15/12/2026):**
- *Nâng cấp trong Early bird* (anh chốt): đã có khóa lẻ, còn hạn hay hết hạn, nâng lên Trọn bộ trong giờ Early bird thì trả giá như người mới. Trong giờ Early bird, các câu "chỉ trả phần chênh lệch" (ghi chú Học phí, ghi chú Cả lộ trình trong popup) được thay bằng câu `earlyWeb.upNote`. Popup có ô "Tôi đã có khóa lẻ của kỳ thi này"; tích thì tin gửi trung tâm ghi "Đã có khóa lẻ, muốn nâng lên Trọn bộ", ngoài giờ Early bird thì dòng tổng ghi `leadPop.ownCart`.
- *Giữ giá*: trong giờ Early bird popup hiện câu `earlyWeb.hold`; tin gửi ghi giờ gửi và "trong giờ Early bird, giữ giá".
- *Popup*: dòng tổng và nút Gửi ghim ở đáy khung (`.lp-foot`, sticky), luôn thấy giá và nút. Câu 1 có "Chưa biết" (trang chủ mở popup mặc định là Chưa biết, không tự chọn VSTEP B1; chọn gói mà chưa chọn kỳ thi thì nhắc). Phần "Chưa chắc" có ô Dự kiến thi khi nào (theo `leadForm.whenOptions`, Lập lộ trình chọn sẵn) và 3 ý `leadPop.tvPoints`. Nút chọn thời hạn, Mentor hiện giá Early bird. Lựa chọn được giữ khi đóng mở lại; nút chung "Đăng ký tư vấn" không xóa lựa chọn đã có. Khách đến từ `utm_campaign` có tên khóa (vd `vstep-b1`, `aptis_b2`, hoặc `b1` trên trang kỳ thi) thì chọn sẵn Khóa lẻ khóa đó. Gửi lại đúng nội dung vừa gửi thì báo `leadPop.sentAgain` (nhớ trong phiên). Chưa tích đồng ý thì tô đỏ ô.
- *Zalo*: chỉ báo "Đã chép nội dung đăng ký" khi chép được thật; không chép được thì tiêu đề đổi thành "Bạn chép đoạn tin dưới đây rồi dán vào Zalo".
- *Thanh Early bird trên điện thoại*: 2 hàng, luôn nằm trong màn (đã đo 338 và 390px), câu ngắn `earlyWeb.short`, nút `earlyWeb.barBtn` "Nhận ưu đãi".
- *Giá nhất quán*: Lập lộ trình chỉ nói "rẻ hơn mua khóa lẻ" khi đúng và không có Early bird; ngày thi đã qua thì ẩn gói gợi ý; gói gợi ý có nhãn Early bird. Đầu trang "Học phí từ …/tháng" đổi thành câu Early bird trong giờ ưu đãi. Thẻ Học phí có chữ Early bird cạnh đồng hồ; thẻ Khóa lẻ hiện "6 hay 12 tháng đều cùng giá ưu đãi" (`sections.hoc-phi.leEbSub`). "Gia hạn đúng giá này" đổi thành "Gia hạn theo giá thường khi hết hạn". "Học trên điện thoại và máy tính" đổi thành "hoặc".
- *Trang kỳ thi*: dải giá ngắn dưới các khóa (`.price-strip`, nút xuống Học phí), người đọc lướt thấy giá ở khoảng màn thứ 5 trên điện thoại thay vì màn 23.
- *Trọn bộ + Mentor trong Early bird*: giá gói trừ đúng phần Trọn bộ được giảm (giống `A.earlyBundle` của app; hiện 1.990.000đ − 1.290.000đ = 700.000đ), áp ở thẻ Học phí, khối Mentor, popup.
- ~~Còn chờ anh: dán link Google Sheet~~ Từ 16/12/2026 lead lưu vào database của web, không cần Sheet.

**Số liên hệ (15/12/2026):** Hotline 0907 345 178 lấy từ app (`CONTACT.hotline`). Zalo riêng 0359 253 864 đặt ở Quản trị web › Cài đặt › Liên kết và form (`settings.zaloPhone`, trống thì dùng hotline); link Zalo `settings.zalo` dùng `{zalo}`. Khối Liên hệ tách Hotline và Zalo thành 2 dòng; chân trang, nút liên hệ nổi, chính sách bảo mật hiện đúng số Zalo.

**Fanpage, bản nháp admin (15/12/2026):** `settings.fanpages` (Cài đặt › Liên kết, mỗi dòng một link) hiện ở chân trang và trong `sameAs` cho Google; trống thì dùng Facebook trong app. Bản nháp admin giờ lưu kèm bản gốc lúc soạn (`B`): mở lại admin sau khi web đổi, chỗ chưa sửa trong nháp tự lấy giá trị mới nhất; nháp cũ (không có `B`) thì ô trống lấy giá trị web đang dùng. Trước đây nháp cũ ghi đè cả bản, nên ô Zalo, Nơi nhận form hiện trống.

**Học phí, hỏi đáp chi phí (15/12/2026):** dưới bảng giá có dòng yên tâm `sections.hoc-phi.trust` (dấu tích kiểu đầu trang, sửa ở Quản trị web › Khối giá & đăng ký › Học phí). Hỏi đáp thêm câu "Tổng chi phí học". Biến giá mới dùng được trong mọi chữ: `{le6} {le12} {full} {fullm} {mentorSession} {mentorMonth} {module}`, luôn theo giá trong app. Giá Early bird không tràn khỏi thẻ: `.plan .price` xuống dòng khi thiếu chỗ.

**Giá tự đồng bộ (17/12/2026, anh duyệt):** web không viết tay số giá, số tháng, quà tặng. Mọi chữ dùng biến lấy từ bảng giá app (`src/app-data.json`, sửa ở admin app › Bán hàng › Bảng giá): `{leFrom}` giá từ một khóa (tiêu đề, SEO, chia sẻ Học phí: "từ {leFrom} một khóa"), `{le6}` `{le12}` `{full}` `{fullm}`, `{thangLe}` `{thangLeDai}` `{thangFull}` `{thangMentor}`, `{quaMentor}` `{quaModule}` (dòng "Tặng 0 ..." tự ẩn, vế "và 0 module" tự bỏ), `{perMonth}`. Biến định nghĩa ở `setVars` trong `scripts/render.js`; danh sách cho người soạn ở ô gợi ý biến của Quản trị web. Quy trình đổi giá: docs/03 mục 6 của repo app.

**Ghi rõ giá trả một lần (17/12/2026, anh duyệt):** chữ nhỏ sau giá không còn "/ 6 tháng" trơn (dễ hiểu là trả theo kỳ): Khóa lẻ "/ khóa · học trong 6 tháng" (`sections.hoc-phi.leUnit`), Trọn bộ và Trọn bộ + Mentor "/ cả lộ trình · học trong 12 tháng" (`fullUnit`), dùng chung ở 3 thẻ học phí, dải giá đầu trang, thẻ landing Học phí. Dòng gói dài "hoặc **790.000đ** nếu học trong 12 tháng"; giá quy ra tháng ghi "tương đương khoảng … mỗi tháng học". App sửa cùng chữ (admin app › Chữ giao diện `priceLe`, `priceGoi`). Chữ nhỏ không gãy giữa cụm (`nowrap`), dải giá trên điện thoại cho chữ nhỏ xuống dòng riêng.

**Ký hiệu gợi ý:** nút *Cả lộ trình* trong popup có một dòng nhỏ "★ Gợi ý" màu nhấn nằm trong nút, dưới tên (`small.reco`, ngôi sao chỉ dùng cho chọn gói/giá; sửa ở `leadPop.kindFullTag`, để trống thì là "Gợi ý"; giữ chữ ngắn để điện thoại 320px không xuống 3 dòng). Không dùng huy hiệu tròn hay ngôi sao đè mép nút (bỏ 17/12/2026). Nút đang chọn của mọi thanh `.sh-seg` chỉ đổi nền nhạt và màu chữ, không viền màu (giống app). Nhãn thẻ Trọn bộ ở Học phí là nhãn chữ `.tag` có ngôi sao trước chữ.

**Lý do giảm giá và mã giới thiệu (15/12/2026):** dòng tổng có dòng phụ nói vì sao giảm: *Early bird · còn hh:mm:ss* (đếm ngược chạy theo giây), *Mã ITTS · giảm 1.990.000đ*. Phía trên dòng tổng là hàng *Có mã giới thiệu?* thu gọn, bấm mới mở ô nhập; hàng cao cố định nên mở ô, báo lỗi, áp mã không làm popup nhảy. Mã lấy từ admin app › Bán hàng › Mã giới thiệu (`A.PROMOS`), đồng bộ vào `src/app-data.json` dưới dạng **mã băm** (`promos[].h`, FNV-1a của mã viết hoa) để trang web không lộ mã gốc. Cách tính giống `A.orderCalc` của app: giảm `pct`% trên số tiền sau Early bird rồi trừ thêm `amount`; mã tắt hoặc quá `until` thì báo lỗi như app; đơn đã 0đ vì Early bird thì ghi "mã không giảm thêm". Mã đi kèm trong tin nhắn Zalo / form (cột `promo` trong Google Sheet, nhớ cập nhật lại Apps Script). Web không thu tiền nên mã chỉ để tính giá dự kiến, tư vấn viên áp lại khi kích hoạt. Chữ và các câu báo lỗi sửa ở Quản trị web › Khối giá & đăng ký › Popup & form đăng ký.

**Popup đăng ký (bản 3, khớp hộp "Mua thêm" của app)**: chọn Kỳ thi → Khóa → tab Gói app / Mentor / Module. Đầu mỗi danh sách là "Được tư vấn trước" (viền nét đứt, chữ lấy từ `A.CONSULT` của app qua `consult` trong app-data; sửa riêng cho web ở Quản trị web › Khối giá & đăng ký › Popup & form đăng ký, ô để trống thì dùng chữ app). Chọn tư vấn: ẩn tổng tiền, hiện lời mời + ô câu hỏi, nút "Gửi yêu cầu tư vấn". Chọn gói: "Gói … cho khóa …" + giá, nút gửi kèm giá. Nút trên trang: `data-pop=""` mở tư vấn, `"6"`/`"12"`/id gói mở đúng gói, `"mentor"`, `"mod:<id>"`; `data-exam`, `data-course` chọn sẵn. Lead gửi kèm loại (tư vấn / đăng ký gói), khóa, nút đã bấm và nguồn quảng cáo (UTM, gclid, fbclid giữ suốt phiên). Chỉ gửi form thành công mới tính sự kiện Lead; chép sang Zalo tính là liên hệ.

**Audit vòng 3 (15/12/2026):**
- Số đề hiển thị: `counts` (Quản trị web › Cài đặt › Số liệu hiển thị), mặc định 100+ / 20+ ở trang chủ, mỗi kỳ thi 50+ / 10+. Ô trống thì đếm đề trong app. Số dạng "100+" vẫn chạy hiệu ứng đếm (`data-suffix`).
- Thời lượng buổi: lấy `mins` thật của từng khóa từ app (app 04aee8b). Dải số liệu ghi khoảng min–max theo trang (trang chủ 50–60, APTIS 50–55). `D.minsText` nếu có sẽ thay cho khoảng này.
- Early bird: `earlyWeb.who` (áp cho ai). Web tự thêm giờ kết thúc theo giờ Việt Nam, hiện trên dải (máy tính) và dưới đồng hồ ở thẻ Học phí. Dải máy tính dùng câu ngắn, không cắt chữ.
- Popup: đã có Khóa lẻ mà ngoài giờ Early bird thì dòng tổng ghi "Trả phần chênh lệch" (`leadPop.ownPrice`), không hiện số. Báo lỗi nằm trong thanh ghim. Ô có lỗi tự cuộn ra giữa.
- Ô "Tôi đang là học viên The Tutors" (`leadForm.studentLabel`, để trống để ẩn) có ở cả form và popup. Người tích được ghi vào cột Ghi chú trong Sheet, không cần thêm cột.
- Lập lộ trình: trong giờ Early bird, nếu Trọn bộ không đắt hơn Khóa lẻ thì gợi ý Trọn bộ.
- Chân trang liệt kê khóa theo dữ liệu app. Schema hỏi đáp bỏ ký hiệu liên kết. Messenger dẫn về m.me/thetutorseducation.
- Popup trên điện thoại: khung chi tiết cao theo lựa chọn đang mở (không xếp chồng), dòng mã giới thiệu ẩn ở Chưa chắc, để ô Họ tên, SĐT hiện ngay. Đã có khóa ngoài Early bird: nút Gửi không kèm số.
- Trước ngày ra mắt (`launch`, Quản trị web › Ưu đãi & ra mắt › Ra mắt app): khi bật, đăng ký là giữ chỗ, giữ giá. Web ẩn "Mở app học" (chân trang, khối Đăng ký) và nút cuối phần học thử đổi thành "Đăng ký giữ giá". Câu ra mắt hiện ở popup, dưới bảng giá, trên dải Early bird, thẻ giá và màn hình sau khi gửi. Hỏi đáp có câu "Khi nào tôi được học?", hạn gói tính từ ngày kích hoạt. Tin gửi về Sheet ghi "Early bird giữ giá (gửi lúc …)". Ra mắt rồi thì tắt và sửa câu hỏi đáp đó.
- 15/12: anh bỏ chế độ "giữ chỗ, ra mắt" (`launch.on` = false, code giữ lại). Web lại như app đang chạy: "Học ngay", nút Mở app học, hạn tính từ ngày mua.
- Học từng bước (`guideSteps[].img`): mỗi bước có ảnh chụp thật của app trong khung điện thoại (lộ trình, trang chủ Học tiếp, Sổ tay), cắt phần đầu màn hình. Trên điện thoại ảnh nhỏ nằm bên trái chữ. Đổi ảnh ở Quản trị web › Khối giới thiệu app › Học từng bước, Mentor. Script đồng bộ chụp thêm màn `so-tay`.
- Nút đăng ký giữa trang (`ctas`, Quản trị web › Khối giá & đăng ký › Nút đăng ký giữa trang): sau phần tính năng chi tiết (trang VSTEP, APTIS) và sau bảng quy đổi điểm (VSTEP, mở popup chọn sẵn Một khóa). Dùng chung kiểu dòng "Chưa chắc" ở Học phí.
- Mentor qua Zoom (app 08c48a9): đồng bộ `mentorRoom` (ca trực, phút mỗi lượt) từ `A.MENTOR_ROOM`. Biến `{mentorHours}`, `{mentorTurn}` dùng trong khối Mentor; không hứa trả lời tức thì ngoài giờ. *Từ 16/12/2026 khối Mentor phía học viên không còn ghi chữ Zoom và giờ trực (xem mục Khối Mentor ở trên); app không còn phân ca.*
- Chữ trên web gọi các bé là "bạn đồng hành" (khách lần đầu chưa hiểu "bé"); tên riêng Bé Cam, Bé Đào, Bé Dâu giữ nguyên, giới thiệu ở khối Bạn đồng hành qua `{buddyCount}`, `{buddyNames}`. Admin web và app vẫn dùng "bé". Thẻ clip ở Bên trong app có rãnh nhạt dưới thanh tiến độ.
- Ghi chú dưới bảng giá viết lại ngắn: "Đã có khóa lẻ? Lên Trọn bộ…" (giá thường: chỉ trả phần chênh lệch; Early bird: `earlyWeb.upNote` giá như người mới). "Học phí không hoàn lại" tách thành dòng nhỏ riêng `sections.hoc-phi.fine`.


**Chuẩn ô nhập quản trị (16/12/2026):** nhãn ô viết `Tên ngắn (gợi ý)` hoặc `Tên · gợi ý`; phần gợi ý hiện chữ nhỏ dưới ô. Biến `{x} = mô tả` trong nhãn hoặc trong lời mô tả thẻ (`d`) thành nút “Chèn:” dưới các ô chữ. Ô ngày giờ (nhãn có “giờ Việt Nam”) dùng bộ chọn ngày giờ, vẫn lưu `năm-tháng-ngày giờ:phút`. `x.quick` thêm nút chọn nhanh số (vd. số giờ Early bird). Cùng chuẩn với admin app (`splitLabel()` ở `assets/admin/admin.js`).

## Audit giao diện
Theo quy trình chung ở repo app, `docs/09-quy-trinh-audit-giao-dien.md`: chụp lúc 0,3s/1s/3s ở 375, 390, 1280, 1440, 1920px, với vai khách và admin. Thanh Early bird và nút nổi Tư vấn chỉ hiện khi người xem đã cuộn qua màn đầu (đầu trang đã có dòng Early bird và nút Đăng ký tư vấn), để không đè chữ lúc trang vừa mở. Công cụ dò phần nổi: `scripts/float-audit.js` của repo app.
