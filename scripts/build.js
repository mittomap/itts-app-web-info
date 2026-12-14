#!/usr/bin/env node
/* =========================================================
   Dựng website tĩnh từ:
   - src/app-data.json  dữ liệu lấy từ app (scripts/sync-from-app.js), KHÔNG sửa tay
   - src/noi-dung.js    lời giới thiệu, hỏi đáp, cấu hình (sửa ở đây)
   Ra: index.html, vstep/, aptis/, chinh-sach-bao-mat/, 404.html, sitemap.xml, robots.txt
   Mọi trang là HTML dựng sẵn (không cần JavaScript để đọc), tốt cho SEO và quảng cáo.
   ========================================================= */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const C = require('../src/noi-dung.js');
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/app-data.json'), 'utf8'));

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const vnd = (n) => Number(n).toLocaleString('de-DE') + 'đ';
const today = new Date().toISOString().slice(0, 10);
const V = Date.now().toString(36); /* số phiên bản cho css/js để không dính bộ nhớ đệm */
const CT = D.contact || {};
const hotline = String(CT.hotline || '').replace(/\D/g, '');
const hotlineText = hotline.replace(/^(\d{4})(\d{3})(\d+)$/, '$1 $2 $3');
const zalo = C.zalo.replace('{hotline}', hotline);
const site = (C.domain ? 'https://' + C.domain.replace(/^https?:\/\//, '').replace(/\/.*$/, '') : C.githubPagesUrl).replace(/\/?$/, '/');

/* ---------- Line icon: dùng bộ icon của app (nét 2, màu theo chữ) + vài icon riêng cùng kiểu ---------- */
const extra = {
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  device: '<rect x="2" y="4" width="14" height="11" rx="2"/><rect x="15" y="8" width="7" height="13" rx="2"/><path d="M6 19h6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  speed: '<path d="M12 14l4-4"/><path d="M3.5 18a9 9 0 1 1 17 0"/>'
};
const ic = (k, s = 20) => {
  let svg = D.icons[k];
  if (!svg) svg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${extra[k] || ''}</svg>`;
  return svg.replace('<svg ', `<svg width="${s}" height="${s}" `);
};

/* ---------- Bé đồng hành ---------- */
const BUD = Object.fromEntries(D.buddies.map((b) => [b.id, b]));
const art = (id, mood = 'hi', cls = '') => BUD[id].art[mood].replace('<svg class="mascot"', `<svg class="mascot${cls ? ' ' + cls : ''}"`).replace(/ width="56" height="56"/, '').replace(/ style="flex:none"/, '');
const DEF = 'cam';
const accentCss = (a) => `--bac:${a.ac};--bacD:${a.acD};--bacT:${a.acT};--bacI:${a.acI}`;
const themeCss = D.buddies.map((b) => `html[data-bd=${b.id}]{${accentCss(b.accent)};--bdm:${D.patterns[b.id] || 'none'}}`).join('\n');

/* ---------- Ảnh app ---------- */
const imgDim = { 'may-tinh': [1600, 1000], 'dien-thoai': [780, 1688] };
const img = (pre, kind, name, alt, eager) => {
  const [w, h] = imgDim[kind];
  return `<img src="${pre}assets/img/app/${kind}/${name}.webp?v=${V}" width="${w}" height="${h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
};
const laptop = (pre, name, alt, eager) => `<div class="laptop">${img(pre, 'may-tinh', name, alt, eager)}</div>`;
const phone = (pre, name, alt, eager) => `<div class="phone">${img(pre, 'dien-thoai', name, alt, eager)}</div>`;

/* ---------- Số liệu ---------- */
const byExam = (ex) => D.courses.filter((c) => c.exam === ex);
const stat = (ex) => ({ courses: byExam(ex).length, sessions: byExam(ex).reduce((s, c) => s + (c.sessions || 0), 0), practice: D.practice[ex] || 0, mocks: D.mocks[ex] || 0 });
const ST = { VSTEP: stat('VSTEP'), APTIS: stat('APTIS') };
const ALL = { courses: D.courses.length, sessions: ST.VSTEP.sessions + ST.APTIS.sessions, practice: ST.VSTEP.practice + ST.APTIS.practice, mocks: ST.VSTEP.mocks + ST.APTIS.mocks };
const mins = Math.round(D.courses.reduce((s, c) => s + (c.mins || 45), 0) / D.courses.length / 5) * 5;
const appLink = (hash = '#/') => C.appUrl + hash;

/* ---------- Khung trang ---------- */
const NAV = [['', 'Trang chủ', 'home'], ['vstep/', 'Ôn thi VSTEP', 'vstep'], ['aptis/', 'Luyện thi APTIS', 'aptis'], ['#hoc-phi', 'Học phí', null], ['#hoi-dap', 'Hỏi đáp', null]];
const analytics = () => {
  const A = C.analytics || {}; let s = '';
  const gtagIds = [A.ga4, A.googleAds].filter(Boolean);
  if (gtagIds.length) s += `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(gtagIds[0])}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());${gtagIds.map((id) => `gtag('config','${esc(id)}');`).join('')}window.ITTS_ADS_LEAD=${JSON.stringify(A.googleAdsLead || '')};</script>`;
  if (A.metaPixel) s += `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${esc(A.metaPixel)}');fbq('track','PageView');</script>`;
  if (A.tiktokPixel) s += `<script>!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e){var n="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=n,ttq._t=ttq._t||{},ttq._t[e]=+new Date;var o=d.createElement("script");o.type="text/javascript",o.async=!0,o.src=n+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load('${esc(A.tiktokPixel)}');ttq.page()}(window,document,'ttq');</script>`;
  return s;
};
const orgLd = {
  '@type': 'EducationalOrganization', '@id': site + '#org', name: CT.brand || 'The Tutors', legalName: CT.company, url: site, logo: site + 'assets/img/logo.png',
  telephone: '+84' + hotline.replace(/^0/, ''), email: CT.email, sameAs: [CT.website, CT.facebook].filter(Boolean),
  address: (CT.branches || []).map((b) => ({ '@type': 'PostalAddress', streetAddress: b.replace(/\s*\(cũ:[^)]*\)/, ''), addressLocality: 'TP. Hồ Chí Minh', addressCountry: 'VN' }))
};

function layout({ pre, slug, title, desc, body, ld = [], navKey, ogImg = 'og-trang-chu' }) {
  const url = site + slug;
  const graph = { '@context': 'https://schema.org', '@graph': [orgLd, { '@type': 'WebSite', '@id': site + '#web', url: site, name: C.siteName, inLanguage: 'vi', publisher: { '@id': site + '#org' } }, ...ld] };
  const navHtml = (cls) => NAV.map(([href, label, key]) => {
    const h = href.startsWith('#') ? (navKey === 'home' ? href : pre + href) : (pre + href || './');
    return `<a href="${h || './'}"${key === navKey ? ' aria-current="page"' : ''}>${label}</a>`;
  }).join('');
  return `<!DOCTYPE html>
<html lang="vi" data-bd="${DEF}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#F2F3F6">
<meta property="og:type" content="website">
<meta property="og:locale" content="vi_VN">
<meta property="og:site_name" content="${esc(C.siteName)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site}assets/img/${ogImg}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="${pre}assets/img/favicon.png">
<link rel="apple-touch-icon" href="${pre}assets/img/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="${pre}assets/css/site.css?v=${V}">
<style>${themeCss}</style>
<script>try{var b=localStorage.getItem('itts-web-bd');if(/^(cam|dao|dau)$/.test(b))document.documentElement.dataset.bd=b}catch(e){}</script>
<script type="application/ld+json">${JSON.stringify(graph)}</script>
${analytics()}
</head>
<body>
<a class="skip" href="#noi-dung">Bỏ qua menu</a>
<header class="top" id="top">
  <div class="wrap">
    <a class="logo" href="${pre || './'}" aria-label="The Tutors, về trang chủ"><img src="${pre}assets/img/logo.png" width="320" height="164" alt="The Tutors" style="width:110px"></a>
    <nav class="nav" aria-label="Menu chính">${navHtml()}</nav>
    <details class="mnav"><summary aria-label="Mở menu">${ic('menu', 22)}</summary><nav class="menu card" aria-label="Menu">${navHtml()}</nav></details>
    <a class="btn b-f cta" href="${zalo}" target="_blank" rel="noopener" data-track="zalo" aria-label="Nhắn Zalo tư vấn">${ic('chat', 18)}<span class="t">Nhắn Zalo tư vấn</span></a>
  </div>
</header>
<main id="noi-dung">
${body}
</main>
<footer class="foot">
  <div class="wrap">
    <div class="cols">
      <div>
        <img src="${pre}assets/img/logo.png" width="320" height="164" alt="The Tutors" style="width:110px" loading="lazy">
        <p class="muted">App tự học tiếng Anh của ${esc(CT.brand)}, dành cho người ôn thi VSTEP và APTIS. Học trên trình duyệt máy tính và điện thoại.</p>
      </div>
      <div><h2>Khóa học</h2><ul><li><a href="${pre}vstep/">Ôn thi VSTEP A2, B1, B2</a></li><li><a href="${pre}aptis/">Luyện thi APTIS A2, B1, B2</a></li><li><a href="${navKey === 'home' ? '' : pre}#hoc-phi">Học phí</a></li><li><a href="${appLink()}" data-track="app" rel="noopener">Mở app học</a></li></ul></div>
      <div><h2>Liên hệ</h2><ul><li><a href="tel:${hotline}" data-track="call">Hotline ${hotlineText}</a></li><li><a href="${zalo}" target="_blank" rel="noopener" data-track="zalo">Zalo ${hotlineText}</a></li><li><a href="mailto:${esc(CT.email)}">${esc(CT.email)}</a></li><li><a href="${esc(CT.website)}" rel="noopener">${esc(String(CT.website).replace(/^https?:\/\//, ''))}</a></li><li><a href="${pre}chinh-sach-bao-mat/">Chính sách bảo mật</a></li></ul></div>
    </div>
    <div class="legal">
      <p>© ${new Date().getFullYear()} ${esc(CT.company)}.</p>
      <p>VSTEP là kỳ thi đánh giá năng lực tiếng Anh theo Khung 6 bậc dùng cho Việt Nam. APTIS là kỳ thi của Hội đồng Anh. ${esc(CT.brand)} là trung tâm luyện thi, không phải đơn vị tổ chức thi; bài học và đề trong app do trung tâm soạn theo cấu trúc đề, không phải đề chính thức.</p>
    </div>
  </div>
</footer>
<div class="dock"><a class="btn b-o" href="tel:${hotline}" data-track="call">${ic('phone', 18)}Gọi ${hotlineText}</a><a class="btn b-f" href="${zalo}" target="_blank" rel="noopener" data-track="zalo">${ic('chat', 18)}Nhắn Zalo</a></div>
<script src="${pre}assets/js/site.js?v=${V}" defer></script>
</body>
</html>
`;
}

/* ---------- Khối dùng chung ---------- */
const sec = (id, eyebrow, h2, p, inner, center) => `<section class="sec"${id ? ` id="${id}"` : ''}><div class="wrap"><div class="sec-h${center ? ' c' : ''}"><div class="eyebrow">${eyebrow}</div><h2>${h2}</h2>${p ? `<p>${p}</p>` : ''}</div>${inner}</div></section>`;
const checks = (L) => `<ul>${L.map((t) => `<li>${ic('check')}<span>${t}</span></li>`).join('')}</ul>`;
const say = (id, mood, text) => `<div class="say">${art(id, mood)}<p class="bd-bub"><b>${esc(BUD[id].name)}:</b> ${esc(text)}</p></div>`;
const feat = ({ eyebrow, h3, p, items, pic, rev, sayLine }) => `<div class="feat${rev ? ' rev' : ''}"><div class="txt"><div class="eyebrow">${eyebrow}</div><h3>${h3}</h3><p>${p}</p>${items ? checks(items) : ''}${sayLine || ''}</div><div class="pic${pic.includes('class="phone"') ? ' ph' : ''}">${pic}</div></div>`;

const statsBar = (s, ex) => `<div class="stats card" role="list">
  <div class="stat" role="listitem"><b>${s.courses}</b><span>khóa ${ex || 'VSTEP và APTIS'}</span></div>
  <div class="stat" role="listitem"><b>${s.sessions}</b><span>buổi học, mỗi buổi khoảng ${mins} phút</span></div>
  <div class="stat" role="listitem"><b>${s.practice}</b><span>đề luyện theo kỹ năng</span></div>
  <div class="stat" role="listitem"><b>${s.mocks}</b><span>đề thi thử đủ kỹ năng</span></div>
</div>`;

const LESSON_STEPS = [['Vocabulary', 'Đoán nghĩa từ qua câu ví dụ, lật thẻ để kiểm tra'], ['Noticing', 'Tự tìm ra quy tắc từ ví dụ trước khi học'], ['Grammar', 'Bảng ngữ pháp và lỗi người Việt hay mắc'], ['Practice', 'Trắc nghiệm, điền từ, nối cặp, sắp xếp câu'], ['Phần thi', 'Làm đúng dạng câu của kỳ thi, kèm mẹo làm bài']];
const lessonBlock = (pre, ex) => `<ol class="steps">${LESSON_STEPS.map(([b, s], i) => `<li class="card"><span class="n">Phần ${i + 1}</span><b>${i === 4 ? (ex || 'VSTEP / APTIS') : b}</b><span>${s}</span></li>`).join('')}</ol>
${feat({ eyebrow: 'Mỗi trang một việc', h3: 'Học từng bước ngắn, sai đâu biết ngay đó', p: 'Mỗi buổi chia thành nhiều hoạt động ngắn, làm lần lượt như chơi game: có thanh tiến độ, combo, 5 tim. Cuối buổi có đáp án giải thích và phần tự đánh giá.', items: ['Đúng sai hiện ngay, kèm giải thích bằng tiếng Việt', 'Sổ từ vựng và sổ ngữ pháp của buổi mở ngay bên cạnh', 'Học xong phần trước thì app gợi ý phần tiếp theo, đã mua khóa thì mở buổi nào cũng được'], pic: laptop(pre, 'buoi-hoc', 'Màn hình buổi học trong app ITTs: thẻ từ vựng, mục lục buổi, bé đồng hành') })}`;

const FEATS = (pre, ex) => {
  const isA = ex === 'APTIS';
  return [
    { eyebrow: 'Đọc và Nghe', h3: 'Bấm câu hỏi, đoạn chứa đáp án sáng lên', p: 'Khi luyện không bấm giờ, chọn đáp án xong là app tô sáng đoạn văn hoặc lời thoại có đáp án, để bạn hiểu vì sao đúng, vì sao sai.', items: ['Bài đọc bên trái, câu hỏi bên phải như đề thật; điện thoại chia hai tab', 'Thanh số câu: biết câu nào đã làm, câu nào đánh dấu xem lại', 'Khi thi thử thì tắt hẳn gợi ý, chỉ bật lại lúc xem lại bài'], pic: phone(pre, 'doc-hieu', 'Bài đọc trên điện thoại, đoạn chứa đáp án được tô vàng'), rev: true },
    { eyebrow: 'Sổ câu sai', h3: 'Câu nào sai, app gom lại cho bạn ôn', p: 'Mọi câu sai trong buổi học, đề luyện và thi thử tự vào Sổ câu sai, kèm câu bạn đã chọn, đáp án đúng và giải thích.', items: ['Lọc theo buổi, kỹ năng, dạng câu', 'Làm lại đúng thì câu tự chuyển sang Đã xong', 'Luyện nhanh 5 phút mỗi ngày từ chính dạng câu bạn yếu'], pic: phone(pre, 'so-cau-sai', 'Sổ câu sai trên điện thoại: câu đã chọn, đáp án đúng, nút làm lại') },
    { eyebrow: 'Lộ trình đến ngày thi', h3: 'Nhập ngày thi, app chia việc cho từng ngày', p: 'Chọn ngày thi, số phút học mỗi ngày và những ngày rảnh trong tuần. App xếp buổi học, đề luyện kỹ năng yếu và thi thử vào từng ngày; việc chưa xong tự dồn sang hôm sau.', items: ['Biết trước mình có kịp ngày thi không, thiếu bao nhiêu giờ', 'Thời lượng buổi tự chỉnh theo nhịp học thật của bạn', isA ? 'Bé đồng hành nhắc khi bạn làm vội hay chậm bất thường' : `Bé đồng hành ước tỷ lệ đậu bậc mục tiêu từ điểm làm đề, tiến độ và độ đều đặn (ước tính để tham khảo, không phải cam kết)`], pic: laptop(pre, 'lo-trinh', 'Lộ trình đến ngày thi: việc hôm nay, 7 ngày tới, cảnh báo nếu chậm'), rev: true },
    { eyebrow: 'Thi thử', h3: isA ? 'Thi thử APTIS đủ 5 phần như ngày thi' : 'Thi thử VSTEP đủ 4 kỹ năng, quy đổi điểm', p: isA ? 'Đề thi thử đi đúng thứ tự Core, Đọc, Nghe, Viết, Nói, đồng hồ từng phần. Nói có đồng hồ chuẩn bị và nói, câu mẫu hiện sau khi nộp.' : 'Đề thi thử theo đúng cấu trúc VSTEP: Nghe nghe một lần, đồng hồ từng phần, nộp phần nào là khóa phần đó. Xong bài có điểm quy đổi và nhận xét thời gian làm từng câu.', items: ['Màn chờ trước giờ làm, đồng hồ chỉ chạy khi bấm Bắt đầu', 'Lỡ tải lại trang vẫn giữ bài và giữ đúng giờ', 'Chỉ ra câu tốn thời gian, câu làm vội rồi sai'], pic: laptop(pre, isA ? 'thi-thu-aptis' : 'thi-thu-vstep', isA ? 'Trang thi thử APTIS với bảng cấu trúc đề 5 phần' : 'Trang thi thử VSTEP với bảng cấu trúc đề 4 kỹ năng') },
    { eyebrow: 'Học như chơi', h3: 'Tim, combo, chuỗi ngày học và danh hiệu', p: 'Mỗi câu đúng cộng điểm XP, làm đúng liên tiếp lên combo, giữ chuỗi ngày học có khiên bảo vệ. Hoàn thành phần, buổi, khóa là nhận danh hiệu để khoe.', items: ['Mục tiêu XP mỗi ngày tự chọn', 'Danh hiệu cuối mỗi phần theo tỉ lệ đúng', 'Bảng tiến độ theo khóa và theo kỹ năng'], pic: phone(pre, 'danh-hieu', 'Màn hoàn thành phần học với danh hiệu mới, điểm XP và combo'), rev: true }
  ].map(feat).join('');
};

const MINIS = (ex) => [
  ['bolt', 'a', 'Luyện nhanh 5 phút', 'Năm câu chọn theo dạng câu bạn còn yếu, làm xong là giữ chuỗi ngày học.'],
  ['chart', 'b', 'Biết mình yếu dạng nào', 'Thống kê đúng sai theo dạng câu: ý chính, chi tiết, suy luận, từ trong ngữ cảnh…'],
  ['cards', 'p', 'Flashcard và Sổ tay', 'Thẻ từ lật xem nghĩa trong buổi, sổ từ và sổ ngữ pháp để ôn lại.'],
  ['timer', 'g', 'Bấm giờ hoặc không', 'Mới học thì làm thong thả, xem giải thích từng câu; quen rồi thì bật đồng hồ như thi thật.'],
  ['pen', '', 'Viết có tiêu chí, bài mẫu', 'Đếm từ, gợi ý bố cục, tiêu chí chấm và bài mẫu để tự so sánh.'],
  ['mic', 'b', 'Nói có ghi âm', 'Đồng hồ chuẩn bị và nói, nghe lại giọng mình, có câu trả lời mẫu.'],
  ['headphones', 'p', 'Chỉnh tốc độ nghe', 'Nghe chậm 0.5×, 0.75× khi luyện; vào bài thi thì về tốc độ chuẩn.'],
  ['flag', 'a', 'Báo câu chưa đúng', 'Thấy đáp án, chính tả hay âm thanh có vấn đề thì bấm cờ báo cho trung tâm sửa.']
].map(([i, c, h, p]) => `<div class="mini card"><span class="ico ${c}">${ic(i)}</span><h3>${h}</h3><p>${p}</p></div>`).join('');

const buddyBlock = () => {
  const b = BUD[DEF];
  return `<div class="buddy card" data-buddy>
  <div class="big">${art(DEF, 'hi')}</div>
  <div>
    <div class="sh-seg" role="radiogroup" aria-label="Chọn bé đồng hành">${D.buddies.map((x) => `<button type="button" role="radio" aria-checked="${x.id === DEF}" data-bd="${x.id}">${art(x.id, 'hi')}<span>${esc(x.name)}<small>${esc(x.style)}</small></span></button>`).join('')}</div>
    <h3 data-f="name">${esc(b.name)} <span class="tag ac" data-f="style">${esc(b.style)}</span></h3>
    <p class="muted" data-f="desc">${esc(b.desc)}</p>
    <div class="lines">
      <p class="bd-bub"><small>Lúc mở app</small><span data-f="hi">${esc(b.hi)}</span></p>
      <p class="bd-bub"><small>Lúc bạn làm đúng</small><span data-f="ok">${esc(b.ok)}</span></p>
      <p class="bd-bub"><small>Lúc bạn làm sai</small><span data-f="no">${esc(b.no)}</span></p>
    </div>
    <p class="muted" style="font-size:14px">Chọn bé nào thì màu của app đổi theo bé đó, như trang này vừa đổi. Đổi bé, đổi tên bé lúc nào cũng được.</p>
  </div>
</div>
<script type="application/json" id="bd-data">${JSON.stringify(Object.fromEntries(D.buddies.map((x) => [x.id, { name: x.name, style: x.style, desc: x.desc, hi: x.hi, ok: x.ok, no: x.no, art: art(x.id, 'hi'), win: art(x.id, 'win') }]))).replace(/</g, '\\u003c')}</script>`;
};

const plansBlock = (ex) => `<div class="grid g2" style="max-width:900px;margin:0 auto">${D.plans.map((p) => `<div class="plan card${p.months === C.bestPlanMonths ? ' best' : ''}">
  ${p.months === C.bestPlanMonths ? '<span class="tag ac">Tiết kiệm hơn</span>' : ''}
  <h3>Gói ${esc(p.name)}</h3>
  <div class="price">${vnd(p.price)} <small>/ khóa</small></div>
  <p class="muted">${esc(p.sub)}</p>
  ${checks(C.planItems[p.months] || [])}
  <a class="btn ${p.months === C.bestPlanMonths ? 'b-f' : 'b-r'}" href="${zalo}" target="_blank" rel="noopener" data-track="zalo">${ic('chat', 18)}Nhắn Zalo đăng ký</a>
</div>`).join('')}</div>
<p class="note" style="max-width:900px;margin:16px auto 0">${ic('bulb')}<span>${esc(C.planNote)}</span></p>`;

const faqBlock = (list) => `<div class="faq">${list.map((f) => `<details class="card"><summary>${esc(f.q)}${ic('next')}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>`;
const faqLd = (list) => ({ '@type': 'FAQPage', mainEntity: list.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });

const endBlock = (pre, ex, appHash) => `<section class="sec" id="lien-he"><div class="wrap"><div class="end card">
  <div>
    <div class="eyebrow">Bắt đầu học</div>
    <h2>Chưa biết chọn khóa nào? Nhắn trung tâm một câu.</h2>
    <p class="muted">Cho tư vấn viên biết bạn thi ${ex || 'VSTEP hay APTIS'}, cần bậc nào và còn bao lâu đến ngày thi. Trung tâm sẽ gợi ý khóa vừa sức và hướng dẫn đăng ký.</p>
    <div class="acts"><a class="btn b-f" href="${zalo}" target="_blank" rel="noopener" data-track="zalo">${ic('chat', 18)}Nhắn Zalo tư vấn</a><a class="btn b-o" href="tel:${hotline}" data-track="call">${ic('phone', 18)}Gọi ${hotlineText}</a></div>
    <p style="margin-top:14px;font-size:14.5px"><a href="${appLink(appHash)}" data-track="app" rel="noopener">Hoặc mở app xem thử trước ${ic('ext', 14)}</a></p>
    ${say(DEF, 'ok', 'Cứ nhắn hỏi kỹ rồi hẵng quyết, không ai bắt mua liền đâu!')}
  </div>
  <div>
    <ul class="contact">
      <li><span class="ico">${ic('phone')}</span><div><b>Hotline, Zalo</b><a href="tel:${hotline}" data-track="call">${hotlineText}</a></div></li>
      <li><span class="ico">${ic('mail')}</span><div><b>Email</b><a href="mailto:${esc(CT.email)}">${esc(CT.email)}</a></div></li>
      <li><span class="ico">${ic('pin')}</span><div><b>${(CT.branches || []).length} cơ sở tại TP. Hồ Chí Minh</b><ul class="branches">${(CT.branches || []).map((b) => `<li>${esc(b)}</li>`).join('')}</ul></div></li>
    </ul>
  </div>
</div></div></section>`;

const courseCards = (pre, ex) => `<div class="grid g4">${byExam(ex).map((c) => {
  const m = (C.courses[ex] || []).find((x) => x.id === c.id) || {};
  return `<article class="course card${m.main ? ' main' : ''}">
  <div class="lv"><span class="badge"><span><small>${c.id.endsWith('-ld') ? 'MỤC TIÊU' : 'ĐẦU RA'}</small>${esc(c.id.endsWith('-ld') ? 'Đề' : c.target)}</span></span><div><h3>${esc(c.name)}</h3><span class="muted" style="font-size:13.5px">${esc(m.out || '')}</span></div></div>
  <div class="meta"><span class="tag">${c.sessions} buổi</span><span class="tag">~${c.mins || 45} phút/buổi</span></div>
  <p>${esc(m.desc || '')}</p>
  <a class="lk" href="${appLink('#/khoa-hoc/' + c.id)}" data-track="app" rel="noopener">Xem lộ trình buổi trong app ${ic('ext', 14)}</a>
</article>`;
}).join('')}</div>`;

const fmtTable = (ex) => `<div class="card fmt-wrap"><table class="fmt"><caption class="vh">Cấu trúc đề ${ex}</caption><thead><tr><th scope="col">Kỹ năng</th><th scope="col">Thời gian</th><th scope="col">Số phần / câu</th><th scope="col">Nội dung</th></tr></thead><tbody>${(D.formats[ex] || []).map((r, i) => `<tr><td><span><span class="ico ${['b', 'p', 'a', 'g', ''][i % 5]}">${ic(C.skillIcons[r.skill] || 'book')}</span>${esc(C.skillNames[r.skill] || r.skill)}</span></td><td data-l="Thời gian">${esc(r.time)}</td><td data-l="Số phần / câu">${esc(r.parts)}</td><td>${esc(r.what)}</td></tr>`).join('')}</tbody></table></div>`;

const courseLd = (ex) => ({ '@type': 'ItemList', name: `Khóa ${ex} trên app ITTs`, itemListElement: byExam(ex).map((c, i) => {
  const m = (C.courses[ex] || []).find((x) => x.id === c.id) || {};
  return { '@type': 'ListItem', position: i + 1, item: { '@type': 'Course', name: `Khóa ${c.name} (app tự học)`, description: m.desc || `Khóa ${c.name} trên app ITTs`, inLanguage: 'vi', provider: { '@id': site + '#org' }, url: `${site}${ex.toLowerCase()}/#khoa-hoc`, offers: D.plans.map((p) => ({ '@type': 'Offer', category: p.name, price: p.price, priceCurrency: 'VND' })), hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${(c.mins || 45) * c.sessions}M` } } };
}) });
const crumbLd = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url })) });

/* ---------- Trang chủ ---------- */
function home() {
  const pre = '';
  const ex = (e) => { const L = byExam(e); return `<a class="exam card" href="${e.toLowerCase()}/">
    <div class="exam-top"><span class="ico ${e === 'VSTEP' ? '' : 'b'}">${ic(e === 'VSTEP' ? 'cap' : 'globe', 22)}</span><span class="tag">${ST[e].sessions} buổi · ${ST[e].practice} đề luyện</span></div>
    <h3>${e === 'VSTEP' ? 'Ôn thi VSTEP' : 'Luyện thi APTIS'}</h3>
    <p class="muted">${e === 'VSTEP' ? 'Theo Khung 6 bậc dùng cho Việt Nam: Nghe, Đọc, Viết, Nói. Hợp với người cần chứng chỉ B1, B2 để tốt nghiệp, đi làm, thi công chức, cao học.' : 'Kỳ thi của Hội đồng Anh gồm phần Core (ngữ pháp, từ vựng) và 4 kỹ năng. Hợp với người cần chứng chỉ B1, B2 xét theo khung CEFR.'}</p>
    <div class="chain">${L.map((c, i) => `${i ? ic('next') : ''}<span class="tag${i === 1 ? ' ac' : ''}">${esc(c.name.replace(e + ' ', ''))}</span>`).join('')}</div>
    <span class="go">Xem lộ trình ${e} ${ic('arrow', 18)}</span>
  </a>`; };
  const body = `<div class="wrap"><section class="hero">
  <div>
    <div class="eyebrow">App tự học tiếng Anh của ${esc(CT.brand)}</div>
    <h1>Ôn thi <em>VSTEP</em> và <em>APTIS</em> mỗi ngày một buổi ngắn</h1>
    <p class="lead">Bài học chia nhỏ như chơi game, đề luyện đúng dạng đề thi, sổ câu sai tự gom và lộ trình đếm ngược đến ngày thi. Học ngay trên điện thoại hoặc máy tính, không cần cài đặt.</p>
    <div class="acts"><a class="btn b-f" href="${zalo}" target="_blank" rel="noopener" data-track="zalo">${ic('chat', 18)}Nhắn Zalo tư vấn</a><a class="btn b-o" href="#chon-ky-thi">Chọn kỳ thi ${ic('arrow', 18)}</a></div>
    <ul class="chk"><li>${ic('check')}${ALL.courses} khóa từ A2 đến B2</li><li>${ic('check')}Có giải thích từng câu</li><li>${ic('check')}Ba bé đồng hành nhắc học</li></ul>
  </div>
  <div class="devices">${laptop(pre, 'trang-chu', 'Trang chủ app ITTs: việc hôm nay, số ngày đến kỳ thi, bé đồng hành', true)}${phone(pre, 'buoi-hoc', 'Buổi học trên điện thoại: thẻ từ vựng và bé đồng hành', true)}<p class="bd-bub" aria-hidden="true">${art(DEF, 'hi')}<span><b>${esc(BUD[DEF].name)}:</b> <span data-f="hi">${esc(BUD[DEF].hi)}</span></span></p></div>
</section>
${statsBar(ALL)}</div>
${sec('chon-ky-thi', 'Chọn kỳ thi', 'Bạn đang ôn kỳ thi nào?', 'Mỗi kỳ thi có lộ trình riêng từ nền tảng đến bậc mục tiêu, bài học và đề luyện theo đúng dạng câu của kỳ thi đó.', `<div class="grid g2">${ex('VSTEP')}${ex('APTIS')}</div>`)}
${sec('tinh-nang', 'Một buổi học trong app', `Mỗi buổi khoảng ${mins} phút, đi qua 5 phần`, 'Từ vựng, tự tìm quy tắc, ngữ pháp, luyện tập rồi làm đúng dạng câu thi. Học xong buổi là đủ cả kiến thức lẫn kỹ năng làm bài.', lessonBlock(pre))}
<section class="sec"><div class="wrap">${FEATS(pre)}</div></section>
${sec('', 'Còn nhiều thứ nhỏ mà có ích', 'Những tính năng giúp bạn học đều tay', '', `<div class="grid g4 minis">${MINIS()}</div>`)}
${sec('be-dong-hanh', 'Bạn đồng hành', 'Ba bé, ba kiểu nhắc học. Bạn hợp bé nào?', 'Bé đi theo bạn suốt buổi học: khen khi đúng, chọc khi sai, nhắc khi bỏ học. Thử bấm chọn từng bé bên dưới.', buddyBlock())}
${sec('hoc-phi', 'Học phí', 'Mua theo khóa, học bao nhiêu lần cũng được trong thời hạn', 'Mỗi khóa là một gói App Tự học. Gói nào cũng mở toàn bộ buổi học của khóa, đề luyện và thi thử của kỳ thi.', plansBlock(), true)}
${sec('hoi-dap', 'Hỏi đáp', 'Câu hỏi thường gặp', '', faqBlock(C.faq), true)}
${endBlock(pre, '', '#/')}`;
  return layout({ pre, slug: '', navKey: 'home', title: 'App ITTs: tự học ôn thi VSTEP, APTIS trên điện thoại | The Tutors', desc: `App tự học tiếng Anh của The Tutors: ${ALL.courses} khóa VSTEP, APTIS từ A2 đến B2, ${ALL.sessions} buổi học ngắn, ${ALL.practice} đề luyện kỹ năng, thi thử, sổ câu sai và lộ trình đến ngày thi.`, body, ld: [faqLd(C.faq)] });
}

/* ---------- Trang kỳ thi ---------- */
function examPage(ex) {
  const pre = '../', isA = ex === 'APTIS', slug = ex.toLowerCase() + '/';
  const main = byExam(ex).find((c) => ((C.courses[ex] || []).find((x) => x.id === c.id) || {}).main) || byExam(ex)[0];
  const faq = (isA ? [
    { q: 'Phần Core trong APTIS là gì, app luyện thế nào?', a: 'Core là phần ngữ pháp và từ vựng (50 câu, 25 phút), điểm Core được dùng kèm các kỹ năng. App có đề luyện Core riêng (ngữ pháp, đồng nghĩa, định nghĩa, điền câu, kết hợp từ) và phần Core trong mọi đề thi thử APTIS.' },
    { q: 'Nên học APTIS B1 hay B1 Fast Track?', a: 'B1 Fast Track rút gọn còn 16 buổi, hợp với người đã có nền khá và cần đi nhanh vào dạng đề. Chưa chắc nền của mình thì bắt đầu từ APTIS A2 hoặc nhắn tư vấn viên để được gợi ý.' }
  ] : [
    { q: 'App có những khóa VSTEP nào?', a: `Có ${byExam('VSTEP').map((c) => c.name).join(', ')}. Khóa A2 xây nền, B1 và B2 theo bậc mục tiêu, Luyện đề dành cho giai đoạn nước rút trước ngày thi.` },
    { q: 'Điểm thi thử VSTEP trong app được quy đổi thế nào?', a: 'Nghe và Đọc chấm tự động rồi quy đổi theo bảng điểm VSTEP của trung tâm. Viết và Nói là tự đánh giá theo tiêu chí, nên điểm tổng chỉ để tham khảo mức của bạn.' }
  ]).concat(C.faq.filter((f) => !/VSTEP hay APTIS/.test(f.q)));
  const body = `<div class="wrap">
<nav class="crumb" aria-label="Đường dẫn"><a href="../">Trang chủ</a><span aria-hidden="true">›</span><span aria-current="page">${isA ? 'Luyện thi APTIS' : 'Ôn thi VSTEP'}</span></nav>
<section class="hero">
  <div>
    <div class="eyebrow">${isA ? 'Luyện thi APTIS' : 'Ôn thi VSTEP'} trên app ITTs</div>
    <h1>${isA ? 'Luyện thi <em>APTIS</em> online: Core và 4 kỹ năng, từ A2 đến B2' : 'Ôn thi <em>VSTEP</em> online: A2, B1, B2 và luyện đề'}</h1>
    <p class="lead">${isA ? `${ST.APTIS.courses} khóa APTIS, ${ST.APTIS.sessions} buổi học ngắn và ${ST.APTIS.practice} đề luyện theo đúng 5 phần thi Core, Đọc, Nghe, Viết, Nói. Có thi thử bấm giờ từng phần và sổ câu sai.` : `${ST.VSTEP.courses} khóa VSTEP, ${ST.VSTEP.sessions} buổi học ngắn và ${ST.VSTEP.practice} đề luyện Nghe, Đọc, Viết, Nói theo đúng dạng câu VSTEP. Có thi thử quy đổi điểm, lộ trình đến ngày thi.`}</p>
    <div class="acts"><a class="btn b-f" href="${zalo}" target="_blank" rel="noopener" data-track="zalo">${ic('chat', 18)}Nhắn Zalo tư vấn</a><a class="btn b-o" href="${appLink('#/khoa-hoc/' + main.id)}" data-track="app" rel="noopener">Xem thử khóa ${esc(main.name)} ${ic('ext', 16)}</a></div>
    <ul class="chk"><li>${ic('check')}Giải thích từng câu</li><li>${ic('check')}Học trên điện thoại, máy tính</li><li>${ic('check')}${isA ? 'Nghe tối đa 2 lần như đề thật' : 'Nghe một lần như đề thật'}</li></ul>
  </div>
  <div class="devices">${laptop(pre, isA ? 'luyen-tap-aptis' : 'luyen-tap-vstep', isA ? 'Trang luyện tập APTIS trong app: đề Core, Đọc, Nghe, Viết, Nói theo khóa' : 'Trang luyện tập VSTEP trong app: Luyện nhanh 5 phút, điểm mạnh yếu theo dạng câu', true)}${phone(pre, isA ? 'thi-thu-aptis' : 'doc-hieu', isA ? 'Bảng cấu trúc đề APTIS trên điện thoại' : 'Bài đọc VSTEP trên điện thoại, đoạn chứa đáp án được tô sáng', true)}<p class="bd-bub" aria-hidden="true">${art(DEF, 'hi')}<span><b>${esc(BUD[DEF].name)}:</b> <span data-f="hi">${esc(BUD[DEF].hi)}</span></span></p></div>
</section>
${statsBar(ST[ex], ex)}</div>
${sec('khoa-hoc', 'Các khóa ' + ex, isA ? 'Lộ trình APTIS từ nền tảng đến B2' : 'Lộ trình VSTEP từ A2 đến B2', isA ? 'Bắt đầu ở khóa vừa trình độ hiện tại. Mỗi khóa có kiểm tra giữa khóa, Mock cuối khóa và buổi chữa bài.' : 'Bắt đầu ở khóa vừa trình độ hiện tại. Mỗi khóa chia chặng theo các mốc kiểm tra, Mini Mock và Full Mock.', courseCards(pre, ex))}
${sec('cau-truc-de', 'Cấu trúc đề ' + ex, isA ? 'Đề APTIS gồm Core và 4 kỹ năng' : 'Đề VSTEP gồm 4 kỹ năng', 'Đề luyện và thi thử trong app đi theo đúng cấu trúc này, từ thời gian đến số phần và dạng câu.', fmtTable(ex))}
${sec('tinh-nang', 'Một buổi học ' + ex, `Mỗi buổi khoảng ${mins} phút, đi qua 5 phần`, `Bốn phần đầu xây kiến thức, phần cuối luyện đúng dạng câu ${ex} kèm mẹo làm bài.`, lessonBlock(pre, ex))}
<section class="sec"><div class="wrap">${feat({ eyebrow: 'Luyện tập theo kỹ năng', h3: isA ? `${ST.APTIS.practice} đề luyện APTIS, có cả Core` : `${ST.VSTEP.practice} đề luyện VSTEP theo từng kỹ năng`, p: isA ? 'Đề rút gọn cho từng phần thi: Core, Đọc, Nghe, Viết, Nói, xếp theo khóa A2, B1, B2. Làm có bấm giờ hoặc thong thả xem giải thích từng câu.' : 'Đề rút gọn Nghe, Đọc, Viết, Nói xếp theo khóa A2, B1, B2, Luyện đề. Làm có bấm giờ hoặc thong thả xem giải thích từng câu.', items: ['Đọc, Nghe' + (isA ? ', Core' : '') + ' chấm ngay, có giải thích', 'Viết có tiêu chí và bài mẫu, Nói có đồng hồ và câu mẫu', 'Câu sai tự vào Sổ câu sai để làm lại'], pic: phone(pre, isA ? 'luyen-tap-aptis' : 'luyen-tap-vstep', isA ? 'Đề luyện APTIS trên điện thoại' : 'Đề luyện VSTEP trên điện thoại') })}${FEATS(pre, ex)}</div></section>
${sec('', 'Còn nhiều thứ nhỏ mà có ích', 'Những tính năng giúp bạn học đều tay', '', `<div class="grid g4 minis">${MINIS(ex)}</div>`)}
${sec('be-dong-hanh', 'Bạn đồng hành', 'Ba bé, ba kiểu nhắc học. Bạn hợp bé nào?', 'Thử bấm chọn từng bé bên dưới.', buddyBlock())}
${sec('hoc-phi', 'Học phí', `Mỗi khóa ${ex} là một gói App Tự học`, 'Gói nào cũng mở toàn bộ buổi học của khóa, đề luyện và thi thử ' + ex + '.', plansBlock(ex), true)}
${sec('hoi-dap', 'Hỏi đáp', `Câu hỏi thường gặp về khóa ${ex}`, '', faqBlock(faq), true)}
${endBlock(pre, ex, '#/khoa-hoc/' + main.id)}`;
  return layout({ pre, slug, navKey: ex.toLowerCase(), ogImg: 'og-' + ex.toLowerCase(),
    title: isA ? 'Luyện thi APTIS online: Core, 4 kỹ năng, khóa A2 đến B2 | App ITTs' : 'Ôn thi VSTEP online: khóa A2, B1, B2, luyện đề | App ITTs',
    desc: isA ? `Luyện thi APTIS trên app ITTs của The Tutors: ${ST.APTIS.courses} khóa A2, B1, B1 Fast Track, B2, ${ST.APTIS.sessions} buổi học, ${ST.APTIS.practice} đề luyện Core và 4 kỹ năng, thi thử đủ 5 phần.` : `Ôn thi VSTEP trên app ITTs của The Tutors: khóa A2, B1, B2 và Luyện đề, ${ST.VSTEP.sessions} buổi học, ${ST.VSTEP.practice} đề luyện Nghe Đọc Viết Nói, thi thử quy đổi điểm.`,
    body, ld: [courseLd(ex), faqLd(faq), crumbLd([['Trang chủ', site], [isA ? 'Luyện thi APTIS' : 'Ôn thi VSTEP', site + slug]])] });
}

/* ---------- Chính sách bảo mật ---------- */
function privacy() {
  const pre = '../', A = C.analytics || {};
  const tools = [A.ga4 && 'Google Analytics', A.googleAds && 'Google Ads', A.metaPixel && 'Meta Pixel (Facebook)', A.tiktokPixel && 'TikTok Pixel'].filter(Boolean);
  const body = `<div class="wrap"><nav class="crumb" aria-label="Đường dẫn"><a href="../">Trang chủ</a><span aria-hidden="true">›</span><span aria-current="page">Chính sách bảo mật</span></nav>
<article class="doc card">
<div class="eyebrow">Cập nhật ngày ${today.split('-').reverse().join('/')}</div>
<h1>Chính sách bảo mật</h1>
<p>Trang này nói rõ website giới thiệu app ITTs và app học ITTs thu thập thông tin gì, dùng vào việc gì và bạn có quyền gì. Đơn vị chịu trách nhiệm: ${esc(CT.company)} (sau đây gọi là “trung tâm”).</p>
<h2>1. Website này thu thập gì</h2>
<p>Website chỉ để giới thiệu, không có ô đăng ký, không có tài khoản và không yêu cầu bạn nhập thông tin cá nhân.</p>
<ul>
<li>Lựa chọn bé đồng hành bạn bấm trên trang được lưu trong trình duyệt của bạn (localStorage) để lần sau trang hiện đúng bé. Thông tin này không gửi đi đâu.</li>
${tools.length ? `<li>Trang có dùng công cụ đo lường quảng cáo: ${tools.join(', ')}. Các công cụ này có thể đặt cookie và ghi nhận lượt xem trang, lượt bấm nút liên hệ, nguồn quảng cáo đưa bạn tới. Trung tâm chỉ dùng số liệu tổng hợp để biết quảng cáo nào hiệu quả, không dùng để nhận diện từng người.</li>` : '<li>Hiện website không gắn công cụ đo lường hay quảng cáo nào và không đặt cookie. Nếu sau này có gắn, mục này sẽ ghi rõ tên công cụ.</li>'}
<li>Phông chữ Lexend được tải từ Google Fonts; như mọi trang web, máy chủ lưu trữ và Google có thể ghi nhận địa chỉ IP kỹ thuật khi trình duyệt tải trang.</li>
</ul>
<h2>2. Khi bạn liên hệ trung tâm</h2>
<p>Khi bạn gọi hotline, nhắn Zalo hoặc gửi email, trung tâm nhận được những gì bạn chủ động cung cấp (tên, số điện thoại, nhu cầu học). Thông tin này chỉ dùng để tư vấn khóa học, hướng dẫn đăng ký và hỗ trợ trong quá trình học; không bán hay chia sẻ cho bên khác vì mục đích quảng cáo.</p>
<h2>3. Dữ liệu trong app học</h2>
<p>Ở bản hiện tại, tiến độ học, câu sai, bài làm dở, ghi âm luyện nói và các lựa chọn của bạn được lưu trên trình duyệt của chính máy bạn đang học, không gửi lên máy chủ. Xóa dữ liệu trình duyệt hoặc đổi máy thì dữ liệu này không còn. Khi app có tài khoản và đồng bộ dữ liệu, chính sách này sẽ được cập nhật trước khi áp dụng.</p>
<h2>4. Quyền của bạn</h2>
<ul>
<li>Yêu cầu trung tâm cho biết, sửa hoặc xóa thông tin bạn đã cung cấp khi liên hệ.</li>
<li>Rút lại đồng ý nhận tư vấn bất cứ lúc nào bằng cách nhắn hoặc gọi số bên dưới.</li>
<li>Tự xóa dữ liệu app và lựa chọn trên website bằng cách xóa dữ liệu trang web trong cài đặt trình duyệt.</li>
</ul>
<h2>5. Liên hệ về dữ liệu cá nhân</h2>
<p>${esc(CT.company)}<br>Hotline, Zalo: <a href="tel:${hotline}">${hotlineText}</a> · Email: <a href="mailto:${esc(CT.email)}">${esc(CT.email)}</a></p>
<p class="muted" style="font-size:14px;margin-top:24px">Trung tâm xử lý dữ liệu cá nhân theo quy định hiện hành của Việt Nam về bảo vệ dữ liệu cá nhân. Khi chính sách thay đổi, ngày cập nhật ở đầu trang sẽ đổi theo.</p>
</article></div>`;
  return layout({ pre, slug: 'chinh-sach-bao-mat/', navKey: 'privacy', title: 'Chính sách bảo mật | App ITTs · The Tutors', desc: 'Website và app ITTs thu thập thông tin gì, dùng vào việc gì, lưu ở đâu và quyền của bạn với dữ liệu cá nhân.', body, ld: [crumbLd([['Trang chủ', site], ['Chính sách bảo mật', site + 'chinh-sach-bao-mat/']])] });
}

function notFound() {
  const body = `<div class="wrap"><section class="hero" style="grid-template-columns:auto 1fr"><div style="width:140px">${art('dau', 'think')}</div><div><div class="eyebrow">Lỗi 404</div><h1>Trang này không có</h1><p class="lead">Đường dẫn có thể đã đổi. Về trang chủ hoặc chọn kỳ thi bạn đang ôn.</p><div class="acts"><a class="btn b-f" href="${site}">Về trang chủ</a><a class="btn b-o" href="${site}vstep/">Ôn thi VSTEP</a><a class="btn b-o" href="${site}aptis/">Luyện thi APTIS</a></div></div></section></div>`;
  /* 404 có thể hiện ở bất kỳ đường dẫn nào nên dùng đường dẫn tuyệt đối */
  return layout({ pre: site, slug: '404.html', navKey: '', title: 'Không tìm thấy trang | App ITTs', desc: 'Trang bạn tìm không có.', body }).replace('content="index,follow,max-image-preview:large"', 'content="noindex"');
}

/* ---------- Ghi file ---------- */
const out = (rel, html) => { const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); console.log('  ' + rel); };
console.log('Dựng trang:');
out('index.html', home());
out('vstep/index.html', examPage('VSTEP'));
out('aptis/index.html', examPage('APTIS'));
out('chinh-sach-bao-mat/index.html', privacy());
out('404.html', notFound());
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[['', '1.0'], ['vstep/', '0.9'], ['aptis/', '0.9'], ['chinh-sach-bao-mat/', '0.3']].map(([u, p]) => `  <url><loc>${site}${u}</loc><lastmod>${today}</lastmod><priority>${p}</priority></url>`).join('\n')}\n</urlset>\n`);
out('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n`);
out('.nojekyll', '');
/* CNAME cho tên miền riêng (GitHub Pages) */
if (C.domain) out('CNAME', C.domain.replace(/^https?:\/\//, '').replace(/\/.*$/, '') + '\n'); else if (fs.existsSync(path.join(ROOT, 'CNAME'))) fs.unlinkSync(path.join(ROOT, 'CNAME'));
console.log('Địa chỉ web:', site);
