/* Máy quay: chạy một cảnh (video/canh/*.json) trên app thật, từng khung hình một.
   Đồng hồ của trang bị giữ lại và chỉ nhích 1/30 giây sau mỗi khung, nên video luôn mượt, lần nào quay cũng ra y như nhau.
   Hai chế độ: quay (ra file mp4) và dò (không chụp từng khung, chỉ lấy dấu vân tay ở mỗi bước để biết cảnh có đổi). Hướng dẫn: docs/video.md */
'use strict';
const ANH = new Map();
const fs = require('fs'), path = require('path'), http = require('http'), crypto = require('crypto');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const L = require('./luat');
const { mayChuGia } = require('./may-chu'), { mayChuWeb } = require('./may-chu-web');
const WEB = path.resolve(__dirname, '../..');
const FPS = 30, DT = 1 / FPS;
const KHO = { ngang: { w: 960, h: 540, ra: [1600, 900], rong: 1100, cao: 620 }, doc: { w: 540, h: 720, ra: [1080, 1440], rong: 390, cao: 760 } };
const DPR = 2;
const KIEU = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const bam = (s) => crypto.createHash('sha1').update(s).digest('hex');
/* Ngày trong video: ngày 5 của tháng này, 9 giờ sáng. Mỗi tháng tự quay lại một lần nên ngày tháng trong video không bị cũ */
const ngayQuay = (gio) => { const d = new Date(Date.now() + 7 * 36e5); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 5, (gio || 9) - 7)); };

/* Trang tài trợ của web: nút sang app phải mở app đang quay, còn link in trên voucher vẫn là địa chỉ thật */
const thay = (s, a, b) => { if (!a.test(s)) throw new Error('trang tài trợ đổi cấu trúc, sửa scripts/video/may.js: ' + a); return s.replace(a, b); };
const trangWeb = (u, goc) => thay(fs.readFileSync(path.join(WEB, 'thanh-vien-dac-biet/index.html'), 'utf8'), /"appUrl":"[^"]*"/, `"appUrl":"${goc}/ITTs-Appweb/"`);
const linkThat = (s) => thay(s, /\/\^\(localhost\|127\\\.\)\/\.test\(location\.hostname\) \? location\.origin : /, '');

function mayChu(APP) {
  const sv = http.createServer((q, r) => {
    /* Trang web và app có cùng đường dẫn /thanh-vien-dac-biet/: từ web sang thì app nằm ở /ITTs-Appweb/, đúng thư mục của app thật trên GitHub Pages */
    const u0 = decodeURIComponent(q.url.split('?')[0]), laApp = u0.startsWith('/ITTs-Appweb/'), u = laApp ? u0.slice(12) : u0;
    if (u === '/__san-khau') { r.writeHead(200, { 'Content-Type': KIEU['.html'] }); return r.end(fs.readFileSync(path.join(__dirname, 'san-khau.html'))); }
    if (!laApp && /^\/thanh-vien-dac-biet(\/|$)/.test(u)) { r.writeHead(200, { 'Content-Type': KIEU['.html'] }); return r.end(trangWeb(u, `http://${q.headers.host}`)); }
    if (/^\/assets\/tai-tro\/chung\.js$/.test(u)) { r.writeHead(200, { 'Content-Type': KIEU['.js'] }); return r.end(linkThat(fs.readFileSync(path.join(WEB, u), 'utf8'))); }
    const l = u.replace(/^\/__web/, ''), trong = (goc) => { const f = path.join(goc, l === '/' ? 'index.html' : l); return f.startsWith(goc + path.sep) && fs.existsSync(f) && !fs.statSync(f).isDirectory() && f; };
    /* Link app không có dấu # (/khoa-hoc/): GitHub Pages trả trang tĩnh hoặc 404.html, trang đó nạp index.html rồi viết đè cả tài liệu, làm mất phông và chỗ ẩn của máy quay (trong-app.js). Ở đây trả thẳng kết quả cuối: index.html kèm gốc */
    if (u !== '/' && !u.startsWith('/__') && !path.extname(u)) {
      const goc = laApp ? '/ITTs-Appweb/' : '/', ten = (u.match(/^\/(admin|mentor)(\/|$)/) || ['', 'index'])[1] + '.html';
      r.writeHead(200, { 'Content-Type': KIEU['.html'] }); return r.end(fs.readFileSync(path.join(APP, ten), 'utf8').replace(/<head>/i, `<head><base href="${goc}"><script>window.ITTS_GOC='${goc}'</script>`));
    }
    /* Trang web dùng chung đường dẫn /assets/ với app: không có ở app thì lấy của web */
    const f = u.startsWith('/__web/') ? trong(WEB) : trong(APP) || (u.startsWith('/assets/') && trong(WEB));
    if (!f) { r.writeHead(404); return r.end(); }
    const size = fs.statSync(f).size, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), a = m ? +m[1] : 0, b = m && m[2] ? +m[2] : size - 1;
    r.writeHead(m ? 206 : 200, Object.assign({ 'Content-Type': KIEU[path.extname(f)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Content-Length': b - a + 1 }, m ? { 'Content-Range': `bytes ${a}-${b}/${size}` } : {}));
    fs.createReadStream(f, { start: a, end: Math.max(a, b) }).pipe(r);
  });
  return new Promise((ok) => sv.listen(0, '127.0.0.1', () => ok({ goc: `http://127.0.0.1:${sv.address().port}`, dong: () => sv.close() })));
}

const chuHtml = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*([^*]+)\*/g, '<b>$1</b>');

/* o: { goc, canh, kho, dau (cảnh mở đầu video: hiện sẵn, không trượt vào), ra (đường dẫn mp4) hoặc null = chỉ dò } */
async function chayCanh(browser, o) {
  const { canh, kho, dau, ra } = o, K = KHO[kho], NQ = ngayQuay(canh.gio);
  const ctx = await browser.newContext({ viewport: { width: K.w, height: K.h }, deviceScaleFactor: ra ? DPR : +process.env.XEM || 0.5, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
  const p = await ctx.newPage(); p.setDefaultTimeout(15000);
  let may3 = null, ff = null, cuoi = null, t = 0, soKhung = 0, soChup = 0; const van = [], phuDe = [], loiTrang = [];
  try {
    await ctx.route((u) => !u.href.startsWith(o.goc) && !/^(data|blob|about):/.test(u.href), (r) => r.abort());
    /* Tranh trong bài học nằm ở kho ảnh OLMS (chỉ đọc, ai mở app cũng tải): cho tải, không thì thẻ từ hiện ô trống */
    await ctx.route(/^https:\/\/olms\.ieltsthetutors\.edu\.vn\/api\/media\/file\//, async (r) => {
      /* Kho ảnh OLMS có lúc treo từng lượt gọi: chờ ngắn rồi gọi lại, giữ sẵn cho cảnh sau */
      const u = r.request().url(); if (r.request().method() !== 'GET') return r.abort();
      for (let i = 0; i < 5 && !ANH.has(u); i++) { try { const k = await r.fetch({ timeout: 6000 }); if (k.ok()) ANH.set(u, { status: 200, contentType: k.headers()['content-type'], body: await k.body() }); } catch (e) { /* gọi lại */ } }
      return (ANH.has(u) ? r.fulfill(ANH.get(u)) : r.abort()).catch(() => {});
    });
    let gio = NQ.getTime() + 6e4; const may2 = canh.mayChu ? mayChuGia(o.app, () => gio) : null, the = may2 ? may2.the : (x) => x;
    if (may2) { await ctx.route(/^https:\/\/script\.google\.com\//, may2.nhan); for (const l of [].concat(canh.mayChu)) if (l && l.action) may2.lenh(l); }
    may3 = [].concat(canh.mayChu || []).some((l) => l && l.web) ? await mayChuWeb(() => gio, may2) : null;
    if (may3) { await ctx.route((u) => u.pathname === '/api/tai-tro', may3.nhan); for (const l of canh.mayChu) if (l.web) await may3.lenh(l); }
    p.on('pageerror', (e) => loiTrang.push(e.message.split('\n')[0]));
    await p.exposeFunction('__choThat', (ms) => new Promise((r) => setTimeout(r, ms)));
    await p.clock.install({ time: NQ });
    await p.addInitScript({ path: path.join(__dirname, 'trong-app.js') });
    await p.goto(o.goc + '/__san-khau');
    await p.clock.pauseAt(new Date(NQ.getTime() + 6e4));
    const S = (f, a) => p.evaluate(f, a);
    await S(() => document.fonts.ready.then(() => Promise.all(['500 27px Plus Jakarta Sans', '700 27px Plus Jakarta Sans'].map((x) => document.fonts.load(x, 'ăơạ a')))));
    if (ra) {
      ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-vf', `scale=${kho === 'ngang' ? '1600:900:flags=lanczos:' : ''}out_color_matrix=bt709:out_range=tv,format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-g', '150', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-video_track_timescale', '15360', '-an', ra], { stdio: ['pipe', 'inherit', 'inherit'] });
      ff.xong = new Promise((ok, ko) => { ff.on('close', (c) => (c ? ko(new Error('ffmpeg lỗi ' + c)) : ok())); ff.on('error', ko); }); ff.xong.catch(() => {}); ff.stdin.on('error', () => {}); ff.setMaxListeners(0); ff.stdin.setMaxListeners(0);
    }
    /* Một khung hình. im = nhích thời gian mà không ghi vào video */
    const khung = async (im) => {
      gio += 1000 / FPS; await p.clock.runFor(1000 / FPS);
      const muc = await S(([dt, im]) => { SK.dungTroi = im; return SK.tick(dt); }, [DT, !!im]);
      if (im) { cuoi = null; return; }
      if (ra) {
        if (!cuoi || muc === 2 || (muc === 1 && soKhung % 2 === 0)) { cuoi = await p.screenshot({ type: 'jpeg', quality: 93 }); soChup++; }
        if (!ff.stdin.write(cuoi)) await new Promise((r) => { ff.stdin.once('drain', r); ff.once('close', r); });
      }
      soKhung++; t += DT;
    };
    const cho = async (s, im) => { for (let i = Math.round(s * FPS); i > 0; i--) await khung(im); };
    const dau_van = async (ten) => { const chu = canh.the ? canh.the.chu : await S(() => SK.chuThay()); const anh = ra ? null : (await p.screenshot({ type: 'png' })).toString('base64'); van.push({ ten, chu: bam(chu).slice(0, 12), anh }); };

    /* ---- Thẻ kết ---- */
    if (canh.the) {
      await S(([kho, T]) => { document.body.className = kho; const k = document.querySelector('#ket'); k.style.display = 'flex'; k.querySelector('h1').innerHTML = T.chu; k.querySelector('p').innerHTML = T.phu || ''; const D = [...k.children]; SK.ve = () => {}; D.forEach((x) => { x.style.opacity = 0; });
        D.forEach((x, i) => SK.tween(.5 + i * .14, (e) => { const u = Math.max(0, (e * (.5 + i * .14) - i * .14) / .5), v = raNhe(Math.min(1, u)); x.style.opacity = v; x.style.transform = `translateY(${(1 - v) * 16}px)`; }, (x) => x)); }, [kho, { chu: chuHtml(canh.the.chu), phu: chuHtml(canh.the.phu || '') }]);
      const giu = Math.max(3.3, L.giay(canh.the.chu + ' ' + (canh.the.phu || ''), kho)); await cho(.8 + giu); await dau_van('thẻ kết');
      phuDe.push({ chu: canh.the.chu, tu: .5, den: .8 + giu });
    } else {
      /* ---- Mở app ---- */
      await S((k) => SK.khoi(k), { kho, rong: K.rong, cao: K.cao });
      await S((v) => { localStorage.clear(); sessionStorage.clear(); sessionStorage.setItem('itts-nhu-hv', '1'); /* như học viên: không hiện kỳ thi đang ẩn */ if (v === 'khach') sessionStorage.setItem('itts-login', ''); }, canh.vai);
      let lanMo = 0;
      const mo = async (duong) => { await S((u) => new Promise((ok) => { const f = document.querySelector('#app'); f.onload = () => ok(); f.src = u; }), /^\/[a-z]/.test(duong) ? duong : '/' + (canh.trang || 'index.html') + '?q=' + (++lanMo) + duong);
        for (let i = 0; i < 40; i++) { await khung(true); if (i % 4 === 0) await new Promise((r) => setTimeout(r, 25)); } await S(() => document.querySelector('#app').contentDocument.fonts.ready.then(() => 1)); };
      await mo(the(canh.duong));
      const F = () => p.frames().find((f) => f !== p.mainFrame());
      if (canh.chuanBi) for (const c of [].concat(canh.chuanBi)) {
        if (c === 'lo-trinh-vua-suc') await loTrinhVuaSuc(F, mo, canh.duong);
        else if (/^#\//.test(c)) await mo(the(c)); else await F().evaluate((x) => { (0, eval)(x); }, the(c));
        await cho(.8, true);
      }
      /* Kiểu riêng và chỗ ẩn của cảnh: gắn lại sau mỗi bước, vì có nút làm app tải lại trang (Dùng thử) */
      const css = (canh.kieu || '') + (canh.an ? [].concat(canh.an).join(',') + '{display:none!important}' : '');
      const ganKieu = async () => { if (css) await F().evaluate((q) => { if (document.getElementById('kieu-canh')) return; const s = document.createElement('style'); s.id = 'kieu-canh'; s.textContent = q; document.head.appendChild(s); }, css).catch(() => {}); };
      await ganKieu();
      /* Chờ ảnh đang nằm trong màn tải xong; ảnh hỏng thì dừng, web giữ video cũ */
      const anhThieu = () => F().evaluate(() => [...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.width > 1 && r.bottom > 0 && r.top < innerHeight && !i.naturalWidth && i.checkVisibility() && !/\.svg|^data:/.test(i.src); }).map((i) => i.src));
      for (let n = 0; n < 120 && (await anhThieu()).length; n++) await new Promise((x) => setTimeout(x, 250));
      { const x = await anhThieu(); if (x.length) throw new Error('ảnh trong màn không tải được: ' + x[0]); }
      /* ---- Công cụ cho các bước ---- */
      const tim = async (sel, buoc) => { const l = F().locator(/^text=\//.test(sel) ? sel.replace(/ /g, '\\s') : sel) /* dấu cách dính */.filter({ visible: true }).first(); if (!(await l.count())) throw new Error(`không thấy "${sel}"`); return l; };
      const khungCua = (l) => l.evaluate((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
      const cuonToi = async (l, vi, dai) => {
        const c = await l.evaluateHandle((e, vi) => { let b = e.parentElement; while (b && !(b.scrollHeight > b.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(b).overflowY))) b = b.parentElement; const g = !b || b === document.body || b === document.documentElement ? document.scrollingElement : b;
          const r = e.getBoundingClientRect(), top = g === document.scrollingElement ? 0 : g.getBoundingClientRect().top, cao = g === document.scrollingElement ? innerHeight : g.clientHeight; const tu = g.scrollTop, den = Math.max(0, Math.min(g.scrollHeight - g.clientHeight, tu + r.top - top - cao * vi)); return { g, tu, den }; }, vi);
        const xa = await c.evaluate((o) => Math.abs(o.den - o.tu)); if (xa < 6) return; const n = Math.round(FPS * (dai || Math.min(1.5, .55 + xa / 900)));
        for (let i = 1; i <= n; i++) { await c.evaluate((o, k) => { const e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; o.g.scrollTop = o.tu + (o.den - o.tu) * e; }, i / n); await khung(); }
      };
      const may = async (r, phong) => { const doi = await S(([r, phong]) => { const s0 = SK.macDinh, vua = r ? Math.min((SK.vw - 60) / r.w, (SK.vh - 40) / r.h) : s0; const s = phong ? SK.nho * phong : Math.max(SK.nho, Math.min(SK.kho === 'doc' ? 1.25 : 1.35, vua)); const m = r ? SK.ke(r.x + r.w / 2, r.y + Math.min(r.h / 2, SK.vh / 2 / s - 30 / s), s) : SK.ke(0, 0, s0, true); const c = SK.cam, xa = Math.hypot(m.x - c.x, m.y - c.y) + Math.abs(m.s - c.s) * 400; if (xa < 8) return 0; const d = Math.min(1.25, .7 + xa / 900); SK.may(m, d); return d; }, [r, phong]); if (doi) await cho(doi + .05); };
      /* Đặt máy ngay vào một chỗ, không lia: mở cảnh hoặc cắt cảnh */
      const dungMay = async (l, phong, vi) => { await l.evaluate((e, vi) => { const r = e.getBoundingClientRect(); if (vi || r.y < 60 || r.bottom > innerHeight - 90) document.scrollingElement.scrollTop += r.y - innerHeight * (vi || .16); }, vi); const r = await khungCua(l);
        await S(([r, f]) => { const s = f ? SK.nho * f : SK.kho === 'doc' ? SK.macDinh : Math.max(SK.nho, Math.min(1.35, (SK.vw - 60) / r.w)); SK.dat(SK.ke(r.x + r.w / 2, r.y + Math.min(r.h / 2, SK.vh / 2 / s - 30 / s), s)); SK.ve(); }, [r, phong]); };
      /* Chỗ sắp chạm phải nằm trong hình: khuất trong app thì cuộn, khuất vì máy đang phóng thì lia máy */
      const dua = async (l) => {
        let r = await khungCua(l); const day = kho === 'doc' ? 90 : 20;
        if (r.y < 70 || r.y + Math.min(r.h, 200) > K.cao - day) { await cuonToi(l, .4); r = await khungCua(l); }
        const ngoai = await S((r) => { const c = SK.cam, x = c.x + (r.x + r.w / 2 + SK.vien) * c.s, y0 = c.y + (r.y + SK.vien + SK.th) * c.s, y1 = y0 + r.h * c.s; return x < 40 || x > SK.vw - 40 || y0 < 12 || y1 > SK.vh - 16; }, r);
        if (ngoai) { /* lia vừa đủ để thấy chỗ sắp chạm, không kéo nó vào giữa: người xem đỡ mất dấu */
          const d = await S((r) => { const c = SK.cam, le = 70, x = c.x + (r.x + SK.vien) * c.s, y = c.y + (r.y + SK.vien + SK.th) * c.s, h = r.h * c.s, w = r.w * c.s; const dy = y < le ? le - y : y + h > SK.vh - le ? SK.vh - le - y - h : 0, dx = x < 30 ? 30 - x : x + w > SK.vw - 30 ? SK.vw - 30 - x - w : 0; const xa = Math.hypot(dx, dy), d = Math.min(1, .6 + xa / 900); SK.may({ s: c.s, x: c.x + dx, y: c.y + dy }, d); return d; }, r); await cho(d + .05); } return khungCua(l);
      };
      let ke = null, noi = null, saoThaoTac = 0, lech = 1;
      /* Câu đang hiện phải ở trên màn đủ thời gian đọc, và kết quả thao tác cuối được giữ thêm một nhịp */
      const docXong = async () => { if (!noi) return; await cho(Math.max(0, noi.can - (t - noi.tu), .9 - (t - saoThaoTac))); };
      const ketCau = async () => { if (!noi) return; await docXong(); await S(() => SK.phude(null, false)); noi.den = t; phuDe.push(noi); noi = null; await cho(.3); };
      const docTruoc = async () => { if (noi && !noi.da) { noi.da = 1; await cho(noi.can * (dau && !phuDe.length ? .4 : .55) - (t - noi.tu)); } };
      const tuTu = async (l, ngay) => { if (!ngay) await docTruoc(); const r = await dua(l); const x = r.x + (r.w > 260 && r.h > 34 ? r.w * .8 : r.w * .5), y = r.y + Math.min(r.h / 2, 60);
        const xa = await S(([x, y, c]) => { const d = Math.hypot(x - SK.tro.x, y - SK.tro.y), s = Math.max(.42, Math.min(.95, .3 + d / 900)); SK.hienTro(1); SK.di(x, y, s, c); return s; }, [x, y, .09 * (lech = -lech)]); await cho(xa + .22); return [x, y]; };
      const buocs = {
        noi: async (b) => { await ketCau(); const can = L.giay(b.noi, kho) + (phuDe.length ? 0 : .5); await S((h) => SK.phude(h, true), chuHtml(b.noi)); noi = { chu: b.noi.replace(/\*/g, ''), tu: t, can }; },
        cham: async (b) => { const l = await tim(b.cham); const [x, y] = await tuTu(l, b.ngay); await S(() => SK.bam()); await cho(.12);
          const loi = await l.evaluate((e, [x, y]) => { const d = document.elementFromPoint(x, y); if (!d || !(e.contains(d) || d.contains(e))) return d ? d.className || d.tagName : 'ngoài màn'; const o = { bubbles: true, cancelable: true, clientX: x, clientY: y, view: window, button: 0 }; for (const k of ['pointerdown', 'mousedown', 'pointerup', 'mouseup']) d.dispatchEvent(new (/^p/.test(k) ? PointerEvent : MouseEvent)(k, o)); (e.contains(d) ? d : e).dispatchEvent(new MouseEvent('click', o)); if (e.matches('input,textarea')) e.focus(); return ''; }, [x, y]);
          if (loi) throw new Error(`"${b.cham}" bị che bởi "${loi}"`); saoThaoTac = t;
          /* veDau: bấm xong app sang màn khác thì cắt thẳng về đầu trang, như một cú cắt cảnh */
          if (b.veDau) { await F().evaluate(() => scrollTo(0, 0)); await S(() => { SK.tw = SK.tw.filter((w) => 0); SK.tro.an = 1; SK.tro.song = null; SK.tro.o = 0; SK.dat(SK.ke(0, 0, SK.macDinh, true)); SK.ve(); });
            if (typeof b.veDau === 'string') { const l2 = await tim(b.veDau); await dungMay(l2, kho === 'ngang' ? b.phong : 0, b.vi); } }
          else if (!ke || (!ke.cham && !ke.go && !ke.chon)) { await cho(.35); await S(() => SK.hienTro(0)); }
          await cho(b.sau == null ? .75 : b.sau); },
        /* Chọn đáp án đúng / sai của câu trắc nghiệm đang hiện trong bài học: đáp án lấy từ dữ liệu app, OLMS đổi câu khác thì vẫn chọn trúng */
        chon: async (b) => {
          const loi = await F().evaluate((dung) => {
            document.querySelectorAll('[data-quay-chon]').forEach((e) => e.removeAttribute('data-quay-chon'));
            const A = App, m = String(A.loc.hash).match(/khoa-hoc\/([^/]+)\/buoi-(\d+)/); if (!m) return 'không ở trong bài học';
            const bai = A.sessionsOf(m[1]).find((x) => +x.no === +m[2]) || {}, chu = (t) => { const d = document.createElement('div'); d.innerHTML = String(t); return d.textContent.replace(/[*_]/g, '').replace(/\s+/g, ' ').trim(); };
            const cau = [], di = (o) => { if (!o || typeof o !== 'object') return; if (Array.isArray(o.opts) && typeof o.a === 'number') cau.push(o); Object.values(o).forEach(di); }; di(bai);
            const nhom = new Map(); document.querySelectorAll('main .opt').forEach((e) => { if (e.checkVisibility()) nhom.set(e.parentElement, (nhom.get(e.parentElement) || []).concat(e)); });
            const man = chu(document.querySelector('main').innerText);
            for (const os of nhom.values()) { const t = os.map((e) => chu(((e.querySelector('.key') || {}).nextElementSibling || e).textContent)).join('|');
              const q = cau.filter((c) => c.opts.map(chu).join('|') === t).sort((x, y) => man.includes(chu(y.p || y.q || '~')) - man.includes(chu(x.p || x.q || '~')))[0];
              if (q) { os[dung ? q.a : q.a === 0 ? 1 : 0].setAttribute('data-quay-chon', ''); return ''; } }
            return 'không có câu trắc nghiệm nào khớp dữ liệu bài học';
          }, b.chon === 'dung');
          if (loi) throw new Error(loi); await buocs.cham(Object.assign({}, b, { cham: '[data-quay-chon]' }));
        },
        go: async (b) => { const l = await tim(b.go); await tuTu(l); await S(() => SK.bam()); await l.evaluate((e) => e.focus()); await cho(.3); let i = 0; for (const c of the(b.chu)) { await l.evaluate((e, c) => { const P = e.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement; Object.getOwnPropertyDescriptor(P.prototype, 'value').set.call(e, e.value + c); e.dispatchEvent(new InputEvent('input', { bubbles: true, data: c })); }, c); await cho([.07, .1, .05, .13, .08][i++ % 5] + (c === ' ' ? .06 : 0)); } saoThaoTac = t; await cho(.4); },
        cuon: async (b) => { const l = await tim(b.cuon); if (!b.ngay) await docTruoc(); await S(() => SK.hienTro(0)); await cuonToi(l, b.vi == null ? .18 : b.vi); saoThaoTac = t; await cho(.3); },
        nhin: async (b) => { const l = await tim(b.nhin); if (!b.ngay) await docTruoc(); await S(() => SK.hienTro(0)); const r0 = await khungCua(l); if (r0.y < 0 || r0.y + Math.min(r0.h, K.cao * .7) > K.cao - (kho === 'doc' ? 80 : 0)) await cuonToi(l, .16); await may(await khungCua(l), b.phong); saoThaoTac = t; },
        /* Đưa con trỏ tới nhưng không bấm */
        tro: async (b) => { await tuTu(await tim(b.tro)); saoThaoTac = t; },
        /* Nhảy tới mấy giờ sau: hình mờ đi, đồng hồ của app và máy chủ giả cùng nhảy, lệnh trong bước chạy, rồi hình hiện lại */
        nhay: async (b) => { await ketCau(); await S(() => { SK.hienTro(0); SK.mo(0); }); await cho(.4); const ms = b.nhay * 36e5; gio += ms; await p.clock.fastForward(ms); for (const l of [].concat(b.lam2 || [])) await (l.web ? may3 : may2).lenh(l); if (b.taiLai) await F().evaluate(() => location.reload()).catch(() => {}); await cho(6, true); await ganKieu(); if (b.toi) { await dungMay(await tim(b.toi), kho === 'ngang' ? b.phong : 0, b.vi); } await S(() => SK.mo(1)); await cho(.35); saoThaoTac = t; },
        toan: async () => { await docTruoc(); await S(() => SK.hienTro(0)); await may(null); saoThaoTac = t; },
        cho: async (b) => cho(b.cho, b.bo),
        doi: async (b) => { const het = b.toiDa || 20; for (let s = 0; s < het; s += .2) { if (await F().locator(b.doi).filter({ visible: true }).count()) { await ganKieu(); await cho(.3); return; } await cho(.2, b.bo); } throw new Error(`đợi ${het} giây không thấy "${b.doi}"`); },
        /* Làm nhanh vài thao tác lặp lại mà không quay (cắt cảnh) */
        lam: async (b) => { await cho(.25); for (const q of b.lam) { const l = await tim(q); await l.evaluate((e) => e.click()); await cho(.5, true); } if (b.veDau) { await F().evaluate(() => scrollTo(0, 0)); await S(() => { SK.dat(SK.ke(0, 0, SK.macDinh, true)); SK.ve(); }); } saoThaoTac = t; await cho(b.sau == null ? .5 : b.sau); },
        /* Việc phía bên kia (Mentor gọi vào phòng, trả lời...), người xem chỉ thấy kết quả trong app */
        may: async (b) => { for (const l of [].concat(b.may)) await (l.web ? may3 : may2).lenh(l); },
        /* Màn phải đúng điều phụ đề đang nói: thiếu chữ này thì dừng, không quay nhầm (app đổi nội dung mà nút vẫn bấm được) */
        thay: async (b) => { const c = await F().evaluate(() => document.body.innerText.replace(/\u00a0/g, ' ')) /* app chèn dấu cách dính để chữ khỏi gãy dòng */; const x = [].concat(b.thay).find((k) => !new RegExp(k, 'i').test(c)); if (x) throw new Error(`màn không có chữ "${x}", phụ đề sẽ nói sai`); },
        js: async (b) => { await F().evaluate((x) => { (0, eval)(x); }, the(b.js)); await cho(b.sau || .1, true); }
      };
      const VIEC = ['noi', 'cham', 'chon', 'go', 'cuon', 'nhin', 'tro', 'nhay', 'toan', 'doi', 'lam', 'may', 'js', 'thay', 'cho'];
      const B = canh.buoc.filter((b) => !b.chi || b.chi === kho);
      if (canh.mo) await dungMay(await tim(canh.mo), kho === 'ngang' ? canh.moPhong : 0, canh.moVi);
      if (dau) { /* khung đầu video: cửa sổ và phụ đề hiện sẵn, trùng ảnh bìa */ const n = B[0]; if (n && n.noi) await S((h) => { SK.phude(h, true); SK.dong(1); }, chuHtml(n.noi)); }
      else { await S(() => { SK.vao = 0; SK.ve(); SK.mo(1); }); await cho(.2); }
      for (let i = 0; i < B.length; i++) {
        const b = B[i]; ke = B[i + 1]; const v = VIEC.find((k) => b[k] != null); if (!v) throw new Error(`bước ${i + 1}: không hiểu ${JSON.stringify(b)}`);
        try { await ganKieu(); await buocs[v](b); } catch (e) { e.buoc = `bước ${i + 1} (${v}: ${String(b[v]).slice(0, 80)})`; throw e; }
        await dau_van(`bước ${i + 1}: ${v}`);
      }
      await docXong(); await S(() => { SK.hienTro(0); }); await cho(.1);
      if (noi) { noi.den = t + .2; phuDe.push(noi); }
      await S(() => { SK.phude(null, false); SK.mo(0); }); await cho(.33);
    }
    if (ff) { ff.stdin.end(); await ff.xong; }
    return { dai: +t.toFixed(2), van, phuDe: phuDe.map((x) => ({ chu: x.chu.replace(/\*/g, ''), giay: +(x.den - x.tu).toFixed(2), tu: +x.tu.toFixed(2) })), soKhung, soChup, loiTrang };
  } catch (e) {
    if (o.anhLoi) await p.screenshot({ path: o.anhLoi }).catch(() => {});
    if (ff) { ff.stdin.destroy(); ff.kill('SIGKILL'); }
    throw e;
  } finally { await ctx.close(); if (may3) await may3.dong().catch(() => {}); }
}

/* Lộ trình mẫu của app về mức app báo Kịp, để video không hiện cảnh báo quá dày (cùng cách scripts/lo-trinh-mau.js) */
async function loTrinhVuaSuc(F, mo, duong) {
  for (const m of [90, 120, 150, 180]) for (const d of [60, 90, 120, 150]) {
    await F().evaluate(([d, m]) => { const A = window.App, s = A.store.get(), t = new Date(Date.now() + d * 864e5); s.profile.examDate = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); s.plan = Object.assign({}, s.plan, { mins: m, day: '', sig: '', tasks: [] }); A.store.save(); A.rerenderView(); }, [d, m]);
    if (await F().locator('.pl-ok').count()) { await mo(duong); if (await F().locator('.pl-ok').count()) return; }
  }
  throw new Error('không tìm được ngày thi để lộ trình mẫu báo Kịp');
}

module.exports = { chayCanh, mayChu, chromium, bam, ngayQuay, KHO, WEB };
