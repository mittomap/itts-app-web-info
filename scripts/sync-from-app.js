#!/usr/bin/env node
/* =========================================================
   Đồng bộ website với app: đọc dữ liệu thật và chụp lại ảnh màn hình từ app.

   Cách chạy:
     node scripts/sync-from-app.js <thư mục repo ITTs-Appweb>
     node scripts/build.js
     Chỉ xem web đang khác app chỗ nào, không ghi: thêm --so

   Script mở app bằng Chromium (Playwright) trên một máy chủ tĩnh tạm, rồi:
   1. Ghi src/app-data.json: khóa học và số buổi, cấu trúc đề, số đề luyện tập / thi thử,
      bảng giá gói App, thông tin liên hệ, ba bé đồng hành (tên, tính cách, câu thoại,
      màu nhấn, hình SVG các biểu cảm), bộ line icon.
   2. Chụp lại ảnh app vào assets/img/app/may-tinh và assets/img/app/dien-thoai (.webp).

   Cần: Node 18+, gói playwright có Chromium.
   ========================================================= */
const path = require('path');
const fs = require('fs');
const http = require('http');
const { execFileSync } = require('child_process'); /* chỉ dùng để đọc mã commit của app */

const APP = path.resolve(process.argv[2] || '../ITTs-Appweb');
const ROOT = path.resolve(__dirname, '..');
const ONLY_CARDS = process.argv.includes('--chi-the'); /* chỉ chụp thẻ cắt cận (CARDS), không đụng dữ liệu, ảnh khác */
const SO = process.argv.includes('--so'); /* chỉ so: đọc dữ liệu app, in ra chỗ web đang khác app (giá, số buổi, liên hệ...), không ghi gì. scripts/kiem-tra-dong-bo.js gọi */
const ONLY_DATA = SO || ONLY_CARDS || process.argv.includes('--chi-du-lieu');
/* Ghi lại ảnh, clip chụp từ bản app lúc nào (giờ commit của app), để kiem-tra-dong-bo.js biết ảnh nào cũ hơn màn hình */
const ghiChup = (o) => { const f = path.join(ROOT, 'src/anh-chup.json'); let c = {}; try { c = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { /* chưa có */ }
  const t = +execFileSync('git', ['-C', APP, 'log', '-1', '--format=%ct']).toString().trim(); Object.keys(o).forEach((k) => { c[k] = Object.assign({}, c[k], Object.fromEntries(o[k].map((n) => [n, t]))); }); fs.writeFileSync(f, JSON.stringify(c, null, 1) + '\n'); };
require('./app-html.js')(APP);
if (!fs.existsSync(path.join(APP, 'index.html'))) { console.error('Không thấy app ở', APP); process.exit(1); }

let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('Cần cài playwright: npm i playwright && npx playwright install chromium'); process.exit(1); }

/* Giá, giờ trực, thời hạn admin app vừa xuất bản: đè lên bản gốc trong repo app (scripts/app-xuat-ban.js) */
const XB = require('./app-xuat-ban.js'); let XBN = null;

/* Máy chủ tĩnh tối giản cho thư mục app */
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  let f = path.join(APP, u === '/' ? 'index.html' : u);
  /* Đường dẫn app không dấu #: thư mục có index.html, không có thì 404.html của app, như GitHub Pages */
  if (f.startsWith(APP) && !/\.\w+$/.test(u)) { const x = path.join(f, 'index.html'); f = fs.existsSync(x) ? x : path.join(APP, '404.html'); }
  if (!f.startsWith(APP) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  if (u === '/content-data.js') return res.end(fs.readFileSync(f, 'utf8') + XB.noi(XBN));
  fs.createReadStream(f).pipe(res);
});

/* Ảnh cần chụp: [tên file, đường dẫn trong app, thao tác thêm] */
const SHOTS = [
  ['trang-chu', '#/'],
  ['buoi-hoc', '#/khoa-hoc/vstep-b1ft/buoi-5/phan-1'],
  ['danh-hieu', '#/khoa-hoc/vstep-b1ft/buoi-4/phan-1'],
  ['doc-hieu', '#/luyen-tap/doc/vstep-bai-doc-01-1/khong-bam-gio', 'doc'],
  ['lo-trinh', '#/lo-trinh'],
  ['so-cau-sai', '#/khoa-hoc/vstep-b1ft/so-cau-sai'],
  ['thi-thu-vstep', '#/thi-thu', 'vstep'],
  ['thi-thu-aptis', '#/thi-thu', 'aptis'],
  ['luyen-tap-vstep', '#/luyen-tap', 'vstep'],
  ['luyen-tap-aptis', '#/luyen-tap', 'aptis'],
  ['toeic-video', '#/khoa-hoc/toeic-450/buoi-1/phan-1', 'tvideo'], /* video tương tác TOEIC: chụp lúc video dừng, câu hỏi trượt lên */
  ['toeic-khoa', '#/khoa-hoc/toeic-450'],
  /* Hỏi Mentor (gọi video, hàng chờ): chụp ở bản demo của app (không gọi máy chủ thật), đồng hồ đặt 10:05 giờ Việt Nam cho đúng giờ trực,
     Mentor vào trực cả 2 phòng, hàng trống (xếp hàng là vào ngay). Khối Mentor của web dùng ảnh này (mentorCard.img) */
  ['hoi-mentor', '#/hoi-mentor', 'mentor']
];
/* Thẻ cắt cận (22/12/2026): chụp đúng MỘT thẻ của app theo bộ chọn CSS, chữ trong ảnh đọc được trên web (hàm cut trong render.js, assets/img/app/the/).
   Chụp theo phần tử nên app đổi giao diện thì ảnh tự theo. Không tìm thấy thẻ thì giữ ảnh cũ và báo. Chỉ chụp thẻ: node scripts/sync-from-app.js ../itts-appweb --chi-the */
const { vuaSuc } = require('./lo-trinh-mau');
const CARDS = [
  ['trang-chu', '#/', '.hz-c, .hz'],
  ['viec-hom-nay', '#/lo-trinh', 'section.card:has(> .pl-list), section.card:has(.pl-list)'],
  ['dem-ngay', '#/lo-trinh', '.pl-hero'],
  ['cau-sai', '#/khoa-hoc/vstep-b1ft/so-cau-sai', '.ws-card'],
  ['de-thi', '#/thi-thu', '.mock-card'],
  ['hoi-be', '#/', 'be', 'Làm sai thì xem lại ở đâu?'], /* khung chat trợ lý bé, đã trả lời câu hỏi này */
  ['phong-mentor', '#/hoi-mentor', 'mentor']
];
/* Ẩn thứ không dành cho người xem quảng cáo: nút sửa trực tiếp, link quản trị, bong bóng nổi, tour */
const HIDE = '.tutor-fab,.adm-tog,.adm-fab,.adm-menu,.chip-adm,.tour,.toasts,.tpop,a[href*="admin"]{display:none!important}'; /* .adm-menu: bánh răng Quản trị trên thanh trên cùng của app (16/12/2026); .toasts, .tpop: thông báo nổi, bong bóng cạnh chỗ bấm của app (17/12/2026) */
/* Riêng ảnh Hỏi Mentor: ẩn thanh thử tình huống của bản demo và lời báo nhanh */
const HIDE_MENTOR = '.mq-demo,.toast,#toast{display:none!important}';

/* App tải nội dung đề, mã trang theo gói (22/12/2026): chờ đủ gói rồi mới đọc số liệu, chụp ảnh */
const choGoi = (p) => p.waitForFunction(() => window.App && App.curView && (!App.goiCo || ['hoc', 'sau', 'de'].every((k) => App.goiCo(k))), null, { timeout: 45000 }).catch(() => console.warn('  chờ gói nội dung quá lâu: ' + p.url()));

/* Phiên mặc định của máy là tài khoản quản trị, thấy cả kỳ thi đang ẩn. Web chỉ được thấy như học viên (itts-nhu-hv, src/js/data/toeic.js repo app) */
const nhuHocVien = (br) => { const cu = br.newContext.bind(br); br.newContext = async (o) => { const c = await cu(o); await c.addInitScript(() => { try { sessionStorage.setItem('itts-nhu-hv', '1'); } catch (e) { /* bỏ qua */ } }); return c; }; const pg = br.newPage.bind(br); br.newPage = async (o) => { const p = await pg(o); await p.addInitScript(() => { try { sessionStorage.setItem('itts-nhu-hv', '1'); } catch (e) { /* bỏ qua */ } }); return p; }; };

(async () => {
  /* Không đọc được bản đang bán thì dừng (mã 3), giữ dữ liệu cũ của web: ghi giá gốc trong repo đè lên giá đang bán là web báo sai giá */
  XBN = await XB.lay();
  if (!XBN) { if (SO) console.log('@@SO ' + JSON.stringify([{ o: 'bản admin app vừa xuất bản', web: XB.daLay(), app: 'không đọc được ' + XB.goc() }])); process.exit(SO ? 0 : 3); }
  await new Promise((r) => server.listen(0, r));
  const base = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] }); /* mic, camera giả cho ảnh Hỏi Mentor */
  const XEM_MO = process.argv.includes('--xem-mo'); /* chỉ để thử: dựng web như lúc mọi kỳ thi đã mở lại (kiem-tra-an.js), không commit kết quả */
  if (!XEM_MO) nhuHocVien(browser);

  /* ---------- 1. Dữ liệu ---------- */
  const page = await browser.newPage();
  await page.goto(base + '#/'); await choGoi(page); await page.waitForTimeout(1200);
  const data = await page.evaluate((XEM_MO) => {
    /* Kỳ thi bị ẩn ở admin app (A.EXAMS[kỳ thi].on === false): bỏ khỏi mọi dữ liệu trước khi đọc; chưa có trường on thì coi là đang hiện */
    const OFF = Object.keys(window.App.EXAMS || {}).filter((e) => window.App.EXAMS[e] && window.App.EXAMS[e].on === false && !XEM_MO);
    if (OFF.length) { const X = window.App; X.COURSES = X.COURSES.filter((c) => !OFF.includes(c.exam)); OFF.forEach((e) => { if (X.PATHS) delete X.PATHS[e]; }); }
    const A = window.App;
    const syl = (id) => (A.SYLLABUS && A.SYLLABUS[id] || []).length;
    /* Trang giới thiệu khóa của app (admin app › Khóa học › Trang giới thiệu): popup Chi tiết khóa trên web đọc phần này */
    const info = (id) => { const I = (A.COURSE_INFO || {})[id]; if (!I) return null; const L = (x) => (Array.isArray(x) ? x : []).map(String).filter(Boolean);
      return { from: I.from || '', to: I.to || '', who: I.who || '', can: L(I.can), focus: L(I.focus), checks: (Array.isArray(I.checks) ? I.checks : []).filter((x) => Array.isArray(x) && x[1]).map((x) => [String(x[0] || ''), String(x[1])]), next: I.next || '' }; };
    const courses = A.COURSES.filter((c) => c && !c.draft).map((c) => ({ id: c.id, exam: c.exam, name: c.title || (c.exam + ' ' + c.target), target: c.target, altOf: c.altOf || '', open: A.courseHasLessons && A.courseHasLessons(c) ? A.sessionsOf(c.id).length : 0, video: c.format === 'video', /* soon: app gắn Sắp mở (chưa có bài); video: học bằng video tương tác */ /* khóa đi nhanh thay cho khóa altOf: Lập lộ trình không cộng nó vào lộ trình chính */ sessions: syl(c.id) || c.sessions, mins: A.sesMins ? A.sesMins(c) : A.lessonMins ? A.lessonMins(c.id) : 45, /* khóa có ghi cố định thời lượng buổi (admin app › Khóa học, vd 2 giờ theo chính sách sale) thì web ghi đúng số, không "~" */ minsText: +c.mins ? String(+c.mins) : '', perWeek: +c.perWeek || 0, info: info(c.id) }));
    const count = (list) => list.reduce((m, t) => { const e = A.examOf(t); m[e] = (m[e] || 0) + 1; return m; }, {});
    const mockExam = (m) => (m.exam || 'VSTEP'), tam = new Set(String(A.rule ? A.rule('deTam') || '' : '').toUpperCase().split(/[\s,;]+/).filter(Boolean)); /* kỳ thi app đang tạm khóa đề (admin app › Quy tắc học): web không đếm, không mời làm */
    const mocks = (A.MOCKS || []).filter((t) => !tam.has(mockExam(t))).reduce((m, t) => { const e = mockExam(t); m[e] = (m[e] || 0) + 1; return m; }, {});
    const buddies = ['cam', 'dao', 'dau'].map((id) => {
      const B = A.BUDDIES[id]; const art = {};
      ['hi', 'ok', 'win', 'think', 'combo', 'sad'].forEach((m) => { art[m] = A.buddyArt(m, 56, id); });
      return { id, name: B.name, style: B.style, desc: B.desc, pitch: B.pitch, hi: B.lines.hi[0], ok: B.lines.ok[0], no: B.lines.no[0], lines: { hi: B.lines.hi, ok: B.lines.ok, no: B.lines.no, combo: B.lines.combo, tease: B.lines.tease, think: B.lines.think }, accent: A.accentSet(B.accent || B.color), art };
    });
    const icons = {}; Object.keys(A.icon).forEach((k) => { try { icons[k] = A.icon[k](24).replace(/ width="24" height="24"/, ''); } catch (e) { /* bỏ qua */ } });
    const fmt = (L) => (L || []).map((r) => ({ skill: r.skill, time: r.time, parts: r.parts, what: r.what }));
    return {
      syncedAt: new Date().toISOString(),
      examsOff: OFF,
      /* Meta Pixel dùng chung cho app và web, sửa ở admin app › Cài đặt › Đo lường quảng cáo (RULES.doLuong). Tắt ở app thì web cũng tắt */
      doLuong: A.RULES && A.RULES.doLuong ? { pixel: A.RULES.doLuong.pixelOn === false ? '' : String(A.RULES.doLuong.pixel || ''), sdt: A.RULES.doLuong.sdtOn === true } : undefined,
      appVersion: A.VERSION || '',
      courses, practice: count(A.PRACTICE.filter((t) => !tam.has(A.examOf(t)))), mocks,
      formats: Object.fromEntries([...new Set(A.COURSES.map((c) => c.exam))].map((e) => [e, fmt(A[e + '_FORMAT'])])),
      /* Early bird (admin app › Bán hàng › Early bird): web hiện dải đếm ngược và giá ưu đãi trong đúng khung giờ này */
      early: A.EARLY ? { on: A.EARLY.on !== false, start: A.EARLY.start || '', hours: +A.EARLY.hours || 0, price: A.ebNum ? (A.ebNum(A.EARLY.price) ?? '') : +A.EARLY.price || 0, priceFull: A.ebNum ? (A.ebNum(A.EARLY.priceFull) ?? '') : A.EARLY.priceFull === '' || A.EARLY.priceFull == null ? '' : +A.EARLY.priceFull, /* ô trống = giữ giá thường, không thành 0đ */ moPct: A.EARLY.moPct == null ? '' : A.EARLY.moPct, textMo: A.EARLY.textMo || '', btnMo: A.EARLY.btnMo || '', /* gói tháng: giảm thêm theo % (có thể lẻ, 7,5), chữ riêng */ label: A.EARLY.label || '', title: A.EARLY.title || '', text: A.EARLY.text || '', btn: A.EARLY.btn || '' } : null,
      vstepLevels: (A.VSTEP_LEVELS || []).map((x) => ({ band: x.band, level: x.level, note: x.note })),
      /* Dòng phụ gói: app tự tính số ({moiThang}, {tietKiem}, {goc}...) bằng A.priceSub; chép bản đã điền, giữ {kythi} {n} cho web.
         Cách bán từ 15/12/2026: Khóa lẻ 6/12 tháng (cũng là giá gia hạn) và Trọn bộ của kỳ thi (bundle, có thể kèm mentorMonths tháng Mentor).
         Tên, mô tả giữ nguyên {kythi}, {n}; web tự điền theo kỳ thi và số khóa trong lộ trình (paths). */
      plans: (A.APP_PLANS || []).filter((p) => !p.bundle && !p.mentorMonths).map((p) => ({ id: p.id, name: p.name, sub: A.priceSub ? A.priceSub(p, false) : p.sub, price: p.price, priceBy: p.priceBy || undefined, /* giá riêng theo kỳ thi, vd { TOEIC: 790000 } */ months: p.months })),
      /* Mã giới thiệu (A.PROMOS): web chỉ giữ mã băm (FNV-1a của mã viết hoa), không để lộ mã gốc trong trang */
      promos: (A.PROMOS || []).filter((x) => x && x.code).map((x) => { let h = 2166136261; for (const ch of String(x.code).trim().toUpperCase()) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return { h: (h >>> 0).toString(36), pct: +x.pct || 0, amount: +x.amount || 0, until: x.until || '', active: x.active !== false }; }),
      bundles: (A.APP_PLANS || []).filter((p) => p.bundle).map((p) => ({ id: p.id, name: p.name, sub: A.priceSub ? A.priceSub(p, false) : p.sub, price: p.price, priceBy: p.priceBy || undefined, months: p.months, mentorMonths: p.mentorMonths || 0, giftMentor: p.giftMentor || 0, best: !!p.best })),
      paths: A.PATHS ? Object.fromEntries(Object.entries(A.PATHS).map(([k, v]) => [k, v.filter((id) => (A.COURSES || []).some((c) => c.id === id))])) : {},
      /* Chọn lộ trình theo mục tiêu (app: A.GOAL, A.goalCalc): web dùng đúng công thức của app (assets/js/goal-calc.js chép nguyên file src/js/goal-calc.js).
         Bỏ mục đang tắt hoặc "Sắp có" vì web chỉ nói thứ có thật; câu hỏi bài kiểm tra trình độ để riêng ở goalTest, trang chỉ tải khi khách mở bài */
      goalTest: A.GOAL && A.goalTestSets && (A.GOAL.test || {}).on !== false ? { minutes: (A.GOAL.test || {}).minutes || 5, cut: (A.GOAL.test || {}).cut, sets: [...new Set((A.COURSES || []).map((c) => c.exam))].filter((e) => !OFF.includes(e)).flatMap((e) => A.goalTestSets(A.GOAL, e).map((x) => ({ id: x.id, exam: e, cut: x.cut, questions: x.questions.map((q) => ({ q: q.q, o: q.o, a: +q.a })) }))) } : null,
      /* Chương trình từng tốc độ của mỗi chặng (app: src/js/toc-do.js): build.js ghi ra assets/data/chuong-trinh.json, trang chỉ tải khi khách mở hộp. Chữ dùng chung với app (admin app › Chữ trên app, cur*) */
      curricula: A.curList ? { tx: Object.fromEntries(Object.entries(A.UI_TEXT || {}).filter(([k]) => /^cur[A-Z]/.test(k))), c: Object.fromEntries([...new Set((A.COURSES || []).filter((c) => c && !c.altOf && !OFF.includes(c.exam)).map((c) => c.id))].flatMap((id) => { const L = A.curList(id), b = A.findCourse(id); return L.map((x) => { const k = ((A.GOAL || {}).classes || []).find((y) => y && y.cid === x.c.id); return [x.c.id, { base: id, sp: x.sp, why: A.paceWhy ? A.paceWhy(x.c) : '', exam: b.exam, chang: A.stageRange(b) || b.target, lop: k ? +A.GOAL.classPerWeek || 3 : 0, gio: +x.c.hours > 0 && +x.c.sessions > 0 ? +x.c.hours / +x.c.sessions : 0 /* giờ mỗi bài riêng của chặng, 0 = theo GOAL.hoursPerSession */, phut: k ? +k.selfMin || 0 : 0, gd: A.curStages(x.rows).map((g) => g.items.map((r) => [r[0], r[1], r[2] || '', r[3] || 'learn'])) }]; }); })) } : null,
      goal: A.GOAL && A.goalData ? (() => { const G = JSON.parse(JSON.stringify(A.GOAL)), D = A.goalData(), T = G.test || {};
        G.addons = (G.addons || []).filter((a) => a && a.on !== false && !a.soon && !((a.buy || {}).unit && !A.mentorModes().some((m) => m[0] === a.buy.unit)) /* cách mua Mentor đang tắt */).map((a) => { const t = A.addonTips && A.addonTips().list.find((x) => x.id === a.id); return t ? Object.assign({}, a, { tips: t.tips }) : a; }); if (A.addonTips) G.text = Object.assign({}, G.text, { tipNote: A.addonTips().note }); /* popup nút chữ i: app điền sẵn số phút, hạn dùng, giờ Mentor */ G.test = { on: T.on !== false, minutes: T.minutes || 5, n: (T.questions || []).length };
        const goiM = (m) => ({ id: m.id, name: m.name, sub: A.priceSub ? A.priceSub(m, false) : m.sub || '', price: m.price, best: !!m.best }); /* form Tư vấn hiện từng gói Mentor như popup Gia hạn của app */
        const pick = (o, ks) => Object.fromEntries(ks.filter((k) => o[k] != null).map((k) => [k, o[k]]));
        return { G, real: !!(A.selling && A.selling()) /* đang bán thật: số tạm (Khả năng đạt) không hiện % */, D: { EXAMS_ORDER: D.EXAMS_ORDER && D.EXAMS_ORDER.filter((e) => !OFF.includes(e)), PATHS: D.PATHS, MENTOR_PRICE: D.MENTOR_PRICE, COURSES: D.COURSES.map((c) => pick(c, ['id', 'exam', 'target', 'altOf', 'speed', 'cur', 'why', 'sessions', 'hours', 'perDay', 'soon', 'rong'])), APP_PLANS: D.APP_PLANS.map((x) => pick(x, ['id', 'name', 'price', 'priceBy', 'months', 'bundle', 'mentorMonths'])), MENTOR: (D.MENTOR || []).map(goiM), MENTOR_UNITS: Object.fromEntries(A.mentorModes().map((m) => { const U = A.MENTOR_UNITS[m[0]]; return [m[0], Object.assign({}, U, { lab: m[1], dv: m[2], sub: A.mentorPk(A.mentorIdOf(m[0], 1)).sub })]; })) /* Mentor theo buổi, theo tháng; tam = giá tạm, web gắn nhãn như app */ } }; })() : null,
      appBestLabel: A.bestLabel ? A.bestLabel() : '',
      /* Được tư vấn trước (app: admin app › Bán hàng › Được tư vấn trước): popup đăng ký của web dùng cùng chữ, on:false thì ẩn */
      consult: A.CONSULT ? { on: A.CONSULT.on !== false, title: A.CONSULT.title || '', sub: A.CONSULT.sub || '', intro: A.CONSULT.intro || '', notePh: A.CONSULT.notePh || '', ok: A.CONSULT.ok || '', doneTitle: A.CONSULT.doneTitle || '', doneText: A.CONSULT.doneText || '' } : null,
      /* Mentor mua thêm (admin app › Bán hàng › Bảng giá, thẻ Mentor): giá một buổi, một tháng. Gói chấm bài 1-1 (id combo) không đưa lên web */
      /* Giờ trực Mentor qua Zoom trong app (admin app › Mentor) */
      trialSes: A.RULES && A.RULES.trialSes != null ? Math.max(0, +A.RULES.trialSes || 0) : 1,
      /* Khách chưa đăng nhập làm thử bao nhiêu đề (admin app › Cài đặt › Quy tắc học; app 18/12/2026): {luyenThu} đề luyện, {thiThuThu} đề thi thử mỗi kỳ thi (app 18/12/2026 chiều: đề luyện tính theo kỳ thi, mỗi đề một kỹ năng) */
      guestTry: { practice: A.tryCount ? Math.min(...['VSTEP', 'APTIS'].map((ex) => A.tryCount(ex).p)) : A.rule ? Math.max(0, +A.rule('guestPractice') || 0) : 1, /* A.tryCount (app 22/12/2026): gồm cả đề Tổng hợp mở cho khách */ mocks: A.rule ? Math.max(0, +A.rule('guestMocks') || 0) : 1 },
      mentorRoom: A.MENTOR_ROOM ? { on: A.MENTOR_ROOM.on !== false, slots: (A.MENTOR_ROOM.slots || []).filter((x) => x.on !== false).map((x) => ({ name: x.name, from: x.from, to: x.to })), days: A.MENTOR_ROOM.days || [], extra: (A.MENTOR_ROOM.rooms || []).filter((r) => r && r.on !== false && Array.isArray(r.slots) && r.slots.some((x) => x && x.on !== false)).map((r) => ({ name: r.name, slots: r.slots.filter((x) => x && x.on !== false).map((x) => ({ from: x.from, to: x.to })) })), validMonths: Math.max(1, +A.MENTOR_ROOM.validMonths || 6), turnMins: A.MENTOR_ROOM.turnMins || 0, callSecs: A.MENTOR_ROOM.callSecs || 0, maxCalls: A.MENTOR_ROOM.maxCalls || 0, freeAsks: A.MENTOR_ROOM.freeAsks == null ? 1 : +A.MENTOR_ROOM.freeAsks || 0 } : null,
      mentor: { rows: A.mentorModes().map((m) => A.mentorPk(A.mentorIdOf(m[0], 1))).filter(Boolean).map((m) => ({ id: m.id, unit: m.unit, months: m.months, name: m.name, sub: m.sub, price: m.price, tam: m.tam })) },
      /* Cách bán (app: src/js/data/ban.js): chiến dịch ưu đãi (site.js tự bật tắt theo ngày, giờ Việt Nam), học 1-1, chữ dùng chung với app */
      ban: { camps: (A.CAMPS || []).filter((c) => c && c.on !== false), tx: Object.fromEntries(Object.entries(A.UI_TEXT || {}).filter(([k]) => /^(camp[A-Z]|giaTam$|packNote|packOther|whyPromoCamp|moBetter$|moSame$|moStar$|moNeedLow$|mtKem|mtQty$|gxMoEndT?$|gxMoRec$)/.test(k))),
        tutor: A.k1On && A.TUTOR && A.TUTOR.on !== false ? Object.assign({}, A.TUTOR, { packs: String((A.GOAL || {}).mPacks || '').split(';').map((x) => x.split(',').map((y) => y.trim()).filter((y) => y && !OFF.includes(y)).join(', ')).join('; '), exs: (A.EXAMS_ORDER || ['VSTEP', 'APTIS', 'TOEIC']).filter((e) => !OFF.includes(e) && A.k1On(A.TUTOR, e)) }) : null /* Mentor, Giáo viên theo buổi: chép nguyên A.TUTOR, web tính giá, vẽ khung bằng A.k1* của goal-calc.js */, units: JSON.parse(JSON.stringify(A.MENTOR_UNITS || {})), hanMentor: A.MENTOR_VALID || 6 },
      /* Cỡ hiển thị trên máy tính (admin app › Cài đặt › Cỡ hiển thị): web dùng cùng mức zoom với app cho thoáng */
      uiZoom: Math.max(70, Math.min(110, +((A.DISPLAY || {}).uiZoom) || 100)),
      contact: A.CONTACT, buyOn: !A.muaOn || A.muaOn() /* đang tạm tắt mua trên app thì nút mua trên web đổi thành liên hệ tư vấn viên */, pay: { bankName: (A.PAYMENT || {}).bankName || '', accountNo: (A.PAYMENT || {}).accountNo || '' }, han: A.hanV ? A.hanV(A.TUTOR, A.PAYMENT) : null /* thời hạn chung: hoàn tiền, đổi gói, bảo lưu, dời buổi; web và 7 trang chính sách điền theo tên biến */ /* trang Giá và thanh toán */, buddies,
      /* Module học thêm: mở hết cho mọi người, không bán riêng từ 30/12/2026; so: chữ số bài như trên thẻ của app (admin app › Nội dung học › Module), dạng câu hỏi (qt.js), danh hiệu sưu tầm (admin app › Trải nghiệm học viên › Danh hiệu) */
      modules: (A.modDs ? A.modDs() : Object.values(A.MODULES || {})).map((m) => ({ id: m.id, name: m.name, desc: m.desc, so: A.modSo ? A.modSo(m) : '', color: m.color, tint: m.tint })),
      templates: ((A.qt && A.qt.LIST) || []).map((t) => ({ code: t.code, name: t.name, phase: t.phase, desc: t.desc })),
      titles: (A.COURSE_TITLES || []).filter((t) => t.on !== false).map((t) => ({ id: t.id, title: t.title, desc: t.desc, pic: t.pic, color: t.color, exam: t.exam })),
      /* Câu làm thử trên web: lấy nguyên bài đọc 'reading-4' của app (đổi mã ở đây nếu muốn bài khác) */
      demo: (() => { const t = (A.PRACTICE || []).find((x) => x.id === 'vstep-bai-doc-01-1') || (A.PRACTICE || []).find((x) => x.skill === 'reading' && x.passage); if (!t) return null;
        const paras = t.passage.text;
        return { id: t.id, title: t.passage.title, paras, qs: t.qs.slice(0, 3).map((q) => { let para = null; try { para = A.rl.paras(paras, { para: q.para, q: q.p, ex: q.ex }); } catch (e) { /* tự nhận không được */ } const ty = (A.QTYPES || {})[q.t] || {}; return { p: q.p, opts: q.opts, a: q.a, ex: q.ex, type: ty.name || '', tip: ty.tip || '', para }; }) }; })(), brandAccent: A.accentSet('#E11D2A'), icons
    };
  }, XEM_MO);
  /* Số đề khách làm thử: đếm lúc CHƯA đăng nhập. Tài khoản demo của app có đủ khóa (23/12/2026) nên đếm bằng nó ra hết mọi đề, web sẽ hứa thừa */
  { const c = await browser.newContext(), k = await c.newPage(); await k.addInitScript(() => sessionStorage.setItem('itts-login', '')); await k.goto(base + '#/'); await k.waitForTimeout(1200);
    const n = await k.evaluate(() => { const A = window.App; return A.auth && A.auth.guest && A.tryCount ? Math.min(...['VSTEP', 'APTIS'].map((ex) => A.tryCount(ex).p)) : null; });
    if (n == null) console.warn('  Không mở được app ở vai khách, số đề làm thử lấy theo tài khoản demo'); else data.guestTry.practice = n; await c.close(); }
  try { data.appCommit = execFileSync('git', ['-C', APP, 'rev-parse', 'HEAD']).toString().trim(); } catch (e) { data.appCommit = ''; }
  data.xuatGoc = XB.goc(); data.xuatBan = XBN.id; /* số bản xuất bản của admin app mà dữ liệu này lấy theo */
  const appCss = fs.readFileSync(path.join(APP, 'src/css/app.css'), 'utf8');
  if (SO) {
    const cu = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/app-data.json'), 'utf8')), moi = JSON.parse(JSON.stringify(data)), khac = [];
    const so = (a, b, k) => { if (/^(syncedAt|appCommit|appVersion)$/.test(k) || JSON.stringify(a) === JSON.stringify(b)) return;
      if (a && b && typeof a === 'object' && typeof b === 'object') return [...new Set([...Object.keys(a), ...Object.keys(b)])].forEach((x) => so(a[x], b[x], (k ? k + '.' : '') + ((b[x] || a[x] || {}).id || x)));
      khac.push({ o: k, web: a === undefined ? null : a, app: b === undefined ? null : b }); };
    so(cu, moi, ''); if (cu.goal && fs.readFileSync(path.join(APP, 'src/js/goal-calc.js'), 'utf8') !== fs.readFileSync(path.join(ROOT, 'assets/js/goal-calc.js'), 'utf8')) khac.push({ o: 'công thức giá (goal-calc.js)', web: 'bản cũ', app: 'bản mới' });
    console.log('@@SO ' + JSON.stringify(khac)); await browser.close(); server.close(); return;
  }
  if (data.goal && !ONLY_CARDS) fs.copyFileSync(path.join(APP, 'src/js/goal-calc.js'), path.join(ROOT, 'assets/js/goal-calc.js'));
  /* Xuống dòng cho đúng chỗ: cùng một file với app, cùng máy đo (docs/luong/dong-bo-app.md) */
  if (!ONLY_CARDS) [['src/js/ngat-dong.js', 'assets/js/ngat-dong.js'], ['src/js/o-chon.js', 'assets/js/o-chon.js'], ['scripts/ngat-dong-do.js', 'scripts/ngat-dong-do.js'], ['scripts/can-doi-do.js', 'scripts/can-doi-do.js'], ['scripts/nut-kenh-do.js', 'scripts/nut-kenh-do.js'], ['scripts/thanh-dau-do.js', 'scripts/thanh-dau-do.js'], ['scripts/chu-thuong.js', 'scripts/chu-thuong.js']].forEach(([a, b]) => { if (fs.existsSync(path.join(APP, a))) fs.copyFileSync(path.join(APP, a), path.join(ROOT, b)); });
  /* Kiểu của ô chọn (o-chon.js): phần giữa hai dòng o-chon:dau, o-chon:cuoi ở app.css của app thay vào cùng chỗ trong site.css; Quản trị web lấy từ site.css (build.js) */
  if (!ONLY_CARDS) { const RX = /\/\* o-chon:dau \*\/[\s\S]*?\/\* o-chon:cuoi \*\//, S = path.join(ROOT, 'assets/css/site.css'), m = appCss.match(RX); if (m) fs.writeFileSync(S, fs.readFileSync(S, 'utf8').replace(RX, () => m[0])); }
  if (!ONLY_CARDS) { fs.writeFileSync(path.join(ROOT, 'src/app-data.json'), JSON.stringify(data, null, 1)); fs.writeFileSync(XB.TEP, JSON.stringify({ id: XBN.id }) + '\n'); }
  /* Trang quản trị web dùng lại đúng thành phần giao diện của admin app */
  const adCss = path.join(APP, 'src/admin/admin.css'); if (!ONLY_CARDS && fs.existsSync(adCss)) fs.copyFileSync(adCss, path.join(ROOT, 'assets/admin/admin.css'));
  console.log('Đã ghi src/app-data.json:', data.courses.length, 'khóa,', Object.entries(data.practice).map((x) => x.join(' ')).join(', '), 'đề luyện');
  await page.close();

  /* Ảnh Hỏi Mentor: ngữ cảnh riêng (giờ Việt Nam 10:05, trong giờ trực; cho phép mic, camera giả), bản demo của app (api = 'demo'), bấm Xếp hàng */
  const mentorShot = async (mob, file, cardSel) => {
    const now = new Date(); const day = new Date(now.getTime() + 7 * 3600e3).toISOString().slice(0, 10);
    const ctx = await browser.newContext(Object.assign(mob ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1.5 }, { timezoneId: 'Asia/Ho_Chi_Minh', permissions: ['microphone', 'camera', 'notifications'] }));
    const p = await ctx.newPage(); p.setDefaultTimeout(5000);
    await p.clock.install({ time: new Date(day + 'T10:05:00+07:00') });
    await p.route(/script\.google\.com/, (r) => r.abort());
    await p.goto(base + '#/'); await choGoi(p); await p.waitForTimeout(900);
    /* Bản demo không có Mentor nào vào trực sẵn: cho mỗi phòng một Mentor mẫu vào trực (mỗi phòng một mã máy riêng, như 2 Mentor ở 2 máy) */
    await p.evaluate(async () => { const A = window.App; A.MENTOR_ROOM.api = 'demo'; A.MENTOR_ROOM.team = []; /* tên trung tính "Mentor", không đưa tên tài khoản Mentor lên web */
      const old = localStorage.getItem('itts-mq-cid');
      for (const [i, r] of A.mq.rooms().entries()) { localStorage.setItem('itts-mq-cid', 'shot' + i); await A.mq.setLive(r.id, true); }
      if (old) localStorage.setItem('itts-mq-cid', old); else localStorage.removeItem('itts-mq-cid');
      location.hash = '#/hoi-mentor'; });
    await p.waitForTimeout(1500);
    await p.addStyleTag({ content: HIDE + HIDE_MENTOR });
    /* Bản demo tự thêm học viên mẫu đang chờ. Ảnh quảng cáo cho thấy lúc Mentor đang rảnh, xếp hàng là vào ngay: bỏ học viên mẫu khỏi hàng */
    await p.evaluate(() => { const A = window.App; const d = JSON.parse(localStorage.getItem(A.mq.KEY) || '{}'); d.list = []; d.seeded = true; localStorage.setItem(A.mq.KEY, JSON.stringify(d)); A.mq.read(); });
    await p.waitForTimeout(900);
    const st = await p.evaluate(() => ({ live: window.App.mq.liveNow().length, rooms: window.App.mq.rooms().length, waiting: (JSON.parse(localStorage.getItem(window.App.mq.KEY) || '{}').list || []).length }));
    if (!st.live || st.live < st.rooms || st.waiting) throw new Error('Ảnh Hỏi Mentor: chưa đúng trạng thái muốn chụp (Mentor trực ' + st.live + '/' + st.rooms + ' phòng, ' + st.waiting + ' người trong hàng). App đổi cách chạy bản demo?');
    /* Máy tính: đầu trang (gói Mentor, các phòng, vị trí của mình). Điện thoại: cuộn tới thẻ Phòng Mentor lúc này (Mentor đang trực, giờ chờ) */
    await p.evaluate((mob) => { const h = mob && [...document.querySelectorAll('h2,h3')].find((x) => /Phòng Mentor/.test(x.textContent)); const c = h && (h.closest('section,.card') || h); const hd = [...document.querySelectorAll('header')].find((x) => getComputedStyle(x).position === 'sticky' || getComputedStyle(x).position === 'fixed'); scrollTo(0, c ? c.getBoundingClientRect().top + scrollY - (hd ? hd.getBoundingClientRect().height : 0) - 10 : 0); }, mob);
    await p.waitForTimeout(700);
    if (cardSel) { const b = await p.locator(cardSel).first().screenshot(); await ctx.close(); return b; }
    await p.screenshot({ path: file });
    await ctx.close();
  };

  /* ---------- 2a. Thẻ cắt cận ---------- */
  if (!ONLY_DATA || ONLY_CARDS) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.5, isMobile: true, hasTouch: true });
    const p = await ctx.newPage(), conv = await browser.newPage(), dir = path.join(ROOT, 'assets/img/app/the');
    fs.mkdirSync(dir, { recursive: true });
    await p.goto(base + '#/'); await choGoi(p); await p.waitForTimeout(800); await vuaSuc(p, base);
    for (const [name, route, sel, cao] of CARDS) {
      try {
        let png;
        if (sel === 'mentor') png = await mentorShot(true, null, '.mq-rc');
        else if (sel === 'be') { await p.goto('about:blank'); await p.goto(base + route); await choGoi(p); await p.waitForTimeout(1200); await p.addStyleTag({ content: HIDE + '.as-form,.as-foot{display:none!important}.as-box{position:static!important;height:auto!important;max-height:none!important;min-height:0!important;align-self:flex-start!important;border-radius:0!important}.as-log{outline:none!important;flex:none!important}.as-log>.as-m:first-child{display:none!important}' }); /* bỏ câu chào, viền chọn: chỉ còn câu hỏi và câu trả lời */
          await p.evaluate((q) => App.assistOpen(q), cao); await p.waitForTimeout(2500); png = await p.locator('.as-box').first().screenshot({ timeout: 6000 }); await p.evaluate(() => { try { sessionStorage.clear(); } catch (e) { /* bỏ qua */ } }); }
        else { await p.goto('about:blank'); await p.goto(base + route); await choGoi(p); await p.waitForTimeout(1500); await p.addStyleTag({ content: HIDE + '.tabbar,.topbar{display:none!important}' }); await p.waitForTimeout(300);
          png = await p.locator(sel).first().screenshot({ timeout: 6000 }); }
        for (const [w, suf] of [[820, ''], [480, '-480']]) {
          const b64 = await conv.evaluate(async ([src, w]) => { const im = new Image(); im.src = src; await im.decode(); const h = Math.round(im.height * w / im.width), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h); return c.toDataURL('image/webp', 0.86).split(',')[1]; }, ['data:image/png;base64,' + png.toString('base64'), w]);
          fs.writeFileSync(path.join(dir, name + suf + '.webp'), Buffer.from(b64, 'base64'));
        }
        ghiChup({ the: [name] });
      } catch (e) { console.warn('  Thẻ cắt cận', name, 'không chụp được, GIỮ ảnh cũ. Sửa bộ chọn trong CARDS:', e.message.split('\n')[0]); }
    }
    await conv.close(); await ctx.close();
    console.log('Đã chụp', CARDS.length, 'thẻ cắt cận vào assets/img/app/the/');
  }

  /* ---------- 2. Ảnh chụp ---------- */
  if (!ONLY_DATA) {
    const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'itts-shot-'));
    for (const mode of ['may-tinh', 'dien-thoai']) {
      const mob = mode === 'dien-thoai';
      const ctx = await browser.newContext(mob ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1.5 });
      const p = await ctx.newPage();
      await p.goto(base + '#/'); await choGoi(p); await p.waitForTimeout(800); await vuaSuc(p, base);
      for (const [name, route, act] of SHOTS) {
        if (data.examsOff.some((e) => name.startsWith(e.toLowerCase() + '-'))) { if (!mob) console.log('  Bỏ qua ảnh', name + ': kỳ thi đang ẩn ở app, giữ ảnh cũ'); continue; }
        if (act === 'mentor') { await mentorShot(mob, path.join(tmp, `${mode}__${name}.png`)); continue; }
        await p.goto('about:blank'); await p.goto(base + route); await choGoi(p); await p.waitForTimeout(1300);
        await p.addStyleTag({ content: HIDE });
        try {
          /* Từ 16/12/2026 app chỉ hiện kỳ thi học viên đã mua (A.myExams); tài khoản mẫu chỉ có VSTEP nên phải cho học viên mẫu có thêm khóa APTIS B1,
             lúc đó Thi thử, Luyện tập có tab theo kỳ thi (mang data-ex; tab đang mở là aria-current=page). Không bấm được thì DỪNG (ảnh APTIS sẽ trùng ảnh VSTEP) */
          /* App nhớ kỳ thi xem lần trước (ảnh thi-thu-aptis vừa chọn APTIS): bấm lại VSTEP, không thì ảnh VSTEP ra màn APTIS */
          if (act === 'vstep') { const b = p.locator('[data-ex=VSTEP]').first(); if (await b.count()) { await b.click({ timeout: 5000 }); await p.waitForTimeout(500); if (await p.locator('[data-ex=VSTEP]:is([aria-pressed=true],[aria-current=page])').count() === 0) throw new Error('VSTEP: đã bấm nhưng app chưa chuyển sang VSTEP ở ' + route); } }
          if (act === 'aptis') {
            await p.evaluate(() => { const A = window.App, c = A.findCourse && A.findCourse('aptis-b1'); if (c) c.owned = true; if (A.rerenderView) A.rerenderView(); });
            await p.waitForTimeout(900);
            try { await p.locator('[data-ex=APTIS]').first().click({ timeout: 5000 }); await p.waitForTimeout(500); } catch (e) { throw new Error('APTIS: không chọn được kỳ thi APTIS ở ' + route + ' (app đổi cách chọn kỳ thi?). Dừng để không chụp nhầm ảnh VSTEP.'); }
            if (await p.locator('[data-ex=APTIS]:is([aria-pressed=true],[aria-current=page])').count() === 0) throw new Error('APTIS: đã bấm nhưng app chưa chuyển sang APTIS ở ' + route);
          }
          if (act === 'tvideo') {
            const ok = p.getByRole('button', { name: 'Đã hiểu' }).first(); if (await ok.isVisible().catch(() => false)) await ok.click();
            /* Học viên mẫu đã học xong phần này thì app hiện màn kết quả: bấm Làm lại cả phần để có lại video */
            const lam = p.locator('[data-act=restart]').first(); if (!await p.locator('.tv-cover').count() && await lam.count()) { await lam.click(); await p.waitForTimeout(500); const co = p.locator('[data-dlg="1"]').first(); if (await co.isVisible().catch(() => false)) await co.click(); }
            await p.locator('.tv-cover').click();
            await p.waitForSelector('.tv-ask:not([hidden]) .opt', { timeout: 40000 }); await p.waitForTimeout(600);
            await p.evaluate(() => { const s = document.querySelector('.tv-stage'); let h = s; for (const e of document.querySelectorAll('main h1, main h2, main h3')) if (e.getClientRects().length && e.compareDocumentPosition(s) & 4) h = e; window.scrollBy(0, innerWidth < 700 ? s.getBoundingClientRect().top - 136 : h.getBoundingClientRect().top - 76); });
          }
          if (act === 'doc') {
            if (mob) await p.getByText('Câu hỏi').first().click();
            await p.getByText('Local companies gave it to the workshop.').click();
            if (mob) { await p.waitForTimeout(400); await p.getByText(/đọc\s+đoạn\s+2/i).first().click(); }
          }
        } catch (e) { if (act === 'aptis' || act === 'vstep') throw e; if (act === 'tvideo') { console.warn('  App đổi bài video TOEIC, GIỮ ảnh cũ của', name, '(' + mode + '). Sửa đường dẫn trong SHOTS:', e.message.split('\n')[0]); continue; } /* bài mẫu TOEIC còn đổi: không để một ảnh chặn cả lần đồng bộ */ console.warn('  Không làm được thao tác', act, 'ở', name, '- chụp như đang thấy'); }
        await p.waitForTimeout(700);
        await p.screenshot({ path: path.join(tmp, `${mode}__${name}.png`) });
      }
      await ctx.close();
    }
    /* Đổi sang webp bằng chính Chromium (không cần Python): máy tính rộng 1600px, điện thoại 780px */
    const conv = await browser.newPage();
    for (const f of fs.readdirSync(tmp).sort()) {
      const [mode, name] = f.slice(0, -4).split('__');
      const src = 'data:image/png;base64,' + fs.readFileSync(path.join(tmp, f)).toString('base64');
      /* Bản lớn (máy tính 1600px, điện thoại 780px) và bản nhỏ cho màn nhỏ (800px; 480px và 300px, tên có đuôi -800 / -480 / -300) */
      for (const [w, suf] of mode === 'may-tinh' ? [[1600, ''], [800, '-800']] : [[780, ''], [480, '-480'], [300, '-300']]) {
      const b64 = await conv.evaluate(async ([src, w]) => {
        const im = new Image(); im.src = src; await im.decode();
        const h = Math.round(im.height * w / im.width), c = document.createElement('canvas'); c.width = w; c.height = h;
        const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h);
        return c.toDataURL('image/webp', 0.8).split(',')[1];
      }, [src, w]);
      fs.mkdirSync(path.join(ROOT, 'assets/img/app', mode), { recursive: true });
      fs.writeFileSync(path.join(ROOT, 'assets/img/app', mode, name + suf + '.webp'), Buffer.from(b64, 'base64'));
      }
    }
    await conv.close();
    fs.rmSync(tmp, { recursive: true, force: true });
    /* Ảnh hai kỳ thi phải khác nhau (16/12/2026 từng có ảnh APTIS trùng byte ảnh VSTEP vì không chọn được APTIS) */
    for (const mode of ['may-tinh', 'dien-thoai']) for (const n of ['luyen-tap', 'thi-thu']) {
      const f = (ex) => fs.readFileSync(path.join(ROOT, 'assets/img/app', mode, `${n}-${ex}.webp`));
      if (f('vstep').equals(f('aptis'))) throw new Error(`Ảnh ${mode}/${n}-aptis giống hệt ảnh VSTEP: chưa chọn được kỳ thi APTIS khi chụp`);
    }
    ghiChup({ anh: SHOTS.map((x) => x[0]) });
    console.log('Đã chụp lại', SHOTS.length * 2, 'ảnh vào assets/img/app/');
  }
  await browser.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
