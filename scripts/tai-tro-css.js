/* Lọc kiểu dáng của app (repo app src/css/app.css) lấy đúng phần trang tài trợ thành viên cần, ghi assets/tai-tro/app.css: nút, thẻ, ô nhập, hộp thoại... luôn giống app.
   Chạy trong sync-from-app.js, hoặc tay: node scripts/tai-tro-css.js ../itts-appweb
   Giữ một luật khi mọi lớp trong bộ chọn đều có dùng ở assets/tai-tro/*.js. Kiểu riêng của trang (afi-*, vc-*, tt-*) ở assets/tai-tro/trang.css, sửa tay. */
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..'), DIR = path.join(ROOT, 'assets/tai-tro');
function loc(app) {
  const src = path.join(app, 'src/css/app.css'); if (!fs.existsSync(src)) return console.warn('Không thấy ' + src);
  const js = fs.readdirSync(DIR).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(DIR, f), 'utf8')).join('\n'), words = new Set(js.match(/[A-Za-z][\w-]*/g)); ['er-t-amb', 'er-t-blu', 'er-t-grn', 'er-t-gray', 'mascot'].forEach((w) => words.add(w));
  const own = /\.(afi|vc)-/, css = fs.readFileSync(src, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), keys = new Set(), out = [];
  const okSel = (s) => !own.test(s) && !/\[data-(theme|bd|mau)|#(?!tt)/.test(s) && (s.match(/\.[A-Za-z][\w-]*/g) || []).every((c) => words.has(c.slice(1))) && (/\./.test(s) || /^(:root|html|body|\*|h[1-6]|p|a|button|input|select|textarea|img|svg|label|ul|ol|li|small|b|s|summary|details|:focus|::)/.test(s.trim()));
  const splitSel = (s) => { const L = []; let d = 0, b = ''; for (const ch of s) { if (ch === '(' || ch === '[') d++; if (ch === ')' || ch === ']') d--; if (ch === ',' && !d) { L.push(b); b = ''; } else b += ch; } return L.concat(b); };
  const walk = (t) => { const L = []; let i = 0; while (i < t.length) { const o = t.indexOf('{', i); if (o < 0) break; const semi = t.lastIndexOf(';', o), head = t.slice(Math.max(i, semi >= i ? semi + 1 : i), o).trim(); let d = 1, j = o + 1; for (; j < t.length && d; j++) { if (t[j] === '{') d++; if (t[j] === '}') d--; } const body = t.slice(o + 1, j - 1); i = j;
    if (/^@(media|supports)/.test(head)) { if (/prefers-color-scheme|print/.test(head)) continue; const inn = walk(body); if (inn) L.push(head + '{' + inn + '}'); } else if (/^@keyframes/.test(head)) keys.add([head.split(/\s+/)[1], head + '{' + body.trim() + '}']); else if (head[0] === '@') continue;
    else { const S = splitSel(head).filter(okSel); if (S.length) L.push(S.map((x) => x.trim()).join(',') + '{' + body.trim().replace(/\s*\n\s*/g, '') + '}'); } } return L.join('\n'); };
  const main = walk(css); [...keys].forEach(([n, k]) => { if (new RegExp('[\\s:,]' + n + '(?![\\w-])').test(main)) out.push(k); });
  fs.writeFileSync(path.join(DIR, 'app.css'), '/* FILE SINH RA từ app.css của app (scripts/tai-tro-css.js), không sửa tay */\n' + main + '\n' + out.join('\n') + '\n'); console.log('assets/tai-tro/app.css:', Math.round(main.length / 1024), 'KB');
}
/* Phần Quản trị web cần (hộp thoại, voucher, nhãn, chia trang, nút chờ), lấy từ hai file kiểu của trang tài trợ: build.js ghép vào quan-tri/trang.css */
function quanTri() {
  const t = ['app.css', 'trang.css'].map((f) => fs.readFileSync(path.join(DIR, f), 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, ''), need = /\.(dlg|btn|b-[ro]|tag|er-t|pgr|vc-|tt-ts|is-busy|is-spin|field|muted)|#tt-toast|^@keyframes/, out = [];
  for (let i = 0; i < t.length;) { const o = t.indexOf('{', i); if (o < 0) break; let d = 1, j = o + 1; for (; j < t.length && d; j++) { if (t[j] === '{') d++; if (t[j] === '}') d--; } const head = t.slice(i, o).trim(), all = t.slice(i, j).trim(); i = j; if (need.test(/^@media/.test(head) ? all : head) && !/^\.tt(?![-\w])/.test(head)) out.push(all); }
  return ':root{--blu:#1D4ED8;--bluT:#E8F0FE;--ac:var(--red);--acD:var(--redD);--acT:var(--redT);--acI:var(--redI)}\n' + out.join('\n');
}
module.exports = loc; module.exports.quanTri = quanTri; if (require.main === module) loc(path.resolve(process.argv[2] || path.join(ROOT, '../itts-appweb')));
