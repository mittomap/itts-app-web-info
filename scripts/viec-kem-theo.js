/* Gợi ý việc kèm theo từ những file vừa đổi (so với origin/main), theo docs/checklist-dong-bo.md.
   Chạy trước khi báo xong: node scripts/viec-kem-theo.js   (hoặc node scripts/viec-kem-theo.js <commit gốc>)
   Chỉ là lời nhắc: vẫn đọc bảng trong docs/checklist-dong-bo.md. */
const { execSync } = require('child_process');
const base = process.argv[2] || (() => { try { return execSync('git merge-base HEAD origin/main', { encoding: 'utf8' }).trim(); } catch (e) { return 'HEAD~1'; } })();
const GEN = /^(index\.html|404\.html|sitemap\.xml|robots\.txt|vstep\/|aptis\/|toeic\/|(chinh-sach|dieu-khoan|thong-tin-doanh-nghiep)[\w-]*\/|landing\/|quan-tri\/|src\/app-data\.json|src\/sitemap-ngay\.json|assets\/img\/(app|og-|up)\/?|assets\/video\/|assets\/admin\/admin\.css)/;
const files = execSync(`git diff --name-only ${base}`, { encoding: 'utf8' }).split('\n').concat(execSync('git ls-files -o --exclude-standard', { encoding: 'utf8' }).split('\n')).filter(Boolean).filter((f) => !GEN.test(f));
const RULES = [
  [/^src\/noi-dung\.json$|^scripts\/render\.js$/, 'Nội dung / bố cục trang: SEO + khung chia sẻ (seoTitle, seoDesc, shareTitle ≤ 60, shareDesc ≤ 110, ogH/ogSub/ogShot), ảnh og dựng lại, sau khi đăng: Facebook Sharing Debugger (Scrape Again) + xem trước Zalo; giọng văn docs/giong-van.md; ô sửa trong Quản trị web'],
  [/landing/i, 'Landing: noindex, ảnh og-lan riêng, UTM trong quảng cáo / bài fanpage, docs/landing-quang-cao.md'],
  [/^assets\/js\/site\.js$|^scripts\/render\.js$/, 'Nút / form / popup: data-track, EVN trong site.js, src/do-luong.json (GTM tự xuất bản khi đẩy main), docs/do-luong.md; kiem-tra-do-luong.js'],
  [/^assets\/admin\//, 'Quản trị web: ô sửa, IMGS/IMG_NAME nếu thêm ảnh, kiem-tra.js (khung xem trước, kiểu dáng)'],
  [/^server\//, 'Máy chủ: api-test.js trên Postgres trống, bảng mới tiền tố web_ + LEAK trong dong-goi.js, README "Máy chủ API", docs/bao-mat.md'],
  [/^scripts\/(sync-from-app|record-clips|og-image)\.js$/, 'Đồng bộ từ app: chạy lại với ../itts-appweb, xem ảnh assets/img/app/ và og-*.jpg tận mắt'],
  [/^\.github\/workflows\//, 'Workflow: phút Actions (docs/bao-tri.md mục 8), không in bí mật (repo công khai), docs/luong/dong-bo-app.md'],
  [/^vercel\.json$/, 'vercel.json: CSP, chuyển hướng www, curl -sI trang thật sau khi đăng'],
];
const hit = new Map();
for (const f of files) for (const [re, msg] of RULES) if (re.test(f)) { if (!hit.has(msg)) hit.set(msg, []); hit.get(msg).push(f); }
console.log(`${files.length} file nguồn đổi so với ${base.slice(0, 8)}.\nLuôn làm: kéo main, build.js, kiem-tra.js (gồm kiem-tra-seo.js), commit cả file sinh ra, đẩy main, README / docs (liệt kê file docs đã sửa).`);
if (files.some((f) => /^(scripts\/[^/]+\.js|assets\/admin\/[^/]+|\.github\/workflows\/[^/]+)$/.test(f) && !/docs\//.test(f)) && !files.some((f) => /^(docs\/(00|luong\/)|CLAUDE\.md)/.test(f))) console.log('! Có file script / workflow / admin đổi: nếu là file mới hoặc đổi vai trò thì sửa file luồng trong docs/luong/ (docs/00, CLAUDE.md nếu đổi luồng, file chung).');
for (const [msg, fs] of hit) console.log('- ' + msg + '\n    (' + fs.slice(0, 4).join(', ') + (fs.length > 4 ? ', …' : '') + ')');
require('./so-do-test.js').doi(process.argv[2]);
console.log('Liên hệ / giá / thương hiệu / bài fanpage: node scripts/kiem-tra-fanpage.js. Bảng đầy đủ: docs/checklist-dong-bo.md');
