/* Tài trợ thành viên đã chuyển về app ngày 31/12/2026 (repo app docs/luong/afi.md). Ở đây chỉ còn đưa tiếp yêu cầu của trang, app mở từ trước sang máy chủ app.
   Bảng web_tt_* giữ làm bản lưu, không đọc, không ghi. */
const SHEET = process.env.SHEET_API || 'https://script.google.com/macros/s/AKfycbyb1NDmhkjAStIghZ2erJeifrQPQtnjHZua6WvPskKqfblc41vWR8cm_XHBYREFnGvUlg/exec';
const PUB = /^(ping|look|hold|act|paid|check|me|give|drop|sent|doi|goso|vid|viddel)$/, err = (error) => ({ ok: false, error });
async function congKhai(p) {
  const act = String(p.action || p.act || '').replace(/^mentor_afi_/, ''); if (!PUB.test(act)) return err('moved'); if (p.qua === '1') return err('net'); /* app gọi ngược sang: dừng, không gọi vòng */
  const q = {}; Object.keys(p).forEach((k) => { if (!/^(key|k|act|action)$/.test(k)) q[k] = p[k] && typeof p[k] === 'object' ? JSON.stringify(p[k]) : String(p[k]); });
  try { return await (await fetch(SHEET, { method: 'POST', body: new URLSearchParams({ ...q, action: 'mentor_afi_' + act, qua: '1' }), signal: AbortSignal.timeout(13000) })).json(); } catch (e) { return err('net'); }
}
module.exports = { congKhai };
