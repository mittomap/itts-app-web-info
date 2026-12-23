#!/usr/bin/env node
/* Lỗi thì báo MỘT mail, không dội mail (anh dặn 23/12/2026). Chỉ chạy trong GitHub Actions.
   File này có ở cả hai repo (itts-appweb, itts-app-web-info), giống hệt nhau: sửa một bên thì chép sang bên kia.

   GitHub gửi mail cho mỗi lượt chạy đỏ và mỗi lượt bị hủy. Nên:
     node scripts/bao-loi.js xep-hang     lượt đang chờ mà đã có lượt mới hơn thì ghi chay= (rỗng) để bỏ qua, xong xanh, không bị hủy
     node scripts/bao-loi.js ket-qua      env TEN (tên việc), LOI (rỗng = đạt; có chữ = phần hỏng):
        - ghi kết quả THẬT vào commit (dấu ✓ / ✗ cạnh commit trên GitHub),
        - hỏng lần đầu: lượt chạy đỏ (một mail). Vẫn hỏng ở các lần sau: chỉ ghi ✗ và cảnh báo, lượt chạy không đỏ;
          hỏng thêm phần khác, hoặc quá 24 giờ chưa sửa, thì gửi thêm một mail. Đạt lại rồi hỏng nữa thì tính là lần đầu.
   Vì vậy muốn biết app, web có đạt không thì xem dấu ✗ của commit, đừng chỉ nhìn lượt chạy xanh. */
const fs = require('fs');
const GIO_NHAC = 24;

/* Lượt nào còn chờ và mới hơn lượt này thì lượt này thừa. Lượt theo lịch không tính: có khi nó tự bỏ qua */
const coLuotMoiHon = (runs, so) => runs.some((r) => r.status !== 'completed' && r.run_number > so && r.event !== 'schedule' && r.head_branch === 'main');

/* truoc: kết quả gần nhất cùng tên ({state, description}) hoặc null; trả { state, description, mail } */
function quyetDinh(loi, truoc, gio) {
  loi = loi.replace(/\s+/g, ' ').trim();
  if (!loi) return { state: 'success', description: 'Đạt', mail: false };
  const cu = truoc && truoc.state === 'failure' && (/đã báo (\S+Z)/.exec(truoc.description || '') || [])[1];
  const cuGom = (truoc && truoc.description) || '', themPhan = loi.slice(0, 80).split('.').some((x) => !cuGom.includes(x.trim()));
  const conMoi = cu && !themPhan && gio - Date.parse(cu) < GIO_NHAC * 36e5;
  const luc = conMoi ? cu : new Date(gio).toISOString().slice(0, 19) + 'Z';
  return { state: 'failure', description: `Hỏng: ${loi.slice(0, 80)} (đã báo ${luc})`, mail: !conMoi };
}
module.exports = { coLuotMoiHon, quyetDinh };

async function chay() {
  const E = process.env, goc = `${E.GITHUB_API_URL}/repos/${E.GITHUB_REPOSITORY}`;
  const api = async (duong, body) => {
    const r = await fetch(goc + duong, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body), signal: AbortSignal.timeout(20000),
      headers: { Authorization: 'Bearer ' + E.GH_TOKEN, Accept: 'application/vnd.github+json' } });
    if (!r.ok) throw new Error(`GitHub trả ${r.status} ở ${duong}`); return r.json();
  };
  if (process.argv[2] === 'xep-hang') {
    let bo = false;
    if (E.GITHUB_EVENT_NAME === 'push' || E.CHI_DUNG === 'true') { // bấm tay để chụp lại ảnh, chạy theo lịch thì luôn chạy
      const tep = E.GITHUB_WORKFLOW_REF.split('@')[0].split('/').pop();
      try { bo = coLuotMoiHon((await api(`/actions/workflows/${tep}/runs?branch=main&per_page=50`)).workflow_runs, +E.GITHUB_RUN_NUMBER); }
      catch (e) { console.log('::warning::Không xem được hàng chờ, cứ chạy: ' + e.message); }
    }
    if (bo) console.log('::notice::Đã có bản mới hơn đang chờ, bỏ qua lượt này. Bản mới hơn chứa cả thay đổi này.');
    fs.appendFileSync(E.GITHUB_OUTPUT, `chay=${bo ? '' : '1'}\n`);
    return;
  }
  const ten = E.TEN, loi = (E.LOI || '').trim();
  if (E.GITHUB_REF !== 'refs/heads/main') { // chạy tay trên nhánh khác: người bấm đang chờ kết quả, hỏng là đỏ ngay
    if (loi) { console.log(`::error::${ten} hỏng: ${loi}`); process.exitCode = 1; }
    return;
  }
  let truoc = null;
  if (loi) {
    const ds = await api(`/commits?sha=${E.GITHUB_SHA}&per_page=80`);
    for (const c of ds) { truoc = (await api(`/commits/${c.sha}/statuses?per_page=100`)).find((s) => s.context === ten); if (truoc) break; }
  }
  const kq = quyetDinh(loi, truoc, Date.now());
  await api('/statuses/' + E.GITHUB_SHA, { state: kq.state, description: kq.description, context: ten,
    target_url: `${E.GITHUB_SERVER_URL}/${E.GITHUB_REPOSITORY}/actions/runs/${E.GITHUB_RUN_ID}` });
  console.log(`${ten}: ${kq.description}`);
  if (!loi) return;
  if (E.GITHUB_STEP_SUMMARY) fs.appendFileSync(E.GITHUB_STEP_SUMMARY, `**${ten} đang hỏng:** ${loi}. Bản đang chạy trên mạng giữ nguyên.\n`);
  if (kq.mail) { console.log(`::error::${ten} hỏng: ${loi}`); process.exitCode = 1; }
  else console.log(`::warning::${ten} VẪN HỎNG: ${loi}. Đã gửi mail lần trước nên lượt này không báo đỏ`);
}
if (require.main === module) chay().catch((e) => { console.log('::error::' + e.message); process.exitCode = 1; });
