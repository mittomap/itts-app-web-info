#!/usr/bin/env node
/* Tạo ảnh chia sẻ 1200x630 (Facebook, Zalo, Google) cho từng trang từ ảnh chụp app và bé đồng hành.
   Chạy sau sync-from-app.js: node scripts/og-image.js   (cần playwright) */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/app-data.json'), 'utf8'));
const b64 = (f) => 'data:image/' + path.extname(f).slice(1) + ';base64,' + fs.readFileSync(path.join(ROOT, f)).toString('base64');
const cam = D.buddies.find((b) => b.id === 'cam');
const count = (ex) => D.courses.filter((c) => c.exam === ex);
const ses = (ex) => count(ex).reduce((s, c) => s + c.sessions, 0);

const CARDS = [
  ['og-trang-chu', 'App tự học của The Tutors', 'Ôn thi <em>VSTEP</em> và <em>APTIS</em> mỗi ngày một buổi ngắn', `${D.courses.length} khóa · ${ses('VSTEP') + ses('APTIS')} buổi học · thi thử · sổ câu sai`, 'trang-chu'],
  ['og-vstep', 'Ôn thi VSTEP', 'Ôn thi <em>VSTEP</em> online: A2, B1, B2 và luyện đề', `${count('VSTEP').length} khóa · ${ses('VSTEP')} buổi học · ${D.practice.VSTEP || 0} đề luyện`, 'luyen-tap-vstep'],
  ['og-aptis', 'Luyện thi APTIS', 'Luyện thi <em>APTIS</em>: Core và 4 kỹ năng, A2 đến B2', `${count('APTIS').length} khóa · ${ses('APTIS')} buổi học · ${D.practice.APTIS || 0} đề luyện`, 'luyen-tap-aptis']
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const [file, eyebrow, title, sub, shot] of CARDS) {
    await page.setContent(`<!DOCTYPE html><html><head><link href="https://fonts.googleapis.com/css2?family=Lexend:wght@500;600;700&display=swap" rel="stylesheet"><style>
      *{box-sizing:border-box}body{margin:0;width:1200px;height:630px;font-family:Lexend,sans-serif;background:linear-gradient(115deg,#fff 40%,${cam.accent.acT});color:#12151C;position:relative;overflow:hidden}
      body::before{content:"";position:absolute;inset:0 0 0 50%;background-image:${D.patterns.cam || 'none'};background-size:64px 64px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 60%)}
      .l{position:absolute;left:64px;top:56px;width:560px}
      .logo{height:64px}
      .e{margin-top:40px;font-size:20px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:${cam.accent.acI}}
      h1{font-size:54px;line-height:1.12;margin:14px 0 18px;font-weight:600}h1 em{font-style:normal;color:${cam.accent.acI}}
      p{font-size:24px;color:#454C5A;margin:0}
      .lap{position:absolute;right:-60px;top:110px;width:600px;border-radius:16px;background:#1B1E25;padding:10px 10px 0;box-shadow:0 30px 60px -20px rgba(0,0,0,.4)}
      .lap img{width:100%;display:block;border-radius:6px 6px 0 0}
      .m{position:absolute;right:470px;bottom:40px;width:120px}
    </style></head><body>
      <div class="l"><img class="logo" src="${b64('assets/img/logo.png')}"><div class="e">${eyebrow}</div><h1>${title}</h1><p>${sub}</p></div>
      <div class="lap"><img src="${b64('assets/img/app/may-tinh/' + shot + '.webp')}"></div>
      <div class="m">${cam.art.win.replace('width="56" height="56"', 'width="120" height="120"')}</div>
    </body></html>`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(ROOT, 'assets/img', file + '.jpg'), type: 'jpeg', quality: 85 });
    console.log('  assets/img/' + file + '.jpg');
  }
  await browser.close();
})();
