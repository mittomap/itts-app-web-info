/* Máy chủ giả cho cảnh Tài trợ thành viên trên web: chạy server/tai-tro.js THẬT với Postgres nằm trong bộ nhớ (PGlite), dữ liệu mất khi quay xong.
   Không bao giờ nối database thật. Đồng hồ của máy chủ là đồng hồ của trang đang quay. Cần: npm install --no-save @electric-sql/pglite */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto'), { createRequire } = require('module');
const WEB = path.resolve(__dirname, '../..'), TEP = path.join(WEB, 'server/tai-tro.js');
async function mayChuWeb(bayGio, nho) {
  const { PGlite } = require('@electric-sql/pglite'), pg = new PGlite();
  await pg.exec(fs.readFileSync(path.join(WEB, 'server/migrations/006_tai-tro.sql'), 'utf8'));
  await pg.exec("insert into web_tt_cai_dat (khoa, gia_tri) values ('seed_van-hien', '0'), ('seed_van-lang', '0') on conflict do nothing"); /* không dựng trường demo */
  const sql = (c) => async (t, p) => { const r = p && p.length ? await c.query(t, p) : (await c.exec(t)).pop(); return { rows: r.rows, rowCount: r.affectedRows || r.rows.length }; };
  const db = { q: sql(pg), tx: (fn) => pg.transaction((c) => fn({ query: sql(c) })), close: () => pg.close(), dbUrl: () => 'giả' };
  class Gio extends Date { constructor(...a) { if (a.length) super(...a); else super(bayGio()); } static now() { return bayGio(); } }
  /* Số ngẫu nhiên cố định: mã trong video lần nào quay cũng giống nhau, nên cảnh không đổi thì không phải quay lại */
  let so = 0; const bytes = (n) => { let b = Buffer.alloc(0); while (b.length < n) b = Buffer.concat([b, crypto.createHash('sha256').update('video' + (++so)).digest()]); return b.subarray(0, n); };
  const mh = new Proxy(crypto, { get: (o, k) => (k === 'randomBytes' ? bytes : k === 'randomInt' ? (a, b) => { const [x, y] = b == null ? [0, a] : [a, b]; return x + (bytes(4).readUInt32BE(0) % (y - x)); } : o[k]) });
  const goc = createRequire(TEP), m = { exports: {} };
  vm.runInThisContext(`(function(require,module,exports,Date,process){${fs.readFileSync(TEP, 'utf8')}\n})`, { filename: TEP })((x) => (x === './db' ? db : x === 'crypto' ? mh : goc(x)), m, m.exports, Gio, { env: {} });
  const T = m.exports;
  /* Lệnh quản trị ({ web: 'prog', v: {...} }) hoặc lệnh của trưởng nhóm, thành viên ({ web: 'give', tok: '@T', ... }) */
  const lenh = async (o) => { const { web, giu, ...p } = nho.the(o); let r = p.tok || p.code ? await T.congKhai({ action: web, ...p }, '') : await T.quanTri({ act: web, ...p }, 'Video'); if (!r.ok) throw new Error(`máy chủ web giả, ${web}: ${r.error}`); nho.giu(giu, r, 'máy chủ web giả, ' + web); return r; };
  const nhan = async (r) => { const q = r.request(), h = { 'Access-Control-Allow-Origin': '*' }; let b; try { b = await T.congKhai(Object.fromEntries(new URLSearchParams(q.postData() || '')), ''); } catch (e) { b = { ok: false, error: 'server' }; } await r.fulfill({ status: 200, contentType: 'application/json', headers: h, body: JSON.stringify(b) }).catch(() => {}); };
  return { lenh, nhan, dong: () => pg.close() };
}
module.exports = { mayChuWeb };
