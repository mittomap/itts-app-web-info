#!/usr/bin/env node
/* Đối chiếu đo lường với web (docs/do-luong.md, mục "Giữ đo lường khớp với web").
   Nguồn chung: src/do-luong.json. Lỗi (dừng build/đẩy) khi:
   - Nút/form trên web (data-track trong trang đã build, render.js, assets/js; track('...') trong site.js) có loại thao tác chưa khai trong "kinds";
   - Hàm EVN trong site.js đổi loại thao tác ra tên sự kiện khác với "kinds", hoặc ra sự kiện không có trong "events";
   - Tham số GTM đọc ("params") mà site.js không đẩy vào dataLayer (biến GTM sẽ luôn trống);
   - docs/do-luong.md thiếu sự kiện hay tham số nào.
   Cảnh báo (không dừng) khi site.js đẩy tham số chưa khai trong "params" lẫn "khongGuiGa4".
   Danh sách thẻ, trigger đang chạy thật trên GTM do lệnh gtm-kiem (workflow Google, lịch hằng tuần) đối chiếu. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const DL = JSON.parse(rd('src/do-luong.json'));
const site = rd('assets/js/site.js');
const errs = [], warns = [];
const EV = new Set(DL.events.map((e) => e.name));

/* 1. Loại thao tác đang dùng trên web */
const kinds = new Map(); /* loại → nơi thấy */
const add = (k, where) => { if (!kinds.has(k)) kinds.set(k, where); };
const scan = (txt, where) => {
  for (const m of txt.matchAll(/data-track=\\?["']([a-z_-]+)\\?["']/g)) add(m[1], where);
  for (const m of txt.matchAll(/data-track="\$\{([^}]*)\}"/g)) {
    const lits = [...m[1].matchAll(/'([a-z_-]+)'/g)].map((q) => q[1]);
    if (!lits.length) errs.push(`${where}: data-track="\${${m[1]}}" không đọc được giá trị (viết các giá trị có thể có thành chuỗi trong biểu thức).`);
    lits.forEach((k) => add(k, where));
  }
  if (/dataset\.track\s*=(?!=)|setAttribute\(\s*'data-track'/.test(txt)) errs.push(`${where}: gán data-track bằng JavaScript, kiểm tự động không đọc được (gắn sẵn trong HTML).`);
  for (const m of txt.matchAll(/(?<![\w.])track\(\s*([^,)]*)/g)) {
    const a = m[1].trim(), lits = [...a.matchAll(/'([a-z_-]+)'/g)].map((q) => q[1]);
    if (a === 'kind' && /dataset\.track/.test(txt)) continue; /* bộ bắt click đọc data-track: đã kiểm qua data-track */
    if (!lits.length) { errs.push(`${where}: track(${a}, ...) không đọc được loại thao tác (truyền chuỗi viết sẵn).`); continue; }
    lits.forEach((k) => add(k, where));
  }
};
scan(rd('scripts/render.js'), 'scripts/render.js');
for (const f of fs.readdirSync(path.join(ROOT, 'assets/js'))) if (f.endsWith('.js')) scan(rd('assets/js/' + f), 'assets/js/' + f);
const walk = (d) => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (['node_modules', '.git', 'quan-tri', 'assets'].includes(e.name) ? [] : walk(path.join(d, e.name))) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []) : [];
for (const f of walk(ROOT)) scan(fs.readFileSync(f, 'utf8'), path.relative(ROOT, f));

/* 2. Hàm EVN thật của site.js */
const evnSrc = (site.match(/var EVN = (function \(kind\) \{[^\n]*?\});/) || [])[1];
let EVN = null;
if (!evnSrc) errs.push('Không tìm thấy hàm "var EVN = function (kind) {...};" trong assets/js/site.js (đổi cách viết thì sửa cả scripts/kiem-tra-do-luong.js).');
else EVN = vm.runInNewContext('(' + evnSrc + ')');

for (const [k, where] of kinds) {
  const want = DL.kinds[k];
  if (!want) { errs.push(`Loại thao tác "${k}" (thấy ở ${where}) chưa khai trong src/do-luong.json › kinds.`); continue; }
  if (EVN && EVN(k) !== want) errs.push(`site.js gửi "${k}" thành sự kiện "${EVN(k)}" nhưng src/do-luong.json ghi "${want}".`);
}
for (const [k, ev] of Object.entries(DL.kinds)) {
  if (!EV.has(ev)) errs.push(`kinds.${k} trỏ tới sự kiện "${ev}" không có trong events.`);
  if (EVN && EVN(k) !== ev) errs.push(`site.js gửi "${k}" thành "${EVN(k)}", src/do-luong.json ghi "${ev}".`);
}
for (const e of EV) if (!Object.values(DL.kinds).includes(e)) warns.push(`Sự kiện "${e}" không có loại thao tác nào gửi (bỏ khỏi events nếu web đã thôi dùng).`);

/* 3. Tham số site.js đẩy vào dataLayer */
const pushed = new Set();
const baseM = site.match(/base = \{([^}]*)\}/); if (baseM) for (const m of baseM[1].matchAll(/(\w+):/g)) pushed.add(m[1]);
for (const m of site.matchAll(/base\.(\w+)\s*=/g)) pushed.add(m[1]);
const keepM = site.match(/keep = \[([^\]]*)\]/); if (keepM) for (const m of keepM[1].matchAll(/'(\w+)'/g)) pushed.add(m[1]);
const utmM = site.match(/UTM = [^\n]*\{ landing: [^}]*\}/); if (utmM) for (const m of utmM[0].matchAll(/(\w+): /g)) pushed.add(m[1]);
if (!pushed.size) errs.push('Không đọc được tham số site.js gửi đi (đổi cách viết track() thì sửa scripts/kiem-tra-do-luong.js).');
for (const p of DL.params) if (!pushed.has(p.key)) errs.push(`GTM đọc tham số "${p.key}" nhưng site.js không gửi.`);
const known = new Set(DL.params.map((p) => p.key).concat(DL.khongGuiGa4 || []));
for (const p of pushed) if (!known.has(p)) warns.push(`site.js gửi tham số "${p}" chưa khai trong src/do-luong.json (params nếu cần xem trong GA4, khongGuiGa4 nếu không).`);

/* 4. Không gắn GA4 riêng khi đã có GTM (site.js gửi cả gtag lẫn dataLayer → đếm hai lần) */
const C = JSON.parse(rd('src/noi-dung.json')).analytics || {};
if (C.gtm && C.ga4) errs.push('Quản trị web › Đo lường: đã có Google Tag Manager thì để trống ô GA4 (GA4 chạy trong GTM), không thì mọi sự kiện bị đếm hai lần.');

/* 5. Tài liệu */
const doc = rd('docs/do-luong.md');
for (const e of EV) if (!doc.includes('`' + e + '`')) errs.push(`docs/do-luong.md thiếu sự kiện \`${e}\`.`);
for (const p of DL.params) if (!doc.includes('`' + p.key + '`')) errs.push(`docs/do-luong.md thiếu tham số \`${p.key}\`.`);

console.log(`Đo lường: ${kinds.size} loại thao tác trên web (${[...kinds.keys()].join(', ')}), ${EV.size} sự kiện, ${DL.params.length} tham số.`);
warns.forEach((w) => console.log('  cảnh báo: ' + w));
if (errs.length) {
  errs.forEach((e) => console.error('  LỖI: ' + e));
  console.error('Đo lường lệch với web. Sửa theo docs/do-luong.md › "Giữ đo lường khớp với web", rồi chạy workflow Google › gtm-xuat-ban.');
  process.exit(1);
}
console.log('Đo lường khớp với web.');
