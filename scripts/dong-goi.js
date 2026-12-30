#!/usr/bin/env node
/* Gói bản đăng web (chạy sau scripts/build.js):
     node scripts/dong-goi.js public          bản cho Vercel (vercel.json gọi) + gói trang quản trị cho máy chủ (server/_admin)
     node scripts/dong-goi.js _site --pages   bản dự phòng GitHub Pages (thêm .nojekyll, CNAME)
   - Chỉ chép các trang công khai. KHÔNG chép trang quản trị (quan-tri/, assets/admin/): trên Vercel máy chủ trả trang quản trị
     ở đường dẫn bí mật (server/app.js), GitHub Pages không có trang quản trị.
   - Thu gọn HTML, CSS, JS: bỏ chú thích và khoảng trắng. Chú thích trong mã nguồn (repo) giữ nguyên cho dev đọc;
     bản người xem nhận về không lộ ghi chú vận hành, tên bảng, đường dẫn nội bộ.
   - Cuối cùng soát lại bản đã gói: còn chú thích, còn đường dẫn quản trị hay chữ nội bộ thì báo lỗi, dừng đăng. */
const fs = require('fs');
const path = require('path');
const { minify: minJs } = require('terser');
const { minify: minHtml } = require('html-minifier-terser');
const CleanCSS = require('clean-css');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(ROOT, process.argv[2] || 'public');
const PAGES = process.argv.includes('--pages');
const PUBLIC = ['index.html', '404.html', 'robots.txt', 'sitemap.xml', 'assets', 'vstep', 'aptis', 'toeic', ...require('./chinh-sach-ds.js').slugs(), 'landing', require('./tai-tro-dung.js').slugOf(JSON.parse(fs.readFileSync(path.join(ROOT, 'src/noi-dung.json'), 'utf8')))].filter((p) => !/^(vstep|aptis|toeic)$/.test(p) || fs.existsSync(path.join(ROOT, p))); /* kỳ thi app đang ẩn thì không có trang */
const ADMIN_OUT = path.join(ROOT, 'server', '_admin');

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);

async function minFile(f) {
  const ext = path.extname(f), src = fs.readFileSync(f, 'utf8');
  if (ext === '.js') {
    if (/^window\.ITTS_WEB=/.test(src)) return src; /* dữ liệu, không có chú thích */
    const r = await minJs(src, { compress: { passes: 2 }, mangle: true, format: { comments: false } });
    return r.code + '\n';
  }
  if (ext === '.css') {
    const r = new CleanCSS({ level: 1 }).minify(src);
    if (r.errors.length) throw new Error(f + ': ' + r.errors.join('; '));
    return r.styles + '\n';
  }
  if (ext === '.html') {
    return minHtml(src, {
      removeComments: true, collapseWhitespace: true, conservativeCollapse: true, minifyCSS: { level: 1 },
      minifyJS: { format: { comments: false } }, keepClosingSlash: true, decodeEntities: false
    });
  }
  return null;
}

/* Soát bản đã gói: không còn chú thích JS/CSS/HTML, không có chữ nội bộ */
const LEAK = [/\/quan-tri\//, /web_(users|sessions|leads|settings|login_fails|content|admin_log|tt_)/, /URL_DATABASE|VERCEL_TOKEN|ADMIN_PATH|GH_DISPATCH_TOKEN/, /itts-web-token/];
function audit(f, txt) {
  const out = [];
  const ext = path.extname(f);
  if (ext === '.html' && /<!--(?!\s*\[if)/.test(txt)) out.push('còn chú thích <!-- -->');
  if ((ext === '.js' || ext === '.css') && /\/\*(?![!@])/.test(txt.replace(/(["'`])(?:\\.|(?!\1)[^\\])*\1/g, '""'))) out.push('còn chú thích /* */');
  LEAK.forEach((re) => { if (re.test(txt)) out.push('lộ ' + re); });
  return out;
}

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  for (const p of PUBLIC) fs.cpSync(path.join(ROOT, p), path.join(OUT, p), { recursive: true, filter: (s) => !/\.html\.txt$/.test(s) /* bản chữ lưu tay khi audit, không đăng: Google đọc được mà không có noindex */ });
  if (!PAGES) for (const d of ['ban-duyet', 'ban-gia']) fs.cpSync(path.join(ROOT, d), path.join(OUT, d), { recursive: true }); /* trang chỉ người có link xem, nội dung mã hóa; bản dự phòng không đăng */
  fs.rmSync(path.join(OUT, 'assets', 'admin'), { recursive: true, force: true });
  if (PAGES) { fs.writeFileSync(path.join(OUT, '.nojekyll'), ''); if (fs.existsSync(path.join(ROOT, 'CNAME'))) fs.copyFileSync(path.join(ROOT, 'CNAME'), path.join(OUT, 'CNAME')); }

  let before = 0, after = 0; const bad = [];
  for (const f of walk(OUT)) {
    const m = await minFile(f); if (m === null) continue;
    before += fs.statSync(f).size; fs.writeFileSync(f, m); after += Buffer.byteLength(m);
    audit(f, m).forEach((x) => bad.push(path.relative(OUT, f) + ': ' + x));
  }
  console.log(`Gói ${path.relative(ROOT, OUT)}/: HTML, CSS, JS từ ${Math.round(before / 1024)} KB còn ${Math.round(after / 1024)} KB`);

  /* Gói trang quản trị cho máy chủ (chỉ bản Vercel): server/_admin, máy chủ đọc thư mục này trước quan-tri/ */
  if (!PAGES) {
    fs.rmSync(ADMIN_OUT, { recursive: true, force: true }); fs.mkdirSync(ADMIN_OUT, { recursive: true });
    for (const n of fs.readdirSync(path.join(ROOT, 'quan-tri'))) {
      const src = path.join(ROOT, 'quan-tri', n), dst = path.join(ADMIN_OUT, n);
      const m = await minFile(src); fs.writeFileSync(dst, m === null ? fs.readFileSync(src) : m);
    }
    console.log('Gói trang quản trị: server/_admin/');
  }
  if (bad.length) { console.error('Bản gói còn lộ thông tin nội bộ:\n  ' + bad.join('\n  ')); process.exit(1); }
})().catch((e) => { console.error('Lỗi gói bản đăng:', e.message); process.exit(1); });
