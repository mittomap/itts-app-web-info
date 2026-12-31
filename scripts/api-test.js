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
/* token = cookie phiên ("__Host-itts_ss=..."), lấy từ Set-Cookie lúc đăng nhập (đặt vào body.token cho gọn). Mặc định gửi kèm tiêu đề
   chống CSRF như trang quản trị; muốn thử thiếu thì truyền headers { 'X-ITTs': '' }. */
async function call(method, path, body, token, headers = {}) {
  const h = Object.assign({ 'Content-Type': 'application/json', 'X-ITTs': '1' }, token ? { Cookie: token } : {}, headers);
  Object.keys(h).forEach((k) => { if (h[k] === '') delete h[k]; });
  const r = await fetch(base + path, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body), redirect: 'manual' });
  const sc = r.headers.get('set-cookie') || '';
  const text = await r.text(); let j = null; try { j = JSON.parse(text); } catch (e) { /* trang HTML */ }
  if (j && /^[^=;]+=[^;]+/.test(sc)) j.token = sc.split(';')[0];
  return { status: r.status, body: j, text, headers: r.headers, setCookie: sc };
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
  r = await call('OPTIONS', '/api/leads'); assert.strictEqual(r.status, 204); assert.strictEqual(r.headers.get('access-control-allow-origin'), '*'); ok('CORS mở cho form đăng ký');
  r = await call('OPTIONS', '/api/users', undefined, null, { Origin: 'https://ke-xau.example', 'Access-Control-Request-Method': 'PUT' }); assert.strictEqual(r.headers.get('access-control-allow-origin'), null); ok('CORS đóng với API quản trị');
  r = await call('GET', '/api/leads'); assert.strictEqual(r.status, 401); ok('chưa đăng nhập thì không xem được đăng ký');

  /* Ý kiến duyệt ở /ban-duyet/: sai mã thì chặn, lưu nhiều lần giữ đủ lịch sử, không nhận dữ liệu lạ */
  { const cr = require('crypto'), J = require('../server/ban-duyet.json'), cu = J.h, V = Buffer.alloc(40, 7).toString('base64'), bd = (b, h) => call('POST', '/api/ban-duyet', b, null, h);
    const ma = 'ma-thu-' + cr.randomBytes(8).toString('hex'); delete require.cache[require.resolve('../server/ban-duyet')]; J.h = cr.createHash('sha256').update(ma).digest('hex');
    assert.strictEqual((await bd({ viec: 'doc', ma: 'sai' })).status, 403); assert.strictEqual((await bd({ viec: 'doc' })).status, 403); assert.strictEqual((await bd({ viec: 'luu', ma: 'sai', muc: 'viec-1', v: V })).status, 403);
    assert.strictEqual((await bd({ viec: 'luu', ma, muc: 'viec-1', v: V }, { 'X-ITTs': '' })).body.error, 'csrf');
    for (const x of [{ muc: 'A B', v: V }, { muc: 'viec-1', v: 'chữ thường' }, { muc: 'viec-1', v: 'A'.repeat(17000) }]) assert.strictEqual((await bd(Object.assign({ viec: 'luu', ma }, x))).status, 400);
    await bd({ viec: 'luu', ma, muc: 'viec-1', v: V }); await bd({ viec: 'luu', ma, muc: 'viec-1', v: V }); r = await bd({ viec: 'doc', ma });
    const cuoi = r.body.ds[1].id, truoc = r.body.ds[0].id, x9 = await bd({ viec: 'luu', ma, muc: 'viec-1', v: V, thay: truoc }); assert.deepStrictEqual([x9.status, x9.body.error], [409, 'co_moi']); assert.strictEqual((await bd({ viec: 'luu', ma, muc: 'viec-2', v: V, thay: 0 })).status, 200); assert.strictEqual((await bd({ viec: 'luu', ma, muc: 'viec-1', v: V, thay: cuoi })).status, 200);
    assert.deepStrictEqual([r.status, r.body.ds.length, r.body.ds[0].muc, r.body.ds[0].v], [200, 2, 'viec-1', V]); J.h = cu;
    /* Bảng giá cho sale (/ban-gia/) dùng chung máy chủ nhưng khóa và kho riêng: khóa trang này không đọc được trang kia */
    const G = require('../server/ban-gia.json'), cuG = G.h, maG = 'ma-gia-' + cr.randomBytes(8).toString('hex'); G.h = cr.createHash('sha256').update(maG).digest('hex'); J.h = cr.createHash('sha256').update(ma).digest('hex'); delete require.cache[require.resolve('../server/ban-duyet')];
    assert.strictEqual((await bd({ viec: 'luu', ma: maG, muc: 'c1-app-1', v: V })).status, 200); r = await bd({ viec: 'doc', ma: maG }); assert.deepStrictEqual(r.body.ds.map((x) => x.muc), ['c1-app-1']); assert.ok(!(await bd({ viec: 'doc', ma })).body.ds.some((x) => x.muc === 'c1-app-1')); G.h = cuG; J.h = cu; ok('bảng giá cho sale: kho riêng, không lẫn với bản duyệt');
    ok('trang bản duyệt: chỉ người có link lưu, đọc được ý kiến; giữ đủ các lần lưu; không đè ý kiến người khác vừa ghi'); }

  /* Tài khoản admin đầu tiên: admin/admin, bắt đổi mật khẩu */
  r = await call('POST', '/api/auth/login', { login: 'admin', password: 'sai' }); assert.strictEqual(r.body.error, 'wrong_password'); ok('sai mật khẩu');
  r = await call('POST', '/api/auth/login', { login: 'Admin', password: 'admin' }, null, { 'X-ITTs': '' }); assert.strictEqual(r.body.error, 'csrf'); ok('đăng nhập thiếu tiêu đề chống CSRF: chặn');
  r = await call('POST', '/api/auth/login', { login: 'Admin', password: 'admin' }); assert.strictEqual(r.status, 200, JSON.stringify(r.body));
  assert.ok(/^__Host-itts_ss=[\w-]{40,}; Path=\/; HttpOnly; Secure; SameSite=Strict; Max-Age=\d+$/.test(r.setCookie), r.setCookie); assert.strictEqual(r.body.user && r.text.includes('itts_ss'), false); ok('phiên nằm trong cookie HttpOnly, Secure, SameSite=Strict; không trả mã phiên cho JavaScript');
  const ad = r.body; assert.deepStrictEqual([ad.user.role, ad.user.mustChange, ad.user.email], ['admin', true, 't8mclub@gmail.com']); ok('admin/admin đăng nhập được, bị bắt đổi mật khẩu');
  r = await call('GET', '/api/users', undefined, ad.token); assert.strictEqual(r.body.error, 'must_change'); ok('chưa đổi mật khẩu thì chưa làm gì được');
  r = await call('GET', '/api/me', undefined, ad.token); assert.strictEqual(r.body.user.mustChange, true); ok('/api/me vẫn đọc được để hiện màn đổi mật khẩu');
  r = await call('GET', '/api/me', undefined, null, { Authorization: 'Bearer ' + ad.token.split('=')[1] }); assert.strictEqual(r.status, 401); ok('mã phiên gửi kiểu Bearer (cách cũ) không còn dùng được');
  for (const w of ['admin123', 'short', 't8mclub@gmail.com']) { r = await call('POST', '/api/auth/password', { password: w }, ad.token); assert.strictEqual(r.body.error, 'weak_password', w); }
  ok('chặn mật khẩu yếu');
  r = await call('POST', '/api/auth/password', { password: 'Hoa-Sen-2026' }, ad.token); assert.strictEqual(r.body.user.mustChange, false);
  r = await call('GET', '/api/users', undefined, ad.token); assert.strictEqual(r.body.users.length, 1); ok('đổi xong thì vào được');
  r = await call('PATCH', '/api/users/' + ad.user.id, { name: 'X' }, ad.token, { 'X-ITTs': '' }); assert.strictEqual(r.body.error, 'csrf');
  r = await call('PATCH', '/api/users/' + ad.user.id, { name: 'X' }, ad.token, { Origin: 'https://ke-xau.example' }); assert.strictEqual(r.body.error, 'csrf');
  r = await call('PATCH', '/api/users/' + ad.user.id, { name: 'Quản trị' }, ad.token, { Origin: base }); assert.strictEqual(r.status, 200); ok('chống CSRF: thiếu tiêu đề hoặc trang lạ gửi tới thì chặn, đúng tên miền thì cho');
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
  for (let i = 0; i < 8; i++) await call('POST', '/api/auth/login', { login: 'nobody', password: 'x' }, null, { 'X-Forwarded-For': '10.9.9.9' });
  r = await call('POST', '/api/auth/login', { login: 'nobody', password: 'x' }, null, { 'X-Forwarded-For': '10.9.9.9' }); assert.strictEqual(r.body.error, 'too_many'); ok('chặn dò mật khẩu');
  /* Nhiều máy cùng dò tên admin: máy lạ bị chặn, mạng đã từng vào đúng thì vẫn vào được */
  await db.q(`insert into web_admin_log (by_id, action, target, detail) values ($1, 'login', 'admin', '{"ip":"10.6.6.6"}')`, [ad.user.id]);
  await db.q(`insert into web_login_fails (login, ip) select 'admin', '10.7.7.' || i from generate_series(1, 60) i`);
  r = await call('POST', '/api/auth/login', { login: 'admin', password: 'x' }, null, { 'X-Forwarded-For': '10.5.5.5' }); assert.strictEqual(r.body.error, 'too_many');
  r = await call('POST', '/api/auth/login', { login: 'admin', password: 'x' }, null, { 'X-Forwarded-For': '10.6.6.6' }); assert.strictEqual(r.body.error, 'wrong_password'); ok('dò mật khẩu bằng nhiều máy bị chặn, chỗ làm quen vẫn vào được');
  await db.q(`delete from web_login_fails where login = 'admin'`);
  { const t0 = Date.now(); await call('POST', '/api/auth/login', { login: 'khong-ton-tai-' + t0, password: 'x' }); const t1 = Date.now(); await call('POST', '/api/auth/login', { login: 'admin', password: 'x' }, null, { 'X-Forwarded-For': '10.8.8.8' }); const t2 = Date.now();
    assert.ok(t1 - t0 > (t2 - t1) / 4, 'tên không tồn tại phải trả lời lâu gần bằng'); ok('không dò được tên đăng nhập qua thời gian trả lời'); }
  { await call('POST', '/api/users', { username: 'tre1', role: 'editor', password: 'tam-12345' }, ad.token); await db.q(`update web_users set temp_until = now() - interval '1 minute' where username = 'tre1'`);
    r = await call('POST', '/api/auth/login', { login: 'tre1', password: 'tam-12345' }); assert.strictEqual(r.body.error, 'temp_expired'); ok('mật khẩu tạm quá hạn thì không đăng nhập được'); }
  { const x = await call('POST', '/api/auth/login', { login: 'soan1', password: 'soan-noi-dung-1' }); await db.q(`update web_sessions set created_at = now() - interval '31 days' where token_hash = encode(sha256($1::bytea), 'hex')`, [x.body.token.split('=')[1]]);
    r = await call('GET', '/api/me', undefined, x.body.token); assert.strictEqual(r.body.user.username, 'soan1');
    r = await call('GET', '/api/me', undefined, x.body.token); assert.strictEqual(r.status, 401); ok('phiên tối đa 30 ngày dù vẫn dùng'); }

  /* Đăng ký tư vấn (công khai) */
  r = await call('POST', '/api/leads', { name: 'A', phone: '0901234567' }); assert.strictEqual(r.body.error, 'bad_name');
  r = await call('POST', '/api/leads', { name: 'Lan', phone: '12345' }); assert.strictEqual(r.body.error, 'bad_phone'); ok('kiểm họ tên, số điện thoại');
  r = await call('POST', '/api/leads', { name: 'Lan', phone: '0000000000' }); assert.strictEqual(r.body.error, 'bad_phone');
  for (const p of ['+84 912 345 678', '0084912345678', '84912345678', '(+84) 0912-345-678']) { r = await call('POST', '/api/leads', { name: 'Lan', phone: p }); assert.ok(r.body.id, p); assert.strictEqual((await db.q('select phone from web_leads where id = $1', [r.body.id])).rows[0].phone, '0912345678', p); }
  await db.q('delete from web_leads'); ok('số viết kiểu +84, 0084 vẫn nhận, đưa về 0…');
  r = await call('POST', '/api/leads', { name: 'Bot', phone: '0901234567', website: 'x' }); assert.strictEqual(r.body.ok, true); assert.strictEqual(r.body.id, undefined); ok('ô ẩn chống máy tự điền');
  r = await call('POST', '/api/leads', { name: 'Bot nhanh', phone: '0901234567', _ms: 300 }); assert.strictEqual(r.body.ok, true); assert.strictEqual(r.body.id, undefined); ok('gửi quá nhanh sau khi mở trang: bỏ qua');
  r = await call('POST', '/api/leads', { name: 'Không tiêu đề', phone: '0901234560' }, null, { 'X-ITTs': '' }); assert.ok(r.body.id); await db.q('delete from web_leads'); ok('form công khai không cần tiêu đề chống CSRF');
  { /* Conversions API (server/meta.js): Facebook là máy giả, khóa giả */
    const goc = global.fetch, gui = [], E = process.env; E.META_CAPI_ACCESS_TOKEN = 'khoa-gia'; E.META_DATASET_ID = '1234567890123';
    global.fetch = async (u, o) => { if (!/graph\.facebook\.com/.test(String(u))) return goc(u, o); gui.push({ u: String(u), b: JSON.parse(o.body).data[0] }); return { ok: true, status: 200, json: async () => ({ events_received: 1 }) }; };
    const fb = { id: 'ma-su-kien-1', px: '1234567890123', url: 'https://x/', ck: 1, fbp: 'fb.1.1700000000000.123456' }, lead = (f, o = {}) => call('POST', '/api/leads', Object.assign({ name: 'Lan', phone: '0901234561', note: String(gui.length) + Math.random(), _fb: f }, o));
    r = await lead(fb); assert.ok(r.body.id); assert.deepStrictEqual([gui.length, gui[0].b.event_name, gui[0].b.event_id, gui[0].b.user_data.fbp, gui[0].b.user_data.ph], [1, 'Lead', 'ma-su-kien-1', fb.fbp, undefined]); assert.ok(!/khoa-gia/.test(gui[0].u)); ok('form gửi Facebook cùng mã sự kiện; chưa tích ô thì không có số điện thoại');
    r = await lead(fb, { qc: 'Có' }); assert.ok(/^[0-9a-f]{64}$/.test(gui[1].b.user_data.ph[0]) && !/0901234561|901234561/.test(JSON.stringify(gui[1].b))); ok('tích ô thì gửi số đã băm, không có số thật');
    r = await lead(Object.assign({}, fb, { ck: 0 })); assert.ok(r.body.id); r = await lead(Object.assign({}, fb, { px: '999' })); r = await lead('rác', { phone: '0901234562' }); assert.ok(r.body.id); assert.strictEqual(gui.length, 2); ok('không đồng ý gì, sai mã Pixel, dữ liệu rác: không gửi, đăng ký vẫn nhận');
    { const M = require('../server/meta'), h = 'thetutors.edu.vn', o = { ev: 'Lead', id: 'ma-su-kien-2', host: h, ip: '1.2.3.4', ua: 'Mozilla', phone: '0901234561', url: 'https://' + h + '/thanh-vien-dac-biet/TV-ABC123/?ve=1' };
      const e = M.suKien({ ...o, ck: false, qc: true }); assert.deepStrictEqual([e.action_source, Object.keys(e.user_data).join(), e.event_source_url], ['system_generated', 'ph', undefined]);
      assert.strictEqual(M.suKien({ ...o, ck: true }).event_source_url, 'https://' + h + '/'); ok('chỉ tích ô số điện thoại: không kèm IP, trình duyệt, link; link có mã thành viên không gửi đi'); }
    const bao = (b, h) => call('POST', '/api/do-luong-fb', Object.assign({ ev: 'Contact', ten: 'Gọi 0901234561' }, fb, b), null, h); await bao(); assert.deepStrictEqual([gui.length, gui[2].b.custom_data.content_name], [3, 'Gọi ']); await bao({ ev: 'Purchase' }); r = await bao({}, { 'X-ITTs': '' }); assert.strictEqual(r.status, 403); assert.strictEqual(gui.length, 3);
    for (let i = 0; i < 30; i++) await bao(); assert.ok(gui.length <= 23, String(gui.length)); ok('bấm liên hệ: chỉ nhận tên sự kiện cho phép, chặn gọi từ nơi khác, chặn gọi dồn');
    global.fetch = goc; delete E.META_CAPI_ACCESS_TOKEN; delete E.META_DATASET_ID; await db.q('delete from web_leads'); }
  { const x = await call('POST', '/api/leads', { name: 'Báo email', phone: '0911111111' }); const k = (await db.q('select sheet_key from web_leads where id = $1', [x.body.id])).rows[0].sheet_key;
    let n = await call('GET', '/api/leads/notify?id=' + x.body.id + '&k=0000000000000000000000000000000f'); assert.deepStrictEqual([n.body.valid, n.body.to], [false, []]);
    n = await call('GET', '/api/leads/notify?id=' + x.body.id + '&k=' + k); assert.deepStrictEqual([n.body.valid, n.body.to], [true, null]);
    n = await call('GET', '/api/leads/notify?id=' + x.body.id + '&k=' + k); assert.deepStrictEqual([n.body.valid, n.body.to], [false, []]); ok('Apps Script hỏi người nhận email: đúng mã, một lần'); await db.q('delete from web_leads'); }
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
  for (let i = 0; i < 5; i++) await call('POST', '/api/leads', { name: 'Cùng số ' + i, phone: '0977777777', note: String(i) }, null, { 'X-Forwarded-For': '3.3.3.' + i });
  r = await call('POST', '/api/leads', { name: 'Cùng số 6', phone: '0977777777', note: '6' }, null, { 'X-Forwarded-For': '3.3.4.1' }); assert.strictEqual(r.body.error, 'too_many'); ok('một số điện thoại tối đa 5 lượt/ngày');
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
  /* Xuất bản lên web ngay: ngoài Vercel production không gọi GitHub (không đăng web thật), ghi lý do để admin hiện "Chờ lượt tự động" */
  r = await call('GET', '/api/content', undefined, ed); assert.strictEqual(r.body.versions[0].buildErr, 'not_prod'); assert.strictEqual(r.body.versions[0].buildAt, null);
  r = await call('POST', '/api/content/build', {}, ed); assert.strictEqual(r.body.ok, false); assert.strictEqual(r.body.buildErr, 'not_prod');
  r = await call('POST', '/api/content/build', {}); assert.strictEqual(r.status, 401); ok('xuất bản: máy dev, kiểm thử không gọi GitHub; nút Đưa lên web ngay cần đăng nhập');
  const tmp = require('os').tmpdir() + '/noi-dung-test.json', tmpImg = require('fs').mkdtempSync(require('os').tmpdir() + '/anh-'); require('fs').writeFileSync(tmp, '{}');
  let got = await pull(tmp, tmpImg); assert.strictEqual(got.changed, true); assert.strictEqual(JSON.parse(require('fs').readFileSync(tmp)).settings.siteName, 'Bản 1');
  got = await pull(tmp, tmpImg); assert.strictEqual(got.changed, false); ok('workflow lấy bản xuất bản về file noi-dung.json');
  const XB = require('fs').readFileSync(tmp, 'utf8'); require('fs').writeFileSync(tmp, '{"dev":"sửa tay"}'); assert.strictEqual(await markLive(tmp), 0); ok('file khác bản xuất bản thì không ghi đã lên web');
  require('fs').writeFileSync(tmp, XB);
  assert.strictEqual(await markLive(tmp), 1);
  r = await call('GET', '/api/content', undefined, ed); assert.ok(r.body.published.deployedAt); assert.strictEqual(r.body.live.settings.siteName, 'Bản 1'); ok('ghi đã lên web');
  require('fs').writeFileSync(tmp, '{"dev":"sửa tay"}'); got = await pull(tmp, tmpImg); assert.strictEqual(got.changed, false); ok('dev sửa file trong git: bản đã lên web không ghi đè');
  r = await call('PUT', '/api/content/draft', { data: Object.assign({}, C1, { settings: { siteName: 'Bản 2', googleOn: true } }), rev: 1 }, ed);
  await call('POST', '/api/content/publish', {}, ed);
  r = await call('POST', '/api/content/restore', { id: 1 }, ed); assert.strictEqual(r.body.draft.data.settings.siteName, 'Bản 1'); assert.strictEqual(r.body.versions.length, 2); ok('quay lại bản cũ');
  assert.strictEqual(r.body.draft.data.settings.googleOn, true); ok('lấy lại bản cũ giữ công tắc Cho Google hiện web của bản nháp hiện tại');
  /* Ảnh tải lên: chỉ nhận JPG/PNG/WebP thật, trùng thì một bản, trả ảnh công khai, không xóa ảnh đang dùng, workflow chép ảnh vào repo */
  { const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    r = await call('POST', '/api/images', { data: 'data:image/png;base64,' + PNG, name: 'logo.png', w: 1, h: 1 }); assert.strictEqual(r.status, 401); ok('tải ảnh: phải đăng nhập');
    r = await call('POST', '/api/images', { data: 'data:image/svg+xml;base64,' + Buffer.from('<svg onload="alert(1)"/>').toString('base64') }, ed); assert.strictEqual(r.body.error, 'bad_image');
    r = await call('POST', '/api/images', { data: 'data:image/png;base64,' + Buffer.from('<html>không phải ảnh</html>').toString('base64') }, ed); assert.strictEqual(r.body.error, 'bad_image'); ok('chặn SVG và file giả đuôi ảnh');
    r = await call('POST', '/api/images', { data: 'data:image/png;base64,' + PNG, name: 'logo.png', w: 1, h: 1 }, ed); const im = r.body.image;
    assert.ok(/^assets\/img\/up\/[0-9a-f]{20}\.png$/.test(im.path)); assert.strictEqual(im.by, 'soan1');
    r = await call('POST', '/api/images', { data: 'data:image/png;base64,' + PNG, name: 'lan 2' }, ed); assert.strictEqual(r.body.image.id, im.id);
    r = await call('GET', '/api/images', undefined, ed); assert.strictEqual(r.body.images.length, 1); ok('lưu ảnh, tải trùng chỉ một bản, danh sách ảnh');
    let rr = await fetch(base + '/api/index?__p=__anh&f=' + im.id + '.png'); assert.strictEqual(rr.status, 200); assert.strictEqual(rr.headers.get('content-type'), 'image/png'); assert.ok(/immutable/.test(rr.headers.get('cache-control'))); assert.strictEqual(Buffer.from(await rr.arrayBuffer()).toString('base64'), PNG);
    rr = await fetch(base + '/api/index?__p=__anh&f=' + im.id + '.jpg'); assert.strictEqual(rr.status, 404);
    rr = await fetch(base + '/api/index?__p=__anh&f=../../etc/passwd'); assert.strictEqual(rr.status, 404); ok('người xem tải ảnh (không cần đăng nhập), sai đuôi hay đường dẫn lạ ra 404');
    const D0 = (await call('GET', '/api/content', undefined, ed)).body.draft;
    r = await call('PUT', '/api/content/draft', { data: Object.assign({}, D0.data, { settings: { siteName: 'Có logo', logo: im.path } }), rev: D0.rev }, ed);
    r = await call('DELETE', '/api/images/' + im.id, undefined, ed); assert.strictEqual(r.body.error, 'in_use'); ok('không xóa ảnh đang dùng');
    await call('POST', '/api/content/publish', {}, ed);
    got = await pull(tmp, tmpImg); assert.deepStrictEqual(got.images, [im.id + '.png']); assert.ok(require('fs').existsSync(tmpImg + '/' + im.id + '.png')); ok('workflow chép ảnh đang dùng vào repo');
    const D1 = (await call('GET', '/api/content', undefined, ed)).body.draft;
    r = await call('PUT', '/api/content/draft', { data: Object.assign({}, D1.data, { analytics: { gtm: 'GTM-LA' } }), rev: D1.rev }, ed); assert.strictEqual(r.body.kept, true); D1.rev = r.body.rev;
    r = await call('GET', '/api/content', undefined, ed); assert.notStrictEqual(((r.body.draft.data || {}).analytics || {}).gtm, 'GTM-LA'); ok('người soạn không đổi được mã đo lường, địa chỉ app học');
    await call('PUT', '/api/content/draft', { data: Object.assign({}, D1.data, { settings: { siteName: 'Bỏ logo' } }), rev: D1.rev }, ed); await call('POST', '/api/content/publish', {}, ed);
    r = await call('DELETE', '/api/images/' + im.id, undefined, ed); assert.strictEqual(r.body.ok, true); ok('xóa ảnh không còn dùng'); }
  /* Bản nháp cũ chưa có chủ đề hỏi đáp: máy chủ bổ sung theo src/noi-dung.json khi đọc và khi xuất bản */
  { const R = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'src', 'noi-dung.json'), 'utf8')); const q0 = (R.faq || [])[0];
    if (q0 && ((R.sections || {})['hoi-dap'] || {}).groupNames) {
      const old = { settings: { siteName: 'Bản cũ' }, sections: { 'hoi-dap': { on: true } }, faq: [{ q: q0.q, a: 'x' }] };
      r = await call('GET', '/api/content', undefined, ed); r = await call('PUT', '/api/content/draft', { data: old, rev: r.body.draft.rev }, ed);
      r = await call('GET', '/api/content', undefined, ed); assert.deepStrictEqual(r.body.draft.data.sections['hoi-dap'].groupNames, R.sections['hoi-dap'].groupNames); assert.strictEqual(r.body.draft.data.faq[0].g, q0.g);
      await call('POST', '/api/content/publish', {}, ed); r = await call('GET', '/api/content', undefined, ed); assert.strictEqual(r.body.live.faq[0].g, q0.g); ok('bản nháp cũ thiếu chủ đề hỏi đáp: tự bổ sung khi đọc và khi xuất bản');
    } }

  /* Đường dẫn bí mật của trang quản trị */
  r = await call('GET', '/api/__trang?s=quan-tri&d=1'); assert.strictEqual(r.status, 200); assert.ok(/Quản trị web/.test(r.text)); assert.ok(/noindex/.test(r.headers.get('x-robots-tag'))); assert.ok(/frame-ancestors 'none'/.test(r.headers.get('content-security-policy'))); ok('chưa đặt đường dẫn: trang quản trị ở /quan-tri/, có noindex, CSP');
  { const app = new URL(JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'src', 'noi-dung.json'), 'utf8')).settings.appUrl).origin;
    assert.ok(r.headers.get('content-security-policy').includes("script-src 'self' 'unsafe-inline' " + app)); ok('CSP trang quản trị lấy gốc Địa chỉ app học (' + app + ')'); }
  r = await call('GET', '/api/__trang?s=quan-tri'); assert.deepStrictEqual([r.status, r.headers.get('location')], [308, '/quan-tri/']); ok('thiếu / cuối thì chuyển sang có /');
  r = await call('GET', '/api/__trang?s=quan-trj&d=1'); assert.strictEqual(r.status, 404); assert.ok(/Không tìm thấy/.test(r.text)); ok('sai đường dẫn: trang 404 như mọi trang không có');
  r = await call('GET', '/api/__trang?s=quan-tri&f=..%2Fserver%2Fapp.js&d=1'); assert.strictEqual(r.status, 404); ok('không đọc được file ngoài danh sách');
  r = await call('GET', '/api/settings/security', undefined, ed); assert.strictEqual(r.status, 403);
  r = await call('GET', '/api/settings/security', undefined, ad.token); assert.deepStrictEqual(r.body, { adminPath: 'quan-tri', source: 'default' });
  for (const bad of ['admin', 'quan-tri', 'ngan', 'co hoa 1234', 'abc/def-1234', 'vstep']) { r = await call('PUT', '/api/settings/security', { adminPath: bad }, ad.token); assert.strictEqual(r.body.error, 'bad_path', bad); }
  r = await call('PUT', '/api/settings/security', { adminPath: 'qt-bi-mat-123' }, ed); assert.strictEqual(r.status, 403);
  r = await call('PUT', '/api/settings/security', { adminPath: '/qt-bi-mat-123/' }, ad.token); assert.deepStrictEqual(r.body, { adminPath: 'qt-bi-mat-123', source: 'db' });
  r = await call('GET', '/api/__trang?s=quan-tri&d=1'); assert.strictEqual(r.status, 404);
  r = await call('GET', '/api/__trang?s=qt-bi-mat-123&f=trang.js&d=1'); assert.strictEqual(r.status, 200); assert.ok(/javascript/.test(r.headers.get('content-type'))); ok('chỉ Quản trị đổi được đường dẫn; đổi xong đường dẫn cũ 404, đường dẫn mới mở được');
  r = await call('GET', '/api/me', undefined, ad.token); assert.strictEqual(r.body.adminPath, 'qt-bi-mat-123'); ok('/api/me trả địa chỉ hiện tại cho bánh răng trên web');
  process.env.ADMIN_PATH_FORCE = 'cuu-ho-2026'; await new Promise((ok2) => setTimeout(ok2, 2100)); r = await call('GET', '/api/__trang?s=cuu-ho-2026&d=1'); assert.strictEqual(r.status, 200);
  r = await call('PUT', '/api/settings/security', { adminPath: 'qt-khac-12345' }, ad.token); assert.strictEqual(r.body.error, 'forced'); delete process.env.ADMIN_PATH_FORCE; ok('quên địa chỉ: biến ADMIN_PATH_FORCE mở lại được trang quản trị');
  { await call('POST', '/api/users', { username: 'tre2', role: 'sales', password: 'tam-12345' }, ad.token); const x = await call('POST', '/api/auth/login', { login: 'tre2', password: 'tam-12345' });
    await db.q(`update web_users set temp_until = now() - interval '1 minute' where username = 'tre2'`);
    r = await call('POST', '/api/auth/password', { password: 'Mat-Khau-Rieng-9' }, x.body.token); assert.strictEqual(r.body.error, 'temp_expired'); ok('mật khẩu tạm quá hạn: phiên cũ cũng không đổi mật khẩu được'); }
  r = await db.q(`select target from web_admin_log where action = 'security.admin_path'`); assert.ok(!JSON.stringify(r.rows).includes('qt-bi-mat')); ok('nhật ký không ghi đường dẫn bí mật');

  r = await call('POST', '/api/auth/logout', {}, ed); assert.ok(/Max-Age=0/.test(r.setCookie)); r = await call('GET', '/api/me', undefined, ed); assert.strictEqual(r.status, 401); ok('đăng xuất (xóa cookie)');
  r = await call('GET', '/api/khong-co', undefined, ad.token); assert.strictEqual(r.status, 404); ok('404');

  /* Admin app vừa xuất bản: ai gọi cũng được, không đọc gì gửi vào; mỗi số bản chỉ xin dựng lại một lần trong 2 giờ */
  { const XB = require('./app-xuat-ban.js'), that = global.fetch; global.fetch = (u, o) => (String(u).startsWith(XB.goc()) ? Promise.resolve(new Response('window.ITTS_CONTENT_ID = 999999;\nwindow.ITTS_CONTENT = {};')) : that(u, o));
    r = await call('POST', '/api/app-moi', { id: 'x; rm' }); global.fetch = that; assert.strictEqual(r.status, 200); assert.deepStrictEqual([r.body.ok, r.body.moi, r.body.goi], [true, true, false]);
    assert.deepStrictEqual([await XB.xinGoi(db, 8), await XB.xinGoi(db, 8), await XB.xinGoi(db, 9)], [true, false, true]); await db.q(`update web_settings set updated_at = now() - interval '3 hours' where key = 'app_moi'`); assert.strictEqual(await XB.xinGoi(db, 9), true); ok('báo có bản admin app mới, không gọi dồn'); }
  srv.close(); await db.close();
  console.log(`API: ${n} kiểm tra đều đạt`);
})().catch(async (e) => { console.error('LỖI:', e); await db.close().catch(() => {}); process.exit(1); });
