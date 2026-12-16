/* Sau khi đăng: mở Quản trị web trên tên miền thật (máy tính + điện thoại, có và không có dấu / cuối) bằng Chromium,
   phải thấy màn đăng nhập có nút Đăng nhập, thử một mật khẩu sai phải thấy báo lỗi (JS chạy, máy chủ và database trả lời).
   Không đăng nhập thật, không gửi form. Ảnh chụp lưu vào _kiem-tra/ (workflow đưa lên mục Artifacts của lượt chạy).
   Chạy: node scripts/kiem-tra-web-that.js [tên miền]. Lỗi thì thoát mã 1. */
const fs = require('fs');
const { chromium } = require('playwright');
const DOMAIN = process.argv[2] || 'thetutors.edu.vn';
const ORIGIN = (/^localhost/.test(DOMAIN) ? 'http://' : 'https://') + DOMAIN; /* localhost:8787 để thử trên máy dev */
(async () => {
  fs.mkdirSync('_kiem-tra', { recursive: true });
  const b = await chromium.launch(); let fail = 0;
  for (const [tag, vp] of [['may-tinh', { width: 1440, height: 900 }], ['dien-thoai', { width: 390, height: 844, isMobile: true }]]) {
    for (const path of ['/quan-tri/', '/quan-tri']) {
      const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile });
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
      const f = `_kiem-tra/${tag}${path.replace(/\//g, '_')}.png`; await p.screenshot({ path: f }).catch(() => {});
      const ok = !errs.length;
      console.log((ok ? 'ok   ' : 'FAIL ') + `${tag} ${ORIGIN}${path}: ${ok ? 'màn đăng nhập chạy, báo "' + msg.trim() + '"' : errs.join(' | ')}`);
      if (!ok) fail++;
      await ctx.close();
    }
  }
  /* Khách (chưa đăng nhập) không thấy bánh răng Quản trị web */
  { const p = await b.newPage(); await p.goto(ORIGIN + '/', { waitUntil: 'load', timeout: 30000 }).catch(() => {}); await p.waitForTimeout(1500);
    const vis = await p.evaluate(() => [...document.querySelectorAll('.nav-gear')].some((g) => g.getClientRects().length));
    console.log((vis ? 'FAIL ' : 'ok   ') + 'khách xem trang chủ ' + (vis ? 'VẪN thấy' : 'không thấy') + ' bánh răng Quản trị web'); if (vis) fail++; await p.close(); }
  await b.close(); process.exit(fail ? 1 : 0);
})();
