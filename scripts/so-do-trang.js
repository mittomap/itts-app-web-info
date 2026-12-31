#!/usr/bin/env node
/* Sơ đồ trang (sitemap để người tra, không phải sitemap.xml cho Google): web giới thiệu và Quản trị web có những trang nào, ai xem.
     node scripts/so-do-trang.js          dựng lại docs/so-do-trang.md (build.js tự gọi)
     node scripts/so-do-trang.js --json   in dữ liệu, trang sơ đồ của anh đọc từ đây
   Máy lấy từ mã: trang nào có trên web (thư mục có index.html, landing đang bật), tên trang chính sách, menu Quản trị web (PAGES ở assets/admin/admin.js).
   Người viết một dòng ở TRANG dưới đây. Thêm trang mà quên thì so-do-test.js báo thiếu.
   Repo app có file cùng tên cho app, trang quản trị app, Cổng Mentor. Repo công khai: không ghi khóa, link có mã, đường dẫn Quản trị web. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), doc = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), MD = 'docs/so-do-trang.md';

const MOI = 'Mọi người', LINK = 'Chỉ người có link riêng';
/* địa chỉ: [cụm, ai xem, để làm gì, tên (trống: lấy từ tiêu đề trang)] */
const TRANG = {
  '': ['Giới thiệu', MOI, 'Giới thiệu app, học phí, tư vấn lộ trình, hỏi đáp', 'Trang chủ'],
  vstep: ['Giới thiệu', MOI, 'Khóa, cấu trúc đề, học phí VSTEP', 'Trang VSTEP'],
  aptis: ['Giới thiệu', MOI, 'Khóa, cấu trúc đề, học phí APTIS', 'Trang APTIS'],
  toeic: ['Giới thiệu', MOI, 'Khóa, cấu trúc đề, học phí TOEIC', 'Trang TOEIC'],
  'thanh-vien-dac-biet': ['Tài trợ thành viên (afi)', MOI, 'Người được tài trợ nhập mã, nhận voucher', 'Trang nhận voucher'],
  'thanh-vien-dac-biet/truong-nhom': ['Tài trợ thành viên (afi)', 'Trưởng nhóm có mã đăng nhập', 'Lấy mã, gửi cho thành viên', 'Trang trưởng nhóm'],
  'thong-tin-doanh-nghiep': ['Chính sách', MOI, 'Tên công ty, mã số thuế, địa chỉ'],
  'dieu-khoan-su-dung': ['Chính sách', MOI, 'Quy định khi dùng app và web'],
  'chinh-sach-bao-mat': ['Chính sách', MOI, 'Thu thập, giữ, xóa thông tin cá nhân'],
  'chinh-sach-thanh-toan': ['Chính sách', MOI, 'Giá, cách trả tiền'],
  'chinh-sach-cung-cap-dich-vu': ['Chính sách', MOI, 'Mở khóa học lúc nào, học ở đâu'],
  'chinh-sach-hoan-tien': ['Chính sách', MOI, 'Đổi gói, hoàn tiền'],
  'chinh-sach-giai-quyet-khieu-nai': ['Chính sách', MOI, 'Gửi khiếu nại, thời hạn trả lời'],
  'ban-duyet': ['Nội bộ', LINK, 'Bản chính sách, tờ khai chờ giám đốc duyệt', 'Bản chờ duyệt'],
  'ban-gia': ['Nội bộ', LINK, 'Bảng giá cho nhóm bán hàng', 'Bảng giá cho sale']
};
const KHONG = /^(quan-tri|landing|assets)(\/|$)/; /* quan-tri: ở mục riêng, landing: lấy từ noi-dung.json */
const AO = ['thanh-vien-dac-biet/truong-nhom']; /* địa chỉ do vercel.json chuyển, không có thư mục riêng */

/* Đọc danh sách PAGES mà không chạy cả trang quản trị: tên lạ trong đó trả về mảng rỗng, chỉ lấy nhóm, mã, tên */
function menu(C) {
  const s = doc('assets/admin/admin.js'), i = s.indexOf('const PAGES = ['), j = s.indexOf('\n  ];', i); if (i < 0 || j < 0) throw new Error('so-do-trang: không thấy PAGES');
  const rong = new Proxy(() => [], { get: (t, k) => (k === Symbol.iterator ? () => [][Symbol.iterator]() : k === Symbol.toPrimitive ? () => '' : () => []) }), that = { EXS: ['VSTEP', 'APTIS', 'TOEIC'].filter((e) => (C.exams || {})[e]), EX_ICO: {}, window: { ITTS_WEB: { C } }, Object, Array, String, JSON, Math, Number };
  const nen = new Proxy(that, { has: () => true, get: (t, k) => (k === Symbol.unscopables ? undefined : k in t ? t[k] : rong) });
  const L = vm.runInNewContext('(function (nen) { with (nen) { return (' + s.slice(i + 14, j + 4) + '); } })')(nen).filter((p) => !p.hidden);
  if (L.length < 20) throw new Error('so-do-trang: đọc menu Quản trị web được ' + L.length + ' mục');
  const at = L.findIndex((p) => p.g === 'Cài đặt'); L.splice(at < 0 ? L.length : at, 0, { g: 'Landing quảng cáo', id: 'landing', name: 'Tất cả landing' });
  const G = []; L.forEach((p) => { let g = G.find((x) => x.ten === p.g); if (!g) G.push(g = { ten: p.g, muc: [] }); g.muc.push({ ten: p.name, dc: p.id, con: [] }); }); return G;
}
const thuMuc = () => fs.readdirSync(ROOT, { withFileTypes: true }).filter((e) => e.isDirectory() && !KHONG.test(e.name) && fs.existsSync(path.join(ROOT, e.name, 'index.html'))).map((e) => e.name);

function lay() {
  const C = JSON.parse(doc('src/noi-dung.json')), co = new Set(['', ...thuMuc(), ...AO]), cum = [];
  const them = (ten, m) => { let c = cum.find((y) => y.ten === ten); if (!c) cum.push(c = { ten, muc: [] }); c.muc.push(m); };
  const tieuDe = (p) => ((doc(p + '/index.html').match(/<title>([^<|]*)/) || [])[1] || p).trim();
  Object.entries(TRANG).forEach(([p, x]) => { if (co.has(p)) them(x[0], { dc: p, ten: x[3] || tieuDe(p), ai: x[1], viec: x[2] }); });
  (C.landings || []).filter((l) => l.on && l.id).forEach((l) => them('Landing quảng cáo', { dc: 'landing/' + l.id, ten: l.name || l.id, ai: MOI, viec: 'Trang nhận khách từ quảng cáo' }));
  /* Kỳ thi đang ẩn: có tên trong nội dung mà không dựng trang */
  const an = Object.keys(C.exams || {}).filter((e) => !co.has(e.toLowerCase()));
  return { goc: 'https://' + ((C.settings || {}).domain || 'thetutors.edu.vn').replace(/^https?:\/\//, '').replace(/\/.*$/, '') + '/', web: cum, an, quanTri: menu(C) };
}
function thieu() {
  const loi = thuMuc().filter((p) => !TRANG[p]).map((p) => `trang /${p}/: thêm một dòng vào TRANG ở scripts/so-do-trang.js`);
  if (!fs.existsSync(path.join(ROOT, MD)) || doc(MD) !== viet()) loi.push(`${MD} cũ hơn mã: chạy node scripts/so-do-trang.js`);
  return loi;
}
function viet() {
  const S = lay(), o = (s) => String(s).replace(/\|/g, '\\|');
  return `# Sơ đồ trang: web giới thiệu, Quản trị web

> File SINH RA bởi \`scripts/so-do-trang.js\` (\`build.js\` tự gọi), không sửa tay. Thêm trang thì thêm một dòng vào \`TRANG\` trong script đó.
> App học viên, trang quản trị app, Cổng Mentor: file cùng tên ở repo app. Đây là sơ đồ để người tra; \`sitemap.xml\` cho Google là việc khác (\`scripts/build.js\`).

## Web giới thiệu (${S.goc})

${S.web.map((c) => `### ${c.ten}\n\n| Trang | Địa chỉ | Ai xem | Để làm gì |\n|---|---|---|---|\n${c.muc.map((m) => `| ${o(m.ten)} | \`/${m.dc}${m.dc && !AO.includes(m.dc) ? '/' : ''}\` | ${m.ai} | ${o(m.viec)} |`).join('\n')}`).join('\n\n')}

Kỳ thi đang ẩn, địa chỉ tạm chuyển về trang chủ: ${S.an.join(', ') || 'không có'}.

## Quản trị web (nhân sự có tài khoản; đường dẫn không ghi ở đây, xem \`docs/bao-mat.md\`)

| Nhóm menu | Trang |
|---|---|
${S.quanTri.map((g) => `| ${o(g.ten)} | ${g.muc.map((m) => `${o(m.ten)} \`#/${m.dc}\``).join('<br>')} |`).join('\n')}
`;
}
module.exports = { lay, thieu, viet };
if (require.main === module) {
  if (process.argv.includes('--json')) console.log(JSON.stringify(lay()));
  else { fs.writeFileSync(path.join(ROOT, MD), viet()); const l = thieu(); console.log(l.length ? 'Sơ đồ trang còn thiếu:\n  ' + l.join('\n  ') : `${MD}: đã dựng`); process.exit(l.length ? 1 : 0); }
}
