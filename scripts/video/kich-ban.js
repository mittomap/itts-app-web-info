/* Đọc kịch bản: video/canh/*.json (từng cảnh), video/phim/*.json (video gồm những cảnh nào), chữ sửa trong Quản trị web (src/noi-dung.json › videos). */
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./luat');
const WEB = path.resolve(__dirname, '../..');
const doc = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { throw new Error(path.relative(WEB, f) + ': ' + e.message); } };
const thuMuc = (d) => fs.readdirSync(path.join(WEB, 'video', d)).filter((f) => f.endsWith('.json')).sort().map((f) => [f.slice(0, -5), doc(path.join(WEB, 'video', d, f))]);
const VIEC = ['noi', 'cham', 'chon', 'go', 'cuon', 'nhin', 'tro', 'nhay', 'toan', 'doi', 'lam', 'may', 'js', 'thay', 'cho'];

module.exports = function kichBan() {
  const V = (doc(path.join(WEB, 'src/noi-dung.json')).videos) || {}, sua = V.phuDe || {}, loi = [], nhac = [];
  const chu = (k, goc) => { const [a, b] = k.split('.'), v = String((sua[a] || {})[b] || '').trim(); if (!v || v === goc) return goc; if (L.soTieng(v) > L.TOI_DA) { nhac.push(`Câu "${v}" (Quản trị web › Video, ô ${k}) dài ${L.soTieng(v)} tiếng, quá ${L.TOI_DA} nên video giữ câu gốc`); return goc; } return v; };
  /* Kỳ thi app đang ẩn: câu có noiAn = { "TOEIC": "câu thay" } thì dùng câu thay; phim có kyThi đó thì để yên bản đã quay (an: true), mở lại thì quay tiếp */
  let an = []; try { an = doc(path.join(WEB, 'src/app-data.json')).examsOff || []; } catch (e) { /* chưa có dữ liệu app */ }
  const canh = {}, phim = {};
  for (const [id, c] of thuMuc('canh')) {
    if (!c.ten || !c.duong || !Array.isArray(c.buoc) || !c.buoc.length) { loi.push(`canh/${id}: thiếu ten, duong hoặc buoc`); continue; }
    if (!['khach', 'hoc-vien'].includes(c.vai)) loi.push(`canh/${id}: vai phải là khach hoặc hoc-vien`);
    if (!c.buoc[0].noi) loi.push(`canh/${id}: bước đầu phải là câu phụ đề (noi)`);
    if (c.buoc.some((b) => b.may) && !c.mayChu) loi.push(`canh/${id}: có bước may thì phải khai mayChu`);
    let n = 0; c.buoc = c.buoc.map((b, i) => { if (!VIEC.some((k) => b[k] != null)) loi.push(`canh/${id} bước ${i + 1}: không hiểu ${JSON.stringify(b)}`); if (b.noi == null) return b; const thay = an.map((e) => (b.noiAn || {})[e]).find(Boolean); if (thay) b = { ...b, noi: thay }; if (L.soTieng(b.noi) > L.TOI_DA) loi.push(`canh/${id}: câu "${b.noi}" dài ${L.soTieng(b.noi)} tiếng, tối đa ${L.TOI_DA}`); const k = `${id}.c${n++}`, sach = { ...b, noi: thay || chu(k, b.noi), goc: b.noi }; delete sach.noiAn; return sach; });
    canh[id] = c;
  }
  for (const [id, p] of thuMuc('phim')) {
    for (const c of p.canh || []) if (!canh[c]) loi.push(`phim/${id}: không có cảnh ${c}`);
    if (!p.ten || !(p.canh || []).length) loi.push(`phim/${id}: thiếu ten hoặc canh`);
    if (p.ket) p.ket = { chu: chu(`ket-${id}.chu`, p.ket.chu), phu: chu(`ket-${id}.phu`, p.ket.phu || ''), gocChu: p.ket.chu, gocPhu: p.ket.phu || '' };
    if (an.includes(p.kyThi)) p.an = true;
    phim[id] = p;
  }
  return { canh, phim, loi, nhac };
};
if (require.main === module) { const K = module.exports(); K.nhac.forEach((x) => console.log('Nhắc: ' + x)); if (K.loi.length) { console.error(K.loi.join('\n')); process.exit(1); } console.log(`Kịch bản đúng: ${Object.keys(K.canh).length} cảnh, ${Object.keys(K.phim).length} video`); }
