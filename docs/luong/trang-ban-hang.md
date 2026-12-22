# Luồng trang giới thiệu, bán khóa trên web

> Luồng của repo [web]. Bảng chọn luồng, file dùng chung: `docs/00-so-do-tri-thuc.md`. Đổi file, hàm chính của luồng thì sửa file này cùng lần đẩy. Repo CÔNG KHAI: không ghi bí mật.

Trang chủ, trang từng kỳ thi (`/vstep/`, `/aptis/`), học phí, lập lộ trình, popup đăng ký, landing. Nội dung và cách bán **theo app**: app có gì web nói nấy.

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
| Hỏi đáp | `faq` (chung) và `exams.<VSTEP\|APTIS>.faq` (riêng trang kỳ thi) trong `src/noi-dung.json`; tên chủ đề `sections.hoi-dap.groupNames` |
| Bố cục một khối / trang / landing | `scripts/render.js` (+ `site.css`, `site.js` nếu có tương tác) |
| Chữ popup đăng ký, form | `leadPop`, `leadForm` trong `src/noi-dung.json` (Quản trị web › Khối giá & đăng ký › Popup & form đăng ký); câu dự phòng ở `popBlock` trong `render.js`; ý "Chưa chắc, cần tư vấn" để trống thì lấy `A.CONSULT` của app (admin app › Bán hàng › Được tư vấn trước) |
| Hành vi popup, form, học thử, lập lộ trình, Early bird trên trang | `assets/js/site.js` |
| Popup Chi tiết khóa (thẻ khóa) | Nội dung: **admin app** › Khóa học › khóa › Trang giới thiệu (`courses[].info`); chữ tiêu đề: Quản trị web › Các khóa, cấu trúc đề (`sections.khoa-hoc.ci*`); bố cục `coursePop` trong `render.js`. `docs/hieu-ung.md` |
| Early bird trên web | Mặc định theo app (`A.EARLY`, admin app › Bán hàng › Early bird); Quản trị web › Ưu đãi & ra mắt › Early bird trên web chọn Theo app / Web tự đặt / Tắt (`earlyWeb`) |
| **Chính sách khóa học** (sale gửi Sheet mới: tên khóa, buổi, thời lượng, học liệu, đầu vào, đầu ra, giá, Mentor) | Nguồn chuẩn ở **repo app**: `docs/chinh-sach-khoa-hoc.md` (nơi hiện, bản cũ / bản mới, bảng đối chiếu). Ở web chỉ có chữ riêng: `exams.<kỳ thi>.courses` (dòng mục tiêu, mô tả thẻ khóa), `exams.*.faq`, `seo*` trong `src/noi-dung.json`; phần còn lại web đọc từ app qua `src/app-data.json` |
| Thời lượng buổi cố định của khóa (vd VSTEP 2 giờ, 3 buổi/tuần theo Sheet sale 17/12/2026) | App ghi `mins`, `perWeek` trong `A.COURSES`; `sync-from-app.js` đưa sang `src/app-data.json` (`courses[].mins`, `minsText`, `perWeek`). `render.js`: thẻ khóa ghi "2 giờ/buổi" (`sections.khoa-hoc.hourUnit`), câu "khoảng {mins} phút" tự thành "2 giờ" khi mọi khóa của trang ghi cố định (`VARS.minsLen`). Khóa không ghi cố định (APTIS) vẫn "~N phút" ước từ bài |

## Thêm kỳ thi thứ 3 (TOEIC): chỗ đang viết cứng VSTEP, APTIS

Kiểm 22/12/2026. Tìm lại: `grep -nE "'VSTEP', 'APTIS'|=== 'APTIS'|=== 'VSTEP'" scripts/*.js assets/js/site.js assets/admin/admin.js | cut -c1-180`. Nên đổi thành một danh sách kỳ thi chung lấy từ dữ liệu app.

| File | Chỗ |
|---|---|
| `scripts/sync-from-app.js` | `formats` chỉ lấy `VSTEP_FORMAT`, `APTIS_FORMAT`; ảnh theo kỳ thi trong `SHOTS` |
| `scripts/render.js` | `appLink` (`?ky=`), `ST`, `ALL` (cộng số buổi, đề của hai kỳ thi), `popBlock`, `exAlt` (kỳ thi "còn lại"), `plannerBlock`, `NAV`, chân trang, `home` (hai thẻ kỳ thi), `pages` (danh sách trang), landing |
| `src/noi-dung.json` | `exams.<KỲ THI>`, `nav`, câu có chữ "VSTEP, APTIS" (SEO, chia sẻ, landing) |
| `assets/js/site.js` | Chọn khóa theo `utm_campaign`, kỳ thi của landing (`lpEx`) |
| `assets/admin/admin.js` | Mục Trang theo kỳ thi, `EXAM_OPT`, `PAGE_NAME`, danh sách trang xem trước, `IMGS`, `IMG_NAME` |
| `scripts/dong-goi.js` (`PUBLIC`), `scripts/kiem-tra.js` (`PAGES`), `server/app.js` (`RESERVED`), `vercel.json` (hai luật có `vstep\|aptis`) | Thêm đường dẫn `toeic` |
| `.github/workflows/dong-bo-app.yml` (kiểm trang sau khi đăng), `scripts/suc-khoe.js`, `scripts/viec-kem-theo.js` (`GEN`) | Danh sách trang: thiếu thì `/toeic/` hỏng mà không ai báo |
| `scripts/record-clips.js` | Clip thi thử theo kỳ thi |
| `CLAUDE.md`, `luong/dong-bo-app.md` | Thêm `toeic/` vào danh sách file SINH RA |

**Giá:** app đang có một bảng giá chung cho mọi kỳ thi, `sync-from-app.js` cũng chỉ chép một bảng. App thêm giá riêng theo kỳ thi thì sửa `plans`, `bundles` ở đó, rồi `plansBlock`, `popBlock`, `plannerBlock`.

App phải có khóa TOEIC trên `main` và đã build trước, rồi web mới lấy được dữ liệu (`luong/dong-bo-app.md`). Khóa, giá app chưa có thì web không ghi.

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
