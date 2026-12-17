/* Lấy bản nội dung web mới nhất mà Quản trị web đã xuất bản (database) về src/noi-dung.json để dựng lại trang.
   Workflow "Xuất bản từ Quản trị web" chạy mỗi 10 phút:
     node scripts/lay-noi-dung.js          → bản mới nhất chưa lên web: ghi vào file, in changed=true, id=<bản>
     node scripts/lay-noi-dung.js --da-len → sau khi đăng web: bản mới nhất trùng file đang đăng thì ghi "đã lên web"
                                             (Quản trị web hiện "Đã lên web lúc ...")
   Chỉ lấy bản CHƯA lên web, nên dev sửa thẳng src/noi-dung.json trong git không bị bản cũ trong database ghi đè.
   Chưa có URL_DATABASE hoặc chưa ai xuất bản: không làm gì. */
const fs = require('fs');
const path = require('path');
const db = require('../server/db');
const FILE = path.join(__dirname, '..', 'src', 'noi-dung.json');

/* Bản xuất bản lưu trước 17/12/2026 (lúc landing còn viết cứng) không có khóa landings: giữ danh sách landing đang có trong file,
   để xuất bản bản cũ không làm mất các landing đang chạy quảng cáo */
const withLandings0 = (data, cur) => (data && !('landings' in data) && cur && Array.isArray(cur.landings) ? Object.assign({}, data, { landings: cur.landings }) : data);
/* Bản xuất bản trước 17/12/2026 chưa có chủ đề hỏi đáp: lấy tên chủ đề và chủ đề từng câu theo file đang có (server/nang-cap-noi-dung.js) */
const { upgrade } = require('../server/nang-cap-noi-dung');
const withLandings = (data, cur) => upgrade(withLandings0(data, cur), cur || undefined);
async function pull(file = FILE, imgDir = UP_DIR) {
  const r = (await db.q('select id, data, deployed_at from web_content_versions order by id desc limit 1')).rows[0];
  if (!r || r.deployed_at) return { changed: false, id: r ? +r.id : 0 };
  let cur = null; try { cur = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { /* chưa có file */ }
  const data = withLandings(r.data, cur);
  const same = JSON.stringify(cur) === JSON.stringify(data);
  if (!same) fs.writeFileSync(file, JSON.stringify(data, null, 1) + '\n');
  const imgs = await exportImages(data, imgDir);
  return { changed: !same || imgs.length > 0, id: +r.id, images: imgs };
}
/* Ảnh tải lên ở Quản trị web (bảng web_images) mà nội dung đang dùng: chép vào assets/img/up/ để web phục vụ như file tĩnh
   (nhanh, bản dự phòng GitHub Pages cũng có ảnh, repo giữ một bản sao). Ảnh đã có file thì bỏ qua. */
const UP_DIR = path.join(__dirname, '..', 'assets', 'img', 'up');
async function exportImages(data, dir = UP_DIR) {
  const ids = [...new Set((JSON.stringify(data || {}).match(/assets\/img\/up\/[0-9a-f]{20}\.(?:webp|png|jpg)/g) || []).map((p) => p.split('/').pop()))];
  const need = ids.filter((f) => !fs.existsSync(path.join(dir, f)));
  if (!need.length) return [];
  const rows = (await db.q('select id, mime, bytes from web_images where id = any($1)', [need.map((f) => f.split('.')[0])])).rows;
  const EXT = { 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg' };
  fs.mkdirSync(dir, { recursive: true });
  const out = [];
  rows.forEach((r) => { const f = r.id + '.' + EXT[r.mime]; if (need.includes(f)) { fs.writeFileSync(path.join(dir, f), r.bytes); out.push(f); } });
  need.filter((f) => !out.includes(f)).forEach((f) => console.error('::warning::Nội dung dùng ảnh ' + f + ' nhưng database không có ảnh này'));
  return out;
}
const markDeployed = (id) => db.q('update web_content_versions set deployed_at = now() where id <= $1 and deployed_at is null', [+id || 0]);
// Ghi "đã lên web" cho bản mới nhất nếu nội dung của nó chính là file vừa đăng
async function markLive(file = FILE) {
  const r = (await db.q('select id, data from web_content_versions where deployed_at is null order by id desc limit 1')).rows[0];
  if (!r) return 0;
  let cur = null; try { cur = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return 0; }
  if (JSON.stringify(cur) !== JSON.stringify(withLandings(r.data, cur))) return 0;
  await markDeployed(r.id);
  return +r.id;
}

module.exports = { pull, markDeployed, markLive, exportImages };

if (require.main === module) {
  (async () => {
    if (!db.dbUrl()) { console.log('changed=false'); console.log('id=0'); return; }
    const i = process.argv.indexOf('--da-len');
    if (process.argv.includes('--anh')) { const out = await exportImages(JSON.parse(fs.readFileSync(FILE, 'utf8'))); console.log(out.length ? 'Đã chép ảnh: ' + out.join(', ') : 'Không có ảnh mới cần chép'); await db.close(); return; } /* dev: chép ảnh mà src/noi-dung.json đang dùng */
    if (i > 0) { const id = await markLive(); console.log(id ? 'Đã ghi bản ' + id + ' lên web' : 'Không có bản xuất bản nào đang chờ'); }
    else { const r = await pull().catch((e) => { if (e.code === '42P01') return { changed: false, id: 0 }; throw e; }); /* chưa tạo bảng */ console.log('changed=' + r.changed); console.log('id=' + r.id); }
    await db.close();
  })().catch((e) => { console.error('Lỗi đọc nội dung từ database:', e.message); process.exit(1); });
}
