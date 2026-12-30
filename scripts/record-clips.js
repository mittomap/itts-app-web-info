#!/usr/bin/env node
/* =========================================================
   Quay clip ngắn thao tác thật trong app (ngón tay chạm, thẻ lật, bé phản ứng) để web chạy như video.
   Cách chạy: node scripts/record-clips.js <thư mục repo ITTs-Appweb>
   Cần: playwright (Chromium) và ffmpeg. Ra: assets/video/<tên>.mp4 + ảnh chờ assets/video/<tên>.webp
   Chụp từng khung bằng ảnh chụp màn hình, ghi thời điểm, rồi ffmpeg ghép đúng nhịp (không dùng quay video
   của trình duyệt vì mờ). Mỗi clip vài giây, chạy lặp, không tiếng.
   ========================================================= */
const { vuaSuc } = require('./lo-trinh-mau');
const path = require('path');
const fs = require('fs');
const os = require('os');
const http = require('http');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const APP = path.resolve(process.argv[2] || '../ITTs-Appweb');
require('./app-html.js')(APP);
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets/video');
const ONLY = process.argv[3];

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  let f = path.join(APP, u === '/' ? 'index.html' : u);
  /* Đường dẫn app không dấu #: thư mục có index.html, không có thì 404.html của app, như GitHub Pages */
  if (f.startsWith(APP) && !/\.\w+$/.test(u)) { const x = path.join(f, 'index.html'); f = fs.existsSync(x) ? x : path.join(APP, '404.html'); }
  if (!f.startsWith(APP) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  /* Trả từng khoảng (Range): thiếu thì video trong app không tua được sang đoạn khác */
  const size = fs.statSync(f).size, m = /bytes=(\d+)-(\d*)/.exec(req.headers.range || ''), from = m ? +m[1] : 0, to = m && m[2] ? +m[2] : size - 1;
  res.writeHead(m ? 206 : 200, Object.assign({ 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Content-Length': to - from + 1 }, m ? { 'Content-Range': `bytes ${from}-${to}/${size}` } : {}));
  fs.createReadStream(f, { start: from, end: Math.max(from, to) }).pipe(res);
});
const HIDE = '.tutor-fab,.adm-tog,.adm-fab,.adm-menu,.chip-adm,.tour,a[href*="admin"]{display:none!important}';
/* Ngón tay ảo: chấm tròn đi tới chỗ bấm, có gợn sóng khi chạm */
const FINGER = `#tf{position:fixed;z-index:99999;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(18,21,28,.28);border:2px solid rgba(255,255,255,.9);box-shadow:0 2px 8px rgba(0,0,0,.25);pointer-events:none;transition:left .45s cubic-bezier(.3,.7,.4,1),top .45s cubic-bezier(.3,.7,.4,1),transform .12s;left:70%;top:110%}
#tf.dn{transform:scale(.78)}#tf i{position:absolute;inset:-2px;border-radius:50%;border:3px solid rgba(255,255,255,.95);opacity:0}
#tf.dn i{animation:tfr .5s ease-out}@keyframes tfr{from{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(2.6)}}`;

/* Đoạn lộ trình dùng chung: đầu trang (ngày thi, số buổi) → 7 ngày học tới → chọn thời gian học mỗi ngày khác → về đầu thấy lộ trình tính lại */
async function roadmapRun(p, r, step, tap = true) {
  await r.hold(1300);
  await r.scroll(step); await r.hold(900);
  await r.scroll(step); await r.hold(700);
  if (!tap) { await r.scroll(-2 * step); await r.hold(1500); return; } /* máy tính: cuối trang lộ trình còn nhiều khoảng trống, không cuộn tới phần cài đặt */
  const t = p.locator('button', { hasText: /^2\s+giờ$/ }).first();
  await t.scrollIntoViewIfNeeded(); await r.hold(300);
  await r.tap(t); await r.hold(900);
  await p.evaluate(() => window.scrollTo(0, 0)); await r.hold(1800);
}

/* Đoạn thi thử dùng chung: trang giới thiệu đề → Bắt đầu thi → về đầu trang thấy đồng hồ chạy → chọn đáp án 2 câu đầu */
async function mockRun(p, r) {
  await r.hold(1000);
  await r.tapText('button', 'Bắt đầu thi');
  await p.evaluate(() => window.scrollTo(0, 0)); await r.hold(1400);
  const opts = p.locator('.opts');
  await r.tap(opts.nth(0).locator('button.opt').nth(1)); await r.hold(1200);
  await r.scroll(260); await r.hold(500);
  await r.tap(opts.nth(1).locator('button.opt').nth(2)); await r.hold(1800);
}

/* Đoạn học một bài: mỗi màn một câu (docs/10 mục 57 của repo app). Làm 3 câu: đúng, đúng, sai; câu nào cũng bấm Kiểm tra để thấy chấm và giải thích ngay */
async function lessonRun(p, r) {
  await r.hold(700);
  await r.tapText('button', 'Đã hiểu').catch(() => {});
  const ans = await p.evaluate(() => { const m = (App.loc || location).hash.match(/khoa-hoc\/([^/]+)\/buoi-(\d+)\/phan-(\d+)/), S = App.sessionsOf(m[1]).find((x) => String(x.no) === m[2]); return S.parts[m[3] - 1].pages[0].qs.map((q) => q.a); });
  for (let i = 0; i < 3; i++) {
    const o = p.locator('.card.quiz .opt').nth(i === 2 ? (ans[i] ? 0 : 1) : ans[i]);
    await r.hold(500); await r.tap(o); await r.hold(500);
    await r.tap(p.locator('.card.quiz>.foot [data-act=check]')); await r.hold(i === 2 ? 2200 : 1200);
    if (i < 2) await r.tap(p.locator('.card.quiz>.fb-bar [data-act=next]'));
  }
}

/* Kịch bản từng clip. ctx: { mob, route }, steps(p, rec) chạy các bước, rec.hold(ms) giữ khung. */
const CLIPS = {
  'hoc-buoi-dien-thoai': { mob: true, route: '#/khoa-hoc/vstep-b1ft/buoi-5/phan-1', steps: (p, r) => lessonRun(p, r) },
  'hoc-buoi-may-tinh': { mob: false, route: '#/khoa-hoc/vstep-b1ft/buoi-5/phan-1', steps: (p, r) => lessonRun(p, r) },
  /* Trang APTIS: cùng cảnh, buổi học của APTIS (vòng chấm 8: trang APTIS chiếu clip VSTEP) */
  'hoc-buoi-aptis-dien-thoai': { mob: true, route: '#/khoa-hoc/aptis-b1ft/buoi-5/phan-1', steps: (p, r) => lessonRun(p, r) },
  'hoc-buoi-aptis-may-tinh': { mob: false, route: '#/khoa-hoc/aptis-b1ft/buoi-5/phan-1', steps: (p, r) => lessonRun(p, r) },
  'doc-hieu-may-tinh': {
    mob: false, route: '#/luyen-tap/doc/vstep-bai-doc-01-1/khong-bam-gio',
    async steps(p, r) {
      await r.hold(800);
      await r.tap(p.getByText('A place where people learn to repair their bikes'));
      await r.hold(400); await r.tap(p.locator('article').filter({ hasText: 'A place where people learn' }).getByRole('button', { name: 'Kiểm tra' }));
      await r.hold(1500);
      await r.tap(p.getByText('Local companies gave it to the workshop.'));
      await r.hold(400); await r.tap(p.locator('article').filter({ hasText: 'Local companies gave it to the workshop.' }).getByRole('button', { name: 'Kiểm tra' }));
      await r.hold(1600);
      await r.scroll(420);
      await r.tap(p.getByText('They let visitors do the repairs themselves.'));
      await r.hold(400); await r.tap(p.locator('article').filter({ hasText: 'They let visitors do the repairs themselves.' }).getByRole('button', { name: 'Kiểm tra' }));
      await r.hold(1800);
    }
  },
  /* Thi thử bấm giờ (17/12/2026): mở đề, bấm Bắt đầu thi, đồng hồ đếm ngược chạy, chọn đáp án. Landing Đăng ký nhanh (ý "Thi thử bấm giờ"),
     bước "Thi thử" của landing Một buổi học dùng clip này thay ảnh thi-thu-vstep / thi-thu-aptis */
  'thi-thu-vstep-dien-thoai': {
    mob: true, route: '#/thi-thu/mock-olms-v01',
    async steps(p, r) { await mockRun(p, r); }
  },
  'thi-thu-aptis-dien-thoai': {
    mob: true, route: '#/thi-thu',
    async steps(p, r) {
      /* Tài khoản mẫu chỉ có VSTEP: cho có thêm khóa APTIS B1 rồi chọn APTIS (cùng cách sync-from-app.js chụp ảnh thi-thu-aptis) */
      await p.evaluate(() => { const A = window.App, c = A.findCourse && A.findCourse('aptis-b1ft'); if (c) c.owned = true; if (A.rerenderView) A.rerenderView(); });
      await p.waitForTimeout(700);
      await p.locator('[data-ex=APTIS]').first().click({ timeout: 5000 });
      await p.waitForTimeout(500);
      if (await p.locator('[data-ex=APTIS]:is([aria-pressed=true],[aria-current=page])').count() === 0) throw new Error('APTIS: app chưa chuyển sang APTIS');
      await p.locator('a', { hasText: 'Vào thi' }).first().click(); await p.waitForTimeout(1200);
      await mockRun(p, r);
    }
  },
  /* Lộ trình (17/12/2026): xem số ngày tới kỳ thi, việc 7 ngày tới, đổi thời gian học mỗi ngày → lộ trình tính lại.
     Dùng ở khối Lộ trình trang kỳ thi (ảnh may-tinh/lo-trinh), bước 1 landing Một buổi học (dien-thoai/lo-trinh) */
  'lo-trinh-dien-thoai': {
    mob: true, route: '#/lo-trinh',
    async steps(p, r) { await roadmapRun(p, r, 520); }
  },
  'lo-trinh-may-tinh': {
    mob: false, route: '#/lo-trinh',
    async steps(p, r) { await roadmapRun(p, r, 200, false); }
  },
  /* Đọc hiểu trên điện thoại: mở tab Câu hỏi, chọn đáp án, xem đoạn chứa đáp án (bước Làm đề landing Một buổi học, ảnh dien-thoai/doc-hieu) */
  'doc-hieu-dien-thoai': {
    mob: true, route: '#/luyen-tap/doc/vstep-bai-doc-01-1/khong-bam-gio',
    async steps(p, r) {
      await r.hold(900);
      await r.tap(p.getByText('Câu hỏi').first()); await r.hold(700);
      await r.tap(p.getByText('Local companies gave it to the workshop.')); await r.hold(400);
      await r.tap(p.locator('article').filter({ hasText: 'Local companies gave it to the workshop.' }).getByRole('button', { name: 'Kiểm tra' })); await r.hold(1500);
      await r.tap(p.locator('button:visible').filter({ hasText: /Xem\s+trong\s+bài/ }).first()); await r.hold(1800);
    }
  },
  /* Thi thử trên máy tính: khối Thi thử trang kỳ thi (ảnh may-tinh/thi-thu-vstep, thi-thu-aptis) */
  'thi-thu-vstep-may-tinh': {
    mob: false, route: '#/thi-thu/mock-olms-v01',
    async steps(p, r) { await mockRun(p, r); }
  },
  'thi-thu-aptis-may-tinh': {
    mob: false, route: '#/thi-thu',
    async steps(p, r) {
      await p.evaluate(() => { const A = window.App, c = A.findCourse && A.findCourse('aptis-b1ft'); if (c) c.owned = true; if (A.rerenderView) A.rerenderView(); });
      await p.waitForTimeout(700);
      await p.locator('[data-ex=APTIS]').first().click({ timeout: 5000 });
      await p.waitForTimeout(500);
      if (await p.locator('[data-ex=APTIS]:is([aria-pressed=true],[aria-current=page])').count() === 0) throw new Error('APTIS: app chưa chuyển sang APTIS');
      await p.locator('a', { hasText: 'Vào thi' }).first().click(); await p.waitForTimeout(1200);
      await mockRun(p, r);
    }
  },
  /* TOEIC (22/12/2026): video chạy, dừng ở câu hỏi, trả lời sai, video rẽ sang đoạn giảng lại (khối Video tương tác trang TOEIC, ảnh dien-thoai/toeic-video).
     Đoạn video 14 giây chạy nhanh hơn sau 2 giây đầu cho clip gọn */
  'video-toeic-dien-thoai': {
    ky: 'TOEIC', mob: true, route: '#/khoa-hoc/toeic-450/buoi-1/phan-1',
    async steps(p, r) {
      const hint = p.getByRole('button', { name: 'Đã hiểu' }).first(); if (await hint.isVisible().catch(() => false)) await hint.click();
      /* Học viên mẫu đã học xong phần này thì app hiện màn kết quả: bấm Làm lại cả phần để có lại video */
      await p.waitForSelector('.tv-cover, [data-act=restart]'); /* gói của màn học tải sau trang chủ */
      if (!await p.locator('.tv-cover').count()) { await p.locator('[data-act=restart]').first().click(); await p.waitForTimeout(500); const co = p.locator('[data-dlg="1"]').first(); if (await co.isVisible().catch(() => false)) await co.click(); await p.waitForSelector('.tv-cover'); }
      await p.evaluate(() => window.scrollBy(0, document.querySelector('.tv-stage').getBoundingClientRect().top - 150));
      await r.hold(500);
      await r.tap(p.locator('.tv-cover')); await r.hold(2000);
      await p.evaluate(() => { const v = document.querySelector('.tv-vid video'); if (v) v.playbackRate = 6; });
      await p.waitForSelector('.tv-ask:not([hidden]) .opt', { timeout: 40000 }); await r.hold(1300);
      await r.tap(p.locator('.tv-ask .opt').first()); await r.hold(400);
      await r.tap(p.locator('[data-tv-a=send]')); await r.hold(2000);
      await p.evaluate(() => { const v = document.querySelector('.tv-vid video'); if (v) v.playbackRate = 1; });
      await r.hold(4500); /* app tự chạy tiếp sau vài giây, nút Tiếp đang động đậy nên không bấm */
    }
  },
  'so-cau-sai-dien-thoai': {
    mob: true, route: '#/khoa-hoc/vstep-b1ft/so-cau-sai',
    async steps(p, r) {
      await r.hold(900);
      await r.scroll(330);
      await r.hold(700);
      await r.tapText('button', 'Đã xong').catch(() => {});
      await r.hold(1200);
      await r.tapText('button', 'Còn sai').catch(() => {});
      await r.hold(900);
      await r.tapText('button', /Làm lại (?:câu|các câu) này/).catch(() => {}); /* thẻ một câu ghi "câu này", bài còn vài câu sai ghi "các câu này" */
      await r.hold(1800);
    }
  }
};

(async () => {
  try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); } catch (e) { console.error('Cần ffmpeg để ghép clip'); process.exit(1); }
  await new Promise((r) => server.listen(0, r));
  const base = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await chromium.launch();
  fs.mkdirSync(OUT, { recursive: true });
  let AN = []; try { AN = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/app-data.json'), 'utf8')).examsOff || []; } catch (e) { /* chưa có dữ liệu app */ }
  for (const [name, C] of Object.entries(CLIPS)) {
    if (ONLY && ONLY !== name) continue;
    if (AN.includes(C.ky)) { console.log('  bỏ qua', name + ':', C.ky, 'đang ẩn ở app, giữ clip cũ'); continue; }
    const ctx = await browser.newContext(C.mob ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    await ctx.addInitScript(() => { try { sessionStorage.setItem('itts-nhu-hv', '1'); } catch (e) { /* bỏ qua */ } }); /* thấy app như học viên: không hiện kỳ thi đang ẩn */
    const p = await ctx.newPage();
    await p.goto(base + '#/'); await p.waitForTimeout(700);
    if (C.route === '#/lo-trinh') await vuaSuc(p, base);
    await p.goto('about:blank'); await p.goto(base + C.route); await p.waitForTimeout(1300);
    await p.addStyleTag({ content: HIDE + FINGER });
    await p.evaluate(() => { const f = document.createElement('div'); f.id = 'tf'; f.innerHTML = '<i></i>'; document.body.appendChild(f); });
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'clip-'));
    const frames = []; let t0 = Date.now();
    const shot = async () => { const f = path.join(dir, String(frames.length).padStart(4, '0') + '.jpg'); await p.screenshot({ path: f, type: 'jpeg', quality: 88 }); frames.push([f, Date.now()]); };
    const r = {
      async hold(ms) { const end = Date.now() + ms; do { await shot(); } while (Date.now() < end); },
      async moveTo(loc) {
        await loc.scrollIntoViewIfNeeded(); const b = await loc.boundingBox(); if (!b) throw new Error('không thấy');
        await p.evaluate(([x, y]) => { const f = document.getElementById('tf'); f.style.left = x + 'px'; f.style.top = y + 'px'; }, [b.x + b.width / 2, b.y + b.height / 2]);
        await r.hold(500);
      },
      async tap(loc) {
        loc = loc.first(); await r.moveTo(loc);
        await p.evaluate(() => { const f = document.getElementById('tf'); f.classList.remove('dn'); void f.offsetWidth; f.classList.add('dn'); });
        await r.hold(120); await loc.click(); await p.evaluate(() => document.getElementById('tf').classList.remove('dn'));
        await r.hold(150);
      },
      async tapText(sel, text) { const loc = p.locator(sel, { hasText: text }); if (!(await loc.count())) throw new Error('không thấy ' + text); await r.tap(loc); },
      async scroll(dy) { for (let i = 0; i < 8; i++) { await p.evaluate((d) => { (document.querySelector('.rl-q, .exam .stack') && window.innerWidth > 900 ? document.scrollingElement : document.scrollingElement).scrollBy(0, d); }, dy / 8); await shot(); } }
    };
    try { await C.steps(p, r); } catch (e) { console.warn('  ' + name + ': GIỮ clip cũ, thao tác không chạy được: ' + e.message.split('\n')[0]); fs.rmSync(dir, { recursive: true, force: true }); await ctx.close(); continue; }
    /* Ghép theo đúng thời gian thật giữa các khung */
    const list = frames.map(([f, t], i) => `file '${f}'\nduration ${(((frames[i + 1] || [0, t + 80])[1] - t) / 1000).toFixed(3)}`).join('\n') + `\nfile '${frames[frames.length - 1][0]}'\n`;
    fs.writeFileSync(path.join(dir, 'list.txt'), list);
    const W = C.mob ? 584 : 1280;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-vf', `scale=${W}:-2:flags=lanczos,fps=24,format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', C.mob ? '27' : '29', '-movflags', '+faststart', '-an', path.join(OUT, name + '.mp4')]);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', frames[0][0], '-vf', `scale=${W}:-2`, '-quality', '78', path.join(OUT, name + '.webp')]);
    /* Ảnh chờ bản nhỏ (điện thoại 300px, máy tính 640px): site.js chọn bản này khi clip hiện nhỏ */
    const SW = C.mob ? 300 : 640;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', frames[0][0], '-vf', `scale=${SW}:-2:flags=lanczos`, '-quality', '78', path.join(OUT, name + '-' + SW + '.webp')]);
    const kb = Math.round(fs.statSync(path.join(OUT, name + '.mp4')).size / 1024);
    { /* bản app lúc quay: kiem-tra-dong-bo.js so với màn hình hiện nay */ const f = path.join(ROOT, 'src/anh-chup.json'); let c = {}; try { c = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { /* chưa có */ }
      c.clip = Object.assign({}, c.clip, { [name]: +execFileSync('git', ['-C', APP, 'log', '-1', '--format=%ct']).toString().trim() }); fs.writeFileSync(f, JSON.stringify(c, null, 1) + '\n'); }
    console.log(`  assets/video/${name}.mp4  ${frames.length} khung, ${((frames[frames.length - 1][1] - t0) / 1000).toFixed(1)} giây, ${kb} KB`);
    fs.rmSync(dir, { recursive: true, force: true });
    await ctx.close();
  }
  await browser.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
