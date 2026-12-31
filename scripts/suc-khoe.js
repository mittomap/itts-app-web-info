#!/usr/bin/env node
/* Kiểm tra sức khỏe web mỗi ngày (workflow .github/workflows/suc-khoe-web.yml), CHỈ ĐỌC: không đăng web, không sửa database,
   không gửi form thật, không thử đăng nhập (tránh khóa tài khoản). Viết báo cáo dễ đọc cho người không biết code.
   Mỗi mục: ok / chú ý (vàng, web vẫn chạy nhưng cần ai đó xem) / lỗi (đỏ, web hoặc form đang hỏng).
   Ra: suc-khoe.md (báo cáo) và mã thoát 1 khi có mục lỗi. Không in đường dẫn trang quản trị, chuỗi database hay token.
   Chạy tay: node scripts/suc-khoe.js [tên miền]   (thêm URL_DATABASE, VERCEL_TOKEN, VERCEL_PROJECT_ID, GITHUB_TOKEN nếu có) */
const fs = require('fs');
const tls = require('tls');
const { execSync } = require('child_process');

const DOMAIN = process.argv[2] || 'thetutors.edu.vn';
const B = 'https://' + DOMAIN;
const REPO = process.env.GITHUB_REPOSITORY || 'mittomap/itts-app-web-info';
const rows = []; /* [mức, mục, chi tiết] */
const add = (lv, item, detail) => { rows.push([lv, item, detail]); console.log(lv.padEnd(6) + item + ': ' + detail); };
const ok = (i, d) => add('ok', i, d), warn = (i, d) => add('chu-y', i, d), bad = (i, d) => add('loi', i, d);
const daysTo = (d) => Math.floor((new Date(d) - Date.now()) / 864e5);
const get = async (url, opt = {}) => { const c = new AbortController(); const t = setTimeout(() => c.abort(), 20000); try { return await fetch(url, { ...opt, signal: c.signal }); } finally { clearTimeout(t); } };

/* Bản Node hết hỗ trợ (nodejs.org/en/about/previous-releases). Gần ngày này Vercel ngừng cho đăng bản mới: docs/bao-tri.md */
const NODE_EOL = { '20': '2026-04-30', '22': '2027-04-30', '24': '2028-04-30', '26': '2029-04-30' };

/* Video giới thiệu: cảnh nào không quay được thì web giữ video cũ, nhắc để sửa kịch bản (docs/video.md) */
function video() {
  let V; try { V = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '../src/video.json'), 'utf8')); } catch (e) { return; }
  if ((V.loi || []).length) warn('Video giới thiệu', 'web đang giữ video cũ vì app đổi: ' + V.loi.join('; ') + '. Sửa kịch bản trong video/canh/');
  else ok('Video giới thiệu', Object.keys(V.phim || {}).length + ' video khớp với app');
}

async function pages() {
  let OFF = []; try { OFF = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '../src/app-data.json'), 'utf8')).examsOff || []; } catch (e) { /* chưa có dữ liệu app */ }
  /* Kỳ thi app đang ẩn: địa chỉ cũ phải về trang chủ (vercel.json, build.js ghi), không ra trang lỗi */
  for (const e of OFF) { const u = '/' + e.toLowerCase() + '/'; try { const r = await get(B + u, { redirect: 'manual' }), l = r.headers.get('location') || ''; if (r.status >= 300 && r.status < 400 && new URL(l, B).pathname === '/') ok('Trang ' + u, 'đang ẩn, đưa về trang chủ'); else bad('Trang ' + u, 'kỳ thi đang ẩn mà địa chỉ này trả về mã ' + r.status + ', phải chuyển về trang chủ'); } catch (x) { bad('Trang ' + u, 'không mở được: ' + x.message); } }
  for (const [p, must] of [['', 'VSTEP'], ['vstep/', 'VSTEP'], ['aptis/', 'APTIS'], ...(OFF.includes('TOEIC') ? [] : [['toeic/', 'TOEIC']]), ...require('./chinh-sach-ds.js').slugs().map((x) => [x + '/', '']), ['sitemap.xml', 'urlset'], ['robots.txt', 'Sitemap']]) {
    try {
      const r = await get(B + '/' + p); const t = await r.text();
      if (r.status !== 200) bad('Trang /' + p, 'trả về mã ' + r.status);
      else if (must && !t.includes(must)) bad('Trang /' + p, 'mở được nhưng thiếu nội dung (không thấy "' + must + '")');
      else ok('Trang /' + p, 'mở được (' + Math.round(t.length / 1024) + ' KB)');
    } catch (e) { bad('Trang /' + p, 'không mở được: ' + e.message); }
  }
  try { /* www phải chuyển về tên miền chính */
    const r = await get('https://www.' + DOMAIN + '/', { redirect: 'manual' });
    const loc = r.headers.get('location') || '';
    if (r.status >= 300 && r.status < 400 && loc.startsWith(B)) ok('www.' + DOMAIN, 'chuyển về ' + DOMAIN);
    else warn('www.' + DOMAIN, 'chưa chuyển hướng đúng (mã ' + r.status + ')');
  } catch (e) { warn('www.' + DOMAIN, 'không mở được: ' + e.message); }
}

async function dns() {
  /* Hỏi DNS công khai của Google. Tên miền còn bản ghi 127.0.0.1 thì một phần khách (máy chọn trúng bản ghi đó) không vào được web */
  const { Resolver } = require('dns').promises; const r = new Resolver(); r.setServers(['8.8.8.8', '1.1.1.1']);
  for (const [host, lvBad] of [[DOMAIN, bad], ['www.' + DOMAIN, warn]]) {
    try {
      const a = await r.resolve4(host).catch(() => []);
      if (!a.length) lvBad('Tên miền ' + host, 'không có địa chỉ (DNS), kiểm tra ở PA Việt Nam');
      else if (a.includes('127.0.0.1')) lvBad('Tên miền ' + host, 'còn bản ghi sai 127.0.0.1 (' + a.join(', ') + '): ' + (host === DOMAIN ? 'MỘT PHẦN KHÁCH KHÔNG VÀO ĐƯỢC WEB' : 'ai gõ www sẽ không vào được') + '. Xóa bản ghi này ở PA Việt Nam, xem README mục Tên miền riêng');
      else ok('Tên miền ' + host, 'trỏ đúng (' + a.join(', ') + ')');
    } catch (e) { warn('Tên miền ' + host, e.message); }
  }
}

async function api() {
  try {
    const h = await (await get(B + '/api/health')).json();
    if (h.ok && h.db) ok('Máy chủ và database', 'trả lời bình thường');
    else if (h.ok) bad('Máy chủ và database', 'máy chủ chạy nhưng KHÔNG nối được database: form tư vấn chuyển sang Zalo, Quản trị web không vào được');
    else bad('Máy chủ và database', 'trả lời lạ');
  } catch (e) { bad('Máy chủ và database', 'không trả lời: ' + e.message); }
  try { /* Gửi form thiếu họ tên: máy chủ phải từ chối (400) mà không ghi gì. Chứng tỏ đường nhận form còn sống, không tạo đăng ký giả */
    const r = await get(B + '/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: '' }) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 400 && j.error === 'bad_name') ok('Form đăng ký tư vấn', 'đường nhận form hoạt động (thử gửi thiếu tên, máy chủ từ chối đúng, không ghi gì)');
    else bad('Form đăng ký tư vấn', 'trả lời lạ (mã ' + r.status + ')');
  } catch (e) { bad('Form đăng ký tư vấn', 'không trả lời: ' + e.message); }
  try {
    const r = await get(B + '/api/users');
    if (r.status === 401) ok('Đăng nhập Quản trị web', 'cổng đăng nhập còn chặn người lạ (401)');
    else bad('Đăng nhập Quản trị web', 'trả lời lạ (mã ' + r.status + ')');
  } catch (e) { bad('Đăng nhập Quản trị web', 'không trả lời: ' + e.message); }
}

function cert() {
  return new Promise((res) => {
    const s = tls.connect({ host: DOMAIN, port: 443, servername: DOMAIN, timeout: 15000 }, () => {
      const c = s.getPeerCertificate(); s.end();
      const d = daysTo(c.valid_to);
      if (d < 7) bad('Chứng chỉ HTTPS', 'còn ' + d + ' ngày (Vercel tự gia hạn; sắp hết là tên miền trỏ sai hoặc tài khoản Vercel có vấn đề)');
      else if (d < 20) warn('Chứng chỉ HTTPS', 'còn ' + d + ' ngày, Vercel thường tự gia hạn trước 30 ngày');
      else ok('Chứng chỉ HTTPS', 'còn ' + d + ' ngày');
      res();
    });
    s.on('error', (e) => { bad('Chứng chỉ HTTPS', e.message); res(); });
    s.on('timeout', () => { s.destroy(); bad('Chứng chỉ HTTPS', 'quá thời gian'); res(); });
  });
}

async function database() {
  if (!process.env.URL_DATABASE) return warn('Dung lượng database', 'chưa có secret URL_DATABASE nên không đo được');
  const db = require('../server/db');
  try {
    const r = (await db.q(`select pg_database_size(current_database())::bigint as all,
      (select coalesce(sum(pg_total_relation_size(c.oid)), 0) from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind = 'r' and c.relname like 'web\\_%')::bigint as web,
      (select count(*) from web_leads where created_at > now() - interval '7 days')::int as leads7`)).rows[0];
    const mb = (x) => (Number(x) / 1048576).toFixed(1) + ' MB';
    /* Gói miễn phí của Neon (Postgres của Vercel) cho 0,5 GB mỗi project (12/2026). Database dùng chung với app nên báo cả tổng */
    const msg = 'cả database ' + mb(r.all) + ', riêng bảng web ' + mb(r.web) + '; 7 ngày qua có ' + r.leads7 + ' đăng ký tư vấn';
    if (Number(r.all) > 450 * 1048576) bad('Dung lượng database', msg + '. Sắp chạm 0,5 GB của gói miễn phí');
    else if (Number(r.all) > 350 * 1048576) warn('Dung lượng database', msg + '. Đã quá 70% của 0,5 GB gói miễn phí');
    else ok('Dung lượng database', msg);
  } catch (e) { bad('Dung lượng database', 'không đọc được: ' + e.message.replace(/postgres(ql)?:\/\/\S+/g, '<database>')); }
  finally { await db.close().catch(() => {}); }
}

async function gh(path) {
  const r = await get('https://api.github.com/repos/' + REPO + path, { headers: { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN, Accept: 'application/vnd.github+json' } });
  if (!r.ok) throw new Error('GitHub trả ' + r.status); return r.json();
}

async function actions() {
  if (!process.env.GITHUB_TOKEN) return warn('Máy chạy tự động (Actions)', 'không có GITHUB_TOKEN nên không xem được');
  try {
    /* Lượt hỏng vẫn xanh (scripts/bao-loi.js), nên đọc dấu ✗ ở commit của mọi lượt chạy trong ngày, lấy cả lỗi đã tự hết trong 24 giờ qua */
    const since = new Date(Date.now() - 864e5).toISOString(), ds = [];
    const luot = []; for (let t = 1; t <= 4; t++) { const x = (await gh('/actions/runs?per_page=100&page=' + t + '&created=>' + since)).workflow_runs || []; luot.push(...x); if (x.length < 100) break; }
    for (const sha of new Set(luot.map((x) => x.head_sha))) ds.push(...await gh('/commits/' + sha + '/statuses?per_page=100'));
    const moi = require('./bao-loi').moiNhat(ds), hong = [...new Set(ds.filter((s) => s.state === 'failure' && s.created_at > since || moi[s.context] === s && s.state === 'failure').map((s) => s.context))].filter((t) => t !== 'Sức khỏe web');
    if (!hong.length) ok('Máy chạy tự động (Actions)', Object.keys(moi).length + ' việc, không việc nào hỏng trong 24 giờ qua');
    else warn('Máy chạy tự động (Actions)', 'hỏng trong 24 giờ qua: ' + hong.map((t) => t + (moi[t].state === 'failure' ? ' (đang hỏng)' : ' (đã đạt lại)')).join(', ') + '. Web đang chạy vẫn giữ nguyên bản cũ; xem dấu ✗ ở commit');
  } catch (e) { warn('Máy chạy tự động (Actions)', e.message); }
  try { /* Bản sao lưu gần nhất phải trong 30 giờ và đã thử khôi phục được */
    const runs = (await gh('/actions/workflows/sao-luu-db.yml/runs?per_page=10&status=completed')).workflow_runs || [];
    const last = runs.find((r) => r.event !== 'push');
    /* Lượt "xanh" mà không có file (thiếu secret BACKUP_PASSPHRASE) thì chưa có bản sao lưu nào */
    const files = last ? ((await gh('/actions/runs/' + last.id + '/artifacts')).total_count || 0) : 0;
    if (!last) warn('Sao lưu database', 'chưa có lượt sao lưu nào');
    else {
      const h = Math.round((Date.now() - new Date(last.created_at)) / 36e5);
      if ((await gh('/actions/runs/' + last.id + '/jobs')).jobs.some((x) => x.name === 'sao-luu' && x.conclusion !== 'success')) bad('Sao lưu database', 'lượt gần nhất (' + h + ' giờ trước) bị lỗi');
      else if (!files) warn('Sao lưu database', 'CHƯA CÓ BẢN SAO LƯU: thiếu secret BACKUP_PASSPHRASE (mật khẩu mã hóa) nên lượt sao lưu không lưu gì. Xem docs/bao-tri.md mục 6');
      else if (h > 30) warn('Sao lưu database', 'lượt thành công gần nhất cách đây ' + h + ' giờ');
      else ok('Sao lưu database', 'đã sao lưu và thử khôi phục được, ' + h + ' giờ trước');
    }
  } catch (e) { warn('Sao lưu database', e.message); }
  try { /* GitHub tắt lịch chạy của repo công khai sau 60 ngày không có commit. Workflow này tự ghi một dòng khi đã quá 40 ngày */
    const c = await gh('/commits/main');
    const d = Math.floor((Date.now() - new Date(c.commit.committer.date)) / 864e5);
    ok('Lần sửa gần nhất trên main', d + ' ngày trước' + (d > 40 ? ' (đã ghi nhật ký để GitHub không tắt lịch chạy)' : ''));
    fs.writeFileSync('.giu-lich', d > 40 ? '1' : '0');
  } catch (e) { warn('Lần sửa gần nhất trên main', e.message); }
}

/* Phút GitHub Actions: repo CÔNG KHAI dùng máy chạy chuẩn miễn phí, không giới hạn. Repo RIÊNG TƯ (gói Free) chỉ có 2.000 phút/tháng
   cho cả tài khoản, mỗi việc làm tròn lên 1 phút. Nếu repo nào bị chuyển sang riêng tư thì đếm phút 30 ngày qua và báo. docs/bao-tri.md mục 8 */
const REPOS = [REPO, 'mittomap/ITTs-Appweb'];
async function minutes() {
  if (!process.env.GITHUB_TOKEN) return;
  const H = { headers: { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN, Accept: 'application/vnd.github+json' } };
  let priv = 0, used = 0, err = 0;
  for (const repo of REPOS) {
    try {
      const r = await get('https://api.github.com/repos/' + repo, H); if (!r.ok) throw new Error('GitHub trả ' + r.status);
      if (!(await r.json()).private) continue;
      priv++;
      const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
      for (let page = 1; page <= 10; page++) {
        const j = await (await get('https://api.github.com/repos/' + repo + '/actions/runs?per_page=100&status=completed&created=>' + since + '&page=' + page, H)).json();
        const runs = j.workflow_runs || []; if (!runs.length) break;
        for (const x of runs) if (x.run_started_at) used += Math.max(1, Math.ceil((new Date(x.updated_at) - new Date(x.run_started_at)) / 6e4));
      }
    } catch (e) { err++; warn('Phút GitHub Actions', repo + ': ' + e.message); }
  }
  if (err) return;
  if (!priv) return ok('Phút GitHub Actions', 'cả 2 repo đều công khai: máy chạy tự động miễn phí, không giới hạn phút');
  const msg = priv + ' repo đang RIÊNG TƯ, 30 ngày qua dùng khoảng ' + used + ' / 2.000 phút miễn phí';
  if (used > 1800) bad('Phút GitHub Actions', msg + '. Sắp hết: chuyển repo về công khai hoặc giảm lịch chạy (docs/bao-tri.md mục 8)');
  else if (used > 1200) warn('Phút GitHub Actions', msg + ', đã quá 60%. Xem docs/bao-tri.md mục 8');
  else ok('Phút GitHub Actions', msg);
}

/* Khóa GitHub cho nút Xuất bản trong Quản trị web (đưa lên web ngay): còn dùng được không, còn bao lâu hết hạn. docs/bao-tri.md mục 9 */
async function dispatchToken() {
  const T = process.env.GH_DISPATCH_TOKEN;
  if (!T) return warn('Xuất bản lên web ngay', 'chưa bật (thiếu secret GH_DISPATCH_TOKEN): bấm Xuất bản phải chờ lượt tự động, có khi vài giờ. Xem docs/bao-tri.md mục 9');
  try {
    const r = await get('https://api.github.com/repos/' + REPO + '/actions/workflows/dong-bo-app.yml', { headers: { Authorization: 'Bearer ' + T, Accept: 'application/vnd.github+json' } });
    if (r.status === 401) return bad('Xuất bản lên web ngay', 'khóa GitHub hết hạn hoặc bị thu hồi: bấm Xuất bản sẽ phải chờ vài giờ. Tạo khóa mới theo docs/bao-tri.md mục 9');
    if (!r.ok) return warn('Xuất bản lên web ngay', 'GitHub trả ' + r.status);
    const exp = r.headers.get('github-authentication-token-expiration');
    if (!exp) return ok('Xuất bản lên web ngay', 'đang bật, khóa không có hạn');
    const d = daysTo(exp.replace(' UTC', 'Z').replace(' ', 'T').replace(/ \+0000$/, 'Z'));
    if (d < 14) bad('Xuất bản lên web ngay', 'khóa GitHub hết hạn sau ' + d + ' ngày: tạo khóa mới theo docs/bao-tri.md mục 9');
    else if (d < 45) warn('Xuất bản lên web ngay', 'khóa GitHub hết hạn sau ' + d + ' ngày, nhớ tạo khóa mới (docs/bao-tri.md mục 9)');
    else ok('Xuất bản lên web ngay', 'đang bật, khóa còn ' + d + ' ngày');
  } catch (e) { warn('Xuất bản lên web ngay', e.message); }
}

async function vercel() {
  const T = process.env.VERCEL_TOKEN, P = process.env.VERCEL_PROJECT_ID;
  if (!T || !P) return warn('Vercel', 'chưa có VERCEL_TOKEN, VERCEL_PROJECT_ID nên không xem được');
  const H = { headers: { Authorization: 'Bearer ' + T } };
  try {
    let pj = null, q = '';
    for (const team of ['', ...(((await (await get('https://api.vercel.com/v2/teams', H)).json()).teams || []).map((t) => t.id))]) {
      q = team ? '?teamId=' + team : ''; const r = await get('https://api.vercel.com/v9/projects/' + P + q, H); if (r.ok) { pj = await r.json(); break; }
    }
    if (!pj) return warn('Vercel', 'token không mở được project (token hết hạn hoặc bị thu hồi?): web vẫn chạy, nhưng không đăng bản mới được');
    const major = String(pj.nodeVersion || '').split('.')[0];
    const eol = NODE_EOL[major];
    if (!eol) warn('Phiên bản Node trên Vercel', (pj.nodeVersion || 'không rõ') + ', chưa có trong bảng hạn ở scripts/suc-khoe.js');
    else if (daysTo(eol) < 0) bad('Phiên bản Node trên Vercel', pj.nodeVersion + ' đã hết hỗ trợ từ ' + eol + ': web đang chạy vẫn sống nhưng Vercel sẽ chặn đăng bản mới. Xem docs/bao-tri.md mục Nâng Node');
    else if (daysTo(eol) < 180) warn('Phiên bản Node trên Vercel', pj.nodeVersion + ' hết hỗ trợ ngày ' + eol + ' (còn ' + daysTo(eol) + ' ngày). Lên kế hoạch nâng, xem docs/bao-tri.md');
    else ok('Phiên bản Node trên Vercel', pj.nodeVersion + ', hỗ trợ tới ' + eol);
    const dep = ((await (await get('https://api.vercel.com/v6/deployments?projectId=' + P + '&target=production&limit=1' + (q ? '&' + q.slice(1) : ''), H)).json()).deployments || [])[0];
    if (dep) ok('Bản đang chạy trên Vercel', 'đăng ' + Math.floor((Date.now() - dep.created) / 864e5) + ' ngày trước, trạng thái ' + (dep.state || dep.readyState));
  } catch (e) { warn('Vercel', e.message); }
}

function versions() {
  /* Chỉ BÁO lỗ hổng của thư viện chạy trên máy chủ (pg); không tự cập nhật. Có mức cao thì người làm dev xem docs/bao-tri.md */
  try {
    let out; try { out = execSync('npm audit --omit=dev --json', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { out = e.stdout; }
    const v = (JSON.parse(out || '{}').metadata || {}).vulnerabilities || {};
    const hi = (v.high || 0) + (v.critical || 0);
    if (hi) warn('Thư viện máy chủ', hi + ' lỗ hổng mức cao trong thư viện (đã khóa phiên bản, KHÔNG tự cập nhật). Dev xem docs/bao-tri.md mục Cập nhật thư viện');
    else ok('Thư viện máy chủ', 'không có lỗ hổng mức cao đã biết');
  } catch (e) { warn('Thư viện máy chủ', 'không kiểm được: ' + e.message); }
  const major = process.versions.node.split('.')[0], eol = NODE_EOL[major];
  if (eol && daysTo(eol) < 180) warn('Node của máy chạy tự động', 'Node ' + major + ' hết hỗ trợ ' + eol + ', xem docs/bao-tri.md');
}

(async () => {
  { /* Web có theo kịp bản admin app vừa xuất bản không: lệch quá lâu là lượt dựng đang hỏng */
    const XB = require('./app-xuat-ban.js'), n = await XB.soBan(15000), cu = XB.daLay(); if (n === null) warn('Giá theo admin app', 'không đọc được ' + XB.goc() + ', web giữ giá của bản số ' + cu); else if (n !== cu) warn('Giá theo admin app', `admin app ở bản số ${n}, web còn ở bản số ${cu}. Lượt dựng vừa rồi có thể hỏng, xem dấu ✗ ở commit`); else ok('Giá theo admin app', 'web đang theo bản số ' + cu); }
  await dns(); await pages(); video(); await api(); await cert(); await database(); await actions(); await minutes(); await dispatchToken(); await vercel(); versions();
  const now = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
  const nBad = rows.filter((r) => r[0] === 'loi').length, nWarn = rows.filter((r) => r[0] === 'chu-y').length;
  const head = nBad ? '🔴 Có ' + nBad + ' mục LỖI' + (nWarn ? ', ' + nWarn + ' mục cần chú ý' : '') : nWarn ? '🟡 Web chạy bình thường, ' + nWarn + ' mục cần chú ý' : '🟢 Mọi thứ bình thường';
  const icon = { ok: '🟢', 'chu-y': '🟡', loi: '🔴' };
  const md = `## Sức khỏe ${DOMAIN}: ${head}\n\nKiểm lúc ${now} (giờ Việt Nam). Chỉ đọc, không thay đổi gì trên web. Gặp mục đỏ hay vàng: xem **docs/bao-tri.md**, mục "Khi có lỗi".\n\n| | Mục | Chi tiết |\n|---|---|---|\n` +
    rows.map((r) => `| ${icon[r[0]]} | ${r[1]} | ${String(r[2]).replace(/\|/g, '/')} |`).join('\n') + '\n';
  fs.writeFileSync('suc-khoe.md', md);
  fs.writeFileSync('.suc-khoe-tom-tat', head);
  process.exit(nBad ? 1 : 0);
})();
