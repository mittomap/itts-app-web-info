/* Kiểm 7 trang chính sách (docs/chinh-sach.md): đủ trang, đủ đường dẫn ở vercel.json, chân trang mọi trang dẫn tới, không còn biến trống,
   số tiền và tài khoản lấy từ app, chỗ app phải có đủ (hợp đồng, ô đồng ý, 3 thiết bị). Chạy sau build.js; kiem-tra.js tự gọi.
   node scripts/kiem-tra-chinh-sach.js [../itts-appweb] */
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const doc = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const tien = (n) => Number(n).toLocaleString('de-DE') + 'đ';
function run(log, app) {
  let fail = 0; const ok = (d, m, c) => { if (d) return; fail++; log(`✗ Chính sách: ${m}${c ? ' → ' + String(c).slice(0, 200) : ''}`); };
  const P = require('./chinh-sach-ds.js').doc(), D = JSON.parse(doc('src/app-data.json')), v = JSON.parse(doc('vercel.json')), vs = JSON.stringify(v), chu = {};
  const thieu = ['thong-tin-doanh-nghiep', 'dieu-khoan-su-dung', 'chinh-sach-bao-mat', 'chinh-sach-thanh-toan', 'chinh-sach-cung-cap-dich-vu', 'chinh-sach-hoan-tien', 'chinh-sach-giai-quyet-khieu-nai'].filter((s) => !P.list.some((x) => x.slug === s));
  ok(!thieu.length, 'thiếu trang (app và hợp đồng dẫn tới)', thieu);
  P.list.forEach((x) => { const f = x.slug + '/index.html'; if (!fs.existsSync(path.join(ROOT, f))) return ok(0, 'chưa dựng ' + f);
    const h = doc(f), m = (h.match(/<main[\s\S]*<\/main>/) || [''])[0]; chu[x.slug] = m.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
    ok(m.length > 1500, x.slug + ' quá ngắn', m.length); ok(!/\{\w+\}|undefined|NaN/.test(chu[x.slug]), x.slug + ' còn biến trống', (chu[x.slug].match(/.{30}(\{\w+\}|undefined|NaN).{20}/) || [])[0]);
    ok(!/nội bộ|\[cần|TODO/i.test(chu[x.slug]), x.slug + ' còn ghi chú làm việc'); ok(vs.includes(x.slug), 'vercel.json chưa có ' + x.slug); });
  ['index.html', 'vstep/index.html', 'aptis/index.html', 'landing/v1/index.html'].filter((f) => fs.existsSync(path.join(ROOT, f))).forEach((f) => { const h = doc(f); P.list.forEach((x) => ok(h.includes(x.slug + '/"'), `${f}: chân trang thiếu link ${x.slug}`)); });
  /* Con số theo app */
  const B1 = ((D.ban || {}).tutor || {}).rows.find((r) => r.exam === 'VSTEP' && r.goal === 'B1') || {}, h = chu['chinh-sach-hoan-tien'] || '';
  ok(h.includes(tien(B1.p1)) && h.includes(tien(B1.p10)) && h.includes(tien(B1.p10 - 3 * B1.p1)), 'ví dụ hoàn 1-1 khác giá trên app', [B1.p1, B1.p10]);
  ok(D.pay && D.pay.accountNo && (chu['chinh-sach-thanh-toan'] || '').includes(D.pay.accountNo) && chu['chinh-sach-thanh-toan'].includes(D.pay.bankName), 'tài khoản nhận tiền khác app');
  /* Hợp đồng trong app đọc hai file này */
  const J = JSON.parse(doc('assets/data/chinh-sach.json')); ok(J.pages.length === P.list.length && J.pages.every((p) => p.html.length > 500), 'chinh-sach.json thiếu nội dung');
  ok(J.versions.includes(J.date) && J.versions.every((n) => fs.existsSync(path.join(ROOT, `assets/data/chinh-sach-${n}.json`))), 'thiếu file của một bản đã ban hành', J.versions);
  ok(/includeFiles[^\n]*chinh-sach-ds\.js/.test(doc('vercel.json')), 'máy chủ /api thiếu scripts/chinh-sach-ds.js');
  /* Điều chính sách hứa thì app phải có (repo app đặt cạnh) */
  const A = app && fs.existsSync(path.join(app, 'src/js/hop-dong.js')) ? (f) => fs.readFileSync(path.join(app, f), 'utf8') : null;
  if (A) {
    const S = A('src/js/data/settings.js');
    ok(/coAgree: '[^']*\{dieukhoan\}[^']*\{hoantien\}[^']*18 tuổi/.test(S), 'app: ô đồng ý khi mua (coAgree)'); ok(/signupPrivacy: '[^']*\{dieukhoan\}[^']*\{baomat\}[^']*16 tuổi/.test(S), 'app: dòng đồng ý khi tạo tài khoản (signupPrivacy)');
    ok(/dsT: 'Đổi, bảo lưu, dừng gói'/.test(S) && P.list.some((x) => x.body.includes('Đổi, bảo lưu, dừng gói')), 'app: nút Đổi, bảo lưu, dừng gói phải đúng tên chính sách gọi');
    ok(/slice\(-3\)/.test(A('scripts/apps-script/tk.gs')) && /slice\(-3\)/.test(A('next/lib/may-chu/tai-khoan.ts')), 'app: giới hạn 3 thiết bị ở cả hai máy chủ');
    P.list.filter((x) => x.slug !== 'chinh-sach-bao-mat').forEach((x) => ok(A('src/js/hop-dong.js').includes(x.slug), 'app: hợp đồng thiếu phần ' + x.slug));
    ok(!/không hoàn lại/i.test(S), 'app còn câu "Học phí không hoàn lại"');
  }
  if (!fail) log(`✓ Chính sách: ${P.list.length} trang, hiệu lực ${P.date}, khớp giá và tài khoản trên app${A ? ', app có đủ chỗ chính sách nói tới' : ''}`);
  return { fail };
}
module.exports = { run };
if (require.main === module) process.exit(run(console.log, path.resolve(process.argv[2] || path.join(ROOT, '../itts-appweb'))).fail ? 1 : 0);
