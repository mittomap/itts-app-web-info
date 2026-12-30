/* Dựng trang tài trợ thành viên /<đường dẫn>/ (docs/luong/tai-tro.md). build.js gọi. Trang có thông tin nội bộ nên chặn Google (noindex), không vào sitemap, không gắn mã đo lường. */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), CHU = require('../src/tai-tro-chu.js'), { DEMO, ITTS } = require('../server/tai-tro.js');
const OG = 'assets/img/og-voucher.jpg', SLUG0 = 'thanh-vien-dac-biet', slugify = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
const slugOf = (C) => slugify((C.taiTro || {}).slug) || SLUG0, cu = (C) => [...new Set([SLUG0].concat(String((C.taiTro || {}).oldSlugs || '').split(/[\s,;]+/).map(slugify)))].filter((s) => s && s !== slugOf(C));
const JS = ['chung.js', 'qr.js', 'voucher.js', 'xem-video.js', 'trang.js'], CSS = ['app.css', 'trang.css'];
const appUrlOf = (C) => { const u = String((C.taiTro || {}).appUrl || '').trim(); return /^https:\/\//.test(u) ? u : String(C.settings.appUrl || ''); }; /* app đích sau khi kích hoạt; trống thì theo Địa chỉ app học */
const data = (C, D) => { const cam = (D.buddies || []).find((b) => b.id === (C.settings.buddy || 'cam')) || D.buddies[0], I = D.icons, T = C.taiTro || {};
  return { root: '../', web: C.settings.domain, appUrl: appUrlOf(C), cfg: { on: T.on !== false, demo: T.demo !== false, slug: slugOf(C), text: T.text || {} }, chu: CHU, demo: Object.keys(DEMO).map((id) => ({ id, name: DEMO[id].name.replace(/^Đại học /, ''), tok: DEMO[id].tok })).concat(ITTS.tok ? { id: ITTS.id, name: ITTS.nut, tok: ITTS.tok, that: 1 } : []),
    contact: { hotline: D.contact.hotline, zalo: D.contact.zalo }, icons: Object.fromEntries(['check', 'info', 'x', 'copy', 'share', 'prev', 'next', 'plus', 'edit', 'play', 'pause', 'redo'].filter((k) => I[k]).map((k) => [k, I[k]])), arts: cam.arts || cam.art, paths: D.paths, goal: D.goal && { G: D.goal.G }, camps: (D.ban || {}).camps || [],
    courses: D.courses.map((c) => ({ id: c.id, exam: c.exam, name: c.name, target: c.target, sessions: c.sessions })) }; };
/* Chân trang của trung tâm, cùng chữ với chân trang mọi trang web khác (render.js: chan, lienHe) */
const h = (x) => String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const chanTrang = (C, D, { chan: F, lienHe }) => { const li = (u, t) => !u ? `<li>${h(t)}</li>` : `<li><a href="${h(u)}"${/^(tel|mailto):/.test(u) ? '' : ' target="_blank" rel="noopener"'}${/^https:\/\/zalo/.test(u) ? ' data-track="zalo"' : /^tel:/.test(u) ? ' data-track="call"' : ''}>${h(t).replace(/([@/])(?=.)/g, '$1<wbr>')}</a></li>`, cot = (t, l, c) => `<div${c ? ` class="${c}"` : ''}><h2>${h(t)}</h2><ul>${l.join('')}</ul></div>`;
  return `<footer class="ct-foot"><div class="ct-in"><div class="ct-cols"><div><img src="../${C.settings.logo ? h(String(C.settings.logo).replace(/^\//, '')) : 'assets/img/logo-white.png'}" width="320" height="164" alt="The Tutors" loading="lazy"><p>${h(F.about)}</p></div>${cot(F.colCourses, F.exams.map((x) => li(`../${x.slug}/`, x.name)))}${cot(F.colContact, lienHe.map((x) => li(x[0], x[1])))}${cot(F.colPolicy, F.policies.map((x) => li(`../${x.slug}/`, x.name)), 'ct-cs')}</div><div class="ct-legal"><p>© ${new Date().getFullYear()} ${h(D.contact.company)}. ${h(F.biz)}</p><p>${h(F.legal)}</p></div></div></footer>`; };
function dung(C, D, ROOT, out, chan) {
  const slug = slugOf(C), ver = (f) => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, f))).digest('hex').slice(0, 8), as = (f) => `../${f}?v=${ver(f)}`, X = data(C, D);
  /* Phần tính giá chỉ cần khi có mức giảm dưới 100%, nhưng nhỏ nên nạp luôn; bỏ phần chữ của trang Tư vấn cho nhẹ */
  if (X.goal) X.goal = { G: Object.fromEntries(Object.entries(X.goal.G).filter(([, v]) => v !== undefined && JSON.stringify(v).length < 4000)) };
  fs.readdirSync(ROOT, { withFileTypes: true }).filter((e) => e.isDirectory() && e.name !== slug && fs.existsSync(path.join(ROOT, e.name, '.tai-tro'))).forEach((e) => fs.rmSync(path.join(ROOT, e.name), { recursive: true }));
  out(slug + '/.tai-tro', 'Trang tài trợ thành viên, build.js dựng (scripts/tai-tro-dung.js)\n');
  out(slug + '/index.html', `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<meta name="color-scheme" content="only light">
<meta name="darkreader-lock">
<meta name="theme-color" content="#F2F3F6">
<title>${CHU.title} | The Tutors</title>
${/* Ảnh, chữ hiện khi gửi link qua Zalo, Messenger. KHÔNG đặt og:url, canonical: app nhắn tin sẽ mở địa chỉ đó thay cho link có mã */ (() => { const t = (k) => String((X.cfg.text || {})[k] || CHU[k]).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'), im = 'https://' + String(X.web).replace(/^https?:\/\/|\/$/g, '') + '/' + OG + '?v=' + ver(OG); return `<meta name="description" content="${t('ogDesc')}">
<meta property="og:type" content="website">
<meta property="og:title" content="${t('ogTitle')}">
<meta property="og:description" content="${t('ogDesc')}">
<meta property="og:image" content="${im}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${t('ogH')}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${t('ogTitle')}">
<meta name="twitter:image" content="${im}">`; })()}
<link rel="icon" type="image/png" href="../assets/img/favicon.png">
<link rel="preload" href="../assets/fonts/plus-jakarta-sans-vietnamese-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
${CSS.map((f) => `<link rel="stylesheet" href="${as('assets/tai-tro/' + f)}">`).join('\n')}
</head>
<body class="tt">
<main id="tt"></main>
${chanTrang(C, D, chan)}
<noscript><p style="padding:24px">Trang này cần bật JavaScript.</p></noscript>
<script>window.TT_DATA=${JSON.stringify(X).replace(/</g, '\\u003c')}</script>
${['assets/js/ngat-dong.js', 'assets/js/goal-calc.js'].concat(JS.map((f) => 'assets/tai-tro/' + f)).map((f) => `<script src="${as(f)}"></script>`).join('\n')}
</body>
</html>
`);
  /* Đường dẫn con (/TV-..., /truong-nhom) và đường dẫn cũ: máy chủ Vercel */
  const VF = path.join(ROOT, 'vercel.json'), raw = fs.readFileSync(VF, 'utf8'), v = JSON.parse(raw), MA = ':ma((?:[Tt][Vv]|[Tt][Nn]|truong-nhom)[A-Za-z0-9-]*)';
  const mine = (r) => r.source.includes(MA) || (r.permanent === false && /^\/[a-z0-9-]+\/?$/.test(r.source) && !/^\/(vstep|aptis|toeic)\/?$/.test(r.source) /* của kỳ thi đang ẩn, build.js ghi */);
  v.redirects = v.redirects.filter((r) => !mine(r)).concat({ source: '/' + slug, destination: '/' + slug + '/', permanent: false }, ...cu(C).flatMap((s) => [{ source: '/' + s, destination: '/' + slug + '/', permanent: false }, { source: '/' + s + '/', destination: '/' + slug + '/', permanent: false }, { source: '/' + s + '/' + MA, destination: '/' + slug + '/:ma', permanent: false }]));
  v.rewrites = [{ source: '/' + slug + '/' + MA, destination: '/' + slug + '/index.html' }].concat(v.rewrites.filter((r) => !mine(r)));
  const H = (r) => r.headers.some((h) => h.key === 'X-Robots-Tag' && h.value === 'noindex, nofollow'); v.headers = v.headers.filter((r) => !H(r)).concat({ source: '/' + slug + '/(.*)', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Cache-Control', value: 'no-cache, must-revalidate' }, { key: 'Referrer-Policy', value: 'no-referrer' }] });
  const next = JSON.stringify(v, null, 2) + '\n'; if (next !== raw) { fs.writeFileSync(VF, next); console.log('  vercel.json: đường dẫn /' + slug + '/'); }
}
module.exports = { dung, slugOf, data, appUrlOf };
