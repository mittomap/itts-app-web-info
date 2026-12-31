# Luồng trang giới thiệu, bán khóa trên web

> Luồng của repo [web]. Bảng chọn luồng, file dùng chung: `docs/00-so-do-tri-thuc.md`. Đổi file, hàm chính của luồng thì sửa file này cùng lần đẩy. Repo CÔNG KHAI: không ghi bí mật.

> **App đang tạm tắt mua (30/12/2026):** `sync-from-app.js` ghi `buyOn` vào `app-data.json`. Tắt thì `render.js` (biến `TV`) đổi nút Mua N tháng, Đăng ký N tháng thành Liên hệ tư vấn viên và bỏ nút Zalo trùng cạnh nó. Chữ: `sections.lap-lo-trinh.btnTv`, `sections.hoc-phi.moBtnTv`. Bật, tắt ở admin app › Thanh toán rồi đồng bộ lại.
> **Nút Zalo, nút tư vấn (31/12/2026):** icon, màu tự theo chữ trên nút, qua `nutCls`, `nutIc` (`render.js`): chữ có "Zalo" thì logo Zalo, lớp `zl`, màu xanh (kể cả nút `data-pop` mở khung chép tin và nút trên thanh đầu trang); chữ chỉ nói tư vấn thì icon chat, màu nút chính. Thêm nút tư vấn thì dùng hai hàm này, đừng viết tay `ic('zalo')`. Nút mở form đăng ký dùng `ic('reg')`. Kiểm: `kiem-tra-nut.js`.

Trang chủ, trang từng kỳ thi (`/vstep/`, `/aptis/`, `/toeic/`), học phí, lập lộ trình, popup đăng ký, landing. Nội dung và cách bán **theo app**: app có gì web nói nấy.

## File

| Đường dẫn | Lo việc gì |
|---|---|
| `src/noi-dung.json` | Mọi chữ, khối, hỏi đáp, học thử, landing (`landings`), liên kết, mã quảng cáo, `earlyWeb`, `appUrl` |
| `scripts/render.js` | Bố cục mọi trang, khối, landing (chạy cả Node và trình duyệt) |
| `assets/js/site.js`, `assets/css/site.css`, `assets/fonts/`, `assets/img/`, `assets/video/` | Trang công khai |

Hàm trong `render.js` (tìm bằng `grep -n "const <tên>\|function <tên>"`): trang `home`, `examPage`, `layout`; học phí `plansBlock`, `priceStrip`; khóa `courseCards`, `coursePop`; lập lộ trình `plannerBlock`, `planData`; popup, form `popBlock`, `leadBlock`; chọn kỳ thi `exCard`, `exAlt`; hỏi đáp `faqBlock`; landing `lan*`, `LAN_DEF`.

## Việc gì sửa ở đâu

| Muốn đổi | Sửa ở |
|---|---|
| Chữ, ảnh, bật tắt khối, học thử, landing | Quản trị web (`src/noi-dung.json`) + ô tương ứng trong `assets/admin/admin.js` nếu là trường mới |
| Hỏi đáp | `faq` (chung) và `exams.<VSTEP\|APTIS\|TOEIC>.faq` (riêng trang kỳ thi) trong `src/noi-dung.json`; tên chủ đề `sections.hoi-dap.groupNames` |
| Bố cục một khối / trang / landing | `scripts/render.js` (+ `site.css`, `site.js` nếu có tương tác) |
| Chữ popup đăng ký, form | `leadPop`, `leadForm` trong `src/noi-dung.json` (Quản trị web › Khối giá & đăng ký › Popup & form đăng ký); câu dự phòng ở `popBlock` trong `render.js`; ý "Chưa chắc, cần tư vấn" để trống thì lấy `A.CONSULT` của app (admin app › Bán hàng › Được tư vấn trước) |
| Hành vi popup, form, học thử, lập lộ trình, Early bird trên trang | `assets/js/site.js` |
| Popup Chi tiết khóa (thẻ khóa) | Nội dung: **admin app** › Khóa học › khóa › Trang giới thiệu (`courses[].info`); chữ tiêu đề: Quản trị web › Các khóa, cấu trúc đề (`sections.khoa-hoc.ci*`); bố cục `coursePop` trong `render.js`. `docs/hieu-ung.md` |
| Early bird trên web | Mặc định theo app (`A.EARLY`, admin app › Bán hàng › Early bird); Quản trị web › Ưu đãi & ra mắt › Early bird trên web chọn Theo app / Web tự đặt / Tắt (`earlyWeb`) |
| **Chính sách khóa học** (sale gửi Sheet mới: tên khóa, bài học, thời lượng, học liệu, đầu vào, đầu ra, giá, Mentor) | Nguồn chuẩn ở **repo app**: `docs/chinh-sach-khoa-hoc.md` (nơi hiện, bản cũ / bản mới, bảng đối chiếu). Ở web chỉ có chữ riêng: `exams.<kỳ thi>.courses` (dòng mục tiêu, mô tả thẻ khóa), `exams.*.faq`, `seo*` trong `src/noi-dung.json`; phần còn lại web đọc từ app qua `src/app-data.json` |
| Thời lượng bài học cố định của khóa (vd VSTEP 2 giờ, 3 bài/tuần theo Sheet sale 17/12/2026) | App ghi `mins`, `perWeek` trong `A.COURSES`; `sync-from-app.js` đưa sang `src/app-data.json` (`courses[].mins`, `minsText`, `perWeek`). `render.js`: thẻ khóa ghi "2 giờ/bài học" (`sections.khoa-hoc.hourUnit`), câu "khoảng {mins} phút" tự thành "2 giờ" khi mọi khóa của trang ghi cố định (`VARS.minsLen`). Khóa không ghi cố định (APTIS) vẫn "~N phút" ước từ bài |

## Cách bán 23/12/2026: gói chung, chiến dịch ưu đãi, Mentor, Giáo viên 1-1

Số liệu và phần lớn chữ lấy từ admin app, `sync-from-app.js` chép vào `src/app-data.json` (`goal.G.mPacks`, `goal.D.MENTOR_UNITS`, `mentor.rows`, `ban`). Không viết lại ở web.

| Việc | Ở đâu |
|---|---|
| Kỳ thi nào chung một học phí (hiện VSTEP và APTIS; TOEIC mua riêng) | Chỗ khai duy nhất: `mPacks` ở admin app. `packOf`, `packTx`, `packOut`, `moGroups`, `moNm`, `goiLine` trong `render.js`; biến chữ `{goiThi}` `{goiChung}` `{goiRieng}` |
| Chiến dịch ưu đãi (đang không có chiến dịch nào, anh hủy chiến dịch đầu năm 2027 ngày 28/12/2026) | HTML dựng sẵn và JSON-LD luôn ghi giá thường. `site.js` nhận `camps` trong `#eb-data` (và `CAMPS` trong `content-data.js` đang chạy của app), tự bật tắt theo ngày Việt Nam: `campBars` (dải ở Học phí), `campLine` (dòng dưới thanh số tháng), `moPr` (giá). Không cộng dồn Early bird, mã giới thiệu (trừ mã 100% hoặc chiến dịch bật `promo`) |
| Gợi ý mốc ưu đãi | Form Tư vấn lộ trình đặt sẵn `R.sugMonths` (mốc dài hơn mà rẻ hơn số tháng cần `R.needMonths`), lý do do `campLine(..., need)` viết từ `campNeed` của app; chữ `moDu`, `moVua` ở `noi-dung.json` |
| Lộ trình sát mốc tháng | 9 tuần thì gợi ý 2 tháng (24/12/2026): `App.moTight`, `R.needMin` trong goal-calc.js của app; một câu `moEarly` / `moRest`; ngày thi còn sau ngày học xong thì không rút tháng. App: docs/02 mục "Lộ trình nằm sát mốc tháng" |
| Bảng giá 28/12/2026 (từng số tháng một giá, không còn công thức giảm %) | Bảng ở admin app, công thức `App.goalMonthPrice` trong goal-calc.js; web đọc theo, không viết giá ở web. 5 tháng đắt hơn 6 là cố ý |
| Mentor theo ngày, theo tháng mua cùng gói app | `mRow`, khối Mentor (`.mt-rows`), popup câu 4 (`data-lp-mt` = mã gói). Hiện giá Mentor thật, tổng là hai giá cộng lại (bỏ gói App kèm Mentor 30/12/2026). Mentor theo tháng ở popup, form Tư vấn đi theo số tháng của gói app (`mtTheo`, `mtGia` trong `site.js`) |
| Dấu ★ mốc giảm sâu, thời gian ghi theo tháng, tốc độ chọn sẵn | ★ đọc `GOAL.mStars`, `MENTOR_UNITS.*.stars` của app (`moTicks`, `saoTx` ở render.js; dòng `.pl-sao` ở ô Mentor); thời gian: `App.lauTx`, `App.lauR`; tốc độ chưa bấm là `pace: 'auto'`. Quy tắc: app docs/02 mục "Bảng giá 28/12/2026" |
| Lời khuyên chọn gói dưới thanh số tháng | `App.goalAdvise` (goal-calc.js chép từ app), vẽ ở `site.js`; phải giống app từng chữ: `scripts/goi-y-goi-test.js` của repo app so hai bên. Quy tắc: app docs/02 mục "Bảng giá 28/12/2026 và lời khuyên chọn gói" |
| Khối Mentor và Giáo viên 1-1 (30/12/2026) | `tutorBlock` (`render.js`, `#mentor-giao-vien`) ngay dưới Học phí và ở landing Học phí. Cả thẻ phải nằm trọn một màn máy tính (docs/10 mục 66 luật 9 repo app; `kiem-tra-can-doi.js` đo). Mentor có Theo ngày, Theo tháng, Theo buổi; Giáo viên 1-1 chỉ theo buổi; kéo số lượng, cột Bao gồm và Không bao gồm, khối Cách gặp Mentor có link chính sách. Khung, giá, câu Zalo dùng hàm `App.k1*` của `goal-calc.js` (chép từ app; `build.js` đưa vào qua `env.k1`), dữ liệu là `A.TUTOR`, `A.MENTOR_UNITS`, giờ trực của app. `site.js` (`[data-k1goc]`) đổi tại chỗ. Kiểu `.k1*` trong `site.css`. Không có mục Học 1 kèm 1 riêng. Kiểm: `kiem-tra-ban.js` mục 4 |
| Bài kiểm | `scripts/kiem-tra-ban.js` (chỉnh đồng hồ trước, trong, sau chiến dịch; app chưa có chiến dịch thì bài tự chèn chiến dịch mẫu), `kiem-tra.js` tự gọi |

## Đăng ký từ thẻ chặng, kỳ thi đang mở dần (vòng chấm 3, 23/12/2026)

- Thẻ chặng: "Đăng ký từ chặng này" mở popup giữ chặng (`data-from`), ẩn câu kỳ thi và mức (`lpHide`, class `lp-from`); "Đổi kỳ thi hoặc mức cần đạt" hiện lại. Nút gửi là "Gửi đăng ký", không kèm giá (giá ở dòng tổng).
- Kỳ thi `byOpen` (TOEIC): mọi nút là "Hỏi lịch mở qua Zalo", popup chi tiết không có bảng giá (`ciSoon`), gói học dùng `moItemsOpen`, số bài học mẫu lấy từ app (`{so}`). `{duky}` trong `moItems` = các kỳ thi đã đủ bài.
- Chữa bài với giáo viên là gói mua thêm: không viết như có sẵn trong lộ trình.
- Từ khó trong Trang giới thiệu khóa (Mock, Mini Test, VSTEP.2, paraphrase) đổi sang tiếng Việt ở `stageTx`. Giờ làm việc chỉ hiện khi app có `CONTACT.hours` (`withHours`).
- Link sang app trong lúc đã chọn lộ trình mang `?ky=&dau=&nen=&tuan=&gio=&nhip=` (app đọc ở `guest.js`); mới chọn kỳ thi thì chỉ `?ky=`.

## Tư vấn lộ trình theo mục tiêu (22/12/2026)

- Ô Bạn có muốn thêm người kèm (23/12/2026): hiện các cách mua Mentor như popup Mua thêm của app (thanh `data-pl="adm"` Theo ngày / Theo tháng, nút − + đổi số lượng), dựng ở `R.addons.forEach` trong `site.js`; tên, dòng lợi ích, giá từ `goal.D.MENTOR_UNITS`. Giá tạm trong admin app (`tam`) thì web gắn nhãn Giá tạm như app (anh 23/12: web chưa public nên cứ hiện).
- Nút chữ i cạnh Bạn có muốn thêm người kèm (23/12/2026): popup `data-adtip-pop` do `plannerBlock` dựng (`TIPS`, `TT`), mở đóng ở khối Nút chữ i trong `site.js`. Chữ lấy từ app (`addons[].tips`, `text.tip*`, `sync-from-app.js` điền sẵn số phút, hạn dùng, giờ Mentor), sửa ở admin app › Trang chọn lộ trình.
- HTML `plannerBlock`, chữ `PL_TX`, dữ liệu `planData` trong `render.js`; hành vi ở khối `data-planner` trong `site.js`; công thức `assets/js/goal-calc.js` CHÉP NGUYÊN từ app khi đồng bộ (sai thì sửa ở app).
- **Kiểm tra trình độ là popup ngay trên web** (anh chốt 22/12/2026, không mở app): `levelTest` trong `site.js`, khung `[data-pt]`, chữ `pt*`. Đề ở `assets/data/kiem-tra-trinh-do.json` (sinh từ admin app, chỉ tải khi mở bài), xếp bậc bằng `App.goalTestLevel` chung với app. Làm xong tự đóng, ô trình độ đổi và sáng một lần, các câu khác giữ nguyên. Bài dở và kết quả nhớ theo kỳ thi trong phiên (`sessionStorage`, khóa `itts-web-test`).
- **Chưa chọn trình độ thì chưa hiện con số nào** (`.pl-wait`). Cách học, Mentor, Đổi số tháng nằm trong `details.pl-more`; mục Mentor đang tích thì ô tự mở.
- **Tốc độ học (23/12/2026):** nút `data-k=pace` do `spPaint` vẽ từ `R.speeds`, ẩn khi chỉ có một tốc độ. Khóa có `GOAL.paceNeed` thì hỏi khách đã đủ điểm chưa (`[data-pl=spa]`) rồi mới tính. Tên, điều kiện, câu hỏi sửa ở admin app. Cấp tốc là lớp: nút chính hỏi lịch lớp (`btnCls`), ẩn học thử và cách học.
- **Chương trình từng tốc độ (23/12/2026):** nút Xem N bài học ở mỗi chặng và So sánh dưới câu tốc độ (`data-cur`) mở hộp `[data-cur-pop]`. Danh sách bài học ở `assets/data/chuong-trinh.json` (`build.js` ghi từ `D.curricula`, `sync-from-app.js` chép từ app), chỉ tải khi mở. Chữ sửa ở admin app (`cur*`), bài học sửa ở admin app › Soạn bài. Kiểm: `scripts/kiem-tra-toc-do.js`.
- **Khuyến nghị tốc độ (23/12/2026):** câu gợi ý, số giờ ít nhất khi chưa kịp ngày thi và nút nhận mức giờ (`data-pl=rec`, `data-pl=minb`) đều lấy từ `App.goalSay(R, GOAL)` trong `goal-calc.js` của app, chữ sửa ở **admin app**. Không tính riêng trong `site.js`. Kiểm: `scripts/kiem-tra-lo-trinh.js`. Thi quá gấp (`R.adv.kind` là short, none hoặc hopeless) thì Tư vấn qua Zalo là nút chính, Đăng ký lộ trình là nút phụ.
- `st.pick` là đầu ra khách tự chọn, `st.goal` là đầu ra công thức trả về: chỉ khác nhau khi trình độ đã bằng hoặc cao hơn mức khách chọn, và phải nói ở `[data-pl=up]`.
- **Một nguồn số như app (22/12/2026):** số tuần = `R.ownW` ở đúng số giờ khách chọn, số tháng = `R.needMonths` (số tháng lịch nhỏ nhất đủ số tuần đó, không cộng tuần ôn), kịp hay trễ so `ownW` với ngày thi (`KD`). Thanh giờ học dừng ở `GOAL.mHpdCap`. Không dùng `R.weeks`, `R.useD` cho phần tự học.
- **Số liệu phải khớp:** `scripts/kiem-tra-lo-trinh.js` (chạy trong `kiem-tra.js`) quét hơn 8.000 tổ hợp câu trả lời, so số giờ, bài học, tuần, tháng, giá, câu kết luận. Thêm câu hay con số nào vào form thì thêm phép so vào đó.
- Link sang app trong lúc tư vấn: nhãn phải có chữ "app", và `site.js` tự kèm câu trả lời (`?ky=&dau=&nen=&tuan=&gio=&nhip=`) để khách không phải chọn lại.
- Trang chủ hiện mọi kỳ thi, trang kỳ thi chỉ kỳ thi đó, landing chung chỉ `BASE`. Mục thêm đang tắt hoặc "Sắp có" không lên web.
- Nút gửi mang `cta._plan` = { name, sub, price, base, months, note }; popup đọc khi `data-pop="lt"` (`lpKind='lt'`, class `lp-plan`).

- Ngày thi, giờ học là nút (23/12/2026, thay thanh kéo): `button[data-k=when]` (số tuần, `date`, `none`), `button[data-k=hpd]`, mốc lấy từ `G.whenWeeks`, `G.hpdOptions` của app; đang chọn gì nằm ở `st.when`, `st.whenMode`, `st.hpd`. Đầu kết quả lấy từ `App.goalHead`, 3 thẻ tốc độ do `spPaint`. Khối `[data-pl=adbox]` (Bạn muốn thêm gì không?) luôn hiện, không gập; điện thoại thì `site.js` chuyển nó xuống sau học phí. App đổi form thì web đổi theo cùng đợt.
- Chữ trong `planTxt` đừng dùng biến `{ex}` (bị thay lúc dựng trang); dùng `{kythi}`.

## Hình ảnh chung của trang công khai (22/12/2026, 4 chuyên gia chấm rồi làm lại)

CSS: cụm "Nâng cấp hình ảnh chung" trong `site.css`. Khối mới phải theo:

- **Nhịp nền**: `layout` tự gắn `t0` (trắng), `t1` (xám nhạt `--paper`, cùng nền app; anh 31/12/2026, đầu trang cũng nền này, không còn nền hồng) xen kẽ cho mọi `.sec`; vùng tối duy nhất là khối Mentor (`tone-dark`) và chân trang. Không tự đặt màu nền cho khối.
- **Màn đầu**: `heroPic(ảnh điện thoại, mô tả, thẻ cắt cận)`: một điện thoại to chạm đáy, một thẻ cắt cận chữ đọc được. Chọn thẻ ở ô `imgCut` (`home`, `exams.<KỲ THI>`, `landings[]`; `-` = không hiện).
- **Thẻ cắt cận** `the/<tên>`: chụp tự động (`CARDS` trong `scripts/sync-from-app.js`, số cuối là chiều cao tối đa), ở ba bước trang chủ nằm trong khung điện thoại `.gd-cut` (repo app docs/10 mục 55), dùng được ở mọi ô chọn ảnh. Ảnh app phải đọc được chữ; ảnh máy tính thu nhỏ thì thay bằng thẻ cắt cận hoặc ảnh điện thoại.
- **Bé và màu mặc định: Bé Dâu, đỏ (anh chốt 30/12/2026)**: `settings.buddy` ở Quản trị web. Người xem chọn bé khác thì trang đổi màu theo và máy họ nhớ (`itts-web-bd2`); đổi mặc định mà muốn máy cũ cũng theo thì đổi tên khóa này ở `render.js` và `site.js`.
- **Màn đầu gọn (anh chốt 22/12/2026)**: chỉ một tiêu đề tối đa 2 dòng trên máy tính, một dòng phụ (khoảng 50 chữ cái), hai nút. Ô `eyebrow` và `checks` để trống, `render.js` tự ẩn; cần nói thêm thì đưa xuống khối dưới, không nhồi lại. Áp cho trang chủ, 3 trang kỳ thi, 5 landing, không có câu bé nói cạnh ảnh; cả `LAN_DEF` trong `render.js`. Giá trong dòng phụ dùng `{giaThang}`. Từ khóa dài nằm ở title, description. Landing v1: ba lời cam kết (`trustItems`) nằm dưới dải số liệu.
- **Nhãn nhỏ trên tiêu đề** (`eyebrow`) mọi khối để trống (điền thì vẫn hiện). Tiêu đề khối căn trái.
- **Dải số liệu** (`statsBar`) chỉ đếm bài đã mở trên app (`openSes`), không chạy số từ 0.
- **Điện thoại**: khối ít quan trọng để `mobile: "fold"` thành một hàng tiêu đề có mũi tên; thẻ khóa ẩn đoạn mô tả (đọc ở Xem chi tiết); chỗ bấm cao ít nhất 44px.
- **Tên nút**: "Tư vấn qua Zalo" (mở khung tóm tắt, rồi khách mở Zalo), "Đăng ký học" (mở popup), "Làm thử vài câu".

## Màn đầu có việc làm ngay (22/12/2026 đêm, thay phần thẻ cắt cận)

- **Trang chủ, 3 trang kỳ thi:** bên phải màn đầu là một câu hỏi thật làm được ngay (`heroThu`, id `lam-thu`; chữ ở `game.heroSay`). Tắt Học thử thì tự về ảnh điện thoại. Câu "chọn đáp án" luôn đứng đầu (`gameBlock(dau)`).
- **Nút chính:** "Tư vấn lộ trình" (`home.btnPlan`; mọi nút tới form này, menu, link hỏi đáp cùng một tên) xuống form Tư vấn lộ trình; Zalo là nút phụ. `heroActs()`.
- **Học thử không chen vào luồng tư vấn (anh chọn 31/12/2026: "Bỏ 8 chỗ, giữ câu làm thử tại chỗ"):** giữ câu làm thử ngay tại trang (`lam-thu`); bỏ nút dưới video, nút ở popup Chi tiết chặng, link ở khối Đăng ký. Làm xong câu thử thì nút chính là Tư vấn lộ trình (`home.btnPlan`; landing không có form đó thì mở popup Đăng ký), nút phụ Vào app học tiếp (landing thì không có nút này). Không thêm nút mời học thử giữa trang. Học thử là nút ở tầng trên của thanh đầu trang, cuối tầng dưới khi cuộn, và ở chân trang (anh dặn 31/12/2026): `nutThu` trong `render.js`, chữ `nav.trial`, mở `<Địa chỉ app học>/hoc-thu/` (chế độ dùng thử; trang kỳ thi thêm `?ky=`) ở thẻ mới. Hỏi đáp có cả ở tầng dưới và chân trang. Kiểm: `node scripts/kiem-tra-hoc-thu.js`.
- **Chọn kỳ thi** nằm ngay dưới màn đầu trang chủ. Bỏ hàng số liệu.
- **Form Tư vấn lộ trình:** trình độ là hàng nút `.pl-lv` (ô `select` vẫn có, ẩn, giữ dữ liệu); chưa chọn đủ thì KHÔNG hiện cột kết quả (anh bỏ thẻ chờ 30/12/2026, đừng thêm lại): `.planner.cho` trải form hết khung, câu hỏi hai cột, chân form có một dòng nhắc `.pl-cho`; chọn đủ thì kết quả hiện bên phải. App làm giống vậy (`BoTuVan.tsx`, `.gl-cho`). Mỗi tốc độ ghi số giờ ít nhất mỗi ngày, số lấy từ app (`GOAL.paceMinH`).
- **Landing:** bỏ thẻ cắt cận đè lên ảnh; v3 màn đầu có Tư vấn lộ trình là nút chính, Đăng ký là nút phụ.
- Biến `{openSes}` dùng được trong dải số liệu: số bài đang mở thật trên app.
- Màn rộng từ 1500px: khung nội dung 1320px.
- Soi bố cục: chạy `scripts/bo-cuc.js` của repo app với `WEB=http://localhost:8799/`, rồi đưa người chấm chỉ xem ảnh (docs/14 mục 4 của repo app).

## Cùng kiểu với app, gọn trang kỳ thi (23/12/2026)

- **Nút theo app**: bo góc 12px, cạnh đáy đậm, nhấn thì lún (cụm "Cùng kiểu với app" cuối `site.css`). App đổi `.btn`, `.b-r` thì sửa cụm này.
- **Kết quả tư vấn**: `.pl-big` là thời gian học theo tháng (điểm nhìn chính, kèm "nếu học N giờ mỗi ngày"), một câu khuyên, từng chặng kèm số bài, giá, một nút chính. Chưa có lịch thì ẩn câu khuyên vì trùng số to. Dưới thanh số tháng chỉ ghi "Học tới ngày nào" (chữ `gxMoEnd` của app), vì khối lời khuyên ở đầu kết quả đã nói số tháng vừa, thiếu hay dư. Mentor theo buổi chọn bằng thanh trượt có mốc ★ (`mentorSl` trong `site.js`), giống `ThanhKeo` ở app.
- **Trình độ bằng hoặc cao hơn đầu ra** thì ẩn nút (`lvPaint`), ô chọn gốc vẫn đủ.
- **Thẻ chặng**: ô trái là số thứ tự chặng (`goalTag`), không lặp đầu ra.
- **Trang kỳ thi**: đội ngũ chỉ ảnh, tên, điểm (`teamSec(true)`), các cơ sở xem ở trang chủ (`doi-ngu.moreEx`).
- **Nút nổi**: icon chat, màu nút chính vì mở nhiều cách liên hệ, logo từng kênh nằm trong bảng (anh 31/12/2026); không dùng hình bé (bé là trợ lý trong app); trên điện thoại tự ẩn khi đè lên chữ.
- **TOEIC**: 45 phút là video, form tính 2 giờ mỗi bài học gồm bài luyện (`hoursPerSession` của app).
- **Cần người thật**: giờ làm việc cụ thể của tư vấn viên (chưa có trong cấu hình), giáo viên có chứng chỉ hay kinh nghiệm dạy VSTEP, APTIS, TOEIC.

## Bán theo tháng (22/12/2026)

Bật khi `src/app-data.json` có `goal.G.mOn` (admin app). `render.js` đặt cờ `MO`; tắt thì mọi khối tự về nhánh Khóa lẻ, Trọn bộ (code cũ còn giữ, ô chữ cũ gom ở thẻ "Chữ của cách bán cũ" trong Quản trị web › Học phí).

| Việc | Ở đâu |
|---|---|
| Công thức giá | `moQ(n, ex, goal)` trong `render.js` (lúc dựng) phải bằng `App.goalMonthPrice` trong `assets/js/goal-calc.js` (lúc chạy, chép từ app); `kiem-tra.js` đối chiếu giá trên trang |
| Bố cục Học phí (30/12/2026) | `.mo-rong`: thẻ Gói app và thẻ Mentor, Giáo viên 1-1 rộng bằng nhau, cùng khuôn hai cột (trái là gồm gì, phải là khung giá và nút). Trang có hai gói app thì hai giá đứng cạnh nhau (`goiChon`) | `render.js` `moPlans`, `tutorBlock`; `site.css` |
| Khối Học phí gọn (trang chủ, trang kỳ thi, landing kỳ thi): giá 1 tháng, 3 ý, nút Tư vấn lộ trình, nút Tự chọn số tháng mở popup | `moPlans` trong `render.js`, `.mo-simple` trong `site.css`; chữ `moUnit`, `moItems`, `moCalc`, `moSelf`, `trust`. Không ghi tiết kiệm %, giá chia theo tháng (anh chốt 22/12: không khuyến khích mua nhiều) |
| Thanh trượt 1 đến 12 tháng, để sẵn 1 tháng (popup, đầu landing Học phí, kết quả Tư vấn lộ trình). Landing Học phí: khách chưa tính lộ trình thì nút chính là Tư vấn lộ trình (`data-mo="calc"`), Đăng ký {thang} tháng là nút phụ; tính xong thì đổi lại (23/12/2026) | `moBuy`, `moRange` trong `render.js`, `[data-mo-buy]` trong `site.js`; bản gọn ở đầu landing Học phí; popup dùng `[data-lp-mor]`. Khối Tư vấn lộ trình tính xong thì phát sự kiện `itts-plan`, thanh trượt và popup lấy theo. Dưới thanh chỉ có tổng tiền, hạn học (`moHan`) và một câu so với số tháng khách cần, khi khách đã trả lời từ 3 câu (`moFitTx` trong `site.js`; thi quá gần thì dùng câu `moLate`; chữ `moFitOk`, `moFitLess`, `moFitMore`); chưa trả lời Tư vấn lộ trình thì là lời mời trả lời (`moFitAsk`). `kiem-tra.js` chặn câu giục mua nhiều quay lại trên mọi trang. |
| Dải giá, bảng giá đủ | `priceStrip`, `lanPhi`; chữ `stripMo`, `moCol*` |
| Chặng thay tên khóa | `stageOf`, `cName`, `stageTx` |
| Popup: đầu ra, số tháng, Mentor | `moQ2`, `moPane` trong `render.js`; `lpGoal`, `lpMo`, `buyKind` trong `site.js`; chữ `leadPop.mo*`. Mọi `data-pop` cũ (`le`, `full`, `fullm`, số) đều đổi về gói tháng |
| Số tháng gợi ý, thanh kéo | `goalCalc` trả `needMonths`; `[data-pl=mobox]`, `st.plan = 'mo:N'`; chữ `sections.lap-lo-trinh.mo*` |
| Chặng chưa mở đủ bài học | `planData.soon` (từ `courses[].open`): hiện `openNote`, nút đổi thành `btnOpen` |
| Khối Khả năng đạt ở kết quả tư vấn | `App.goalOdds` (goal-calc.js chép từ app), vẽ ở `site.js` (`data-pl=odds`). Số ở admin app › Trang chọn lộ trình › Khả năng đạt; còn là số tạm mà app đang bán thật thì không hiện % |
| Early bird cho gói tháng | `early.moPct` (admin app) hoặc `earlyWeb.moPct` (Web tự đặt): giảm thêm theo %. Trống thì không hiện Early bird. Chữ: `textMo`, `btnMo` của app, ô `earlyWeb.text`, `earlyWeb.btn` có chữ thì dùng ô đó. `kiem-tra.js` không bật Early bird; đổi công thức thì so với `A.early`, `A.earlyBundle` trong `account.js` của app |
| Biến chữ | `{giaThang}` `{giaThangMin}` `{gia3}` `{gia6}` `{gia12}` `{giamThang}` `{giamMax}` `{thangMax}` `{thangMentor}` `{giaMentor}` `{mentorNgay}` `{mentorTuan}` `{mentorMonth}` `{goiThi}` `{goiChung}` `{goiRieng}` `{goalNames}` |

**Tư vấn qua Zalo (anh chốt 22/12/2026):** nút có `data-pop=""` hoặc `data-pop="tv"` **chỉ mở khung tóm tắt** `[data-zl]` và chép sẵn; Zalo chỉ mở khi khách bấm nút `[data-zl-go]` trong khung (Zalo không nhận tin điền sẵn qua link). Mọi link Zalo khác cũng qua khung này; form lỗi cũng không tự nhảy sang Zalo. **Tin viết như người thật nhắn (anh 23/12/2026):** `zlJoin` ghép lời chào, câu hỏi, một đoạn kể ngắn, câu nhờ; mỗi phần tử là một mệnh đề (`zx`), vế nối vào câu trước dùng `zm`. Không nhãn, gạch đầu dòng, "Xem tại". Cùng cách với `A.zaloMsg` của app (docs/02, docs/12 repo app). Khách chưa tự chọn thì không ghi số tháng, giá, câu trả lời mặc định vào tin. Lời dẫn: `zlP` điện thoại, `zlPc` máy tính. `kiem-tra.js` kiểm các luật này. Code: `zlMsg`, `zlCopy`, `zlOpen` trong `site.js`; mỗi khối có thể chọn gói (Tư vấn lộ trình, thanh tháng) gắn `box._zl` trả các mệnh đề, khối vừa dùng ghi vào `zlLast`. Chữ: `leadPop.zl*`. `tv` thêm dòng hỏi lịch mở bài. Nút mua (`mo`, `lt`, `fullm`) vẫn mở popup để lại tên, số Zalo. Form cuối trang vẫn gửi về máy chủ, ghi chú kèm tóm tắt. Người bấm Zalo KHÔNG có trong Yêu cầu tư vấn, chỉ đếm ở GA4 (`contact`, method Zalo).

**Kỳ thi chưa mở đủ bài học:** nút chính là Hỏi lịch mở (Zalo), không nói Kịp, không hiện %, không hứa số đề.

Chữ mới không nhắc Khóa lẻ, Trọn bộ, Cấp tốc, Fast Track, Pre-VSTEP, "một khóa": `kiem-tra.js` chặn hai cụm đầu.

**Thanh đầu trang hai tầng (31/12/2026, anh: "thử menu 2 tầng nha, lần này có nút học thử").** Dựng ở `render.js` (`navHtml`, `nutThu`, `nutZalo`), kiểu ở `site.css` khối "Thanh đầu trang hai tầng", cuộn và sáng mục ở `site.js`.
- **Tầng trên (68px):** logo, tên khóa (vào trang khóa), Học thử (mở `/hoc-thu/` của app ở thẻ mới, để không mất phần tư vấn đang làm; chữ ở Quản trị web › Menu và chân trang, để trống thì ẩn), Zalo, bánh răng quản trị. **Tầng dưới (56px, điện thoại 48px):** các phần của trang đang xem. Trang chính sách, 404 chỉ có tầng trên; landing giữ thanh riêng.
- **Cuộn xuống** tầng trên trượt lên; đầu tầng dưới hiện logo và tên khóa đang xem, trang chủ chỉ có logo (`.t2-d`, `ghimDau` ở `render.js`; anh 31/12/2026: "lúc ghim sub menu thì nên thêm logo, và khóa a đã bấm hiện luôn xuống sub"). Học thử và Zalo hiện ở cuối tầng dưới; điện thoại thì Học thử là mục cuối hàng kéo ngang, Zalo đã có nút nổi. Thiếu chỗ: tên khóa rút còn VSTEP, APTIS (`.t2-gon`, điện thoại luôn vậy), vẫn thiếu thì nút Zalo mới bỏ chữ. Cuộn ngược 120px thì hiện lại. Bấm một phần thì giấu tới khi cuộn xong.
- **Mục đang xem** chữ đỏ, không ô nền; Mentor, Giáo viên 1-1 sáng theo tab đang mở của thẻ `#mentor-giao-vien` (`data-ai`, sự kiện `k1ve`).
- **Điện thoại:** tên khóa ở nút menu, tầng dưới kéo ngang, mép phải mờ dần khi còn mục khuất. Máy tính thiếu chỗ: tầng trên chuyển tên khóa vào nút menu (`.t1-hep`), tầng dưới bỏ chữ của nút Zalo (`.t2-hep`).
- **Kiểm:** `kiem-tra-thanh-dau.js` (từng tầng, lúc cuộn, lúc bấm, cả máy làm tròn bề rộng chữ), `kiem-tra.js` (16 bề rộng, chữ dài). Phông chờ là Arial, rộng gần bằng Plus Jakarta Sans.
- **Tỷ lệ (31/12/2026, anh: "cân lại khoảng cách và tỷ lệ nha"):** logo cách mép trên, mép dưới 8px ở cả hai tầng (52px, 40px, điện thoại lúc cuộn 32px); tên khóa và nút cùng cao 40px (màn cảm ứng 44px), giữ nguyên cỡ khi chuyển hai trạng thái; tên khóa, các mục chữ 15px, trong nút 14px; logo tới tên khóa 16px, các mục cách nhau 28px, hai nút 12px. Màn 761 đến 959px bớt khoảng cách giữa các mục để đủ một hàng từ 820px. Đổi chiều cao tầng dưới thì sửa luôn `scroll-padding-top`. Kiểm: `kiem-tra-thanh-dau.js` (báo "tỷ lệ").
- **Muốn về thanh một hàng cũ:** `git revert` lần đẩy "Thanh đầu trang hai tầng, nút Học thử" rồi `npm run build`.

**Ý ban đầu của menu (anh nhắc lại 31/12/2026):** bấm tên khóa là vào trang riêng của khóa; các mục còn lại là phần trang khóa nào cũng có, nhảy tới phần đó của trang đang xem. Thiết kế lại menu phải giữ ý này. Số mục, khoảng thở: docs/10 mục 87 repo app, kiểm bằng `kiem-tra-thanh-dau.js`.

**Học cùng Mentor, Giáo viên 1-1 trên menu (anh, 30/12/2026):** hai mục nhảy tới khối `#mentor-giao-vien` ở Học phí, mở sẵn đúng người (`#hoc-cung-mentor`, `#giao-vien-1-1`: neo trong `tutorBlock`, `render.js`; chọn người ở `site.js`, đoạn `data-k1goc`). Chữ: Quản trị web › Menu và chân trang (`nav.mentor`, `nav.teacher`). Tự ẩn khi tắt Học phí hoặc app tắt bán người dạy đó. App có hai trang riêng cùng tên; web chỉ nhảy tới khối, vì cả ba nhóm giá đang đứng chung một phần. Mục quan tâm chọn được nhiều, bấm lại thì bỏ (cùng `App.k1Bam`, `App.k1Chon` với app); biểu tượng từng mục truyền qua `hinh` ở `k1Opt`. Ô đang chọn nền đỏ chữ trắng, thanh kéo `.pl-range` màu hồng (docs/10 mục 72 repo app).

## Nhiều kỳ thi (VSTEP, APTIS, TOEIC)

### Ẩn, mở lại một kỳ thi

**TOEIC đang ẩn từ 30/12/2026** (anh chốt, bài còn đang làm). Chỉ ẩn, chữ và ảnh TOEIC giữ nguyên trong `src/noi-dung.json`, Quản trị web vẫn sửa được. Các bước mở lại cả app lẫn web: repo app `docs/luong/hoc-toeic.md` › Mở lại.

Công tắc ở admin app (`A.EXAMS[x].on`), web theo ở lần đồng bộ sau qua `examsOff` trong `src/app-data.json`:

- **Tự bỏ** (`render.js`, `XOFF`, `EXS`): trang kỳ thi, menu, thẻ, giá, lựa chọn trong form và bài kiểm tra trình độ, landing, câu hỏi đáp có `only` = kỳ thi đó, sitemap, ảnh chia sẻ, video còn nhắc kỳ thi đó.
- **Chữ dùng chung** đổi theo `exams.<kỳ thi>.offText` (Quản trị web › Trang kỳ thi › Chữ thay khi ẩn kỳ thi này): `k` đường dẫn chữ, `v` câu thay, `tim` nếu chỉ thay một đoạn trong bài dài (7 trang chính sách). Thêm câu mới nhắc TOEIC ở chữ chung thì thêm dòng vào đây.
- **Địa chỉ cũ** `/toeic/` chuyển tạm (307) về trang chủ: `build.js` tự ghi vào `vercel.json`, mở lại thì tự gỡ.
- **Ảnh, clip, video** của kỳ thi đang ẩn: không chụp lại, giữ file cũ (`sync-from-app.js`, `record-clips.js`). Kịch bản video: câu có `noiAn` dùng câu thay, phim có `kyThi` thì để yên (`scripts/video/kich-ban.js`).
- Script mở app đều đặt `itts-nhu-hv` để thấy như học viên; quên đặt thì phiên quản trị thấy cả TOEIC.
- Dòng "Luyện thi TOEIC" trong bảng giấy phép ở Thông tin doanh nghiệp giữ nguyên vì là nguyên văn giấy tờ.
- Kiểm: `node scripts/kiem-tra-an.js` (`kiem-tra.js` tự gọi). Thử trước lúc mở lại, không commit: `node scripts/sync-from-app.js ../itts-appweb --chi-du-lieu --xem-mo && npm run build && node scripts/kiem-tra-an.js`.

Danh sách kỳ thi: `EXS` trong `render.js` (và `EXS` trong `assets/admin/admin.js`), chỉ hiện kỳ thi app có khóa **và** `src/noi-dung.json` có `exams.<KỲ THI>`. Code mới dùng `EXS`, `EXTX('hay'|'và')`, biến `{exList}` `{exAnd}`; không viết cứng hai kỳ thi.

| Việc | Ở đâu |
|---|---|
| Giá riêng của một kỳ thi (TOEIC) | App: `priceBy` trong `A.APP_PLANS`; web chép sang `plans[].by`. `render.js`: `priceEx`, `PLANS(ex)`, `B0(ex)`, `BM(ex)`; `OWNP` = kỳ thi có giá riêng, `BASE` = kỳ thi dùng giá chung. `site.js`: `setOf`, `ebP` (Early bird giảm cùng số tiền cho mọi kỳ thi, như app) |
| Kỳ thi đang mở dần | `exams.<kỳ thi>.byOpen`: thẻ khóa ghi "Đã mở {so}/{tong} bài" hoặc "Sắp mở", nút "Hỏi lịch mở khóa", popup nhắc trước khi gửi, JSON-LD `PreOrder`. Số bài: `courses[].open` (app đang có) |
| Chữ chung nhưng một kỳ thi cần câu khác | `exams.<kỳ thi>.over` = danh sách `{ k: đường dẫn chữ chung, v: câu riêng, n: tên gợi nhớ }`, `examPage` thay tạm lúc dựng trang đó |
| Ẩn khối trên một trang kỳ thi | `exams.<kỳ thi>.hide` (mã khối trong `sections`); câu hỏi đáp chung: ô `skip` |
| Khối Video giới thiệu (trang chủ, trang kỳ thi, landing) | `videos.*` trong `noi-dung.json`, `phimSec`, `lanVideo` trong `render.js`, `.vd` trong `site.css`, `[data-vd]` trong `site.js`; `docs/video.md` |
| Khối Video tương tác | `exams.<kỳ thi>.video`, `videoSec` trong `render.js`; clip `video-toeic-dien-thoai` |
| Landing không chọn kỳ thi | Chỉ nói, chỉ cộng số liệu các kỳ thi `BASE` (`LANST`) |

Thêm kỳ thi thứ 4: app có khóa trên `main` đã build; thêm `exams.<KỲ THI>`, `nav`; thêm vào `EXS` (render.js, admin.js), `sync-from-app.js` (ảnh `SHOTS`), `scripts/dong-goi.js` (`PUBLIC`), `scripts/kiem-tra.js` (`PAGES`), `scripts/suc-khoe.js`, `scripts/viec-kem-theo.js` (`GEN`), `server/app.js` (`RESERVED`), `vercel.json`, `.github/workflows/dong-bo-app.yml`. Khóa, giá app chưa có thì web không ghi.

## Docs

| Loại việc | Đọc |
|---|---|
| Tương tác trên trang, popup, Early bird | README "Phần tương tác trên trang", "Các khối bán hàng mới" |
| Form tư vấn, Sheet | README "Form đăng ký tư vấn" |
| Lời văn, điều được nói / không được nói | README "Nguyên tắc nội dung" + `docs/giong-van.md` (giọng văn The Tutors, xưng hô, cụm cần rà) |
| Kiểu dáng | README "Thiết kế" + `docs/10-nguyen-tac-hien-thi.md` của repo app |
| Landing quảng cáo | `docs/landing-quang-cao.md` |
| Hiệu ứng tương tác (hover, nhấn, đang gửi, popup), popup Chi tiết khóa, clip minh họa quay từ app (dùng ở đâu, tự quay lại khi app đổi) | `docs/hieu-ung.md` |
| **7 trang chính sách** (`/thong-tin-doanh-nghiep/`, `/dieu-khoan-su-dung/`, `/chinh-sach-bao-mat/`, `/chinh-sach-thanh-toan/`, `/chinh-sach-cung-cap-dich-vu/`, `/chinh-sach-hoan-tien/`, `/chinh-sach-giai-quyet-khieu-nai/`; `scripts/chinh-sach-ds.js`, `scripts/kiem-tra-chinh-sach.js`), cột Chính sách ở chân trang, chữ của hợp đồng trong app; đổi điều gì phải xem chỗ nào | `docs/chinh-sach.md` |
| Chữ giao diện (nhãn ô, thông báo, chính sách, 404...): ô nào ở đâu, cách thêm chữ mới bằng `U`/`UT` | `docs/chu-giao-dien.md` |

Kiểm: `build.js` → `kiem-tra.js` (tự gọi `kiem-tra-cau-chu.js`: chặn câu chữ đã loại, câu quá dài). Nút, form mới phải có đo lường: `luong/seo-do-luong-fanpage.md`.

## Khối hai cột không để trống một bên (22/12/2026)

- Luật: cột ngắn cần nhìn suốt thì dính theo khi cuộn; chênh ít thì căn giữa; còn lại cho nền cao bằng nhau hoặc xếp dọc. Kiểu nằm ở cuối `site.css` (mục "Cân khối hai cột").
- Đang dùng: bộ tính lộ trình `.pl-in` dính (từ 861px; `site.js` đặt `--dinh`, cột cao hơn màn hình thì trượt tới khi lộ đáy rồi mới dính); form cuối trang `.end` căn giữa; Hỏi đáp tiêu đề nằm trên danh sách; `.gm-side` cao bằng khung Làm thử; thẻ có ảnh máy tính ở máy tính bảng phóng to ảnh cho kín thẻ.
- Khối cha của phần dính phải để `overflow:clip`, không phải `hidden`, nếu không sẽ không dính.
- `scripts/kiem-tra-cot.js` đo 11 trang ở 1440, 1100, 820px, thêm màn thấp 1366 × 650 và 900 × 800 có bấm từng nút của bộ tính lộ trình (`kiem-tra.js` tự gọi). Trống lệch một bên quá 120px mà không dính thì báo lỗi và chặn đăng. Thêm trang mới thì thêm vào `TRANG`.

## Khối Giáo viên và cơ sở (22/12/2026)

- `teamSec` trong `scripts/render.js`, class `.tm*` trong `site.css`, dữ liệu `team.teachers`, `team.places` và `sections.doi-ngu` của `src/noi-dung.json`. Có ở trang chủ, trang kỳ thi (trước Học phí) và mọi landing (trước Hỏi đáp). Chưa có ảnh thì tự ẩn.
- Ảnh ở `assets/img/trung-tam/`, lấy từ https://ieltsthetutors.edu.vn (trang Đội ngũ giáo viên, trang từng cơ sở). Tên, điểm, bằng cấp chép nguyên văn; chỉ dùng người đang có ở trang Đội ngũ giáo viên của họ. Có người nghỉ hay đổi điểm thì sửa theo.
- Nhiều ảnh nội thất cơ sở 2, 3, 4, 5 trên web trung tâm là hình dựng 3D: không dùng, chỉ lấy ảnh chụp thật.
- Bố cục (làm lại 22/12/2026): bốn người đứng chung một nền nhạt như ảnh nhóm, dòng đầu của `facts` dạng "8.0 IELTS Overall" thì số hiện to; điện thoại 2 × 2. Các hàng tên, vai trò, điểm thẳng nhau nhờ `subgrid`. Cơ sở là một ảnh to (dòng đầu trong `team.places`) và các ảnh nhỏ, địa chỉ nằm trên ảnh (`name` là số nhà, tên đường; `sub` là phường, quận). Bớt người, bớt ảnh thì lưới tự giãn.
- Ảnh giáo viên: webp nền trong suốt 560 × 432, cắt cùng mức dưới phần tay khoanh (anh muốn thấy tay, đừng cắt ngang ngực), người ở giữa, đỉnh đầu ở khoảng y = 22 đến 35, cánh tay khoanh nằm trọn trong khung, phóng theo bề rộng vai để bốn người cân nhau (thầy Tín mặt nhỏ, vai rộng nên không cân theo mặt). Bản gốc trên web trung tâm chỉ 400 × 300 (cô Huyền 600 × 450), không có bản lớn hơn: đừng cho ảnh hiện to hơn bây giờ, muốn nét hơn thì xin ảnh chụp thật.
- Màu da giữ như ảnh gốc, chỉ nâng sáng nhẹ cả tấm một đường (anh chê bản cân riêng từng vùng da là giả). Không chỉnh da riêng, không làm mịn, không nắn mặt.
- **Dây điện** trước mặt tiền 18 Thống Nhất, 85 Trần Minh Quyền, 379 Nguyễn Trọng Tuyển đã xóa khỏi ảnh (`co-so-2`, `co-so-4`, `co-so-5`). Vài dòng chữ nhỏ trên biển bị dây che nên gõ lại đúng nội dung biển. Thay ảnh mới thì nhớ xóa dây.
- **Áo đồng phục của cô Huyền và cô Nguyên là ảnh ghép** theo yêu cầu của anh (mặt, tóc giữ từ ảnh gốc; logo lấy từ `assets/img/logo-white.png`), vì trang trung tâm chưa có ảnh hai cô mặc đồng phục. Có ảnh chụp thật thì thay ngay.
- Tiêu đề khối là "Đội ngũ tạo ra app", không có đoạn dẫn (anh chốt 22/12/2026). Đừng thêm lại đoạn giải thích, cũng đừng viết ở chỗ khác rằng các thầy cô này dạy trực tiếp trên app.

## Trang bản duyệt `/ban-duyet/` (28/12/2026)

- Trang nội bộ cho người có link đọc (hiện là bản chính sách, tờ khai chờ duyệt). Repo công khai nên nội dung nằm ở `ban-duyet/noi-dung.txt` dạng mã hóa AES-GCM; khóa nằm sau dấu `#` của link, trình duyệt không gửi phần này lên máy chủ. `xem.js` mở khóa, `xem.css` là kiểu.
- Không ghi khóa, link đầy đủ hay nội dung chưa mã hóa vào repo, docs, commit. Nguồn và script dựng (`dung.js`) nằm trong kho file dự án, thư mục `thong-bao-bo-cong-thuong/trang-giam-doc/`.
- Đổi nội dung: sửa nguồn, chạy `dung.js`, đẩy; khóa giữ nguyên nên link cũ vẫn mở được. Muốn link cũ hết dùng cho bản mới: xóa file khóa rồi dựng lại, gửi link mới. Bản mã hóa cũ vẫn còn trong lịch sử git, ai giữ link cũ kèm file cũ vẫn đọc được.
- Chỗ duyệt, ghi chú: mỗi thẻ `.duyet` (data-muc) lưu qua `POST /api/ban-duyet` (`server/ban-duyet.js`, bảng `web_ban_duyet`, migration 007). Ý kiến mã hóa ở trình duyệt; máy chủ chỉ nhận mã suy ra từ khóa của link và so với dấu băm trong `server/ban-duyet.json` (do `dung.js` ghi). Lưu là thêm dòng, giữ đủ các lần trước; gửi kèm `thay` (lần mới nhất đang thấy), có người vừa ghi thì máy chủ trả 409, trang hiện ý của họ để xem lại. `data-ban` là dấu nội dung: chữ của mục đổi sau khi duyệt thì trang nhắc xem lại. Đọc ý kiến: script "doc-y-kien" cạnh `dung.js`. Bài kiểm ở `api-test.js`. Trang đếm theo việc trong `.viec` (nút "Đồng ý cả n phần" lưu cho 7 chính sách và tờ khai một lượt).
- noindex (thẻ meta và header trong `vercel.json`), không gắn đo lường, không trang nào, sitemap hay robots nhắc tới; `kiem-tra-seo.js` kiểm các điều này. Bản dự phòng GitHub Pages không đăng (`dong-goi.js`).
- Xong việc thì xóa thư mục `ban-duyet/`, dòng chép ở `dong-goi.js`, hai mục trong `vercel.json`, bài kiểm trong `kiem-tra-seo.js`, `api-test.js`, đường dẫn trong `server/app.js`.

## Trang bảng giá cho sale `/ban-gia/` (28/12/2026)

- Bảng giá nháp ba cấp để sale xem và sửa bằng một link, không cần tài khoản: bấm vào số hay ô mô tả là sửa, rời ô là lưu, có Hoàn tác và danh sách các lần sửa. **Từ 31/12/2026 (anh chọn): giá niêm yết của app, Mentor, Giáo viên, giờ trực, thời hạn trên trang này lấy từ `assets/data/gia-niem-yet.json` (sinh từ giá admin app) và chỉ để xem; muốn đổi thì sửa ở admin app › Bảng giá.** Sale còn sửa được: mô tả, ghi chú, mức tặng app, giá IELTS.
- Cùng cách làm với `/ban-duyet/`: `ban-gia/noi-dung.txt` là giá gốc đã mã hóa, khóa nằm sau dấu `#` của link, `xem.js` dựng bảng. Chỗ sửa mã hóa ở trình duyệt rồi lưu qua `POST /api/ban-duyet` vào bảng `web_ban_duyet` với kho riêng (dấu băm ở `server/ban-gia.json`); mỗi lần sửa là một dòng, giữ đủ lịch sử.
- Giá gốc, khóa, script dựng (`dung`) và script đọc giá sale đã sửa (`doc-gia`) nằm trong kho file dự án, thư mục `bao-gia/nguon/`. Không ghi khóa, link đầy đủ hay con số vào repo.
- **Đổi giá gốc, chữ gốc: không đẩy repo web** (anh dặn 28/12: đừng bắt anh chờ lượt kiểm). Chạy `dung` với `--len`: bản gốc đã mã hóa gửi thẳng lên máy chủ (mục `goc` trong cùng kho), link đổi trong vài giây, chỗ sale sửa giữ nguyên. Thử trên máy trước, gửi xong mở link thật soát lại. `noi-dung.txt` trong repo chỉ là bản dự phòng khi máy chủ không trả lời. Chỉ sửa `ban-gia/xem.js`, `ban-gia/xem.css`, `index.html` mới cần đẩy web.
- Tab Điều khoản (28/12): bản dự thảo điều khoản giám đốc gửi, mỗi mục một ô sửa được, khung vàng là góp ý. Bản này chưa thay bộ chính sách ở `/ban-duyet/`.
- Kiểm: `kiem-tra-seo.js` (noindex, đã mã hóa, không trang nào dẫn tới), `api-test.js` (kho riêng). Xong việc thì xóa thư mục `ban-gia/`, `server/ban-gia.json` và các chỗ có `ban-gia` trong `dong-goi.js`, `vercel.json`, `kiem-tra-seo.js`, `api-test.js`, `server/ban-duyet.js`.
