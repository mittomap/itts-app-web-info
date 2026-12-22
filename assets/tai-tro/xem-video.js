/* Nút "Xem cách ..." mở video quay từ trang này và app (docs/video.md). Cùng cách chạy, cùng tên lớp với src/js/xem-video.js của app.
   Dùng: A.xemVideo('cap-ma', 'vdCap') trả về nút. File nằm ở /assets/vd/; chưa có file thì nút không hiện. Chữ: Quản trị web, Tài trợ thành viên, Chữ và đường dẫn (gõ dấu - thì ẩn nút). */
(function () {
  const A = window.App, F = A.afi, co = {}, T = (k) => String(F.tx(k) || '').trim(); /* co: tên phim → 0 đang hỏi hoặc không có, 1 có */
  const kho = () => (innerWidth < 700 ? 'doc' : 'ngang'), goc = () => F.data.root + 'assets/vd/';
  const hoi = (id) => { co[id] = 0; const i = new Image(); i.onload = () => { co[id] = 1; document.querySelectorAll(`[data-xemvd="${id}"]`).forEach((b) => { b.hidden = false; }); }; i.src = goc() + id + '-' + kho() + '.webp'; };
  A.xemVideo = (id, khoa) => { const ten = T(khoa); if (!ten || ten === '-') return ''; if (co[id] === undefined) hoi(id);
    return `<button type="button" class="btn btn-sm b-o xemvd" data-xemvd="${id}"${co[id] ? '' : ' hidden'}>${A.icon.play(14)} <span>${A.esc(ten)}</span></button>`; };
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-xemvd]'); if (!b) return; e.preventDefault(); e.stopPropagation();
    const k = kho(), f = A.esc(goc() + b.dataset.xemvd + '-' + k), it = matchMedia('(prefers-reduced-motion: reduce)').matches;
    A.dialog({ cls: 'dlg-vd ' + k, title: A.esc(b.textContent.trim()), html: `<video src="${f}.mp4" poster="${f}.webp" muted playsinline tabindex="0"${it ? '' : ' autoplay'} width="${k === 'doc' ? 1080 : 1600}" height="${k === 'doc' ? 1440 : 900}"></video><div class="dlg-vd-b" aria-hidden="true"><i></i></div><div class="dlg-vd-r"><button type="button" class="btn btn-sm b-o" data-vd="p"></button><button type="button" class="btn btn-sm b-o" data-vd="r">${A.icon.redo(15)} ${A.esc(T('vdLai'))}</button><small class="muted dlg-vd-n" role="status">${A.esc(T('vdNote'))}</small></div>` });
    const D = document.querySelector('.dlg-vd'), v = D && D.querySelector('video'); if (!v) return; v.muted = true;
    /* Nút riêng nằm dưới video: thanh điều khiển của trình duyệt đè đúng dải phụ đề */
    const B = D.querySelector('[data-vd="p"]'), I = D.querySelector('.dlg-vd-b i'), ve = () => { B.innerHTML = v.paused ? A.icon.play(14) + ' ' + A.esc(T('vdChay')) : A.icon.pause(14) + ' ' + A.esc(T('vdDung')); }, doi = () => { if (v.paused) v.play().catch(() => {}); else v.pause(); };
    ['play', 'pause', 'ended'].forEach((x) => v.addEventListener(x, ve)); v.addEventListener('timeupdate', () => { if (v.duration) I.style.width = 100 * v.currentTime / v.duration + '%'; }); ve();
    v.addEventListener('click', doi); B.addEventListener('click', doi); D.querySelector('[data-vd="r"]').addEventListener('click', () => { v.currentTime = 0; v.play().catch(() => {}); });
    v.addEventListener('error', () => { D.querySelector('.dlg-vd-n').textContent = T('vdErr'); });
  }, true);
})();
