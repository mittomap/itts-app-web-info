/* Nâng cấp nội dung cũ trong database cho khớp với các trường mới thêm trong repo (src/noi-dung.json).
   Bản nháp, bản xuất bản lưu trước khi có trường mới không bị mất tính năng khi xuất bản lại.
   - Hỏi đáp chia chủ đề (17/12/2026): bản cũ chưa có sections.hoi-dap.groupNames thì lấy tên chủ đề của repo;
     câu chưa có ô chủ đề (g) thì lấy chủ đề của câu cùng nội dung câu hỏi trong repo. Đã có (kể cả để trống có chủ ý) thì giữ nguyên.
   - Công tắc Cho Google hiện web (settings.googleOn, 23/12/2026): bản cũ chưa có thì theo repo, để công tắc trong Quản trị web hiện đúng trạng thái đang chạy.
   - Bước "mở Sổ tay" ở khối Học từng bước (30/12/2026): app đã bỏ Sổ tay, đổi sang bước mới của repo. */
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
function googleOn(data, ref) {
  const st = data && typeof data === 'object' && data.settings;
  if (!st || typeof st !== 'object' || 'googleOn' in st) return data;
  return Object.assign({}, data, { settings: Object.assign({}, st, { googleOn: ((ref || repo()).settings || {}).googleOn === true }) });
}
/* Trang chính sách (28/12/2026): bản nháp, bản xuất bản lưu trước đó chưa có policies thì lấy của repo, để xuất bản lại không làm mất 7 trang */
function chinhSach(data, ref) {
  if (!data || typeof data !== 'object' || !data.settings) return data;
  const r = ref && ref.policies ? ref : repo(); if (!r.policies) return data;
  /* Bản lưu còn chính sách của ngày hiệu lực cũ hơn repo (30/12/2026): lấy bản mới của repo, để xuất bản lại không đưa chính sách cũ lên */
  const ngay = (x) => String((x || {}).date || '').split('/').reverse().map((v) => v.padStart(2, '0')).join('');
  if (data.policies) return ngay(data.policies) && ngay(data.policies) < ngay(r.policies) ? Object.assign({}, data, { policies: r.policies }) : data;
  const out = Object.assign({}, data, { policies: r.policies, footer: Object.assign({ biz: (r.footer || {}).biz }, data.footer) }); delete out.privacy;
  if (out.leadForm && r.leadForm && !/\{dieukhoan\}/.test(out.leadForm.agree || '')) out.leadForm = Object.assign({}, out.leadForm, { agree: r.leadForm.agree });
  return out;
}
/* App bỏ Sổ tay hướng dẫn bằng ảnh (30/12/2026), ảnh so-tay không còn: bước nào còn ảnh đó thì lấy bước cùng vị trí của repo */
function boSoTay(data, ref) {
  const L = data && data.guideSteps, so = (x) => !!x && /(^|\/)so-tay$/.test(x.img || ''); if (!Array.isArray(L) || !L.some(so)) return data;
  const r = [(ref || {}).guideSteps, repo().guideSteps].find((x) => Array.isArray(x) && x.length && !x.some(so)) || [];
  return Object.assign({}, data, { guideSteps: L.map((x, i) => (so(x) ? r[i] || r[r.length - 1] : x)).filter(Boolean) });
}
/* Thời hạn, số tháng, số buổi chuyển thành biến lấy từ app (31/12/2026): câu nào trong bản lưu trùng nguyên văn câu của repo khi điền số cũ thì lấy câu có biến; câu đã sửa tay thì giữ */
const SO_CU = { thangMax: 12, hanMentor: 6, phutBuoi: 60, buoiMax: 20, hanBuoi: 6, doiGio: 24, hoanThang: 3, hoanNgay: 3, doiNgay: 7, doiBai: 3, luuNgay: 30, duoiHoan: '1 tháng, 2 tháng' };
let BAN_DO = null;
function theoBien(data) {
  if (!data || typeof data !== 'object') return data;
  if (!BAN_DO) { BAN_DO = new Map(); const di = (x) => { if (typeof x === 'string') x.split('\n').forEach((l) => { const c = l.replace(/\{(\w+)\}/g, (m, k) => (k in SO_CU ? SO_CU[k] : m)); if (c !== l) BAN_DO.set(c, l); }); else if (x && typeof x === 'object') Object.values(x).forEach(di); }; di(repo()); }
  const thay = (x) => (typeof x === 'string' ? x.split('\n').map((l) => BAN_DO.get(l) || l).join('\n') : Array.isArray(x) ? x.map(thay) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, thay(v)])) : x);
  const o = thay(data); if (o.settings && String(o.settings.zaloPhone || '').replace(/\D/g, '') === '0359253864') o.settings.zaloPhone = ''; /* số chép tay cũ: để trống, web lấy theo admin app */
  return o;
}
module.exports = { upgrade: (data, ref) => theoBien(boSoTay(chinhSach(googleOn(faqTopics(data, ref), ref), ref), ref)) };
