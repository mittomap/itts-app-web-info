/* Canh tấn công (workflow giam-sat-tan-cong.yml, 10 phút/lần). Xem docs/bao-mat.md mục "Tự canh tấn công".
   Đọc 2 loại tín hiệu (chỉ đọc, không in IP hay số điện thoại ra nhật ký công khai):
   1. Web còn sống không: mở trang chủ và /api/health từ máy GitHub (mã lỗi 5xx, quá chậm, không mở được).
   2. Dấu hiệu dồn dập trong database 15 phút gần nhất: lượt đăng nhập sai, số máy (IP) khác nhau đăng nhập sai, lượt gửi form.
   Quyết định (ngưỡng đặt cao để ngày chạy quảng cáo đông khách không bật nhầm):
   - Có dấu hiệu dồn dập: mở issue "Cảnh báo tấn công web (tự động)" (GitHub gửi mail cho anh). Máy chủ vốn đã tự chặn
     (khóa dò mật khẩu, giới hạn form), nên chỉ báo.
   - Web trục trặc 2 lượt liền VÀ có dấu hiệu dồn dập: tự bật Attack Challenge Mode của Vercel 60 phút (Vercel tự tắt khi hết
     hạn; còn bị thì lượt sau bật tiếp), ghi vào issue. Web trục trặc mà không có dấu hiệu tấn công (lỗi code, database,
     Vercel) thì KHÔNG bật màn chặn (bật cũng không giúp gì, chỉ làm khách chờ), chỉ báo.
   Trạng thái giữa các lượt: web_settings khóa 'giam_sat' (JSON, không có dữ liệu cá nhân). */
const db = require('../server/db');
const DOMAIN = process.env.DOMAIN || 'thetutors.edu.vn';
const NG = { /* ngưỡng trong 15 phút */
  loginFails: +process.env.NG_DANG_NHAP_SAI || 150,  /* bình thường gần 0; người quên mật khẩu chỉ vài lượt */
  loginIps: +process.env.NG_MAY_DANG_NHAP_SAI || 30,  /* nhiều máy cùng dò: tấn công phân tán */
  leads: +process.env.NG_DANG_KY || 80,               /* chạy quảng cáo đông nhất cũng hiếm quá 20 lượt / 15 phút */
  chamMs: 8000
};
const PHUT_CHAN = 60;
const GH = process.env.GITHUB_TOKEN, REPO = process.env.GITHUB_REPOSITORY, RUN = process.env.GITHUB_SERVER_URL + '/' + REPO + '/actions/runs/' + process.env.GITHUB_RUN_ID;
const VT = process.env.VERCEL_TOKEN, VP = process.env.VERCEL_PROJECT_ID;

async function mo(url) {
  const t0 = Date.now();
  try {
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 15000);
    const r = await fetch(url, { signal: ctl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; itts-giam-sat)' } }); clearTimeout(tm);
    await r.arrayBuffer();
    return { status: r.status, ms: Date.now() - t0, chan: r.headers.get('x-vercel-mitigated') || '' };
  } catch (e) { return { status: 0, ms: Date.now() - t0, chan: '' }; }
}
const vercel = async (method, path, body, q = '') => {
  const r = await fetch('https://api.vercel.com' + path + q, { method, headers: { Authorization: 'Bearer ' + VT, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  return { ok: r.ok, status: r.status, j: await r.json().catch(() => null) };
};
async function vercelProject() {
  const org = process.env.VERCEL_ORG_ID; let q = org && /^team_/.test(org) ? '?teamId=' + org : '';
  let p = await vercel('GET', `/v9/projects/${VP}`, null, q);
  if (!p.ok) { const t = await vercel('GET', '/v2/teams'); for (const x of (t.j && t.j.teams) || []) { const y = await vercel('GET', `/v9/projects/${VP}`, null, '?teamId=' + x.id); if (y.ok) { p = y; q = '?teamId=' + x.id; break; } } }
  return p.ok ? { q, sec: p.j.security || {} } : null;
}
async function issue(tieuDe, noiDung) {
  if (!GH || !REPO) return console.log('(không có GITHUB_TOKEN: bỏ qua issue)');
  const h = { Authorization: 'Bearer ' + GH, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' };
  const ds = await (await fetch(`https://api.github.com/repos/${REPO}/issues?state=open&per_page=50`, { headers: h })).json();
  const cu = Array.isArray(ds) && ds.find((x) => x.title === tieuDe);
  if (cu) await fetch(cu.comments_url, { method: 'POST', headers: h, body: JSON.stringify({ body: noiDung }) });
  else await fetch(`https://api.github.com/repos/${REPO}/issues`, { method: 'POST', headers: h, body: JSON.stringify({ title: tieuDe, body: noiDung }) });
}

(async () => {
  /* 1. Web còn sống không */
  const trang = await mo(`https://${DOMAIN}/`), api = await mo(`https://${DOMAIN}/api/health`);
  const hong = (x) => (x.status === 0 || x.status >= 500 || x.ms > NG.chamMs) && !x.chan;
  const trucTrac = hong(trang) || hong(api);
  console.log(`Trang chủ: ${trang.status} ${trang.ms}ms${trang.chan ? ' (đang có màn chặn: ' + trang.chan + ')' : ''} · API: ${api.status} ${api.ms}ms`);

  /* 2. Dấu hiệu dồn dập trong database */
  let s = { loginFails: 0, loginIps: 0, leads: 0 }, st = { trucTrac: 0 };
  if (db.dbUrl()) {
    try {
      s = (await db.q(`select (select count(*) from web_login_fails where at > now() - interval '15 minutes')::int as "loginFails",
                              (select count(distinct ip) from web_login_fails where at > now() - interval '15 minutes')::int as "loginIps",
                              (select count(*) from web_leads where created_at > now() - interval '15 minutes')::int as leads`)).rows[0];
      const r = await db.q(`select value from web_settings where key = 'giam_sat'`); if (r.rows[0]) st = JSON.parse(r.rows[0].value);
    } catch (e) { console.log('Chưa đọc được database: ' + e.message); }
  }
  console.log(`15 phút qua: ${s.loginFails} lượt đăng nhập sai từ ${s.loginIps} máy, ${s.leads} lượt gửi form`);
  const dauHieu = [];
  if (s.loginFails >= NG.loginFails) dauHieu.push(`${s.loginFails} lượt đăng nhập sai (ngưỡng ${NG.loginFails})`);
  if (s.loginIps >= NG.loginIps) dauHieu.push(`đăng nhập sai từ ${s.loginIps} máy khác nhau (ngưỡng ${NG.loginIps})`);
  if (s.leads >= NG.leads) dauHieu.push(`${s.leads} lượt gửi form (ngưỡng ${NG.leads})`);

  st.trucTrac = trucTrac ? (st.trucTrac || 0) + 1 : 0;
  let batChan = false;
  if (trucTrac && st.trucTrac >= 2 && dauHieu.length && VT && VP) {
    const p = await vercelProject();
    if (p && !p.sec.attackModeEnabled) {
      const den = Date.now() + PHUT_CHAN * 60000;
      const x = await vercel('POST', '/v1/security/attack-mode', { projectId: VP, attackModeEnabled: true, attackModeActiveUntil: den }, p.q);
      batChan = x.ok; console.log(`Bật Attack Challenge Mode ${PHUT_CHAN} phút: ${x.status}`);
    } else if (p) console.log('Attack Challenge Mode đang bật sẵn');
  }
  if (db.dbUrl()) {
    try { await db.q(`insert into web_settings (key, value) values ('giam_sat', $1) on conflict (key) do update set value = excluded.value, updated_at = now()`, [JSON.stringify({ trucTrac: st.trucTrac, luc: new Date().toISOString() })]); } catch (e) { /* bảng chưa có */ }
    await db.close().catch(() => {});
  }

  /* Báo */
  const gio = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
  if (batChan) await issue('Cảnh báo tấn công web (tự động)', `**${gio}: đã tự bật màn chặn (Attack Challenge Mode) ${PHUT_CHAN} phút.** Web trục trặc 2 lượt kiểm liền và có dấu hiệu: ${dauHieu.join('; ')}. Vercel tự tắt khi hết hạn; còn bị thì lượt kiểm sau bật tiếp. Tắt sớm: Actions › Tường lửa Vercel › tat-thu-thach. [Lượt kiểm](${RUN})`);
  else if (dauHieu.length) await issue('Cảnh báo tấn công web (tự động)', `**${gio}: có dấu hiệu dồn dập** (${dauHieu.join('; ')}). Máy chủ đang tự chặn (khóa dò mật khẩu, giới hạn form); web ${trucTrac ? 'đang trục trặc' : 'vẫn chạy bình thường'}, chưa bật màn chặn. [Lượt kiểm](${RUN})`);
  else if (trucTrac && st.trucTrac === 2) await issue('Web trục trặc (tự động)', `**${gio}: web trục trặc 2 lượt kiểm liền** (trang chủ ${trang.status} ${trang.ms}ms, API ${api.status} ${api.ms}ms) nhưng không có dấu hiệu tấn công: có thể lỗi code, database hoặc Vercel. Không bật màn chặn. [Lượt kiểm](${RUN})`);
  console.log(batChan ? 'KẾT QUẢ: đã bật màn chặn' : dauHieu.length ? 'KẾT QUẢ: có dấu hiệu dồn dập, đã báo' : trucTrac ? 'KẾT QUẢ: web trục trặc, theo dõi lượt sau' : 'KẾT QUẢ: bình thường');
})().catch((e) => { console.log('::error::' + e.message); process.exit(1); });
