/* Trang chỉ người có link mở được: nội dung mã hóa trong noi-dung.txt, khóa nằm sau dấu # của link (trình duyệt không gửi phần này lên máy chủ).
   Nội dung dựng ngoài repo vì repo công khai: docs/luong/trang-ban-hang.md mục "Trang bản duyệt". */
(async () => {
  const $ = (id) => document.getElementById(id), bao = $('bao');
  const m = /^#k=([\w-]{22})/.exec(location.hash);
  if (!m) { bao.textContent = 'Link chưa đủ nên chưa mở được. Bạn nhờ người gửi chép lại cả link, gồm phần sau dấu #.'; return; }
  let html;
  try {
    const r = await fetch('/ban-duyet/noi-dung.txt', { cache: 'no-cache' }); if (!r.ok) throw new Error('mang');
    const by = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), d = by((await r.text()).trim());
    const k = await crypto.subtle.importKey('raw', by(m[1].replace(/-/g, '+').replace(/_/g, '/') + '=='), 'AES-GCM', false, ['decrypt']);
    html = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, k, d.slice(12)));
  } catch (e) { bao.textContent = e.name === 'OperationError' ? 'Link không đúng hoặc đã hết hiệu lực. Bạn nhờ người gửi gửi lại link.' : 'Chưa tải được tài liệu. Bạn kiểm tra mạng rồi mở lại link.'; return; }
  $('trang').innerHTML = html;
  const nav = $('muc-luc'), mo = $('muc-luc-mo'); nav.hidden = mo.hidden = false;
  const dong = (x) => { nav.classList.toggle('mo', x); mo.setAttribute('aria-expanded', String(x)); };
  mo.onclick = () => dong(!nav.classList.contains('mo'));
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-toi]'); if (!a) { if (!e.target.closest('#muc-luc,#muc-luc-mo')) dong(false); return; }
    e.preventDefault(); const t = $(a.dataset.toi); dong(false); if (!t) return;
    if (t.tagName === 'DETAILS') t.open = true; t.scrollIntoView();
  });
  document.querySelectorAll('#trang a[href^="http"]').forEach((a) => { a.target = '_blank'; a.rel = 'noopener noreferrer'; });
  $('cau-moi').onchange = (e) => document.body.classList.toggle('hien-moi', e.target.checked);
  $('in').onclick = () => window.print();
  let mo0 = []; window.addEventListener('beforeprint', () => { mo0 = [...document.querySelectorAll('details:not([open])')]; mo0.forEach((d) => { d.open = true; }); });
  window.addEventListener('afterprint', () => mo0.forEach((d) => { d.open = false; }));
  const link = [...nav.querySelectorAll('[data-toi]')], sang = () => { let c = link[0]; link.forEach((a) => { const t = $(a.dataset.toi); if (t && t.getBoundingClientRect().top < 140) c = a; }); link.forEach((a) => { if (a === c) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };
  addEventListener('scroll', sang, { passive: true }); sang();
})();
