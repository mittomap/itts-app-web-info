/* Đường dẫn các trang chính sách (src/noi-dung.json, policies.list). Mọi script cần danh sách này thì gọi ở đây.
   Thêm trang: thêm vào policies.list, rồi thêm đường dẫn vào vercel.json (redirects, headers). kiem-tra-chinh-sach.js chặn khi thiếu. */
const fs = require('fs');
const path = require('path');
const doc = () => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'noi-dung.json'), 'utf8')).policies;
module.exports = { doc, slugs: () => doc().list.map((x) => x.slug) };
