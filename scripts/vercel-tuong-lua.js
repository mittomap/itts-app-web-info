/* Tường lửa Vercel của web (gọi từ workflow vercel-tuong-lua.yml). VIEC=xem: in cài đặt (không in token, không in IP);
   VIEC=tat-thu-thach: tắt Attack Challenge Mode, Bot Protection chuyển sang chỉ ghi nhật ký (log), tắt các luật tự đặt có hành động
   challenge. Sau đó mở thử trang chủ như trình duyệt, máy đọc Facebook, Googlebot: phải ra 200, không còn x-vercel-mitigated. */
const API = 'https://api.vercel.com';
const T = process.env.VERCEL_TOKEN, P = process.env.VERCEL_PROJECT_ID, VIEC = process.env.VIEC || 'xem';
if (!T || !P) { console.log('::error::Thiếu secret VERCEL_TOKEN hoặc VERCEL_PROJECT_ID'); process.exit(1); }
const call = async (method, path, body) => {
  const r = await fetch(API + path, { method, headers: { Authorization: 'Bearer ' + T, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) { /* không phải JSON */ }
  return { ok: r.ok, status: r.status, j, t: t.slice(0, 400) };
};
(async () => {
  /* Project thuộc tài khoản hay team nào */
  let q = process.env.VERCEL_ORG_ID && /^team_/.test(process.env.VERCEL_ORG_ID) ? '?teamId=' + process.env.VERCEL_ORG_ID : '';
  let proj = await call('GET', `/v9/projects/${P}${q}`);
  if (!proj.ok) { const teams = await call('GET', '/v2/teams'); for (const t of (teams.j && teams.j.teams) || []) { const x = await call('GET', `/v9/projects/${P}?teamId=${t.id}`); if (x.ok) { proj = x; q = '?teamId=' + t.id; break; } } }
  if (!proj.ok) { console.log('::error::Không mở được project (' + proj.status + ')'); process.exit(1); }
  const amp = q ? '&' + q.slice(1) : '';
  const sec = proj.j.security || {};
  { const tid = q ? q.slice(8) : ''; const acc = tid ? await call('GET', `/v2/teams/${tid}`) : await call('GET', '/v2/user');
    const b = tid ? (acc.j || {}).billing : ((acc.j || {}).user || {}).billing; console.log('Gói Vercel:', (b && b.plan) || '(không đọc được)', tid ? '(team)' : '(tài khoản cá nhân)'); }
  console.log('Attack Challenge Mode:', sec.attackModeEnabled ? 'ĐANG BẬT' + (sec.attackModeActiveUntil ? ' tới ' + new Date(sec.attackModeActiveUntil).toISOString() : '') : 'tắt');
  const fw = await call('GET', `/v1/security/firewall/config/active?projectId=${P}${amp}`);
  const cfg = fw.ok ? fw.j || {} : {};
  if (!fw.ok) console.log('Không đọc được cấu hình tường lửa:', fw.status, fw.t);
  console.log('Tường lửa:', cfg.firewallEnabled === false ? 'tắt' : 'bật');
  console.log('Luật có sẵn (managedRules):', JSON.stringify(cfg.managedRules || {}));
  const rules = cfg.rules || [];
  rules.forEach((r) => console.log(`Luật tự đặt: "${r.name}" ${r.active ? 'bật' : 'tắt'}, hành động ${JSON.stringify((r.action || {}).mitigate || r.action)}`));
  if (!rules.length) console.log('Không có luật tự đặt');
  if (VIEC === 'tat-thu-thach') {
    if (sec.attackModeEnabled) { const x = await call('POST', `/v1/security/attack-mode${q}`, { projectId: P, attackModeEnabled: false }); console.log('Tắt Attack Challenge Mode:', x.status, x.ok ? 'xong' : x.t); }
    for (const id of ['bot_protection']) /* ai_bots đặt hành động theo nhóm, vốn đã là log */ {
      const m = (cfg.managedRules || {})[id];
      if (m && m.active && m.action !== 'log') { const x = await call('PATCH', `/v1/security/firewall/config?projectId=${P}${amp}`, { action: 'managedRules.update', id, value: { active: true, action: 'log' } }); console.log(`${id} chuyển sang chỉ ghi nhật ký:`, x.status, x.ok ? 'xong' : x.t); }
    }
    for (const r of rules) {
      const act = ((r.action || {}).mitigate || {}).action;
      if (r.active && act === 'challenge') { const x = await call('PATCH', `/v1/security/firewall/config?projectId=${P}${amp}`, { action: 'rules.update', id: r.id, value: Object.assign({}, r, { active: false, id: undefined }) }); console.log(`Tắt luật "${r.name}":`, x.status, x.ok ? 'xong' : x.t); }
    }
    await new Promise((ok) => setTimeout(ok, 20000));
  }
  /* Mở thử như trình duyệt và máy đọc link */
  let bad = 0;
  for (const [ten, ua] of [['trình duyệt', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'], ['Facebook', 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)'], ['Zalo', 'Mozilla/5.0 (compatible; Zalo)']]) {
    const r = await fetch('https://thetutors.edu.vn/', { headers: { 'User-Agent': ua } });
    const m = r.headers.get('x-vercel-mitigated');
    console.log(`${m ? 'BỊ CHẶN' : 'ok'} ${ten}: ${r.status}${m ? ' (' + m + ')' : ''}`);
    if (m) bad++;
  }
  if (bad && VIEC === 'tat-thu-thach') { console.log('::warning::Vẫn còn màn thử thách: xem bảng điều khiển Vercel › Firewall (docs/bao-mat.md)'); process.exit(1); }
})().catch((e) => { console.log('::error::' + e.message); process.exit(1); });
