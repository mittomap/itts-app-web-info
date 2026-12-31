/* Máy chủ API của website giới thiệu (thetutors.edu.vn/api):
   - Đăng nhập Quản trị web bằng tên đăng nhập + mật khẩu, tài khoản và vai trò nhân sự.
   - Nhận form Đăng ký tư vấn, lưu vào Postgres; Quản trị web xem, sửa, đổi trạng thái, xóa.
   - Nội dung web: bản nháp dùng chung, xuất bản, lịch sử bản (workflow tự dựng lại web từ bản mới nhất).
   Chạy trên Vercel qua api/index.js (vercel.json chuyển mọi /api/* về đây); chạy thử trên máy: node scripts/api-dev.js.
   Mô tả API và vận hành: README mục "Máy chủ API"; bảo mật (cookie phiên, CSRF, đường dẫn bí mật của trang quản trị...): docs/bao-mat.md. */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const db = require('./db');
const taiTro = require('./tai-tro'); /* chỉ đưa tiếp sang app */

const ROLES = ['admin', 'editor', 'sales'];
const CAN = { content: ['admin', 'editor'], leads: ['admin', 'sales'], users: ['admin'] };
const SESSION_IDLE_DAYS = 7, SESSION_MAX_DAYS = 30; /* phiên tự gia hạn khi còn dùng, tối đa 30 ngày từ lúc đăng nhập */
const TEMP_PW_DAYS = 3;                              /* mật khẩu tạm phải đổi trong 3 ngày */
const COOKIE = '__Host-itts_ss';                     /* __Host-: chỉ gửi qua https, đúng tên miền này, Path=/ */
const CSRF_HEADER = 'x-itts';                        /* trang quản trị gửi kèm; trang lạ không gửi được tiêu đề này mà không qua CORS */
const meta = require('./meta');
const LEAD_FIELDS = ['name', 'phone', 'kind', 'plan', 'months', 'price', 'discount', 'promo', 'promoBad', 'owned', 'student', 'qc', 'exam', 'course', 'goal', 'when', 'note',
  'page', 'button', 'source', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid', 'ttclid', 'landing', 'ref', 'timeVN', 'time'];
/* +84 912…, 0084…, 84912…, (0)912… đều về 0912…; số lặp một chữ số (0000000000) không nhận */
const phoneOf = (v) => String(v || '').replace(/[^\d+]/g, '').replace(/^(?:\+|00)?84(?=0?\d{9}$)0?/, '0');
const okPhone = (p) => /^0\d{9}$/.test(p) && !/^0(\d)\1{8}$/.test(p);
const LEAD_EDIT = ['name', 'phone', 'plan', 'promo', 'exam', 'course', 'goal', 'when', 'note'];

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
class HttpError extends Error { constructor(status, code, message) { super(message); this.status = status; this.code = code; } }
const fail = (status, code, message) => { throw new HttpError(status, code, message); };

/* ---------- Mật khẩu: scrypt$<salt>$<băm> ---------- */
const hashPw = (pw) => { const salt = crypto.randomBytes(16).toString('hex'); return 'scrypt$' + salt + '$' + crypto.scryptSync(String(pw), salt, 64).toString('hex'); };
const checkPw = (pw, h) => {
  const m = /^scrypt\$([0-9a-f]+)\$([0-9a-f]+)$/.exec(h || ''); if (!m) return false;
  const a = crypto.scryptSync(String(pw), m[1], 64), b = Buffer.from(m[2], 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
const weakPw = (pw, u) => {
  const s = String(pw || ''), l = s.toLowerCase();
  return s.length < 8 || /^(admin|password|matkhau|12345678|123456789|qwerty)/.test(l) || (u && (l === String(u.username || '').toLowerCase() || (u.email && l === u.email.toLowerCase())));
};
const okUsername = (s) => /^[a-z0-9._-]{3,40}$/i.test(String(s || ''));
const okEmail = (e) => !e || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
/* Băm giả khi không có tài khoản: trả lời lâu như khi có, để không dò được tên đăng nhập nào tồn tại qua thời gian trả lời */
const DUMMY_HASH = hashPw(crypto.randomBytes(12).toString('hex'));

const pubUser = (u) => ({ id: u.id, username: u.username, email: u.email, name: u.name, role: u.role, mustChange: !!u.must_change });
const USER_COLS = 'id, username, email, name, role, disabled, must_change, temp_until, created_at, last_login_at';

/* ---------- Đọc yêu cầu ---------- */
async function readBody(req) {
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}); /* null, số, mảng: coi như không gửi gì */
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return obj(req.body); /* Vercel đã đọc sẵn JSON */
  let raw = typeof req.body === 'string' ? req.body : Buffer.isBuffer(req.body) ? req.body.toString('utf8') : null;
  if (raw === null) {
    raw = await new Promise((ok, no) => {
      let n = 0; const parts = [];
      req.on('data', (c) => { n += c.length; if (n > 3 * 1024 * 1024) { no(new HttpError(413, 'too_large', 'Dữ liệu gửi lên quá lớn')); req.destroy(); } else parts.push(c); });
      req.on('end', () => ok(Buffer.concat(parts).toString('utf8')));
      req.on('error', no);
    });
  }
  if (!raw) return {};
  if (/^application\/x-www-form-urlencoded/i.test(req.headers['content-type'] || '')) return Object.fromEntries(new URLSearchParams(raw)); /* app học gửi kiểu này để trình duyệt không phải hỏi trước (preflight) */
  try { return obj(JSON.parse(raw)); } catch (e) { fail(400, 'bad_json', 'Dữ liệu gửi lên không đúng định dạng'); }
}
/* IP người gọi: Vercel tự ghi x-real-ip / x-vercel-forwarded-for (người ngoài không giả được); máy dev thì lấy x-forwarded-for hoặc socket */
const ipOf = (req) => String(req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || '').split(',')[0].trim().slice(0, 64);

/* ---------- Cookie phiên ----------
   Mã phiên nằm trong cookie HttpOnly (JavaScript trên trang không đọc được, lỡ có lỗi XSS cũng không lấy cắp được phiên),
   Secure (chỉ gửi qua https), SameSite=Strict (trang khác không gửi kèm được: chặn CSRF lớp thứ nhất). */
const cookieOf = (req) => { const m = new RegExp('(?:^|;\\s*)' + COOKIE + '=([A-Za-z0-9_-]{20,})').exec(String(req.headers.cookie || '')); return m ? m[1] : ''; };
const setCookie = (res, tok) => res.setHeader('Set-Cookie', tok
  ? `${COOKIE}=${tok}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_MAX_DAYS * 86400}`
  : `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`);

/* CSRF lớp thứ hai: yêu cầu thay đổi dữ liệu (và đăng nhập) phải có tiêu đề x-itts và, nếu trình duyệt gửi Origin, Origin phải đúng tên miền này */
function sameOrigin(req) {
  if (req.headers[CSRF_HEADER] !== '1') fail(403, 'csrf', 'Yêu cầu không hợp lệ, tải lại trang rồi thử lại');
  const o = req.headers.origin;
  if (o && o !== 'null') { let h = ''; try { h = new URL(o).host; } catch (e) { /* sai định dạng */ }
    if (h !== String(req.headers['x-forwarded-host'] || req.headers.host || '')) fail(403, 'csrf', 'Yêu cầu không hợp lệ, tải lại trang rồi thử lại'); }
}

async function currentUser(req, { allowMustChange = false } = {}) {
  const tok = cookieOf(req);
  if (!tok) fail(401, 'no_session', 'Bạn chưa đăng nhập');
  const r = await db.q(
    `update web_sessions set last_seen_at = now(),
            expires_at = least(created_at + interval '${SESSION_MAX_DAYS} days', greatest(expires_at, now() + interval '${SESSION_IDLE_DAYS} days'))
       where token_hash = $1 and expires_at > now() returning user_id`, [sha(tok)]);
  if (!r.rows.length) fail(401, 'no_session', 'Phiên đăng nhập đã hết hạn, đăng nhập lại nhé');
  const u = (await db.q('select * from web_users where id = $1', [r.rows[0].user_id])).rows[0];
  if (!u || u.disabled) fail(403, 'disabled', 'Tài khoản đang tạm khóa, liên hệ người quản trị');
  u.tokenHash = sha(tok);
  if (u.must_change && u.temp_until && new Date(u.temp_until) < new Date()) { await db.q('delete from web_sessions where user_id = $1', [u.id]); fail(401, 'temp_expired', 'Mật khẩu tạm đã quá hạn, nhờ người quản trị đặt mật khẩu tạm mới'); }
  if (u.must_change && !allowMustChange) fail(403, 'must_change', 'Cần đổi mật khẩu tạm trước khi tiếp tục');
  return u;
}
const need = (u, what) => { if (!CAN[what].includes(u.role)) fail(403, 'forbidden', 'Tài khoản chưa có quyền làm việc này'); };
const log = (by, action, target, detail) => db.q('insert into web_admin_log (by_id, action, target, detail) values ($1, $2, $3, $4)', [by, action, String(target || ''), detail ? JSON.stringify(detail) : null]);

/* ---------- Đăng nhập ---------- */
async function login(req, res, b) {
  const name = String(b.login || '').trim().toLowerCase().slice(0, 200), pw = String(b.password || '');
  if (!name || !pw) fail(400, 'bad_login', 'Nhập tên đăng nhập và mật khẩu');
  const ip = ipOf(req);
  const u = (await db.q(`select * from web_users where lower(username) = $1 or (email <> '' and lower(email) = $1) order by (lower(username) = $1) desc limit 1`, [name])).rows[0];
  const who = u ? u.username.toLowerCase() : name; /* gõ tên hay email thì cũng đếm chung một tài khoản */
  const f = (await db.q(
    `select (select count(*) from web_login_fails where login = $1 and at > now() - interval '15 minutes')::int as n,
            (select count(*) from web_login_fails where login = $1 and ip = $2 and at > now() - interval '15 minutes')::int as l,
            (select count(*) from web_login_fails where ip = $2 and $2 <> '' and at > now() - interval '15 minutes')::int as i,
            exists (select 1 from web_admin_log where action = 'login' and by_id = $3 and $2 <> '' and detail->>'ip' = $2 and at > now() - interval '30 days') as quen`, [who, ip, u ? u.id : null])).rows[0];
  /* Chống dò mật khẩu, tính trong 15 phút: một máy sai 8 lần với một tài khoản, hoặc sai 30 lần với mọi tên thì máy đó phải đợi.
     Một tài khoản bị sai từ 50 lần (nhiều máy cùng dò) thì chỉ mạng đã từng đăng nhập đúng tài khoản đó trong 30 ngày được thử tiếp:
     người dò đổi IP không đi tiếp được, còn nhân sự ở chỗ làm quen thuộc vẫn vào được */
  if (f.l >= 8 || f.i >= 30 || (f.n >= 50 && !f.quen)) fail(429, 'too_many', 'Sai mật khẩu nhiều lần, đợi 15 phút rồi thử lại');
  if (!checkPw(pw, u ? u.password_hash : DUMMY_HASH) || !u) {
    await db.q('insert into web_login_fails (login, ip) values ($1, $2)', [who, ip]);
    if (f.l + 1 === 8) await log(u ? u.id : null, 'login.locked', who, { ip });
    fail(400, 'wrong_password', 'Tên đăng nhập hoặc mật khẩu chưa đúng');
  }
  if (u.disabled) fail(403, 'disabled', 'Tài khoản đang tạm khóa, liên hệ người quản trị');
  if (u.must_change && u.temp_until && new Date(u.temp_until) < new Date()) fail(403, 'temp_expired', 'Mật khẩu tạm đã quá hạn, nhờ người quản trị đặt mật khẩu tạm mới');
  const token = crypto.randomBytes(32).toString('base64url');
  await db.q(`insert into web_sessions (token_hash, user_id, ua, expires_at) values ($1, $2, $3, now() + interval '${SESSION_IDLE_DAYS} days')`,
    [sha(token), u.id, String(req.headers['user-agent'] || '').slice(0, 200)]);
  await db.q('delete from web_sessions where user_id = $1 and expires_at < now()', [u.id]);
  await db.q('update web_users set last_login_at = now() where id = $1', [u.id]);
  await db.q(`delete from web_login_fails where at < now() - interval '1 day' or (login = $1 and ip = $2)`, [who, ip]); /* vào được rồi thì xóa lượt gõ sai của chính máy này */
  await log(u.id, 'login', u.username, { ip });
  setCookie(res, token);
  return { user: pubUser(u) };
}

async function changePassword(u, b) {
  const nw = String(b.password || '');
  /* Đang dùng mật khẩu tạm (vừa đăng nhập bằng nó) thì không hỏi lại mật khẩu cũ */
  if (!u.must_change && !checkPw(String(b.old || ''), u.password_hash)) fail(400, 'wrong_password', 'Mật khẩu hiện tại chưa đúng');
  if (weakPw(nw, u)) fail(400, 'weak_password', 'Mật khẩu mới cần ít nhất 8 ký tự, không trùng tên đăng nhập hay email, không dùng mật khẩu dễ đoán');
  if (checkPw(nw, u.password_hash)) fail(400, 'same_password', 'Mật khẩu mới phải khác mật khẩu cũ');
  const r = await db.q('update web_users set password_hash = $2, must_change = false, temp_until = null where id = $1 returning *', [u.id, hashPw(nw)]);
  await db.q('delete from web_sessions where user_id = $1 and token_hash <> $2', [u.id, u.tokenHash]); /* đăng xuất các máy khác */
  await log(u.id, 'password.change', u.username);
  return { user: pubUser(r.rows[0]) };
}

/* ---------- Tài khoản nhân sự ---------- */
async function listUsers() {
  return { users: (await db.q(`select ${USER_COLS} from web_users order by disabled, role, lower(username)`)).rows };
}
async function addUser(me, b) {
  const username = String(b.username || '').trim(), email = String(b.email || '').trim().toLowerCase();
  if (!okUsername(username)) fail(400, 'bad_username', 'Tên đăng nhập 3–40 ký tự: chữ không dấu, số, dấu chấm, gạch');
  if (!okEmail(email)) fail(400, 'bad_email', 'Email chưa đúng');
  if (!ROLES.includes(b.role)) fail(400, 'bad_role', 'Chọn vai trò');
  if (String(b.password || '').length < 8) fail(400, 'weak_password', 'Mật khẩu tạm cần ít nhất 8 ký tự');
  if ((await db.q('select 1 from web_users where lower(username) = lower($1)', [username])).rows.length) fail(400, 'username_taken', 'Tên đăng nhập đã có người dùng');
  const r = await db.q(`insert into web_users (username, email, name, role, password_hash, must_change, temp_until) values ($1, $2, $3, $4, $5, true, now() + interval '${TEMP_PW_DAYS} days') returning ${USER_COLS}`,
    [username, email, String(b.name || '').trim().slice(0, 80), b.role, hashPw(b.password)]);
  await log(me.id, 'user.add', username, { role: b.role });
  return { user: r.rows[0] };
}
async function patchUser(me, id, b) {
  if (!/^[0-9a-f-]{36}$/.test(id)) fail(400, 'bad_id', 'Mã tài khoản không hợp lệ');
  const sets = [], p = [id];
  const add = (col, v) => { p.push(v); sets.push(`${col} = $${p.length}`); };
  if (b.role !== undefined) { if (!ROLES.includes(b.role)) fail(400, 'bad_role', 'Vai trò không hợp lệ'); add('role', b.role); }
  if (b.disabled !== undefined) add('disabled', !!b.disabled);
  if (b.name !== undefined) add('name', String(b.name).trim().slice(0, 80));
  if (b.email !== undefined) { const e = String(b.email).trim().toLowerCase(); if (!okEmail(e)) fail(400, 'bad_email', 'Email chưa đúng'); add('email', e); }
  if (b.password) { if (String(b.password).length < 8) fail(400, 'weak_password', 'Mật khẩu tạm cần ít nhất 8 ký tự'); add('password_hash', hashPw(b.password)); sets.push('must_change = true', `temp_until = now() + interval '${TEMP_PW_DAYS} days'`); }
  if (!sets.length) fail(400, 'nothing', 'Không có gì để sửa');
  if (id === me.id && ((b.role !== undefined && b.role !== 'admin') || b.disabled)) fail(400, 'self', 'Không tự bỏ quyền quản trị hay tự khóa tài khoản của mình');
  const r = await db.q(`update web_users set ${sets.join(', ')} where id = $1 returning ${USER_COLS}`, p);
  if (!r.rows.length) fail(404, 'not_found', 'Không tìm thấy tài khoản');
  if ((b.disabled || b.password) && id !== me.id) await db.q('delete from web_sessions where user_id = $1', [id]); /* khóa hay đặt lại mật khẩu: đăng xuất mọi máy */
  const d = Object.assign({}, b); if (d.password) d.password = '(đặt mật khẩu tạm)';
  await log(me.id, 'user.update', r.rows[0].username, d);
  return { user: r.rows[0] };
}

/* ---------- Đăng ký tư vấn ---------- */
const clip = (v, n = 600) => String(v == null ? '' : v).slice(0, n);

/* Nội dung web đang chạy (bản xuất bản mới nhất, chưa có thì file src/noi-dung.json đi kèm) */
async function liveContent() {
  const r = await db.q('select data from web_content_versions order by id desc limit 1');
  if (r.rows.length) return r.rows[0].data;
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'noi-dung.json'), 'utf8')); } catch (e) { return {}; }
}

/* Gửi thêm một bản sang Google Sheet (Apps Script) nếu Quản trị web còn điền đường dẫn ở Liên kết và form:
   giữ Sheet và email báo của Apps Script như trước. Lỗi thì bỏ qua (đăng ký đã nằm trong database). */
async function copyToSheet(data, extra) {
  /* CHỈ bản thật trên Vercel production mới chép sang Sheet. Máy dev, kiểm thử, CI, bản preview không chép:
     16/12/2026 dữ liệu thử lọt vào Sheet thật và bắn email "Đăng ký tư vấn mới" cho anh. */
  if (process.env.VERCEL_ENV !== 'production') return false;
  try {
    const url = String(((await liveContent()).leadForm || {}).endpoint || '').trim();
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) return false;
    const body = new URLSearchParams(); Object.keys(data).forEach((k) => body.append(k, data[k]));
    Object.keys(extra || {}).forEach((k) => body.append(k, extra[k]));
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 6000);
    const r = await fetch(url, { method: 'POST', body, signal: ctl.signal, redirect: 'follow' }); clearTimeout(t);
    return r.ok;
  } catch (e) { return false; }
}

/* Conversions API (server/meta.js). Chỉ gửi khi mã Pixel của trang trùng META_DATASET_ID (khóa đi theo mã). Không bao giờ làm hỏng việc nhận đăng ký */
const fbChung = (req, f) => ({ id: f.id, url: f.url, host: String(req.headers['x-forwarded-host'] || req.headers.host || '').replace(/^www\./, ''), ip: ipOf(req), ua: req.headers['user-agent'], ck: f.ck === 1, fbp: f.fbp, fbc: f.fbc });
const fbOk = (f) => !!f && typeof f === 'object' && !!process.env.META_DATASET_ID && String(f.px) === process.env.META_DATASET_ID;
async function fbLead(req, b, phone) {
  try { if (fbOk(b._fb)) await meta.gui(meta.suKien(Object.assign(fbChung(req, b._fb), { ev: 'Lead', phone, qc: b.qc === 'Có' }))); } catch (e) { /* bỏ qua */ }
}
async function fbBao(req, b) {
  if (b.ev === 'Contact' && fbOk(b) && !meta.quaNhieu(ipOf(req))) await meta.gui(meta.suKien(Object.assign(fbChung(req, b), { ev: 'Contact', ten: String(b.ten || '').replace(/\d{6,}/g, '') })));
  return { ok: true };
}

async function addLead(req, b) {
  if (b.website) return { ok: true }; /* ô ẩn chống máy tự điền */
  if (b._ms !== undefined && +b._ms < 1500) return { ok: true }; /* gửi chưa tới 1,5 giây sau khi mở trang: máy tự điền, bỏ qua lặng lẽ */
  const name = clip(b.name, 80).trim(), phone = phoneOf(b.phone);
  if (name.length < 2) fail(400, 'bad_name', 'Bạn nhập họ tên giúp trung tâm nhé');
  if (!okPhone(phone)) fail(400, 'bad_phone', 'Số điện thoại chưa đúng, cần 10 số và bắt đầu bằng 0');
  const ip = ipOf(req);
  const n = +(await db.q(`select count(*) from web_leads where ip = $1 and $1 <> '' and created_at > now() - interval '1 hour'`, [ip])).rows[0].count;
  if (n >= 15) fail(429, 'too_many', 'Bạn đã gửi nhiều lần, trung tâm sẽ liên hệ lại sớm');
  /* Một số điện thoại tối đa 5 lượt / ngày; cả web tối đa 300 lượt / giờ (bị gửi rác hàng loạt thì database không bị lấp đầy) */
  const lim = (await db.q(`select (select count(*) from web_leads where phone = $1 and created_at > now() - interval '1 day')::int as p,
                                  (select count(*) from web_leads where created_at > now() - interval '1 hour')::int as a`, [phone])).rows[0];
  if (lim.p >= 5) fail(429, 'too_many', 'Số này đã đăng ký rồi, trung tâm sẽ liên hệ lại sớm');
  if (lim.a >= 300) fail(429, 'busy', 'Hệ thống đang nhận quá nhiều đăng ký, bạn nhắn Zalo hoặc gọi hotline giúp trung tâm nhé');
  const dup = (await db.q(`select id from web_leads where phone = $1 and created_at > now() - interval '2 minutes' and coalesce(data->>'plan', '') = $2 and coalesce(data->>'note', '') = $3`, [phone, clip(b.plan), clip(b.note)])).rows[0];
  if (dup) return { ok: true, id: +dup.id, dup: true }; /* bấm gửi 2 lần */
  const data = {}; LEAD_FIELDS.forEach((k) => { if (b[k] !== undefined && b[k] !== '') data[k] = clip(b[k]); });
  data.phone = phone; data.name = name;
  const key = crypto.randomBytes(16).toString('hex');
  const r = await db.q('insert into web_leads (name, phone, data, ip, sheet_key) values ($1, $2, $3, $4, $5) returning id', [name, phone, JSON.stringify(data), ip, key]);
  await Promise.all([copyToSheet(data, { _lead: r.rows[0].id, _k: key }), fbLead(req, b, phone)]);
  return { ok: true, id: +r.rows[0].id };
}

/* Apps Script hỏi: đăng ký vừa chép sang Sheet thì gửi email báo cho ai. Chỉ trả lời đúng một lần, trong 15 phút, khi có đúng mã
   máy chủ đã gửi kèm (người ngoài không đoán được). to = null: Quản trị web chưa đặt, Apps Script dùng NOTIFY_EMAIL của nó. */
async function notifyTo(query) {
  const id = String(query.id || ''), k = String(query.k || '');
  /* valid: đăng ký này đúng do máy chủ chép sang. Apps Script bản mới chỉ ghi vào Sheet khi valid, nên ai biết đường dẫn /exec
     (lộ trong repo công khai) cũng không gửi rác thẳng vào Sheet được. */
  if (!/^\d+$/.test(id) || !/^[0-9a-f]{32}$/.test(k)) return { valid: false, to: [] };
  const r = await db.q(`update web_leads set sheet_key = null where id = $1 and sheet_key = $2 and created_at > now() - interval '15 minutes' returning id`, [id, k]);
  if (!r.rows.length) return { valid: false, to: [] };
  const L = (await liveContent()).leadForm || {};
  if (L.notifyOn === false) return { valid: true, to: [] };
  const to = String(L.notifyEmails || '').split(/[\s,;]+/).filter((x) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x)).slice(0, 5);
  return { valid: true, to: to.length ? to : null };
}

async function listLeads(query) {
  const lim = Math.min(5000, Math.max(1, parseInt(query.limit, 10) || 2000));
  const rows = (await db.q(
    `select l.id, l.name, l.phone, l.data, l.status, l.handled, l.created_at, l.updated_at, u.username as updated_by
       from web_leads l left join web_users u on u.id = l.updated_by order by l.created_at desc limit $1`, [lim])).rows;
  const total = +(await db.q('select count(*) from web_leads')).rows[0].count;
  return { total, leads: rows.map((r) => Object.assign(r, { id: +r.id })) };
}
async function patchLead(me, id, b) {
  if (!/^\d+$/.test(id)) fail(400, 'bad_id', 'Mã đăng ký không hợp lệ');
  const cur = (await db.q('select * from web_leads where id = $1', [id])).rows[0];
  if (!cur) fail(404, 'not_found', 'Không tìm thấy đăng ký này, có thể đã bị xóa');
  const data = Object.assign({}, cur.data);
  let name = cur.name, phone = cur.phone;
  if (b.fields && typeof b.fields === 'object') LEAD_EDIT.forEach((k) => {
    if (b.fields[k] === undefined) return;
    const v = clip(b.fields[k]).trim();
    if (k === 'phone') { const p = phoneOf(v); if (!okPhone(p)) fail(400, 'bad_phone', 'Số điện thoại cần 10 số, bắt đầu bằng 0'); phone = p; data.phone = p; }
    else if (k === 'name') { if (v.length < 2) fail(400, 'bad_name', 'Nhập họ tên'); name = v; data.name = v; }
    else if (v) data[k] = v; else delete data[k];
  });
  const status = b.status !== undefined ? clip(b.status, 40).trim() || 'Mới' : cur.status;
  const handled = b.handled !== undefined ? clip(b.handled, 1000) : cur.handled;
  const r = await db.q(
    `update web_leads set name = $2, phone = $3, data = $4, status = $5, handled = $6, updated_at = now(), updated_by = $7 where id = $1
     returning id, name, phone, data, status, handled, created_at, updated_at`, [id, name, phone, JSON.stringify(data), status, handled, me.id]);
  return { lead: Object.assign(r.rows[0], { id: +r.rows[0].id, updated_by: me.username }) };
}
async function deleteLead(me, id) {
  if (!/^\d+$/.test(id)) fail(400, 'bad_id', 'Mã đăng ký không hợp lệ');
  const r = await db.q('delete from web_leads where id = $1 returning name, phone', [id]);
  if (!r.rows.length) fail(404, 'not_found', 'Không tìm thấy đăng ký này, có thể đã bị xóa');
  await log(me.id, 'lead.delete', r.rows[0].name + ' ' + r.rows[0].phone);
  return { ok: true };
}

/* ---------- Nội dung web ---------- */
const MAX_CONTENT = 2 * 1024 * 1024;
const okContent = (d) => {
  if (!d || typeof d !== 'object' || Array.isArray(d) || !d.settings || typeof d.settings !== 'object' || Array.isArray(d.settings) || !d.sections || typeof d.sections !== 'object') fail(400, 'bad_content', 'Nội dung không đúng định dạng của web');
  if (JSON.stringify(d).length > MAX_CONTENT) fail(413, 'too_large', 'Nội dung quá lớn');
};
const verRow = (r) => r && { id: +r.id, note: r.note, by: r.by || '', at: r.created_at, deployedAt: r.deployed_at, buildAt: r.build_at || null, buildErr: r.build_err || null };

/* ---------- Xuất bản là lên web ngay (17/12/2026) ----------
   Bấm Xuất bản: máy chủ gọi GitHub chạy NGAY workflow dong-bo-app.yml (dựng, kiểm tra, đăng; thường 4 đến 6 phút).
   Cần biến GH_DISPATCH_TOKEN trên Vercel (CI chép từ secret cùng tên): token GitHub loại fine-grained, chỉ repo này, quyền Actions: Read and write.
   Không có token hoặc GitHub lỗi: xuất bản vẫn thành công, lịch xuat-ban.yml (mỗi 10 phút, GitHub hay trễ) đưa lên sau. docs/bao-tri.md mục 9. */
const GH_REPO = 'mittomap/itts-app-web-info';
async function gh(pathname, opt = {}) {
  const tok = process.env.GH_DISPATCH_TOKEN;
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'itts-web', 'X-GitHub-Api-Version': '2022-11-28' };
  if (tok) headers.Authorization = 'Bearer ' + tok;
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 6000);
  try { return await fetch('https://api.github.com/repos/' + GH_REPO + pathname, { ...opt, headers: { ...headers, ...(opt.headers || {}) }, signal: ctl.signal }); }
  finally { clearTimeout(t); }
}
async function triggerBuild(id) {
  let err = null;
  /* Chỉ bản thật trên Vercel production mới gọi GitHub: máy dev, kiểm thử, bản preview không được đăng web thật */
  if (process.env.VERCEL_ENV !== 'production') err = 'not_prod';
  else if (!process.env.GH_DISPATCH_TOKEN) err = 'no_token';
  else {
    try {
      const r = await gh('/actions/workflows/dong-bo-app.yml/dispatches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref: 'main', inputs: { chi_dung: 'true' } }) });
      if (r.status !== 204) err = 'http_' + r.status;
    } catch (e) { err = 'net'; }
  }
  const r = await db.q('update web_content_versions set build_at = case when $2::text is null then now() else build_at end, build_err = $2 where id = $1 returning build_at, build_err', [id, err]);
  return r.rows[0] || {};
}
/* Admin app vừa xuất bản (giá, giờ trực, thời hạn...) thì gọi vào đây: tự hỏi app đang ở bản mấy, khác bản web đang chạy mới nhờ GitHub dựng lại. Ai gọi cũng được
   nhưng không gửi được gì vào, và mỗi bản chỉ gọi GitHub một lần trong 2 giờ (xinGoi). Hỏng thì lịch xuat-ban.yml (10 phút) tự thấy. docs/luong/dong-bo-app.md */
const XB = require('../scripts/app-xuat-ban.js'); let appXem = 0;
async function theoApp() {
  if (Date.now() - appXem < 5000) return { ok: true, cho: true }; appXem = Date.now();
  const id = await XB.soBan(5000); if (!id || id === XB.daLay()) return { ok: true, moi: false };
  if (process.env.VERCEL_ENV !== 'production' || !process.env.GH_DISPATCH_TOKEN) return { ok: true, moi: true, goi: false };
  if (!await XB.xinGoi(db, id)) return { ok: true, moi: true, cho: true };
  const r = await gh('/actions/workflows/dong-bo-app.yml/dispatches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref: 'main', inputs: { chi_dung: 'true' } }) }).catch(() => ({}));
  if (r.status !== 204) await db.q(`delete from web_settings where key = 'app_moi'`); /* chưa gọi được thì để lịch 10 phút gọi */
  return { ok: true, moi: true, goi: r.status === 204 };
}
/* Trạng thái lượt dựng cho bản mới nhất chưa lên web: hỏi GitHub (repo công khai), nhớ 15 giây để nhiều người mở admin không hỏi dồn */
let ghRunCache = { at: 0, key: '', val: null };
async function buildState(v) {
  if (!v || v.deployedAt || process.env.VERCEL_ENV !== 'production') return null;
  const since = new Date(Date.parse(v.buildAt || v.at) - 60000).toISOString();
  const key = v.id + since;
  if (ghRunCache.key === key && Date.now() - ghRunCache.at < 15000) return ghRunCache.val;
  let val = null;
  try {
    const r = await gh('/actions/workflows/dong-bo-app.yml/runs?per_page=5&created=>' + since);
    if (r.ok) {
      const run = ((await r.json()).workflow_runs || [])[0];
      /* Lượt hỏng vẫn xanh để GitHub không gửi mail (scripts/bao-loi.js): kết quả thật nằm ở việc dong-bo */
      let hong = false;
      if (run && run.status === 'completed') { const jr = await gh('/actions/runs/' + run.id + '/jobs'); hong = jr.ok && ((await jr.json()).jobs || []).some((x) => x.name === 'dong-bo' && !['success', 'skipped'].includes(x.conclusion)); }
      if (run) val = { state: run.status !== 'completed' ? 'running' : hong ? 'failed' : run.conclusion === 'success' ? 'done' : run.conclusion === 'cancelled' ? 'cancelled' : 'failed', since: run.run_started_at || run.created_at };
    }
  } catch (e) { /* GitHub không trả lời: admin hiện trạng thái theo build_at */ }
  ghRunCache = { at: Date.now(), key, val };
  return val;
}
const DRAFT_SQL = 'select d.data, d.rev, d.updated_at, u.username as by from web_content_draft d left join web_users u on u.id = d.updated_by where d.id = 1';
const { upgrade } = require('./nang-cap-noi-dung');
const draftRow = (d) => d && { data: upgrade(d.data), rev: d.rev, at: d.updated_at, by: d.by || '' };

async function getContent() {
  const d = (await db.q(DRAFT_SQL)).rows[0];
  const vs = (await db.q('select v.id, v.note, v.created_at, v.deployed_at, v.build_at, v.build_err, u.username as by from web_content_versions v left join web_users u on u.id = v.by_id order by v.id desc limit 30')).rows;
  const live = vs.length ? upgrade((await db.q('select data from web_content_versions where id = $1', [vs[0].id])).rows[0].data) : null;
  const versions = vs.map(verRow);
  if (versions[0] && !versions[0].deployedAt) versions[0].build = await buildState(versions[0]);
  return { draft: draftRow(d) || null, published: versions[0] || null, live, versions };
}
/* Mã đo lường và Địa chỉ app học chạy mã trên mọi trang của web: chỉ vai trò Quản trị đổi được. Người soạn lưu, lấy lại bản cũ
   thì hai phần này giữ như bản nháp hiện tại (chưa có thì như bản đang chạy, rồi như bản trong repo). Trả true nếu đã giữ lại khác với bản gửi lên */
async function giuMa(me, data, cur, c) {
  if (me.role === 'admin') return false;
  const goc = cur || ((await c.query('select data from web_content_versions order by id desc limit 1')).rows[0] || {}).data || require('../src/noi-dung.json');
  const an = JSON.stringify(data.analytics || {}), diaChi = () => JSON.stringify([(data.settings || {}).appUrl, (data.settings || {}).appAdmin]), au = diaChi();
  if (goc.analytics) data.analytics = goc.analytics; else delete data.analytics;
  data.settings = data.settings || {}; for (const k of ['appUrl', 'appAdmin']) { if ((goc.settings || {})[k] != null) data.settings[k] = goc.settings[k]; else delete data.settings[k]; }
  return an !== JSON.stringify(data.analytics || {}) || au !== diaChi();
}
async function saveDraft(me, b) {
  okContent(b.data);
  return db.tx(async (c) => {
    const cur = (await c.query('select rev, data from web_content_draft where id = 1 for update')).rows[0];
    const kept = await giuMa(me, b.data, cur && cur.data, c);
    if (cur && (+b.rev || 0) !== cur.rev && !b.force) return { conflict: true, draft: draftRow((await c.query(DRAFT_SQL)).rows[0]) };
    const r = cur
      ? await c.query('update web_content_draft set data = $1, rev = rev + 1, updated_by = $2, updated_at = now() where id = 1 returning rev, updated_at', [JSON.stringify(b.data), me.id])
      : await c.query('insert into web_content_draft (id, data, updated_by) values (1, $1, $2) returning rev, updated_at', [JSON.stringify(b.data), me.id]);
    return Object.assign({ ok: true, rev: r.rows[0].rev, at: r.rows[0].updated_at, by: me.username }, kept ? { kept: true } : {});
  });
}
async function publish(me, b) {
  /* Khóa bản nháp trong lúc chép sang bản xuất bản: hai người bấm cùng lúc không tạo hai bản, không xuất bản nhầm bản vừa bị đè */
  const row = await db.tx(async (c) => {
  await c.query('select 1 from web_content_draft where id = 1 for update');
  const d = (await c.query('select d.data, d.rev, d.updated_at, u.username as by from web_content_draft d left join web_users u on u.id = d.updated_by where d.id = 1')).rows[0];
  if (!d) fail(400, 'no_draft', 'Chưa có bản nháp để xuất bản: bấm Lưu thay đổi trước');
  /* Người xuất bản phải đang xem đúng bản nháp mới nhất (người khác vừa lưu thì xem lại trước) */
  if (b.rev != null && +b.rev !== d.rev) fail(409, 'stale', `Bản nháp vừa được ${d.by || 'người khác'} lưu lúc ${new Date(d.updated_at).toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit' })}. Đã tải bản mới, xem lại rồi bấm Xuất bản.`);
  d.data = upgrade(d.data); /* bản nháp cũ thiếu trường mới (chủ đề hỏi đáp…): bổ sung trước khi xuất bản */
  const last = (await c.query('select data from web_content_versions order by id desc limit 1')).rows[0];
  if (last && JSON.stringify(last.data) === JSON.stringify(d.data)) fail(400, 'same', 'Bản nháp giống hệt bản đã xuất bản, không có gì để xuất bản');
  return (await c.query('insert into web_content_versions (data, note, by_id) values ($1, $2, $3) returning id, note, created_at, deployed_at', [JSON.stringify(d.data), clip(b.note, 200), me.id])).rows[0];
  });
  await log(me.id, 'content.publish', 'v' + row.id, { note: clip(b.note, 200) });
  const bt = await triggerBuild(row.id);
  return { version: verRow(Object.assign(row, { by: me.username }, bt)) };
}
/* Nút "Đưa lên web ngay" (bản mới nhất chưa lên web: lần gọi trước lỗi, hoặc lượt dựng bị lỗi): gọi GitHub lại */
async function rebuild(me) {
  const v = (await db.q('select id, deployed_at from web_content_versions order by id desc limit 1')).rows[0];
  if (!v) fail(400, 'no_version', 'Chưa có bản nào xuất bản');
  if (v.deployed_at) return { ok: true, already: true };
  const bt = await triggerBuild(v.id);
  await log(me.id, 'content.rebuild', 'v' + v.id, { err: bt.build_err || null });
  ghRunCache.at = 0;
  return { ok: !bt.build_err, buildAt: bt.build_at || null, buildErr: bt.build_err || null };
}
async function restore(me, b) {
  await db.tx(async (c) => {
    /* người khác vừa lưu bản nháp: báo để xem lại, không lặng lẽ đè */
    const cur = (await c.query('select d.rev, d.data, (select username from web_users where id = d.updated_by) as by from web_content_draft d where d.id = 1 for update')).rows[0];
    if (cur && b.rev != null && +b.rev !== cur.rev && !b.force) fail(409, 'stale', `Bản nháp vừa được ${cur.by || 'người khác'} lưu. Bạn tải lại trang để xem, rồi hãy lấy lại bản cũ.`);
    const v = (await c.query('select data from web_content_versions where id = $1', [+b.id || 0])).rows[0];
    if (!v) fail(404, 'not_found', 'Không tìm thấy bản này');
    await giuMa(me, v.data, cur && cur.data, c);
    /* Lấy lại bản cũ không được lặng lẽ chặn hay mở Google: công tắc giữ như bản nháp hiện tại */
    if (v.data.settings) { const now = upgrade((cur && cur.data) || { settings: {} }).settings; v.data.settings.googleOn = !!now && now.googleOn === true; }
    await c.query(`insert into web_content_draft (id, data, updated_by) values (1, $1, $2)
              on conflict (id) do update set data = excluded.data, rev = web_content_draft.rev + 1, updated_by = excluded.updated_by, updated_at = now()`, [JSON.stringify(v.data), me.id]);
  });
  await log(me.id, 'content.restore', 'v' + b.id);
  return getContent();
}

/* ---------- Đường dẫn bí mật của trang Quản trị web ----------
   Trang quản trị không nằm ở thư mục công khai: máy chủ trả trang này chỉ khi đường dẫn đúng bằng admin_path (bảng web_settings,
   đổi ở Quản trị web › Tài khoản › Địa chỉ trang quản trị). Sai đường dẫn thì trả đúng trang 404 như mọi trang không có,
   nên không dò ra được. Chưa đặt thì dùng biến ADMIN_PATH trên Vercel, chưa có nữa thì /quan-tri/ (trang quản trị nhắc đổi).
   Quên địa chỉ: đặt biến ADMIN_PATH_FORCE trên Vercel (thắng database) hoặc đọc trong database, xem docs/bao-mat.md. */
const RESERVED = ['api', 'assets', 'vstep', 'aptis', 'toeic', ...require('../scripts/chinh-sach-ds.js').slugs(), 'thanh-vien-dac-biet', 'quan-tri', 'admin', 'administrator', 'login', 'dang-nhap', 'wp-admin', 'quantri', 'quan-ly', 'dashboard', 'cpanel'];
const okAdminPath = (s) => /^[a-z0-9][a-z0-9-]{7,62}$/.test(s) && !RESERVED.includes(s);
let pathCache = null;
const envPath = (k) => /^[a-z0-9][a-z0-9-]{2,62}$/.test(process.env[k] || '') ? process.env[k] : '';
/* fresh: đọc lại database (đường dẫn gõ vào không khớp bản nhớ: có thể máy chủ khác vừa đổi). Database lỗi thì báo lỗi,
   không tạm quay về /quan-tri/ (để địa chỉ dễ đoán không tự mở lại khi database trục trặc). */
/* ---------- Ảnh tải lên (Quản trị web, docs/anh-tai-len.md) ----------
   Trình duyệt đã thu nhỏ, nén trước khi gửi; máy chủ chỉ nhận JPG, PNG, WebP thật (xem byte đầu file, không tin đuôi tên), tối đa 2 MB.
   Không nhận SVG (có thể chứa mã chạy). Đường dẫn công khai: assets/img/up/<id>.<đuôi>. */
const IMG_EXT = { 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg' };
const IMG_MAX = 2 * 1024 * 1024;
const sniffImg = (b) => b.length > 12 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 ? 'image/png'
  : b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? 'image/jpeg'
  : b.length > 12 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP' ? 'image/webp' : '';
const imgPath = (r) => 'assets/img/up/' + r.id + '.' + IMG_EXT[r.mime];
const imgRow = (r) => ({ id: r.id, path: imgPath(r), mime: r.mime, size: r.size, w: r.w, h: r.h, name: r.name, at: r.created_at, by: r.by || null });
async function addImage(me, b) {
  const m = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(b.data || ''));
  if (!m) fail(400, 'bad_image', 'Chỉ nhận ảnh JPG, PNG hoặc WebP');
  const buf = Buffer.from(m[2], 'base64');
  if (!buf.length) fail(400, 'bad_image', 'File ảnh trống');
  if (buf.length > IMG_MAX) fail(413, 'too_large', 'Ảnh sau khi nén vẫn lớn hơn 2 MB, chọn ảnh nhỏ hơn');
  const mime = sniffImg(buf);
  if (!mime) fail(400, 'bad_image', 'File không phải ảnh JPG, PNG hoặc WebP');
  const id = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 20);
  const dim = (v) => (Number.isInteger(+v) && +v > 0 && +v <= 10000 ? +v : null);
  await db.q('insert into web_images (id, mime, bytes, size, w, h, name, by_id) values ($1, $2, $3, $4, $5, $6, $7, $8) on conflict (id) do nothing',
    [id, mime, buf, buf.length, dim(b.w), dim(b.h), clip(String(b.name || '').replace(/[\u0000-\u001f]/g, ''), 120), me.id]);
  await log(me.id, 'image.add', id, { size: buf.length });
  const r = (await db.q('select i.id, i.mime, i.size, i.w, i.h, i.name, i.created_at, u.username as by from web_images i left join web_users u on u.id = i.by_id where i.id = $1', [id])).rows[0];
  return { image: imgRow(r) };
}
async function listImages() {
  const rows = (await db.q('select i.id, i.mime, i.size, i.w, i.h, i.name, i.created_at, u.username as by from web_images i left join web_users u on u.id = i.by_id order by i.created_at desc limit 500')).rows;
  return { images: rows.map(imgRow) };
}
/* Xóa ảnh: không cho xóa ảnh còn dùng ở bản nháp hoặc bản đang trên web (web sẽ mất ảnh) */
async function deleteImage(me, id) {
  if (!/^[0-9a-f]{20}$/.test(id)) fail(404, 'not_found', 'Không tìm thấy ảnh');
  const used = (await db.q(`select (select count(*) from web_content_draft where data::text like $1) + (select count(*) from (select data from web_content_versions order by id desc limit 1) v where data::text like $1) as n`, ['%assets/img/up/' + id + '.%'])).rows[0];
  if (+used.n) fail(409, 'in_use', 'Ảnh đang dùng trên web hoặc trong bản nháp: đổi sang ảnh khác, lưu rồi mới xóa được');
  const r = await db.q('delete from web_images where id = $1', [id]);
  if (!r.rowCount) fail(404, 'not_found', 'Không tìm thấy ảnh');
  await log(me.id, 'image.delete', id);
  return { ok: true };
}
/* Trả ảnh cho người xem (ảnh chưa được workflow chép vào repo). Nội dung theo mã băm nên cache được mãi */
async function serveImage(res, f) {
  const m = /^([0-9a-f]{20})\.(webp|png|jpg)$/.exec(String(f || ''));
  const r = m ? (await db.q('select mime, bytes from web_images where id = $1', [m[1]])).rows[0] : null;
  if (!r || IMG_EXT[r.mime] !== m[2]) { res.statusCode = 404; res.setHeader('Content-Type', 'text/plain; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); return res.end('Không có ảnh này'); }
  res.statusCode = 200;
  res.setHeader('Content-Type', r.mime);
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('Content-Security-Policy', "default-src 'none'");
  res.end(r.bytes);
}

async function adminPath(fresh) {
  if (!fresh && pathCache && Date.now() - pathCache.at < 30000) return pathCache;
  let v = envPath('ADMIN_PATH_FORCE'), source = v ? 'force' : 'default';
  if (!v) {
    try { const r = await db.q(`select value from web_settings where key = 'admin_path'`); if (r.rows[0]) { v = r.rows[0].value; source = 'db'; } }
    catch (e) { if (e.code !== '42P01') throw new HttpError(503, 'db', 'Máy chủ đang trục trặc, thử lại sau ít phút'); /* 42P01: chưa có bảng (chưa chạy tạo bảng) */ }
  }
  if (!v && envPath('ADMIN_PATH')) { v = envPath('ADMIN_PATH'); source = 'env'; }
  pathCache = { path: v || 'quan-tri', source, at: Date.now() };
  return pathCache;
}
async function getSecurity() { const a = await adminPath(); return { adminPath: a.path, source: a.source }; }
async function setSecurity(me, b) {
  if (envPath('ADMIN_PATH_FORCE')) fail(400, 'forced', 'Địa chỉ đang được đặt cố định bằng biến ADMIN_PATH_FORCE trên Vercel. Xóa biến đó rồi mới đổi ở đây được');
  const v = String(b.adminPath || '').trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  if (!okAdminPath(v)) fail(400, 'bad_path', 'Đường dẫn 8–63 ký tự: chữ thường không dấu, số, dấu gạch; không dùng từ dễ đoán như admin, quan-tri, login');
  await db.q(`insert into web_settings (key, value, updated_by) values ('admin_path', $1, $2)
              on conflict (key) do update set value = excluded.value, updated_by = excluded.updated_by, updated_at = now()`, [v, me.id]);
  pathCache = null;
  await log(me.id, 'security.admin_path', '(đã đổi)'); /* không ghi đường dẫn mới vào nhật ký */
  return getSecurity();
}

/* File của trang quản trị: bản thu gọn do scripts/dong-goi.js tạo trong server/_admin (lúc dựng trên Vercel), máy dev dùng quan-tri/ */
const ADMIN_FILES = { '': 'index.html', 'index.html': 'index.html', 'du-lieu.js': 'du-lieu.js', 'render.js': 'render.js', 'trang.js': 'trang.js', 'trang.css': 'trang.css' };
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8' };
const readAdminFile = (f) => {
  for (const d of [path.join(__dirname, '_admin'), path.join(__dirname, '..', 'quan-tri')]) { try { return fs.readFileSync(path.join(d, f)); } catch (e) { /* thử chỗ sau */ } }
  return null;
};
/* CSP trang quản trị: khung xem trước chạy trang web thật, trang đó tải content-data.js của app (Early bird), nên script-src phải có gốc của
   Địa chỉ app học (settings.appUrl). Chỉ lấy từ bản ĐÃ XUẤT BẢN và file đi kèm (không lấy bản nháp: tài khoản Soạn nội dung không tự mở được
   quyền chạy mã lạ trên trang quản trị). Đổi địa chỉ app thì sau khi Xuất bản khung xem trước mới đọc được Early bird ở địa chỉ mới. Hỏi database tối đa mỗi phút một lần. */
const ADMIN_CSP = (apps) => `default-src 'self'; script-src 'self' 'unsafe-inline'${apps.map((o) => ' ' + o).join('')}; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob: https:; media-src 'self' blob: https:; connect-src 'self'; frame-src 'self' https:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'`;
const APPO = { t: 0, v: [] };
const originOf = (c) => { try { const o = new URL(String(((c || {}).settings || {}).appUrl || '').trim()).origin; return /^https:\/\/[a-z0-9.-]+$/i.test(o) ? o : ''; } catch (e) { return ''; } };
async function appOrigins() {
  if (Date.now() - APPO.t < 60000) return APPO.v;
  const list = [];
  try { list.push(await liveContent()); } catch (e) { /* chưa có database */ }
  try { list.push(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'noi-dung.json'), 'utf8'))); } catch (e) { /* không có file */ }
  APPO.v = [...new Set(list.map(originOf).filter(Boolean))]; APPO.t = Date.now();
  return APPO.v;
}
function notFound(res) {
  let html = null; try { html = fs.readFileSync(path.join(__dirname, '..', '404.html')); } catch (e) { /* không có file */ }
  res.statusCode = 404; res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  res.end(html || 'Không tìm thấy trang');
}
async function adminPage(req, res, query) {
  const slug = String(query.s || ''), f = String(query.f || '');
  const sb = Buffer.from(slug), same = (a) => { const ab = Buffer.from(a.path); return sb.length === ab.length && crypto.timingSafeEqual(sb, ab); }; /* so theo byte: đường dẫn có dấu không làm máy chủ lỗi */
  let a = await adminPath();
  if (!same(a) && Date.now() - a.at > 2000) a = await adminPath(true);
  if (!same(a) || !Object.prototype.hasOwnProperty.call(ADMIN_FILES, f)) return notFound(res);
  if (query.d !== '1') { res.statusCode = 308; res.setHeader('Location', '/' + slug + '/'); return res.end(); } /* thiếu dấu / cuối: file đi kèm tải hỏng */
  const file = ADMIN_FILES[f], body = readAdminFile(file);
  if (!body) return notFound(res);
  res.statusCode = 200;
  res.setHeader('Content-Type', TYPES[file.split('.').pop()]);
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader('Referrer-Policy', 'no-referrer'); /* không để lộ đường dẫn bí mật qua Referer khi bấm link ra ngoài */
  res.setHeader('Content-Security-Policy', ADMIN_CSP(await appOrigins()));
  res.end(body);
}

/* ---------- Bộ định tuyến ---------- */
function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

/* Đường dẫn công khai (form trên web, Apps Script, CI): cho mọi trang gọi (CORS *), không cần cookie.
   Mọi đường dẫn khác chỉ gọi được từ chính tên miền này, kèm cookie phiên và tiêu đề x-itts. */
const PUBLIC = (p, m) => (p === '/api/health' && m === 'GET') || (p === '/api/leads' && (m === 'POST' || m === 'OPTIONS')) || (p === '/api/leads/notify' && m === 'GET') || (p === '/api/app-moi' && (m === 'POST' || m === 'OPTIONS')) || (p === '/api/tai-tro' && (m === 'POST' || m === 'OPTIONS'));
const pathOf = (url) => (url.searchParams.get('__p') !== null ? '/api/' + url.searchParams.get('__p') : url.pathname).replace(/\/+$/, '') || '/';

async function route(req, res) {
  const url = new URL(req.url, 'http://x');
  const p = pathOf(url);
  const query = Object.fromEntries(url.searchParams);
  const m = req.method;
  if (m !== 'GET' && m !== 'HEAD' && !PUBLIC(p, m)) sameOrigin(req);
  const body = m === 'POST' || m === 'PUT' || m === 'PATCH' ? await readBody(req) : {};

  if (p === '/api/health' && m === 'GET') {
    let dbOk = false;
    try { await db.q('select 1 from web_users limit 1'); dbOk = true; } catch (e) { /* chưa nối database hoặc chưa tạo bảng */ }
    return { ok: true, db: dbOk, v: 1 };
  }
  if (p === '/api/leads' && m === 'POST') return addLead(req, body);
  if (p === '/api/do-luong-fb' && m === 'POST') return fbBao(req, body);
  if (p === '/api/leads/notify' && m === 'GET') return notifyTo(query);
  if (p === '/api/app-moi' && m === 'POST') return theoApp();
  if (p === '/api/tai-tro' && m === 'POST') return taiTro.congKhai(body); /* đã về app, đưa tiếp yêu cầu cũ */
  if (p === '/api/ban-duyet' && m === 'POST') return require('./ban-duyet')(body, fail); /* ý kiến duyệt, chỉ người có link (docs/luong/trang-ban-hang.md) */
  if (p === '/api/auth/login' && m === 'POST') return login(req, res, body);
  if (p === '/api/auth/logout' && m === 'POST') {
    const tok = cookieOf(req);
    if (tok) await db.q('delete from web_sessions where token_hash = $1', [sha(tok)]);
    setCookie(res, '');
    return { ok: true };
  }
  if (p === '/api/auth/password' && m === 'POST') return changePassword(await currentUser(req, { allowMustChange: true }), body);
  if (p === '/api/me' && m === 'GET') return { user: pubUser(await currentUser(req, { allowMustChange: true })), adminPath: (await adminPath()).path }; /* bánh răng trên web luôn trỏ địa chỉ hiện tại */

  const u = await currentUser(req);
  if (p === '/api/leads' && m === 'GET') { need(u, 'leads'); return listLeads(query); }
  let mm = p.match(/^\/api\/leads\/([^/]+)$/);
  if (mm && m === 'PATCH') { need(u, 'leads'); return patchLead(u, mm[1], body); }
  if (mm && m === 'DELETE') { need(u, 'leads'); return deleteLead(u, mm[1]); }

  if (p === '/api/content' && m === 'GET') { need(u, 'content'); return getContent(); }
  if (p === '/api/content/draft' && m === 'PUT') { need(u, 'content'); return saveDraft(u, body); }
  if (p === '/api/content/publish' && m === 'POST') { need(u, 'content'); return publish(u, body); }
  if (p === '/api/content/restore' && m === 'POST') { need(u, 'content'); return restore(u, body); }
  if (p === '/api/content/build' && m === 'POST') { need(u, 'content'); return rebuild(u); }

  if (p === '/api/images' && m === 'GET') { need(u, 'content'); return listImages(); }
  if (p === '/api/images' && m === 'POST') { need(u, 'content'); return addImage(u, body); }
  mm = p.match(/^\/api\/images\/([^/]+)$/);
  if (mm && m === 'DELETE') { need(u, 'content'); return deleteImage(u, mm[1]); }


  if (p === '/api/users' && m === 'GET') { need(u, 'users'); return listUsers(); }
  if (p === '/api/users' && m === 'POST') { need(u, 'users'); return addUser(u, body); }
  mm = p.match(/^\/api\/users\/([^/]+)$/);
  if (mm && m === 'PATCH') { need(u, 'users'); return patchUser(u, mm[1], body); }
  if (p === '/api/settings/security' && m === 'GET') { need(u, 'users'); return getSecurity(); }
  if (p === '/api/settings/security' && m === 'PUT') { need(u, 'users'); return setSecurity(u, body); }
  fail(404, 'not_found', 'Không có đường dẫn này');
}

async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const url = new URL(req.url, 'http://x'), p = pathOf(url);
  if (p === '/api/__anh' && (req.method === 'GET' || req.method === 'HEAD')) {
    try { return await serveImage(res, url.searchParams.get('f')); }
    catch (e) { console.error('Lỗi trả ảnh:', e && e.message); res.statusCode = 503; res.setHeader('Retry-After', '60'); return res.end(); }
  }
  if (p === '/api/__trang') {
    try { return await adminPage(req, res, Object.fromEntries(url.searchParams)); }
    catch (e) { if (!(e instanceof HttpError)) console.error('Lỗi trang quản trị:', e && e.message); res.statusCode = 503; res.setHeader('Content-Type', 'text/plain; charset=utf-8'); res.setHeader('Retry-After', '60'); return res.end('Máy chủ đang trục trặc, thử lại sau ít phút.'); }
  }
  /* CORS chỉ mở cho đường dẫn công khai (form ở bản dự phòng GitHub Pages gọi sang tên miền chính). Đường dẫn quản trị không có CORS:
     trang ở tên miền khác không đọc được, không gửi được yêu cầu kèm tiêu đề x-itts. */
  if (PUBLIC(p, req.method)) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  try {
    send(res, 200, await route(req, res));
  } catch (e) {
    const known = e instanceof HttpError;
    if (!known) console.error('Lỗi máy chủ:', e && e.message); /* chỉ ghi lời báo lỗi, không in cả yêu cầu (có thể chứa mật khẩu) ra nhật ký */
    send(res, known ? e.status : 500, known ? { error: e.code, message: e.message } : { error: 'server', message: 'Máy chủ đang trục trặc, thử lại sau ít phút' });
  }
}

module.exports = { handler, ROLES, hashPw };
