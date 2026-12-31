#!/usr/bin/env node
/* Đổi một nơi thì mọi nơi phải đổi theo (anh, 22/12/2026): phần máy kiểm được ở phía WEB. Chỉ đọc, không ghi gì (~30 giây):
     node scripts/kiem-tra-dong-bo.js [../itts-appweb]          lỗi hỏng hẳn thì báo FAIL; web chậm hơn app thì chỉ báo XEM (không chặn đăng web)
     node scripts/kiem-tra-dong-bo.js ../itts-appweb --chat     thread chạy TRƯỚC KHI BÁO XONG: XEM cũng tính là lỗi
   Dùng chung bảng tên cũ, bảng màn hình với app: scripts/dong-bo-chung.js của repo app. Phần máy không kiểm được: bảng đầu docs/checklist-dong-bo.md. */
const fs = require('fs'), path = require('path'), http = require('http'); const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), CHAT = process.argv.includes('--chat');
const APP = [process.argv.slice(2).find((x) => !/^--/.test(x)), process.env.APP, path.join(ROOT, '_app'), path.join(ROOT, '../itts-appweb')].filter(Boolean).map((d) => path.resolve(d)).find((d) => fs.existsSync(path.join(d, 'src/js/app.js')));
if (APP) require('./app-html.js')(APP);
const doc = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), json = (f, d) => { try { return JSON.parse(doc(f)); } catch (e) { return d; } };
const di = (d) => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? di(path.join(d, e.name)) : [path.join(d, e.name)]) : [];

async function run(log = console.log) {
  if (!APP || !fs.existsSync(path.join(APP, 'scripts/dong-bo-chung.js'))) { log('bỏ qua kiểm đồng bộ với app: không thấy repo app cạnh repo này (hoặc bản app chưa có scripts/dong-bo-chung.js)'); return { fail: 0 }; }
  const C = require(path.join(APP, 'scripts/dong-bo-chung.js')); let fail = 0;
  const in12 = (l) => l.slice(0, 12).map((x) => '\n       ' + x).join('') + (l.length > 12 ? `\n       ... và ${l.length - 12} chỗ nữa` : '');
  const check = (t, l) => { log((l.length ? 'FAIL ' : 'ok   ') + t + (l.length ? ':' + in12(l) : '')); if (l.length) fail++; };
  const xem = (t, l) => { if (!l.length || CHAT) return check(t, l); log('XEM  ' + t + ':' + in12(l)); if (process.env.GITHUB_ACTIONS) log('::warning::' + t + ': ' + l.slice(0, 5).join('; ').replace(/\n/g, ' ')); };

  /* Ai gọi thì chỉ bị chặn vì lỗi của phía mình: app gọi (TU_APP) chỉ lỗi khi làm chết link web đang trỏ tới; web tự đăng trên GitHub thì link chết do app chỉ báo, không chặn anh xuất bản */
  const TU_APP = !!process.env.TU_APP && !CHAT, cuaApp = process.env.GITHUB_ACTIONS && !TU_APP ? xem : check, cuaWeb = TU_APP ? xem : check;

  /* 1. Giá, số buổi, số đề, tên khóa, liên hệ, chữ lấy từ app */
  { let k = null; try { const o = execFileSync(process.execPath, [path.join(__dirname, 'sync-from-app.js'), APP, '--so'], { encoding: 'utf8', maxBuffer: 1 << 26 }); k = JSON.parse(o.split('@@SO ')[1].split('\n')[0]); } catch (e) { check('đọc được dữ liệu app', [String(e.message).split('\n')[0]]); }
    if (k) xem('giá, số buổi, số đề, liên hệ trên web khớp app (lệch thì: node scripts/sync-from-app.js ' + path.relative(ROOT, APP) + ' --chi-du-lieu, rồi build)', k.map((x) => `${x.o}: web ${JSON.stringify(x.web).slice(0, 70)} | app ${JSON.stringify(x.app).slice(0, 70)}`)); }

  /* 2. Link từ web sang app */
  const ND = json('src/noi-dung.json', {}), appUrl = String((ND.settings || {}).appUrl || '').replace(/\/?$/, '/');
  const TRANG = ['index.html', 'vstep', 'aptis', 'toeic', ...require('./chinh-sach-ds.js').slugs(), 'landing'].flatMap((d) => { const f = path.join(ROOT, d); return /\.html$/.test(d) ? [f] : di(f).filter((x) => /\.html$/.test(x)); }).filter((f) => fs.existsSync(f));
  const gomLink = '/mnt/project-files/trang-link/index.html', gom = fs.existsSync(gomLink) ? fs.readFileSync(gomLink, 'utf8') : '';
  { const D = new Map(), them = (h, noi) => { const x = h.replace(/&amp;/g, '&').replace(/[?&].*$/, ''); if (/^#\/[\w\/-]+$/.test(x) && !/^#\/(admin|mentor)(\/|$)/.test(x)) D.set(x, (D.get(x) || new Set()).add(noi)); };
    const sangApp = new RegExp(appUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:index\\.html)?((?:#\\/)?[\\w\\/-]*)', 'g');
    TRANG.forEach((f) => { for (const m of fs.readFileSync(f, 'utf8').matchAll(sangApp)) if (m[1]) them(m[1].replace(/^(?!#)\/?/, '#/'), path.relative(ROOT, f)); });
    ['scripts/sync-from-app.js', 'scripts/record-clips.js', 'assets/js/site.js', 'src/noi-dung.json', ...di(path.join(ROOT, 'video/canh')).map((f) => path.relative(ROOT, f))].forEach((f) => { if (!fs.existsSync(path.join(ROOT, f))) return;
      for (const m of doc(f).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/['"](#\/[a-z0-9][\w\/-]*)['"]/g)) them(m[1], f); });
    for (const m of gom.matchAll(/A\+'(#?\/?[\w\/-]*)'/g)) if (m[1]) them(m[1].replace(/^(?!#)\/?/, '#/'), 'trang gom link');
    const TY = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' };
    /* kỳ thi app đang ẩn: khách không mở được là đúng, link giữ tới lúc mở lại */
    (json('src/app-data.json', {}).examsOff || []).forEach((e) => { for (const k of [...D.keys()]) if (k.includes(e.toLowerCase())) D.delete(k); });
    const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(APP, u === '/' ? 'index.html' : u); if (!f.startsWith(APP) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TY[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
    await new Promise((r) => s.listen(0, r)); const B = `http://127.0.0.1:${s.address().port}/`, b = await require('./chu-thuong.js').chromium.launch();
    try { const chet = [];
      for (const vai of ['khách', 'học viên']) { const p = await (await b.newContext({ viewport: { width: 1280, height: 850 } })).newPage(); await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
        await p.addInitScript((k) => { localStorage.setItem('itts-tour-off', '1'); if (k) sessionStorage.setItem('itts-login', ''); }, vai === 'khách');
        await p.goto(B + 'index.html'); await p.waitForFunction(() => window.App && App.views && App.views.notFound, null, { timeout: 20000 });
        (await C.linkChet(p, B, [...D.keys()])).forEach((h) => { const k = h.split(' ')[0]; chet.push(`${h} (${vai}; ở ${[...(D.get(k) || [])].slice(0, 3).join(', ')})`); }); await p.context().close(); }
      cuaApp(`link từ web sang app: ${D.size} đường dẫn đều có trang`, chet); } finally { await b.close(); s.close(); } }

  /* 3. Link giữa các trang web, trang gom link */
  { const co = (u) => { const x = decodeURIComponent(u.split(/[?#]/)[0]).replace(/^\/|\/$/g, ''); if (!x) return true; return ['', '/index.html', '.html'].some((e) => { const f = path.join(ROOT, x + e); return fs.existsSync(f) && fs.statSync(f).isFile(); }) || (json('vercel.json', {}).rewrites || []).some((r) => r.source.replace(/^\/|\/$/g, '') === x); }, mat = [];
/* Link tương đối (../vstep/#khoa-hoc) cũng soi: trang có thật, chỗ neo sau dấu # có thật, chữ ghi VSTEP, APTIS thì không mở kỳ thi khác (anh 31/12/2026: rà link toàn bộ) */
    const DOC = {}, neo = (f) => (DOC[f] = DOC[f] || new Set([...fs.readFileSync(f, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))), KY = ['vstep', 'aptis', 'toeic'], ky = (t) => KY.filter((k) => t.toLowerCase().includes(k));
    TRANG.forEach((f) => { for (const m of fs.readFileSync(f, 'utf8').replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').matchAll(/<a\s([^>]*)>([\s\S]*?)<\/a>/g)) {
      const h = (m[1].match(/href="([^"]*)"/) || [])[1]; if (!h || h === '#' || /^(tel|mailto):/.test(h)) continue;
      const goc = '/' + path.relative(ROOT, f).replace(/index\.html$/, ''), u = new URL(h, 'https://thetutors.edu.vn' + goc), chu = m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60), a = ky(chu), b = ky(u.pathname + u.search), noi = `${path.relative(ROOT, f)}: "${chu}" → ${h}`;
      if (a.length === 1 && b.length === 1 && a[0] !== b[0]) mat.push(noi + ' (khác kỳ thi)');
      if (u.hostname !== 'thetutors.edu.vn' || /^\/api/.test(u.pathname)) continue;
      if (!co(u.pathname)) { mat.push(noi); continue; }
      const dich = path.join(ROOT, u.pathname, /\/$/.test(u.pathname) ? 'index.html' : ''); if (u.hash && fs.existsSync(dich) && fs.statSync(dich).isFile() && !neo(dich).has(decodeURIComponent(u.hash.slice(1)))) mat.push(noi + ' (không có chỗ này trên trang)'); } });
    for (const m of gom.matchAll(/W\+'([^']+)'/g)) if (!/^quan-tri/.test(m[1]) && !co('/' + m[1])) mat.push('trang gom link: ' + m[1]);
    cuaWeb('link giữa các trang web, trang gom link: trang và chỗ neo đều có thật, đúng kỳ thi', [...new Set(mat)]); }

  /* 4. Tên gọi cũ trên trang khách đọc */
  { const cu = []; TRANG.forEach((f) => { const t = fs.readFileSync(f, 'utf8').replace(/<(script|style|template)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); C.tenCu(t).forEach((x) => cu.push(`${path.relative(ROOT, f)}: ${x}`)); });
    Object.values((json('src/video.json', {}).canh) || {}).forEach((c) => C.tenCu(c.ten + ' ' + (c.cau || []).join(' ')).forEach((x) => cu.push(`phụ đề video "${c.ten}": ${x}`)));
    cuaWeb(`tên gọi cũ: ${TRANG.length} trang và phụ đề video đều dùng tên mới`, cu); }

  /* 5. Ảnh, clip, video cũ hơn màn hình trong app. src/anh-chup.json: giờ commit của app lúc chụp, do sync-from-app.js và record-clips.js ghi */
  { const CH = json('src/anh-chup.json', {}), AN = json('src/app-data.json', {}).examsOff || [], cu = []; const duong = (f, ten) => { const i = doc(f).indexOf(`'${ten}'`), m = i < 0 ? null : doc(f).slice(i, i + 400).match(/#\/[\w\/-]*/); return m && m[0]; };
    for (const [loai, f, ten] of [['anh', 'scripts/sync-from-app.js', 'ảnh'], ['the', 'scripts/sync-from-app.js', 'ảnh thẻ'], ['clip', 'scripts/record-clips.js', 'clip']]) for (const [n, t] of Object.entries(CH[loai] || {})) {
      if (AN.some((e) => n.includes(e.toLowerCase() + '-'))) continue; /* ảnh của kỳ thi app đang ẩn: không có trên web, giữ tới lúc mở lại rồi chụp */
      const h = loai === 'the' ? ((doc(f).split('const CARDS')[1] || '').match(new RegExp(`'${n}', '(#/[^']*)'`)) || [])[1] : duong(f, n), s = h ? C.suaLuc(APP, C.fileCua(h)) : null; if (s && s > t) cu.push(`${ten} ${n}: chụp từ app ${C.gio(t)}, màn sửa ${C.gio(s)}`); }
    xem('ảnh, clip trên web mới bằng màn hình trong app (cũ thì: node scripts/sync-from-app.js, node scripts/record-clips.js <app> <tên>; workflow dong-bo-app.yml cũng tự chụp lại)', cu);
    xem('video giới thiệu: mọi cảnh quay được từ app hiện nay', (json('src/video.json', {}).loi || []).map(String)); }

  /* 6. Sơ đồ tri thức: file nhắc tới phải còn */
  { const goc = [...['', 'scripts', 'scripts/video', 'src', 'server', 'docs', 'docs/luong', 'assets', 'assets/js', 'assets/css', 'assets/admin', 'video', 'video/canh', '.github/workflows'].map((d) => path.join(ROOT, d)), ...['', 'src', 'src/js', 'src/js/views', 'src/js/data', 'src/admin', 'src/css', 'scripts', 'scripts/apps-script', 'docs', 'docs/luong', '.github/workflows'].map((d) => path.join(APP, d))];
    cuaWeb('sơ đồ tri thức: mọi file được nhắc tới đều còn', C.docsLech(ROOT, ['CLAUDE.md', 'docs/00-so-do-tri-thuc.md', 'docs/checklist-dong-bo.md', ...fs.readdirSync(path.join(ROOT, 'docs/luong')).map((f) => 'docs/luong/' + f)], goc)); }
  /* Trên GitHub việc "Bản đồ tri thức" của dong-bo-app.yml báo ✗ riêng, ở đây chỉ in để không chặn đăng web */
  { const S = require('./so-do-test.js'), k = S.kiem(); (process.env.GITHUB_ACTIONS || TU_APP ? xem : check)('bản đồ tri thức theo kịp code: file, trang nào cũng có người nhắc và thuộc một hàng của bảng (so-do-test.js)', [...k.mat, ...k.thieu, ...S.bang(), ...S.lienKet()]); }
  { const lay = (f) => (fs.readFileSync(f, 'utf8').match(/<!-- bang-doi-theo[\s\S]*?\/bang-doi-theo -->/) || [''])[0], w = lay(path.join(ROOT, 'docs/checklist-dong-bo.md')), a = lay(path.join(APP, 'docs/checklist-dong-bo.md'));
    xem('bảng "đổi cái này thì xem những nơi này" ở hai repo giống nhau', w && w === a ? [] : ['docs/checklist-dong-bo.md của hai repo lệch nhau: chép bản mới sang bên kia']); }
  return { fail };
}
module.exports = { run };
if (require.main === module) run().then(({ fail }) => { console.log(fail ? `${fail} mục lệch` : 'đồng bộ web với app: đạt'); process.exit(fail ? 1 : 0); }).catch((e) => { console.error(e); process.exit(1); });
