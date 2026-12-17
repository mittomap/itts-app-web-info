/* Kiểm fanpage theo danh sách việc kèm theo (docs/checklist-dong-bo.md mục Fanpage), CHỈ ĐỌC, không đăng, không sửa gì trên Facebook.
   - Thông tin trang: số điện thoại, email khớp liên hệ của app (src/app-data.json contact, sửa ở admin app); có website chưa; địa chỉ có cơ sở chính không.
   - Bài đã hẹn giờ (scheduled_posts) của từng trang: số điện thoại lạ; link thetutors.edu.vn trỏ tới trang không có hoặc thiếu UTM; giá (chỉ bài có nhắc "app",
     vì trang IELTS đăng cả giá khóa học ở trung tâm)
     không có trong bảng giá app; cụm thúc ép, hứa chắc cần đọc lại theo docs/giong-van.md.
   KHÔNG kiểm: ảnh bìa, ảnh đại diện, nút CTA, bài ghim, bài đã đăng (xem tay theo checklist).
   Chạy: node scripts/kiem-tra-fanpage.js
   Cần quyền đọc Graph API của trang. Ở máy Claude, proxy tự gắn quyền cho graph.facebook.com/<mã trang>; máy khác, CI không có quyền thì
   script báo "không đọc được" và thoát 0 (không chặn CI). Repo CÔNG KHAI: không ghi token vào đây, không in tin nhắn, bình luận của người dùng.
   Kết quả: dòng "LỆCH" là phải sửa (sửa trên Facebook cần anh duyệt trước vì là đăng công khai), "XEM LẠI" là người đọc lại quyết định. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const PAGES = { '1480702765125621': 'The Tutors Education', '2099160833665158': 'IELTS The Tutors' };
const GRAPH = 'https://graph.facebook.com/';
/* Gọi qua curl: curl theo HTTPS_PROXY của máy (proxy gắn quyền đọc trang), https của Node thì không */
const get = async (u) => { try { return JSON.parse(execFileSync('curl', ['-s', '--max-time', '20', u], { encoding: 'utf8' })); } catch (e) { return { error: { message: 'không gọi được (' + String(e.message).split('\n')[0] + ')' } }; } };
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/app-data.json'), 'utf8')), ct = D.contact || {};
const digits = (s) => String(s || '').replace(/\D/g, '').replace(/^84/, '0');
const PHONES = new Set([ct.hotline, ct.zalo].map(digits).filter(Boolean));
/* Mọi số tiền trong dữ liệu bán hàng của app (gói, trọn bộ, Early bird, Mentor, module) */
const PRICES = new Set(); (function walk(x) { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') Object.values(x).forEach(walk); else if (typeof x === 'number' && x >= 10000) PRICES.add(x); else if (typeof x === 'string') for (const m of x.matchAll(/(\d{1,3}(?:\.\d{3})+)đ/g)) PRICES.add(+m[1].replace(/\./g, '')); })([D.plans, D.bundles, D.early, D.mentor, D.modules]);
/* Cụm cần đọc lại (docs/giong-van.md): thúc ép, hứa chắc */
const PRESSURE = /nhanh tay|kẻo lỡ|đừng bỏ lỡ|thần tốc|bứt phá|chắc chắn đậu|cam kết đầu ra|đảm bảo đậu|100% đậu|về đích|duy nhất hôm nay|chỉ còn \d+ suất/gi;
const pageExists = (u) => { const p = decodeURIComponent(new URL(u).pathname).replace(/^\//, ''); return fs.existsSync(path.join(ROOT, p, p === '' || p.endsWith('/') ? 'index.html' : '')) || fs.existsSync(path.join(ROOT, p)); };
const vn = (t) => new Date((+t + 7 * 3600) * 1000).toISOString().slice(5, 16).replace('T', ' ');
let lech = 0, xem = 0;
const out = (k, msg) => { console.log(k.padEnd(8) + msg); if (k === 'LỆCH') lech++; if (k === 'XEM LẠI') xem++; };

(async () => {
  for (const [id, name] of Object.entries(PAGES)) {
    const p = await get(GRAPH + id + '?fields=name,phone,emails,website,single_line_address');
    if (p.error) { out('BỎ QUA', `${name}: không đọc được Graph API (${p.error.message}); máy này chưa có quyền, kiểm tay theo docs/checklist-dong-bo.md`); continue; }
    const ph = digits(p.phone), em = (p.emails || []).map((x) => x.toLowerCase());
    out(PHONES.has(ph) ? 'ok' : 'LỆCH', `${name}: số điện thoại trang ${p.phone || '(trống)'} ${PHONES.has(ph) ? 'khớp' : 'không khớp'} liên hệ app (hotline ${ct.hotline}, Zalo ${ct.zalo})`);
    out(!ct.email || em.includes(String(ct.email).toLowerCase()) ? 'ok' : 'LỆCH', `${name}: email trang ${em.join(', ') || '(trống)'} / app ${ct.email}`);
    out(p.website ? 'ok' : 'XEM LẠI', `${name}: website trên trang ${p.website || '(chưa có)'}`);
    const br = String((ct.branches || [])[0] || '').split(',')[0];
    out(!br || String(p.single_line_address || '').includes(br) ? 'ok' : 'XEM LẠI', `${name}: địa chỉ "${p.single_line_address || ''}" (cơ sở chính trong app: ${br})`);
    const s = await get(GRAPH + id + '/scheduled_posts?fields=message,scheduled_publish_time&limit=100');
    if (s.error) { out('BỎ QUA', `${name}: không đọc được bài hẹn giờ (${s.error.message})`); continue; }
    const posts = s.data || []; out('ok', `${name}: ${posts.length} bài đã hẹn giờ`);
    for (const x of posts) {
      const m = x.message || '', head = `${name} ${vn(x.scheduled_publish_time)} "${m.split('\n')[0].slice(0, 50)}"`, bad = [];
      const nums = [...m.matchAll(/(?<![\d.,])(?:\+?84|0)\d{2,3}[ .]?\d{3}[ .]?\d{3,4}(?![\d.,])/g)].map((y) => digits(y[0])).filter((n) => !PHONES.has(n));
      if (nums.length) bad.push('số lạ ' + nums.join(', '));
      const urls = [...m.matchAll(/https?:\/\/(?:www\.)?thetutors\.edu\.vn[^\s)"']*/g)].map((y) => y[0]).filter((u) => !pageExists(u));
      if (urls.length) bad.push('link không có trang ' + urls.join(', '));
      const noUtm = [...m.matchAll(/https?:\/\/(?:www\.)?thetutors\.edu\.vn[^\s)"']*/g)].map((y) => y[0]).filter((u) => !/[?&]utm_source=/.test(u));
      if (bad.length) out('LỆCH', head + ': ' + bad.join('; '));
      const warn = [];
      if (noUtm.length) warn.push('link về web thiếu UTM (GA4 không biết đến từ fanpage): ' + noUtm.join(', '));
      if (/\bapp\b/i.test(m)) { const pr = [...m.matchAll(/(\d{1,3}(?:\.\d{3})+)\s*(?:đ|đồng|vnđ)|(\d{2,4})k\b/gi)].map((y) => (y[1] ? +y[1].replace(/\./g, '') : +y[2] * 1000)).filter((v) => !PRICES.has(v)); if (pr.length) warn.push('giá không có trong bảng giá app: ' + pr.join(', ')); }
      const pz = [...new Set((m.match(PRESSURE) || []).map((y) => y.toLowerCase()))]; if (pz.length) warn.push('cụm cần đọc lại (giong-van.md): ' + pz.join(', '));
      if (warn.length) out('XEM LẠI', head + ': ' + warn.join('; '));
    }
  }
  console.log(`${lech} chỗ LỆCH, ${xem} chỗ XEM LẠI`); process.exit(0);
})();
