/* Kết nối Postgres. Đọc URL_DATABASE (tên dev đặt), dự phòng DATABASE_URL / POSTGRES_URL (tên Vercel, Neon tự tạo). */
const { Pool } = require('pg');

const dbUrl = () => process.env.URL_DATABASE || process.env.DATABASE_URL || process.env.POSTGRES_URL || '';

let pool = null;
function getPool() {
  if (pool) return pool;
  const url = dbUrl();
  if (!url) { const e = new Error('Chưa có URL_DATABASE'); e.status = 503; e.code = 'no_db'; throw e; }
  const local = /@(localhost|127\.0\.0\.1)(:\d+)?\//.test(url);
  pool = new Pool({
    connectionString: url,
    ssl: local || /sslmode=disable/.test(url) ? false : { rejectUnauthorized: false },
    max: +process.env.DB_POOL_MAX || 3,          /* hàm serverless: mỗi bản chạy giữ ít kết nối */
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 8000
  });
  pool.on('error', (e) => console.error('Kết nối database đang rảnh bị ngắt:', (e && e.code) || 'lỗi')); /* không bắt thì cả máy chủ dừng */
  return pool;
}

const q = (text, params) => getPool().query(text, params);

/* Chạy fn(client) trong một giao dịch */
async function tx(fn) {
  const c = await getPool().connect();
  try { await c.query('begin'); const r = await fn(c); await c.query('commit'); return r; }
  catch (e) { try { await c.query('rollback'); } catch (_) {} throw e; }
  finally { c.release(); }
}

async function close() { if (pool) { const p = pool; pool = null; await p.end(); } }

module.exports = { q, tx, close, dbUrl };
