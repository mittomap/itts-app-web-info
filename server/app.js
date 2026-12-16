/* Máy chủ API của website giới thiệu (thetutors.edu.vn/api):
   - Đăng nhập Quản trị web bằng tên đăng nhập + mật khẩu, tài khoản và vai trò nhân sự.
   - Nhận form Đăng ký tư vấn, lưu vào Postgres; Quản trị web xem, sửa, đổi trạng thái, xóa.
   - Nội dung web: bản nháp dùng chung, xuất bản, lịch sử bản (workflow tự dựng lại web từ bản mới nhất).
   Chạy trên Vercel qua api/index.js (vercel.json chuyển mọi /api/* về đây); chạy thử trên máy: node scripts/api-dev.js.
   Mô tả API và vận hành: README mục "Máy chủ API". */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const db = require('./db');

const ROLES = ['admin', 'editor', 'sales'];
const CAN = { content: ['admin', 'editor'], leads: ['admin', 'sales'], users: ['admin'] };
const SESSION_DAYS = 30;
const LEAD_FIELDS = ['name', 'phone', 'kind', 'plan', 'months', 'price', 'discount', 'promo', 'promoBad', 'owned', 'student', 'exam', 'course', 'goal', 'when', 'note',
  'page', 'button', 'source', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid', 'landing', 'ref', 'timeVN', 'time'];
const LEAD_EDIT = ['name', 'phone', 'plan', 'promo', 'exam', 'course', 'when', 'note'];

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

const pubUser = (u) => ({ id: u.id, username: u.username, email: u.email, name: u.name, role: u.role, mustChange: !!u.must_change });
const USER_COLS = 'id, username, email, name, role, disabled, must_change, created_at, last_login_at';

/* ---------- Đọc yêu cầu ---------- */
async function readBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body; /* Vercel đã đọc sẵn JSON */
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
  try { return JSON.parse(raw); } catch (e) { fail(400, 'bad_json', 'Dữ liệu gửi lên không đúng định dạng'); }
}
const ipOf = (req) => String(req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || '').split(',')[0].trim().slice(0, 64);

async function currentUser(req, { allowMustChange = false } = {}) {
  const h = String(req.headers.authorization || '');
  const tok = h.startsWith('Bearer ') ? h.slice(7).trim() : '';
  if (!tok) fail(401, 'no_session', 'Bạn chưa đăng nhập');
  const r = await db.q(
    `update web_sessions set last_seen_at = now(), expires_at = greatest(expires_at, now() + interval '${SESSION_DAYS} days')
       where token_hash = $1 and expires_at > now() returning user_id`, [sha(tok)]);
  if (!r.rows.length) fail(401, 'no_session', 'Phiên đăng nhập đã hết hạn, đăng nhập lại nhé');
  const u = (await db.q('select * from web_users where id = $1', [r.rows[0].user_id])).rows[0];
  if (!u || u.disabled) fail(403, 'disabled', 'Tài khoản đang tạm khóa, liên hệ người quản trị');
  u.tokenHash = sha(tok);
  if (u.must_change && !allowMustChange) fail(403, 'must_change', 'Cần đổi mật khẩu tạm trước khi tiếp tục');
  return u;
}
const need = (u, what) => { if (!CAN[what].includes(u.role)) fail(403, 'forbidden', 'Tài khoản chưa có quyền làm việc này'); };
const log = (by, action, target, detail) => db.q('insert into web_admin_log (by_id, action, target, detail) values ($1, $2, $3, $4)', [by, action, String(target || ''), detail ? JSON.stringify(detail) : null]);

/* ---------- Đăng nhập ---------- */
async function login(req, b) {
  const name = String(b.login || '').trim().toLowerCase().slice(0, 200), pw = String(b.password || '');
  if (!name || !pw) fail(400, 'bad_login', 'Nhập tên đăng nhập và mật khẩu');
  const ip = ipOf(req);
  const f = (await db.q(
    `select (select count(*) from web_login_fails where login = $1 and at > now() - interval '15 minutes')::int as l,
            (select count(*) from web_login_fails where ip = $2 and $2 <> '' and at > now() - interval '15 minutes')::int as i`, [name, ip])).rows[0];
  if (f.l >= 8 || f.i >= 30) fail(429, 'too_many', 'Sai mật khẩu nhiều lần, đợi 15 phút rồi thử lại');
  const u = (await db.q(`select * from web_users where lower(username) = $1 or (email <> '' and lower(email) = $1) order by (lower(username) = $1) desc limit 1`, [name])).rows[0];
  if (!u || !checkPw(pw, u.password_hash)) {
    await db.q('insert into web_login_fails (login, ip) values ($1, $2)', [name, ip]);
    fail(400, 'wrong_password', 'Tên đăng nhập hoặc mật khẩu chưa đúng');
  }
  if (u.disabled) fail(403, 'disabled', 'Tài khoản đang tạm khóa, liên hệ người quản trị');
  const token = crypto.randomBytes(32).toString('base64url');
  await db.q(`insert into web_sessions (token_hash, user_id, ua, expires_at) values ($1, $2, $3, now() + interval '${SESSION_DAYS} days')`,
    [sha(token), u.id, String(req.headers['user-agent'] || '').slice(0, 200)]);
  await db.q('delete from web_sessions where user_id = $1 and expires_at < now()', [u.id]);
  await db.q('update web_users set last_login_at = now() where id = $1', [u.id]);
  await db.q(`delete from web_login_fails where at < now() - interval '1 day'`);
  return { token, user: pubUser(u) };
}

async function changePassword(u, b) {
  const nw = String(b.password || '');
  /* Đang dùng mật khẩu tạm (vừa đăng nhập bằng nó) thì không hỏi lại mật khẩu cũ */
  if (!u.must_change && !checkPw(String(b.old || ''), u.password_hash)) fail(400, 'wrong_password', 'Mật khẩu hiện tại chưa đúng');
  if (weakPw(nw, u)) fail(400, 'weak_password', 'Mật khẩu mới cần ít nhất 8 ký tự, không trùng tên đăng nhập hay email, không dùng mật khẩu dễ đoán');
  if (checkPw(nw, u.password_hash)) fail(400, 'same_password', 'Mật khẩu mới phải khác mật khẩu cũ');
  const r = await db.q('update web_users set password_hash = $2, must_change = false where id = $1 returning *', [u.id, hashPw(nw)]);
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
  const r = await db.q(`insert into web_users (username, email, name, role, password_hash, must_change) values ($1, $2, $3, $4, $5, true) returning ${USER_COLS}`,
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
  if (b.password) { if (String(b.password).length < 8) fail(400, 'weak_password', 'Mật khẩu tạm cần ít nhất 8 ký tự'); add('password_hash', hashPw(b.password)); sets.push('must_change = true'); }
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

async function addLead(req, b) {
  if (b.website) return { ok: true }; /* ô ẩn chống máy tự điền */
  const name = clip(b.name, 80).trim(), phone = String(b.phone || '').replace(/[\s.-]/g, '').replace(/^\+84/, '0');
  if (name.length < 2) fail(400, 'bad_name', 'Bạn nhập họ tên giúp trung tâm nhé');
  if (!/^0\d{9}$/.test(phone)) fail(400, 'bad_phone', 'Số điện thoại chưa đúng, cần 10 số và bắt đầu bằng 0');
  const ip = ipOf(req);
  const n = +(await db.q(`select count(*) from web_leads where ip = $1 and $1 <> '' and created_at > now() - interval '1 hour'`, [ip])).rows[0].count;
  if (n >= 15) fail(429, 'too_many', 'Bạn đã gửi nhiều lần, trung tâm sẽ gọi lại sớm');
  const dup = (await db.q(`select id from web_leads where phone = $1 and created_at > now() - interval '2 minutes' and coalesce(data->>'plan', '') = $2 and coalesce(data->>'note', '') = $3`, [phone, clip(b.plan), clip(b.note)])).rows[0];
  if (dup) return { ok: true, id: +dup.id, dup: true }; /* bấm gửi 2 lần */
  const data = {}; LEAD_FIELDS.forEach((k) => { if (b[k] !== undefined && b[k] !== '') data[k] = clip(b[k]); });
  data.phone = phone; data.name = name;
  const key = crypto.randomBytes(16).toString('hex');
  const r = await db.q('insert into web_leads (name, phone, data, ip, sheet_key) values ($1, $2, $3, $4, $5) returning id', [name, phone, JSON.stringify(data), ip, key]);
  await copyToSheet(data, { _lead: r.rows[0].id, _k: key });
  return { ok: true, id: +r.rows[0].id };
}

/* Apps Script hỏi: đăng ký vừa chép sang Sheet thì gửi email báo cho ai. Chỉ trả lời đúng một lần, trong 15 phút, khi có đúng mã
   máy chủ đã gửi kèm (người ngoài không đoán được). to = null: Quản trị web chưa đặt, Apps Script dùng NOTIFY_EMAIL của nó. */
async function notifyTo(query) {
  const id = String(query.id || ''), k = String(query.k || '');
  if (!/^\d+$/.test(id) || !/^[0-9a-f]{32}$/.test(k)) return { to: [] };
  const r = await db.q(`update web_leads set sheet_key = null where id = $1 and sheet_key = $2 and created_at > now() - interval '15 minutes' returning id`, [id, k]);
  if (!r.rows.length) return { to: [] };
  const L = (await liveContent()).leadForm || {};
  if (L.notifyOn === false) return { to: [] };
  const to = String(L.notifyEmails || '').split(/[\s,;]+/).filter((x) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x)).slice(0, 5);
  return { to: to.length ? to : null };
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
    if (k === 'phone') { const p = v.replace(/[\s.-]/g, ''); if (!/^0\d{9}$/.test(p)) fail(400, 'bad_phone', 'Số điện thoại cần 10 số, bắt đầu bằng 0'); phone = p; data.phone = p; }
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
  if (!d || typeof d !== 'object' || Array.isArray(d) || !d.settings || !d.sections) fail(400, 'bad_content', 'Nội dung không đúng định dạng của web');
  if (JSON.stringify(d).length > MAX_CONTENT) fail(413, 'too_large', 'Nội dung quá lớn');
};
const verRow = (r) => r && { id: +r.id, note: r.note, by: r.by || '', at: r.created_at, deployedAt: r.deployed_at };
const DRAFT_SQL = 'select d.data, d.rev, d.updated_at, u.username as by from web_content_draft d left join web_users u on u.id = d.updated_by where d.id = 1';
const draftRow = (d) => d && { data: d.data, rev: d.rev, at: d.updated_at, by: d.by || '' };

async function getContent() {
  const d = (await db.q(DRAFT_SQL)).rows[0];
  const vs = (await db.q('select v.id, v.note, v.created_at, v.deployed_at, u.username as by from web_content_versions v left join web_users u on u.id = v.by_id order by v.id desc limit 30')).rows;
  const live = vs.length ? (await db.q('select data from web_content_versions where id = $1', [vs[0].id])).rows[0].data : null;
  return { draft: draftRow(d) || null, published: verRow(vs[0]) || null, live, versions: vs.map(verRow) };
}
async function saveDraft(me, b) {
  okContent(b.data);
  return db.tx(async (c) => {
    const cur = (await c.query('select rev from web_content_draft where id = 1 for update')).rows[0];
    if (cur && (+b.rev || 0) !== cur.rev && !b.force) return { conflict: true, draft: draftRow((await c.query(DRAFT_SQL)).rows[0]) };
    const r = cur
      ? await c.query('update web_content_draft set data = $1, rev = rev + 1, updated_by = $2, updated_at = now() where id = 1 returning rev, updated_at', [JSON.stringify(b.data), me.id])
      : await c.query('insert into web_content_draft (id, data, updated_by) values (1, $1, $2) returning rev, updated_at', [JSON.stringify(b.data), me.id]);
    return { ok: true, rev: r.rows[0].rev, at: r.rows[0].updated_at, by: me.username };
  });
}
async function publish(me, b) {
  const d = (await db.q('select d.data, d.rev, d.updated_at, u.username as by from web_content_draft d left join web_users u on u.id = d.updated_by where d.id = 1')).rows[0];
  if (!d) fail(400, 'no_draft', 'Chưa có bản nháp để xuất bản: bấm Lưu thay đổi trước');
  /* Người xuất bản phải đang xem đúng bản nháp mới nhất (người khác vừa lưu thì xem lại trước) */
  if (b.rev != null && +b.rev !== d.rev) fail(409, 'stale', `Bản nháp vừa được ${d.by || 'người khác'} lưu lúc ${new Date(d.updated_at).toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit' })}. Đã tải bản mới, xem lại rồi bấm Xuất bản.`);
  const last = (await db.q('select data from web_content_versions order by id desc limit 1')).rows[0];
  if (last && JSON.stringify(last.data) === JSON.stringify(d.data)) fail(400, 'same', 'Bản nháp giống hệt bản đã xuất bản, không có gì để xuất bản');
  const r = await db.q('insert into web_content_versions (data, note, by_id) values ($1, $2, $3) returning id, note, created_at, deployed_at', [JSON.stringify(d.data), clip(b.note, 200), me.id]);
  await log(me.id, 'content.publish', 'v' + r.rows[0].id, { note: clip(b.note, 200) });
  return { version: verRow(Object.assign(r.rows[0], { by: me.username })) };
}
async function restore(me, b) {
  const v = (await db.q('select data from web_content_versions where id = $1', [+b.id || 0])).rows[0];
  if (!v) fail(404, 'not_found', 'Không tìm thấy bản này');
  await db.q(`insert into web_content_draft (id, data, updated_by) values (1, $1, $2)
              on conflict (id) do update set data = excluded.data, rev = web_content_draft.rev + 1, updated_by = excluded.updated_by, updated_at = now()`, [JSON.stringify(v.data), me.id]);
  await log(me.id, 'content.restore', 'v' + b.id);
  return getContent();
}

/* ---------- Bộ định tuyến ---------- */
function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

async function route(req) {
  const url = new URL(req.url, 'http://x');
  const p = (url.searchParams.get('__p') !== null ? '/api/' + url.searchParams.get('__p') : url.pathname).replace(/\/+$/, '') || '/';
  const query = Object.fromEntries(url.searchParams);
  const m = req.method;
  const body = m === 'POST' || m === 'PUT' || m === 'PATCH' ? await readBody(req) : {};

  if (p === '/api/health' && m === 'GET') {
    let dbOk = false;
    try { await db.q('select 1 from web_users limit 1'); dbOk = true; } catch (e) { /* chưa nối database hoặc chưa tạo bảng */ }
    return { ok: true, db: dbOk, v: 1 };
  }
  if (p === '/api/leads' && m === 'POST') return addLead(req, body);
  if (p === '/api/leads/notify' && m === 'GET') return notifyTo(query);
  if (p === '/api/auth/login' && m === 'POST') return login(req, body);
  if (p === '/api/auth/logout' && m === 'POST') {
    const tok = String(req.headers.authorization || '').replace(/^Bearer /, '').trim();
    if (tok) await db.q('delete from web_sessions where token_hash = $1', [sha(tok)]);
    return { ok: true };
  }
  if (p === '/api/auth/password' && m === 'POST') return changePassword(await currentUser(req, { allowMustChange: true }), body);
  if (p === '/api/me' && m === 'GET') return { user: pubUser(await currentUser(req, { allowMustChange: true })) };

  const u = await currentUser(req);
  if (p === '/api/leads' && m === 'GET') { need(u, 'leads'); return listLeads(query); }
  let mm = p.match(/^\/api\/leads\/([^/]+)$/);
  if (mm && m === 'PATCH') { need(u, 'leads'); return patchLead(u, mm[1], body); }
  if (mm && m === 'DELETE') { need(u, 'leads'); return deleteLead(u, mm[1]); }

  if (p === '/api/content' && m === 'GET') { need(u, 'content'); return getContent(); }
  if (p === '/api/content/draft' && m === 'PUT') { need(u, 'content'); return saveDraft(u, body); }
  if (p === '/api/content/publish' && m === 'POST') { need(u, 'content'); return publish(u, body); }
  if (p === '/api/content/restore' && m === 'POST') { need(u, 'content'); return restore(u, body); }

  if (p === '/api/users' && m === 'GET') { need(u, 'users'); return listUsers(); }
  if (p === '/api/users' && m === 'POST') { need(u, 'users'); return addUser(u, body); }
  mm = p.match(/^\/api\/users\/([^/]+)$/);
  if (mm && m === 'PATCH') { need(u, 'users'); return patchUser(u, mm[1], body); }
  fail(404, 'not_found', 'Không có đường dẫn này');
}

async function handler(req, res) {
  /* Đăng nhập bằng mã phiên trong tiêu đề Authorization (không dùng cookie), nên cho mọi trang gọi:
     thetutors.edu.vn, bản dự phòng GitHub Pages, máy dev */
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Max-Age', '86400');
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  try {
    send(res, 200, await route(req));
  } catch (e) {
    const known = e instanceof HttpError;
    if (!known) console.error(e);
    send(res, known ? e.status : 500, known ? { error: e.code, message: e.message } : { error: 'server', message: 'Máy chủ đang trục trặc, thử lại sau ít phút' });
  }
}

module.exports = { handler, ROLES, hashPw };
