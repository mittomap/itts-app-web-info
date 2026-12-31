/* Thước đo nút theo kênh (docs/10 mục 52b; anh 31/12/2026: hai nút Tư vấn qua Zalo hai kiểu, nút Tư vấn nổi mở nhiều cách liên hệ mà mang logo Zalo).
   Hàm chạy trong trang (page.evaluate), trả [{ loai, ten, chu, cho }]. App (nhom-viec-test.js) và web (kiem-tra-nut.js, chép qua sync-from-app.js) dùng chung: sửa ở repo app.
   Luật: chữ nói Zalo thì có logo Zalo và màu Zalo; có logo Zalo thì chữ phải nói Zalo; icon điện thoại chỉ ở nút gọi (href tel:); nút mở nhiều kênh không mang logo của kênh nào. */
module.exports = () => {
  const RA = [], XANH = ['rgb(0, 104, 255)', 'rgb(0, 91, 224)', 'rgb(229, 240, 255)', 'rgb(214, 231, 255)'], thay = (e) => !!e.getClientRects().length;
  const bao = (loai, e, chu, cho) => RA.push({ loai, ten: e.tagName.toLowerCase() + '.' + String(e.className).trim().split(/\s+/).slice(0, 4).join('.'), chu: chu.slice(0, 50), cho });
  document.querySelectorAll('a,button').forEach((e) => {
    const chu = e.textContent.replace(/\s+/g, ' ').trim(), nhan = chu + ' ' + (e.getAttribute('aria-label') || '') + ' ' + (e.title || ''), logo = !!e.querySelector('.ic-zl'), nut = e.matches('.btn,.qtr-btn');
    const noi = /zalo/i.test(chu), tel = /^tel:/.test(e.getAttribute('href') || ''), mo = e.hasAttribute('aria-expanded') || e.hasAttribute('aria-haspopup');
    if (logo && mo) bao('nút mở nhiều lựa chọn mang logo Zalo', e, nhan, 'dùng icon chat, màu nút chính');
    else if (logo && !/zalo/i.test(nhan)) bao('mang logo Zalo mà chữ không nói Zalo', e, nhan, 'đổi icon chat hoặc ghi rõ qua Zalo');
    if (nut && noi && !logo) bao('nút nói Zalo mà thiếu logo Zalo', e, chu, 'dùng icon zalo');
    if (e.matches('.btn') && noi && logo && thay(e) && !e.matches('.b-link,.b-q')) { const m = getComputedStyle(e).backgroundColor; if (!XANH.includes(m)) bao('nút Zalo không mang màu Zalo', e, chu, 'đang là ' + m + '; web thêm lớp zl, app bỏ màu tự tô'); }
    if (!tel && (nut || mo) && e.querySelector('svg path[d^="M22 16.9"],svg path[d^="M5 4h4l2 5"]')) bao('icon điện thoại mà bấm không gọi', e, nhan, 'dùng icon chat');
  });
  return RA;
};
