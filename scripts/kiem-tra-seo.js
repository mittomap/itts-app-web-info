/* Kiểm SEO, khung chia sẻ link và liên hệ trên các trang ĐÃ DỰNG (chạy sau node scripts/build.js, không cần trình duyệt).
   Vì sao có file này (17/12/2026): đổi nội dung trang, landing mà quên kiểm lại tiêu đề, mô tả, ảnh chia sẻ, canonical,
   sitemap là chuyện anh phải nhắc. Giờ máy kiểm, docs/checklist-dong-bo.md chỉ còn phần phải xem tận mắt.
   Kiểm từng trang công khai, landing, 404:
   - có title, description, og:title/description/url/image/image:alt, twitter:card/title/image; og:url = canonical;
   - canonical đúng tên miền (CNAME) + đường dẫn trang; trang chính index (hoặc noindex khi công tắc Cho Google hiện web tắt), landing và 404 noindex, 404 không canonical;
   - ảnh chia sẻ có thật, JPEG 1200 × 630, ?v= khớp nội dung file (ảnh dựng lại mà trang chưa dựng lại là lệch), landing dùng ảnh riêng og-lan-<đường dẫn>;
   - đúng một h1, JSON-LD đọc được;
   - sitemap.xml gồm đúng các trang chính (trừ landing, 404, SITEMAP_SKIP), cả lúc đang chặn Google, file của mỗi dòng có thật;
   - số điện thoại, Zalo, email trên trang (link tel:, zalo.me, mailto:, schema telephone, số viết trong chữ) khớp liên hệ trong app (src/app-data.json contact).
   - mọi nút liên hệ (tel:, Zalo, Messenger) và mở app có data-track hoặc data-pop để GTM, GA4 đếm được (docs/do-luong.md).
   CẢNH BÁO (không làm hỏng lần chạy): độ dài tiêu đề, mô tả ngoài khoảng nên dùng, tiêu đề chia sẻ trùng giữa các trang.
   Chạy riêng: node scripts/kiem-tra-seo.js (thoát mã 1 khi có lỗi). kiem-tra.js gọi file này đầu tiên. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..');

function run(log) {
  let fail = 0, warn = 0;
  const check = (ok, msg) => { log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) fail++; };
  /* Gộp main sót dấu xung đột trong file dữ liệu (24/12/2026: src/anh-chup.json hỏng mà không bài nào báo) */
  { const hong = fs.readdirSync(path.join(ROOT, 'src')).filter((f) => f.endsWith('.json')).filter((f) => { try { JSON.parse(fs.readFileSync(path.join(ROOT, 'src', f), 'utf8')); return false; } catch (e) { return true; } }); check(!hong.length, 'mọi file src/*.json đọc được' + (hong.length ? ': hỏng ' + hong.join(', ') : '')); }
  const note = (msg) => { log('CẢNH BÁO ' + msg); warn++; };
  const host = (fs.existsSync(path.join(ROOT, 'CNAME')) ? fs.readFileSync(path.join(ROOT, 'CNAME'), 'utf8').trim() : '') || 'thetutors.edu.vn';
  const ORIGIN = 'https://' + host;
  const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/app-data.json'), 'utf8')), ct = D.contact || {};
  const digits = (s) => String(s || '').replace(/\D/g, '').replace(/^84/, '0');
  const PHONES = new Set([ct.hotline, ct.zalo].map(digits).filter(Boolean)), EMAIL = String(ct.email || '').toLowerCase();
  /* Trang: mọi */ /* bỏ thư mục bắt đầu bằng . hoặc _ (vd _app: bản app CI tải về để đồng bộ, không phải trang web) */ /* …/index.html ngoài thư mục máy, cộng 404.html */
  const SKIP_DIR = new Set(['node_modules', 'assets', 'quan-tri', 'src', 'scripts', 'server', 'api', 'docs', 'public', '_kiem-tra', 'ban-duyet', 'ban-gia', '.git', '.github']);
  const pages = [];
  const walk = (rel) => { for (const e of fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP_DIR.has(e.name) && !/^[._]/.test(e.name)) walk(rel ? rel + '/' + e.name : e.name); }
    else if (e.name === 'index.html') pages.push(rel ? rel + '/index.html' : 'index.html'); } };
  walk(''); if (fs.existsSync(path.join(ROOT, '404.html'))) pages.push('404.html');
  /* Trang bản duyệt chỉ người có link xem: noindex, không nằm trong sitemap, robots, không trang nào dẫn tới, nội dung phải là bản mã hóa (repo công khai) */
  for (const T of ['ban-duyet', 'ban-gia']) { const f = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8'), h = f(T + '/index.html'), nd = f(T + '/noi-dung.txt'), ro = pages.concat('sitemap.xml', 'robots.txt').filter((p) => f(p).includes(T + '/'));
    check(/content="noindex,nofollow/.test(h) && !/googletagmanager/.test(h) && /^[A-Za-z0-9+/]+=*$/.test(nd) && !/the tutors|công ty/i.test(Buffer.from(nd, 'base64').toString('utf8')) && !ro.length, 'trang nội bộ ' + T + ': noindex, nội dung đã mã hóa, không trang nào dẫn tới' + (ro.length ? '; có ở ' + ro.join(', ') : '')); }
  const attr = (h, re) => { const m = re.exec(h); return m ? m[1].replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'") : ''; };
  const meta = (h, k) => attr(h, new RegExp('<meta (?:property|name)="' + k.replace(/[:.]/g, '\\$&') + '" content="([^"]*)"'));
  const jpgSize = (buf) => { for (let i = 2; i < buf.length - 9;) { if (buf[i] !== 0xFF) return null; const m = buf[i + 1], len = buf.readUInt16BE(i + 2);
    if (m >= 0xC0 && m <= 0xC3) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) }; i += 2 + len; } return null; };
  const ogTitles = {}, indexable = [];
  /* Công tắc Cho Google hiện web (settings.googleOn): khác true thì trang chính phải noindex, sitemap vẫn đủ trang */
  const GG = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/noi-dung.json'), 'utf8')).settings.googleOn === true;
  for (const pg of pages) {
    const h = fs.readFileSync(path.join(ROOT, pg), 'utf8'), head = h.slice(0, h.indexOf('</head>'));
    const is404 = pg === '404.html', isLan = /^landing\//.test(pg), isTT = fs.existsSync(path.join(ROOT, path.dirname(pg), '.tai-tro')) /* trang nhận voucher: link mang mã riêng từng người nên cấm Google, không og:url, không canonical */, url = ORIGIN + '/' + pg.replace(/index\.html$/, '');
    const robots = meta(head, 'robots'), noidx = /noindex/.test(robots);
    const title = attr(head, /<title>([^<]*)<\/title>/), desc = meta(head, 'description'), canon = attr(head, /<link rel="canonical" href="([^"]*)"/);
    const og = { t: meta(head, 'og:title'), d: meta(head, 'og:description'), u: meta(head, 'og:url'), i: meta(head, 'og:image'), a: meta(head, 'og:image:alt') };
    const tw = { c: meta(head, 'twitter:card'), t: meta(head, 'twitter:title'), i: meta(head, 'twitter:image') };
    const miss = Object.entries({ title, description: desc, 'og:title': og.t, 'og:description': og.d, 'og:url': isTT ? '-' : og.u, 'og:image': og.i, 'og:image:alt': og.a, 'twitter:card': tw.c, 'twitter:title': tw.t, 'twitter:image': tw.i }).filter(([, v]) => !v.trim()).map(([k]) => k);
    check(!miss.length, `SEO ${pg}: đủ title, description, og, twitter${miss.length ? ' (thiếu ' + miss.join(', ') + ')' : ''}`);
    if (is404 || isTT) check(noidx && !canon && !(isTT && og.u), `SEO ${pg}: noindex, không canonical${isTT ? ', không og:url' : ''}`);
    else {
      check(canon === url && og.u === canon, `SEO ${pg}: canonical và og:url = ${url} (canonical ${canon || 'không có'}, og:url ${og.u || 'không có'})`);
      check(isLan || !GG ? noidx : !noidx, `SEO ${pg}: ${isLan ? 'landing quảng cáo noindex' : GG ? 'trang chính cho Google lập chỉ mục' : 'đang chặn Google (công tắc Cho Google hiện web tắt)'} (robots "${robots}")`);
      if (!isLan) indexable.push(url);
    }
    /* Ảnh chia sẻ: file có thật, đúng cỡ, ?v= khớp nội dung (Facebook, Zalo chỉ lấy ảnh mới khi địa chỉ đổi) */
    if (og.i) {
      const m = /^https?:\/\/[^/]+\/([^?]+)(?:\?v=([\w.-]+))?/.exec(og.i), f = m && path.join(ROOT, m[1]);
      if (!m || !fs.existsSync(f)) check(false, `SEO ${pg}: ảnh chia sẻ ${og.i} có trong repo`);
      else {
        const buf = fs.readFileSync(f), sz = jpgSize(buf), v = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 8);
        check(og.i.startsWith(ORIGIN + '/') && sz && sz.w === 1200 && sz.h === 630 && m[2] === v, `SEO ${pg}: ảnh chia sẻ ${m[1]} 1200×630 (${sz ? sz.w + '×' + sz.h : 'không đọc được'}), ?v= khớp file (${m[2] || 'không có'} / ${v}), cùng tên miền`);
        if (isLan) { const want = 'assets/img/og-lan-' + pg.split('/')[1] + '.jpg'; check(m[1] === want, `SEO ${pg}: landing có ảnh chia sẻ riêng ${want} (đang dùng ${m[1]})`); }
      }
    }
    /* Thẻ HTML lọt vào thuộc tính (dùng UT thay vì P(U(...)) trong aria-label): trình đọc màn hình đọc cả mã, khung xem trước Quản trị web vỡ chữ */
    const lot = h.match(/(aria-label|alt|title|placeholder)="[^"]*<(span|b|em)[\s>]/g) || []; check(!lot.length, `SEO ${pg}: không có mã HTML lọt vào nhãn (${lot.length})`);
    const h1 = (h.match(/<h1[\s>]/g) || []).length; check(isTT || h1 === 1, `SEO ${pg}: đúng một h1 (${h1})`);
    const lds = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((x) => x[1]); let ldOk = true;
    for (const s of lds) { try { const j = JSON.parse(s); if (!j['@context']) ldOk = false; } catch (e) { ldOk = false; } }
    check(ldOk && (is404 || isTT || lds.length > 0), `SEO ${pg}: JSON-LD đọc được (${lds.length} khối)`);
    /* Liên hệ: mọi số, Zalo, email trên trang lấy từ admin app (contact); số cũ còn sót là lỗi */
    const nums = new Set([...h.matchAll(/href="tel:([^"]+)"/g), ...h.matchAll(/zalo\.me\/(\d+)/g), ...h.matchAll(/"telephone":\s*"([^"]+)"/g)].map((x) => digits(x[1])));
    const body = h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ');
    for (const x of body.matchAll(/(?<![\d.,])(0\d{2,3}[ .]?\d{3}[ .]?\d{3,4})(?![\d.,])/g)) nums.add(digits(x[1]));
    const badN = [...nums].filter((n) => n.length >= 9 && !PHONES.has(n) && n !== '0316357711'); /* mã số doanh nghiệp */
    const mails = new Set([...h.matchAll(/mailto:([^"?]+)/g)].map((x) => x[1].toLowerCase())), badM = [...mails].filter((x) => EMAIL && x !== EMAIL);
    check(!badN.length && !badM.length, `liên hệ ${pg}: số điện thoại, Zalo, email khớp admin app (${[...nums].length} số, ${mails.size} email${badN.length ? '; số lạ ' + badN.join(', ') : ''}${badM.length ? '; email lạ ' + badM.join(', ') : ''})`);
    /* Đo lường (docs/do-luong.md): mọi nút liên hệ, mở app phải đếm được: có data-track (sự kiện contact, select_content) hoặc data-pop (mở popup, đếm generate_lead).
       Thêm nút mới mà quên data-track là GA4, quảng cáo mất số. */
    const appUrl = String((JSON.parse(fs.readFileSync(path.join(ROOT, 'src/noi-dung.json'), 'utf8')).settings || {}).appUrl || '').replace(/\/?$/, '/');
    const hT = h;
    const cta = [...hT.matchAll(/<a [^>]*>/g)].map((x) => x[0]).filter((a) => { const u = attr(a, /href="([^"]*)"/); return /^tel:|^https:\/\/(zalo\.me|m\.me)\//.test(u) || (appUrl.length > 9 && u.startsWith(appUrl)); });
    const noTrack = cta.filter((a) => !/ data-(track|pop)[=\s>]/.test(a));
    check(!noTrack.length, `đo lường ${pg}: ${cta.length} nút liên hệ / mở app đều có data-track hoặc data-pop${noTrack.length ? '; thiếu: ' + noTrack.slice(0, 3).join(' ') : ''}`);
    /* Độ dài: không chặn, chỉ báo để người sửa chữ cân nhắc (README mục Khung chia sẻ link) */
    if (!is404) {
      if (title.length > 70) note(`${pg}: tiêu đề ${title.length} ký tự, Google hay cắt sau ~60–70`);
      if (desc.length < 70 || desc.length > 170) note(`${pg}: mô tả ${desc.length} ký tự (nên 70–160)`);
      if (og.t.length > 65) note(`${pg}: tiêu đề chia sẻ ${og.t.length} ký tự (nên ≤ 60, feed điện thoại cắt bớt)`);
      if (og.d.length > 125) note(`${pg}: mô tả chia sẻ ${og.d.length} ký tự (nên ≤ 110)`);
      (ogTitles[og.t] = ogTitles[og.t] || []).push(pg);
    }
  }
  for (const [t, list] of Object.entries(ogTitles)) if (list.length > 1) note(`tiêu đề chia sẻ "${t}" trùng ở ${list.join(', ')}`);
  /* Sitemap: đúng các trang cho lập chỉ mục (trừ SITEMAP_SKIP trong render.js), mỗi dòng có file thật */
  const sm = fs.existsSync(path.join(ROOT, 'sitemap.xml')) ? fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8') : '';
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => x[1]);
  const skip = require('./chinh-sach-ds.js').slugs().map((x) => `'${x}/'`); /* trang chính sách: Google đọc được, không đẩy lên sitemap */
  const skipped = skip.map((s) => s.slice(1, -1).replace(/^\//, '').replace(/index\.html$/, ''));
  const want = indexable.filter((u) => !skipped.includes(u.slice(ORIGIN.length + 1)));
  const lost = want.filter((u) => !locs.includes(u)), extra = locs.filter((u) => !want.includes(u));
  const noFile = locs.filter((u) => !fs.existsSync(path.join(ROOT, u.slice(ORIGIN.length + 1), u.endsWith('/') ? 'index.html' : '')));
  check(locs.length > 0 && !lost.length && !extra.length && !noFile.length, `sitemap.xml: ${locs.length} trang, khớp các trang chính${lost.length ? '; thiếu ' + lost.join(', ') : ''}${extra.length ? '; thừa ' + extra.join(', ') : ''}${noFile.length ? '; không có file ' + noFile.join(', ') : ''}`);
  const rb = fs.existsSync(path.join(ROOT, 'robots.txt')) ? fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8') : '';
  check(rb.includes('Sitemap: ' + ORIGIN + '/sitemap.xml') && /Disallow: \/api\//.test(rb) && !/Disallow: \/\s*$/m.test(rb), 'robots.txt trỏ sitemap, chặn /api/, không cấm cả web (cấm thì Google không đọc được noindex)');
  return { fail, warn, pages: pages.length };
}

module.exports = { run };
if (require.main === module) {
  const r = run(console.log);
  console.log(`${r.pages} trang, ${r.fail} lỗi, ${r.warn} cảnh báo`); process.exit(r.fail ? 1 : 0);
}
