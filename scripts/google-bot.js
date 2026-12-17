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
  'https://www.googleapis.com/auth/analytics.readonly',
  'https://www.googleapis.com/auth/tagmanager.readonly'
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
  } else { console.error('Lệnh không có: ' + cmd); process.exitCode = 1; }
}
main().catch((e) => { console.error(String(e.message || e).replace(/-----BEGIN[\s\S]*?-----END[^-]*-----/g, '[khóa]')); process.exit(1); });
