#!/usr/bin/env node
/* Bản đồ tri thức (docs/00-so-do-tri-thuc.md, docs/luong/, CLAUDE.md) có theo kịp code không. Đọc file, không mở trình duyệt, dưới 2 giây.
   File này có ở cả hai repo (itts-appweb, itts-app-web-info), giống hệt nhau: sửa một bên thì chép sang bên kia.

     node scripts/so-do-test.js              bản đồ trỏ tới file không còn, hoặc có file, trang mới mà bản đồ và file luồng đều không nhắc: FAIL
                                             bảng "đổi cái này thì xem những nơi này" có file nguồn chưa thuộc hàng nào, có bài kiểm không ai gọi: FAIL
                                             link trong docs tới file không còn, "docs/NN mục X" trỏ tới mục không còn: FAIL
                                             trang mới chưa có trong sơ đồ trang docs/so-do-trang.md: FAIL
     node scripts/so-do-test.js --doi [mốc]  thêm: file mình vừa đổi (so với origin/main) thuộc file luồng nào, hàng nào của bảng, file luồng nào chưa sửa

   Ai gọi: dong-bo-test.js (app), kiem-tra-dong-bo.js (web), và việc "Bản đồ tri thức" trong workflow: hỏng thì commit mang dấu ✗, không chặn đưa bản mới lên mạng.
   File nào thuộc hàng nào: scripts/so-do-hang.js (mỗi repo một bản riêng).
   Bị báo thiếu thì viết một dòng "file này lo việc gì" vào file luồng hợp nhất. File phụ thật sự không cần ai tìm thì thêm vào `bo` kèm lý do. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const git = (...a) => { try { return execFileSync('git', ['-C', ROOT, '-c', 'core.quotepath=off', ...a], { encoding: 'utf8', maxBuffer: 1 << 27, stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(Boolean); } catch (e) { return []; } };
const APP = fs.existsSync(path.join(ROOT, 'src/js/app.js'));

/* tung: từng file phải được nhắc tên (nhắc dạng gom `soan-*.tsx`, `sessions-aptis-{a2,b2}.js` cũng tính). thuMuc: nhắc tên thư mục là đủ.
   docs: chỗ được tính là "đã nhắc" ngoài CLAUDE.md, docs/00, docs/luong. bo: không cần nhắc */
const CH = APP ? {
  tung: [/^src\/js\/[^/]+\.js$/, /^src\/js\/(views|data)\/[^/]+\.js$/, /^src\/admin\/[^/]+$/, /^src\/css\/[^/]+$/, /^scripts\/[^/]+\.(js|sh|py)$/, /^scripts\/apps-script\/[^/]+$/, /^next\/man\/quan-tri\/[^/]+$/, /^next\/scripts\/[^/]+$/, /^next\/lib\/([^/]+|may-chu\/[^/]+)\.ts$/, /^\.github\/workflows\/[^/]+$/],
  thuMuc: [/^src\//, /^scripts\/(?!fixtures)/, /^next\//, /^test\//],
  docs: ['docs/03-mo-ta-van-hanh.md'],
  bo: [/__pycache__/, /^src\/js\/man-(react|sau)\.js$|^src\/js\/react-nen\.js$/, /^next\/(public|node_modules)\//]
} : {
  tung: [/^scripts\/[^/]+\.(js|gs)$/, /^server\/[^/]+\.js$/, /^src\/[^/]+\.json$/, /^assets\/(js|css|admin|tai-tro)\/[^/]+$/, /^\.github\/workflows\/[^/]+$/, /^api\//],
  thuMuc: [/^server\//, /^scripts\//, /^video\//],
  docs: ['README.md', 'docs/video.md'],
  bo: [/^assets\/tai-tro\/app\.css$/]
};

/* Repo kia đặt cạnh thì soi thêm được chỗ nhắc sang bên đó */
const KIA = path.join(ROOT, APP ? '../itts-app-web-info' : '../itts-appweb'), coKia = () => fs.existsSync(path.join(KIA, 'docs/luong'));
const LUONG = ['CLAUDE.md', 'docs/00-so-do-tri-thuc.md', ...fs.readdirSync(path.join(ROOT, 'docs/luong')).filter((f) => /\.md$/.test(f)).map((f) => 'docs/luong/' + f)];
const doc = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

/* Mọi tên file, thư mục viết trong một đoạn tài liệu. {a,b} được bung ra; * thành mẫu */
const tenTrong = (s) => {
  const chu = new Set(), mau = [], thu = new Set();
  const bung = (x) => { const m = x.match(/^(.*?)\{([^{}]*,[^{}]*)\}(.*)$/); return m ? m[2].split(',').flatMap((y) => bung(m[1] + y.trim() + m[3])) : [x]; };
  for (const m of s.matchAll(/[\w.\-/{},*\[\]]+/g)) for (let t of bung(m[0].replace(/^[.,]+(?=\w)|[.,]+$/g, ''))) {
    if (!t) continue;
    if (/\/\*?$/.test(t)) thu.add(t.replace(/\/\*?$/, '')); else if (/\/\*\.\w+$/.test(t)) thu.add(t.replace(/\/\*\.\w+$/, ''));
    if (/\*/.test(t) && /\.\w+$/.test(t)) { const b = t.split('/').pop(); if (/^\*?\.\w+$|^\*$/.test(b)) continue; mau.push(new RegExp('^' + b.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[\\w-]*') + '$')); }
    else chu.add(t.split('/').pop());
  }
  return { chu, mau, thu, s };
};
/* File trùng tên với file khác (views/mentor.js, src/admin/homework.js...) thì phải nhắc kèm thư mục cha. next/lib/may-chu nhắc tên không đuôi trong dấu ` cũng tính */
let TRUNG = null;
const trungTen = (b) => { if (!TRUNG) { TRUNG = {}; dsFile().filter((f) => CH.tung.some((r) => r.test(f))).forEach((f) => { const x = path.basename(f); TRUNG[x] = (TRUNG[x] || 0) + 1; }); } return TRUNG[b] > 1; };
const coFile = (T, f) => { const b = path.basename(f), cha = path.basename(path.dirname(f));
  if (T.mau.some((r) => r.test(b)) || (/may-chu\/[^/]+\.ts$/.test(f) && T.s.includes('`' + b.replace(/\.ts$/, '') + '`'))) return true;
  return T.chu.has(b) && (!trungTen(b) || T.s.includes(cha + '/' + b)); };
const coThu = (T, d) => [...T.thu].some((t) => t === d || d.endsWith('/' + t));

/* File đang có: đã vào git và file mới chưa add; bỏ file vừa xóa */
const dsFile = () => [...new Set([...git('ls-files'), ...git('ls-files', '-o', '--exclude-standard')])].filter((f) => fs.existsSync(path.join(ROOT, f)));

function kiem() {
  const T = tenTrong([...LUONG, ...CH.docs].map(doc).join('\n')), files = dsFile().filter((f) => !CH.bo.some((r) => r.test(f)));
  const thieu = files.filter((f) => CH.tung.some((r) => r.test(f)) && !coFile(T, f)), daXet = new Set();
  /* Thư mục: được nhắc tên, hoặc có file bên trong được nhắc, hoặc thư mục cha đã nhắc và chỉ nằm sâu hơn một nấc */
  files.filter((f) => CH.thuMuc.some((r) => r.test(f)) && !CH.tung.some((r) => r.test(f))).forEach((f) => { const d = path.dirname(f); if (daXet.has(d)) return; daXet.add(d);
    if (!coThu(T, d) && !(path.dirname(d) !== '.' && !/^(next\/man|scripts|src|next)$/.test(path.dirname(d)) && coThu(T, path.dirname(d))) && !files.some((x) => path.dirname(x) === d && coFile(T, x))) thieu.push(d + '/ (cả thư mục)'); });

  /* Trang mới. App: địa chỉ khai ở app.js. Web: thư mục có index.html */
  const chuDoc = [...LUONG, ...CH.docs].map(doc).join('\n'), trang = [];
  if (APP) { const s = doc('src/js/app.js'), a = s.slice(s.indexOf('const routes = ['), s.indexOf('let lastRi')); for (const m of a.matchAll(/\[\/\^#\\\/([a-z][a-z-]+)/g)) if (!new RegExp(`#/${m[1]}(?![\\w-])`).test(chuDoc)) trang.push('trang #/' + m[1]);
    const n = Math.max(0, ...files.map((f) => +(f.match(/^next\/bang\/(\d+)_/) || [])[1] || 0)); if (n && !new RegExp(`phiên bản ${n}(?!\\d)`).test(doc('docs/luong/next-postgres.md'))) trang.push(`database phiên bản ${n} (next/bang/): docs/luong/next-postgres.md chưa nhắc`); }
  else files.filter((f) => /^[\w-]+\/index\.html$/.test(f)).map(path.dirname).forEach((d) => { if (!new RegExp(`/?${d}/`).test(chuDoc)) trang.push('trang /' + d + '/'); });

  /* Bản đồ, file luồng trỏ tới file không còn. Tìm theo tên trong cả hai repo khi đặt cạnh nhau; không có repo kia thì bỏ qua dòng nói tới repo kia */
    const ten = new Set([...files, ...dsFile(), ...(coKia() ? execFileSync('git', ['-C', KIA, 'ls-files'], { encoding: 'utf8', maxBuffer: 1 << 27 }).split('\n') : [])].map((f) => path.basename(f)));
  const mat = [];
  LUONG.forEach((f) => { const s = doc(f).replace(/~~.*?~~/g, ''); s.split('\n').forEach((l, i) => {
    if (/đã (xóa|bỏ|gỡ|đổi)|không còn|trước đây|thay (bằng|bộ cũ)|SINH RA|sinh ra|\/mnt\/project-files|thì xóa|kho file dự án/i.test(l) || (!coKia() && (APP ? /\bweb\b/i : /\bapp\b/i).test(l))) return;
    for (const m of l.matchAll(/`((?:[\w.-]+\/)*[\w-]+\.(?:js|ts|tsx|mjs|cjs|md|css|html|yml|sh|py|gs|json|sql))`/g)) if (!ten.has(path.basename(m[1])) && !(/^(index|admin|mentor|404|dev)\.html$/.test(m[1])) /* trang bản tĩnh do scripts/khung.js dựng, không nằm trong git; repo web cũng nhắc tên */ && !/^(00N|NNN)_/.test(path.basename(m[1]))) mat.push(`${f}:${i + 1} ${m[1]}`); }); });
  /* Hàm A.ten viết trong bản đồ phải còn trong mã app; bảng trong docs/00 phải đủ ô */
  if (APP) { const ma = files.filter((f) => /^(src|next\/(man|lib|khach)|scripts\/apps-script)\//.test(f) && /\.(js|ts|tsx|gs)$/.test(f) && !/data\/(sessions-|mock-|chu-cu)|man-qt/.test(f)).map(doc).join('\n'), con = new Set(ma.match(/[A-Za-z_$][\w$]*/g));
    LUONG.forEach((f) => doc(f).split('\n').forEach((l, i) => { if (/đã (xóa|bỏ|gỡ)|không còn|trước đây/i.test(l)) return; for (const m of l.matchAll(/`A\.([A-Za-z]\w{2,})/g)) if (!con.has(m[1])) mat.push(`${f}:${i + 1} A.${m[1]} (không còn trong mã)`); })); }
  { let n = 0; doc('docs/00-so-do-tri-thuc.md').split('\n').forEach((l, i) => { if (!/^\|/.test(l)) { n = 0; return; } const o = l.split(/(?<!\\)\|/).length; if (!n) n = o; else if (o !== n) mat.push(`docs/00-so-do-tri-thuc.md:${i + 1} hàng này thừa hoặc thiếu ô, bảng bị vỡ`); }); }
  return { thieu: [...thieu, ...trang], mat: [...new Set(mat)] };
}

/* Liên kết trong docs: link markdown tới file không còn; "docs/NN mục X" trỏ tới mục không còn (đọc cả chú thích trong mã). Mục = tiêu đề đánh số, hoặc dòng đánh số trong bảng.
   Chữ trong dấu ` là ví dụ, bỏ qua. Nói tới repo kia mà repo kia không đặt cạnh thì bỏ qua. */
function lienKet() {
  const mucCua = (goc) => { const r = {}, d = path.join(goc, 'docs'); fs.readdirSync(d).forEach((f) => { const m = f.match(/^(\d\d)-.*\.md$/); if (!m) return; const s = fs.readFileSync(path.join(d, f), 'utf8'), S = r[m[1]] = r[m[1]] || new Set();
    for (const x of s.matchAll(/^(?:#{2,4} +|\| *(?:\*\*)?)(?:mục )?(\d+[a-z]?\d?)(?=[.):\s*|])/gim)) S.add(x[1]); }); return r; };
  const M = mucCua(ROOT), K = coKia() ? mucCua(KIA) : null, sai = [], files = dsFile().filter((f) => !CH.bo.some((r) => r.test(f)));
  const muc = (f, l, i) => { for (const m of l.matchAll(/docs\/(\d\d)(?:-[\w-]+)?(?:\.md)?`? *\(?mục (\d+[a-z]?)(?![\w/])/g)) { if (M[m[1]] && M[m[1]].has(m[2])) continue;
    const sangKia = !M[m[1]] || (APP ? /repo web|\[web\]/i : /repo app|\[app\]/i).test(l); if (sangKia && (!K || (K[m[1]] && K[m[1]].has(m[2])))) continue; sai.push(`${f}:${i + 1} ${m[0]} (không có mục này)`); } };
  files.filter((f) => /\.md$/.test(f)).forEach((f) => { let khoi = false; doc(f).split('\n').forEach((l, i) => { if (/^\s*```/.test(l)) khoi = !khoi; if (!khoi) for (const m of l.replace(/`[^`]*`/g, '').matchAll(/\]\((?!https?:|#|mailto:|\/)([^)\s]+)\)/g)) { const p = decodeURI(m[1].split('#')[0]); if (p && !/^cmsg_/.test(p) && !/^(\.\/)?(index|admin|mentor|dev|404)\.html$/.test(p) && !fs.existsSync(path.join(ROOT, path.dirname(f), p))) sai.push(`${f}:${i + 1} link ${m[1]} (không có file)`); } muc(f, l, i); }); });
  files.filter((f) => /^(src|scripts|next|server|assets\/(js|css|admin))\/.*\.(js|ts|tsx|css|sh|py|mjs|gs)$/.test(f) && !/data\/(sessions-|mock-)|man-(react|sau|qt)\.js|so-do-test/.test(f)).forEach((f) => { const s = doc(f); if (/docs\/\d\d/.test(s)) s.split('\n').forEach((l, i) => muc(f, l, i)); });
  return [...new Set(sai)];
}

/* Bảng "đổi cái này thì xem những nơi này" (docs/checklist-dong-bo.md): đủ hàng, file nào cũng có hàng, bài kiểm ở cột "Máy tự bắt" có nơi tự gọi */
const hangBang = () => ((doc('docs/checklist-dong-bo.md').match(/<!-- bang-doi-theo[\s\S]*?\/bang-doi-theo -->/) || [''])[0].match(/^\| \*\*.*$/gm) || []).map((l) => ({ ten: l.match(/\*\*(.+?)\*\*/)[1], cot: l.split(/(?<!\\)\|/).slice(1, -1).map((x) => x.trim()) }));
function bang() {
  const { HANG, NEN, XET } = require('./so-do-hang.js'), B = hangBang(), loi = [], ten = B.map((x) => x.ten);
  Object.keys(HANG).filter((x) => !ten.includes(x)).forEach((x) => loi.push(`so-do-hang.js có hàng "${x}" mà bảng không có`));
  if (APP) ten.filter((x) => !HANG[x]).forEach((x) => loi.push(`bảng có hàng "${x}" mà so-do-hang.js chưa nối file nào`));
  dsFile().filter((f) => XET.test(f) && !NEN.test(f) && !CH.bo.some((r) => r.test(f)) && !Object.values(HANG).some((r) => r.test(f))).forEach((f) => loi.push(`${f}: đổi file này thì phải xem những nơi nào? Thêm vào scripts/so-do-hang.js`));
  /* Bài kiểm của repo này phải có nơi tự gọi: smoke-test.js, kiem-tra.js hoặc workflow */
  const goi = [APP ? 'scripts/smoke-test.js' : 'scripts/kiem-tra.js', ...dsFile().filter((f) => /^\.github\/workflows\//.test(f))].map(doc).join('\n');
  B.forEach((h) => { for (const m of (h.cot[2] || '').matchAll(/`(?:scripts\/)?([\w-]+\.js)`/g)) if (/test|kiem-tra|e2e|tester/.test(m[1]) && m[1] !== 'kiem-tra-fanpage.js') {
    if (!fs.existsSync(path.join(ROOT, 'scripts', m[1]))) { if (coKia() && !fs.existsSync(path.join(KIA, 'scripts', m[1]))) loi.push(`hàng "${h.ten}": không có bài kiểm ${m[1]}`); }
    else if (!goi.includes(m[1].replace(/\.js$/, ''))) loi.push(`hàng "${h.ten}": ${m[1]} ghi là máy tự bắt mà không nơi nào tự gọi`); } });
  return loi;
}

/* File vừa đổi thuộc file luồng nào, để viết dòng "Bản đồ tri thức" trong báo cáo */
function doi(moc) {
  const base = moc || git('merge-base', 'HEAD', 'origin/main')[0] || 'HEAD~1', ds = [...new Set([...git('diff', '--name-only', base), ...git('ls-files', '-o', '--exclude-standard')])];
  const nguon = ds.filter((f) => [...CH.tung, ...CH.thuMuc].some((r) => r.test(f)) && !CH.bo.some((r) => r.test(f)) && !/(^|\/)[\w-]*test[\w-]*\.\w+$/.test(f)), L = LUONG.filter((f) => /luong\//.test(f)).map((f) => [f, tenTrong(doc(f))]), ra = {};
  nguon.forEach((f) => { L.filter(([, T]) => coFile(T, f)).forEach(([l]) => (ra[l] = ra[l] || []).push(path.basename(f))); });
  const chua = Object.entries(ra).filter(([l]) => !ds.includes(l));
  console.log(`Bản đồ tri thức: ${nguon.length} file nguồn đổi; đã sửa: ${ds.filter((f) => LUONG.includes(f)).join(', ') || 'chưa file nào'}`);
  chua.forEach(([l, f]) => console.log(`  chưa sửa ${l} (nhắc tới ${f.slice(0, 6).join(', ')}${f.length > 6 ? '…' : ''}): đọc lại dòng đó còn đúng không`));
  const H = require('./so-do-hang.js').HANG, trung = Object.entries(H).map(([t, r]) => [t, ds.filter((f) => r.test(f))]).filter(([, f]) => f.length), B = hangBang();
  if (trung.length) console.log('Bảng "đổi cái này thì xem những nơi này", các hàng đụng tới:');
  trung.forEach(([t, f]) => { const h = B.find((x) => x.ten === t); console.log(`  ${t} (${f.slice(0, 3).map((x) => path.basename(x)).join(', ')}${f.length > 3 ? '…' : ''})\n    xem: ${(h ? h.cot[1] : '').replace(/[*`]/g, '')}\n    tự rà: ${(h ? h.cot[3] : '').replace(/[*`]/g, '')}`); });
  if (nguon.length) console.log('  Báo cáo bắt buộc có dòng "Bản đồ tri thức: <đã sửa file nào>" hoặc "không cần sửa vì <lý do cụ thể>".');
}
/* Trang của app là next/app, main không giữ trang html (anh, 29/12/2026) */
const trangHtml = () => git('ls-files', '*.html').filter((f) => !/^(docs|scripts)\//.test(f) && fs.existsSync(path.join(ROOT, f)));
/* Sơ đồ trang (docs/so-do-trang.md, scripts/so-do-trang.js, mỗi repo một bản riêng): trang mới chưa có dòng, địa chỉ khai mà không ai nhắc, file dựng ra cũ hơn mã */
const soDoTrang = () => { if (!fs.existsSync(path.join(ROOT, 'scripts/so-do-trang.js'))) return []; try { return require('./so-do-trang.js').thieu(); } catch (e) { return ['scripts/so-do-trang.js không đọc được mã: ' + e.message]; } };
module.exports = { kiem, bang, doi, lienKet, soDoTrang };

if (require.main === module) {
  const k = kiem(), bg = bang(), lk = lienKet(), st = soDoTrang(), ht = fs.existsSync(path.join(ROOT, 'scripts/khung.js')) ? trangHtml() : [], in_ = (l) => l.map((x) => '\n       ' + x).join('');
  console.log((k.mat.length ? 'FAIL ' : 'ok   ') + 'bản đồ tri thức: mọi file được nhắc tới còn thật' + in_(k.mat));
  console.log((k.thieu.length ? 'FAIL ' : 'ok   ') + 'bản đồ tri thức: mọi file nguồn, trang đều có người nhắc (thiếu thì viết một dòng vào file luồng hợp nhất trong docs/luong/)' + in_(k.thieu));
  console.log((bg.length ? 'FAIL ' : 'ok   ') + 'bảng "đổi cái này thì xem những nơi này": file nguồn nào cũng thuộc một hàng, bài kiểm nào cũng có nơi tự gọi' + in_(bg));
  console.log((lk.length ? 'FAIL ' : 'ok   ') + 'liên kết trong docs: link nào cũng tới file có thật, "docs/NN mục X" nào cũng có mục đó' + in_(lk));
  console.log((ht.length ? 'FAIL ' : 'ok   ') + 'main không giữ trang html (trang là next/app, bản tĩnh do scripts/khung.js dựng); còn thì chạy build.sh hoặc git rm --cached' + in_(ht));
  console.log((st.length ? 'FAIL ' : 'ok   ') + 'sơ đồ trang (docs/so-do-trang.md): trang nào cũng có tên, ai xem, để làm gì' + in_(st));
  if (process.argv.includes('--doi')) doi(process.argv[process.argv.indexOf('--doi') + 1]);
  process.exit(k.thieu.length || k.mat.length || bg.length || ht.length || lk.length || st.length ? 1 : 0);
}
