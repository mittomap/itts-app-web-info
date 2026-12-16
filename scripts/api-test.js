/* Kiểm thử máy chủ API trên một Postgres trống (KHÔNG chạy vào database thật: script xóa sạch bảng trước khi thử).
   TEST_DATABASE_URL=postgres://user:pass@localhost:5432/itts_test node scripts/api-test.js
   CI chạy với Postgres tạm của GitHub Actions trước khi đăng; lỗi thì không đăng. */
const assert = require('assert');
const http = require('http');
const url = process.env.TEST_DATABASE_URL;
if (!url) { console.log('Chưa có TEST_DATABASE_URL: bỏ qua kiểm thử API'); process.exit(0); }
if (!/@(localhost|127\.0\.0\.1)[:/]/.test(url)) { console.error('TEST_DATABASE_URL phải là Postgres trên máy (localhost), không chạy vào database thật'); process.exit(1); }
process.env.URL_DATABASE = url;

const db = require('../server/db');
const { migrate } = require('../server/migrate');
const { handler } = require('../server/app');
const { pull, markLive } = require('./lay-noi-dung');

let base;
async function call(method, path, body, token, headers = {}) {
  const r = await fetch(base + path, {
    method,
    headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}, headers),
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  return { status: r.status, body: await r.json().catch(() => null) };
}

(async () => {
  await db.q('drop schema public cascade; create schema public;');
  await migrate(() => {});
  await migrate(() => {}); /* chạy lại không lỗi */
  const srv = http.createServer(handler).listen(0);
  base = 'http://localhost:' + srv.address().port;
  let n = 0; const ok = (m) => { n++; console.log('  ✓ ' + m); };
  let r;

  r = await call('GET', '/api/health'); assert.deepStrictEqual([r.status, r.body.db], [200, true]); ok('health');
  r = await call('GET', '/api/index?__p=health'); assert.strictEqual(r.body.ok, true); ok('đường dẫn kiểu Vercel (rewrite)');
  r = await call('OPTIONS', '/api/leads'); assert.strictEqual(r.status, 204); ok('CORS');
  r = await call('GET', '/api/leads'); assert.strictEqual(r.status, 401); ok('chưa đăng nhập thì không xem được đăng ký');

  /* Tài khoản admin đầu tiên: admin/admin, bắt đổi mật khẩu */
  r = await call('POST', '/api/auth/login', { login: 'admin', password: 'sai' }); assert.strictEqual(r.body.error, 'wrong_password'); ok('sai mật khẩu');
  r = await call('POST', '/api/auth/login', { login: 'Admin', password: 'admin' }); assert.strictEqual(r.status, 200, JSON.stringify(r.body));
  const ad = r.body; assert.deepStrictEqual([ad.user.role, ad.user.mustChange, ad.user.email], ['admin', true, 't8mclub@gmail.com']); ok('admin/admin đăng nhập được, bị bắt đổi mật khẩu');
  r = await call('GET', '/api/users', undefined, ad.token); assert.strictEqual(r.body.error, 'must_change'); ok('chưa đổi mật khẩu thì chưa làm gì được');
  r = await call('GET', '/api/me', undefined, ad.token); assert.strictEqual(r.body.user.mustChange, true); ok('/api/me vẫn đọc được để hiện màn đổi mật khẩu');
  for (const w of ['admin123', 'short', 't8mclub@gmail.com']) { r = await call('POST', '/api/auth/password', { password: w }, ad.token); assert.strictEqual(r.body.error, 'weak_password', w); }
  ok('chặn mật khẩu yếu');
  r = await call('POST', '/api/auth/password', { password: 'Hoa-Sen-2026' }, ad.token); assert.strictEqual(r.body.user.mustChange, false);
  r = await call('GET', '/api/users', undefined, ad.token); assert.strictEqual(r.body.users.length, 1); ok('đổi xong thì vào được');
  r = await call('POST', '/api/auth/login', { login: 'admin', password: 'admin' }); assert.strictEqual(r.body.error, 'wrong_password'); ok('mật khẩu tạm hết hiệu lực');
  r = await call('POST', '/api/auth/login', { login: 'T8MCLUB@gmail.com', password: 'Hoa-Sen-2026' }); assert.strictEqual(r.status, 200); const ad2 = r.body.token; ok('đăng nhập bằng email');
  r = await call('POST', '/api/auth/password', { old: 'sai', password: 'Khac-Han-2027' }, ad2); assert.strictEqual(r.body.error, 'wrong_password'); ok('đổi mật khẩu thường phải đúng mật khẩu cũ');

  /* Tài khoản nhân sự */
  r = await call('POST', '/api/users', { username: 'soan 1', role: 'editor', password: 'tam-12345' }, ad.token); assert.strictEqual(r.body.error, 'bad_username');
  r = await call('POST', '/api/users', { username: 'soan1', name: 'Chị Soạn', role: 'editor', password: 'tam-12345' }, ad.token); assert.strictEqual(r.body.user.must_change, true);
  r = await call('POST', '/api/users', { username: 'SOAN1', role: 'sales', password: 'tam-12345' }, ad.token); assert.strictEqual(r.body.error, 'username_taken');
  r = await call('POST', '/api/users', { username: 'sale1', role: 'sales', password: 'tam-12345' }, ad.token); const sale = r.body.user; ok('thêm tài khoản soạn nội dung, tư vấn');
  const lg = async (u, p, np) => { const x = await call('POST', '/api/auth/login', { login: u, password: p }); const t = x.body.token; if (np) await call('POST', '/api/auth/password', { password: np }, t); return t; };
  const ed = await lg('soan1', 'tam-12345', 'soan-noi-dung-1'), sa = await lg('sale1', 'tam-12345', 'goi-khach-hang-1');
  r = await call('GET', '/api/users', undefined, ed); assert.strictEqual(r.status, 403);
  r = await call('GET', '/api/leads', undefined, ed); assert.strictEqual(r.status, 403);
  r = await call('GET', '/api/content', undefined, sa); assert.strictEqual(r.status, 403); ok('vai trò nào chỉ làm việc của vai trò đó');
  r = await call('PATCH', '/api/users/' + ad.user.id, { role: 'sales' }, ad.token); assert.strictEqual(r.body.error, 'self'); ok('không tự bỏ quyền quản trị');
  r = await call('PATCH', '/api/users/' + sale.id, { password: 'moi-tam-123' }, ad.token); assert.strictEqual(r.body.user.must_change, true);
  r = await call('GET', '/api/leads', undefined, sa); assert.strictEqual(r.status, 401); ok('đặt lại mật khẩu thì đăng xuất người đó');
  r = await call('PATCH', '/api/users/' + sale.id, { disabled: true }, ad.token);
  r = await call('POST', '/api/auth/login', { login: 'sale1', password: 'moi-tam-123' }); assert.strictEqual(r.body.error, 'disabled'); ok('khóa tài khoản');
  for (let i = 0; i < 8; i++) await call('POST', '/api/auth/login', { login: 'nobody', password: 'x' }, null, { 'X-Forwarded-For': '10.9.9.' + i });
  r = await call('POST', '/api/auth/login', { login: 'nobody', password: 'x' }); assert.strictEqual(r.body.error, 'too_many'); ok('chặn dò mật khẩu');

  /* Đăng ký tư vấn (công khai) */
  r = await call('POST', '/api/leads', { name: 'A', phone: '0901234567' }); assert.strictEqual(r.body.error, 'bad_name');
  r = await call('POST', '/api/leads', { name: 'Lan', phone: '12345' }); assert.strictEqual(r.body.error, 'bad_phone'); ok('kiểm họ tên, số điện thoại');
  r = await call('POST', '/api/leads', { name: 'Bot', phone: '0901234567', website: 'x' }); assert.strictEqual(r.body.ok, true); assert.strictEqual(r.body.id, undefined); ok('ô ẩn chống máy tự điền');
  { const x = await call('POST', '/api/leads', { name: 'Báo email', phone: '0911111111' }); const k = (await db.q('select sheet_key from web_leads where id = $1', [x.body.id])).rows[0].sheet_key;
    let n = await call('GET', '/api/leads/notify?id=' + x.body.id + '&k=0000000000000000000000000000000f'); assert.deepStrictEqual(n.body.to, []);
    n = await call('GET', '/api/leads/notify?id=' + x.body.id + '&k=' + k); assert.strictEqual(n.body.to, null);
    n = await call('GET', '/api/leads/notify?id=' + x.body.id + '&k=' + k); assert.deepStrictEqual(n.body.to, []); ok('Apps Script hỏi người nhận email: đúng mã, một lần'); await db.q('delete from web_leads'); }
  r = await call('POST', '/api/leads', { name: 'Nguyễn Lan', phone: '+84 901 234 567', plan: 'Trọn bộ VSTEP', exam: 'VSTEP', note: 'thi tháng 3', utm_source: 'facebook', hack: 'x' }, null, { 'X-Forwarded-For': '1.1.1.1' });
  assert.strictEqual(r.body.ok, true); const lid = r.body.id;
  r = await call('POST', '/api/leads', { name: 'Nguyễn Lan', phone: '0901234567', plan: 'Trọn bộ VSTEP', note: 'thi tháng 3' }, null, { 'X-Forwarded-For': '1.1.1.1' }); assert.strictEqual(r.body.dup, true); ok('lưu đăng ký, bấm gửi 2 lần không thành 2 dòng');
  r = await call('GET', '/api/leads', undefined, ad.token); assert.strictEqual(r.body.total, 1);
  const L = r.body.leads[0]; assert.deepStrictEqual([L.phone, L.status, L.data.utm_source, L.data.hack], ['0901234567', 'Mới', 'facebook', undefined]); ok('quản trị xem đăng ký, chỉ giữ ô của form');
  r = await call('PATCH', '/api/leads/' + lid, { status: 'Đã gọi', handled: 'Hẹn thứ 2', fields: { phone: '0912345678', course: 'VSTEP B1' } }, ad.token);
  assert.deepStrictEqual([r.body.lead.status, r.body.lead.phone, r.body.lead.data.course, r.body.lead.updated_by], ['Đã gọi', '0912345678', 'VSTEP B1', 'admin']); ok('đổi trạng thái, ghi chú, sửa thông tin');
  r = await call('PATCH', '/api/leads/' + lid, { fields: { phone: 'abc' } }, ad.token); assert.strictEqual(r.body.error, 'bad_phone');
  for (let i = 0; i < 15; i++) await call('POST', '/api/leads', { name: 'Spam ' + i, phone: '0900000' + String(100 + i) }, null, { 'X-Forwarded-For': '2.2.2.2' });
  r = await call('POST', '/api/leads', { name: 'Spam x', phone: '0909999999' }, null, { 'X-Forwarded-For': '2.2.2.2' }); assert.strictEqual(r.body.error, 'too_many'); ok('chặn gửi dồn dập từ một máy');
  r = await call('DELETE', '/api/leads/' + lid, undefined, ad.token); assert.strictEqual(r.body.ok, true);
  r = await call('DELETE', '/api/leads/' + lid, undefined, ad.token); assert.strictEqual(r.status, 404); ok('xóa đăng ký');

  /* Nội dung web: nháp, chặn lưu đè, xuất bản, workflow lấy về, quay lại bản cũ */
  const C1 = { settings: { siteName: 'Bản 1' }, sections: {} };
  r = await call('GET', '/api/content', undefined, ed); assert.strictEqual(r.body.draft, null);
  r = await call('POST', '/api/content/publish', {}, ed); assert.strictEqual(r.body.error, 'no_draft');
  r = await call('PUT', '/api/content/draft', { data: { x: 1 }, rev: 0 }, ed); assert.strictEqual(r.body.error, 'bad_content');
  r = await call('PUT', '/api/content/draft', { data: C1, rev: 0 }, ed); assert.strictEqual(r.body.rev, 1); ok('lưu nháp');
  r = await call('PUT', '/api/content/draft', { data: Object.assign({}, C1, { settings: { siteName: 'Máy khác' } }), rev: 0 }, ad.token); assert.strictEqual(r.body.conflict, true); assert.strictEqual(r.body.draft.by, 'soan1'); ok('hai người lưu cùng lúc: người sau được báo, không đè');
  r = await call('POST', '/api/content/publish', { note: 'Sửa tên', rev: 0 }, ed); assert.strictEqual(r.body.error, 'stale'); ok('xuất bản khi đang xem bản nháp cũ: báo người khác vừa lưu');
  r = await call('POST', '/api/content/publish', { note: 'Sửa tên' }, ed); assert.strictEqual(r.body.version.id, 1); assert.strictEqual(r.body.version.deployedAt, null);
  r = await call('POST', '/api/content/publish', {}, ed); assert.strictEqual(r.body.error, 'same'); ok('xuất bản, không xuất bản trùng');
  const tmp = require('os').tmpdir() + '/noi-dung-test.json'; require('fs').writeFileSync(tmp, '{}');
  let got = await pull(tmp); assert.strictEqual(got.changed, true); assert.strictEqual(JSON.parse(require('fs').readFileSync(tmp)).settings.siteName, 'Bản 1');
  got = await pull(tmp); assert.strictEqual(got.changed, false); ok('workflow lấy bản xuất bản về file noi-dung.json');
  require('fs').writeFileSync(tmp, '{"dev":"sửa tay"}'); assert.strictEqual(await markLive(tmp), 0); ok('file khác bản xuất bản thì không ghi đã lên web');
  require('fs').writeFileSync(tmp, JSON.stringify(C1));
  assert.strictEqual(await markLive(tmp), 1);
  r = await call('GET', '/api/content', undefined, ed); assert.ok(r.body.published.deployedAt); assert.strictEqual(r.body.live.settings.siteName, 'Bản 1'); ok('ghi đã lên web');
  require('fs').writeFileSync(tmp, '{"dev":"sửa tay"}'); got = await pull(tmp); assert.strictEqual(got.changed, false); ok('dev sửa file trong git: bản đã lên web không ghi đè');
  r = await call('PUT', '/api/content/draft', { data: Object.assign({}, C1, { settings: { siteName: 'Bản 2' } }), rev: 1 }, ed);
  await call('POST', '/api/content/publish', {}, ed);
  r = await call('POST', '/api/content/restore', { id: 1 }, ed); assert.strictEqual(r.body.draft.data.settings.siteName, 'Bản 1'); assert.strictEqual(r.body.versions.length, 2); ok('quay lại bản cũ');

  r = await call('POST', '/api/auth/logout', {}, ed); r = await call('GET', '/api/me', undefined, ed); assert.strictEqual(r.status, 401); ok('đăng xuất');
  r = await call('GET', '/api/khong-co', undefined, ad.token); assert.strictEqual(r.status, 404); ok('404');

  srv.close(); await db.close();
  console.log(`API: ${n} kiểm tra đều đạt`);
})().catch(async (e) => { console.error('LỖI:', e); await db.close().catch(() => {}); process.exit(1); });
