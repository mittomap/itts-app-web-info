/* Nâng cấp nội dung cũ trong database cho khớp với các trường mới thêm trong repo (src/noi-dung.json).
   Bản nháp, bản xuất bản lưu trước khi có trường mới không bị mất tính năng khi xuất bản lại.
   - Hỏi đáp chia chủ đề (17/12/2026): bản cũ chưa có sections.hoi-dap.groupNames thì lấy tên chủ đề của repo;
     câu chưa có ô chủ đề (g) thì lấy chủ đề của câu cùng nội dung câu hỏi trong repo. Đã có (kể cả để trống có chủ ý) thì giữ nguyên. */
const fs = require('fs');
const path = require('path');
let REPO = null;
const repo = () => { if (REPO) return REPO; try { REPO = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'noi-dung.json'), 'utf8')); } catch (e) { REPO = {}; } return REPO; };
const norm = (s) => String(s || '').trim().toLowerCase();
function faqTopics(data, ref) {
  if (!data || typeof data !== 'object') return data;
  ref = ref || repo();
  const rs = ((ref.sections || {})['hoi-dap'] || {}), ds = ((data.sections || {})['hoi-dap']);
  if (!ds || 'groupNames' in ds || !Array.isArray(rs.groupNames)) return data;
  const out = JSON.parse(JSON.stringify(data));
  out.sections['hoi-dap'].groupNames = rs.groupNames.slice();
  const fill = (list, refList) => (Array.isArray(list) ? list.map((f) => {
    if (!f || typeof f !== 'object' || f.g != null) return f;
    const m = (refList || []).find((r) => norm(r.q) === norm(f.q));
    return m && m.g != null ? Object.assign({ g: m.g }, f) : f;
  }) : list);
  out.faq = fill(out.faq, ref.faq);
  Object.keys(out.exams || {}).forEach((ex) => { if (out.exams[ex]) out.exams[ex].faq = fill(out.exams[ex].faq, ((ref.exams || {})[ex] || {}).faq); });
  return out;
}
module.exports = { upgrade: (data, ref) => faqTopics(data, ref) };
