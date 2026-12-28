#!/usr/bin/env node
/* Lượt chạy GitHub hỏng thì KHÔNG gửi mail nào (anh dặn 23/12/2026), lỗi ghi vào commit để người làm và các thread đọc.
   File này có ở cả hai repo (itts-appweb, itts-app-web-info), giống hệt nhau: sửa một bên thì chép sang bên kia.

     node scripts/bao-loi.js xem          ĐỌC LỖI: việc nào của hai repo đang đạt, đang hỏng, hỏng từ lúc nào (cần gh đã đăng nhập).
                                          Có việc hỏng thì mã thoát 1. Đừng nhìn lượt chạy xanh hay đỏ: lượt hỏng cũng xanh.

   GitHub gửi mail cho mỗi lượt đỏ, mỗi lượt bị hủy, mỗi issue và bình luận mới. Nên trong workflow:
     - việc chính có continue-on-error: true, bước cuối ghi outputs.dat; việc sau chỉ chạy khi dat có giá trị, nên bản hỏng không được đăng,
     - việc cuối "Báo kết quả" chạy  node scripts/bao-loi.js ket-qua  với env TEN (tên việc), LOI (rỗng = đạt; có chữ = phần hỏng):
       ghi dấu ✓ / ✗ vào commit, luôn xong xanh,
     - lượt đẩy đang chờ mà đã có lượt mới hơn: node scripts/bao-loi.js xep-hang  ghi bo=1 để tự bỏ qua, không bị hủy. */
const fs = require('fs');
const REPOS = ['mittomap/itts-appweb', 'mittomap/itts-app-web-info'], SO_LUOT = 12;
/* Lượt tự bỏ qua vì đã có bản mới hơn: mọi việc trừ việc xếp hàng đều skipped */
const boQua = (jobs) => jobs.every((j) => j.conclusion === 'skipped' || /^Có bản mới hơn/.test(j.name));

/* Lượt nào còn chờ và mới hơn lượt này thì lượt này thừa. Lượt theo lịch không tính: có khi nó tự bỏ qua */
const coLuotMoiHon = (runs, so) => runs.some((r) => r.status !== 'completed' && r.run_number > so && r.event !== 'schedule' && r.head_branch === 'main');

/* truoc: kết quả gần nhất cùng tên hoặc null. Vẫn hỏng thì giữ mốc giờ hỏng đầu tiên */
function ketQua(loi, truoc, gio) {
  loi = (loi || '').replace(/\s+/g, ' ').trim();
  if (!loi) return { state: 'success', description: 'Đạt' };
  const tu = (truoc && truoc.state === 'failure' && (/\(từ (\S+Z)\)/.exec(truoc.description || '') || [])[1]) || new Date(gio).toISOString().slice(0, 16) + 'Z';
  return { state: 'failure', description: `Hỏng: ${loi.slice(0, 100)} (từ ${tu})` };
}
/* Mới nhất của từng tên việc trong các commit gần đây */
function moiNhat(ds) {
  const m = {}; ds.forEach((s) => { if (!m[s.context] || s.created_at > m[s.context].created_at) m[s.context] = s; });
  return m;
}
module.exports = { coLuotMoiHon, ketQua, moiNhat };

/* Đọc theo từng workflow (không theo commit: một ngày có hàng trăm commit, việc chạy mỗi đêm sẽ trôi mất) */
function xem() {
  const gh = (d) => JSON.parse(require('child_process').execFileSync('gh', ['api', d], { encoding: 'utf8', maxBuffer: 1e8 }));
  let hong = 0;
  for (const r of REPOS) {
    console.log(r);
    for (const w of gh(`repos/${r}/actions/workflows?per_page=100`).workflows.filter((x) => x.state === 'active' && x.path.startsWith('.github/'))) {
      const runs = gh(`repos/${r}/actions/workflows/${w.id}/runs?branch=main&status=completed&per_page=${SO_LUOT}`).workflow_runs;
      let run = null, jobs = [];
      for (const x of runs) { jobs = gh(`repos/${r}/actions/runs/${x.id}/jobs?per_page=50`).jobs; if (!boQua(jobs)) { run = x; break; } }
      if (!run) { console.log(`  - ${w.name}: chưa có lượt nào`); continue; }
      /* Một lượt có thể ghi nhiều dấu (vd "Kiểm tra app" và "Bản đồ tri thức"): lấy dấu mới nhất của từng tên */
      const st = Object.values(moiNhat(gh(`repos/${r}/commits/${run.head_sha}/statuses?per_page=100`).filter((s) => s.target_url.endsWith('/' + run.id)))).filter((s) => s.state === 'failure');
      const viec = jobs.filter((x) => !['success', 'skipped'].includes(x.conclusion)).map((x) => x.name);
      const loi = st.length ? st.map((s) => s.context + ': ' + s.description).join('\n      ') : viec.length ? 'Hỏng: ' + viec.join(', ') : ''; if (loi) hong++;
      console.log(`  ${loi ? '✗' : '✓'} ${w.name} @${run.head_sha.slice(0, 7)} ${run.updated_at}${loi ? ': ' + loi + '\n      ' + run.html_url : ''}`);
    }
  }
  process.exitCode = hong ? 1 : 0;
}

async function chay() {
  if (process.argv[2] === 'xem') return xem();
  const E = process.env, goc = `${E.GITHUB_API_URL}/repos/${E.GITHUB_REPOSITORY}`;
  const mot = async (duong, body) => {
    const r = await fetch(goc + duong, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body), signal: AbortSignal.timeout(20000),
      headers: { Authorization: 'Bearer ' + E.GH_TOKEN, Accept: 'application/vnd.github+json' } });
    if (!r.ok) throw new Error(`GitHub trả ${r.status} ở ${duong}`); return r.json();
  };
  const api = async (duong, body) => { for (let i = 1; ; i++) try { return await mot(duong, body); } catch (e) { if (i === 3) throw e; await new Promise((x) => setTimeout(x, 5000 * i)); } };
  const luot = () => api(`/actions/workflows/${E.GITHUB_WORKFLOW_REF.split('@')[0].split('/').pop()}/runs?branch=main&per_page=50`).then((j) => j.workflow_runs);
  if (process.argv[2] === 'xep-hang') {
    let bo = false;
    if (E.GITHUB_EVENT_NAME === 'push' || E.CHI_DUNG === 'true') { // bấm tay để chụp lại ảnh, chạy theo lịch thì luôn chạy
      try { bo = coLuotMoiHon(await luot(), +E.GITHUB_RUN_NUMBER); }
      catch (e) { console.log('::warning::Không xem được hàng chờ, cứ chạy: ' + e.message); }
    }
    if (bo) { console.log('::notice::Đã có bản mới hơn đang chờ, bỏ qua lượt này. Bản mới hơn chứa cả thay đổi này.'); fs.appendFileSync(E.GITHUB_OUTPUT, 'bo=1\n'); }
    return;
  }
  const ten = E.TEN; let truoc = null;
  try {
    for (const sha of [...new Set([E.GITHUB_SHA, ...(await luot()).filter((r) => r.status === 'completed').map((r) => r.head_sha)])].slice(0, SO_LUOT)) {
      truoc = (await api(`/commits/${sha}/statuses?per_page=100`)).find((s) => s.context === ten);
      if (truoc) { truoc.sha = sha; break; }
    }
  } catch (e) { console.log('::warning::Không đọc được kết quả lần trước: ' + e.message); }
  const kq = ketQua(E.LOI, truoc, Date.now());
  console.log(`${ten}: ${kq.description}`);
  /* Việc chạy 10 phút một lần, vẫn đạt trên cùng commit thì khỏi ghi lại (GitHub cho tối đa 1.000 lần mỗi commit) */
  if (!(truoc && truoc.sha === E.GITHUB_SHA && truoc.state === 'success' && kq.state === 'success'))
    await api('/statuses/' + E.GITHUB_SHA, { ...kq, context: ten, target_url: `${E.GITHUB_SERVER_URL}/${E.GITHUB_REPOSITORY}/actions/runs/${E.GITHUB_RUN_ID}` });
  if (kq.state === 'failure') {
    console.log(`::warning::${ten}: ${kq.description}. Bản đang chạy trên mạng giữ nguyên`);
    if (E.GITHUB_STEP_SUMMARY) fs.appendFileSync(E.GITHUB_STEP_SUMMARY, `**✗ ${ten}.** ${kq.description}. Bản đang chạy trên mạng giữ nguyên.\n`);
  }
}
if (require.main === module) chay().catch((e) => { console.log('::error::' + e.message); process.exitCode = 1; });
