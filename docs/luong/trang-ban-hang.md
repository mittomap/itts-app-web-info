# Luồng trang giới thiệu, bán khóa trên web

> Luồng của repo [web]. Bảng chọn luồng, file dùng chung: `docs/00-so-do-tri-thuc.md`. Đổi file, hàm chính của luồng thì sửa file này cùng lần đẩy. Repo CÔNG KHAI: không ghi bí mật.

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
| **Chính sách khóa học** (sale gửi Sheet mới: tên khóa, buổi, thời lượng, học liệu, đầu vào, đầu ra, giá, Mentor) | Nguồn chuẩn ở **repo app**: `docs/chinh-sach-khoa-hoc.md` (nơi hiện, bản cũ / bản mới, bảng đối chiếu). Ở web chỉ có chữ riêng: `exams.<kỳ thi>.courses` (dòng mục tiêu, mô tả thẻ khóa), `exams.*.faq`, `seo*` trong `src/noi-dung.json`; phần còn lại web đọc từ app qua `src/app-data.json` |
| Thời lượng buổi cố định của khóa (vd VSTEP 2 giờ, 3 buổi/tuần theo Sheet sale 17/12/2026) | App ghi `mins`, `perWeek` trong `A.COURSES`; `sync-from-app.js` đưa sang `src/app-data.json` (`courses[].mins`, `minsText`, `perWeek`). `render.js`: thẻ khóa ghi "2 giờ/buổi" (`sections.khoa-hoc.hourUnit`), câu "khoảng {mins} phút" tự thành "2 giờ" khi mọi khóa của trang ghi cố định (`VARS.minsLen`). Khóa không ghi cố định (APTIS) vẫn "~N phút" ước từ bài |

## Chọn lộ trình theo mục tiêu (22/12/2026)

- HTML `plannerBlock`, chữ `PL_TX`, dữ liệu `planData` trong `render.js`; hành vi ở khối `data-planner` trong `site.js`; công thức `assets/js/goal-calc.js` CHÉP NGUYÊN từ app khi đồng bộ (sai thì sửa ở app).
- Trang chủ hiện mọi kỳ thi, trang kỳ thi chỉ kỳ thi đó, landing chung chỉ `BASE`. Mục thêm đang tắt hoặc "Sắp có" không lên web.
- Nút gửi mang `cta._plan` = { name, sub, price, base, months, note }; popup đọc khi `data-pop="lt"` (`lpKind='lt'`, class `lp-plan`).

- Thanh kéo ngày thi, giờ học: hàm `slider` trong `plannerBlock`, mốc lấy từ `G.whenWeeks`, `G.hpdOptions` của app, giá trị của thanh là THỨ TỰ mốc (`data-stops`). `{can}`, `{co}` trong câu kết luận của app đã gồm đơn vị ("1 giờ 15 phút"). Vuốt dọc trúng thanh (pointercancel) thì trả lại mốc cũ, đừng bỏ đoạn đó.
- Chữ trong `planTxt` đừng dùng biến `{ex}` (bị thay lúc dựng trang); dùng `{kythi}`.

## Nhiều kỳ thi (VSTEP, APTIS, TOEIC)

**Ẩn cả một kỳ thi:** admin app tắt "Hiện trên app, trang bán" (`A.EXAMS[x].on=false`) → lần đồng bộ sau có `examsOff`: web tự bỏ trang, thẻ, giá, lựa chọn, sitemap; chữ dùng chung đổi theo `exams.<kỳ thi>.offText`; câu hỏi đáp có `only` = kỳ thi đó thì ẩn. Thêm câu mới nhắc TOEIC ở chữ chung thì thêm dòng vào `offText`.

Danh sách kỳ thi: `EXS` trong `render.js` (và `EXS` trong `assets/admin/admin.js`), chỉ hiện kỳ thi app có khóa **và** `src/noi-dung.json` có `exams.<KỲ THI>`. Code mới dùng `EXS`, `EXTX('hay'|'và')`, biến `{exList}` `{exAnd}`; không viết cứng hai kỳ thi.

| Việc | Ở đâu |
|---|---|
| Giá riêng của một kỳ thi (TOEIC) | App: `priceBy` trong `A.APP_PLANS`; web chép sang `plans[].by`. `render.js`: `priceEx`, `PLANS(ex)`, `B0(ex)`, `BM(ex)`; `OWNP` = kỳ thi có giá riêng, `BASE` = kỳ thi dùng giá chung. `site.js`: `setOf`, `ebP` (Early bird giảm cùng số tiền cho mọi kỳ thi, như app) |
| Kỳ thi đang mở dần | `exams.<kỳ thi>.byOpen`: thẻ khóa ghi "Đã mở {so}/{tong} buổi" hoặc "Sắp mở", nút "Hỏi lịch mở khóa", popup nhắc trước khi gửi, JSON-LD `PreOrder`. Số buổi: `courses[].open` (app đang có) |
| Chữ chung nhưng một kỳ thi cần câu khác | `exams.<kỳ thi>.over` = danh sách `{ k: đường dẫn chữ chung, v: câu riêng, n: tên gợi nhớ }`, `examPage` thay tạm lúc dựng trang đó |
| Ẩn khối trên một trang kỳ thi | `exams.<kỳ thi>.hide` (mã khối trong `sections`); câu hỏi đáp chung: ô `skip` |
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
| Chữ giao diện (nhãn ô, thông báo, chính sách, 404...): ô nào ở đâu, cách thêm chữ mới bằng `U`/`UT` | `docs/chu-giao-dien.md` |

Kiểm: `build.js` → `kiem-tra.js`. Nút, form mới phải có đo lường: `luong/seo-do-luong-fanpage.md`.
