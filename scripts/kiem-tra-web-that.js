/* Sau khi đăng: mở Quản trị web trên tên miền thật (máy tính + điện thoại, có và không có dấu / cuối) bằng Chromium,
   phải thấy màn đăng nhập có nút Đăng nhập, thử một mật khẩu sai phải thấy báo lỗi (JS chạy, máy chủ và database trả lời).
   Trang quản trị ở đường dẫn bí mật (Quản trị web › Tài khoản): script đọc đường dẫn trong database (URL_DATABASE của CI),
   KHÔNG in đường dẫn ra nhật ký (nhật ký Actions của repo công khai ai cũng xem được).
   Kiểm thêm bảo mật (chỉ đọc, không gửi form): header bảo mật, /quan-tri/ trả 404 khi đã đặt đường dẫn riêng, API quản trị
   không cookie trả 401, thiếu tiêu đề chống CSRF trả 403, không mở CORS, robots.txt không nhắc trang quản trị.
   Không đăng nhập thật, không gửi form. Ảnh chụp lưu vào _kiem-tra/ (workflow đưa lên mục Artifacts của lượt chạy).
   Chạy: node scripts/kiem-tra-web-that.js [tên miền]. Lỗi thì thoát mã 1. */
const fs = require('fs');
const { chromium } = require('./chu-thuong.js');
const DOMAIN = process.argv[2] || 'thetutors.edu.vn';
const ORIGIN = (/^localhost/.test(DOMAIN) ? 'http://' : 'https://') + DOMAIN; /* localhost:8787 để thử trên máy dev */
async function adminPath() {
  if (!process.env.URL_DATABASE) return 'quan-tri';
  const db = require('../server/db');
  try { const r = await db.q(`select value from web_settings where key = 'admin_path'`); return (r.rows[0] && r.rows[0].value) || process.env.ADMIN_PATH || 'quan-tri'; }
  catch (e) { return 'quan-tri'; } finally { await db.close().catch(() => {}); }
}
(async () => {
  fs.mkdirSync('_kiem-tra', { recursive: true });
  let fail = 0; const check = (ok, m) => { console.log((ok ? 'ok   ' : 'FAIL ') + m); if (!ok) fail++; };
  const AP = await adminPath(), hide = (t) => String(t).split(AP).join('<đường-dẫn-quản-trị>');
  const B = ORIGIN;
  /* Bảo mật, kiểm bằng yêu cầu thường */
  { const r = await fetch(B + '/'); const h = (k) => r.headers.get(k) || '';
    for (const k of ['strict-transport-security', 'content-security-policy', 'x-content-type-options', 'x-frame-options', 'referrer-policy']) check(!!h(k), 'trang chủ có header ' + k);
    const rb = await (await fetch(B + '/robots.txt')).text(); check(!/quan-tri|admin/i.test(rb), 'robots.txt không nhắc trang quản trị');
    if (AP !== 'quan-tri') { const q = await fetch(B + '/quan-tri/', { redirect: 'manual' }); check(q.status === 404, '/quan-tri/ trả 404 (trang quản trị đã ở đường dẫn riêng): ' + q.status); }
    else console.log('CHÚ Ý trang quản trị còn ở /quan-tri/ mặc định: vào Quản trị web › Tài khoản › Địa chỉ trang quản trị để đổi');
    const ad = await fetch(B + '/' + AP + '/'); check(ad.status === 200 && /noindex/.test(ad.headers.get('x-robots-tag') || ''), 'trang quản trị mở được, có X-Robots-Tag noindex');
    const u = await fetch(B + '/api/users'); check(u.status === 401 && !u.headers.get('access-control-allow-origin'), 'API quản trị không cookie: 401, không mở CORS (' + u.status + ')');
    const c = await fetch(B + '/api/auth/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }); check(c.status === 403, 'thiếu tiêu đề chống CSRF: 403 (' + c.status + ')');
    const pre = await fetch(B + '/api/users', { method: 'OPTIONS', headers: { Origin: 'https://ke-xau.example', 'Access-Control-Request-Method': 'PUT' } }); check(!pre.headers.get('access-control-allow-origin'), 'trang lạ không được phép gọi API quản trị (CORS)'); }
  /* Giá, chính sách đang chạy có theo kịp bản admin app vừa xuất bản không (31/12/2026). Lệch so với bản vừa dựng là lỗi; admin app vừa xuất bản thêm thì chỉ nhắc, lượt sau tự lấy */
  { const fsx = (f) => JSON.parse(fs.readFileSync(require('path').join(__dirname, '..', f), 'utf8')), N = await (await fetch(B + '/assets/data/gia-niem-yet.json?t=' + Date.now())).json().catch(() => null), G = N ? N.thang[0][1] : 0;
    check(N && JSON.stringify(N) === JSON.stringify(fsx('assets/data/gia-niem-yet.json')), 'bảng giá của sale đọc đúng giá đang bán');
    const tc = await (await fetch(B + '/')).text(); check(G && tc.includes(G.toLocaleString('de-DE')), 'trang chủ đang chạy hiện giá 1 tháng mới nhất');
    const XB = require('./app-xuat-ban.js'); try { const x = await XB.lay(), cu = XB.daLay(); console.log(x.id === cu ? 'ok   web đang theo bản số ' + cu + ' của admin app' : `CHÚ Ý admin app vừa xuất bản số ${x.id}, web đang ở số ${cu}: lượt 10 phút tới tự lấy`);
      const au = (fsx('src/noi-dung.json').settings || {}).appUrl || ''; if (au && au !== XB.goc() && x && ['GOAL', 'MENTOR_UNITS', 'TUTOR', 'PAYMENT'].some((k) => x.data[k])) console.log('CHÚ Ý web theo giá admin app ở ' + XB.goc() + ', nhưng nút trên web mở app ở ' + au + ': app ở đó chưa có giá này'); } catch (e) { console.log('CHÚ Ý chưa đọc được admin app: ' + e.message); } }
  const b = await chromium.launch();
  /* Nhiều khổ; "chan-qc" giả lập tiện ích chặn quảng cáo (AdBlock, uBlock ẩn mọi class/id bắt đầu bằng "ad-"): nút vẫn phải hiện */
  const ADBLOCK = '[class^="ad-"],[class*=" ad-"],[id^="ad-"],[class^="ad_"],.ad,.ads,.advert{display:none!important}';
  for (const [tag, vp] of [['may-tinh', { width: 1440, height: 900 }], ['dien-thoai', { width: 390, height: 844, isMobile: true }],
    ['may-tinh-1150-chan-qc', { width: 1150, height: 800, adblock: true }], ['dien-thoai-chan-qc', { width: 390, height: 844, isMobile: true, adblock: true }]]) {
    for (const path of vp.adblock ? ['/' + AP + '/'] : ['/' + AP + '/', '/' + AP]) {
      const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile });
      if (vp.adblock) await ctx.addInitScript((css) => { const add = () => { const s = document.createElement('style'); s.textContent = css; (document.head || document.documentElement).appendChild(s); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add(); }, ADBLOCK);
      const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
      let msg = '';
      try {
        await p.goto(ORIGIN + path, { waitUntil: 'load', timeout: 30000 });
        await p.waitForSelector('#au-u', { timeout: 25000 });
        const btn = await p.$('button[type=submit]'); if (!btn || !(await btn.isVisible())) throw new Error('không thấy nút Đăng nhập');
        await p.fill('#au-u', 'kiem-tra-tu-dong'); await p.fill('#au-p', 'sai-mat-khau-' + Date.now()); await btn.click();
        await p.waitForSelector('[role=alert]', { timeout: 25000 });
        msg = await p.textContent('[role=alert]');
      } catch (e) { errs.push(e.message); }
      const f = `_kiem-tra/${tag}${path.endsWith('/') ? '_co-dau-cuoi' : '_khong-dau-cuoi'}.png`; await p.screenshot({ path: f }).catch(() => {});
      const ok = !errs.length;
      check(ok, hide(`${tag} trang quản trị ${path.endsWith('/') ? '(có / cuối)' : '(không / cuối)'}: ${ok ? 'màn đăng nhập chạy, báo "' + msg.trim() + '"' : errs.join(' | ')}`));
      await ctx.close();
    }
  }
  /* Khách (chưa đăng nhập) không thấy bánh răng Quản trị web */
  { const p = await b.newPage(); await p.goto(ORIGIN + '/', { waitUntil: 'load', timeout: 30000 }).catch(() => {}); await p.waitForTimeout(1500);
    const vis = await p.evaluate(() => [...document.querySelectorAll('.nav-gear')].some((g) => g.getClientRects().length));
    check(!vis, 'khách xem trang chủ ' + (vis ? 'VẪN thấy' : 'không thấy') + ' bánh răng Quản trị web');
    const src = await p.content(); check(!src.includes('/' + AP + '/') && !/\/quan-tri\//.test(src), 'mã trang chủ không chứa đường dẫn trang quản trị'); await p.close(); }
  await b.close(); process.exit(fail ? 1 : 0);
})();
