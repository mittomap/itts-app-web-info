/* Website giới thiệu app ITTs: chọn bé đồng hành (đổi màu nhấn như app), giữ mã nguồn quảng cáo khi mở app,
   ghi sự kiện bấm nút liên hệ khi có gắn mã đo lường. Trang vẫn đọc đủ nội dung khi tắt JavaScript. */
(function () {
  var html = document.documentElement;

  /* Thanh trên cùng có viền khi cuộn */
  var top = document.getElementById('top');
  var onScroll = function () { if (top) top.classList.toggle('sc', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Đóng menu điện thoại khi chọn mục */
  document.querySelectorAll('.mnav a').forEach(function (a) { a.addEventListener('click', function () { a.closest('details').open = false; }); });

  /* Chọn bé đồng hành */
  var dataEl = document.getElementById('bd-data');
  var BD = dataEl ? JSON.parse(dataEl.textContent) : null;
  var setBuddy = function (id, save) {
    if (!BD || !BD[id]) return;
    html.dataset.bd = id;
    if (save) { try { localStorage.setItem('itts-web-bd', id); } catch (e) { /* chế độ riêng tư */ } }
    var b = BD[id];
    document.querySelectorAll('[data-buddy]').forEach(function (box) {
      box.querySelectorAll('.sh-seg button').forEach(function (x) { x.setAttribute('aria-checked', String(x.dataset.bd === id)); });
      var big = box.querySelector('.big'); if (big) big.innerHTML = save ? b.win : b.art;
      ['desc', 'hi', 'ok', 'no'].forEach(function (k) { var el = box.querySelector('[data-f=' + k + ']'); if (el) el.textContent = b[k]; });
      var nm = box.querySelector('[data-f=name]'); if (nm) nm.firstChild.nodeValue = b.name + ' ';
      var st = box.querySelector('[data-f=style]'); if (st) st.textContent = b.style;
    });
    /* Bé ở khung đầu trang và cuối trang đổi theo */
    document.querySelectorAll('.devices .bd-bub, .say').forEach(function (s) {
      var svg = s.querySelector('svg.mascot'); if (svg) { var t = document.createElement('div'); t.innerHTML = b.art; svg.replaceWith(t.firstChild); }
      var n = s.querySelector('b'); if (n) n.textContent = b.name + ':';
      var hi = s.querySelector('[data-f=hi]'); if (hi) hi.textContent = b.hi;
    });
  };
  if (BD) {
    document.querySelectorAll('[data-buddy] .sh-seg button').forEach(function (btn) {
      btn.addEventListener('click', function () { setBuddy(btn.dataset.bd, true); });
      btn.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var all = Array.prototype.slice.call(btn.parentNode.children), i = all.indexOf(btn);
        var nx = all[(i + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length]; nx.focus(); nx.click(); e.preventDefault();
      });
    });
    if (html.dataset.bd && html.dataset.bd !== 'cam') setBuddy(html.dataset.bd, false);
  }

  /* Giữ utm_* của quảng cáo khi mở app */
  var q = new URLSearchParams(location.search), utm = [];
  q.forEach(function (v, k) { if (/^utm_|^gclid$|^fbclid$/.test(k)) utm.push(encodeURIComponent(k) + '=' + encodeURIComponent(v)); });
  if (utm.length) document.querySelectorAll('a[data-track=app]').forEach(function (a) {
    var u = a.getAttribute('href'), i = u.indexOf('#'), base = i < 0 ? u : u.slice(0, i), hash = i < 0 ? '' : u.slice(i);
    a.setAttribute('href', base + (base.indexOf('?') < 0 ? '?' : '&') + utm.join('&') + hash);
  });

  /* Ghi sự kiện khi bấm liên hệ / mở app (chỉ chạy khi đã gắn mã đo lường trong src/noi-dung.js) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-track]'); if (!a) return;
    var kind = a.dataset.track, label = { zalo: 'Nhắn Zalo', call: 'Gọi hotline', app: 'Mở app' }[kind] || kind;
    try {
      if (window.gtag) {
        gtag('event', kind === 'app' ? 'select_content' : 'generate_lead', { method: label, page_path: location.pathname });
        if (kind !== 'app' && window.ITTS_ADS_LEAD) gtag('event', 'conversion', { send_to: window.ITTS_ADS_LEAD });
      }
      if (window.fbq) fbq('track', kind === 'app' ? 'ViewContent' : 'Contact', { content_name: label });
      if (window.ttq) ttq.track(kind === 'app' ? 'ViewContent' : 'Contact', { content_name: label });
    } catch (err) { /* không chặn việc mở link */ }
  });
})();
