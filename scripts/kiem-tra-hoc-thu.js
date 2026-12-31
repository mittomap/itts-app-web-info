/* LỜI MỜI HỌC THỬ (31/12/2026, anh chọn "Bỏ 8 chỗ, giữ câu làm thử tại chỗ"): học thử chỉ ở menu, chân trang và câu hỏi đáp; không nút, link nào giữa trang rủ khách
   bỏ dở phần tư vấn để đi học thử. Câu làm thử ngay tại trang (khối id lam-thu) thì giữ. Làm xong câu thử, nút chính phải sang Tư vấn lộ trình (trang có khối đó) hoặc mở form đăng ký.
   Chạy: node scripts/kiem-tra-hoc-thu.js (vài giây, đọc trang đã build; kiem-tra.js tự gọi). */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const chu = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
const MOI = /học thử|làm thử|xem thử|dùng thử/i;
const TRANG = () => ['index.html', 'vstep/index.html', 'aptis/index.html', 'toeic/index.html'].concat(fs.readdirSync(path.join(ROOT, 'landing')).map((d) => `landing/${d}/index.html`)).filter((f) => fs.existsSync(path.join(ROOT, f)));
/* Trả về các lỗi của một trang; tách riêng để thử được bằng một đoạn html giả */
const soi = (html) => {
  const loi = [], h = html.replace(/<(header|footer|nav)\b[\s\S]*?<\/\1>/g, ' ').replace(/<script[\s\S]*?<\/script>/g, ' ');
  for (const m of h.matchAll(/<(a|button)\b([^>]*)>([\s\S]*?)<\/\1>/g)) { const t = chu(m[3]); if (t.length < 60 && MOI.test(t) || /href="[^"]*hoc-thu/.test(m[2])) loi.push(`còn nút mời học thử: "${t.slice(0, 50)}"`); }
  const end = (h.match(/<div class="gm-end"[\s\S]*?<div class="gm-out"/) || [])[0];
  if (end) { const a = (end.match(/<a class="btn b-f"[^>]*>/g) || []), can = html.includes('id="lap-lo-trinh"') ? /href="#lap-lo-trinh"/ : /data-pop=/; if (a.length !== 1 || !can.test(a[0])) loi.push('làm xong câu thử: nút chính không sang Tư vấn lộ trình hay form đăng ký'); }
  return loi;
};
/* Landing không có menu: chữ, SEO không hứa học thử bài đầu, màn làm xong câu thử không có nút sang app */
const soiLan = (html) => (/học(\s|\u00a0|&nbsp;)thử(\s|\u00a0|&nbsp;)(được )?bài(\s|\u00a0|&nbsp;)đầu(?! của mỗi)/i.test(html.replace(/<details[\s\S]*?<\/details>|<script[\s\S]*?<\/script>/g, ' ')) ? ['còn hứa học thử bài đầu'] : []).concat(/data-track="app"/.test((html.match(/<div class="gm-end"[\s\S]*?<div class="gm-out"/) || [''])[0]) ? ['làm xong câu thử còn nút sang app'] : []);
function run(log = console.log) {
  let fail = 0; const T = TRANG();
  /* bài kiểm phải bắt được lỗi cũ */
  const gia = soi('<a href="#x">Học thử Bài 1</a>').length === 1 && soi('<div id="lap-lo-trinh"></div><div class="gm-end"><a class="btn b-f" data-pop="mo">x</a></div><div class="gm-out"></div>').length === 1 && !soi('<nav><a href="#">Học thử</a></nav>').length;
  if (!gia) fail++; log((gia ? 'ok   ' : 'LỖI  ') + 'bài kiểm học thử bắt được nút mời giả');
  const loi = T.flatMap((f) => { const h = fs.readFileSync(path.join(ROOT, f), 'utf8'); return soi(h).concat(/^landing/.test(f) ? soiLan(h) : []).map((x) => `${f}: ${x}`); });
  /* Nút Học thử trên thanh đầu trang, chân trang (anh 31/12/2026): đủ ở trang chủ, trang kỳ thi, trang chính sách; tới đúng <Địa chỉ app học>/hoc-thu/. Để trống chữ ở Quản trị web thì cả ba chỗ cùng ẩn */
  const C = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/noi-dung.json'), 'utf8')), app = String(C.settings.appUrl).replace(/\/?$/, '/') + 'hoc-thu/', L = C.launch || {}, can = (C.nav.trial != null && !String(C.nav.trial).trim()) || (L.on !== false && L.note) ? 0 : 3;
  for (const f of T.filter((x) => !/^landing/.test(x)).concat('chinh-sach-bao-mat/index.html')) { const h = fs.readFileSync(path.join(ROOT, f), 'utf8'), n = [...h.matchAll(/<a [^>]*href="([^"]*hoc-thu[^"]*)"[^>]*>/g)].filter((m) => m[1].split('?')[0] === app && /target="_blank"/.test(m[0]) && /data-track="app"/.test(m[0])).length; const du = can && /^chinh-sach/.test(f) ? 2 : can && can + 1; if (n !== du) loi.push(`${f}: Học thử ở tầng trên, tầng dưới (máy tính là nút, điện thoại là mục cuối hàng; trang chính sách không có tầng dưới), chân trang phải đủ ${du} chỗ, đang ${n}`); }
  if (loi.length) fail++; log((loi.length ? 'LỖI  ' : 'ok   ') + `${T.length} trang không có nút mời học thử giữa trang; menu, chân trang có Học thử tới đúng app` + (loi.length ? ': ' + loi.slice(0, 8).join(' | ') : ''));
  return { fail };
}
module.exports = { run };
if (require.main === module) process.exit(run().fail ? 1 : 0);
