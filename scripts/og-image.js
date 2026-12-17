#!/usr/bin/env node
/* Tạo ảnh chia sẻ 1200x630 (Facebook, Zalo, Google) cho từng trang từ ảnh chụp app và bé đồng hành.
   Chạy sau sync-from-app.js: node scripts/og-image.js   (cần playwright) */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/app-data.json'), 'utf8'));
const b64 = (f) => 'data:image/' + path.extname(f).slice(1) + ';base64,' + fs.readFileSync(path.join(ROOT, f)).toString('base64');
/* Phông Lexend lấy từ assets/fonts (tự host), không gọi Google Fonts: dịch vụ ngoài đổi hay chặn thì ảnh vẫn dựng được */
const font = (f, range) => `@font-face{font-family:Lexend;font-weight:100 900;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, 'assets/fonts', f)).toString('base64')}) format('woff2')${range ? ';unicode-range:' + range : ''}}`;
const FONTS = font('lexend-vietnamese-wght-normal.woff2', 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB') + font('lexend-latin-ext-wght-normal.woff2', 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF') + font('lexend-latin-wght-normal.woff2', '');
const cam = D.buddies.find((b) => b.id === 'cam');
const count = (ex) => D.courses.filter((c) => c.exam === ex);
const ses = (ex) => count(ex).reduce((s, c) => s + c.sessions, 0);

const CARDS = [
  ['og-trang-chu', 'App tự học của The Tutors', 'Ôn thi <em>VSTEP</em> và <em>APTIS</em> mỗi ngày một buổi ngắn', `${D.courses.length} khóa · ${ses('VSTEP') + ses('APTIS')} buổi học · thi thử · sổ câu sai`, 'trang-chu'],
  ['og-vstep', 'Ôn thi VSTEP', 'Ôn thi <em>VSTEP</em> online: A2, B1, B2 và luyện đề', `${count('VSTEP').length} khóa · ${ses('VSTEP')} buổi học · ${D.practice.VSTEP || 0} đề luyện`, 'luyen-tap-vstep'],
  /* Landing quảng cáo có ảnh riêng khi nội dung khác trang chính (render.js tự dùng og-lan-<kiểu>.jpg nếu có) */
  ['og-lan-buoi-hoc', 'Bận cả ngày vẫn ôn thi được', 'Ôn <em>VSTEP, APTIS</em> mỗi ngày một buổi ngắn', `${D.courses.length} khóa · bài chia nhỏ · học tiếp đúng chỗ dừng`, 'buoi-hoc'],
  ['og-lan-hoc-phi', 'Học phí App ITTs', 'Học phí <em>rõ ràng</em>, chọn gói hợp lộ trình', 'Khóa lẻ · Trọn bộ cả lộ trình · Trọn bộ + Mentor', 'lo-trinh'],
  ['og-aptis', 'Luyện thi APTIS', 'Luyện thi <em>APTIS</em>: Core và 4 kỹ năng, A2 đến B2', `${count('APTIS').length} khóa · ${ses('APTIS')} buổi học · ${D.practice.APTIS || 0} đề luyện`, 'luyen-tap-aptis']
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const [file, eyebrow, title, sub, shot] of CARDS) {
    await page.setContent(`<!DOCTYPE html><html><head><style>${FONTS}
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
