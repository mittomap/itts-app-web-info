/* Conversions API của Meta: máy chủ gửi thẳng sự kiện sang Facebook, cùng event_id với Pixel trong trình duyệt để Meta gộp, không đếm đôi.
   Cùng một cách làm với next/lib/may-chu/meta.ts của repo app. Khóa chỉ nằm ở biến môi trường Vercel (META_CAPI_ACCESS_TOKEN), không ghi vào repo, nhật ký, Quản trị web.
   Biến khác: META_DATASET_ID (mã Pixel), META_API_VERSION, META_TEST_EVENT_CODE (chỉ đặt lúc thử, thử xong thì xóa). Thiếu khóa hay mã thì không gửi gì.
   Số điện thoại chỉ gửi dạng băm SHA-256, và chỉ khi người điền form tích ô đo quảng cáo (qc). docs/do-luong.md */
'use strict';
const crypto = require('crypto');
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const GIU = /^(utm_(source|medium|campaign|content|term)|fbclid)$/;
/* Link gửi đi: chỉ tên miền của mình, chỉ giữ tham số quảng cáo */
const linkSach = (u, host) => { try { const x = new URL(String(u || '')); if (x.protocol !== 'https:' || x.host !== host || /^\/(thanh-vien-dac-biet|truong-nhom)(\/|$)/.test(x.pathname)) return 'https://' + host + '/'; /* link tài trợ cũ có mã thành viên */ const q = new URLSearchParams(); x.searchParams.forEach((v, k) => { if (GIU.test(k)) q.set(k, v.slice(0, 200)); }); const s = q.toString(); return x.origin + x.pathname.slice(0, 200) + (s ? '?' + s : ''); } catch (e) { return 'https://' + host + '/'; } };
const idOk = (v) => (/^[\w-]{8,64}$/.test(String(v || '')) ? String(v) : '');
const fbOk = (v) => (/^fb\.\d\.\d{6,16}\.[\w.-]{4,500}$/.test(String(v || '')) ? String(v) : '');
const phoneHash = (p) => (/^0\d{9}$/.test(String(p || '')) ? sha('84' + String(p).slice(1)) : '');
/* Dựng một sự kiện. ck: đã đồng ý cookie (mới gửi fbp, fbc, IP, trình duyệt). qc: đã tích ô đo quảng cáo ở form (mới gửi số băm). Không đồng ý gì thì trả về null */
function suKien({ ev, id, url, host, fbp, fbc, ip, ua, ck, qc, phone, ten }) {
  if (!idOk(id) || !(ck || qc)) return null;
  const u = {};
  if (ck) { if (ip) u.client_ip_address = ip; if (ua) u.client_user_agent = String(ua).slice(0, 500); if (fbOk(fbp)) u.fbp = fbp; if (fbOk(fbc)) u.fbc = fbc; }
  if (qc && phoneHash(phone)) u.ph = [phoneHash(phone)];
  if (!Object.keys(u).length) return null;
  const e = { event_name: ev, event_time: Math.floor(Date.now() / 1000), event_id: id, action_source: ck ? 'website' : 'system_generated', user_data: u };
  if (ck) e.event_source_url = linkSach(url, host); /* chỉ tích ô số điện thoại, không đồng ý cookie: Facebook đòi sự kiện 'website' phải kèm thông tin trình duyệt nên gửi 'system_generated', không kèm link */
  if (ten) e.custom_data = { content_name: String(ten).slice(0, 80) };
  return e;
}
async function gui(e, env = process.env, fetchFn = fetch) {
  const token = env.META_CAPI_ACCESS_TOKEN, id = env.META_DATASET_ID, v = /^v\d+\.\d+$/.test(env.META_API_VERSION || '') ? env.META_API_VERSION : 'v22.0';
  if (!e || !token || !/^\d{5,20}$/.test(id || '')) return false;
  const body = { data: [e] }; if (/^TEST\d+$/.test(env.META_TEST_EVENT_CODE || '')) body.test_event_code = env.META_TEST_EVENT_CODE;
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 4000);
  try {
    /* Khóa đi trong tiêu đề, không nằm trong đường dẫn: lỗi mạng có in đường dẫn cũng không lộ */
    const r = await fetchFn(`https://graph.facebook.com/${v}/${id}/events`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify(body), signal: ctl.signal });
    const j = await r.json().catch(() => ({}));
    console.log('[meta]', e.event_name, r.status, r.ok ? 'nhan ' + (j.events_received || 0) : 'loi ' + ((j.error || {}).code || '') + '/' + ((j.error || {}).error_subcode || ''), body.test_event_code ? 'thu' : '');
    return r.ok;
  } catch (x) { console.log('[meta]', e.event_name, 'khong gui duoc', x && x.name); return false; } finally { clearTimeout(t); }
}
/* Chống gọi bừa: mỗi địa chỉ IP tối đa 20 sự kiện mỗi phút (đếm trong bộ nhớ của máy đang chạy) */
const dem = new Map();
const quaNhieu = (ip, now = Date.now()) => { const k = String(ip || ''); if (dem.size > 5000) dem.clear(); const a = (dem.get(k) || []).filter((t) => now - t < 6e4); a.push(now); dem.set(k, a); return a.length > 20; };
module.exports = { suKien, gui, quaNhieu, linkSach, phoneHash, idOk };
