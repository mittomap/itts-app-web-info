/* Máy chủ giả khi quay cảnh cần Hỏi Mentor, tài trợ câu lạc bộ: chạy mentor.gs + afi.gs THẬT của repo app trong Node, dữ liệu nằm trong bộ nhớ, mất khi quay xong.
   Không bao giờ gọi máy chủ thật (may.js chặn mọi địa chỉ ngoài), nên quay mỗi đêm không đụng mã, lượt hỏi của học viên. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const KEY = 'quay-video';
/* bayGio: giờ của trang đang quay (đồng hồ bị giữ), để máy chủ và app cùng một giờ */
function mayChuGia(app, bayGio) {
  const props = { MENTOR_KEY: KEY, AFI_O_DAY: '1' /* máy chủ này giữ mã tài trợ */, AFI_SEED: '0', ZOOM_SDK_KEY: 'gia', ZOOM_SDK_SECRET: 'gia', ROOM_p1: '81234567890|gia', ROOM_p2: '81234567891|gia' } /* phòng Zoom giả: app chỉ cho Mentor trực phòng đã nối Zoom */, cache = {}, sheets = {}; let so = 0;
  const dai = (v) => [...v].map((b) => (b > 127 ? b - 256 : b)), hai = (n) => String(n).padStart(2, '0');
  const tamGiay = (name) => { const rows = []; return { rows, name, appendRow: (r) => rows.push(r.slice()), setFrozenRows() {}, hideColumns() {}, hideSheet() {}, getLastRow: () => rows.length, getLastColumn: () => Math.max(1, ...rows.map((r) => r.length)), getMaxRows: () => 1e6, insertRowsAfter() {}, deleteRow: (i) => rows.splice(i - 1, 1), deleteRows: (i, n) => rows.splice(i - 1, n),
    getRange(a, c, nr, nc) { if (typeof a === 'string') return { createTextFinder: (t) => ({ matchEntireCell: () => ({ findNext: () => { const i = rows.findIndex((r) => String(r[0]) === t); return i < 0 ? null : { getRow: () => i + 1 }; } }) }) };
      return { getValues: () => rows.slice(a - 1, a - 1 + (nr || 1)).map((r) => r.slice(c - 1, c - 1 + (nc || 1))), setValues: (v) => v.forEach((r, i) => { rows[a - 1 + i] = r.slice(); }) }; } }; };
  class Gio extends Date { constructor(...a) { if (a.length) super(...a); else super(bayGio()); } static now() { return bayGio(); } }
  const M = Object.create(Math); let hat = 7; M.random = () => { hat = (hat * 16807) % 2147483647; return hat / 2147483647; };
  const sb = { Date: Gio, Math: M, console: { log() {}, error() {} }, Logger: { log() {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (k in props ? props[k] : null), setProperty: (k, v) => { props[k] = String(v); }, deleteProperty: (k) => { delete props[k]; } }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache[k] || null, put: (k, v) => { cache[k] = v; }, remove: (k) => { delete cache[k]; } }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    SpreadsheetApp: { flush() {}, getActiveSpreadsheet: () => ({ getName: () => 'Video', getSheetByName: (n) => sheets[n] || null, insertSheet: (n) => (sheets[n] = tamGiay(n)) }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (s) => ({ s, setMimeType() { return this; } }) },
    Utilities: { Charset: { UTF_8: 1 }, DigestAlgorithm: { SHA_256: 1 }, sleep() {},
      getUuid: () => { const h = crypto.createHash('md5').update('v' + (++so)).digest('hex'); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20)}`; },
      formatDate: (d, tz, f) => { const x = new Date(new Date(d).getTime() + 7 * 3600e3), Y = x.getUTCFullYear(), T = hai(x.getUTCMonth() + 1), N = hai(x.getUTCDate()), G = hai(x.getUTCHours()) + ':' + hai(x.getUTCMinutes()); return f === 'u' ? String(x.getUTCDay() || 7) : f === 'yyyy-MM-dd' ? `${Y}-${T}-${N}` : f === 'HH:mm' ? G : `${N}/${T}/${Y} ${G}`; },
      base64Encode: (s) => Buffer.from(s).toString('base64'), base64EncodeWebSafe: (s) => Buffer.from(s).toString('base64url'),
      computeHmacSha256Signature: (v, k) => dai(crypto.createHmac('sha256', k).update(v).digest()), computeDigest: (a, v) => dai(crypto.createHash('sha256').update(v).digest()) },
    UrlFetchApp: { fetch() { throw new Error('không gọi mạng khi quay'); } } };
  vm.createContext(sb); for (const f of ['mentor.gs', 'afi-luat.gs', 'afi.gs'].filter((x) => fs.existsSync(path.join(app, 'scripts/apps-script', x)))) vm.runInContext(fs.readFileSync(path.join(app, 'scripts/apps-script', f), 'utf8'), sb);
  const goi = (p) => { try { return sb.mentorRoute({ parameter: p }).s; } catch (e) { return JSON.stringify({ ok: false, error: String(e.message) }); } };
  /* Lệnh trong kịch bản: { action, ... }, tự thêm mật khẩu; hỏng thì dừng cảnh.
     giu: { T: 'tok' } nhớ một giá trị trong câu trả lời, chỗ khác viết @T để dùng lại. lap: true là lệnh phải nhắc lại đều (Mentor đang trực) */
  const nho = {}, lap = []; let lanLap = 0;
  const the = (v) => (typeof v === 'string' ? v.replace(/@([A-Z]+)/g, (m, k) => (k in nho ? nho[k] : m)) : Array.isArray(v) ? v.map(the) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [the(k), the(x)])) : v);
  const nhoGiu = (giu, r, ai) => { for (const [k, d] of Object.entries(giu || {})) { const v = d.split('.').reduce((x, y) => (x == null ? x : x[y]), r); if (v == null) throw new Error(`${ai}: không có ${d}`); nho[k] = v; } };
  const lenh = (o) => { const { giu, lap: L, ...q } = o, p = {}; for (const [k, v] of Object.entries({ key: KEY, ...the(q) })) p[k] = typeof v === 'object' ? JSON.stringify(v) : String(v);
    const r = JSON.parse(goi(p)); if (r.ok === false || r.error) throw new Error(`máy chủ giả, ${o.action}: ${r.error || 'lỗi'}`);
    nhoGiu(giu, r, `máy chủ giả, ${o.action}`);
    if (L) lap.push(q); return r; };
  const nhan = async (r) => { if (bayGio() - lanLap > 15000) { lanLap = bayGio(); lap.forEach((q) => lenh(q)); }
    const q = r.request(), u = new URL(q.url()), body = q.postData(); await r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: goi(Object.fromEntries(new URLSearchParams(body || u.search.slice(1)))) }).catch(() => {}); };
  return { nhan, lenh, the, giu: nhoGiu };
}
module.exports = { mayChuGia };
