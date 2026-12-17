#!/usr/bin/env node
/* Tài khoản máy Google của web (web-bot@thetutors-web.iam.gserviceaccount.com) làm việc với Search Console, GA4, Tag Manager.
   Khóa JSON nằm ở secret GOOGLE_SA_KEY của repo, chỉ đọc trong GitHub Actions (workflow "Google: Search Console, GA4, GTM").
   REPO CÔNG KHAI, nhật ký Actions ai cũng xem được: không in khóa, token, email người dùng, mã tài khoản, số liệu.
   Không cần thư viện: tự ký JWT bằng crypto của Node.

   node scripts/google-bot.js kiem-tra      kiểm tài khoản máy vào được những gì (chỉ in có / không và mã lỗi)
   node scripts/google-bot.js lay-ma        xin mã thẻ meta để tài khoản máy tự xác minh làm chủ Search Console, in ra
                                             (mã này vốn hiện công khai trên trang, in ra không sao). Dán vào ô xác minh Google
                                             trong Quản trị web (ô nhận nhiều mã, cách nhau dấu phẩy), xuất bản, rồi chạy xac-minh
   node scripts/google-bot.js xac-minh      gọi Google kiểm thẻ meta trên web thật, thành công thì tài khoản máy là chủ thuộc tính
   node scripts/google-bot.js gui-sitemap   gửi sitemap.xml cho Search Console
   node scripts/google-bot.js gtm-xem       xem GTM đang có thẻ, trigger, biến gì (chỉ in tên)
   node scripts/google-bot.js gtm-dung      dựng thẻ GA4, trigger, biến theo docs/do-luong.md trong không gian làm việc, chưa xuất bản
   node scripts/google-bot.js gtm-xuat-ban  dựng như trên rồi tạo phiên bản và xuất bản, kiểm gtm.js đang chạy
   node scripts/google-bot.js gtm-kiem      kiểm gtm.js đang chạy có mã GA4 và tên các sự kiện
   node scripts/google-bot.js ga-dung       GA4: đánh dấu generate_lead là sự kiện chính, tạo thứ nguyên method/channel/landing, giữ dữ liệu 14 tháng
   node scripts/google-bot.js them-chu EMAIL thêm một tài khoản Google làm đồng sở hữu Search Console (EMAIL lấy từ biến môi trường,
                                             không ghi vào repo) */
const crypto = require('crypto');

const SITE = 'https://thetutors.edu.vn/';
const raw = process.env.GOOGLE_SA_KEY;
if (!raw) { console.error('Thiếu GOOGLE_SA_KEY'); process.exit(1); }
let KEY; try { KEY = JSON.parse(raw); } catch (e) { console.error('GOOGLE_SA_KEY không phải JSON hợp lệ'); process.exit(1); }

const SCOPES = [
  'https://www.googleapis.com/auth/siteverification',
  'https://www.googleapis.com/auth/webmasters',
  'https://www.googleapis.com/auth/analytics.edit',
  'https://www.googleapis.com/auth/tagmanager.edit.containers',
  'https://www.googleapis.com/auth/tagmanager.edit.containerversions',
  'https://www.googleapis.com/auth/tagmanager.publish'
].join(' ');
const b64u = (x) => Buffer.from(x).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');

async function token() {
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const body = b64u(JSON.stringify({ iss: KEY.client_email, scope: SCOPES, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const sig = crypto.createSign('RSA-SHA256').update(head + '.' + body).sign(KEY.private_key).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${body}.${sig}` }) });
  const j = await r.json();
  if (!j.access_token) throw new Error('Không lấy được token: ' + (j.error || r.status) + ' ' + (j.error_description || ''));
  return j.access_token;
}

let T;
async function api(method, url, body) {
  const r = await fetch(url, { method, headers: { authorization: 'Bearer ' + T, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text(); let j = null; try { j = txt ? JSON.parse(txt) : {}; } catch (e) { j = { raw: txt.slice(0, 200) }; }
  return { ok: r.ok, status: r.status, j };
}
/* Lỗi: chỉ in mã và câu báo của Google (không chứa bí mật) */
const err = (x) => `${x.status} ${(x.j && x.j.error && (x.j.error.status || '')) || ''} ${(x.j && x.j.error && x.j.error.message) || ''}`.trim().slice(0, 300);


/* ================= GTM + GA4 (cần web-bot có quyền: GTM vùng chứa GTM-PDNMTF9N được Xuất bản, GA4 thuộc tính quyền Biên tập) =================
   Mọi thứ do script tạo có tên bắt đầu "ITTs · " và ghi chú tiếng Việt; chạy lại không tạo trùng (trùng tên thì cập nhật).
   Thẻ GA4 người khác đã tạo tay (không mang tiền tố) được giữ nguyên; script chỉ báo tên để người xem tự quyết, và KHÔNG tạo thẻ
   Google (cấu hình GA4) thứ hai nếu đã có một thẻ Google gắn cùng mã đo, tránh đếm hai lần. Bảng sự kiện: docs/do-luong.md. */
const GTM_PUBLIC = 'GTM-PDNMTF9N', GA_MID = 'G-NHVF5JDW84', P = 'ITTs · ';
const GT = 'https://tagmanager.googleapis.com/tagmanager/v2/';
const EVENTS = [
  ['generate_lead', 'Gửi form đăng ký tư vấn thành công (popup hoặc form cuối trang). Sự kiện chính, dùng làm chuyển đổi quảng cáo.'],
  ['contact', 'Bấm Zalo, gọi hotline, Messenger, fanpage, Gửi lộ trình, hoặc form lỗi phải chép sang Zalo.'],
  ['select_content', 'Bấm Mở app học.'],
  ['try_demo', 'Học thử trên web: bắt đầu, làm xong, hết lượt.']
];
/* Tham số gửi kèm mỗi sự kiện (site.js đẩy vào dataLayer) */
const PARAMS = [
  ['method', 'Nút hoặc form cụ thể (vd "Popup đăng ký", "Nhắn Zalo")'],
  ['channel', 'Loại thao tác: lead, zalo, call, app, try, plan...'],
  ['landing', 'Trang đầu tiên người xem vào trong phiên (biết lead đến từ landing nào)'],
  ['utm_source', 'Nguồn quảng cáo ở link (facebook, google, tiktok...)'],
  ['utm_medium', 'Kênh ở link (cpc, social...)'],
  ['utm_campaign', 'Tên chiến dịch ở link'],
  ['utm_content', 'Mẫu quảng cáo ở link']
];
const tpl = (key, value) => ({ type: 'template', key, value: String(value) });

async function gtmFind() {
  const acc = await api('GET', GT + 'accounts');
  if (!acc.ok) throw new Error('GTM: ' + err(acc));
  for (const a of acc.j.account || []) {
    const cs = await api('GET', GT + a.path + '/containers');
    const c = (cs.j.container || []).find((x) => x.publicId === GTM_PUBLIC);
    if (c) {
      const ws = await api('GET', GT + c.path + '/workspaces');
      if (!ws.ok) throw new Error('GTM workspace: ' + err(ws));
      const w = (ws.j.workspace || []).find((x) => x.name === 'Default Workspace') || (ws.j.workspace || [])[0];
      return { c, w };
    }
  }
  /* Quyền GTM kế thừa từ GA4 (quản lý người dùng hợp nhất) không hiện trong accounts.list: thử thẳng đường dẫn vùng chứa */
  const c = await api('GET', GT + 'accounts/6438532708/containers/328227928');
  if (c.ok && c.j.publicId === GTM_PUBLIC) {
    const ws = await api('GET', GT + c.j.path + '/workspaces');
    if (!ws.ok) throw new Error('GTM workspace: ' + err(ws));
    return { c: c.j, w: (ws.j.workspace || []).find((x) => x.name === 'Default Workspace') || (ws.j.workspace || [])[0] };
  }
  throw new Error('GTM: web-bot chưa vào được vùng chứa ' + GTM_PUBLIC + ' (' + err(c) + ')');
}
const gtmList = async (w, kind) => { const r = await api('GET', GT + w.path + '/' + kind + 's'); if (!r.ok) throw new Error('GTM ' + kind + ': ' + err(r)); return r.j[kind] || []; };
const pv = (o, key) => ((o.parameter || []).find((p) => p.key === key) || {}).value;

async function gtmXem() {
  const { c, w } = await gtmFind();
  console.log('GTM: thấy vùng chứa ' + c.publicId + ', không gian làm việc "' + w.name + '"');
  const tags = await gtmList(w, 'tag'), trg = await gtmList(w, 'trigger'), vars = await gtmList(w, 'variable');
  console.log('  Thẻ (' + tags.length + '):'); tags.forEach((t) => console.log(`   - ${t.name} [${t.type}]${pv(t, 'eventName') ? ' sự kiện ' + pv(t, 'eventName') : ''}${pv(t, 'tagId') || pv(t, 'measurementIdOverride') ? ' mã ' + (pv(t, 'tagId') || pv(t, 'measurementIdOverride')) : ''}${t.paused ? ' (tạm dừng)' : ''}`));
  console.log('  Trigger (' + trg.length + '): ' + trg.map((t) => t.name).join('; '));
  console.log('  Biến (' + vars.length + '): ' + vars.map((t) => t.name).join('; '));
  const live = await api('GET', GT + c.path + '/versions:live');
  console.log('  Bản đang chạy: ' + (live.ok ? (live.j.name || 'không tên') + ', ' + (live.j.tag || []).length + ' thẻ' : 'chưa xuất bản (' + err(live) + ')'));
}

async function upsert(w, kind, list, body) {
  const old = list.find((x) => x.name === body.name);
  if (old) {
    const r = await api('PUT', GT + old.path + '?fingerprint=' + old.fingerprint, Object.assign({}, old, body));
    if (!r.ok) throw new Error(`GTM sửa ${kind} ${body.name}: ` + err(r));
    return r.j;
  }
  const r = await api('POST', GT + w.path + '/' + kind + 's', body);
  if (!r.ok) throw new Error(`GTM tạo ${kind} ${body.name}: ` + err(r));
  console.log(`  + tạo ${kind}: ${body.name}`);
  return r.j;
}

async function gtmDung(publish) {
  const { c, w } = await gtmFind();
  let tags = await gtmList(w, 'tag'), trg = await gtmList(w, 'trigger'), vars = await gtmList(w, 'variable');
  /* Biến dataLayer cho từng tham số */
  const V = {};
  for (const [k, note] of PARAMS) {
    const v = await upsert(w, 'variable', vars, { name: P + 'DL ' + k, type: 'v', notes: 'Đọc "' + k + '" từ dataLayer (site.js đẩy lên). ' + note + '. Trống thì không gửi.', parameter: [{ type: 'integer', key: 'dataLayerVersion', value: '2' }, { type: 'boolean', key: 'setDefaultValue', value: 'false' }, tpl('name', k)] });
    V[k] = '{{' + v.name + '}}';
  }
  /* Thẻ Google (cấu hình GA4) chạy mọi trang: chỉ tạo khi chưa có thẻ Google nào cùng mã đo */
  const hasGoogleTag = tags.find((t) => (t.type === 'googtag' || t.type === 'gaawc') && (pv(t, 'tagId') === GA_MID || pv(t, 'measurementId') === GA_MID) && !t.name.startsWith(P));
  if (hasGoogleTag) console.log('  Giữ thẻ Google có sẵn: ' + hasGoogleTag.name + ' (không tạo thêm để khỏi đếm hai lần)');
  else await upsert(w, 'tag', tags, { name: P + 'Google tag GA4', type: 'googtag', notes: 'Thẻ Google của GA4 ' + GA_MID + ', chạy mọi trang (Initialization). Đếm lượt xem trang, nguồn truy cập, UTM tự động.', parameter: [tpl('tagId', GA_MID)], firingTriggerId: ['2147479573'] });
  /* Mỗi sự kiện: một trigger Custom Event + một thẻ sự kiện GA4. Thẻ tay đã có cùng tên sự kiện thì giữ, không tạo thêm */
  for (const [ev, note] of EVENTS) {
    const t = await upsert(w, 'trigger', trg, { name: P + 'Sự kiện ' + ev, type: 'customEvent', notes: note, customEventFilter: [{ type: 'equals', parameter: [tpl('arg0', '{{_event}}'), tpl('arg1', ev)] }] });
    const manual = tags.find((x) => x.type === 'gaawe' && pv(x, 'eventName') === ev && !x.name.startsWith(P));
    if (manual) { console.log(`  Giữ thẻ có sẵn cho ${ev}: ${manual.name} (nên gắn trigger "${t.name}" nếu chưa gắn)`); continue; }
    await upsert(w, 'tag', tags, { name: P + 'GA4 ' + ev, type: 'gaawe', notes: note + ' Gửi kèm: ' + PARAMS.map((x) => x[0]).join(', ') + '.', firingTriggerId: [t.triggerId],
      parameter: [tpl('eventName', ev), tpl('measurementIdOverride', GA_MID), { type: 'list', key: 'eventSettingsTable', list: PARAMS.map(([k]) => ({ type: 'map', map: [tpl('parameter', k), tpl('parameterValue', V[k])] })) }] });
  }
  if (!publish) { console.log('GTM: đã dựng trong không gian làm việc, CHƯA xuất bản (chạy gtm-xuat-ban).'); return; }
  const cv = await api('POST', GT + w.path + ':create_version', { name: 'ITTs đo lường ' + new Date().toISOString().slice(0, 10), notes: 'Tạo bằng scripts/google-bot.js (workflow Google: Search Console, GA4, GTM). Bảng sự kiện: docs/do-luong.md của repo web.' });
  if (!cv.ok || !cv.j.containerVersion) throw new Error('GTM tạo phiên bản: ' + err(cv) + ' ' + JSON.stringify((cv.j && cv.j.compilerError) || '').slice(0, 200));
  const pb = await api('POST', GT + cv.j.containerVersion.path + ':publish');
  console.log('GTM xuất bản:', pb.ok ? 'OK, phiên bản "' + cv.j.containerVersion.name + '"' : 'lỗi ' + err(pb));
  if (!pb.ok) process.exitCode = 1;
}

/* Kiểm gtm.js đang chạy có mã GA4 và các tên sự kiện (thay cho Preview, chạy được không cần trình duyệt) */
async function gtmKiem() {
  const r = await fetch('https://www.googletagmanager.com/gtm.js?id=' + GTM_PUBLIC + '&x=' + Date.now());
  const s = await r.text();
  console.log('gtm.js: ' + r.status + ', có mã GA4 ' + GA_MID + ': ' + (s.includes(GA_MID) ? 'có' : 'KHÔNG'));
  EVENTS.forEach(([ev]) => console.log('  sự kiện ' + ev + ': ' + (s.includes('"' + ev + '"') || s.includes(ev) ? 'có' : 'KHÔNG')));
}

async function gaProp() {
  const r = await api('GET', 'https://analyticsadmin.googleapis.com/v1beta/accountSummaries');
  if (!r.ok) throw new Error('GA4: ' + err(r));
  for (const a of r.j.accountSummaries || []) for (const p of a.propertySummaries || []) {
    const ds = await api('GET', 'https://analyticsadmin.googleapis.com/v1beta/' + p.property + '/dataStreams');
    if ((ds.j.dataStreams || []).some((d) => d.webStreamData && d.webStreamData.measurementId === GA_MID)) return p;
  }
  throw new Error('GA4: web-bot chưa thấy thuộc tính có luồng ' + GA_MID);
}
async function gaDung() {
  const p = await gaProp();
  console.log('GA4: thấy thuộc tính "' + p.displayName + '"');
  const B = 'https://analyticsadmin.googleapis.com/v1beta/' + p.property;
  const ke = await api('GET', B + '/keyEvents');
  const have = new Set(((ke.j && ke.j.keyEvents) || []).map((k) => k.eventName));
  if (have.has('generate_lead')) console.log('  Sự kiện chính generate_lead: đã có');
  else { const c = await api('POST', B + '/keyEvents', { eventName: 'generate_lead', countingMethod: 'ONCE_PER_EVENT' }); console.log('  Sự kiện chính generate_lead:', c.ok ? 'đã tạo' : 'lỗi ' + err(c)); }
  /* Thứ nguyên tùy chỉnh để xem tham số trong báo cáo (UTM chuẩn GA4 tự có, không cần) */
  const cd = await api('GET', B + '/customDimensions');
  const dims = new Set(((cd.j && cd.j.customDimensions) || []).map((d) => d.parameterName));
  for (const [k, name, desc] of [['method', 'Nút hoặc form', 'Nút hoặc form người xem bấm (site.js)'], ['channel', 'Loại thao tác', 'lead, zalo, call, app, try, plan... (site.js)'], ['landing', 'Trang vào đầu tiên', 'Trang đầu tiên trong phiên (site.js)']]) {
    if (dims.has(k)) { console.log('  Thứ nguyên ' + k + ': đã có'); continue; }
    const c = await api('POST', B + '/customDimensions', { parameterName: k, displayName: name, description: desc, scope: 'EVENT' });
    console.log('  Thứ nguyên ' + k + ':', c.ok ? 'đã tạo' : 'lỗi ' + err(c));
  }
  /* Giữ dữ liệu sự kiện 14 tháng (mặc định GA4 chỉ 2 tháng, báo cáo Khám phá sẽ thiếu) */
  const dr = await api('PATCH', B + '/dataRetentionSettings?updateMask=eventDataRetention', { eventDataRetention: 'FOURTEEN_MONTHS' });
  console.log('  Giữ dữ liệu 14 tháng:', dr.ok ? 'OK' : 'lỗi ' + err(dr));
}

async function main() {
  const cmd = process.argv[2] || 'kiem-tra';
  T = await token();
  console.log('Đăng nhập tài khoản máy: OK');
  if (cmd === 'kiem-tra') {
    const sc = await api('GET', 'https://www.googleapis.com/webmasters/v3/sites');
    const mine = sc.ok ? (sc.j.siteEntry || []).find((s) => s.siteUrl === SITE || s.siteUrl === 'sc-domain:thetutors.edu.vn') : null;
    console.log('Search Console:', sc.ok ? `vào được API, ${(sc.j.siteEntry || []).length} thuộc tính; thetutors.edu.vn: ${mine ? 'có, quyền ' + mine.permissionLevel : 'chưa có quyền'}` : 'lỗi ' + err(sc));
    const sv = await api('GET', 'https://www.googleapis.com/siteVerification/v1/webResource');
    console.log('Site Verification:', sv.ok ? `vào được API, đang làm chủ ${(sv.j.items || []).length} trang` : 'lỗi ' + err(sv));
    const ga = await api('GET', 'https://analyticsadmin.googleapis.com/v1beta/accountSummaries');
    console.log('GA4 Admin:', ga.ok ? `vào được API, thấy ${(ga.j.accountSummaries || []).length} tài khoản GA, ${(ga.j.accountSummaries || []).reduce((n, a) => n + (a.propertySummaries || []).length, 0)} thuộc tính` : 'lỗi ' + err(ga));
    const tm = await api('GET', 'https://tagmanager.googleapis.com/tagmanager/v2/accounts');
    console.log('Tag Manager:', tm.ok ? `vào được API, thấy ${(tm.j.account || []).length} tài khoản GTM` : 'lỗi ' + err(tm));
    try { const g = await gtmFind(); console.log('Tag Manager vùng chứa ' + g.c.publicId + ': vào được, không gian làm việc "' + g.w.name + '"'); } catch (e) { console.log(String(e.message)); }
  } else if (cmd === 'lay-ma') {
    const r = await api('POST', 'https://www.googleapis.com/siteVerification/v1/token', { site: { type: 'SITE', identifier: SITE }, verificationMethod: 'META' });
    if (!r.ok) throw new Error('Không xin được mã: ' + err(r));
    const m = String(r.j.token || '').match(/content="([^"]+)"/);
    console.log('MA_XAC_MINH=' + (m ? m[1] : r.j.token));
  } else if (cmd === 'xac-minh') {
    const r = await api('POST', 'https://www.googleapis.com/siteVerification/v1/webResource?verificationMethod=META', { site: { type: 'SITE', identifier: SITE } });
    console.log('Xác minh:', r.ok ? 'thành công, tài khoản máy là chủ ' + SITE : 'lỗi ' + err(r));
    if (r.ok) { const a = await api('PUT', 'https://www.googleapis.com/webmasters/v3/sites/' + encodeURIComponent(SITE)); console.log('Thêm vào Search Console:', a.ok ? 'OK' : 'lỗi ' + err(a)); }
    else process.exitCode = 1;
  } else if (cmd === 'gui-sitemap') {
    const r = await api('PUT', `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(SITE)}/sitemaps/${encodeURIComponent(SITE + 'sitemap.xml')}`);
    console.log('Gửi sitemap:', r.ok ? 'OK' : 'lỗi ' + err(r));
    const g = await api('GET', `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(SITE)}/sitemaps`);
    if (g.ok) (g.j.sitemap || []).forEach((s) => console.log(`  ${s.path}: gửi ${s.lastSubmitted || '-'}, đang chờ ${s.isPending}, lỗi ${s.errors || 0}, cảnh báo ${s.warnings || 0}`));
    if (!r.ok) process.exitCode = 1;
  } else if (cmd === 'them-chu') {
    const email = process.env.EMAIL_CHU;
    if (!email) throw new Error('Thiếu EMAIL_CHU');
    const id = encodeURIComponent(SITE);
    const cur = await api('GET', 'https://www.googleapis.com/siteVerification/v1/webResource/' + id);
    if (!cur.ok) throw new Error('Tài khoản máy chưa là chủ: ' + err(cur));
    const owners = Array.from(new Set((cur.j.owners || []).concat(email)));
    const r = await api('PUT', 'https://www.googleapis.com/siteVerification/v1/webResource/' + id, Object.assign({}, cur.j, { owners }));
    console.log('Thêm đồng sở hữu:', r.ok ? 'OK' : 'lỗi ' + err(r));
  } else if (cmd === 'gtm-xem') { await gtmXem();
  } else if (cmd === 'gtm-dung') { await gtmDung(false);
  } else if (cmd === 'gtm-xuat-ban') { await gtmDung(true); await gtmKiem();
  } else if (cmd === 'gtm-kiem') { await gtmKiem();
  } else if (cmd === 'ga-dung') { await gaDung();
  } else { console.error('Lệnh không có: ' + cmd); process.exitCode = 1; }
}
main().catch((e) => { console.error(String(e.message || e).replace(/-----BEGIN[\s\S]*?-----END[^-]*-----/g, '[khóa]')); process.exit(1); });
