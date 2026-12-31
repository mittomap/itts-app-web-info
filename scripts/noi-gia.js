/* Phép tính dùng chung khi giá, thời hạn đi từ admin app sang web (build.js dùng, kiem-tra-noi-gia.js kiểm). Không đọc đĩa, không gọi mạng. */
const NHOM_BUOI = ['gia1', 'gia1M', 'gia15', 'giaDaHoc5', 'giaHoan15', 'giaBuoi15', 'giaBuoi15M', 'giaDoi'];
const hong = (x) => /^(0đ?|NaN.*|undefined|null|)$/.test(String(x == null ? '' : x).trim());
/* Giá niêm yết cho trang bảng giá của sale. Nhóm bán đang tắt, kỳ thi vắng: số 0, trang hiện dấu gạch. c1 = cấp 1, c2 = TOEIC */
function giaNiemYet(D, k1, B) {
  const G = D.goal.G, b = D.ban || {}, U = b.units || {}, T = b.tutor && b.tutor.on !== false ? b.tutor : {}, day = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1)), M = k1.goalMonthMax(G), bat = (x) => !!(x && x.on !== false);
  const gm = (n, e) => { if (n > M || (!(G.mTable || {})[e] && !((G.mPrice || {})[e] > 0))) return 0; const p = k1.goalMonthPrice(G, n, e); return p.was || p.price || 0; }, u = (x, n) => (bat(x) && n <= k1.unitMax(x) ? k1.unitPrice(x, n) || 0 : 0);
  const buoi = (T.gia || []).map((r) => [+r.buoi, +r.mentor || 0, +r.gv || 0]).filter((r) => r[0] > 0 && (r[1] || r[2])), moc = buoi.map((r) => r[0]).filter((n) => n > 1);
  return { ban: D.xuatBan || 0, thang: day(Math.max(M, bat(U.month) ? k1.unitMax(U.month) : 0), (n) => [n, gm(n, 'VSTEP'), gm(n, 'TOEIC'), u(U.month, n)]), ngay: day(bat(U.day) ? k1.unitMax(U.day) : 0, (n) => [n, u(U.day, n)]), buoi, saoThang: String(G.mStars || ''), saoNgay: String((U.day || {}).stars || ''),
    dk: { 'tx-mt': [`Giờ trực ${B.gioMentor}.`, `Mỗi lượt tối đa ${B.phutLuot} phút, đông thì chờ tới lượt.`], mb: [`Dùng trong ${B.hanMentor} tháng.`],
      b1: buoi.length ? [`Mỗi buổi ${B.phutBuoi} phút.`, `Mua từ 1 đến ${B.buoiMax} buổi.` + (moc.length ? ` Mốc giảm sâu: ${moc.join(', ')} buổi. Số buổi ở giữa xem giá trên web hoặc app.` : ''), `Dùng trong ${B.hanBuoi} tháng, dời lịch báo trước ${B.doiGio} giờ.`] : [] } };
}
/* Con số trong 7 trang chính sách. cu = src/chinh-sach-bien.json của lần dựng trước, bien = số vừa lấy từ app.
   - Số trống, bằng 0 (admin xóa ô giá, tắt nhóm bán): giữ số cũ, không đổi chính sách, nói ra ở giu.
   - Số đổi thật: hiệu lực từ lúc này (giờ Việt Nam), mỗi lần đổi một mã bản riêng tới từng phút (2026-12-31-1432), để hợp đồng ký trước lúc đó vẫn mở đúng bản cũ dù đổi mấy lần trong ngày */
function tinhBien(cu, bien, now = Date.now()) {
  const C = (cu || {}).bien || {}, giu = {}, moi = Object.assign({}, bien), ho = (k) => { if (!hong(C[k]) && C[k] !== moi[k]) { giu[k] = C[k]; moi[k] = C[k]; } };
  Object.keys(moi).filter((k) => hong(moi[k])).forEach(ho); if (['gia1', 'gia1M', 'gia15'].some((k) => hong(bien[k]))) NHOM_BUOI.forEach(ho);
  const doi = Object.keys(C).filter((k) => k in moi && C[k] !== moi[k]), d = new Date(now + 7 * 36e5).toISOString(), iso = d.slice(0, 10), phut = d.slice(11, 16).replace(':', '');
  let ban = iso + '-' + phut; if ((cu || {}).ban && ban <= cu.ban) ban = cu.ban.slice(0, 15) + ((+cu.ban.slice(15) || 0) + 1); /* đổi hai lần trong một phút */
  return { bien: moi, giu, doi, ngay: doi.length ? iso.split('-').reverse().join('/') : (cu || {}).ngay || '', ban: doi.length ? ban : (cu || {}).ban || '' };
}
/* Mã bản đang áp dụng: ngày hiệu lực; ngày đó do đổi số trong app thì kèm giờ phút */
const maBan = (iso, ban) => (ban && ban.slice(0, 10) === iso ? ban : iso);
module.exports = { giaNiemYet, tinhBien, maBan, hong };
