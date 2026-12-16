/* Tạo / cập nhật bảng: chạy lần lượt server/migrations/*.sql chưa chạy, ghi vào bảng web_schema_migrations (mọi bảng của web có tiền tố web_ để không đụng bảng sẵn có trong database).
   CI chạy trước mỗi lần đăng lên Vercel:  node server/migrate.js
   Thêm thay đổi bảng: tạo file mới 002_....sql (không sửa file đã chạy). */
const fs = require('fs');
const path = require('path');
const db = require('./db');

async function migrate(log = console.log) {
  return db.tx(async (c) => {
    await c.query('select pg_advisory_xact_lock(724501)'); /* hai lượt CI chạy cùng lúc không đè nhau */
    await c.query('create table if not exists web_schema_migrations (name text primary key, at timestamptz not null default now())');
    const done = new Set((await c.query('select name from web_schema_migrations')).rows.map((r) => r.name));
    const dir = path.join(__dirname, 'migrations');
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
    const ran = [];
    for (const f of files) {
      if (done.has(f)) continue;
      await c.query(fs.readFileSync(path.join(dir, f), 'utf8'));
      await c.query('insert into web_schema_migrations (name) values ($1)', [f]);
      ran.push(f);
    }
    log(ran.length ? 'Đã chạy: ' + ran.join(', ') : 'Bảng đã mới nhất');
    return ran;
  });
}

module.exports = { migrate };

if (require.main === module) {
  if (!db.dbUrl()) { console.log('Chưa có URL_DATABASE: bỏ qua bước tạo bảng'); process.exit(0); }
  migrate().then(() => db.close()).catch((e) => { console.error('Lỗi tạo bảng:', e.message); process.exit(1); });
}
