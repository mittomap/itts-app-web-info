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

async function pull(file = FILE) {
  const r = (await db.q('select id, data, deployed_at from web_content_versions order by id desc limit 1')).rows[0];
  if (!r || r.deployed_at) return { changed: false, id: r ? +r.id : 0 };
  let cur = null; try { cur = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { /* chưa có file */ }
  const same = JSON.stringify(cur) === JSON.stringify(r.data);
  if (!same) fs.writeFileSync(file, JSON.stringify(r.data, null, 1) + '\n');
  return { changed: !same, id: +r.id };
}
const markDeployed = (id) => db.q('update web_content_versions set deployed_at = now() where id <= $1 and deployed_at is null', [+id || 0]);
// Ghi "đã lên web" cho bản mới nhất nếu nội dung của nó chính là file vừa đăng
async function markLive(file = FILE) {
  const r = (await db.q('select id, data from web_content_versions where deployed_at is null order by id desc limit 1')).rows[0];
  if (!r) return 0;
  let cur = null; try { cur = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return 0; }
  if (JSON.stringify(cur) !== JSON.stringify(r.data)) return 0;
  await markDeployed(r.id);
  return +r.id;
}

module.exports = { pull, markDeployed, markLive };

if (require.main === module) {
  (async () => {
    if (!db.dbUrl()) { console.log('changed=false'); console.log('id=0'); return; }
    const i = process.argv.indexOf('--da-len');
    if (i > 0) { const id = await markLive(); console.log(id ? 'Đã ghi bản ' + id + ' lên web' : 'Không có bản xuất bản nào đang chờ'); }
    else { const r = await pull().catch((e) => { if (e.code === '42P01') return { changed: false, id: 0 }; throw e; }); /* chưa tạo bảng */ console.log('changed=' + r.changed); console.log('id=' + r.id); }
    await db.close();
  })().catch((e) => { console.error('Lỗi đọc nội dung từ database:', e.message); process.exit(1); });
}
