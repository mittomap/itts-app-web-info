/* Kiểm tra trước khi đẩy / đăng web (chạy sau node scripts/build.js):
   1) Mở từng trang web thật (máy tính + điện thoại): không có lỗi JS.
   2) Mở Quản trị web ở chế độ Sửa trực tiếp cho từng trang: khung xem trước phải dựng được trang
      (khung này chạy scripts/render.js NGAY TRONG TRÌNH DUYỆT, không phải Node: dùng require, fs, __dirname... là hỏng,
      lỗi 16/12/2026 "require is not defined" lọt qua vì trước đây chỉ kiểm trang build sẵn).
   3) Bấm chữ trong khung xem trước mở đúng ô sửa.
   0) Trước hết chạy scripts/kiem-tra-do-luong.js: nút, form, sự kiện của web khớp danh sách đo lường GTM.
   0b) SEO, ảnh chia sẻ, sitemap, liên hệ, nút liên hệ có data-track trên trang đã dựng (scripts/kiem-tra-seo.js, không cần trình duyệt).
   0c) Khối nhiều cột không để trống lệch một bên (scripts/kiem-tra-cot.js; máy tính, máy tính bảng).
   Quản trị web cần đăng nhập máy chủ (/api): ở đây giả lời /api ngay trong trình duyệt kiểm tra (tài khoản quản trị,
   chưa có bản nháp), không đụng database thật, không thêm cửa sau nào vào code chạy thật.
   Chạy: node scripts/kiem-tra.js   (cần Playwright có Chromium). Lỗi thì thoát mã 1. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('./chu-thuong.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.svg': 'image/svg+xml' };
const FAKE_API = (u) => /\/api\/me/.test(u) ? { user: { id: 'u1', username: 'admin', name: 'Kiểm tra', role: 'admin', mustChange: false } }
  : /\/api\/content/.test(u) ? { draft: null, published: null, live: null, versions: [] }
  : /\/api\/leads/.test(u) ? { leads: [] } : /\/api\/users/.test(u) ? { users: [] } : { ok: true };
const PAGES = ['index.html', 'vstep/index.html', 'aptis/index.html', 'toeic/index.html', ...require('./chinh-sach-ds.js').slugs().map((x) => x + '/index.html')].filter((p) => !/^(vstep|aptis|toeic)\//.test(p) || require('fs').existsSync(require('path').join(__dirname, '..', p))); /* kỳ thi đang ẩn thì không có trang */
/* Landing quảng cáo (Quản trị web › Landing quảng cáo): lấy đúng các landing vừa dựng trong thư mục landing/.
   Kiểm không lỗi JS, có form gửi /api/leads, noindex, không bánh răng, không tràn ngang; rồi kiểm khung xem trước trong Quản trị web. */
const LDIR = path.join(ROOT, 'landing');
const LANDINGS = fs.existsSync(LDIR) ? fs.readdirSync(LDIR).filter((d) => fs.existsSync(path.join(LDIR, d, 'index.html'))).sort().map((d) => `landing/${d}/index.html`) : [];
const srv = http.createServer((q, r) => {
  let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
srv.listen(0, async () => {
  const B = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch(); let fail = 0;
  const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) fail++; };
  /* 0) Đo lường khớp với web: mọi nút data-track / track() có sự kiện GTM tương ứng (src/do-luong.json, docs/do-luong.md) */
  { const og = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'og-image.js'), '--kiem'], { encoding: 'utf8' }); if (og.status) { fail++; console.log('FAIL dựng ảnh chia sẻ link (og-image.js): ' + String(og.stderr || og.stdout).slice(0, 400)); } else console.log('ok   dựng được ảnh chia sẻ link: ' + og.stdout.trim()); }
  const dl = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'kiem-tra-do-luong.js')], { encoding: 'utf8' });
  process.stdout.write(dl.stdout || ''); process.stdout.write(dl.stderr || '');
  { /* số đề ghi tay (Quản trị web › Số đề hiển thị) không được nhiều hơn số đề app đang có: web không hứa thừa */
    const N = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/noi-dung.json'), 'utf8')).counts || {}, D = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/app-data.json'), 'utf8')), thua = [];
    for (const k of ['practice', 'mocks']) { const M = D[k] || {}, so = (v) => parseInt(String(v || '').replace(/\D/g, ''), 10) || 0;
      if (so(N[k]) > Object.values(M).reduce((a, x) => a + (+x || 0), 0)) thua.push(k + ' ' + N[k]);
      for (const e of Object.keys(M)) if (so((N[e] || {})[k]) > (+M[e] || 0)) thua.push(e + ' ' + k + ' ' + N[e][k] + ' > ' + M[e]); }
    check(!thua.length, 'số đề ghi trên web không nhiều hơn số đề app đang có' + (thua.length ? ': ' + thua.join('; ') : '')); }
  check(dl.status === 0, 'đo lường (GTM, GA4) khớp với nút, form của web');
  /* SEO, khung chia sẻ link, sitemap, liên hệ khớp admin app (kiểm tĩnh trên trang đã dựng, scripts/kiem-tra-seo.js; danh sách việc kèm theo: docs/checklist-dong-bo.md) */
  fail += require('./kiem-tra-an.js').run(console.log).fail; /* kỳ thi đang ẩn, đang hiện ở app: web theo đủ mọi chỗ */
  fail += require('./kiem-tra-hoc-thu.js').run(console.log).fail; /* không nút mời học thử giữa trang; làm xong câu thử thì sang Tư vấn */
  fail += require('./kiem-tra-seo.js').run(console.log).fail;
  /* 7 trang chính sách khớp app (docs/chinh-sach.md) */
  fail += require('./kiem-tra-chinh-sach.js').run(console.log, require('path').join(__dirname, '../../itts-appweb')).fail;
  fail += require('./kiem-tra-noi-gia.js').run(console.log).fail; /* đổi thử mọi giá, thời hạn: trang nào còn số chép tay thì kêu */
  /* Câu chữ nghe tự nhiên: chặn các câu cũ đã loại (docs/giong-van.md) */
  fail += require('./kiem-tra-cau-chu.js').run(console.log).fail;
  /* Đổi một nơi thì mọi nơi đổi theo: link web sang app, tên gọi cũ, giá và số buổi, ảnh cũ (cần repo app đặt cạnh hoặc _app) */
  fail += (await require('./kiem-tra-dong-bo.js').run(console.log)).fail;
  /* Bán theo tháng: mọi giá trên trang kỳ thi và bảng giá đủ phải đúng công thức của app (assets/js/goal-calc.js chép từ app) */
  { const gd = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/app-data.json'), 'utf8')).goal, w = { App: {} }, G = (gd || {}).G || {};
    if (G.mOn) {
      new Function('window', fs.readFileSync(path.join(ROOT, 'assets/js/goal-calc.js'), 'utf8'))(w);
      const vnd = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ', px = (n, ex) => vnd(w.App.goalMonthPrice(G, n, ex).price), marks = String(G.mMarks || '1, 3, 6, 12').split(',').map(Number).filter(Boolean), sai = [];
      PAGES.filter((p) => /^(vstep|aptis|toeic)\//.test(p)).forEach((p) => { const h = fs.readFileSync(path.join(ROOT, p), 'utf8'), ex = p.split('/')[0].toUpperCase(); marks.forEach((n) => { if (!h.includes(px(n, ex)) && !h.includes('"' + w.App.goalMonthPrice(G, n, ex).price + '"') && !h.includes('"price":' + w.App.goalMonthPrice(G, n, ex).price)) sai.push(ex + ' ' + n + ' tháng ' + px(n, ex)); }); });
      const v3 = path.join(ROOT, 'landing/v3/index.html'); if (fs.existsSync(v3)) { const h = fs.readFileSync(v3, 'utf8'); for (let n = 1; n <= w.App.goalMonthMax(G); n++) if (!h.includes(px(n, 'VSTEP'))) sai.push('landing v3 ' + n + ' tháng ' + px(n, 'VSTEP')); }
      check(!sai.length, 'giá theo tháng trên web đúng công thức của app' + (sai.length ? ': thiếu ' + sai.slice(0, 5).join('; ') : ''));
      const cu = PAGES.concat(LANDINGS).filter((p) => /khóa lẻ|trọn bộ/i.test(fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>/g, '')));
      check(!cu.length, 'không còn chữ của cách bán cũ (Khóa lẻ, Trọn bộ)' + (cu.length ? ': ' + cu.join(', ') : ''));
    } }
  /* Địa chỉ app học là ô duy nhất: gốc của nó phải có trong CSP script-src (build.js ghi vào vercel.json), nút mở app phải trỏ đúng địa chỉ đó */
  { const C = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/noi-dung.json'), 'utf8')), app = String(C.settings.appUrl || '').trim().replace(/\/?$/, '/');
    const csp = (/script-src ([^;"]*)/.exec(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8')) || [])[1] || '';
    check(csp.split(/\s+/).includes(new URL(app).origin), 'vercel.json CSP script-src có gốc Địa chỉ app học (' + new URL(app).origin + ')');
    const home = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), links = [...home.matchAll(/<a [^>]*>/g)].map((m) => m[0]).filter((a) => /data-track="app"/.test(a)).map((a) => (/href="([^"]*)"/.exec(a) || [])[1] || '');
    check(links.length > 0 && links.every((l) => l.startsWith(app) && !l.includes('#')), 'mọi link mở app ở trang chủ trỏ ' + app + ', không có dấu #' + ' (' + links.length + ' link)'); }
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const p = await b.newPage({ viewport: vp }); const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort()); /* không gọi ra ngoài (app, Google, Apps Script) */
    await p.route(/\/api\//, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(FAKE_API(r.request().url())) }));
    await p.addInitScript(() => { try { localStorage.setItem('itts-web-admin', '/quan-tri/'); } catch (e) { /* */ } });
    for (const pg of PAGES) {
      errs.length = 0; await p.goto(B + pg); await p.waitForTimeout(400);
      check(!errs.length, `${vp.width}px web ${pg}: không lỗi JS${errs.length ? ': ' + errs.join(' | ') : ''}`);
      /* Bánh răng: bấm hiện 2 lựa chọn, link Sửa trực tiếp trỏ đúng trang này */
      const g = await p.evaluate(async (pg) => { const d = document.querySelector('.nav-gear'); if (!d) return 'không có bánh răng'; d.querySelector('summary').click(); await new Promise((r) => setTimeout(r, 50));
        const a = [...d.querySelectorAll('.menu a')].filter((x) => x.getClientRects().length); const r = a.map((x) => x.textContent.trim()).join(' / ');
        return a.length === 2 && /quan-tri\/$/.test(a[0].href) && a[1].href.indexOf('song=1&page=' + encodeURIComponent(pg)) > 0 ? '' : 'sai: ' + r; }, pg);
      check(!g, `${vp.width}px web ${pg}: bánh răng mở 2 lựa chọn Quản trị / Sửa trực tiếp${g ? ' (' + g + ')' : ''}`);
    }
    for (const pg of LANDINGS) {
      errs.length = 0; await p.goto(B + pg); await p.waitForTimeout(400);
      const r = await p.evaluate(() => ({ form: !!document.querySelector('form[data-lead]'), noidx: /noindex/.test((document.querySelector('meta[name=robots]') || {}).content || ''), gear: !!document.querySelector('.nav-gear'), pop: !!document.querySelector('[data-lead-pop]'), wide: document.documentElement.scrollWidth > innerWidth + 1 }));
      check(!errs.length && r.form && r.pop && r.noidx && !r.gear && !r.wide, `${vp.width}px landing ${pg}: không lỗi JS, có form + popup đăng ký, noindex, không bánh răng, không tràn ngang${errs.length ? ': ' + errs.join(' | ') : ''}${JSON.stringify(r)}`);
    }
    /* Tư vấn qua Zalo (anh chốt 22/12/2026): nút chỉ mở khung tóm tắt, không nhảy sang Zalo; khách chưa chọn gì thì tin không có số tháng, giá; chỉ nút trong khung mới mở và tính Zalo */
    for (const pg of PAGES.concat(LANDINGS)) {
      await p.goto(B + pg); await p.waitForTimeout(200);
      const r = await p.evaluate(async () => { const zl = document.querySelector('[data-zl]'); if (!zl) return { n: 0, bad: [], none: true }; const bad = [], ev = []; let mo = 0, went = false;
        window.open = () => { mo++; return null; }; window.gtag = (a, n) => ev.push(n); window.dataLayer = { push: (o) => { if (o && o.event) ev.push(o.event); } }; /* sự kiện đo lường, cả gtag lẫn GTM: mỗi lần bấm đúng một lần, hai đường cùng gửi là đếm đôi */
        window.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href]'); if (a) { went = !e.defaultPrevented; e.preventDefault(); } });
        const L = [...document.querySelectorAll('a[data-pop=""],button[data-pop=""],[data-pop=tv],a[data-track=zalo]')].filter((a) => !a.closest('[data-zl],.ld-zalo,[data-lead-pop]'));
        for (const a of L) { const t = a.textContent.replace(/\s+/g, ' ').trim().slice(0, 40); mo = 0; went = false; ev.length = 0; a.click(); await new Promise((r) => setTimeout(r, 5)); if (zl.hidden) { /* máy chậm: nút Quay lại của lần đóng trước tới trễ, đóng nhầm khung vừa mở; chờ rồi bấm lại, nút hỏng thật vẫn hỏng */ await new Promise((r) => setTimeout(r, 250)); mo = 0; went = false; ev.length = 0; a.click(); await new Promise((r) => setTimeout(r, 5)); }
          const m = zl.querySelector('[data-zl-msg]').textContent;
          if (zl.hidden) bad.push(t + ': không hiện khung'); if (mo || went) bad.push(t + ': nhảy thẳng sang Zalo'); if (/\d+ tháng|\dđ|[Ww]eb gợi ý/.test(m) || (!document.body.dataset.exam && !a.dataset.exam && /VSTEP|APTIS|TOEIC/.test(m))) bad.push(t + ': ghi lựa chọn mặc định: ' + m); if (/Xem tại|https?:|\.vn|^- |: |→|undefined|\{\w+\}|\.\./m.test(m) || !/^Chào .+\.\n[^]*nhé\.$/.test(m)) bad.push(t + ': tin không giống người nhắn: ' + m); if (ev.join() !== 'consult_open') bad.push(t + ': đo lường ' + ev.join());
          zl.querySelector('[data-zl-x]').click(); if (!zl.hidden) bad.push(t + ': khung không đóng'); }
        if (L[0]) { L[0].click(); ev.length = 0; went = false; zl.querySelector('[data-zl-go]').click(); if (!went || ev.join() !== 'contact') bad.push('nút Mở Zalo: ' + went + ' ' + ev.join()); }
        const s = document.querySelector('[data-mo-buy] [data-mo-r]'); if (s && L[0]) { zl.querySelector('[data-zl-x]').click(); s.value = 4; s.dispatchEvent(new Event('input', { bubbles: true })); const g = L.find((a) => !a.dataset.goal && !a.closest('form,[data-planner]')) || L[0]; g.click(); const m = zl.querySelector('[data-zl-msg]').textContent; if (!/4 tháng/.test(m)) bad.push('kéo thanh 4 tháng mà tin không có: ' + m); }
        /* Lập lộ trình: chỉ chạm kỳ thi thì tin chỉ có kỳ thi */
        const ap = document.querySelector('[data-planner] button[data-k=exam]:last-child');
        if (ap && L[0]) { zl.querySelector('[data-zl-x]').click(); ap.click(); L[0].click(); const m = zl.querySelector('[data-zl-msg]').textContent; if (m.split('\n').length !== 2 || !/(VSTEP|APTIS|TOEIC) trên app\.\n/.test(m)) bad.push('Lập lộ trình chỉ chọn kỳ thi mà tin ghi: ' + m); }
        return { n: L.length, bad }; });
      /* Không giục mua nhiều tháng (anh chốt 22/12/2026): rà cả chữ đang ẩn (popup, bảng giá) và SEO; câu so với lộ trình phải theo đúng số tháng Chọn lộ trình vừa tính */
      await p.goto(B + pg); await p.waitForTimeout(200);
      const mo = await p.evaluate(async () => { const bad = [], cl = document.body.cloneNode(true); cl.querySelectorAll('script,style').forEach((x) => x.remove());
        const tx = cl.textContent + ' ' + [...document.querySelectorAll('meta[content],title')].map((m) => m.content || m.textContent).join(' '), h = tx.match(/.{0,20}(rẻ hơn|càng rẻ|tiết kiệm \d|mua dài|mua nhiều tháng|giảm thêm \d).{0,20}/i); if (h) bad.push('còn câu giục mua nhiều: ' + h[0]);
        const r = document.querySelector('[data-mo-buy] [data-mo-r]'), f = document.querySelector('[data-mo="fit"]'), pl = document.querySelector('#lap-lo-trinh [data-planner]');
        if (r) { if (r.value !== '1') bad.push('thanh số tháng để sẵn ' + r.value); if (pl && !f.querySelector('a')) bad.push('chưa tư vấn mà không mời trả lời');
          if (pl) { for (const q of ['button[data-k=exam]', 'button[data-k=goal]', 'button[data-k=when][data-v=none]']) { const b = pl.querySelector(q); if (b) b.click(); if (!f.querySelector('a')) bad.push('chưa chọn trình độ đã nói số tháng của bạn'); } const nw = pl.querySelector('[data-k=now]'); nw.value = nw.options[2].value; nw.dispatchEvent(new Event('change', { bubbles: true })); await new Promise((x) => setTimeout(x, 30)); const can = +r.value, set = (v) => { r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); return f.textContent; };
            if (!/ tháng là đủ /.test(f.textContent)) bad.push('số tháng gợi ý mà ghi: ' + f.textContent); if (can > 1 && !new RegExp('cần khoảng ' + can + ' tháng').test(set(can - 1))) bad.push('ít hơn mà ghi: ' + f.textContent); if (can < +r.max && !new RegExp('chỉ cần ' + can + ' tháng').test(set(can + 1))) bad.push('nhiều hơn mà ghi: ' + f.textContent); } }
        return bad; });
      /* Bài kiểm tra trình độ: popup tại chỗ, dừng giữa chừng giữ chỗ, xong tự đóng, chỉ đổi ô trình độ; trong khối Chọn lộ trình không có link nào sang app */
      /* Nút chữ i cạnh Bạn có muốn thêm người kèm: mở được, có nội dung, không sót {chỗ điền}, Esc đóng và không gập khung */
      if (await p.$('[data-planner]')) { const r = await p.evaluate(() => { const b = document.querySelector('[data-adtip]'), d = document.querySelector('[data-adtip-pop]'), ad = document.querySelector('[data-pl=adbox]'); if (!b || !d) return 'thiếu nút hoặc popup'; b.click(); if (d.hidden) return 'bấm không mở'; const L = [...d.querySelectorAll('[data-tip]')].filter((x) => !x.hidden); if (!L.length || /[{}]/.test(d.textContent)) return 'nội dung trống hoặc sót {}'; document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); if (!d.hidden) return 'Esc không đóng';
        /* Mentor chọn được theo buổi, tháng; bấm + là chọn và cộng tiền, chọn gói tháng thì bỏ gói ngày */
        const now = document.querySelector('[data-k=now]'); if (!now.value) { now.selectedIndex = 1; now.dispatchEvent(new Event('change', { bubbles: true })); } if (!ad || ad.hidden || !ad.offsetHeight) return 'khối Bạn muốn thêm gì không bị giấu'; const thay = () => [...document.querySelectorAll('.pl-opt')].filter((x) => !x.hidden), on = () => [...document.querySelectorAll('[data-plad]:checked')].map((x) => x.dataset.plad).join(), cong = document.querySelector('[data-planner] .pl-msl input'), th = document.querySelector('[data-adm=month]'); if (!cong || !th) return 'thiếu nút số ngày hoặc Theo tháng';
        cong.value = 2; ['input', 'change'].forEach((t) => cong.dispatchEvent(new Event(t, { bubbles: true }))); if (!/^mday$/.test(on()) || !/Mentor 2 ngày/.test(document.querySelector('[data-pl=pk-why]').textContent)) return 'kéo thanh số ngày không chọn Mentor: ' + on(); document.querySelector('[data-adm=month]').click(); if (!thay().some((x) => /tháng/.test(x.textContent)) || on() !== 'mday') return 'Theo tháng không hiện gói tháng hoặc tự đổi gói'; const g = thay()[0].querySelector('input'); g.click(); if (on().includes('mday') || !/mmonth/.test(on())) return 'chọn gói tháng mà gói ngày còn: ' + on(); document.querySelector('[data-plad]:checked').click(); return ''; }); check(!r, pg + ': nút chữ i giải thích gói người kèm' + (r ? ': ' + r : '')); await p.waitForTimeout(150); }
      if (await p.$('[data-planner]')) { await p.goto(B + pg); await p.waitForTimeout(200);
        const bad = [], st = () => p.evaluate(() => { const b = document.querySelector('[data-planner]'); return { now: b.querySelector('[data-k=now]').value, kh: [...b.querySelectorAll('[aria-checked=true]:not([data-lv])')].map((x) => x.textContent).concat([...b.querySelectorAll('input')].map((x) => x.value)).join('|').replace(/\|\d+$/, ''), mo: !document.querySelector('[data-pt]').hidden, res: b.querySelector('[data-pl=res]').textContent, nut: b.querySelector('[data-pl=test]').textContent, wait: !!b.querySelector('.pl-wait'), url: location.href }; });
        if (await p.$('[data-planner] a[href*="://"]:not([href*="zalo"])')) bad.push('còn link ra ngoài trong khối'); await p.evaluate(() => { const L = document.querySelectorAll('[data-planner] button[data-k=goal]'); L[L.length - 1].click(); });
        const s0 = await st(), tl = async (n) => { for (let i = 0; i < n; i++) { await p.click('[data-pt-a]:nth-child(' + (i % 3 + 1) + ')'); await p.waitForTimeout(260); } };
        await p.click('[data-pl=test]'); await p.waitForSelector('[data-pt-a]'); await p.waitForTimeout(450); const dl = await p.evaluate(() => { const r = document.querySelector('.dlg-pt').getBoundingClientRect(); return [r.width, r.height, innerWidth, innerHeight]; }); if (dl[2] < 641 && (dl[0] < dl[2] || dl[1] < dl[3])) bad.push('điện thoại chưa chiếm cả màn: ' + dl);
        await tl(3); await p.keyboard.press('Escape'); if (!(await p.$('[data-pt-leave]'))) bad.push('đóng giữa chừng không hỏi lại'); else await p.click('[data-pt-leave]'); let s1 = await st(); if (s1.mo || !/4\/10/.test(s1.nut)) bad.push('dừng bài không giữ chỗ: ' + s1.nut);
        await p.click('[data-pl=test]'); await p.waitForTimeout(80); if (!/4/.test(await p.textContent('.pt-top'))) bad.push('mở lại không ở câu 4'); await tl(7); await p.waitForTimeout(200); s1 = await st();
        if (s1.mo) bad.push('xong mà popup chưa đóng'); if (!s1.now || !s1.res || s1.wait) bad.push('xong mà ô trình độ hay lộ trình chưa đổi'); if (s1.url !== s0.url) bad.push('đổi địa chỉ trang'); if (s1.kh.split('|').slice(0, 3).join() !== s0.kh.split('|').slice(0, 3).join()) bad.push('đổi cả câu khác: ' + s0.kh + ' → ' + s1.kh);
        await p.reload(); await p.waitForTimeout(200); const s2 = await st(); if (s2.now !== s1.now || s2.res !== s1.res) bad.push('tải lại trang mất kết quả bài'); await p.evaluate(() => sessionStorage.removeItem('itts-web-test')); await p.reload(); await p.waitForTimeout(200);
        check(!bad.length, `${vp.width}px ${pg}: kiểm tra trình độ trong popup, xong tự điền tại chỗ${bad.length ? ': ' + bad.join(' | ') : ''}`);
        if (pg === 'index.html') { await p.goto(B + pg); await p.waitForTimeout(200); const q = await require('./kiem-tra-lo-trinh.js').quet(p); check(!q.bad.length && q.n > 500, `${vp.width}px Chọn lộ trình: ${q.n} tổ hợp, số giờ, buổi, tuần, tháng, giá khớp nhau${q.bad.length ? ': ' + q.bad.slice(0, 4).join(' | ') : ''}`); } }
      check(!mo.length, `${vp.width}px ${pg}: không giục mua nhiều tháng, số tháng so với lộ trình của khách${mo.length ? ': ' + mo.join(' | ') : ''}`);
      if (!r.none) check(r.n > 0 && !r.bad.length, `${vp.width}px ${pg}: ${r.n} nút tư vấn mở khung tóm tắt trước, không tự nhảy sang Zalo${r.bad.length ? ': ' + r.bad.slice(0, 5).join(' | ') : ''}`);
    }
    /* Mọi link trong landing phải tới được chỗ thật: neo có khối, đường dẫn trong web có tệp */
    if (vp.width > 1000) for (const pg of PAGES.concat(LANDINGS)) {
      await p.goto(B + pg);
      const bad = (await p.evaluate(() => [...document.querySelectorAll('main a[href], header a[href], footer a[href]')].map((a) => [a.getAttribute('href'), a.pathname, a.hash, a.origin === location.origin, a.pathname === location.pathname]).filter(([h, , hash, same, here]) => same && (!here || !hash || hash.length < 2 || !document.getElementById(decodeURIComponent(hash.slice(1)))))))
        .filter(([h, pa, hash, , here]) => { if (here) return hash.length > 1; const f = path.join(ROOT, pa.endsWith('/') ? pa + 'index.html' : pa); return !fs.existsSync(f) || (hash.length > 1 && !fs.readFileSync(f, 'utf8').includes(`id="${hash.slice(1)}"`)); }).map((x) => x[0]);
      check(!bad.length, `link trong ${pg} đều tới đúng chỗ${bad.length ? ': ' + [...new Set(bad)].join(', ') : ''}`);
    }
    /* Menu đầu trang: mỗi mục một dòng, thanh không cao lên, không tràn, ở nhiều bề rộng (= các mức phóng to trình duyệt), có và không có bánh răng quản trị, kể cả khi chữ menu dài hơn */
    if (vp.width > 1000) { const bad = [];
      for (const pg of PAGES.concat(LANDINGS)) { await p.goto(B + pg); await p.waitForTimeout(200);
        for (const w of [320, 390, 768, 981, 1000, 1023, 1024, 1050, 1100, 1152, 1200, 1280, 1366, 1440, 1600, 1920]) for (const dai of [0, 1]) {
          await p.setViewportSize({ width: w, height: 800 });
          await p.evaluate((d) => { document.querySelectorAll('.top .nav a, .top .nav2 a').forEach((a) => { a.dataset.t = a.dataset.t || a.textContent; a.textContent = a.dataset.t + (d ? ' thêm chữ' : ''); }); window.dispatchEvent(new Event('resize')); }, dai);
          await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
          const e = await p.evaluate(() => { const top = document.querySelector('.top'), wr = top.querySelector('.wrap');
            const hai = [...top.querySelectorAll('.nav a, .nav2 a, .btn .t')].filter((a) => a.getClientRects().length).filter((a) => { const r = document.createRange(); r.selectNodeContents(a); return new Set([...r.getClientRects()].filter((x) => x.width > 1).map((x) => Math.round(x.top / 12))).size > 1; }).map((a) => a.textContent.trim());
            return (hai.length ? 'xuống dòng: ' + hai.join(' / ') : '') + (top.offsetHeight > (top.classList.contains('hai') ? 122 : 76) ? ' cao ' + top.offsetHeight : '') + (wr.scrollWidth > wr.clientWidth + 1 ? ' tràn' : ''); });
          if (e) bad.push(`${pg} ${w}px${dai ? ' (chữ dài)' : ''} ${e}`); } }
      check(!bad.length, 'menu đầu trang một dòng ở 16 bề rộng, mọi trang và landing' + (bad.length ? ': ' + bad.slice(0, 6).join('; ') : ''));
      await p.setViewportSize(vp); }
    for (const pg of PAGES.concat(LANDINGS)) {
      errs.length = 0; await p.goto(B + 'quan-tri/?song=1&page=' + encodeURIComponent(pg)); await p.waitForTimeout(1200);
      if (vp.width < 1181) await p.evaluate(() => { const x = document.querySelector('[data-a=pvopen]'); if (x) x.click(); });
      await p.waitForTimeout(900);
      const r = await p.evaluate(() => { const f = document.getElementById('wa-if'), d = f && f.contentDocument; const t = d && d.body ? d.body.innerText : ''; return { err: (t.match(/Lỗi dựng trang[^\n]*/) || [''])[0], len: t.length, ck: d ? d.querySelectorAll('[data-ck]').length : 0 }; });
      check(!r.err && r.len > 500 && !errs.length, `${vp.width}px Quản trị web, xem trước ${pg}: dựng được trang (${r.len} ký tự, ${r.ck} chỗ bấm để sửa)${r.err ? ': ' + r.err : ''}${errs.length ? ': ' + errs.join(' | ') : ''}`);
      if (vp.width >= 1181 && r.ck) {
        await p.evaluate(() => document.getElementById('wa-if').contentDocument.querySelector('[data-ck]').click()); await p.waitForTimeout(400);
        const f = await p.evaluate(() => { const a = document.activeElement; return a && a.dataset ? a.dataset.p || '' : ''; });
        check(!!f, `${vp.width}px Quản trị web ${pg}: bấm chữ trên trang mở đúng ô sửa (${f || 'không mở'})`);
      }
    }
    /* Kiểu dáng Quản trị web (17/12/2026): admin.css chép từ app mỗi lần đồng bộ, app đổi tiền tố (ad- → qtr-) thì build.js phải đổi theo về qt-.
       Thiếu bước đó thì trang vẫn chạy, không lỗi JS, nhưng mất hết kiểu. Kiểm: mọi class qt- đang hiện ở Tổng quan đều có luật CSS, trang.css không còn .ad-/.qtr-. */
    {
      await p.goto(B + 'quan-tri/#/tong-quan'); await p.waitForTimeout(1000);
      const r = await p.evaluate(() => { const sel = []; for (const s of document.styleSheets) { try { for (const x of s.cssRules) { if (x.selectorText) sel.push(x.selectorText); else if (x.cssRules) for (const y of x.cssRules) if (y.selectorText) sel.push(y.selectorText); } } catch (e) { /* */ } }
        const all = sel.join(' '), cls = new Set(); document.querySelectorAll('[class]').forEach((e) => e.classList.forEach((c) => { if (/^qt-/.test(c)) cls.add(c); }));
        return { n: cls.size, miss: [...cls].filter((c) => !new RegExp('\\.' + c + '(?![\\w-])').test(all)), old: (all.match(/\.(ad|qtr)-[a-z]/g) || []).length }; });
      check(r.n >= 10 && r.miss.length <= 2 && !r.old, `${vp.width}px Quản trị web: kiểu dáng đủ (${r.n} class qt- đang hiện, thiếu kiểu: ${r.miss.join(', ') || 'không'}, còn .ad-/.qtr- trong CSS: ${r.old})`);
    }
    /* Quản trị web › Landing quảng cáo: bảng đủ landing, bấm Thêm landing ra trang sửa mới và khung xem trước dựng được landing đó */
    if (LANDINGS.length) {
      errs.length = 0; await p.goto(B + 'quan-tri/#/landing'); await p.waitForTimeout(1000);
      const n = await p.evaluate(() => document.querySelectorAll('#admin table tbody tr').length);
      await p.evaluate(() => { const s = document.getElementById('lan-style'); s.value = 'thi-gap'; document.querySelector('[data-a=lan-add]').click(); });
      await p.waitForTimeout(600);
      if (vp.width < 1181) await p.evaluate(() => { const x = document.querySelector('[data-a=pvopen]'); if (x) x.click(); });
      await p.waitForTimeout(900);
      const r = await p.evaluate(() => { const f = document.getElementById('wa-if'), d = f && f.contentDocument; return { hash: location.hash, h1: d && d.querySelector('h1') ? d.querySelector('h1').textContent : '', ck: d ? d.querySelectorAll('[data-ck^="landings."]').length : 0 }; });
      check(n >= LANDINGS.length && /^#\/lp-\d+$/.test(r.hash) && /APTIS/.test(r.h1) && r.ck > 10 && !errs.length, `${vp.width}px Quản trị web › Landing quảng cáo: bảng ${n} landing, Thêm landing mở ${r.hash}, xem trước "${r.h1}" (${r.ck} chỗ bấm để sửa)${errs.length ? ': ' + errs.join(' | ') : ''}`);
    }
    await p.close();
  }
  /* Luôn nền sáng (anh 22/12/2026, docs/hieu-ung.md): máy ở chế độ tối, mọi trang vẫn nền sáng */
  { const p = await b.newPage({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' }), bad = [];
    await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort()); await p.route(/^https:\/\/thetutors\.edu\.vn\/assets\//, async (r) => r.fulfill({ response: await r.fetch({ url: B + new URL(r.request().url()).pathname.slice(1) }) })); /* 404.html nạp CSS bằng địa chỉ đầy đủ */ await p.route(/\/api\//, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(FAKE_API(r.request().url())) }));
    for (const pg of PAGES.concat(LANDINGS, ['/404.html', '/quan-tri/'])) { await p.goto(B + pg.replace(/^\//, '')); await p.waitForTimeout(250);
      const r = await p.evaluate(() => { const c = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g).map(Number), clear = c.length > 3 && !c[3], h = getComputedStyle(document.documentElement).colorScheme; return (clear || (c[0] + c[1] + c[2]) / 3 > 215) && /light/.test(h) && !/dark/.test(h) && !!document.querySelector('meta[name="color-scheme"][content="only light"]') ? '' : c + ' ' + h; });
      if (r) bad.push(pg + ': ' + r); if (process.env.SHOT) await p.screenshot({ path: path.join(process.env.SHOT, 'web' + pg.replace(/\W+/g, '_') + '.png') }); }
    const css = ['assets/css/site.css', 'assets/admin/web-admin.css', 'assets/admin/admin.css'].filter((f) => /prefers-color-scheme/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    check(!bad.length && !css.length, 'máy ở chế độ tối: mọi trang vẫn nền sáng' + (bad.concat(css).length ? ': ' + bad.concat(css).join(' | ') : '')); await p.close(); }
  /* Đóng gói như lúc đăng: gói còn chú thích, lộ ghi chú thì GitHub, Vercel không đăng (31/12/2026: một chú thích sau biến CSS làm dừng cả lượt đăng) */
  { const g = require('child_process').spawnSync('node', ['scripts/dong-goi.js', path.join(require('os').tmpdir(), 'itts-goi-thu'), '--pages'], { cwd: ROOT, encoding: 'utf8' }); check(g.status === 0, 'đóng gói bản đăng được, không lộ ghi chú' + (g.status ? ': ' + (g.stdout + g.stderr).trim().slice(-300) : '')); }
  /* Khối nhiều cột không để một bên trống (scripts/kiem-tra-cot.js) */
  fail += (await require('./kiem-tra-cot.js').run(b, B.replace(/\/$/, ''))).fail;
  /* Khối thẳng trục, nhãn sát nút, thẻ không rỗng, một kiểu canh lề (scripts/kiem-tra-can-doi.js) */
  fail += (await require('./kiem-tra-nut.js').run(b, B.replace(/\/$/, ''))).fail; /* logo, màu nút theo kênh (docs/10 mục 52b repo app) */
  fail += (await require('./kiem-tra-thanh-dau.js').run(b, B.replace(/\/$/, ''))).fail; /* thanh đầu trang không ngợp (docs/10 mục 87 repo app) */
  fail += (await require('./kiem-tra-can-doi.js').run(b, B.replace(/\/$/, ''))).fail;
  /* Chữ xuống dòng: rớt lẻ, gãy cụm, xuống sớm, tràn (scripts/kiem-tra-ngat-dong.js) */
  fail += (await require('./kiem-tra-ngat-dong.js').run(b, B.replace(/\/$/, ''))).fail;
  /* Cách bán: gói chung kỳ thi, chiến dịch ưu đãi theo ngày, Mentor, học 1-1 (scripts/kiem-tra-ban.js) */
  fail += (await require('./kiem-tra-ban.js').run(console.log)).fail;
  /* Chương trình từng tốc độ ở Chọn lộ trình (scripts/kiem-tra-toc-do.js) */
  { const r = await new Promise((ok) => require('child_process').spawn(process.execPath, [path.join(__dirname, 'kiem-tra-toc-do.js')], { stdio: 'inherit', env: Object.assign({}, process.env, { BASE: B }) }).on('close', ok)); check(!r, 'Chọn lộ trình: hộp chương trình từng tốc độ'); }
  await b.close(); srv.close();
  console.log(fail ? fail + ' lỗi' : 'all passed'); process.exit(fail ? 1 : 0);
});
