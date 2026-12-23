# Luồng SEO, chia sẻ link, đo lường, fanpage

> Luồng của repo [web]. Bảng chọn luồng, file dùng chung: `docs/00-so-do-tri-thuc.md`. Đổi file, hàm chính của luồng thì sửa file này cùng lần đẩy. Repo CÔNG KHAI: không ghi bí mật.

## File

| Đường dẫn | Lo việc gì |
|---|---|
| `src/do-luong.json` | Sửa tay: sự kiện đo lường, loại thao tác (`data-track`) → sự kiện, tham số GTM đọc. Nguồn chung cho `google-bot.js` (dựng GTM) và `kiem-tra-do-luong.js` (docs/do-luong.md) |
| `src/sitemap-ngay.json` | SINH RA bởi `build.js`: ngày sửa từng trang cho sitemap |
| `scripts/kiem-tra-seo.js` | Kiểm tĩnh trang đã dựng: title, description, og, twitter, canonical, ảnh chia sẻ (1200×630, `?v=` khớp file, landing ảnh riêng), h1, JSON-LD, sitemap, robots, liên hệ khớp app, nút liên hệ / mở app có `data-track`/`data-pop` |
| `scripts/kiem-tra-fanpage.js` | Fanpage, CHỈ ĐỌC Graph API: số điện thoại, email, website, địa chỉ trang; bài hẹn giờ (số lạ, link, UTM, giá, cụm thúc ép). Máy không có quyền thì in BỎ QUA |
| `index.html.txt`, `vstep/index.html.txt` | Bản chữ của trang, lưu tay khi audit 17/12; không script nào đọc hay sinh, không phải nguồn của trang |
| `scripts/google-bot.js`, `scripts/kiem-tra-do-luong.js` | GTM, GA4, Search Console; kiểm đo lường khớp với web |

## Việc gì sửa ở đâu

| Muốn đổi | Sửa ở |
|---|---|
| SEO, schema, sitemap | `scripts/render.js`, `scripts/build.js` |
| **Chặn hay cho Google hiện web** (đang CHẶN tới lúc mở bán, anh chốt 23/12/2026) | Quản trị web › Cài đặt › Liên kết và form › Hiện trên Google (`settings.googleOn`), rồi Xuất bản. Khác `true` thì mọi trang `noindex,follow`. Không chặn bằng `robots.txt`: Google không vào đọc được thì không thấy `noindex`, kết quả cũ vẫn nằm lại. Sitemap giữ nguyên. Mở lại thì chạy workflow `google.yml` việc `gui-sitemap` cho nhanh |
| Tiêu đề, mô tả, ảnh khi chia sẻ link (Facebook, Zalo) | Chữ: Quản trị web, thẻ "Chia sẻ link …" (`shareTitle`, `shareDesc`, `ogTag`, `ogH`, `ogSub`, `ogShot`, `ogShot2`; kiểu ảnh `settings.ogLook`), mặc định landing ở `LAN_DEF`; bố cục ảnh `render.ogHtml` trong `scripts/render.js`; dựng ảnh `scripts/og-image.js`. README mục "Khung chia sẻ link" |

## Docs

| Loại việc | Đọc |
|---|---|
| Đo lường (GTM, GA4, Search Console, sự kiện, tài khoản máy web-bot) | `docs/do-luong.md`; danh sách sự kiện, tham số dùng chung: `src/do-luong.json`; kiểm khớp với web: `scripts/kiem-tra-do-luong.js` (chạy trong `kiem-tra.js`) |

SEO, tốc độ: README "SEO và quảng cáo". Fanpage: `docs/checklist-dong-bo.md` mục C.
