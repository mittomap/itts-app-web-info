/* Popup đẩy thêm mục lịch sử để nút Quay lại đóng popup. Lùi lịch sử thì trình duyệt tự cuộn về #neo trên địa chỉ, khách mất chỗ đang xem: tắt việc đó cho mục vừa đẩy, đóng xong bật lại */
(function () {
  var ps = history.pushState;
  history.pushState = function () { try { history.scrollRestoration = 'manual'; } catch (e) { /* trình duyệt cũ */ } return ps.apply(history, arguments); };
  window.addEventListener('popstate', function () { setTimeout(function () { try { history.scrollRestoration = 'auto'; } catch (e) { /* */ } }, 60); });
})();
/* Website giới thiệu app ITTs. Trang vẫn đọc đủ nội dung khi tắt JavaScript; phần này chỉ thêm tương tác:
   - chọn bé đồng hành (đổi màu nhấn, hình và câu thoại như app)
   - hiện dần khi cuộn, số đếm, clip app tự chạy khi nhìn thấy, tab Xem app chạy
   - làm thử bài đọc, lập lộ trình thử, quy đổi điểm VSTEP, form đăng ký tư vấn
   - giữ mã nguồn quảng cáo khi mở app, ghi sự kiện khi có gắn mã đo lường */
(function () {
  var html = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var vnd = function (n) { return Number(n).toLocaleString('de-DE') + 'đ'; }; /* tiền Việt: 490.000đ */
  var ebMo = function (v) { return EB && EB.moPct ? Math.round(v * (1 - EB.moPct / 100) / 1000) * 1000 : v; }; /* Early bird của gói tháng: giảm theo % (app: EARLY.moPct) */
  var moPr = function (q) { return q.camp ? q.price : ebMo(q.price); }; /* đúng mốc chiến dịch ưu đãi thì không cộng dồn Early bird (như A.earlyBundle của app) */
  /* Cách bán của app (render.js ghi vào #eb-data): gói nào chung học phí, chiến dịch ưu đãi. App.campLive tự xét ngày theo giờ Việt Nam */
  var BAN = (function () { var e = document.getElementById('eb-data'); try { return e ? JSON.parse(e.textContent) : {}; } catch (x) { return {}; } })(), CTX = BAN.ctx || {};
  if (window.App) { App.GOAL = App.GOAL || BAN.goal || {}; App.CAMPS = BAN.camps || []; App.moPay = moPr; }
  var dmy = function (s) { return String(s).trim().split('-').reverse().join('/'); }, orTx = function (L) { return L.length > 1 ? L.slice(0, -1).join(', ') + ' ' + (CTX.campOr || 'hoặc') + ' ' + L[L.length - 1] : String(L[0]); };
  var campTo = function (c) { return tpl(CTX.campEnd || 'đến hết {ngay}', { ngay: dmy(c.to) }); };
  /* Dòng dưới thanh số tháng, cùng luật với A.campLine của app. el có nút "Chọn 3 tháng" kéo thanh giúp: go(m) */
  var campLine = function (el, m, ex, go, need) { /* need: số tháng lộ trình cần; đang ở mốc ưu đãi dài hơn mà rẻ hơn thì nói lý do */
    if (!el) return; var G = App.GOAL, L = App.campLive ? App.campLive(ex) : [], q = function (n) { return App.goalMonthPrice(G, n, ex); }, mx = App.goalMonthMax(G), M = [];
    L.forEach(function (c) { App.campMarks(c).forEach(function (n) { if (n <= mx && M.indexOf(n) < 0 && q(n).camp && moPr(q(n)) <= q(n).price) M.push(n); }); }); M.sort(function (a, b) { return a - b; });
    /* Không có chiến dịch: mốc dài hơn mà không đắt hơn (5 → 6, 8 → 9 tháng) thì mời đổi; đang ở mốc đó thì nói vì sao app gợi ý */
    if (!M.length) { var pr = function (n) { return moPr(q(n)); }, b0 = App.campBetter(m, ex, pr, mx), hon = b0 ? pr(m) - b0.price : 0, nd = !b0 && need > 0 && need < m && (App.campBetter(need, ex, pr, mx) || {}).m === m; el.hidden = !(b0 || nd); el.textContent = ''; if (el.hidden) return; var sp = document.createElement('span'); el.appendChild(sp);
      sp.textContent = b0 ? tpl(hon > 0 ? CTX.moBetter || '{moc} tháng là {gia}, thấp hơn {thang} tháng {hon}.' : CTX.moSame || '{moc} tháng cũng giá {gia}.', { moc: b0.m, gia: vnd(b0.price), thang: m, hon: vnd(hon) }) : tpl(CTX.moNeedLow || 'Lộ trình cần {thang} tháng, giá {gia}. Gói {moc} tháng không đắt hơn nên app gợi ý {moc} tháng.', { thang: need, gia: vnd(pr(need)), moc: m });
      if (b0) { el.appendChild(document.createTextNode(' ')); var kb = document.createElement('button'); kb.type = 'button'; kb.className = 'b-link'; kb.textContent = tpl(CTX.campPick || 'Chọn {moc} tháng', { moc: b0.m }); kb.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); go(b0.m); }); el.appendChild(kb); } return; }
    el.hidden = false; el.textContent = '';
    var Q = q(m), b = M.indexOf(m) >= 0 ? null : App.campBetter(m, ex, function (n) { return moPr(q(n)); }, mx), add = function (tag, cls, t) { var x = document.createElement(tag); if (cls) x.className = cls; x.textContent = t; el.appendChild(x); el.appendChild(document.createTextNode(' ')); return x; };
    if (M.indexOf(m) >= 0) { add('span', 'tag ac', Q.camp.name); add('span', '', campTo(Q.camp)); if (need > 0 && need < m && moPr(q(need)) > moPr(Q)) add('br', '', ''), add('span', '', tpl(CTX.campNeed || 'Lộ trình cần {thang} tháng, giá {gia}. Gói {moc} tháng đang ưu đãi còn {giaMoc}.', { thang: need, gia: vnd(moPr(q(need))), moc: m, giaMoc: vnd(moPr(Q)) })); }
    else if (b) { add('span', '', tpl(CTX.campBetter || '{moc} tháng đang ưu đãi còn {gia}, thấp hơn {thang} tháng.', { moc: b.m, gia: vnd(b.price), thang: m })); var k = add('button', 'b-link', tpl(CTX.campPick || 'Chọn {moc} tháng', { moc: b.m })); k.type = 'button'; k.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); go(b.m); }); }
    else add('span', '', tpl(CTX.campIdle || 'Mua {moc} tháng đang có giá ưu đãi {het}.', { moc: orTx(M), het: campTo(q(M[0]).camp) }));
  };
  var slideTo = function (r, v) { r.value = v; ['input', 'change'].forEach(function (t) { r.dispatchEvent(new Event(t, { bubbles: true })); }); r.focus({ preventScroll: true }); };
  /* Dải báo ở khối Học phí, landing Học phí: chỉ hiện trong thời gian chiến dịch */
  var campBars = function () { $$('[data-camp-bar]').forEach(function (el) { var G = App.GOAL, ex = el.dataset.campBar, X = ex ? [ex] : $$('[data-eb-kind=mo]').map(function (x) { return x.dataset.moEx; }).filter(function (x, i, L) { return x && L.indexOf(x) === i; }), c = null, by = {}, M = [];
    if (!(window.App && App.campLive)) return; X.forEach(function (e) { c = c || App.campLive(e)[0]; }); if (c) X.forEach(function (e) { App.campMarks(c).forEach(function (m) { var q = App.goalMonthPrice(G, m, e); if (m > App.goalMonthMax(G) || !q.camp || q.camp.id !== c.id) return; if (M.indexOf(m) < 0) M.push(m); var p = q.price / m; by[p] = by[p] || []; if (by[p].indexOf(e) < 0) by[p].push(e); }); });
    var P = Object.keys(by); el.hidden = !P.length; if (!P.length) return; M.sort(function (a, b) { return a - b; }); el.textContent = ''; var b = document.createElement('b'); b.textContent = c.name + ': '; el.appendChild(b);
    el.appendChild(document.createTextNode(tpl(c.text || 'Mua {moc} tháng, mỗi tháng {gia}.', { moc: orTx(M), gia: P.length === 1 ? vnd(+P[0]) : P.map(function (p) { return vnd(+p) + ' (' + by[p].map(function (e) { return App.goalPack(G, e).join(', '); }).filter(function (x, i, L) { return L.indexOf(x) === i; }).join(', ') + ')'; }).join(', ') }) + ' ' + tpl(CTX.campUntil || 'Áp dụng {het}.', { het: campTo(c) }))); }); };
  var EB = null; /* Early bird đang chạy (xem phần Early bird bên dưới) */
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Giữ nguồn quảng cáo (UTM, gclid, fbclid) từ lần vào đầu tiên trong phiên, kể cả khi chuyển trang chủ ↔ /vstep/ ↔ /aptis/; gửi kèm mỗi lead */
  var UTM = {};
  try {
    var qs = new URLSearchParams(location.search), keep = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid', 'ttclid'], got = {};
    keep.forEach(function (k) { if (qs.get(k)) got[k] = qs.get(k).slice(0, 120); });
    var old = JSON.parse(sessionStorage.getItem('itts-utm') || 'null');
    UTM = Object.keys(got).length ? Object.assign(got, { landing: location.pathname, ref: (document.referrer || '').slice(0, 200) }) : (old || { landing: location.pathname, ref: (document.referrer || '').slice(0, 200) });
    sessionStorage.setItem('itts-utm', JSON.stringify(UTM));
  } catch (e) { /* chế độ riêng tư */ }
  /* Tên sự kiện đo lường (bảng đầy đủ: docs/do-luong.md): gửi form thành công = generate_lead (sự kiện chính, chuyển đổi quảng cáo);
     Zalo, gọi, Messenger, fanpage, gửi lộ trình = contact (Zalo chỉ tính khi bấm nút mở Zalo thật); mở khung tóm tắt tư vấn = consult_open; mở app = select_content; học thử = try_demo (không tính là liên hệ); mở Chi tiết khóa = view_item */
  var EVN = function (kind) { return kind === 'lead' ? 'generate_lead' : kind === 'app' ? 'select_content' : kind === 'try' ? 'try_demo' : kind === 'course' ? 'view_item' : kind === 'tuvan' ? 'consult_open' : 'contact'; };
  var track = function (kind, label) {
    try {
      var ev = EVN(kind), base = { method: label, channel: kind, page_path: location.pathname };
      if (document.body.dataset.landing) base.landing_variant = document.body.dataset.landing.replace(/^landing-/, ''); /* so hiệu quả từng landing */
      if (window.gtag && !window.ITTS_GTM) { /* có GTM thì GTM gửi sự kiện này (dataLayer bên dưới), gửi thêm ở đây là đếm đôi */
        gtag('event', ev, Object.assign({}, base, UTM));
      }
      if (window.gtag && kind === 'lead' && window.ITTS_ADS_LEAD) gtag('event', 'conversion', { send_to: window.ITTS_ADS_LEAD }); /* chỉ có khi điền Nhãn chuyển đổi Google Ads; gửi riêng cho Ads nên không đếm đôi GA4 */
      /* Có Google Tag Manager thì đẩy sự kiện vào dataLayer để GTM bắt (trigger Custom Event cùng tên) */
      if (window.ITTS_GTM) (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: ev }, base, UTM));
      if (window.fbq) fbq('track', ev === 'generate_lead' ? 'Lead' : ev === 'contact' ? 'Contact' : 'ViewContent', { content_name: label });
      if (window.ttq) ttq.track(ev === 'generate_lead' ? 'SubmitForm' : ev === 'contact' ? 'Contact' : 'ViewContent', { content_name: label });
    } catch (err) { /* không chặn thao tác */ }
  };

  /* Thanh trên cùng có viền khi cuộn */
  var top = document.getElementById('top');
  var onScroll = function () { if (top) top.classList.toggle('sc', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Hàng menu máy tính không đủ chỗ (chữ dài, phóng to chữ) thì chuyển sang nút menu, không để chữ xuống dòng hay tràn */
  (function () {
    var w = $('.top .wrap'), n = $('.top .nav'), raf = 0; if (!w || !n) return;
    var fit = function () { raf = 0; html.classList.remove('nav-min'); if (n.offsetWidth && w.scrollWidth > w.clientWidth + 1) html.classList.add('nav-min'); };
    fit(); window.addEventListener('load', fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    window.addEventListener('resize', function () { if (!raf) raf = requestAnimationFrame(fit); });
  })();

  /* Đóng menu điện thoại khi chọn mục */
  addEventListener('pointerdown', function () { document.documentElement.classList.add('by-ptr'); }, true); /* khung quanh nút chỉ hiện khi đi bằng bàn phím (site.css) */
  addEventListener('keydown', function (e) { if (/^(Tab|Arrow\w+|Enter|Escape|Home|End| )$/.test(e.key)) document.documentElement.classList.remove('by-ptr'); }, true);
  document.addEventListener('keydown', function (e) { var m = e.key === 'Escape' && $('.mnav[open]'); if (m) { m.open = false; $('summary', m).focus(); } });
  $$('.mnav a').forEach(function (a) { a.addEventListener('click', function () { a.closest('details').open = false; }); });

  /* ---------- Bé đồng hành ---------- */
  var dataEl = document.getElementById('bd-data');
  var BD = dataEl ? JSON.parse(dataEl.textContent) : null;
  var DEFB = html.getAttribute('data-bd-def') || 'cam'; /* bé mặc định: quản trị web › Bé và giao diện */
  var cur = function () { return (BD && BD[html.dataset.bd]) ? html.dataset.bd : DEFB; };
  var pick = function (L, i) { L = L || []; return String(L.length ? L[(i == null ? Math.floor(Math.random() * L.length) : i) % L.length] : '').replace('{n}', '4'); };
  /* Chữ do trang gửi kèm (data-tx, JSON; sửa ở Quản trị web), thiếu thì dùng chữ mặc định. tpl() điền {biến} */
  var txOf = function (el) { try { return JSON.parse(el.getAttribute('data-tx') || '{}') || {}; } catch (x) { return {}; } };
  var tpl = function (t, o) { return String(t || '').replace(/\{(\w+)\}( tuần| tháng)?/g, function (m, k, dv) { return !(k in o) ? m : dv && !/( tuần| tháng| năm)$/.test(o[k]) ? o[k] + dv : o[k]; }); }; /* số đã kèm đơn vị ("2,5 tháng") mà câu cũ còn ghi "{tuan} tuần" thì bỏ chữ tuần, như A.dien của app */
  var line = function (k, i) { var b = BD && BD[cur()]; if (!b) return ''; return pick((b.lines || {})[k] || [b[k] || b.hi], i); };
  var artOf = function (mood) { var b = BD && BD[cur()]; return b ? (b.arts[mood] || b.arts.hi) : ''; };
  var swapArt = function (svg, mood) { var t = document.createElement('div'); t.innerHTML = artOf(mood || svg.getAttribute('data-mood') || 'hi'); if (t.firstChild) svg.replaceWith(t.firstChild); };
  var setBuddy = function (id, save) {
    if (!BD || !BD[id]) return;
    html.dataset.bd = id;
    /* itts-web-bd2: đổi tên khóa 30/12/2026 khi bé mặc định thành Bé Dâu, để máy từng chọn bé trước đó cũng về mặc định mới */
    if (save && !html.hasAttribute('data-bd-nosave')) { try { localStorage.setItem('itts-web-bd2', id); } catch (e) { /* chế độ riêng tư */ } }
    var b = BD[id];
    $$('[data-buddy]').forEach(function (box) {
      $$('.sh-seg button', box).forEach(function (x) { x.setAttribute('aria-checked', String(x.dataset.bd === id)); });
      var big = $('.big', box); if (big) { big.innerHTML = save ? b.arts.win : b.arts.hi; if (save) { big.classList.remove('hop'); void big.offsetWidth; big.classList.add('hop'); } } /* bé nhảy một lần khi bấm đổi */
      ['desc', 'ok', 'no'].forEach(function (k) { var el = $('[data-f=' + k + ']', box); if (el) el.textContent = b[k]; });
      var nm = $('[data-f=name]', box); if (nm) nm.firstChild.nodeValue = b.name + ' ';
      var st = $('[data-f=style]', box); if (st) st.textContent = b.style;
    });
    /* Mọi chỗ bé xuất hiện trên trang đổi theo (trừ các nút chọn bé) */
    $$('svg.mascot').forEach(function (svg) { if (!svg.closest('[data-buddy]')) swapArt(svg); });
    $$('[data-bdname]').forEach(function (n) { n.textContent = b.name + ':'; });
    $$('[data-f=hi]').forEach(function (n) { n.textContent = b.hi; });
    $$('[data-line]').forEach(function (n) { var p = n.dataset.line.split(':'); n.textContent = line(p[0], +p[1]); });
  };
  if (BD) {
    $$('[data-buddy] .sh-seg button').forEach(function (btn) {
      btn.addEventListener('click', function () { setBuddy(btn.dataset.bd, true); });
      btn.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var all = Array.prototype.slice.call(btn.parentNode.children), i = all.indexOf(btn);
        var nx = all[(i + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length]; nx.focus(); nx.click(); e.preventDefault();
      });
    });
    if (html.dataset.bd && html.dataset.bd !== DEFB) setBuddy(html.dataset.bd, false);
  }

  /* ---------- Hiện dần, clip tự chạy ---------- */
  /* Khối thu gọn trên điện thoại: bấm Xem thêm thì mở; bấm link tới chỗ nằm trong khối thu gọn thì mở khối đó trước */
  var mOpen = function (el) { var f = el && el.closest && el.closest('.m-fold'); if (f && !f.classList.contains('m-open')) { f.classList.add('m-open'); var b = f.querySelector('[data-m-more]'); if (b) b.setAttribute('aria-expanded', 'true'); } };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-m-more]'); if (b) { var mf = b.closest('.m-fold'); if (mf.classList.contains('m-open')) { mf.classList.toggle('m-open', false); b.setAttribute('aria-expanded', 'false'); } else mOpen(b); return; }
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href').length > 1) { try { mOpen(document.querySelector(a.getAttribute('href'))); } catch (x) {} }
  }, true);
  if (location.hash.length > 1) { try { mOpen(document.querySelector(location.hash)); } catch (x) {} }
  /* Hiện xong thì gắn .rvd: bỏ thời gian chuyển .6s + độ trễ của hiệu ứng hiện, để hover sau đó phản hồi ngay (.2s) */
  var rvIn = function (el) { el.classList.add('in'); setTimeout(function () { el.classList.add('rvd'); }, 700 + (parseInt(getComputedStyle(el).getPropertyValue('--d'), 10) || 0)); };
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return; rvIn(e.target); io.unobserve(e.target); });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    /* Phần đã ló trong màn đầu lúc vừa tải thì hiện luôn (không chờ cuộn), để cuối màn đầu không bị trống */
    $$('.rv').forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) { rvIn(el); } else io.observe(el); });
  } else { $$('.rv').forEach(function (el) { el.classList.add('in'); }); }

  /* Thẻ vuốt ngang trên điện thoại: chấm vị trí theo thẻ đang xem */
  $$('.sw-nav').forEach(function (nav) {
    var row = nav.previousElementSibling, dots = $('.sw-dots', nav); if (!row || !dots) return;
    var cards = Array.prototype.slice.call(row.children);
    cards.forEach(function () { dots.appendChild(document.createElement('i')); });
    var mark = function () { var w = row.clientWidth || 1, k = Math.round(row.scrollLeft / (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : w)); $$('i', dots).forEach(function (d, n) { d.classList.toggle('on', n === Math.max(0, Math.min(cards.length - 1, k))); }); };
    row.addEventListener('scroll', function () { requestAnimationFrame(mark); }, { passive: true }); mark();
  });
  var clips = $$('video[data-clip]');
  /* Ảnh chờ của clip: HTML có sẵn bản nhỏ; khi clip sắp lộ ra mà hiện to trên màn nét hơn bản nhỏ thì đổi sang bản lớn (data-poster) */
  var poster = function (v) {
    var big = v.dataset.poster; if (!big || v._big) return;
    var w = v.offsetWidth || 0, sw = +v.dataset.posterW || 0;
    if (w && w * (window.devicePixelRatio || 1) > sw * 1.15) { v._big = true; v.setAttribute('poster', big); }
  };
  /* Tự chạy clip chỉ sau khi trang tải xong, để clip không giành mạng với ảnh và chữ ở màn đầu */
  var loaded = document.readyState === 'complete';
  var playable = function (v) { return !v.closest('[hidden]') && v.offsetWidth > 0; };
  var play = function (v) { poster(v); if (calm || !playable(v)) return; if (!loaded) { v._wait = true; return; } v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; }); };
  if (!loaded) window.addEventListener('load', function () { loaded = true; clips.forEach(function (v) { if (v._wait && v._seen !== false) { v._wait = false; play(v); } }); });
  if ('IntersectionObserver' in window) {
    var po = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { poster(e.target); po.unobserve(e.target); } }); }, { rootMargin: '400px 0px' });
    clips.forEach(function (v) { po.observe(v); });
  } else clips.forEach(poster);
  if (calm) clips.forEach(function (v) { v.controls = true; v.loop = false; });
  if ('IntersectionObserver' in window) {
    var vo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var v = e.target; v._seen = e.isIntersecting; if (e.isIntersecting) play(v); else v.pause(); });
    }, { threshold: 0.35 });
    clips.forEach(function (v) { vo.observe(v); });
  }

  /* ---------- Video giới thiệu: chọn bản ngang / dọc theo bề rộng, chỉ tải khi khách cuộn gần tới, tự chạy khi lọt khung nhìn, ra khỏi thì dừng ---------- */
  $$('[data-vd]').forEach(function (box) {
    var v = $('video', box), b = $('[data-vd-b]', box), hep = matchMedia('(max-width:760px)'), dung = calm, gan = false, thay = false, xong = document.readyState === 'complete';
    var nut = function () { var on = !v.paused; box.classList.toggle('on', on); box.classList.toggle('cho', !on && !v.currentTime); b.setAttribute('aria-label', on ? b.dataset.pause : b.dataset.play); };
    var chay = function () { if (dung || !gan || !xong) return; var p = v.play(); if (p && p.catch) p.catch(function () { nut(); }); };
    var chon = function () { if (!gan) return; var k = hep.matches ? 'doc' : 'ngang', src = v.dataset[k]; if (v._src === src) return; v._src = src; v.poster = k === 'doc' ? v.dataset.biaDoc : v.dataset.biaNgang; v.src = src; nut(); if (thay) chay(); };
    v.addEventListener('play', nut); v.addEventListener('pause', nut);
    /* Vạch thời lượng ở mép dưới: người xem biết video còn bao lâu */
    var vach = $('[data-vd-p]', box), dem = function () { if (v.duration) vach.style.transform = 'scaleX(' + (v.currentTime / v.duration) + ')'; if (!v.paused) requestAnimationFrame(dem); };
    v.addEventListener('play', dem);
    var dl = $('[data-vd-len]', box.parentNode); if (dl) v.addEventListener('loadedmetadata', function () { dl.textContent = dl.dataset.vdLen.replace('{giay}', Math.round(v.duration)); }); /* bản dọc dài hơn bản ngang vài giây */
    b.addEventListener('click', function () { if (v.paused) { dung = false; gan = xong = true; chon(); chay(); } else { dung = true; v.pause(); } });
    v.addEventListener('click', function () { b.click(); });
    if (hep.addEventListener) hep.addEventListener('change', chon);
    window.addEventListener('load', function () { xong = true; if (thay) chay(); });
    nut();
    if (!('IntersectionObserver' in window)) { gan = true; chon(); return; }
    new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { gan = true; chon(); o.disconnect(); } }, { rootMargin: '500px 0px' }).observe(box);
    new IntersectionObserver(function (es) { thay = es[0].isIntersecting; if (thay) chay(); else v.pause(); }, { threshold: 0.4 }).observe(box);
  });

  /* ---------- Xem app chạy: tab đổi clip, xem hết một clip tự sang tab sau ---------- */
  $$('[data-demo]').forEach(function (box) {
    var tabs = $$('[data-tab]', box), auto = !calm, bar = $('[role=tablist]', box);
    var show = function (k, byUser) {
      if (byUser) auto = false;
      tabs.forEach(function (t) { var on = t.dataset.tab === k; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; t.style.setProperty('--p', '0%');
        /* Điện thoại: dải thẻ cuộn ngang, thẻ vừa chọn (kể cả tự chuyển) được kéo vào giữa dải, không cuộn trang */
        if (on && bar && bar.scrollWidth > bar.clientWidth + 4) bar.scrollTo({ left: Math.max(0, t.offsetLeft - bar.offsetLeft - (bar.clientWidth - t.offsetWidth) / 2), behavior: calm ? 'auto' : 'smooth' }); });
      $$('.demo-pane', box).forEach(function (p) {
        var on = p.id === 'demo-' + k; p.hidden = !on;
        $$('video', p).forEach(function (v) { v._last = null; if (on) { v.currentTime = 0; play(v); } else v.pause(); });
      });
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t.dataset.tab, true); });
      t.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        var n = tabs[(i + (/Right|Down/.test(e.key) ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); show(n.dataset.tab, true); e.preventDefault();
      });
      var p = $('#demo-' + t.dataset.tab);
      if (p) $$('video', p).forEach(function (v) {
        v.addEventListener('timeupdate', function () {
        if (!v.duration) return;
        if (v._last != null && v.currentTime + 0.3 < v._last && auto) { v._last = null; show(tabs[(i + 1) % tabs.length].dataset.tab); return; }
        v._last = v.currentTime; t.style.setProperty('--p', (v.currentTime / v.duration * 100).toFixed(1) + '%');
      }); });
    });
  });

  /* ---------- Landing thi gấp: ô ngày thi ở màn đầu điền vào khối Chọn lộ trình (bấm "Có ngày thi", đặt ngày) rồi cuộn tới đó ---------- */
  $$('[data-hero-date]').forEach(function (f) {
    var i = $('input', f), n = new Date(); i.min = n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2);
    f.addEventListener('submit', function () {
      var pl = $('[data-planner]'), er = $('.hd-err', f); if (!pl) return;
      if (er) er.hidden = !!i.value;
      if (!i.value) { i.focus(); return; }
      { var m = $('button[data-k=when][data-v=date]', pl), d = $('[data-k=date]', pl); if (m) m.click(); if (d) { d.value = i.value; d.dispatchEvent(new Event('change', { bubbles: true })); d.blur(); } }
      /* Điện thoại: khối dài hơn một màn, cuộn thẳng tới kết quả; máy tính thấy cả hai cột nên cuộn tới đầu khối */
      var nw0 = $('select[data-k=now]', pl), hoi = nw0 && !nw0.value && nw0.closest('.field'); /* chưa chọn trình độ thì chưa có kết quả: đưa tới đúng câu hỏi đó */
      if (hoi) hoi.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); else ((innerWidth < 861 && $('.pl-out', pl)) || pl.closest('.sec') || pl).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
    });
    i.addEventListener('input', function () { var er = $('.hd-err', f); if (er && i.value) er.hidden = true; });
  });
  /* ---------- Landing: thanh đáy trên điện thoại hiện khi đã cuộn qua nút màn đầu, ẩn khi form đăng ký hay một nút chính khác trong tầm nhìn, hoặc đang gõ ---------- */
  if ($('[data-lan-bar]')) (function () {
    var hero = $('.lan-hero .acts') || $('.lan-hero .ldf'), forms = $$('[data-lead]').concat($$('main .btn.b-f')), raf = 0;
    var upd = function () { raf = 0; var ae = document.activeElement, typing = ae && ae.matches && ae.matches('input:not([type=range]), textarea, select');
      var past = hero && hero.getBoundingClientRect().bottom < 0, form = forms.some(function (f) { var r = f.getBoundingClientRect(); return r.height && r.top < innerHeight - 80 && r.bottom > 80; });
      document.body.classList.toggle('lb-show', !!past && !form && !typing); };
    var q = function () { if (!raf) raf = requestAnimationFrame(upd); };
    window.addEventListener('scroll', q, { passive: true }); window.addEventListener('resize', q); document.addEventListener('focusin', q); document.addEventListener('focusout', function () { setTimeout(q, 50); }); upd();
  })();

  /* ---------- Tư vấn lộ trình vừa một khung hình (anh, 30/12/2026; docs/10 mục 71 repo app): kết quả chia thẻ chuyển; điện thoại mỗi lần một câu, đủ câu thì tới kết quả, giá và nút đứng ở đáy ---------- */
  $$('[data-planner]').forEach(function (box) {
    var form = $('.pl-in', box), res = $('.pl-out', box), dau = $('[data-pl=dau]', box), lui = $('[data-pl=lui]', box), di = $('[data-pl=toi]', box);
    if (!form || !dau || !res) return;
    var Q = ['exam', 'goal', 'now', 'when', 'hpd'].map(function (k) { var e = k === 'now' ? $('select[data-k=now]', form) : $('#lb-' + k, form); e = e && (k === 'when' ? e.closest('.pl-when') : e.closest('.field')); return e ? { k: k, e: e } : null; }).filter(Boolean);
    var da = {}, cau = 0, N = Q.length;
    var hai = function () { return innerWidth < 861; };
    var nhan = function (q) {
      if (q.k === 'now') { var s = $('select[data-k=now]', q.e); return s && s.value ? s.options[s.selectedIndex].textContent : ''; }
      var d = q.k === 'when' ? $('[data-k=date]', q.e) : null, b = $('[aria-checked=true]', q.e);
      if (d && !d.hidden && d.value) return d.value.split('-').reverse().join('/');
      return b ? b.textContent : '';
    };
    var roi = function (q) { return da[q.k] || q.k === 'exam'; };
    var xong = function () { return !box.classList.contains('cho') && Q.every(roi); };
    var ve = function () {
      box.dataset.cau = cau >= N ? 'xong' : cau;
      form.dataset.chua = Q.filter(function (q) { return !da[q.k]; }).map(function (q) { return q.k; }).join(' ');
      dau.textContent = '';
      Q.forEach(function (q, i) {
        q.e.classList.toggle('nay', i === cau);
        if (!roi(q) || !nhan(q)) return;
        var b = document.createElement('button'); b.type = 'button'; b.className = i === cau ? 'on' : ''; b.textContent = nhan(q); b.setAttribute('data-plcau', i); dau.appendChild(b);
      });
      lui.hidden = !(cau > 0 && cau < N); di.hidden = !(cau < N && roi(Q[cau]));
    };
    var toi = function (n) { cau = n; ve(); if (hai() && box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'start' }); };
    var ke = function (k) {
      da[k] = 1; if (!hai()) { if (xong()) cau = N; return ve(); }
      if (xong()) return toi(N);
      var i = Q.findIndex(function (q) { return !roi(q); }); toi(i < 0 ? N : i);
    };
    form.addEventListener('click', function (e) {
      var c = e.target.closest('[data-plcau]'), b = e.target.closest('button[data-k],button[data-lv]');
      if (c) return toi(+c.getAttribute('data-plcau'));
      if (e.target.closest('[data-pl=lui]')) return toi(cau - 1);
      if (e.target.closest('[data-pl=toi]')) return toi(xong() ? N : cau + 1);
      if (!b || b.disabled) return;
      var k = b.dataset.lv ? 'now' : b.dataset.k;
      if (k === 'when' && b.dataset.v === 'date') { da.when = 0; setTimeout(ve, 0); return; }
      setTimeout(function () { var n = Q.find(function (q) { return q.k === 'now'; }); if (n && k !== 'now' && !nhan(n)) da.now = 0; ke(k); }, 0);
    });
    /* trình độ điền từ bài kiểm tra, ngày thi điền từ chỗ khác trên trang (màn đầu, bảng quy đổi điểm) */
    form.addEventListener('change', function (e) {
      var k = e.target.dataset ? e.target.dataset.k : '', v = e.target.value;
      if (v && (k === 'date' || k === 'now')) setTimeout(function () { ke(k === 'date' ? 'when' : 'now'); }, 0);
    });
    res.addEventListener('click', function (e) {
      var t = e.target.closest('[data-pltab]'); if (!t) return;
      res.dataset.the = t.dataset.pltab;
      $$('[data-pltab]', res).forEach(function (x) { x.setAttribute('aria-checked', String(x === t)); });
    });
    var xem = $('[data-pl=xem]', res), td = $('[data-pl=spd]', res), nutTd = $('[data-pltab=td]', res);
    if (xem) xem.open = true;
    if (td && nutTd) {
      var ktd = function () { nutTd.hidden = td.hidden; if (td.hidden && res.dataset.the === 'td') $('[data-pltab=kn]', res).click(); };
      new MutationObserver(ktd).observe(td, { attributes: true, attributeFilter: ['hidden'] }); ktd();
    }
    ve();
  });

  /* ---------- Hỏi đáp chia chủ đề: bấm thanh chọn đổi chủ đề, đóng câu đang mở ở chủ đề cũ để ô không cao thừa ---------- */
  $$('[data-faq]').forEach(function (box) {
    var tabs = $$('[role=tab]', box), panes = $$('[role=tabpanel]', box);
    /* Khung chỉ cao lên theo chủ đề dài nhất đã xem, không co lại: phần dưới không nhảy, chủ đề đầu không thừa khoảng trống */
    var wrap = $('.faq-panes', box);
    var show = function (k) {
      if (wrap) wrap.style.minHeight = wrap.offsetHeight + 'px';
      tabs.forEach(function (t, i) { t.setAttribute('aria-selected', String(i === k)); t.tabIndex = i === k ? 0 : -1; });
      panes.forEach(function (p, i) {
        var on = i === k; p.classList.toggle('off', !on);
        if (on) { p.removeAttribute('inert'); p.removeAttribute('aria-hidden'); $$('.rv', p).forEach(function (el) { el.classList.add('in'); }); }
        else { p.setAttribute('inert', ''); p.setAttribute('aria-hidden', 'true'); $$('details[open]', p).forEach(function (d) { d.open = false; }); }
      });
    };
    panes.forEach(function (p, i) { if (i) { p.setAttribute('inert', ''); p.setAttribute('aria-hidden', 'true'); } });
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i); });
      t.addEventListener('keydown', function (e) {
        var L = tabs.length, n = e.key === 'ArrowRight' ? (i + 1) % L : e.key === 'ArrowLeft' ? (i + L - 1) % L : e.key === 'Home' ? 0 : e.key === 'End' ? L - 1 : -1;
        if (n < 0) return; tabs[n].focus(); show(n); e.preventDefault();
      });
    });
    /* Có chỗ khác mở một câu ở chủ đề đang ẩn (nút Xem trên web ?hl=, bấm chữ trong Sửa trực tiếp): tự chuyển sang chủ đề đó */
    box.addEventListener('toggle', function (e) {
      var d = e.target; if (!d.open) return;
      var k = panes.indexOf(d.closest('[role=tabpanel]'));
      if (k >= 0 && panes[k].classList.contains('off')) { show(k); d.open = true; }
    }, true);
  });

  /* ---------- Học thử: một phần học mini như trong app ----------
     Nối cặp, sắp xếp câu, chọn đáp án, đúng sai, lật thẻ (đã nhớ = đúng). Đúng liền 3 câu lên combo. Sai: bé giải thích. */
  $$('[data-game]').forEach(function (box) {
    var sets = $$('.gm-set', box), qs = [], fb = $('.gm-fb', box), end = $('.gm-end', box), out = $('.gm-out', box), bar = $('.gm-bar', box);
    var sttEl = $('[data-stt]', box), tongEl = $('[data-tong]', box), comboEl = $('.gm-combo', box), again = $('[data-again]', box);
    /* Mỗi lượt làm một bộ câu; làm lại là sang bộ kế tiếp. Mỗi máy làm tối đa data-max lượt (đếm khi trả lời câu đầu của bộ). */
    var MAX = +box.dataset.max || 5, LIM = !box.hasAttribute('data-nolimit'), KEY = 'itts-web-game' + (document.body.dataset.exam ? '-' + document.body.dataset.exam : '');
    var mem = { plays: 0, next: 0 };
    try { mem = Object.assign(mem, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
    var save = function () { if (LIM) try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} };
    var left = function () { return LIM ? Math.max(0, MAX - mem.plays) : MAX; };
    var st, cur = 0, started = false;
    var pop = function (el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };
    /* Cho người xem biết khối này bấm được: ô trả lời đầu tiên của câu đang hiện sáng nhẹ vài lần (.gm-try); bấm ô đầu tiên thì tắt gợi ý và dòng mời (.gm-on) */
    var tryMark = function (q) { $$('.gm-try', box).forEach(function (x) { x.classList.remove('gm-try'); }); var f = q && $('.tile, .opt, .gch, .flip, input', q); if (f) { f.classList.add('gm-try'); if (seeIO && !box.classList.contains('gm-see')) seeIO.observe(f); } };
    /* Gợi ý chỉ chạy khi chính ô đó đã lọt vào màn hình (điện thoại: ô nằm dưới dòng mời, khối hiện ra trước ô) */
    var seeIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { box.classList.add('gm-see'); seeIO.disconnect(); } }); }, { threshold: 1, rootMargin: '0px 0px -10% 0px' }) : null;
    if (!seeIO) box.classList.add('gm-see');
    box.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.gm-body')) box.classList.add('gm-on'); }, true);
    var outView = function () {
      [$('.gm-body', box), $('.gm-top', box), $('.gm-pick', box), fb, end, comboEl].forEach(function (el) { el.hidden = true; });
      out.hidden = false;
    };
    var useSet = function (n) {
      cur = n % sets.length;
      sets.forEach(function (x, k) { x.hidden = k !== cur; });
      $$('[data-pick]', box).forEach(function (b) { b.setAttribute('aria-checked', String(+b.dataset.pick === cur)); });
      qs = $$('.gm-q', sets[cur]);
      qs.forEach(function (q) { if (q._reset) q._reset(); $$('.opt', q).forEach(function (x) { x.disabled = false; x.classList.remove('good', 'bad'); }); $$('.gm-para .hl', q).forEach(function (x) { x.classList.remove('hl'); }); var c = $('.gm-card', q); if (c) { c.classList.remove('on'); c.setAttribute('aria-label', 'Lật thẻ'); } });
      bar.setAttribute('aria-valuemax', qs.length);
      st = { i: 0, streak: 0, best: 0, right: 0 }; started = false;
      comboEl.hidden = true;
    };
    var progress = function () { var n = Math.min(st.i, qs.length); bar.firstElementChild.style.width = (n / qs.length * 100) + '%'; bar.setAttribute('aria-valuenow', n); };
    var show = function (i) {
      qs.forEach(function (q, k) { q.hidden = k !== i; });
      tryMark(qs[i]); sttEl.textContent = Math.min(i + 1, qs.length); tongEl.textContent = qs.length;
      fb.hidden = true; fb.className = 'gm-fb'; out.hidden = true; end.hidden = i < qs.length; $('.gm-body', box).hidden = i >= qs.length; $('.gm-top', box).hidden = i >= qs.length;
      progress();
      if (i >= qs.length) {
        $('[data-end=combo]', end).textContent = st.best; $('[data-end=right]', end).textContent = st.right + '/' + qs.length;
        var svg = $('svg.mascot', end); if (svg) swapArt(svg, st.right >= qs.length - 1 ? 'win' : 'ok');
        comboEl.hidden = true;
        var L = left(), sp = $('span', again);
        again.hidden = LIM && L <= 0;
        var last = $('.gm-last', end); if (last) last.hidden = !(LIM && L <= 0);
        if (sp) sp.textContent = (again.dataset.tpl || '').replace(/\{left\}/g, L);
        track('try', 'Học thử xong ' + st.right + '/' + qs.length);
      }
    };
    var say = function (ok, extra) {
      var mood = ok ? (st.streak >= 3 ? 'combo' : 'ok') : 'sad';
      var svg = $('.say svg.mascot', fb); if (svg) { swapArt(svg, mood); svg = $('.say svg.mascot', fb); if (svg) svg.classList.add('wig'); } /* bé lắc nhanh một đợt theo câu trả lời */
      var t = BD ? (ok ? (st.streak >= 3 ? line('combo') : line('ok')) : line('no')).replace(/([xX×])\s?\d+/, '$1' + st.streak) /* câu mẫu ghi sẵn x4: nói đúng số câu đang liền */ : '';
      $('[data-say]', fb).innerHTML = '';
      $('[data-say]', fb).appendChild(document.createTextNode(t ? t + (/[.!?…]$/.test(t) ? ' ' : '. ') : ''));
      if (extra) { var w = document.createElement('span'); w.innerHTML = extra; $('[data-say]', fb).appendChild(w); }
      fb.className = 'gm-fb ' + (ok ? 'ok' : 'no'); fb.hidden = false;
      var nx = $('[data-next]', fb); nx.focus({ preventScroll: true });
    };
    var answer = function (ok, q, ext) {
      if (!started) { started = true; mem.plays++; mem.next = cur + 1; save(); var pb = $('[data-pick="' + cur + '"]', box); if (pb) pb.classList.add('done'); track('try', 'Bắt đầu học thử, lượt ' + mem.plays); }
      if (ok) {
        st.right++; st.streak++; st.best = Math.max(st.best, st.streak);
        if (st.streak >= 3) { $('[data-combo]', comboEl).textContent = st.streak; comboEl.hidden = false; pop(comboEl); }
      } else {
        st.streak = 0; comboEl.hidden = true;
      }
      st.i++; progress();
      var why = $('.gm-why', q);
      say(ok, (ext || '') + (why ? why.innerHTML : ''));
    };
    $$('.gm-q', box).forEach(function (q) {
      var t = q.dataset.t;
      if (t === 'match') { /* Nối cặp: chọn một ô mỗi bên, đúng thì khóa xanh, sai thì rung. Nối xong cả bộ: sai từ 2 lần trở lên tính là câu sai */
        var Ls = $$('[data-m^="L"]', q), selL = null, selR = null, done = 0, miss = 0;
        q._reset = function () { selL = selR = null; done = 0; miss = 0; $$('.tile', q).forEach(function (b) { b.disabled = false; b.className = 'tile'; }); };
        var tryPair = function () {
          if (!selL || !selR) return;
          var a = selL, b = selR; selL = selR = null;
          if (a.dataset.m.slice(1) === b.dataset.m.slice(1)) {
            [a, b].forEach(function (x) { x.className = 'tile good'; x.disabled = true; pop(x); }); done++;
            if (done === Ls.length) answer(miss < 2, q, miss ? 'Nối sai ' + miss + ' lần. ' : 'Nối đúng hết ' + done + ' cặp. ');
          } else {
            miss++; [a, b].forEach(function (x) { x.className = 'tile bad'; });
            setTimeout(function () { [a, b].forEach(function (x) { if (!x.disabled) x.className = 'tile'; }); }, 450);
          }
        };
        $$('.tile', q).forEach(function (b) {
          b.addEventListener('click', function () {
            if (b.disabled) return;
            var isL = b.dataset.m.charAt(0) === 'L';
            $$('[data-m^="' + (isL ? 'L' : 'R') + '"]', q).forEach(function (x) { if (!x.disabled) x.classList.remove('sel'); });
            b.classList.add('sel'); if (isL) selL = b; else selR = b;
            tryPair();
          });
        });
        return;
      }
      if (t === 'order') { /* Sắp xếp câu: bấm ô chữ để đưa lên dòng, bấm ô trên dòng để trả về; đủ ô là tự chấm */
        var lineEl = $('.gm-line', q), ph = $('.gm-ph', q), bank = $$('.gm-bank .tile', q), picked = [], fin = false;
        var right = bank.slice().sort(function (a, b) { return a.dataset.w - b.dataset.w; }).map(function (b) { return b.textContent; }).join(' ');
        var draw = function () {
          $$('.tile', lineEl).forEach(function (x) { x.remove(); }); ph.hidden = picked.length > 0;
          picked.forEach(function (b, p) {
            var c = document.createElement('button'); c.type = 'button'; c.className = 'tile'; c.textContent = b.textContent;
            c.addEventListener('click', function () { if (fin) return; picked.splice(p, 1); b.classList.remove('ghost'); b.disabled = false; draw(); });
            lineEl.appendChild(c);
          });
        };
        q._reset = function () { picked = []; fin = false; bank.forEach(function (b) { b.className = 'tile'; b.disabled = false; }); draw(); };
        bank.forEach(function (b) {
          b.addEventListener('click', function () {
            if (b.disabled || fin) return;
            picked.push(b); b.classList.add('ghost'); b.disabled = true; draw();
            if (picked.length === bank.length) {
              fin = true;
              var ok = picked.map(function (x) { return x.textContent; }).join(' ') === right;
              $$('.tile', lineEl).forEach(function (x) { x.classList.add(ok ? 'good' : 'bad'); x.disabled = true; });
              var sp = document.createElement('span'); sp.textContent = right;
              answer(ok, q, ok ? '' : 'Câu đúng: <b>' + sp.innerHTML + '</b> ');
            }
          });
        });
        return;
      }
      if (t === 'fill') { /* Điền từ: so khớp không phân biệt hoa thường, bỏ khoảng trắng thừa */
        var inp = $('.gm-in', q), chk = $('[data-check]', q), ans = [];
        try { ans = JSON.parse(q.dataset.ans || '[]'); } catch (e) { ans = []; }
        var norm = function (s) { return String(s || '').toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim(); };
        q._reset = function () { inp.value = ''; inp.disabled = false; chk.disabled = false; inp.classList.remove('good', 'bad'); };
        var check = function () {
          if (inp.disabled) return;
          if (!norm(inp.value)) { inp.focus(); return; }
          var ok = ans.some(function (a) { return norm(a) === norm(inp.value); });
          inp.disabled = true; chk.disabled = true; inp.classList.add(ok ? 'good' : 'bad');
          var sp = document.createElement('span'); sp.textContent = ans[0] || '';
          answer(ok, q, ok ? '' : 'Đáp án: <b>' + sp.innerHTML + '</b>. ');
        };
        chk.addEventListener('click', check);
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); check(); } });
        return;
      }
      if (t === 'gap') { /* Chọn từ cho chỗ trống: mỗi chỗ chọn một từ, đủ hết thì chấm cả câu */
        var gaps = $$('.gm-gap', q), gfin = false;
        q._reset = function () { gfin = false; gaps.forEach(function (g) { g.classList.remove('chosen'); $$('.gch', g).forEach(function (b) { b.disabled = false; b.className = 'gch'; }); }); };
        gaps.forEach(function (g) {
          $$('.gch', g).forEach(function (b) {
            b.addEventListener('click', function () {
              if (gfin) return;
              $$('.gch', g).forEach(function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); g.classList.add('chosen');
              if (gaps.every(function (x) { return x.classList.contains('chosen'); })) {
                gfin = true; var bad = 0;
                gaps.forEach(function (x) {
                  var s = $('.gch.sel', x), okB = $('.gch[data-ok]', x);
                  if (s !== okB) { bad++; s.classList.add('bad'); }
                  if (okB) okB.classList.add('good');
                  $$('.gch', x).forEach(function (y) { y.disabled = true; });
                });
                answer(!bad, q, bad ? 'Sai ' + bad + '/' + gaps.length + ' chỗ. ' : 'Đúng hết ' + gaps.length + ' chỗ. ');
              }
            });
          });
        });
        return;
      }
      if (t === 'flip') {
        var card = $('.gm-card', q);
        card.addEventListener('click', function () {
          if (card.classList.contains('on')) return;
          card.classList.add('on'); card.setAttribute('aria-label', 'Đã lật thẻ');
          answer(true, q);
        });
        return;
      }
      $$('.opt', q).forEach(function (o) {
        o.addEventListener('click', function () {
          var a = +q.dataset.a, ok = +o.dataset.k === a;
          $$('.opt', q).forEach(function (x) { x.disabled = true; if (+x.dataset.k === a) x.classList.add('good'); });
          if (!ok) o.classList.add('bad');
          var hs = $('[data-s=hl]', q); if (hs) hs.classList.add('hl');
          answer(ok, q);
        });
      });
    });
    $('[data-next]', fb).addEventListener('click', function () { show(st.i); var f = qs[st.i] && $('.gm-in,.opt,.gm-card,.tile,.gch', qs[st.i]); if (f) f.focus({ preventScroll: true }); });
    again.addEventListener('click', function () {
      if (LIM && left() <= 0) { outView(); track('try', 'Hết lượt học thử'); return; }
      useSet(cur + 1); show(0);
      var f = $('.gm-in,.opt,.gm-card,.tile,.gch', qs[0]); if (f) f.focus({ preventScroll: true });
    });
    /* Người xem tự chọn bộ câu muốn làm; đang làm dở mà đổi bộ thì lượt đó vẫn tính */
    $$('[data-pick]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        if (LIM && left() <= 0) { outView(); return; }
        $('.gm-pick', box).hidden = false;
        useSet(+b.dataset.pick); show(0);
      });
    });
    useSet(LIM ? mem.next : 0);
    if (LIM && left() <= 0) outView(); else show(0);
  });

  /* Phím mũi tên trong nhóm nút chọn một (role=radiogroup), cho cả web: chuyển và chọn nút kế bên */
  document.addEventListener('keydown', function (e) {
    var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], b = d && e.target.closest && e.target.closest('[role=radiogroup] button[role=radio]'); if (!b || e.defaultPrevented) return;
    var L = $$('button[role=radio]', b.closest('[role=radiogroup]')).filter(function (x) { return !x.disabled && x.offsetParent; }), n = L[(L.indexOf(b) + d + L.length) % L.length]; if (!n || n === b) return;
    e.preventDefault(); n.click(); n.focus({ preventScroll: true });
  });

  /* ---------- Bài kiểm tra trình độ: popup ngay trên web (anh chốt 22/12/2026), cùng đề và cách xếp bậc với app (App.goalTestLevel). Mỗi kỳ thi nhớ bài đang làm trong phiên;
     mỗi lần lấy ngẫu nhiên một đề chưa làm. Đóng giữa chừng: hỏi lại một câu, giữ chỗ đang làm ---------- */
  function levelTest(box, P, px, exam, done) {
    var el = box.parentNode.querySelector('[data-pt]'), I = P.test, KEY = 'itts-web-test', data = null, back = null, hist = false, ask = false, btns = [$('[data-pl=test]', box)].filter(Boolean);
    var ok = function () { return !!(el && I && I.ex[exam()] && window.App && App.goalTestLevel); };
    var mem = function () { try { return JSON.parse(sessionStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }, put = function (m) { try { sessionStorage.setItem(KEY, JSON.stringify(m)); } catch (e) { /* */ } M = m; }, M = mem();
    var label = function () { var o = ok(), x = o && I.ex[exam()], c = M[exam()] || {}, t = c.cur; btns.forEach(function (b) { b.hidden = !o; if (o) { $('b', b).textContent = t && t.i ? px('ptOn', { so: t.i + 1, n: x.n }) : c.res ? px('ptAgain') : px('ptGoT'); $('small', b).textContent = c.res || (t && t.i) ? '' : px('ptGo', { n: x.n, phut: x.phut }); } }); };
    var res = function (v) { var c = M[exam()]; if (v === null && c && c.res) { delete c.res; put(M); } return ok() && c ? c.res : null; }; /* null: khách tự chọn trình độ khác thì bỏ kết quả bài */
    if (!el) return { ok: ok, label: label, res: res };
    document.body.appendChild(el); var bd = $('[data-pt-b]', el), hd = $('h2', el);
    var sets = function () { return data.sets.filter(function (s) { return s.exam === exam(); }); };
    var cur = function () { var ex = exam(), c = M[ex] = M[ex] || { used: [] }, L = sets(); if (c.cur && L.some(function (s) { return s.id === c.cur.id; })) return c.cur;
      var pool = L.filter(function (s) { return c.used.indexOf(s.id) < 0; }); if (!pool.length) { pool = L.filter(function (s) { return L.length < 2 || s.id !== c.used[c.used.length - 1]; }); c.used = []; }
      var s = pool[Math.floor(Math.random() * pool.length)]; c.cur = { id: s.id, i: 0, ans: {}, perm: s.questions.map(function (q) { var a = q.o.map(function (x, j) { return j; }); for (var k = a.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), y = a[k]; a[k] = a[j]; a[j] = y; } return a; }) }; put(M); return c.cur; };
    var btn = function (cls, attr, t) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.setAttribute(attr[0], attr[1] == null ? '' : attr[1]); b.textContent = t; return b; };
    var tag = function (n, cls, t) { var x = document.createElement(n); if (cls) x.className = cls; if (t != null) x.textContent = t; return x; };
    var draw = function (foc) {
      bd.innerHTML = ''; hd.textContent = px('ptT');
      if (!data) { bd.appendChild(tag('p', 'muted', data === false ? px('ptErr') : '…')); return; }
      var t = cur(), S = sets().filter(function (s) { return s.id === t.id; })[0], q = S.questions[t.i], n = S.questions.length;
      if (ask) { hd.textContent = px('ptStop', { so: t.i + 1, n: n }); bd.appendChild(tag('p', 'muted', px('ptStopP'))); var ac = tag('div', 'acts'); ac.appendChild(btn('btn b-f', ['data-pt-stay'], px('ptStay'))); ac.appendChild(btn('btn b-o', ['data-pt-leave'], px('ptLeave'))); bd.appendChild(ac); ac.firstChild.focus({ preventScroll: true }); return; }
      var top = tag('div', 'pt-top'); top.appendChild(tag('span', 'muted', px('ptN', { so: t.i + 1, n: n }))); var bar = tag('i', 'pl-bar'), f = tag('i'); f.style.width = t.i / n * 100 + '%'; bar.appendChild(f); top.appendChild(bar); bd.appendChild(top);
      var Q = tag('p', 'pt-q', q.q); Q.id = 'pt-q'; Q.tabIndex = -1; bd.appendChild(Q);
      var G = tag('div', 'pt-o'); G.setAttribute('role', 'group'); G.setAttribute('aria-labelledby', 'pt-q'); t.perm[t.i].forEach(function (j) { var b = btn('btn b-o', ['data-pt-a', j], q.o[j]); b.setAttribute('aria-pressed', String(t.ans[t.i] === j)); G.appendChild(b); }); bd.appendChild(G);
      if (t.i) bd.appendChild(btn('b-link pt-prev', ['data-pt-prev'], px('ptPrev'))); else bd.appendChild(tag('p', 'muted pt-note', px('ptNote')));
      if (foc) Q.focus({ preventScroll: true }); $('.dlg', el).scrollTop = 0;
    };
    var shut = function (back2) { if (el.hidden) return; el.hidden = true; ask = false; document.body.classList.remove('pop-on'); if (hist && !back2) { try { if (history.state && history.state.pt) history.back(); } catch (x) { /* */ } } hist = false; label(); if (back && back.focus) back.focus({ preventScroll: true }); };
    var leave = function () { var t = data && (M[exam()] || {}).cur; if (t && t.i && !ask) { ask = true; draw(); } else shut(); }; /* chưa trả lời câu nào thì đóng luôn */
    var open = function (b) { back = b; ask = false; el.hidden = false; document.body.classList.add('pop-on'); track('try', 'Kiểm tra trình độ ' + exam()); try { history.pushState({ pt: 1 }, ''); hist = true; } catch (x) { /* */ }
      if (!data) { data = null; draw(); fetch(I.src).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { data = d; if (!el.hidden) draw(1); }).catch(function () { data = false; draw(); data = data || null; }); } else draw(1); $('.dlg', el).focus({ preventScroll: true }); };
    btns.forEach(function (b) { b.addEventListener('click', function () { if (ok()) open(b); }); });
    el.addEventListener('click', function (e) { var c = e.target.closest('button'), t;
      if (e.target === el || (c && c.hasAttribute('data-pt-x'))) return leave(); if (!c) return;
      if (c.hasAttribute('data-pt-stay')) { ask = false; return draw(1); } if (c.hasAttribute('data-pt-leave')) return shut();
      t = cur(); if (c.hasAttribute('data-pt-prev')) { t.i--; put(M); return draw(1); }
      if (!c.hasAttribute('data-pt-a') || el._lock) return;
      t.ans[t.i] = +c.dataset.ptA; $$('[data-pt-a]', el).forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); }); el._lock = true;
      setTimeout(function () { el._lock = false; if (el.hidden) return; var S = sets().filter(function (s) { return s.id === t.id; })[0], m;
        if (t.i + 1 < S.questions.length) { t.i++; put(M); return draw(1); }
        var r = App.goalTestLevel({ ladders: P.G.ladders, goals: P.G.goals, test: { cut: data.cut } }, P.D, exam(), S, t.ans); m = M[exam()]; m.used.push(t.id); m.cur = null; m.res = { L: r.L[0], ok: r.ok, n: r.n }; put(M); back = null; shut(); done(r); }, 220); });
    window.addEventListener('popstate', function () { if (hist && !el.hidden) { hist = false; shut(true); } }); /* nút Quay lại: đóng popup, chỗ đang làm vẫn giữ */
    document.addEventListener('keydown', function (e) { if (el.hidden) return; if (e.key === 'Escape') { if (ask) { ask = false; draw(1); } else leave(); } if (e.key === 'Tab') { var f = $$('button', el).filter(function (x) { return x.offsetParent; }), a = f[0], z = f[f.length - 1]; if (e.shiftKey && (document.activeElement === a || !el.contains(document.activeElement))) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
    return { ok: ok, label: label, res: res };
  }

  /* ---------- Mentor 1-1 và Giáo viên 1-1 (cùng khung, cùng cách tính với app: App.k1* ở goal-calc.js) ----------
     S: lựa chọn đang xem. Nút hỏi đi qua khung nhắn Zalo chung ([data-pop], data-ask). Đổi mục tiêu ở form Tư vấn thì khối này đổi theo (App.k1Dat) */
  var k1Gan = function (a, T, S) { if (!S) return a; var m = window.App.k1Tin(T, S); a.dataset.ask = m[0]; a.dataset.ask2 = m[1]; return a; };
  $$('[data-k1goc]').forEach(function (goc) {
    var App = window.App || {}; if (!App.k1Html) return;
    var D = JSON.parse($('[data-k1-data]', goc).textContent), T = D.T, o = D.o, S = { ex: o.exs[0] }, O = $('[data-k1-o]', goc), nho = '', giu = null;
    var anh = $('[data-k1-anh]', goc), ve = function () { O.innerHTML = App.k1Html(T, S, o); var gp = $('.k1-gap', O); if (gp && anh) gp.insertBefore(anh.content.cloneNode(true), gp.firstChild); }, tim = function (q) { var n = $(q, O); if (n) n.focus({ preventScroll: true }); };
    var hoi = function (b, C) { if (!C) return; var a = document.createElement('a'); a.href = goc.dataset.zalo; a.target = '_blank'; a.rel = 'noopener'; a.hidden = true; a.dataset.pop = ''; a.dataset.exam = C.ex; k1Gan(a, T, C); a._ret = b; b.parentNode.appendChild(a); a.click(); a.parentNode.removeChild(a); };
    goc.addEventListener('click', function (e) {
      var b = e.target.closest('[data-k1],[data-k1hoi],[data-k1thu]'); if (!b) return;
      if (b.hasAttribute('data-k1hoi')) return hoi(b, App.k1Xong(T, S, o));
      if (b.dataset.k1thu) return hoi(b, App.k1Ma(T, b.dataset.k1thu));
      var v = b.dataset.k1, d = App.k1Du(T, S, o); S = App.k1Bam(Object.assign({}, S, { ai: d.ai, cach: d.cach }), v); ve(); tim('[data-k1="' + v + '"]');
      if (/^goi:/.test(v)) { var ct = $('.k1-ct', O); if (ct && ct.firstChild) ct.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    });
    /* Mục Học cùng Mentor, Giáo viên 1-1 trên menu: mở đúng người (cả khi vào từ trang khác, bấm lại lần nữa) */
    var AI = { '#hoc-cung-mentor': 'mentor', '#giao-vien-1-1': 'gv' }, moAi = function (h) { if (AI[h] && App.k1Du(T, S, o).ai !== AI[h]) { S = Object.assign({}, S, { ai: AI[h] }); ve(); } };
    moAi(location.hash); window.addEventListener('hashchange', function () { moAi(location.hash); });
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href*="#"]'); if (a) moAi(a.hash); });
    /* Kéo thanh: chữ và tổng tiền đổi ngay, thả tay thì giữ số đó. Vuốt trang chạm trúng thanh (pointercancel) thì trả về số cũ */
    var so = function (r) { return +r.dataset.stops.split(',')[+r.value]; }, keo = function (r) { var t = App.k1Keo(T, S, o, O, so(r)); $('.pl-slv', O).textContent = t; r.setAttribute('aria-valuetext', t); r.style.setProperty('--p', (+r.max ? r.value / r.max * 100 : 0) + '%'); };
    var la = function (e) { return e.target.matches && e.target.matches('input[data-gr=k1n]'); };
    goc.addEventListener('pointerdown', function (e) { if (la(e)) { e.target._v0 = e.target.value; giu = null; } }, true);
    goc.addEventListener('pointercancel', function (e) { if (la(e) && e.target._v0 != null) { giu = e.target._v0; e.target.value = giu; keo(e.target); } }, true);
    goc.addEventListener('input', function (e) { if (!la(e)) return; if (giu != null) e.target.value = giu; keo(e.target); });
    goc.addEventListener('change', function (e) { if (!la(e)) return; if (giu != null) { e.target.value = giu; giu = null; return keo(e.target); } S = App.k1Tha(T, S, o, so(e.target)); ve(); tim('[data-gr=k1n]'); });
    /* Điện thoại: thẻ Gói app chỉ hiện Bao gồm cho vừa một màn, phần còn lại bấm mới mở */
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-mo-xem]'); if (!b) return; var mo = b.closest('.mo-rong').classList.toggle('mo-du'); b.setAttribute('aria-expanded', mo); });
    /* Dòng dẫn, thẻ học 1-1 ở form Tư vấn: mở đúng nhóm, đúng số ngày hay số buổi. data-k1mo="mentor:day:3" | "gv::5" | trống = chỉ cuộn tới */
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-k1mo]'); if (!a) return; e.preventDefault(); var v = a.dataset.k1mo.split(':'); if (v[0]) { S = Object.assign({}, S, v[0] === 'gv' ? { ai: 'gv', goi: '', n: +v[2] || 0 } : { ai: 'mentor', cach: v[1] || 'day', q: +v[2] || 0 }); ve(); }
      goc.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); tim('.k1-k h3'); });
    App.k1Dat = function (ex, goal, daThi) { if (o.exs.indexOf(ex) < 0) return; var k = [ex, !!daThi].join(); if (k === nho) return; nho = k; S = Object.assign({}, S, { ex: ex });
      var x = daThi && App.k1Thu(T, 'kiem-tra', ex); o.kham = x ? App.k1ThuHtml(T, x, ex, o) : ''; ve(); };
  });

  /* ---------- Lập lộ trình theo mục tiêu: công thức App.goalCalc (assets/js/goal-calc.js, chép nguyên từ app) ---------- */
  $$('[data-planner]').forEach(function (box) {
    var GC = (window.App || {}).goalCalc, P = JSON.parse($('[data-plan-data]', box).textContent), G = P.G, PT = P.tx || {}; if (!P.real) P.soon = []; /* app chưa bán thật: coi như mọi tốc độ đã đủ bài (A.goalSoon của app làm y vậy) */
    if (!GC) { box.hidden = true; return; }
    App.MENTOR_UNITS = P.D.MENTOR_UNITS || {}; App.TUTOR = P.tutor || { on: false }; /* lời khuyên đọc giá ngày Mentor, giá buổi Giáo viên */
    var st = { exam: box.dataset.ex || P.exs[0], goal: '', focus: 'app', whenMode: 'range', when: +$('button[data-k=when][aria-checked=true]', box).dataset.v, hpd: +$('button[data-k=hpd][aria-checked=true]', box).dataset.v, picks: null, plan: null }, stg = function (id) { return (P.stages || {})[id] || nm(id); }, stgR = function (R, c, i) { var t = stg(c.id); return i === 0 && R.nowFrom && / → /.test(t) ? R.nowFrom + ' → ' + t.split(' → ')[1] : R.pace === 'fast' ? t.replace('+ → ', ' → ') : t; }; /* chặng đầu vào → đầu ra: phía bán không nêu tên khóa con */
    var out = function (k) { return $('[data-pl=' + k + ']', box); }, sel = function (k) { return $('select[data-k=' + k + ']', box); };
    var date = $('[data-k=date]', box), t0 = new Date(); t0.setHours(0, 0, 0, 0);
    var h = function (n) { return String(Math.round(n * 100) / 100).replace('.', ','); }, nm = function (id) { return P.names[id] || id; };
    var px = function (k, o) { return tpl(PT[k] || '', o || {}); };
    /* Giờ viết như app: 1,25 → 1 giờ 15 phút */
    var hTx = function (n) { var m = Math.round(n * 60), g = Math.floor(m / 60); return m < 60 ? px('min', { so: m }) : m % 60 ? px('hourMin', { so: g, phut: m % 60 }) : px('hour', { so: g }); };
    /* Thanh trượt: giá trị là thứ tự mốc trong data-stops */
    var rg = function (k) { return $('input[type=range][data-k=' + k + ']', box); }, rv = function (k) { if (k !== 'months') return st[k]; var r = rg(k); return +r.dataset.stops.split(',')[+r.value]; };
    var rTx = { hpd: function (n) { return px('perDay', { gio: hTx(n) }); }, when: function (w) { return App.goalWhenTx(w) + ' nữa'; }, months: function (m) { return px('moMk', { so: m }); } /* tiền nằm ngay phía trên */ };
    var paint = function (k) { var r = rg(k), t = rTx[k](rv(k)); r.style.setProperty('--p', (+r.max ? r.value / r.max * 100 : 0) + '%'); r.setAttribute('aria-valuetext', t); out('o-' + k).textContent = t; };
    date.min = t0.getFullYear() + '-' + ('0' + (t0.getMonth() + 1)).slice(-2) + '-' + ('0' + t0.getDate()).slice(-2);
    /* Số tuần tới ngày thi: 0 = chưa có lịch, -1 = ngày đã qua; còn dưới 1 tuần tính là 1 tuần */
    var daysTo = function () { var a = date.value.split('-'); return Math.round((new Date(+a[0], a[1] - 1, +a[2]) - t0) / 864e5); };
    var weeks = function () {
      if (st.whenMode !== 'date') return st.whenMode === 'none' ? 0 : rv('when');
      if (!date.value) return 0;
      var a = date.value.split('-'), dn = Math.round((new Date(+a[0], a[1] - 1, +a[2]) - t0) / 864e5); return dn < 0 ? -1 : Math.max(1, Math.floor(dn / 7));
    };
    var press = function (k, v) { if (k === 'hpd') { /* số giờ app khuyên nằm ngoài dãy nút: thêm một nút đúng số đó, như app */ var L = $$('button[data-k=hpd]', box); L.forEach(function (x) { if (x.dataset.them && x.dataset.v !== String(v)) x.remove(); }); if (L.length && !L.some(function (x) { return x.dataset.v === String(v); })) { var n = L[0].cloneNode(false); n.dataset.v = v; n.dataset.them = 1; n.textContent = hTx(v).replace(/(\d) phút$/, '$1'); L[0].parentNode.appendChild(n); } } $$('button[data-k=' + k + ']', box).forEach(function (x) { var on = x.dataset.v === String(v); x.setAttribute('aria-checked', String(on)); x.tabIndex = on ? 0 : -1; }); };
    /* Kết quả bài kiểm tra nhớ theo kỳ thi trong phiên: đổi kỳ thi, sang trang khác, tải lại vẫn còn */
    var showRes = function (r) { var L = r && App.goalLadder(G, P.D, st.exam).filter(function (x) { return x[0] === r.L; })[0]; st.tested = L ? { ok: r.ok, n: r.n, L: L } : null; if (out('res')) out('res').textContent = L ? px('ptRes', { muc: L[1], dung: r.ok, n: r.n }) : ''; };
    /* Đầu ra và thang trình độ đổi theo kỳ thi */
    /* Trình độ hiện thành nút bấm (nhìn thấy hết lựa chọn), ô chọn gốc vẫn giữ giá trị và là bản dự phòng khi tắt JS */
    var lvBox = null, lvPaint = function () { if (!lvBox) return; var v = sel('now').value, any = 0, RK = App.goalLadder(G, P.D, st.exam).map(function (x) { return x[0]; }), top = RK.indexOf(st.goal); $$('button', lvBox).forEach(function (b) { var on = b.dataset.lv === v; if (on) any = 1; /* mức bằng hay cao hơn đầu ra thì không chào, trừ khi đang chọn */ b.hidden = !on && top >= 0 && RK.indexOf(b.dataset.lv) >= top; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; }); if (!any && lvBox.firstChild) lvBox.firstChild.tabIndex = 0; };
    var lvChips = function (LD) {
      var now = sel('now');
      if (!lvBox) { lvBox = document.createElement('div'); lvBox.className = 'pl-lv'; lvBox.setAttribute('role', 'radiogroup'); var lb = $('label[for=pl-now]', box); lb.id = 'lb-now'; lvBox.setAttribute('aria-labelledby', 'lb-now'); now.classList.add('vh'); now.tabIndex = -1; now.setAttribute('aria-hidden', 'true'); now.parentNode.insertBefore(lvBox, now);
        lvBox.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; now.value = b.dataset.lv; now.dispatchEvent(new Event('change', { bubbles: true })); });
        lvBox.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], L = $$('button:not([hidden])', lvBox), i = L.indexOf(document.activeElement); if (!d || i < 0) return; e.preventDefault(); var n = L[(i + d + L.length) % L.length]; n.click(); n.focus(); }); }
      lvBox.innerHTML = ''; LD.forEach(function (l) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.lv = l[0]; b.textContent = l[1]; lvBox.appendChild(b); });
    };
    var fillExam = function () {
      var gs = $('[aria-labelledby=lb-goal]', box), now = sel('now'), LD = App.goalLadder(G, P.D, st.exam);
      gs.innerHTML = ''; App.goalGoals(G, P.D, st.exam).forEach(function (g) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.k = 'goal'; b.dataset.v = g[0]; b.textContent = g[0]; if (g[1]) b.title = g[1]; gs.appendChild(b); });
      now.innerHTML = '<option value=""></option>'; now.options[0].textContent = px('nowPick'); /* không điền sẵn trình độ: chưa biết thì chưa tính được lộ trình */ LD.forEach(function (l) { var o = document.createElement('option'); o.value = l[0]; o.textContent = l[1]; now.appendChild(o); });
      lvChips(LD); now.value = ''; st.goal = st.pick = st.base = ''; showRes(box._pt && box._pt.res()); if (st.tested) now.value = st.tested.L[0]; if (box._pt) box._pt.label();
    };
    /* Giá sau Early bird, cùng cách tính với popup đăng ký (ebP): EB đã tính theo kỳ thi của trang nên cộng phần chênh sang kỳ thi đang chọn */
    var pBy = function (x, ex) { var v = (x.priceBy || {})[ex]; return v == null || v === '' ? +x.price : +v; };
    var eb = function (R) {
      var p = R.plan; if (!EB || !p || p.cls) return R.planPrice;
      if (p.mo) return moPr(p);
      var x = P.D.APP_PLANS.filter(function (y) { return y.id === p.id; })[0], v;
      if (p.bundle) { v = EB.priceFull == null ? null : EB.priceFull + pBy(x, R.exam) - pBy(x, (document.body.dataset.exam || '').toUpperCase()); return v != null && v < p.price ? v : p.price; }
      var le0 = P.D.APP_PLANS.filter(function (y) { return !y.bundle && !y.mentorMonths; })[0];
      v = EB.price == null ? null : EB.price - (((ebRaw || {}).add || {}).le || 0) + Math.max(0, pBy(le0, R.exam) - le0.price); return v != null && v < p.unit ? v * p.n : p.price;
    };
    /* Số buổi, tháng Mentor: thanh trượt có mốc ★ dưới thẻ, như ThanhKeo ở app (chữ mốc: App.vachMoc). Kéo thì đổi chữ ngay; thả tay thì chọn luôn gói đó và tính lại */
    var mentorSl = function (a, U, R, bo) {
      var SL = App.starList(U), mx = App.unitMax(U), MC = [], i, giu = false, d = document.createElement('div'), pc = function (n) { return (mx > 1 ? (n - 1) / (mx - 1) * 100 : 0) + '%'; };
      if (a.mode === 'month' && R.mentorMax > 0) mx = Math.min(mx, R.mentorMax);
      for (i = 1; i <= mx; i++) MC.push(i);
      d.className = 'pl-sl pl-msl'; d.innerHTML = '<output class="pl-slv" aria-live="off"></output><input type="range" class="pl-range" min="1" step="1" autocomplete="off"><div class="pl-ticks" aria-hidden="true"></div><p class="pl-sao"><i aria-hidden="true">★</i> <span></span></p>';
      var r = $('input', d), cu = Math.min(a.qty, mx), ve = function () { var t = r.value + ' ' + U.dv + ' · ' + vnd(App.unitPrice(U, +r.value)); $('output', d).textContent = t; r.setAttribute('aria-valuetext', t); r.style.setProperty('--p', pc(+r.value)); };
      r.max = mx; r.value = cu; r.dataset.foc = a.id + ':n'; r.setAttribute('aria-label', tpl(CTX.mtQty || '', { dv: U.dv })); ve();
      $('.pl-sao span', d).textContent = CTX.moStar || ''; $('.pl-sao', d).hidden = !(SL.length && CTX.moStar);
      App.vachMoc(MC, U.dv, SL, SL.length ? [] : mx > 6 ? [Math.round(mx / 2)] : MC.slice(1, -1)).forEach(function (v) { var x = document.createElement('span'), sao = v[1].indexOf('★') >= 0, st1; x.className = v[0] === 1 ? 'l' : v[0] === mx ? 'r' : ''; x.style.left = pc(v[0]); x.textContent = v[1].replace('★', ''); if (sao) { st1 = document.createElement('i'); st1.textContent = '★'; x.appendChild(st1); } $('.pl-ticks', d).appendChild(x); });
      /* vuốt trang trên điện thoại chạm vào thanh thì giữ số cũ */
      r.addEventListener('pointerdown', function () { giu = false; }); r.addEventListener('pointercancel', function () { giu = true; r.value = cu; ve(); });
      r.addEventListener('input', function () { if (giu) r.value = cu; ve(); });
      r.addEventListener('change', function () { if (giu) { giu = false; r.value = cu; return ve(); } st.qty = st.qty || {}; st.qty[a.id] = +r.value; st.adm = a.mode; st.picks = bo().concat(a.id); calc(); });
      out('ads').appendChild(d);
    };
    /* Tốc độ học: chỉ hiện tốc độ đã có chương trình cho chặng này (R.speeds của app). Khóa có đầu vào riêng (G.paceNeed) thì hỏi khách đã có điểm chưa rồi mới tính. Lựa chọn chỉ đúng cho đúng kỳ thi, mức, trình độ lúc chọn */
    var sig = function () { return [st.exam, st.goal, sel('now').value].join('|'); };
    var spTx = function (R, id) { var o = (G.paceOptions || []).filter(function (x) { return x[0] === id; })[0] || [id, id, ''], s = (R.speeds || []).filter(function (x) { return x.id === id; })[0] || {}, need = (G.paceNeed || {})[s.cid] || '';
      var V = { ten: String(o[1]).toLowerCase(), buoi: s.sessions, tuan: App.lauTx(s.weeks), tong: s.total, hocphi: s.fee ? vnd(s.fee) : px('consult').toLowerCase(), dauvao: need }; return { name: o[1], need: need, V: V, sub: tpl([s.why, o[2]].filter(Boolean).join('. '), V) }; }; /* why: tốc độ hợp với nhu cầu nào (admin app, GOAL.paceWhy), như app */
    var tagOf = function (t, c) { var x = document.createElement('i'); x.className = 'tag ' + c; x.textContent = t; return x; }, TONE = { grn: 'pl-t-ok', amb: 'pl-t-mid', red: 'pl-t-no', gray: '' };
    /* 3 thẻ tốc độ ở phần kết quả, như app (GS.paceBox): tốc độ chặng này chưa có chương trình thì thẻ mờ; chặng chỉ có một tốc độ thì không hiện */
    var spPaint = function (R, on, HE, SY) {
      var L = on ? R.speeds || [] : [], g = $('[aria-labelledby=lb-pace]', box), X = G.text || {}, ask = L.some(function (s) { return s.id === st.ask; }) && st.askFor === sig() ? spTx(R, st.ask) : null, had = g.contains(document.activeElement); st.R = R;
      out('spd').hidden = L.length < 2; out('curcmp').hidden = !P.cur || L.length < 2; if (P.cur && L[0]) { out('curcmp').textContent = P.cur.tx.curCmp || ''; out('curcmp').dataset.cur = L[0].cid; } if (L.length < 2) return;
      /* Mỗi dòng một tốc độ, hai cột số để so: giờ thật cần mỗi ngày để kịp ngày thi, và học đúng số giờ đang chọn thì mất bao lâu (như TheTocDo ở app) */
      var sp1 = function (c, t, an) { var x = document.createElement('span'); if (c) x.className = c; if (an) { var a = document.createElement('span'); a.className = 'vh'; a.textContent = an + ' '; x.appendChild(a); } x.appendChild(document.createTextNode(t || '')); return x; }, hd = document.createElement('p');
      g.textContent = ''; g.classList.toggle('mot', !HE.cot.can); hd.className = 'pl-pcot'; hd.setAttribute('aria-hidden', 'true'); hd.appendChild(sp1('', '')); if (HE.cot.can) hd.appendChild(sp1('', HE.cot.can)); hd.appendChild(sp1('', HE.cot.lau)); g.appendChild(hd);
      (G.paceOptions || []).forEach(function (o) { var id = o[0], n1 = HE.so(id), c = n1 ? spTx(R, id) : null, b = document.createElement('button'), h2 = sp1('pl-ph', ''), n = document.createElement('b'), d = document.createElement('small'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.k = 'pace'; b.dataset.v = id; b.disabled = !n1; n.textContent = o[1]; h2.appendChild(n);
        if (SY.rec === id) { var em = document.createElement('em'); em.className = 'pl-prec'; em.textContent = X.advTag || ''; h2.appendChild(em); } b.appendChild(h2); if (n1 && HE.cot.can) b.appendChild(sp1('pl-pso' + (n1.nang ? ' nang' : ''), n1.can, HE.cot.can)); if (n1) b.appendChild(sp1('pl-pso', n1.lau, HE.cot.lau)); d.textContent = c ? c.sub : (G.paceWhy || {})[id] || ''; b.appendChild(d); g.appendChild(b); }); press('pace', ask ? st.ask : R.pace); if (had) $('[aria-checked=true]', g).focus({ preventScroll: true });
      out('spa').hidden = !ask; if (ask) { out('spq').textContent = tpl(X.paceNeedLine || 'Cần {dauvao}', ask.V) + '. ' + (X.paceAskT || '') + (X.paceAsk ? ' ' + X.paceAsk : ''); var B = $$('[data-pace-ok]', box); B[0].textContent = X.paceYes || ''; B[1].textContent = tpl(X.paceNo || '', { thuong: spTx(R, 'mid').name }); }
    };
    var spSet = function (v) { st.pace = v; st.paceFor = sig(); st.ask = ''; st.picks = null; st.adm = ''; st.plan = null;
      /* Tốc độ có mức tối thiểu mỗi ngày (GOAL.paceMinH, như paceSet ở app): đang chọn ít giờ hơn thì đưa lên đúng mức đó và nói cho khách biết */
      var s = ((st.R || {}).speeds || []).filter(function (x) { return x.id === v; })[0]; st.hpdUp = 0; if (s && s.chan > st.hpd + 1e-9) { st.hpd = s.chan; st.hpdUp = s.chan; } };
    /* Lời khuyên chọn gói (App.goalAdvise, goal-calc.js, chung với app): với lựa chọn đang có thì ra sao, đổi gì thì tốt hơn, nên đăng ký tối thiểu mấy tháng, có cần người kèm không */
    var CU = null, knDoi = function (d) {
      var keep = {}; ['pace', 'paceFor', 'ask', 'askFor', 'picks', 'plan', 'qty', 'hpd', 'when', 'whenMode', 'adm'].forEach(function (k) { keep[k] = st[k]; }); var ngay = date.value;
      if (d.pace && spTx(st.R, d.pace).need && st.R.pace !== d.pace) { st.ask = d.pace; st.askFor = sig(); calc(); out('spa').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); return; } /* tốc độ có đầu vào riêng: hỏi đã có điểm chưa */
      var pk = st.picks, ad = st.adm; if (d.pace) { spSet(d.pace); st.picks = pk; st.adm = ad; } if (d.weeks) { st.whenMode = 'range'; st.when = d.weeks; } if (d.hpd) st.hpd = d.hpd; if ('plan' in d) st.plan = d.plan; if (d.picks) { st.picks = d.picks; st.adm = ''; } if (d.qty) st.qty = d.qty;
      CU = { st: keep, ngay: ngay }; calc(); $('button', out('kn')) && out('kn').focus({ preventScroll: true }); if (out('kn').getBoundingClientRect().top < 70) out('kn').scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
      if (d.hpd) own.hpd = 1; if (d.weeks) own.when = 1; if (d.pace) own.pace = 1; if (d.plan) own.months = 1;
    };
    var knPaint = function (K) {
      var el = out('kn'), X = G.text || {}, mk = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }; el.hidden = !K; el.textContent = ''; if (out('dan')) out('dan').hidden = !K; out('chot').hidden = !K; if (!K) return; el.className = 'gl-kn'; el.dataset.kn = K.st; el.tabIndex = -1;
      el.appendChild(mk('h3', 'pl-vh', K.t)); if (K.s) el.appendChild(mk('p', 'gl-kn-s', K.s));
      if (CU) { var u = mk('p', 'gl-kn-u', X.knDone + ' '), ub = mk('button', 'b-link', X.knUndo); ub.type = 'button'; ub.addEventListener('click', function () { Object.keys(CU.st).forEach(function (k) { st[k] = CU.st[k]; }); date.value = CU.ngay; CU = null; calc(); el.focus({ preventScroll: true }); }); u.appendChild(ub); el.appendChild(u); }
      /* Các cách để chọn; học 1-1 là một cách khi giờ học không đủ */
      var N = K.nguoi, mot = N && N.kind === 'tutor' ? N : null, L = mk('div', 'gl-kn-o'), dong = function (t, o) { var b = mk(t), sp = mk('span'); b.innerHTML = App.knIcon ? App.knIcon(o.ic) : ''; sp.appendChild(mk('b', '', o.t)); sp.appendChild(mk('small', '', o.s)); b.appendChild(sp); if (o.dk) b.appendChild(mk('i', '', o.dk)); L.appendChild(b); return b; };
      K.opts.forEach(function (o) { var b = dong('button', o); b.type = 'button'; b.dataset.kno = K.st; b.addEventListener('click', function (e) { e.stopPropagation(); knDoi(o.set); }); });
      if (mot && $('[data-k1goc]')) { var a2 = dong('a', { t: mot.t, s: mot.s, dk: mot.tag, ic: mot.ic }); a2.href = '#mentor-giao-vien'; a2.dataset.k1mo = 'gv::' + (mot.key.split('|')[3] || ''); }
      else if (mot) { var a1 = dong('a', { t: mot.t, s: mot.s, dk: mot.tag, ic: mot.ic }); a1.href = P.zalo || '#'; a1.target = '_blank'; a1.rel = 'noopener'; a1.dataset.pop = ''; a1.dataset.exam = st.exam; k1Gan(a1, P.tutor, App.k1Ma(P.tutor, mot.key)); }
      if (L.children.length) { el.appendChild(mk('h4', '', K.optT || X.knOptT)); el.appendChild(L); }
      /* Mentor không còn chọn trong Tư vấn (anh chọn 30/12/2026): một dòng dẫn xuống Học phí, lý do theo App.goalAdvise */
      var dan = out('dan'); if (dan && $('[data-k1goc]')) { dan.hidden = !!mot; out('dantx').textContent = N && !mot ? N.s : px('danTx'); $('a', dan).dataset.k1mo = N && !mot && N.set ? 'mentor:day:' + ((N.set.qty || {}).mday || 3) : 'mentor:day:'; }
      else if (N && !mot) { var n = mk('div', 'gl-kn-n'); n.appendChild(mk('p', '', N.s)); if (N.btn) { var nb = mk('button', 'btn b-o btn-sm', N.btn); nb.type = 'button'; nb.addEventListener('click', function (e) { e.stopPropagation(); knDoi(N.set); }); n.appendChild(nb); } el.appendChild(n); }
    };
    var calc = function () {
      var W = weeks(), hint = '', nw = sel('now').value;
      var ANS = function (hp) { return { exam: st.exam, goal: st.pick, now: sel('now').value, weeks: Math.max(0, W), examDays: st.whenMode === 'date' && W > 0 ? daysTo() : 0, hpd: hp, pace: st.paceFor === sig() ? st.pace : 'auto' /* chưa tự chọn: tốc độ app gợi ý */, focus: st.focus, qty: st.qty || {}, picks: [] /* Mentor chọn ở Học phí */, plan: st.plan }; }, R = GC(ANS(rv('hpd')), G, P.D); if (!R.ok) return;
      if (!st.base) st.base = GC({ exam: st.exam }, G, P.D).goal || R.goal; /* mức mặc định khi khách chưa chọn gì */ st.goal = R.goal; press('goal', R.goal); press('exam', st.exam); press('when', st.whenMode === 'range' ? st.when : st.whenMode); press('hpd', st.hpd); lvPaint(); if (App.k1Dat) App.k1Dat(st.exam, R.goal, !!st.tested);
      /* Đầu ra không cao hơn trình độ hiện tại thì không chọn được */
      var rk = App.goalLadder(G, P.D, st.exam).map(function (x) { return x[0]; }), at = nw ? rk.indexOf(R.now) : -1;
      $$('button[data-k=goal]', box).forEach(function (b) { var i = rk.indexOf(b.dataset.v); b.disabled = i >= 0 && i <= at; });
      date.hidden = st.whenMode !== 'date'; out('wh').hidden = st.whenMode !== 'range'; out('dh').hidden = date.hidden; out('dh').textContent = !date.value ? px('dateAsk') : W < 0 ? '' : W < 3 ? px('dateLeftD', { so: Math.max(0, Math.round((new Date(date.value + 'T00:00') - new Date().setHours(0, 0, 0, 0)) / 864e5)) }) : px('dateLeft', { so: App.goalWhenTx(W) });
      var HE = App.goalHead(R, G, function (ids) { return ids.some(function (id) { return (P.soon || []).indexOf(id) >= 0; }); }), SAY = App.goalSay(R, G); spPaint(R, !!nw, HE, SAY); /* số buổi, ngày xong, kịp hay không: goal-calc.js, chung với app */
      /* App chỉ đổi đầu ra khi mức khách chọn không còn cao hơn trình độ; nói ngay dưới hàng đầu ra. Trình độ đổi lại thì về đúng mức khách chọn */
      var moved = nw && R.goal !== (st.pick || st.base); out('up').hidden = !moved; out('up').textContent = moved ? px('upGoal', { co: R.now, dau: R.goal }) : '';
      var RW = R.cls ? R.weeks : R.ownW || R.weeks, HD = R.cls ? R.useD : R.hpd, KD = HE.fit !== 'late' ? HE.fit : R.minH || R.cls ? 'late' : 'hopeless', ses = R.courses.reduce(function (s, c) { return s + c.sessions; }, 0);
      /* Ngày thi quá gần, chặng chỉ có một tốc độ: nói ngay dưới các câu hỏi (có thẻ tốc độ thì câu này nằm dưới thẻ) */
      if (nw && W > 0 && (R.speeds || []).length < 2 && SAY.note !== HE.line) hint = SAY.note;
      if (nw && !hint && st.hpdUp && st.hpdUp === st.hpd && st.pace === R.pace) hint = tpl((G.text || {}).paceUp || '', { toithieu: App.goalHm(st.hpdUp) });
      out('tong').textContent = nw && W >= 0 && R.cls ? SAY.hours : ''; /* lớp có giáo viên: giờ học trên lớp và tự học; còn lại khối lời khuyên đã nói */ out('fix').hidden = !out('tong').textContent;
      out('hint').textContent = hint; out('hint').hidden = !hint; box.dataset.tuan = RW;
      var X = G.text || {}, tag = out('tag'); tag.textContent = W < 0 ? px('tagGone') : HE.tag; tag.className = 'tag ' + (W < 0 ? 'pl-t-mid' : TONE[HE.tone]); tag.hidden = !nw || (W >= 0 && (!HE.tag || (R.speeds || []).length > 1)); /* có thẻ tốc độ: nhãn đã nằm trên thẻ đang chọn */
      /* Chưa chọn trình độ, ngày thi đã qua: chỉ nhắc chọn, không hiện con số nào */
      var wait = W < 0 || !nw, KN = wait ? null : App.goalAdvise(ANS(rv('hpd')), function (a) { return GC(a, G, P.D); }, G, function (ids) { return ids.some(function (id) { return (P.soon || []).indexOf(id) >= 0; }); }); knPaint(KN); $('.pl-out', box).classList.toggle('pl-wait', wait); box.classList.toggle('cho', wait); if (out('cho')) { out('cho').hidden = !wait; out('cho').textContent = W < 0 && nw ? px('dateGone') : px('askNow'); }
      out('vh').textContent = !nw ? px('askNow') : W < 0 ? px('dateGone') : ''; out('vh').hidden = !wait; out('sub').textContent = HE.sub; out('vt').textContent = HE.big; out('xem').hidden = wait; tag.hidden = tag.hidden || !wait;
      /* Khả năng đạt: chỉ học app được bao nhiêu, thêm gói thì lên bao nhiêu (App.goalOdds, chung với app). Số tạm mà app đang bán thật thì chỉ nói gói giúp gì */
      var OD = wait ? null : App.goalOdds(R, G, P.real), od = out('odds'), oel = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, orow = function (t, n, on) { var r = oel('div', 'pl-or' + (on ? ' on' : '')), m = oel('i', 'pl-bar'), f = oel('i'); f.style.width = n + '%'; m.appendChild(f); r.appendChild(oel('span', '', t)); r.appendChild(oel('b', '', n + '%')); r.appendChild(m); return r; };
      od.hidden = !OD; od.textContent = ''; if (OD) { var oh = oel('h4', '', OD.tx.t); if (OD.mode === 'pct' && OD.tam) { oh.appendChild(document.createTextNode(' ')); oh.appendChild(oel('i', 'tag pl-t-mid', OD.tx.tam)); } od.appendChild(oh);
        if (OD.mode === 'help') { var ul = oel('ul'); OD.helps.forEach(function (h) { ul.appendChild(oel('li', '', h)); }); od.appendChild(ul); } else { od.appendChild(orow(OD.tx.app, OD.app)); if (OD.names.length) { if (OD.plus > 0) od.appendChild(orow(OD.tx.add, OD.all, true)); else OD.helps.forEach(function (h) { od.appendChild(oel('p', 'muted', h)); }); } else if (OD.tx.hint) od.appendChild(oel('p', 'muted', OD.tx.hint)); od.appendChild(oel('p', 'muted', OD.tx.note)); } }
      var pt = out('path'); pt.innerHTML = '';
      R.courses.map(function (c, i) { return [stgR(R, c, i), 'tag ac', c.sessions + ' ' + px('nSessions'), P.cur && P.cur.n[c.id] ? c.id : '']; }).concat(R.mocks ? [[px('nMocks', { n: R.mocks }), 'tag', '']] : []).forEach(function (x) { var li = document.createElement('li'); li.innerHTML = '<span class="' + x[1] + '"></span><small></small>'; $('span', li).textContent = x[0]; $('small', li).textContent = x[2]; if (x[3]) { var cb = document.createElement('button'); cb.type = 'button'; cb.className = 'b-link cur-b'; cb.dataset.cur = x[3]; cb.textContent = tpl(P.cur.tx.curBtn, { n: P.cur.n[x[3]] }); $('small', li).replaceWith(cb); } pt.appendChild(li); });
      $('.pl-pick-l', box).hidden = !!R.cls; /* lớp: không gọi là gói, học thử trên app không phải buổi của lớp */
      /* Cách tăng khả năng đạt: tích thêm thì % và tổng tiền đổi theo */
      var ads = out('ads'), foc = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.plad || document.activeElement.dataset.foc : ''; ads.innerHTML = '';
      R.addons = []; out('adbox').hidden = wait || !R.lop; /* hiện thẳng, không gập (anh 23/12/2026: đây là phần mua thêm quan trọng) */
      /* Mentor hiện từng cách mua như popup Mua thêm của app: thanh Theo ngày / Theo tháng, tên, dòng lợi ích, giá, thanh trượt số buổi; theo tháng thì bằng đúng số tháng của gói app. Đổi thanh chỉ là xem, gói đang chọn ở bên kia ghi ngay trên thanh */
      var MT = R.addons.filter(function (a) { return a.mode; }), mOn = MT.filter(function (a) { return a.on; })[0], md = st.adm || (mOn ? mOn.mode : 'day'), adm = out('adm'), MU = P.D.MENTOR_UNITS || {}; if (!MU[md]) md = Object.keys(MU)[0];
      if (adm) { adm.hidden = !MT.length; $$('[data-adm]', adm).forEach(function (b) { var v = b.dataset.adm, s = $('small', b); b.setAttribute('aria-checked', String(v === md)); s.hidden = !(mOn && mOn.mode === v && v !== md); b.onclick = function () { st.adm = v; calc(); }; }); }
      var thu = function (a) { return G.addons.map(function (x) { return x.id; }).indexOf(a.id); }; /* thứ tự theo admin app, không nhảy theo cách học */
      R.addons.slice().sort(function (x, y) { return thu(x) - thu(y); }).forEach(function (a) {
        if (a.soon) return; /* như app: chỉ chào thứ đang bán */
        var U = a.mode && MU[a.mode], KM = a.mode === 'month' && R.plan && R.plan.months > 0, l = document.createElement('label'); l.className = 'pl-opt' + (a.on ? ' on' : ''); l.hidden = !!(a.mode && a.mode !== md);
        l.innerHTML = '<input type="checkbox"' + (a.on ? ' checked' : '') + '><span class="pl-otx"><b></b><small></small></span>' + '<span class="pl-oprice"><b></b><small class="pl-gain"></small></span>';
        var inp = $('input', l), tx = $('.pl-otx', l), pr = $('.pl-oprice', l); inp.dataset.plad = a.id;
        $('b', tx).textContent = a.name; $('small', tx).textContent = KM ? CTX.mtKemSub || U.sub : U ? U.sub : a.desc;
        if (U && U.tam) { var bm = document.createElement('i'); bm.className = 'tag tam'; bm.textContent = CTX.giaTam || 'Giá tạm'; $('b', tx).appendChild(document.createTextNode(' ')); $('b', tx).appendChild(bm); }
        $('b', pr).textContent = a.consult ? px('consult') : vnd(a.price); $('small', pr).hidden = true;
        var gp = function (id) { return (G.addons.filter(function (x) { return x.id === id; })[0] || {}).grp; }, bo = function () { return R.picks.filter(function (id) { return id !== a.id && !(gp(a.id) && gp(id) === gp(a.id)); }); };
        inp.addEventListener('change', function () { st.picks = inp.checked ? bo().concat(a.id) : R.picks.filter(function (id) { return id !== a.id; }); calc(); });
        ads.appendChild(l);
        if (U && !KM && !l.hidden) mentorSl(a, U, R, bo);
        if (foc) $$('.pl-opt:last-of-type [data-plad],.pl-opt:last-of-type [data-foc],[data-foc]', ads).forEach(function (x) { if ((x.dataset.plad || x.dataset.foc) === foc) x.focus({ preventScroll: true }); });
      });
      /* Lớp Cấp tốc có giáo viên của chặng này: học theo lịch lớp, thay cho tự học trên app (như MucThemNua ở app) */
      if (R.lop) { var LP = R.lop, ll = document.createElement('label'), nd = (G.paceNeed || {})[LP.cid]; ll.className = 'pl-opt' + (R.pace === 'lop' ? ' on' : ''); ll.innerHTML = '<input type="checkbox" data-foc="lop"' + (R.pace === 'lop' ? ' checked' : '') + '><span class="pl-otx"><b></b><small></small></span><span class="pl-oprice"><b></b></span>'; $('.pl-otx b', ll).textContent = X.lopT || ''; $('.pl-otx small', ll).textContent = tpl(X.lopS || '', { buoi: LP.sessions, tuan: App.lauTx(LP.weeks), phut: LP.selfMin }) + (nd ? ' ' + tpl(X.paceNeedLine || '', { dauvao: nd }) + '.' : ''); $('.pl-oprice b', ll).textContent = LP.fee ? vnd(LP.fee) : px('consult');
        $('input', ll).addEventListener('change', function (e) { if (e.target.checked) spSet('lop'); else { spSet(''); st.paceFor = ''; } calc(); }); ads.appendChild(ll); if (foc === 'lop') $('input', ll).focus({ preventScroll: true }); }
      /* Gói gợi ý và tổng tiền */
      var p = R.plan, mo = !!(p && p.mo), chang = R.courses.map(function (c, i) { return stgR(R, c, i); }).join(', '), up = R.addons.filter(function (a) { return a.on && a.up; })[0], own = eb(R), total = own + R.totalPrice - R.planPrice, name, why;
      if (R.cls) { name = px('pkCls', { khoa: (P.dau || {})[R.cls.cid] || nm(R.cls.cid) }); why = px('pkClsSub', { n: ses, tuan: R.perWeek }); }
      else if (mo) { name = tpl(P.mo.names[R.exam], { thang: p.months }); why = ''; /* các chặng đã liệt kê ngay phía trên */ }
      else if (p.bundle) { name = P.full[R.exam][up ? up.up : p.id] || ''; why = px('pkHan', { thang: p.months }); }
      else { name = px(p.n > 1 ? 'pkLeN' : 'pkLe', { n: p.n, thang: p.months }); why = R.courses.map(function (c) { return nm(c.id); }).join(', '); }
      /* Bán theo tháng: thanh chọn số tháng, mốc đầu là số tháng app gợi ý; kéo thì giá đổi theo */
      if (out('mobox')) { out('mobox').hidden = !mo; if (mo) { rg('months').value = Math.min(+rg('months').max, p.months - 1); paint('months'); (function () { var n = R.sugMonths || R.needMonths, x = document.createElement('small'); if (!n || (KN && KN.st === 'late') /* chưa kịp ngày thi: số tháng này chỉ tới ngày thi, không gọi là app gợi ý */ || RW * 7 > 0 && (R.needMin || 0) > App.moDays(+rg('months').max + 1)) return; x.className = 'pl-recl'; x.textContent = px('moRec', { goi: n }); out('o-months').appendChild(x); })(); /* nhãn App gợi ý cạnh số tháng, như ThanhKeo ở app */ campLine(out('camp'), p.months, R.exam, function (n) { slideTo(rg('months'), n - 1); }, R.needMonths); var sg = R.sugMonths || R.needMonths, len = sg > R.needMonths; /* mốc dài hơn mà không đắt hơn: dòng campLine đã nói lý do */
        var over = (R.needMin || RW * 7) > App.moDays(+rg('months').max + 1) && !R.W /* dài hơn cả số tháng nhiều nhất: không nói 12 tháng là đủ */;
        { var pl = $('.pl-pick-l', box); if (pl) { if (pl._t == null) pl._t = pl.textContent; pl.textContent = p.months !== sg ? px('pickOwn') : pl._t; } } /* tự kéo khác số tháng gợi ý thì không còn là gói gợi ý */
        /* Khối lời khuyên ở đầu kết quả đã nói số tháng này vừa, thiếu hay dư: ở đây chỉ ghi học được tới ngày nào, như app */
        out('mon').textContent = over ? px('moOver', { gio: hTx(HD), thang: +rg('months').max + 1 }) : App.moHet(R, p.months, CTX.gxMoEnd || '', CTX.gxMoEndT || '');
        var bk = out('moback'); bk.hidden = p.months === sg || (len && p.months < sg); /* dòng chiến dịch đã có nút Chọn {moc} tháng */ bk.textContent = px('moBack', { goi: sg }); } }
      if (R.planShort && !mo) why += ' · ' + px('pkExt', { thang: R.planShort });
      var extra = R.addons.filter(function (a) { return a.on && !a.up; }).map(function (a) { return a.name; });
      var pm = out('pk-mo'); if (pm) { pm.textContent = mo ? tpl((KN && KN.st === 'late' && p.months <= (R.sugMonths || R.needMonths) && X.moLate) || '{thang} tháng', { thang: p.months }) : ''; pm.parentNode.classList.toggle('mo', !!mo); }
      out('pk-name').textContent = name; out('pk-why').textContent = (why ? why + (extra.length ? ' + ' : '') : extra.length ? '+ ' : '') + extra.join(' + ');
      out('pk-price').innerHTML = !total ? px('consult') : (own < R.planPrice ? '<small class="eb-tag"></small> <s>' + vnd(R.totalPrice) + '</s> ' : p.camp ? '<s>' + vnd(R.totalPrice + p.was - p.price) + '</s> ' : '') + vnd(total);
      if (box._gia && box._gia !== total) { var pk = out('pick'); pk.classList.remove('pl-flash'); void pk.offsetWidth; pk.classList.add('pl-flash'); } box._gia = wait ? 0 : total; /* tiền đổi thì nháy một nhịp */
      if (total && own < R.planPrice) $('.eb-tag', out('pk-price')).textContent = EB.label;
      var opn = !R.cls && R.courses.some(function (c) { return (P.soon || []).indexOf(c.id) >= 0; }), ask = out('ask'), ctx = out('asktx'); if (ctx.dataset.t == null) ctx.dataset.t = ctx.textContent; ctx.textContent = R.cls ? px('btnCls') : opn ? px('btnOpen') : ctx.dataset.t; /* một nút chính là Mua (anh 28/12/2026); Zalo là nút nhẹ */ ask.className = 'btn ' + (opn || R.cls || !total ? 'b-f' : 'b-o pl-ask'); (function (c) { var t = c.querySelector('span'); if (t.dataset.t == null) t.dataset.t = t.textContent; t.textContent = t.dataset.t.replace('{thang}', p.months || 1); c.className = 'btn b-f'; })(out('cta')); ask.dataset.pop = opn ? 'tv' : ''; ask.dataset.exam = R.exam; out('cta').hidden = opn || !!R.cls || !total; /* lớp: chốt lịch với tư vấn viên trước, như app */
      /* Còn chặng chưa mở đủ buổi: không nói Kịp, không hiện phần trăm, không hứa số đề */
      box.classList.toggle('pl-soon', opn && W >= 0); out('open').hidden = !opn || !nw; out('open').textContent = HE.open;
      var cta = out('cta'); cta.dataset.exam = R.exam; cta.dataset.pop = 'lt'; delete cta.dataset.course;
      var txt = function (k) { var x = sel(k); return x.selectedIndex >= 0 ? x.options[x.selectedIndex].text : ''; };
      st.W = W;
      box._sum = R.exam + ' ' + R.goal + ', đang ở: ' + txt('now') + ', thi: ' + (st.whenMode === 'date' && date.value ? date.value.split('-').reverse().join('/') : st.whenMode === 'range' ? rTx.when(rv('when')) : st.whenMode === 'date' ? 'chưa nhập ngày' : 'chưa có lịch') + ', tối đa ' + rTx.hpd(rv('hpd')) + (R.speeds && R.speeds.length > 1 ? ', tốc độ ' + spTx(R, R.pace).V.ten : '') + '. Lộ trình: ' + (P.stages ? 'chặng ' + chang : R.courses.map(function (c) { return nm(c.id); }).join(' → ')) + ' (' + ses + (R.cls ? ' buổi' : ' bài học') + (opn ? '' : ', khoảng ' + App.lauR(R)) + '). Gói: ' + name + (extra.length ? ' + ' + extra.join(' + ') : '') + (total ? ', ' + vnd(total) : '') + '.';
      /* Popup đăng ký đọc gói này (data-pop="lt") để tên và giá đúng như vừa gợi ý */
      box._ex = R.exam; box._goal = R.goal; box._mo = p.mo ? p.months : 0; box._can = R.sugMonths || R.needMonths; box._late = !!KN && KN.st === 'late'; { var pl = $('.pl-pick-l', box); if (pl) { if (pl._t == null) pl._t = pl.textContent; pl.textContent = box._late ? px('pickLate') : pl._t; } var rl = $('.pl-recl', box); if (rl) rl.hidden = box._late; } /* chưa kịp, khách còn phải chọn cách: không gọi là gói app gợi ý */
      /* Tin tư vấn: chỉ ghi câu khách đã tự trả lời; gói web tính ra ghi riêng là gợi ý, khi đã chọn trình độ */
      box._own = function (T) { var A = [], sg = name + (extra.length ? ' + ' + extra.join(' + ') : '') + (total ? ', giá ' + vnd(total) : ''); sg = lowF(sg);
        if (T.exam || T.goal) A.push(zx('zlWant', { dau: R.exam + (T.goal ? ' ' + R.goal : '') }));
        if (T.now && sel('now').value) A.push(zx('zlNow', { nen: lowF(txt('now')).replace(/(\d{3})$/, '$1 ' + zx('zlToeic')) + (st.tested ? ' (' + st.tested.ok + '/' + st.tested.n + ')' : '') }));
        if (T.hpd) A.push(zm('zlHpd', { gio: rTx.hpd(rv('hpd')) }));
        if (T.when || T.date || T.whenMode === 'none') A.push(st.whenMode === 'date' && date.value ? zm('zlWhen', { khi: 'ngày ' + date.value.split('-').reverse().join('/') }) : st.whenMode === 'range' ? zm('zlWhen', { khi: rTx.when(rv('when')) }) : zm('zlWhenNo'));
        if (T.pace && st.paceFor === sig() && st.R.speeds.length > 1) A.push(zx('zlPace', { nhip: spTx(st.R, st.R.pace).V.ten }));
        if (T.legs && P.stages && !R.cls && !opn) A.push(zx('zlLegs', { chang: px('moStep', { chang: chang }), tuan: App.lauR(R) }));
        if (T.months) A.push(zx('zlGoi', { goi: sg })); else if (T.now) { A.push(zx('zlSug', { goi: sg })); /* gói tính theo mức sẵn của form: nói rõ là chưa chọn */
          var ch = [T.when || T.date || T.whenMode === 'none' ? '' : 'ngày thi', T.hpd ? '' : 'giờ học'].filter(Boolean).join(' và '); if (ch) A.push('+' + zx('zlTam', { canh: ch })); }
        if (A.length && !T.exam && !T.goal) { var pe = document.body.dataset.exam; A.unshift(pe ? zx('zlWant', { dau: pe.toUpperCase() }) : zx('zlNone')); }
        return A; };
      cta._plan = { cls: !!R.cls, ex: R.exam, goal: R.goal, name: name + (extra.length ? ' + ' + extra.join(' + ') : ''), sub: P.stages ? px('pkSub', { dau: R.exam + ' ' + R.goal }) : R.courses.map(function (c) { return nm(c.id); }).join(' → '), price: total, base: R.totalPrice + (p.camp ? p.was - p.price : 0), months: p.months || 0, camp: p.camp, note: box._sum, zl: function () { return box._own(Object.assign({}, box._ans ? box._ans() : {}, { exam: 1, goal: 1, legs: 1, months: 1 })); /* chỉ kể câu khách đã tự trả lời */ } };
    };
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.sh-seg button,.pl-paces button'); if (!b || b.disabled || b.dataset.adm) return; CU = null; /* thanh Theo ngày / Theo tháng tự xử lý ở dưới */
      var k = b.dataset.k; if (k === 'pace') { var pv = b.dataset.v; if (spTx(st.R, pv).need && st.R.pace !== pv) { st.ask = pv; st.askFor = sig(); } else spSet(pv); return calc(); }
      if (k === 'when') { st.whenMode = +b.dataset.v ? 'range' : b.dataset.v; if (+b.dataset.v) st.when = +b.dataset.v; } else st[k] = k === 'hpd' ? +b.dataset.v : b.dataset.v; if (k === 'goal') st.pick = st.goal; if (k !== 'when' && k !== 'hpd') { st.picks = null; st.adm = ''; } st.plan = null; if (k === 'exam') fillExam(); calc(); if (k === 'when' && !date.hidden) date.focus();
    });
    /* Chương trình từng tốc độ (app: src/js/toc-do.js): mở từ nút Xem N buổi học hoặc So sánh; đổi tốc độ ngay trong hộp, chọn được luôn. Dữ liệu chỉ tải khi mở */
    (function () {
      var el = box.parentNode.querySelector('[data-cur-pop]'), data = null, back = null, hist = false, at = '', bd; if (!el || !P.cur) return; bd = $('[data-cur-b]', el);
      var X = function (k, o) { return tpl(P.cur.tx[k] || '', o || {}); }, mk = function (n, c, t) { var x = document.createElement(n); if (c) x.className = c; if (t != null) x.textContent = t; return x; };
      var draw = function () {
        bd.innerHTML = ''; var c = data && data[at]; $('#cur-t', el).textContent = c ? X('curT', { kythi: c.exam, chang: c.chang }) : X('curCmp');
        if (!c) { bd.appendChild(mk('p', 'muted', data === false ? px('ptErr') : '…')); return; }
        var L = ['mid', 'fast', 'rush'].map(function (s) { return Object.keys(data).filter(function (id) { return data[id].base === c.base && data[id].sp === s; })[0]; }).filter(Boolean), nmSp = function (s) { return ((G.paceOptions || []).filter(function (o) { return o[0] === s; })[0] || [s, s])[1]; };
        if (L.length > 1) { var g = mk('div', 'sh-seg sm'); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', X('curCmp')); L.forEach(function (id) { var b = mk('button', '', nmSp(data[id].sp)); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.curGo = id; b.setAttribute('aria-checked', String(id === at)); g.appendChild(b); }); bd.appendChild(g); }
        var R0 = [].concat.apply([], c.gd), n = R0.length, HD = rv('hpd'), w = c.lop ? Math.ceil(n / c.lop) : Math.ceil(n * (c.gio || +G.hoursPerSession || 2) / (HD * Math.min(7, Math.max(1, +G.daysPerWeek || 6)))), k = function (t) { return R0.filter(function (r) { return r[3] === t; }).length; };
        var s = mk('div', 'cur-sum'); if (c.why) s.appendChild(mk('p', '', c.why)); s.appendChild(mk('b', '', X('curSum', { buoi: n, tuan: App.lauTx(w, 'con') }))); s.appendChild(mk('span', '', c.lop ? X('curClass', { lop: c.lop, phut: c.phut }) : X('curHpd', { gio: hTx(HD) }))); s.appendChild(mk('span', '', [['learn', 'curLearn'], ['review', 'curReview'], ['test', 'curTest']].filter(function (t) { return k(t[0]); }).map(function (t) { return X(t[1], { n: k(t[0]) }); }).join(', ')));
        var need = (G.paceNeed || {})[at]; if (c.sp !== 'mid' && need) s.appendChild(mk('span', '', tpl((G.text || {}).paceNeedLine || 'Cần {dauvao}', { dauvao: need }))); bd.appendChild(s);
        var box2 = mk('div', 'cur-st'); box2.tabIndex = 0; box2.setAttribute('role', 'region'); box2.setAttribute('aria-label', X('curBtn', { n: n }));
        c.gd.forEach(function (g2, i) { var sc = mk('section'), ol = mk('ol'); if (c.gd.length > 1) sc.appendChild(mk('h3', '', X('curStage', { so: i + 1, tu: g2[0][0], den: g2[g2.length - 1][0] }))); g2.forEach(function (r) { var li = mk('li', r[3] === 'learn' ? '' : r[3]), d = mk('div'); li.appendChild(mk('span', 'n', r[0])); d.appendChild(mk('b', '', r[1])); if (r[2]) d.appendChild(mk('small', '', r[2])); li.appendChild(d); ol.appendChild(li); }); sc.appendChild(ol); box2.appendChild(sc); }); bd.appendChild(box2);
        var o = (st.R.speeds || []).filter(function (x) { return c.sp && c.sp !== 'mid' ? x.id === c.sp : x.cid === at; })[0]; if (!(o && st.R.speeds.length > 1) && c.sp !== 'mid') bd.appendChild(mk('p', 'cur-only', X('curOnly', { muc: c.chang.split(' → ')[0] }))); if (o && st.R.speeds.length > 1 && o.id !== st.R.pace) { var pb = mk('button', 'btn b-f', X('curPick', { ten: nmSp(o.id) })); pb.type = 'button'; pb.dataset.curPick = o.id; bd.appendChild(pb); }
      };
      var shut = function (byHist) { if (el.hidden) return; el.hidden = true; document.body.classList.remove('pop-on'); if (hist && !byHist) { try { if (history.state && history.state.cur) history.back(); } catch (x) { /* */ } } hist = false; if (back && back.isConnected) back.focus({ preventScroll: true }); };
      var open = function (b) { back = b; at = b.dataset.cur; var on = (st.R.speeds || []).filter(function (x) { return x.id === st.R.pace; })[0]; if (b === out('curcmp') && on) at = on.cid; el.hidden = false; document.body.classList.add('pop-on'); try { history.pushState({ cur: 1 }, ''); hist = true; } catch (x) { hist = false; } track('try', 'Chương trình học ' + at);
        if (data) draw(); else { data = null; draw(); fetch(P.cur.src).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { data = d; if (!el.hidden) draw(); }).catch(function () { data = false; draw(); data = null; }); } $('.dlg', el).focus({ preventScroll: true }); };
      box.addEventListener('click', function (e) { var b = e.target.closest('[data-cur]'); if (b) open(b); });
      el.addEventListener('click', function (e) { var b = e.target.closest('button'); if (e.target === el || (b && b.hasAttribute('data-cur-x'))) return shut(); if (!b) return;
        if (b.dataset.curGo) { at = b.dataset.curGo; draw(); var f = $('[aria-checked=true]', bd); if (f) f.focus({ preventScroll: true }); }
        else if (b.dataset.curPick) { var v = b.dataset.curPick; shut(); var t = $('button[data-k=pace][data-v=' + v + ']', box); if (t) { t.click(); used({ target: t }); var q = out('spa').hidden ? out('spd') : out('spa'); setTimeout(function () { q.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); }, 60); } } });
      window.addEventListener('popstate', function () { if (!el.hidden) shut(true); });
      document.addEventListener('keydown', function (e) { if (el.hidden) return; if (e.key === 'Escape') return shut(); if (e.key !== 'Tab') return; var f = $$('button,[tabindex="0"]', el).filter(function (x) { return x.offsetParent; }), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });
    })();
    $$('[data-pace-ok]', box).forEach(function (b) { b.addEventListener('click', function () { spSet(b.dataset.paceOk ? st.ask : 'mid'); calc(); var c = $('[aria-labelledby=lb-pace] [aria-checked=true]', box); used({ target: c }); c.focus({ preventScroll: true }); }); });
    ['now'].forEach(function (k) { sel(k).addEventListener('change', function () { st.picks = null; st.adm = ''; st.plan = null; if (k === 'now') { box._pt.res(null); showRes(null); box._pt.label(); } calc(); }); });
    if (out('moback')) out('moback').addEventListener('click', function () { st.plan = null; calc(); used({ target: rg('months') }); rg('months').focus({ preventScroll: true }); });
    box._pt = levelTest(box, P, px, function () { return st.exam; }, function (r) { /* làm xong: ô trình độ đổi tại chỗ, các câu khác giữ nguyên */
      var s = sel('now'); s.value = r.L[0]; showRes(box._pt.res()); st.picks = null; st.adm = ''; st.plan = null; calc(); used({ target: s });
      box._pt.label();
      s.classList.remove('pl-flash'); void s.offsetWidth; s.classList.add('pl-flash');
      setTimeout(function () { var b = s.closest('.field'), y = b.getBoundingClientRect(); if (y.top < 80 || y.bottom > innerHeight) b.scrollIntoView({ block: 'center' }); s.focus({ preventScroll: true }); }, 60);
    });
    ['months'].forEach(function (k) { if (!rg(k)) return; /* thanh số tháng: chữ có giá, vẽ khi đã biết đầu ra */ rg(k).addEventListener('input', function () { paint(k); if (st.R && st.R.plan && st.R.plan.mo) { var m = rv(k); out('pk-name').textContent = tpl(P.mo.names[st.R.exam], { thang: m }); out('pk-price').textContent = vnd(moPr(App.goalMonthPrice(G, m, st.exam, st.goal))); } }); rg(k).addEventListener('change', function () { st.plan = k === 'months' ? 'mo:' + rv(k) : null; calc(); }); /* kéo: đổi chữ ngay; thả tay: tính lại */
      /* Vuốt dọc để cuộn trang mà chạm trúng thanh (pointercancel): trả lại mốc cũ, không đổi đáp án của người xem */
      var r = rg(k), old = r.value, cut = false, back = function () { if (!cut) return; r.value = old; paint(k); if (k === 'months' && st.plan) st.plan = 'mo:' + rv(k); calc(); };
      r.addEventListener('pointerdown', function () { old = r.value; cut = false; }); r.addEventListener('pointercancel', function () { cut = true; back(); });
      ['input', 'change', 'touchend'].forEach(function (ev) { r.addEventListener(ev, back); }); r.addEventListener('keydown', function () { cut = false; }); });
    date.addEventListener('change', function () { st.plan = null; calc(); });
    out('cta').addEventListener('click', function () {
      /* Gửi lộ trình: điền sẵn vào popup đăng ký (mở tại chỗ). Không có popup thì điền form cuối trang */
      var pop = $('[data-lead-pop] [data-lead]'), f = pop || $('[data-lead]'); if (!f) return;
      var ex = f.querySelector('[name=exam]'), g = f.querySelector('[name=goal]'), n = f.querySelector('[name=note]');
      if (ex) ex.value = st.exam; if (g) g.value = st.goal; if (!pop && n && box._sum) n.value = box._sum; /* popup: tóm tắt đi kèm gói (leadNote), ô ghi chú để khách tự viết */
      /* Ô Dự kiến thi: chọn theo số ngày còn lại (thứ tự lựa chọn: 1 tháng, 3 tháng, 6 tháng, hơn 6 tháng, chưa có ngày) */
      var w = f.querySelector('[name=when]'), dl = st.W > 0 ? st.W * 7 : -1;
      if (w && !w.options) { var WO = $$('[data-lp-when]', f).map(function (b) { return b.dataset.lpWhen; }); if (WO.length) w.value = dl < 0 && WO.length < 5 ? '' : WO[Math.min(dl < 0 ? 4 : dl <= 31 ? 0 : dl <= 92 ? 1 : dl <= 183 ? 2 : 3, WO.length - 1)]; } /* chưa có ngày mà Quản trị web bỏ lựa chọn cuối (Chưa rõ) thì để trống, không đoán */
      if (w && w.options && w.options.length > 1) { var wi = dl < 0 ? 5 : dl <= 31 ? 1 : dl <= 92 ? 2 : dl <= 183 ? 3 : 4; w.selectedIndex = dl < 0 && w.options.length < 6 ? 0 : Math.min(wi, w.options.length - 1); }
      f.dispatchEvent(new Event('lp-refresh'));
      if (!pop) setTimeout(function () { var nme = f.querySelector('[name=name]'); if (nme) nme.focus({ preventScroll: true }); }, 500);
    });
    /* Bạn muốn thêm gì không: máy tính nằm cuối cột câu hỏi; điện thoại nằm sau kết quả và học phí, để khách thấy lộ trình trước */
    fillExam(); calc(); box._app = function () { return sel('now').value ? { ky: st.exam.toLowerCase(), dau: st.goal, nen: sel('now').value, tuan: Math.max(0, weeks()), gio: rv('hpd'), nhip: st.paceFor === sig() ? st.R.pace : '' } : own.exam || own.goal ? { ky: st.exam.toLowerCase() } : null; }; window.addEventListener('pageshow', calc);
    /* Người xem đã đổi câu trả lời: tin nhắn tư vấn, thanh số tháng ở Học phí và popup lấy theo lộ trình này */
    var own = {}; document.addEventListener('itts-mo', function (e) { if (!sel('now').value || !(st.R && st.R.plan)) return; st.plan = 'mo:' + e.detail; own.months = 1; calc(); if (moPlan) moPlan.m = box._mo; }); box._ans = function () { return own; }; box._zl = function () { return box._own ? box._own(own) : []; };
    var used = function (e) { var k = e.target.closest('[data-k]'); if (k) { k = k.dataset.k; if (k === 'exam') own.goal = 0; if (k === 'when') { own.date = 0; own.whenMode = st.whenMode === 'none' ? 'none' : 0; } own[k] = k === 'when' ? +(st.whenMode === 'range') : 1; own = Object.keys(own).reduce(function (o, x) { if (own[x]) o[x] = own[x]; return o; }, {}); } zlLast = box._zl; if (box._mo) document.dispatchEvent(new CustomEvent('itts-plan', { detail: moPlan = { ex: box._ex, goal: box._goal, m: box._mo, own: own, can: box._can, late: box._late, du: !!sel('now').value /* chưa chọn trình độ thì chưa có lộ trình để so */ } })); };
    box.addEventListener('change', function (e) { if (CU) { CU = null; calc(); } used(e); }); box.addEventListener('click', function (e) { if (e.target.closest('.sh-seg button,.pl-paces button')) used(e); });
    if (st.tested) used({ target: sel('now') }); /* kết quả bài đã làm ở trang trước: cũng là câu khách đã trả lời */
    document.addEventListener('itts-eb', calc); /* Early bird bật/tắt thì tính lại học phí */
  });

  /* Một câu so số tháng đang chọn với lộ trình khách vừa tính; chưa tính (hoặc đang xem kỳ thi, mục tiêu khác) thì mời trả lời. Trang không có khối Chọn lộ trình thì để trống */
  var moCan = function (exs, goal) { var d = moPlan; return d && d.du && d.can && exs.indexOf(d.ex) >= 0 && (!goal || goal === d.goal) ? d.can : 0; }; /* số tháng lộ trình cần theo form tư vấn */
  var moPlan = null; function moFitTx(el, X, m, exs, goal, soon) {
    var safe = function (x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }, d = moPlan, has = !!$('#lap-lo-trinh [data-planner]'), k = d && d.du && d.can && exs.indexOf(d.ex) >= 0 && (!goal || goal === d.goal) ? (d.late ? 'late' : m < d.can ? 'less' : m > d.can ? 'more' : 'ok') : '';
    var h = k ? safe(tpl(X[k], { thang: m, can: d.can, goi: d.can })) : has ? '<a href="#lap-lo-trinh" data-mo-calc>' + safe(X.ask) + '</a>' : '';
    if (soon) h = ''; /* bài đang mở dần: thời hạn tính từ ngày mở đủ, chưa so được */
    el.hidden = !h; if (el._h !== h) { el._h = h; el.innerHTML = h; }
    return has;
  }
  /* Hạn học: 30 ngày mỗi tháng như app */
  function moHan(X, m) { return tpl(X.han, { ngay: (window.App && App.moEnd ? App.moEnd(m) : new Date(Date.now() + m * 30 * 864e5)) /* tháng lịch như app cộng hạn */.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) }); }

  /* Học phí theo tháng: thanh trượt 1 đến 12 tháng, thông tin gói hiện ngay dưới; các kỳ thi khác giá thì có thanh chọn */
  $$('[data-mo-buy]').forEach(function (box) {
    var D = JSON.parse($('[data-mo-data]', box).textContent), r = $('[data-mo-r]', box), tb = $$('[data-mo-tab]', box), gi = 0, moved = false, tabbed = false, planM = r.defaultValue, mo1 = false;
    var o = function (k) { return $('[data-mo="' + k + '"]', box); }; if (!(window.App && App.goalMonthPrice)) return;
    var draw = function () {
      var g = D.gs[gi], m = +r.value, q = App.goalMonthPrice(D.G, m, g.ex, g.goal), pr = moPr(q), V = { thang: m, moithang: vnd(Math.round(pr / m / 1000) * 1000), pt: q.off, gia: vnd(pr) };
      r.style.setProperty('--p', (m - 1) / Math.max(1, r.max - 1) * 100 + '%'); r.setAttribute('aria-valuetext', tpl(D.tx.n, V) + ', ' + vnd(pr));
      o('n').textContent = tpl(D.tx.n, V); o('name').textContent = tpl(g.name, V); V.ten = tpl(g.name, V);
      o('price').innerHTML = (pr < q.was ? '<s>' + vnd(q.was) + '</s> ' : '') + vnd(pr); campLine(o('camp'), m, g.ex, function (n) { slideTo(r, n); }, moCan(g.exs, g.goal)); o('han').textContent = g.soon ? '' : moHan(D.fit, m); var has = moFitTx(o('fit'), D.fit, m, g.exs, g.goal, g.soon), ask = has && !g.soon && !!$('[data-mo-calc]', o('fit')); /* chưa có lộ trình để so: nút chính là Tư vấn lộ trình */
      var b = o('btn'); (b.querySelector('span') || b).textContent = tpl(D.tx.btn, V); b.dataset.months = m; b.dataset.goal = g.goal || ''; if (b.dataset.pop === 'lt') { var ld = moPlan && moPlan.du && g.exs.indexOf(moPlan.ex) >= 0 ? moPlan : null; b._plan = { ex: ld ? ld.ex : g.ex, goal: ld ? ld.goal : '', name: V.ten, sub: ld ? tpl(D.tx.sub, { dau: ld.ex + ' ' + ld.goal }) : '', price: pr, base: q.was || pr, months: m, note: V.ten + ', ' + vnd(pr), zl: box._zl }; }
      [b, o('ask'), o('soon')].forEach(function (x) { if (g.one) x.dataset.exam = g.one; else delete x.dataset.exam; });
      { var tv = o('tv'), du = !!(moPlan && moPlan.du && g.exs.indexOf(moPlan.ex) >= 0); if (tv) { tv.hidden = !du; o('doi').hidden = !du || mo1; box.classList.toggle('mo-gon', du && !mo1); } } /* đã tư vấn: thẻ chỉ nhắc lại gói, bấm Đổi số tháng mới mở thanh */
      o('calc').hidden = !ask; b.classList.toggle('b-f', !ask); b.classList.toggle('b-o', ask); b.hidden = o('ask').hidden = !!g.soon; o('soon').hidden = o('open').hidden = !g.soon;
    };
    if (o('doi')) o('doi').addEventListener('click', function () { mo1 = true; draw(); r.focus({ preventScroll: true }); });
    box._zl = function () { if (!moved && r.value === planM) return tabbed ? [zx('zlWant', { dau: tb[gi].textContent.replace(/\s+/g, ' ').trim() })] : []; /* chưa kéo thanh: không ghi số tháng, giá mặc định thành lựa chọn của khách */ return [zx('zlGoi', { goi: lowF(tpl(D.gs[gi].name, { thang: +r.value })) + ', giá ' + vnd(moPr(App.goalMonthPrice(D.G, +r.value, D.gs[gi].ex, D.gs[gi].goal))) })]; };
    var tab = function (i) { gi = i; tb.forEach(function (x, k) { x.setAttribute('aria-checked', String(k === i)); x.tabIndex = k === i ? 0 : -1; }); draw(); };
    tb.forEach(function (b, i) { b.tabIndex = i ? -1 : 0; b.addEventListener('click', function () { tab(i); tabbed = true; zlLast = box._zl; }); });
    r.addEventListener('input', function () { moved = true; draw(); zlLast = box._zl; });
    /* Một nguồn số: đổi số tháng ở Học phí thì form Tư vấn đổi theo */
    r.addEventListener('change', function () { var g = D.gs[gi]; if (moPlan && moPlan.du && g.exs.indexOf(moPlan.ex) >= 0) document.dispatchEvent(new CustomEvent('itts-mo', { detail: +r.value })); });
    /* Vuốt dọc để cuộn trang mà chạm trúng thanh thì trả lại số tháng cũ */
    var old = r.value; r.addEventListener('pointerdown', function () { old = r.value; }); r.addEventListener('pointercancel', function () { r.value = old; draw(); });
    document.addEventListener('itts-plan', function (e) { var d = e.detail; D.gs.some(function (g, i) { if (g.exs.indexOf(d.ex) < 0 || (g.goal && g.goal !== d.goal)) return false; r.value = d.du ? d.m : r.defaultValue; planM = r.value; moved = false; tab(i); return true; }); });
    document.addEventListener('itts-eb', draw); window.addEventListener('pageshow', draw); /* quay lại trang: trình duyệt tự trả thanh về vị trí cũ */ draw();
  });


  /* ---------- Quy đổi điểm VSTEP (trung bình 4 kỹ năng, làm tròn 0,5) ---------- */
  $$('[data-score-calc]').forEach(function (box) {
    var ins = $$('[data-sk]', box), rows = $$('.sc-tab tbody tr', box), SX = txOf(box), sx = function (k, d, o) { return tpl(SX[k] || d, o || {}); }; /* chữ: Quản trị web › Các khóa, cấu trúc đề › Quy đổi điểm */
    var bands = rows.map(function (r) { var m = String(r.dataset.band).replace(',', '.').match(/\d+(\.\d+)?/); return { min: m ? +m[0] : NaN, lv: r.dataset.lv, r: r, below: /dưới/i.test(r.dataset.band) }; });
    var calc = function () {
      var v = ins.map(function (i) { var x = parseFloat(String(i.value).replace(',', '.')); var bad = i.value !== '' && (isNaN(x) || x < 0 || x > 10); i.parentNode.classList.toggle('bad', bad); return bad ? NaN : x; });
      var ok = v.every(function (x) { return !isNaN(x); });
      rows.forEach(function (r) { r.classList.remove('on'); });
      if (!ok) { $('[data-sc=avg]', box).textContent = '–'; $('[data-sc=lv]', box).textContent = sx('empty', 'Nhập điểm 4 kỹ năng'); $('[data-sc=note]', box).textContent = ''; return; }
      var avg = Math.round(v.reduce(function (s, x) { return s + x; }, 0) / 4 * 2) / 2;
      var hit = bands.filter(function (b) { return !b.below && !isNaN(b.min) && avg >= b.min; }).sort(function (a, b) { return b.min - a.min; })[0];
      var row = hit ? hit.r : (bands.filter(function (b) { return b.below; })[0] || {}).r;
      if (row) row.classList.add('on');
      $('[data-sc=avg]', box).textContent = avg.toFixed(1).replace('.', ',');
      $('[data-sc=lv]', box).textContent = hit ? sx('level', 'Bậc {bac}', { bac: hit.lv }) : (row ? row.cells[2].textContent : sx('below', 'Chưa đạt'));
      var next = bands.filter(function (b) { return !b.below && b.min > avg; }).sort(function (a, b) { return a.min - b.min; })[0];
      $('[data-sc=note]', box).textContent = next ? sx('need', 'Bạn cần thêm {diem} điểm trung bình để lên {bac}.', { diem: String(next.min - avg).replace('.', ','), bac: next.lv }) : sx('top', 'Bạn đã ở bậc cao nhất của bảng.');
    };
    ins.forEach(function (i) { i.addEventListener('input', calc); });
  });

  /* ---------- Popup đăng ký ----------
     Nút có data-pop mở popup tại chỗ (data-pop="12" chọn sẵn gói 12 tháng). Không có JavaScript thì nút vẫn mở Zalo như link thường. */
  /* Tư vấn qua Zalo: Zalo không nhận tin điền sẵn qua link. Bấm nút tư vấn chỉ mở khung tóm tắt (đã chép sẵn); Zalo chỉ mở khi khách bấm nút trong khung (anh chốt 22/12/2026) */
  var zlEl = $('[data-zl]'), ZX = zlEl ? txOf(zlEl) : {}, zlLast = null, zlBack = null, zlHist = false, zlHow = '';
  function lowF(x) { x = String(x || '').trim().replace(/ \+ /g, ' kèm '); if (/^Mentor/.test(x)) return x; var c = x.charAt(1); return c && c !== c.toUpperCase() ? x.charAt(0).toLowerCase() + x.slice(1) : x; } /* tên gói, câu trả lời đứng giữa câu */
  function zm(k, o) { return '+' + zx(k, o); } /* vế nối vào câu trước; đứng đầu thì thêm "mình" */
  function zx(k, o) { return tpl(ZX[k] || '', o || {}); }
  /* Tin viết như người thật nhắn (anh 23/12/2026: "không ai nhắn vậy cho tư vấn viên đâu"): mỗi phần tử của L là một mệnh đề ("mình đang xem ..."), câu đầu nối sau lời chào,
     các câu sau thành một đoạn, câu nhờ ở cuối. Không nhãn, không gạch đầu dòng, không link trang */
  var zlCap = function (x) { x = String(x).trim(); return x.charAt(0).toUpperCase() + x.slice(1) + (/[.?!…]$/.test(x) ? '' : '.'); };
  var zlSay = function (L) { var A = []; L.filter(Boolean).forEach(function (x) { if (x.charAt(0) !== '+') A.push(x); else if (A.length) A[A.length - 1] += ', ' + x.slice(1); else A.push('mình ' + x.slice(1)); }); return A.map(function (x) { return x.replace(/\s*→\s*/g, ' lên '); }); };
  var zlJoin = function (L, end, quote) { L = zlSay(L); if (!L.length) L = [zx('zlNone')]; var a = L[0]; return [zx('zlHi') + ' ' + a + (/[.?!…]$/.test(a) ? '' : '.'), quote ? zlCap(quote) : '', L.slice(1).map(zlCap).join(' '), end || zx('zlEnd')].filter(Boolean).join('\n'); };
  var zlMsg = function (b) {
    var fm = b.closest('form[data-lead]'), fe = fm && fm.elements.exam ? fm.elements.exam.value : '', own = b.closest('[data-planner]') || b.closest('[data-mo-buy]'), ex = b.dataset.exam || document.body.dataset.exam || '', L = own && own._zl ? own._zl() : [];
    if (own) ex = document.body.dataset.exam || ''; /* nút trong khối chọn gói mang sẵn kỳ thi mặc định, không phải khách chọn */
    if (b.dataset.ask) return zlJoin([b.dataset.ask, b.dataset.ask2]); /* Mentor, Giáo viên: câu hỏi, lựa chọn viết sẵn từ app (App.k1Tin) */
    if (!L.length && !b.dataset.goal && zlLast) L = zlLast();
    if (fe && /^[A-Z]+$/.test(fe) && L.join(' ').indexOf(fe) < 0) L = [zx('zlWant', { dau: fe })]; /* form: theo kỳ thi đang chọn trong form */
    if (!L.length && ex) L = [zx('zlWant', { dau: ex.toUpperCase() + (b.dataset.goal ? ' ' + b.dataset.goal : '') })];
    if (b.dataset.from && !own) L.push(zm('zlFrom', { chang: b.dataset.from }));
    if (b.dataset.lv) L.push(zm('zlLv', { chang: b.dataset.lv.replace(/^[A-Z]+ (?=.*→)/, '') }));
    if (b.dataset.pop === 'tv') L.push(zx('zlSoon'));
    return zlJoin(L);
  };
  var copyTx = function (msg) {
    var ok = false, a = document.createElement('textarea'), f = document.activeElement; a.value = msg; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;left:-999px;opacity:0'; document.body.appendChild(a); a.select(); a.setSelectionRange(0, msg.length);
    try { ok = document.execCommand('copy'); } catch (x) { /* trình duyệt cũ */ } a.remove(); if (f && f.focus) f.focus({ preventScroll: true }); return ok;
  };
  /* Form gửi lỗi: bấm mở Zalo thì chép lại tin ngay trong lượt bấm (Safari hay từ chối lần chép sau khi chờ mạng) */
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.ld-zalo a'); if (a) copyTx($('.ld-msg', a.closest('.ld-zalo')).textContent); });
  /* Chọn kỳ thi ở form trên trang: nút tư vấn khác cũng gửi kèm */
  $$('form[data-lead]').forEach(function (f) { if (f.closest('[data-lead-pop]')) return; f.addEventListener('change', function (e) { var v = e.target.value; if (e.target.name === 'exam' && /^[A-Z]+$/.test(v)) zlLast = function () { return [zx('zlWant', { dau: v })]; }; }); });
  var zlCopy = function (msg) {
    var ok = copyTx(msg);
    $('[data-zl-t]', zlEl).textContent = zx(ok ? 'zlT' : 'zlTNo');
    if (!ok && navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg).then(function () { $('[data-zl-t]', zlEl).textContent = zx('zlT'); }, function () { /* giữ lời mời chép tay */ });
  };
  var zlOpen = function (b, msg, e, m) {
    if (!zlEl) return; if (e) e.preventDefault(); zlHow = m || 'Nhắn Zalo'; track('tuvan', zlHow); zlBack = popEl && popEl.contains(b) && popEl.zlPrev && popEl.zlPrev() || (b._ret && b._ret.isConnected ? b._ret : b); zlCopy(msg); $('[data-zl-msg]', zlEl).textContent = msg;
    if (popEl && !popEl.hidden && popEl.zlClose) popEl.zlClose();
    setTimeout(function () { if (zlEl.hidden || zlHist) return; try { if (history.state && history.state.ci) history.replaceState({ zl: 1 }, ''); else history.pushState({ zl: 1 }, ''); zlHist = true; } catch (x) { /* */ } }, 250); /* Quay lại đóng hộp, không rời trang; chờ popup đăng ký trả xong mục lịch sử của nó */
    zlEl.hidden = false; document.body.classList.add('pop-on'); setTimeout(function () { $('[data-zl-go]', zlEl).focus({ preventScroll: true }); }, 30);
  };
  if (zlEl) {
    if (/Mac/.test(navigator.platform || '')) $$('[data-zl-key]', zlEl).forEach(function (x) { x.textContent = '⌘ + V'; });
    window.addEventListener('popstate', function () { if (zlHist) { zlHist = false; zlShut(); } });
    var zlShut = function () { if (zlEl.hidden) return; if (zlHist) { zlHist = false; try { if (history.state && history.state.zl) history.back(); } catch (x) { /* */ } } zlEl.hidden = true; document.body.classList.remove('pop-on'); if (zlBack && zlBack.focus) zlBack.focus({ preventScroll: true }); };
    zlEl.addEventListener('click', function (e) { if (e.target === zlEl || e.target.closest('[data-zl-x]')) zlShut(); else if (e.target.closest('[data-zl-copy],[data-zl-go]')) zlCopy($('[data-zl-msg]', zlEl).textContent); });
    document.addEventListener('keydown', function (e) { if (zlEl.hidden) return; if (e.key === 'Escape') zlShut(); if (e.key === 'Tab') { var f = $$('button,a[href],[tabindex="0"]', zlEl), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
  }
  var popEl = $('[data-lead-pop]');
  if (popEl) {
    var popPrev = null, popF = $('[data-lead]', popEl);
    /* Cách bán của app: 1) thi gì  2) một khóa / cả lộ trình / chưa chắc  3) khóa + thời hạn, hoặc có thêm Mentor.
       Các phần trả lời nằm chồng trong .lp-slot nên đổi lựa chọn không làm khung đổi chiều cao. */
    var LD = {}; try { LD = JSON.parse($('[data-lp-data]', popEl).textContent); } catch (x) {}
    var TX = LD.txt || {}; ['ownTx', 'sent', 'pickEx', 'pickExCart'].forEach(function (k) { if (LD[k]) TX[k] = LD[k]; });
    var lpEx = (document.body.dataset.exam || '?').toUpperCase(), lpKind = 'full', lpOwn = false, lpTouched = false, lpCid = '', lpM = ((LD.plans || [])[0] || {}).m || 6, lpMt = '0', lpSlim = false, lpExp = false, lpWasSlim = false;
    var MO = LD.mo && window.App && App.goalMonthPrice ? LD.mo : null, lpGoal = '', lpMo = MO ? +MO.best : 0; if (MO) lpKind = 'mo'; /* bán theo tháng: đầu ra + số tháng */
    var buyKind = MO ? 'mo' : 'full', moP = function (m) { var q = App.goalMonthPrice(MO.G, m, lpEx === '?' ? (document.body.dataset.exam || 'VSTEP').toUpperCase() : lpEx, lpGoal); return q; };
    var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); };
    var vndJ = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ'; };
    var isTv = function () { return lpKind === 'tv'; }, lpFrom = '', lpSeen = false, lpGoalT = false, lpHide = false; /* lpHide: mở từ thẻ chặng, đã biết kỳ thi và mức nên ẩn hai câu đầu */ /* lpSeen: đã xem số tháng rồi mới chọn Chưa chắc */
    /* Kỳ thi chưa mở đủ buổi: chưa mời gửi đăng ký, nút chính hỏi lịch mở qua Zalo */
    var isSoon = function () { return !!MO && lpKind !== 'tv' && !(lpKind === 'lt' && (planOf() || {}).cls) && lpEx !== '?' && (LD.openEx || []).indexOf(lpEx) >= 0; };
    /* Mã giới thiệu: cùng dữ liệu A.PROMOS của app (web giữ mã băm). Như app: giảm % trên số tiền sau Early bird, cộng thêm số tiền giảm. */
    var lpPromo = null, lpCode = '', lpCodeErr = '';
    var hash = function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
    var today = function () { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
    var findPromo = function (code) { var k = String(code || '').trim().toUpperCase(); if (!k) return { err: TX.codeEmpty };
      var p = (LD.promos || []).filter(function (x) { return x.h === hash(k); })[0];
      if (!p) return { err: TX.codeBad }; if (p.active === false) return { err: TX.codeOff }; if (p.until && today() > p.until) return { err: TX.codeExp };
      return { code: k, pct: +p.pct || 0, amount: +p.amount || 0 }; };
    var promoOff = function (v) { return lpPromo ? Math.min(v, Math.round(v * lpPromo.pct / 100) + lpPromo.amount) : 0; };
    var why = function (c) { var a = [];
      if (c.needEx) a.push(esc(TX.pickExCart || ''));
      if (c.own && !c.eb) a.push(esc(TX.ownTx || ''));
      if (c.eb) a.push(esc(TX.ebWhy || '').replace('{label}', esc(EB.label)).replace('{left}', '<span data-eb-cd>' + ebLeft(EB.end) + '</span>'));
      if (c.camp) { a.push(esc(c.camp.name + ' ' + campTo(c.camp))); if (lpPromo && !c.off) a.push(esc(tpl(CTX.whyPromoCamp || '', { ma: lpPromo.code }))); }
      if (c.off) a.push(esc(TX.codeWhy || '').replace('{code}', esc(lpPromo.code)).replace('{tien}', vndJ(c.off)));
      else if (lpPromo && c.eb) a.push(esc(TX.codeNo || ''));
      return a.join(' · '); };
    var courseName = function () { if (lpEx === '?') return ''; var b = $('[data-lp-cid="' + lpCid + '"]', popEl); return b ? b.dataset.short : ''; };
    /* Khách đến từ chiến dịch có tên khóa (utm_campaign vd vstep-b1, aptis_b2, b1) thì popup chọn sẵn Khóa lẻ của khóa đó */
    var utmCourse = (function () { var camp = String(UTM.utm_campaign || '').toLowerCase(); if (!camp) return null;
      var bs = $$('[data-lp-cid]', popEl), pageEx = (document.body.dataset.exam || '').toLowerCase(), hit = null;
      bs.forEach(function (b) { if (hit) return; var id = b.dataset.lpCid, ex = b.dataset.ex.toLowerCase(), lv = id.split('-').slice(1).join('-');
        var lvHit = new RegExp('(^|[^a-z0-9])' + lv + '([^a-z0-9]|$)').test(camp);
        if (camp.indexOf(id) >= 0 || (lvHit && (camp.indexOf(ex) >= 0 || (pageEx === ex && !/vstep|aptis|toeic/.test(camp))))) hit = { cid: id, ex: b.dataset.ex }; });
      return hit; })();
    /* Bán theo tháng: utm_campaign vd vstep-b2 chọn sẵn đầu ra B2 */
    if (MO) (function () { var camp = String(UTM.utm_campaign || '').toLowerCase(), pageEx = document.body.dataset.exam || ''; if (!camp) return;
      $$('[data-lp-goal][data-ex]', popEl).some(function (b) { var ex = b.dataset.ex, ok = new RegExp('(^|[^a-z0-9])' + b.dataset.lpGoal.toLowerCase() + '([^a-z0-9]|$)').test(camp) && (camp.indexOf(ex.toLowerCase()) >= 0 || (pageEx.toUpperCase() === ex && !/vstep|aptis|toeic/.test(camp))); if (ok) { lpGoal = b.dataset.lpGoal; if (!pageEx || pageEx.toUpperCase() === ex) lpEx = ex; } return ok; }); })();
    /* Giá Early bird khi đang chạy: Khóa lẻ dùng price, Trọn bộ dùng priceFull; gói có Mentor không giảm (đúng A.earlyPrice của app) */
    /* Trọn bộ + Mentor trong Early bird: giảm đúng phần Trọn bộ được giảm (giống A.earlyBundle của app) */
    /* Giá theo kỳ thi đang chọn (kỳ thi có giá riêng nằm trong LD.by). EB đã tính theo kỳ thi của trang, nên cộng phần chênh giữa kỳ thi đang chọn và kỳ thi của trang */
    var setOf = function (e) { return (LD.by || {})[e] || LD.base || { plans: LD.plans || [], full: (LD.full || {}).price, fullm: (LD.fullm || {}).price }; };
    var setNow = function () { return setOf(lpEx); }, setPage = setOf((document.body.dataset.exam || '').toUpperCase());
    var bun = function (k) { var B = LD[k]; if (!B) return null; var o = {}; for (var x in B) o[x] = B[x]; o.price = setNow()[k]; return o; };
    var ebP = function (base, kind) { if (!EB) return base; var S = setNow(), v = kind === 'fullm' ? ebFullm(base) : kind === 'full' ? (EB.priceFull == null ? null : EB.priceFull + S.full - setPage.full) : EB.price == null ? null : EB.price - ((ebRaw.add || {}).le || 0) + Math.max(0, (S.plans[0] || {}).price - (setOf('').plans[0] || {}).price); /* bỏ phần chênh của trang, cộng phần chênh của kỳ thi đang chọn (đúng A.earlyPrice) */ return v != null && v < base ? v : base; };
    var fin = function (c, kind) { c.eb = !c.camp && c.price < c.base; c.own = kind !== 'le' && lpOwn; c.needEx = lpEx === '?'; c.off = c.camp && !c.camp.promo && !(lpPromo && lpPromo.pct >= 100) ? 0 : promoOff(c.price); c.price -= c.off; c.code = lpPromo && (!c.camp || c.off) ? lpPromo.code : ''; return c; };
    var lpBtn = null, planOf = function () { return lpBtn && lpBtn._plan; }; /* gói từ khối Chọn lộ trình */
    /* Mentor theo tháng mua cùng gói app: cùng số tháng, giá cộng thẳng vào giá app */
    var mtOf = function (id) { return (MO.mts || []).filter(function (x) { return x.id === id; })[0]; };
    var mtTheo = function (mt) { return !!(mt && mt.unit === 'month' && MO.mu); }, mtGia = function (mt, m) { return mtTheo(mt) ? App.unitPrice(MO.mu, m) : mt.price; };
    var cart = function () {
      if (lpKind === 'lt' && planOf()) { var lt = planOf(); return fin({ name: lt.name, sub: lt.sub, price: lt.price, base: lt.base, months: lt.months, camp: lt.camp }, 'le'); }
      if (lpKind === 'mo' && MO) { var qm = moP(lpMo), mt = mtOf(lpMt), pm = moPr(qm), add = mt ? mtGia(mt, lpMo) : 0, mtN = !mt ? '' : mtTheo(mt) ? mt.name.replace(/\d+/, lpMo) : mt.name;
        var cm = { name: tpl(lpEx === '?' ? MO.any : MO.names[lpEx] || '', { thang: lpMo }) + (mt ? ' + ' + mtN : ''), sub: lpEx === '?' ? '' : tpl(MO.sub, { dau: lpEx + ' ' + lpGoal }) + (lpFrom ? '. ' + tpl(MO.from, { chang: lpFrom }) : ''), price: pm + add, base: qm.was + add, months: lpMo, camp: qm.camp }; return fin(cm, 'le'); }
      if (lpKind === 'tv') return { name: TX.tv, sub: TX.tvSub, price: 0, tv: true };
      if (lpKind === 'le') { var p = setNow().plans.filter(function (x) { return x.m === +lpM; })[0]; if (!p) return null;
        return fin({ name: lpEx === '?' ? 'Khóa lẻ · ' + p.m + ' tháng' : (TX.le || '').replace('{khoa}', courseName()).replace('{thang}', p.m), price: ebP(p.price, 'le'), base: p.price, months: p.m }, 'le'); }
      var kind = lpMt === '1' && LD.fullm ? 'fullm' : 'full', B = bun(kind); if (!B) return null;
      return fin({ name: lpEx === '?' ? ((B.name || {}).VSTEP || '').replace(/\s*VSTEP/, '') + ' · ' + B.months + ' tháng' : (TX.full || '').replace('{goi}', (B.name || {})[lpEx] || '').replace('{n}', (LD.n || {})[lpEx] || '').replace('{thang}', B.months), price: ebP(B.price, kind), base: B.price, months: B.months }, kind);
    };
    var mark = function () {
      /* Form gọn: mở từ nút tư vấn thì chỉ hỏi tên, số Zalo, kỳ thi (không bắt buộc); bấm Xem giá và chọn gói thì hiện đủ câu hỏi */
      var dlg = $('.dlg', popEl); if (dlg) { dlg.classList.toggle('lp-lt', lpKind === 'lt'); dlg.classList.toggle('lp-slim', lpSlim && lpKind === 'tv'); dlg.classList.toggle('lp-exp', lpWasSlim && !lpSlim); dlg.classList.toggle('lp-pickable', lpWasSlim); dlg.classList.toggle('lp-plan', lpKind === 'lt'); dlg.classList.toggle('lp-from', lpHide && lpKind === 'mo'); var ob = $('[data-lp-other]', popEl); if (ob) { if (ob.dataset.planT == null) ob.dataset.planT = ob.textContent; ob.textContent = lpKind === 'lt' ? ob.dataset.planT : ob.dataset.goalT; } dlg.classList.toggle('lp-tv', lpKind === 'tv' || isSoon()); dlg.classList.toggle('lp-cls', lpKind === 'lt' && !!(planOf() || {}).cls); } var pk = $('[data-lp-pick]', popEl); if (pk) pk.checked = !lpSlim; if (lpSlim && lpKind === 'tv' && popF.elements.student) popF.elements.student.checked = false;
      /* Mở từ nút tư vấn (Chưa chắc) thì tiêu đề nói chuyện tư vấn; chọn gói thì nói chuyện đăng ký học (leadPop.titleTv, badgeTv) */
      $$('[data-lp-swap]', popEl).forEach(function (t) { if (t.dataset.buy == null) t.dataset.buy = t.innerHTML; var h = lpKind === 'tv' ? t.dataset.tv : MO && t.id === 'lp-t' && lpKind === 'lt' && (planOf() || {}).cls ? MO.titleCls : lpKind === 'lt' && t.dataset.lt ? t.dataset.lt : lpHide && lpKind === 'mo' && t.dataset.from ? t.dataset.from : t.dataset.buy; if (t.innerHTML !== h) t.innerHTML = h; });
      $$('[data-lp-ex]', popEl).forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.lpEx === lpEx)); });
      $$('[data-lp-kind]', popEl).forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.lpKind === lpKind)); });
      if (MO) {
        $$('[data-lp-goal]', popEl).forEach(function (b) { if (!b.dataset.lpGoal) return; b.hidden = b.dataset.ex !== lpEx; b.setAttribute('aria-checked', String(lpKind === 'mo' && b.dataset.ex === lpEx && b.dataset.lpGoal === lpGoal)); });
        $$('[data-lp-mt]', popEl).forEach(function (b) { var t = mtOf(b.dataset.lpMt), sm = $('small', b); if (!mtTheo(t) || !sm) return; sm.textContent = '+' + vndJ(mtGia(t, lpMo)); $('span', b).firstChild.textContent = lpMo + ' tháng'; });
        var mr = $('[data-lp-mor]', popEl); if (mr) { var q = moP(lpMo), w = moPr(q); mr.value = lpMo; mr.style.setProperty('--p', (lpMo - 1) / Math.max(1, mr.max - 1) * 100 + '%'); $('[data-lp-mon]', popEl).textContent = lpMo + ' tháng'; mr.setAttribute('aria-valuetext', lpMo + ' tháng, ' + vndJ(w));
          $('[data-lp-moi]', popEl).innerHTML = '<b>' + (w < q.was ? '<s>' + vndJ(q.was) + '</s> ' : '') + vndJ(w) + '</b>' + (isSoon() ? '' : ' · ' + esc(moHan(MO.fit, lpMo))); var cl = $('[data-lp-camp]', popEl); if (lpEx === '?') { cl.hidden = true; $('[data-lp-moi]', popEl).textContent = TX.pickExCart || ''; } else campLine(cl, lpMo, lpEx, function (n) { slideTo(mr, n); }, moCan([lpEx], lpGoal)); var hasPl = moFitTx($('[data-lp-fit]', popEl), MO.fit, lpMo, [lpEx], lpGoal, isSoon()), nt = $('[data-lp-monote]', popEl); if (nt) nt.hidden = hasPl; }
        var gf = popF.elements.goal; if (gf) gf.value = lpKind === 'lt' ? (planOf() || {}).goal || '' : lpKind === 'mo' && lpEx !== '?' ? lpGoal : '';
      }
      $$('.lp-chips', popEl).forEach(function (c) { c.hidden = c.dataset.ex !== lpEx; });
      $$('[data-lp-pickex]', popEl).forEach(function (c) { c.hidden = lpEx !== '?'; });
      var own = $('[data-lp-own]', popEl); if (own) own.checked = lpOwn;
      /* Giá trên các nút chọn theo giá đang áp dụng (Early bird) để không lệch với dòng tổng */
      $$('[data-lp-m]', popEl).forEach(function (b) { var p = setNow().plans.filter(function (x) { return x.m === +b.dataset.lpM; })[0], sm = $('small', b); if (p && sm) { var v = ebP(p.price, 'le'); sm.innerHTML = v < p.price ? '<s>' + vndJ(p.price) + '</s> ' + vndJ(v) : vndJ(p.price); } });
      if (!MO) $$('[data-lp-mt]', popEl).forEach(function (b) { var B = bun(b.dataset.lpMt === '1' ? 'fullm' : 'full'), sm = $('small', b); if (B && sm) { var v = ebP(B.price, b.dataset.lpMt === '1' ? 'fullm' : 'full'); sm.innerHTML = v < B.price ? '<s>' + vndJ(B.price) + '</s> ' + vndJ(v) : vndJ(B.price); } });
      $$('[data-lp-when]', popEl).forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.lpWhen === popF.elements.when.value)); });
      var hold = $('[data-lp-hold]', popEl); if (hold) hold.hidden = !EB || isTv();
      $$('[data-lp-cid]', popEl).forEach(function (b) { b.hidden = b.dataset.ex !== lpEx; b.setAttribute('aria-checked', String(b.dataset.lpCid === lpCid)); });
      $$('[data-lp-m]', popEl).forEach(function (b) { b.setAttribute('aria-checked', String(+b.dataset.lpM === +lpM)); });
      $$('[data-lp-mt]', popEl).forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.lpMt === lpMt)); });
      $$('[data-lp-pane]', popEl).forEach(function (p) { var on = p.dataset.lpPane === lpKind; p.classList.toggle('on', on); p.setAttribute('aria-hidden', String(!on)); $$('button,input', p).forEach(function (x) { x.tabIndex = on ? 0 : -1; }); });
      popF.elements.exam.value = lpEx === '?' ? 'Chưa biết' : lpEx; popF.elements.course.value = lpEx === '?' ? '' : lpKind === 'mo' ? 'Lộ trình ' + lpEx + ' ' + lpGoal + (lpFrom ? ', từ chặng ' + lpFrom : '') : lpKind === 'le' ? courseName() : lpKind === 'full' ? 'Trọn bộ ' + lpEx : lpKind === 'lt' && planOf() ? planOf().sub : lpAsk && lpAsk === lpCid ? 'Hỏi lịch mở ' + courseName() : '';
      var c = cart(), box = $('[data-lp-cart]', popEl);
      if (box && c) { box.classList.toggle('tv', !!c.tv); $('[data-lp-cart-name]', box).textContent = c.name; var sb = $('[data-lp-cart-sub]', box); sb.classList.toggle('err', !!lpCodeErr && !c.tv); if (c.tv) sb.textContent = c.sub || ''; else if (lpCodeErr) sb.textContent = lpCodeErr; else sb.innerHTML = [lpKind === 'lt' || lpKind === 'mo' ? esc(c.sub) : '', why(c)].filter(Boolean).join(' · ');
        $('[data-lp-cart-price]', box).innerHTML = c.tv ? (TX.free || 'Miễn phí') : c.own && !c.eb ? esc(TX.ownPrice || 'Trả phần chênh lệch') : (c.base && c.price < c.base ? '<s>' + vndJ(c.base) + '</s> ' : '') + (c.needEx ? (LD.from || 'Từ') + ' ' : '') + vndJ(c.price); }
      /* Kỳ thi đang mở dần (LD.openEx, số buổi lấy từ app): nói rõ trước khi gửi đăng ký */
      var opn = $('[data-lp-open]', popEl); if (opn) { var oo = (LD.open || {})[lpCid], ot = lpEx === '?' || (LD.openEx || []).indexOf(lpEx) < 0 ? '' : lpKind === 'le' ? (oo ? String(oo[0] ? LD.openPart : LD.openNone).replace('{khoa}', courseName()).replace('{so}', oo[0]).replace('{tong}', oo[1]) : '') : (lpKind === 'full' || lpKind === 'lt' || lpKind === 'mo') && Object.keys(LD.open || {}).length ? String(LD.openFull).replace('{ky}', lpEx) : ''; opn.hidden = !ot; $('span', opn).textContent = ot; }
      var cr = $('[data-lp-code]', popEl); if (cr) { cr.classList.toggle('off', isTv()); $$('button,input', cr).forEach(function (x) { if (isTv()) x.tabIndex = -1; else x.removeAttribute('tabindex'); });
        $('.lp-code-ok', cr).hidden = !lpPromo; $('[data-lp-code-name]', cr).textContent = lpPromo ? lpPromo.code + (lpPromo.pct ? ' · giảm ' + lpPromo.pct + '%' : lpPromo.amount ? ' · giảm ' + vndJ(lpPromo.amount) : '') : '';
        if (lpPromo) { $('.lp-code-in', cr).hidden = true; $('[data-lp-code-ask]', cr).hidden = true; } }
      var bt = $('[data-lp-btn]', popEl); if (bt) bt.textContent = isSoon() ? MO.btnSoon : isTv() ? (TX.btnTv || 'Gửi yêu cầu tư vấn') : (TX.btnBuy || 'Gửi đăng ký');
      setTimeout(popMore, 0);
    };
    var setEx = function (e, cid) {
      lpEx = e === '?' || $('[data-lp-ex="' + e + '"]', popEl) ? e : ($('[data-lp-ex]', popEl) || { dataset: { lpEx: 'VSTEP' } }).dataset.lpEx; if (lpEx === '?') { lpCid = ''; return; }
      if (MO) { var GS = $$('[data-lp-goal][data-ex="' + lpEx + '"]', popEl).map(function (x) { return x.dataset.lpGoal; }); if (GS.indexOf(lpGoal) < 0) lpGoal = GS[0] || ''; }
      if (cid && $('[data-lp-cid="' + cid + '"][data-ex="' + lpEx + '"]', popEl)) lpCid = cid;
      else if (!$('[data-lp-cid="' + lpCid + '"][data-ex="' + lpEx + '"]', popEl)) { var d = $$('[data-lp-cid][data-ex="' + lpEx + '"]', popEl); var b1 = d.filter(function (x) { return /b1$/.test(x.dataset.lpCid); })[0] || d[0]; lpCid = b1 ? b1.dataset.lpCid : ''; }
    };
    var codeIn = function () { return popF.elements.promo; };
    var codeGo = function () { var p = findPromo(codeIn().value); if (p.err) { lpPromo = null; lpCodeErr = p.err; codeIn().setAttribute('aria-invalid', 'true'); } else { lpPromo = p; lpCodeErr = ''; codeIn().removeAttribute('aria-invalid'); } mark(); };
    popEl.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-lp-code-ask],[data-lp-code-go],[data-lp-code-x]');
      if (t) { e.preventDefault(); var cr = $('[data-lp-code]', popEl);
        if (t.hasAttribute('data-lp-code-ask')) { t.hidden = true; $('.lp-code-in', cr).hidden = false; codeIn().focus(); }
        else if (t.hasAttribute('data-lp-code-go')) codeGo();
        else { lpPromo = null; lpCodeErr = ''; codeIn().value = ''; $('.lp-code-ok', cr).hidden = true; $('.lp-code-in', cr).hidden = false; codeIn().focus(); mark(); }
        return; }
      var w = e.target.closest && e.target.closest('[data-lp-when]');
      if (w) { e.preventDefault(); popF.elements.when.value = popF.elements.when.value === w.dataset.lpWhen ? '' : w.dataset.lpWhen; mark(); return; }
      /* Ô tích Xem giá và chọn gói luôn: xử lý ở sự kiện change bên dưới */
      var c = e.target.closest && e.target.closest('[data-lp-ex],[data-lp-kind],[data-lp-cid],[data-lp-m],[data-lp-mt],[data-lp-goal],[data-lp-other]'); if (!c) return;
      e.preventDefault(); lpTouched = true;
      if (c.hasAttribute('data-lp-other') && lpHide && lpKind === 'mo') { lpHide = false; mark(); var fx0 = $('[data-lp-ex][aria-checked=true]', popEl); if (fx0) fx0.focus({ preventScroll: true }); return; }
      if (c.hasAttribute('data-lp-other')) { var po = planOf(); lpKind = buyKind; lpWasSlim = false; if (MO && po) { setEx(po.ex); if ($('[data-lp-goal="' + po.goal + '"][data-ex="' + po.ex + '"]', popEl)) lpGoal = po.goal; lpGoalT = true; if (po.months) { lpMo = po.months; lpSeen = true; } } }
      else if (c.dataset.lpGoal) { if (lpGoal !== c.dataset.lpGoal) lpFrom = ''; lpGoal = c.dataset.lpGoal; lpGoalT = true; lpKind = 'mo'; }
      else if (c.dataset.lpEx) { if (lpEx !== c.dataset.lpEx) { lpFrom = ''; lpGoalT = false; } setEx(c.dataset.lpEx); }
      else if (c.dataset.lpKind) lpKind = c.dataset.lpKind;
      else if (c.dataset.lpCid) lpCid = c.dataset.lpCid;
      else if (c.dataset.lpM) lpM = +c.dataset.lpM;
      else if (c.dataset.lpMt) lpMt = c.dataset.lpMt;
      mark();
    });
    document.addEventListener('itts-eb', function () { if (!popEl.hidden) mark(); });
    if (MO) { var lmr = $('[data-lp-mor]', popEl); if (lmr) lmr.addEventListener('input', function () { lpMo = +lmr.value; lpTouched = lpSeen = true; mark(); });
      document.addEventListener('itts-plan', function (e) { if (lpTouched) return; setEx(e.detail.ex); lpGoal = e.detail.goal; if (e.detail.du) lpMo = e.detail.m; lpGoalT = !!e.detail.own.goal; }); }
    popF.addEventListener('lp-refresh', mark);
    popF.addEventListener('change', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('data-lp-own')) { lpOwn = e.target.checked; lpTouched = true; mark(); } });
    popF.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target === codeIn()) { e.preventDefault(); codeGo(); } });
    popF.addEventListener('input', function (e) { if (e.target === codeIn() && lpCodeErr) { lpCodeErr = ''; codeIn().removeAttribute('aria-invalid'); mark(); } });
    popEl.leadCodeBad = function () { var v = String(codeIn().value || '').trim(); return lpCodeErr && v ? v.toUpperCase() : ''; };
    popEl.leadCart = function () { var c = cart(); return c && !c.tv ? c : null; };
    popEl.zlPlan = function () { var p = planOf(); return p && p.zl ? p.zl() : []; };
    popEl.leadNote = function () { return planOf() && (lpKind === 'lt' || lpKind === 'tv') ? planOf().note : ''; };
    /* Chọn gì trong popup thì các nút tư vấn khác trên trang cũng gửi kèm, kể cả sau khi đóng popup */
    popEl.addEventListener('click', function (e) { if (e.target.closest('[data-lp-ex],[data-lp-goal],[data-lp-kind],[data-lp-mt],[data-lp-when]')) zlLast = popEl.zlLines; }); popEl.addEventListener('input', function (e) { if (e.target.hasAttribute('data-lp-mor')) zlLast = popEl.zlLines; });
    popEl.zlLines = function () { return popEl.zlList(true).filter(function (x) { return x !== zx('zlSoon'); }); };
    popEl.zlMsg = function (own) { return zlJoin(popEl.zlList(own)); };
    /* own = true: chỉ những gì khách tự chọn (gửi kèm nút tư vấn ngoài popup), bỏ đầu ra, số tháng, giá mặc định */
    popEl.zlList = function (own) { var c = cart(), w = popF.elements.when.value, L = []; if (planOf() && lpKind === 'lt') L = planOf().zl ? planOf().zl() : []; else if (lpEx !== '?') L.push(zx('zlWant', { dau: lpEx + (MO && lpKind === 'mo' && (!own || lpGoalT) ? ' ' + lpGoal : '') }));
      if (MO && lpKind === 'tv') { L.push(zm('zlUns')); if (lpSeen && lpEx !== '?') L.push(zx('zlGoi', { goi: lowF(tpl(MO.names[lpEx] || '', { thang: lpMo })) + ', giá ' + vndJ(moPr(moP(lpMo))) })); }
      if (lpFrom && (lpKind === 'mo' || lpKind === 'tv')) L.push(zm('zlFrom', { chang: lpFrom }));
      var lt = planOf() && lpKind === 'lt'; if (c && !c.tv && (!lt || c.off) && (!own || lpSeen || !MO)) L.push(zx('zlGoi', { goi: lowF(c.name) + ', giá ' + vndJ(c.price) + (c.code ? ', ' + zx('zlCode', { ma: c.code }) : '') })); if (w && !lt) L.push(/\d/.test(w) ? zm('zlWhenLp', { khi: lowF(w) }) : zm('zlWhenNo')); if (isSoon()) L.push(zx('zlSoon')); return L; };
    popEl.zlPrev = function () { return popPrev; }; popEl.leadTv = isTv; popEl.leadSoon = isSoon; popEl.leadTx = TX; popEl.leadNeedEx = function () { return !isTv() && lpEx === '?'; }; popEl.leadOwn = function () { return lpOwn && lpKind === 'full'; };
    /* Còn nội dung bên dưới thì mờ dần ở đáy + nút "Xem thêm bên dưới" để người xem biết cuộn tiếp */
    var popBox = $('.dlg', popEl), popMore = function () { if (!popBox) return; popBox.classList.toggle('more', popBox.scrollTop + popBox.clientHeight < popBox.scrollHeight - 8); };
    if (popBox) {
      popBox.addEventListener('scroll', popMore, { passive: true }); window.addEventListener('resize', popMore);
      var mb = document.createElement('button'); mb.type = 'button'; mb.className = 'dlg-more'; mb.setAttribute('aria-hidden', 'true'); mb.tabIndex = -1;
      mb.innerHTML = (popEl.dataset.moreLabel || 'Xem thêm bên dưới') + ' <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
      mb.addEventListener('click', function () { popBox.scrollBy({ top: popBox.clientHeight * 0.7, behavior: 'smooth' }); });
      popBox.appendChild(mb);
    }
    /* Tên nút ghi vào Sheet: chữ trên nút (dòng đầu) + vị trí nút, mỗi chỗ một tên riêng */
    var btnWhere = function (btn) {
      var tx = btn.getAttribute('aria-label') || [].filter.call(btn.querySelectorAll('b,span'), function (x) { return !x.children.length && x.textContent.trim(); }).map(function (x) { return x.textContent; })[0] || btn.textContent || '';
      var sec = btn.closest('section[id]'), at = btn.dataset.src || (btn.closest('header') ? 'menu' : btn.closest('[data-fab]') ? 'nút nổi' : btn.closest('.eb-bar') ? 'thanh Early bird' : btn.closest('.hero-band') ? 'đầu trang' : sec ? sec.id : 'trang');
      return tx.replace(/\s+/g, ' ').trim().slice(0, 60) + ' @ ' + at;
    };
    var lpAsk = ''; /* mở từ Hỏi lịch mở khóa: gửi kèm tên khóa */
    var popHist = false, popSkip = 0, popUnwind = false, popPend = false;
    var pushLp = function () { try { if (history.state && history.state.ci) history.replaceState({ lp: 1 }, ''); else history.pushState({ lp: 1 }, ''); popHist = true; } catch (x) { popHist = false; } };
    /* Ô tích Xem giá và chọn gói luôn (form gọn, anh duyệt 17/12): tích = mở rộng tại chỗ, bỏ tích = thu gọn; chữ đã gõ giữ nguyên. Mở rộng đẩy thêm mục lịch sử để nút Quay lại (điện thoại) thu về dạng gọn */
    popEl.addEventListener('change', function (e) {
      if (!e.target.matches || !e.target.matches('[data-lp-pick]')) return;
      if (e.target.checked) { if (lpSlim && popHist && !lpExp) try { history.pushState({ lp: 2 }, ''); lpExp = true; } catch (x) { /* */ } lpSlim = false; lpKind = buyKind; lpMt = '0'; lpTouched = true; mark(); }
      else if (lpExp) history.back(); else lpUnslim();
    });
    var lpUnslim = function () { lpSlim = true; lpKind = 'tv'; mark(); var dg = $('.dlg', popEl); if (dg) dg.scrollTop = 0; };
    window.addEventListener('popstate', function () {
      if (popSkip) { popSkip--; popUnwind = false; if (popPend) { popPend = false; pushLp(); } return; } /* mở lại ngay khi đang lùi lịch sử: đẩy mục mới sau khi lùi xong */
      if (popEl.hidden) return;
      if (lpExp && $('.ld-done:not([hidden])', popF)) { lpExp = false; popClose(); return; } /* đã gửi xong: Quay lại đóng luôn */
      if (lpExp) { lpExp = false; lpUnslim(); return; } /* form đang mở rộng từ dạng gọn: Quay lại thu về dạng gọn, chưa đóng */
      var st = history.state || {};
      if (st.lp === 2 && lpWasSlim) { lpExp = true; lpSlim = false; lpKind = buyKind; mark(); return; } /* nút Tới sau khi thu gọn: mở rộng lại */
      popHist = false; popClose();
    });
    var popClose = function () {
      if (popEl.hidden) return;
      popEl.hidden = true; document.body.classList.remove('pop-on');
      if (popHist) { popHist = false; try { if (history.state && history.state.lp) { popSkip++; popUnwind = true; history.go(lpExp && history.state.lp === 2 ? -2 : -1); } } catch (x) { /* */ } }
      lpExp = false;
      var ret = popPrev && popPrev._ret && popPrev._ret.isConnected ? popPrev._ret : popPrev; /* mở từ popup Chi tiết khóa: trả về nút đã mở popup đó */
      if (ret && ret.focus) ret.focus({ preventScroll: true });
    };
    popEl.zlClose = popClose;
    /* Lời mời dưới thanh trượt trong popup: đóng popup rồi mới cuộn tới Chọn lộ trình (đóng popup có lùi lịch sử nên phải chờ) */
    popEl.addEventListener('click', function (e) { var a = e.target.closest('[data-mo-calc]'); if (!a) return; e.preventDefault(); lpTouched = false; /* trả lời xong thì popup lấy theo số tháng vừa gợi ý */ popClose(); setTimeout(function () { var t = $('#lap-lo-trinh'); if (t) t.scrollIntoView(); }, 200); });
    var popOpen = function (btn) {
      lpAsk = btn && btn.dataset && btn.dataset.pop === 'tv' ? btn.dataset.course || '' : '';
      lpBtn = btn; lpHide = !!(btn && btn.dataset && btn.dataset.from); if (lpKind === 'lt') lpKind = buyKind;
      popPrev = btn; popEl.lastBtn = btn ? btnWhere(btn) : '';
      var srcF = btn && btn.closest && btn.closest('form[data-lead]');
      var exOver = ''; /* link Xem giá trong form trên trang: chép tên, số, kỳ thi đang chọn sang popup (không ghi lên nút) */
      if (srcF && srcF !== popF) { ['name', 'phone'].forEach(function (n) { var a = srcF.elements[n], b = popF.elements[n]; if (a && b && a.value.trim()) b.value = a.value; }); var se = srcF.elements.exam; if (se && $('[data-lp-ex="' + se.value + '"]', popEl)) exOver = se.value; }
      var want = btn && btn.dataset.pop;
      /* data-pop: trống = Chưa chắc, cần tư vấn; "le"/"6"/"12" = Khóa lẻ; "full" = Trọn bộ; "fullm"/"mentor" = Trọn bộ + Mentor.
         data-exam, data-course: chọn sẵn kỳ thi, khóa (trang kỳ thi tự lấy kỳ thi của trang) */
      if (want !== undefined) {
        /* Lựa chọn của người xem được giữ khi đóng rồi mở lại; nút chung (Đăng ký tư vấn) không xóa lựa chọn đã có */
        var uc = !btn.dataset.course && !lpTouched && utmCourse && (!document.body.dataset.exam || utmCourse.ex === document.body.dataset.exam) ? utmCourse : null;
        setEx((exOver || btn.dataset.exam || (uc && uc.ex) || document.body.dataset.exam || lpEx).toUpperCase(), btn.dataset.course || (uc && uc.cid));
        if (MO && want && want !== 'tv' && want !== 'lt') { /* mọi nút chọn gói (mo, le, full, fullm, số tháng) đều về gói tháng */
          lpFrom = btn.dataset.from || ''; lpKind = 'mo'; lpMt = want === 'fullm' || want === 'mentor' ? (((MO.mts || []).filter(function (x) { return x.unit === 'month'; })[0] || (MO.mts || [])[0] || {}).id || '0') : '0';
          if (btn.dataset.goal && $('[data-lp-goal="' + btn.dataset.goal + '"][data-ex="' + lpEx + '"]', popEl)) { lpGoal = btn.dataset.goal; lpGoalT = true; }
          var wm = +btn.dataset.months || (/^\d+$/.test(want) ? +want : 0); if (wm) lpSeen = true; if (wm) lpMo = Math.max(1, Math.min(App.goalMonthMax(MO.G), wm)); }
        else if (!want) { if (!MO && (btn.dataset.course || uc)) lpKind = 'le'; else if (!lpTouched || popEl.dataset.slim === '1') lpKind = 'tv'; } /* form gọn: nút tư vấn luôn mở dạng gọn */
        else if (want === 'lt' && btn._plan) lpKind = 'lt';
        else if (want === 'le' || /^\d+$/.test(want)) { lpKind = 'le'; if (/^\d+$/.test(want)) lpM = +want; }
        else if (want === 'fullm' || want === 'mentor') { lpKind = 'full'; lpMt = '1'; }
        else if (want === 'full') { lpKind = 'full'; lpMt = '0'; }
        else lpKind = 'tv';
        lpSlim = popEl.dataset.slim === '1' && lpKind === 'tv'; lpWasSlim = lpSlim || (popEl.dataset.slim === '1' && btn.hasAttribute('data-lp-pickfrom')); /* tích ô Xem giá ở form trên trang: popup mở rộng, bỏ tích thì thu gọn */
        mark();
      }
      if ($('.ld-done:not([hidden])', popF)) { $$('.ld-done', popF).forEach(function (d) { d.hidden = true; }); var sb = $('button[type=submit]', popF); sb.disabled = false; }
      popEl.hidden = false; document.body.classList.add('pop-on');
      /* Nút Quay lại của điện thoại đóng popup thay vì rời trang; mở từ popup Chi tiết khóa thì dùng lại mục lịch sử của popup đó */
      if (!popHist) { if (popUnwind) { popPend = true; popHist = true; } else pushLp(); }
      if (lpWasSlim && !lpSlim && popHist && !popPend && !lpExp) try { history.pushState({ lp: 2 }, ''); lpExp = true; } catch (x) { /* */ } /* mở rộng từ ô tích ở form trên trang: Quay lại cũng thu về dạng gọn trước */
      setTimeout(popMore, 40);
      var nm = btn && btn.hasAttribute && btn.hasAttribute('data-lp-pickfrom') ? $('[data-lp-ex][aria-checked=true]', popEl) || $('[data-lp-pick]', popEl) : $('[name=name]', popEl); setTimeout(function () { if (nm) nm.focus({ preventScroll: true }); }, 30);
    };
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-pop]');
      /* Nút tư vấn (data-pop trống hoặc tv) và mọi link Zalo: mở khung tóm tắt trước, không mở Zalo ngay. Ctrl/⌘ + bấm: để trình duyệt mở tab như link thường */
      var nw = e.ctrlKey || e.metaKey || e.shiftKey;
      if (b && (!b.dataset.pop || b.dataset.pop === 'tv')) { if (!nw) zlOpen(b, zlMsg(b), e, btnWhere(b)); return; }
      if (b) { e.preventDefault(); popOpen(b); return; }
      var za = e.target.closest && e.target.closest('a[data-track=zalo]');
      if (za && !nw && !za.closest('[data-zl],.ld-zalo')) { zlOpen(za, za.closest('[data-lead-pop]') ? popEl.zlMsg(true) : zlMsg(za), e, btnWhere(za)); return; }
      if (e.target === popEl || (e.target.closest && e.target.closest('[data-pop-x]'))) popClose();
    });
    document.addEventListener('keydown', function (e) {
      if (popEl.hidden) return;
      if (e.key === 'Escape') popClose();
      if (e.key === 'Tab') { var f = $$('button,a[href],input:not([type=hidden]):not(.vh),select', popEl).filter(function (x) { return x.offsetParent; }); var a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    });
  }

  /* ---------- Nút chữ i: mỗi gói người kèm làm được gì ----------
     Chỉ hiện gói đang có trong danh sách của form (TOEIC không có gói chấm Viết, Nói). Đóng: X, Đã hiểu, bấm nền, Esc, nút Quay lại. */
  $$('[data-adtip-pop]').forEach(function (back) {
    var btn = $('[data-adtip]'), dlg = $('.dlg', back), hist = false; if (!btn) return;
    var close = function (viaBack) { if (back.hidden) return; back.hidden = true; document.body.classList.remove('pop-on'); if (hist && !viaBack) try { if (history.state && history.state.adt) history.back(); } catch (x) { /* */ } hist = false; btn.focus({ preventScroll: true }); };
    btn.addEventListener('click', function () {
      var on = $$('[data-plad]').map(function (x) { return x.dataset.plad; });
      $$('[data-tip]', back).forEach(function (x) { x.hidden = on.length > 0 && on.indexOf(x.dataset.tip) < 0; });
      back.hidden = false; dlg.scrollTop = 0; document.body.classList.add('pop-on');
      try { history.pushState({ adt: 1 }, ''); hist = true; } catch (x) { hist = false; }
      dlg.focus({ preventScroll: true });
    });
    back.addEventListener('click', function (e) { if (e.target === back || e.target.closest('[data-adtip-x]')) close(); });
    window.addEventListener('popstate', function () { close(true); });
    document.addEventListener('keydown', function (e) {
      if (back.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { var f = $$('button', dlg), a = f[0], z = f[f.length - 1], n = document.activeElement; if (e.shiftKey && (n === a || n === dlg)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && n === z) { e.preventDefault(); a.focus(); } }
    });
  });

  /* ---------- Chi tiết khóa (thẻ khóa ở trang kỳ thi, landing) ----------
     Bấm thẻ hoặc "Xem chi tiết" mở popup (điện thoại: trượt từ dưới lên). Đóng: nút X, bấm nền, Esc, nút Quay lại của điện thoại.
     "Đăng ký khóa này" trong popup đóng popup này rồi mở popup đăng ký đã chọn sẵn khóa. */
  $$('[data-ci-pop]').forEach(function (back) {
    var cur = null, opener = null, viaHist = false, pend = null, skip = 0;
    var hasPrice = !!document.getElementById('hoc-phi');
    var goTo = function (h) { h.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); if (!h.hasAttribute('tabindex')) h.tabIndex = -1; h.focus({ preventScroll: true }); };
    $$('.ci-more', back).forEach(function (a) { if (!hasPrice) a.hidden = true; });
    /* handoff: mở tiếp popup đăng ký, giữ mục lịch sử để popup đăng ký dùng lại (Quay lại đóng popup đăng ký, không rời trang) */
    var close = function (keepFocus, handoff) {
      if (!cur) return; cur.hidden = true; back.hidden = true; cur = null; document.body.classList.remove('pop-on');
      if (viaHist) { viaHist = false; if (!handoff) try { if (history.state && history.state.ci) { skip++; history.back(); } } catch (x) { /* */ } }
      if (!keepFocus && opener && opener.focus) opener.focus({ preventScroll: true });
    };
    var open = function (sl, from) {
      var d = $('[data-ci="' + sl + '"]', back); if (!d) return;
      opener = from; cur = d; $$('[data-ci]', back).forEach(function (x) { x.hidden = x !== d; }); back.hidden = false; d.scrollTop = 0; document.body.classList.add('pop-on');
      try { history.pushState({ ci: sl }, ''); viaHist = true; } catch (x) { viaHist = false; }
      d.tabIndex = -1; setTimeout(function () { d.focus({ preventScroll: true }); }, 30); /* đưa focus vào hộp (Tab tiếp là tới nút), không tô viền nút X ngay khi mở */
      track('course', d.dataset.ciName || sl);
    };
    window.addEventListener('popstate', function () { if (skip) { skip--; } else if (cur) { viaHist = false; close(); } if (pend) { var h = pend; pend = null; setTimeout(function () { goTo(h); }, 30); } });
    document.addEventListener('click', function (e) {
      var t = e.target; if (!t.closest) return;
      var b = t.closest('[data-ci-open]'); if (b) { e.preventDefault(); open(b.dataset.ciOpen, b); return; }
      var card = t.closest('[data-ci-card]');
      if (card && !t.closest('a,button,input,select,textarea,label') && !(window.getSelection && String(window.getSelection()).length)) open(card.dataset.ciCard, $('[data-ci-open]', card) || card);
    });
    back.addEventListener('click', function (e) {
      var t = e.target;
      var reg = t.closest && t.closest('[data-pop]'); if (reg) { reg._ret = opener; close(true, true); return; } /* bộ bắt [data-pop] chung mở tiếp popup đăng ký */
      var x = t.closest && t.closest('[data-ci-x]');
      if (t !== back && !x) return;
      if (x && x.getAttribute('href')) { e.preventDefault(); var h = document.querySelector(x.getAttribute('href')), wasH = viaHist; if (wasH && h) pend = h; close(true); if (!wasH && h) goTo(h); }
      else close();
    });
    document.addEventListener('keydown', function (e) {
      if (!cur) return;
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'Tab') { var f = $$('button,a[href]', cur).filter(function (x) { return x.offsetParent; }), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    });
  });

  /* ---------- Nút liên hệ nổi ----------
     Bấm mở bảng kênh liên hệ; bấm ra ngoài, Esc hoặc chọn một kênh thì đóng. Tự ẩn khi form đăng ký cuối trang đang hiện để không che form. */
  var fab = $('[data-fab]');
  if (fab) {
    var fBtn = $('.fab-btn', fab), fPanel = $('.fab-panel', fab);
    var fSet = function (open) { fab.classList.toggle('open', open); fPanel.hidden = !open; fBtn.setAttribute('aria-expanded', String(open)); };
    fBtn.addEventListener('click', function (e) { e.stopPropagation(); fSet(fPanel.hidden); });
    fPanel.addEventListener('click', function (e) { if (e.target.closest('a')) fSet(false); });
    document.addEventListener('click', function (e) { if (!fPanel.hidden && !fab.contains(e.target)) fSet(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !fPanel.hidden) { fSet(false); fBtn.focus(); } });
    /* Ẩn nút nổi khi người xem đang ở chỗ đã có nút đăng ký/tư vấn (form cuối, Học phí, Mentor) */
    var fabHide = ['#dang-ky .ldf', '#hoc-phi .plans', '#hoc-phi .mo-buy', '#mentor-them .mt-offer', '.pl-out'].map(function (q) { return $(q); }).filter(Boolean);
    if (fabHide.length && 'IntersectionObserver' in window) {
      var fabIn = new Set();
      var fabIo = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) fabIn.add(x.target); else fabIn.delete(x.target); }); var away = fabIn.size > 0; fab.classList.toggle('away', away); document.body.classList.toggle('cta-near', away); if (away) fSet(false); }, { threshold: 0.15 });
      fabHide.forEach(function (el) { fabIo.observe(el); });
    }
  }

  /* ---------- Thẻ "Bốn chuyện": cuộn xa tới tính năng thì hiện nút quay lại ---------- */
  var backPill = $('[data-back-pill]'), vanDe = $('#van-de');
  if (backPill && vanDe) {
    $$('#van-de a.pain').forEach(function (a) { a.addEventListener('click', function () { setTimeout(function () { backPill.hidden = false; }, 400); }); });
    backPill.addEventListener('click', function () { backPill.hidden = true; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) backPill.hidden = true; }); }, { threshold: 0.3 }).observe(vanDe);
  }


  /* ---------- Form đăng ký tư vấn ---------- */
  var vndJ0 = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ'; };
  $$('[data-lead]').forEach(function (f) {
    var err = $('[data-ld=err]', f), btn = $('button[type=submit]', f), t0 = Date.now(), FX = txOf(f), fx = function (k, d) { return FX[k] || d; };
    /* Máy chủ của web: trên chính tên miền thì gọi /api cùng trang, ở bản dự phòng (GitHub Pages) thì gọi sang tên miền chính */
    /* Trên tên miền chính (và máy dev localhost) gọi /api cùng trang; ở bản dự phòng GitHub Pages gọi sang tên miền chính */
    var host = location.hostname.replace(/^www\./, '');
    var api = f.dataset.api ? (host === f.dataset.dom || /^(localhost|127\.0\.0\.1)$/.test(host) ? '/api/leads' : f.dataset.api) : '';
    var zalo = ($('.ld-zalo a', f) || {}).href;
    var fail = function (m, el) { err.textContent = m; err.hidden = false; if (el) { el.parentNode.classList.add('bad'); try { el.focus({ preventScroll: true }); } catch (x) { el.focus(); } (el.closest('.field,.agree') || el).scrollIntoView({ block: 'center', behavior: 'smooth' }); } else if (!err.closest('.lp-foot')) err.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    f.addEventListener('input', function (e) { if (e.target.parentNode) e.target.parentNode.classList.remove('bad'); err.hidden = true; });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var g = function (n) { var el = f.elements[n]; return el ? (el.type === 'checkbox' ? el.checked : String(el.value).trim()) : ''; };
      if (g('website') && Date.now() - t0 < 4000) return; /* ô ẩn chặn máy tự điền; trình duyệt của người thật có khi tự điền ô này nên chỉ chặn khi gửi quá nhanh, máy chủ còn lọc thêm theo số lượt */
      var lpZ = f.closest('[data-lead-pop]'); if (lpZ && lpZ.leadTv && (lpZ.leadTv() || lpZ.leadSoon())) { zlOpen(btn, lpZ.zlMsg(true), null, lpZ.leadTv() ? 'Popup đăng ký, chưa chắc' : 'Popup đăng ký, hỏi lịch mở'); return; } /* Chưa chắc trong popup: sang Zalo, không cần để lại số */
      var phone = g('phone').replace(/[^\d+]/g, '').replace(/^(?:\+|00)?84(?=0?\d{9}$)0?/, '0');
      var lpE = f.closest('[data-lead-pop]'); if (lpE && lpE.leadNeedEx && lpE.leadNeedEx()) { var q1 = $('[data-lp-ex]', lpE); if (q1) q1.scrollIntoView({ block: 'center' }); return fail(lpE.leadTx.pickEx); } /* kỳ thi trước, rồi mới tới họ tên */
      if (g('name').length < 2) return fail(fx('errName', 'Bạn điền giúp trung tâm họ tên nhé.'), f.elements.name);
      if (!/^0\d{9}$/.test(phone) || /^0(\d)\1{8}$/.test(phone)) return fail(fx('errPhone', 'Số điện thoại chưa đúng. Số cần có 10 chữ số và bắt đầu bằng 0.'), f.elements.phone);
      if (!g('agree')) return fail(fx('errAgree', 'Bạn tích ô đồng ý để trung tâm liên hệ tư vấn nhé.'), f.elements.agree);
      var lp0 = f.closest('[data-lead-pop]');
      var lp = lp0, lc = lp && lp.leadCart ? lp.leadCart() : null, plan = lc ? lc.name + ' (' + (lc.own && !lc.eb ? 'trả phần chênh lệch' : String(Math.round(lc.price)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ') + (lc.eb && EB ? ', ' + EB.label : '') + (lc.code ? ', mã ' + lc.code : '') + ')' : '';
      var lpTv = lp && lp.leadTv ? lp.leadTv() : false, trig = lp ? (lp.lastBtn || '') : 'Form đăng ký @ ' + (f.dataset.src || 'cuối trang');
      var held = lc && lc.camp ? ' ' + lc.camp.name + ', gửi lúc ' + new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' }) : lc && lc.eb && EB ? ' ' + EB.label + ' giữ giá (gửi lúc ' + new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' }) + ').' : '';
      var owned = lp && lp.leadOwn && lp.leadOwn() ? ' Đã có khóa lẻ, muốn nâng lên Trọn bộ.' : '';
      var sig = [phone, plan, lpTv ? 'tv' : '', g('note'), g('student') ? 'hv' : ''].join('|');
      try { if (sessionStorage.getItem('itts-sent') === sig) return fail(lp ? lp.leadTx.sent : fx('sentAgain', 'Bạn gửi rồi, trung tâm sẽ sớm liên hệ.')); } catch (x) {}
      var data = Object.assign({ plan: plan, promo: lc && lc.code ? lc.code : '', kind: lp ? (lpTv ? ($('.lp-slim', lp) ? 'Tư vấn (form gọn)' : 'Tư vấn trước') : 'Đăng ký gói') : (f.dataset.src ? 'Form ' + f.dataset.src : 'Form cuối trang'), course: g('course'), name: g('name'), phone: phone, exam: g('exam'), goal: g('goal'), when: g('when'), note: (g('student') ? 'Đang là học viên The Tutors. ' : '') + (!lp && zlLast && zlLast().length ? zlSay(zlLast()).map(zlCap).join(' ') + ' ' : '') + (plan ? 'Muốn đăng ký: ' + plan + '.' + owned + held + ' ' : '') + (lp && lp.leadNote && lp.leadNote() ? 'Lộ trình đã chọn: ' + lp.leadNote() + ' ' : '') + g('note'), months: lc && lc.months ? lc.months + ' tháng' : '', price: lc ? (lc.own && !lc.eb ? 'Trả phần chênh lệch' : Math.round(lc.price)) : '', discount: lc ? [lc.eb && EB ? EB.label + ' (giảm ' + vndJ0(lc.base - lc.price - (lc.off || 0)) + ')' : '', lc.off ? 'Mã ' + lc.code + ' (giảm ' + vndJ0(lc.off) + ')' : ''].filter(Boolean).join(', ') : '', promoBad: lp && lp.leadCodeBad ? lp.leadCodeBad() : '', owned: lp && lp.leadOwn && lp.leadOwn() && lc ? 'Có' : '', student: g('student') ? 'Có' : '', timeVN: new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false }), page: location.pathname, button: trig, source: UTM.utm_source || UTM.ref || '', time: new Date().toISOString() }, UTM);
      var done = function (sel, real) {
        if (real) try { sessionStorage.setItem('itts-sent', sig); } catch (x) {} /* chỉ nhớ khi máy chủ đã nhận: gửi hỏng thì bấm gửi lại được */
        $$('.ld-done', f).forEach(function (d) { d.hidden = !d.matches(sel); });
        if (lpTv && lp.dataset.doneTv) { var dt = $('[data-ld=done-t]', f), dd = $('[data-ld=done]', f); if (dt) dt.textContent = lp.dataset.doneTv; if (dd && lp.dataset.doneTvText) dd.textContent = lp.dataset.doneTvText; }
        track(real ? 'lead' : 'tuvan', real ? (lp ? 'Popup đăng ký' : 'Form đăng ký') : 'Chép form sang Zalo');
      };
      var btnTx = function (t) { var sp = $('[data-lp-btn]', btn); if (sp) sp.textContent = t; else btn.lastChild.nodeValue = t; };
      data._ms = Date.now() - t0; /* chống máy tự điền: người thật cần vài giây để điền form */
      /* Chưa nối máy chủ hoặc máy chủ không trả lời: chép nội dung, hiện khung kèm nút mở Zalo (không tự nhảy sang Zalo) */
      var toZalo = function () {
        var ZW = data.when, LM = lp && lp.leadNote && lp.leadNote() && lp.zlPlan ? lp.zlPlan().slice(data.plan ? 1 : 0) : [], ex = data.exam && /^[A-Z]+$/.test(data.exam) ? data.exam + (data.goal ? ' ' + data.goal : '') : '';
        var msg = zlJoin([data.plan ? zx('zlBuy', { goi: lowF(data.plan) + owned.replace(/\.$/, '').replace(/^ /, '. ') + held.replace(/\.$/, '').replace(/^ /, '. ') }) : ex && !LM.length ? zx('zlWant', { dau: ex }) : LM.length ? '' : zx('zlNone'), data.promo ? '+' + zx('zlCode', { ma: data.promo }) : ''].concat(data.plan ? LM.filter(function (x) { return x.indexOf(zx('zlGoi', { goi: '' }).trim()) < 0; }) /* gói đã nói ở câu trên */ : LM, [ZW && !LM.length ? (/\d/.test(ZW) ? zm('zlWhenLp', { khi: lowF(ZW) }) : zm('zlWhenNo')) : '', zx('zlMe', { ten: data.name, sdt: phone })]), data.plan ? zx('zlBuyEnd') : '', g('note'));
        /* Chỉ báo "đã chép" khi chép được thật; chép không được thì mời bấm giữ đoạn tin để chép tay */
        var zt = $('.ld-zalo h3', f), copied = function (ok) { if (zt) zt.textContent = ok ? (zt.dataset.ok || zt.textContent) : (zt.dataset.no || 'Bạn chép đoạn tin dưới đây rồi dán vào Zalo nhé'); };
        if (zt && !zt.dataset.ok) zt.dataset.ok = zt.textContent;
        copied(false);
        try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg).then(function () { copied(true); }, function () { copied(false); }); } catch (x) { /* trình duyệt cũ */ }
        $('[data-ld=msg]', f).textContent = msg;
        done('.ld-zalo');
      };
      if (api) {
        btn.disabled = true; var btn0 = ($('[data-lp-btn]', btn) || btn.lastChild).textContent; btnTx(fx('sending', 'Đang gửi…'));
        /* Đang gửi: vòng xoay trong nút (như app), nút khóa lại; xong hoặc lỗi thì bỏ */
        btn.setAttribute('aria-busy', 'true'); var spn = document.createElement('i'); spn.className = 'spin'; spn.setAttribute('aria-hidden', 'true'); btn.insertBefore(spn, btn.firstChild);
        var unbusy = function () { btn.removeAttribute('aria-busy'); if (spn.parentNode) spn.parentNode.removeChild(spn); };
        var ok = function () { unbusy(); btnTx(btn0); done(':not(.ld-zalo)', true); };
        var bad = function (m) { unbusy(); btn.disabled = false; btnTx(btn0); fail(m || fx('sendFail', 'Tin chưa gửi được. Bạn thử lại, nhắn Zalo hoặc gọi hotline cho trung tâm nhé.')); };
        /* Máy chủ không trả lời (mạng, 5xx, quá 15 giây): chép nội dung và mở Zalo để không mất người đăng ký.
           Không còn gửi thẳng Google Sheet: đường dẫn Apps Script không đưa ra trang công khai (docs/bao-mat.md). */
        var toSheet = function () { unbusy(); btn.disabled = false; btnTx(btn0); toZalo(); };
        /* Máy chủ báo lỗi ô nhập (400, 429) thì hiện đúng lời máy chủ */
        var ctl = window.AbortController ? new AbortController() : null; if (ctl) setTimeout(function () { ctl.abort(); }, 15000);
        fetch(api, { method: 'POST', body: JSON.stringify(data), headers: { 'Content-Type': 'application/json' }, signal: ctl ? ctl.signal : undefined })
          .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j }; }); })
          .then(function (x) { if (x.s === 200 && x.j.ok) return ok(); if (x.s >= 400 && x.s < 500 && x.j.message && x.j.error !== 'busy') return bad(x.j.message); toSheet(); })
          .catch(toSheet);
        return;
      }
      toZalo();
    });
  });

  /* ---------- Early bird ----------
     Cùng quy tắc với A.early() của app: khung giờ chung start (giờ Việt Nam) + hours, ngoài khung thì không hiện gì.
     Đọc cấu hình đồng bộ sẵn trong trang, rồi đọc content-data.js đang chạy của app (bản admin vừa xuất bản) để bật/tắt theo ngay. */
  var ebEl = document.getElementById('eb-data'), ebRaw = ebEl ? JSON.parse(ebEl.textContent) : {};
  var ebStart = function (x) { var m = String(x || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?$/); return m ? Date.parse(m[1] + '-' + m[2] + '-' + m[3] + 'T' + ('0' + (m[4] || 0)).slice(-2) + ':' + (m[5] || '00') + ':00+07:00') : NaN; };
  var ebCalc = function (E) {
    if (!E || E.on === false) return null;
    var T = ebRaw.txt || {}, M = {}, k; for (k in E) M[k] = E[k]; for (k in T) M[k] = T[k]; E = M; /* chữ web thay chữ app */
    var t0 = ebStart(E.start), h = +E.hours, now = Date.now(); if (isNaN(t0) || !(h > 0)) return null;
    var end = t0 + h * 36e5; if (now < t0 || now >= end) return null;
    /* Ô giá để trống = giữ giá thường (không phải 0đ), đúng A.early() của app; cả hai trống = không có ưu đãi */
    var num = function (x) { if (x == null) return null; if (typeof x === 'number') return isNaN(x) ? null : Math.max(0, Math.round(x)); var d = String(x).replace(/[^\d]/g, ''); return d === '' ? null : +d; };
    var price = num(E.price), pf = num(E.priceFull), mp = 0; if (ebRaw.mo) { price = pf = null; mp = Math.min(50, Math.max(0, parseFloat((String(E.moPct == null ? '' : E.moPct).match(/\d+(?:[.,]\d+)?/) || ['0'])[0].replace(',', '.')) || 0)); /* đọc % như A.early() của app, có thể lẻ: 7,5 */ E.text = T.text || E.textMo || 'Gói tháng được giảm thêm {pt}%. Khi hết giờ, giá trở lại như cũ.'; E.btn = T.btn || E.btnMo || 'Chọn lộ trình'; if (!mp) return null; } else if (price == null && pf == null) return null; /* bán theo tháng: chỉ áp ưu đãi theo %, chưa đặt % thì không hiện gì */
    var ad = ebRaw.add || {}; if (price != null) price += ad.le || 0; if (pf != null) pf += ad.full || 0; /* trang kỳ thi có giá riêng */
    var gia = price != null ? vnd(price) : '', giatb = pf != null ? vnd(pf) : '';
    /* Ô nào trống thì bỏ vế câu nói về giá đó (giống A.ebDrop của app), không ghi "Khóa lẻ <giá thường>" như thể đang giảm */
    var drop = function (x, tok) { if (!tok || x.indexOf(tok) < 0) return x; var P = x.replace(/([,.;])\s+/g, '$1\u0001').split('\u0001'), has = function (p) { return p != null && p.indexOf(tok) >= 0; }, K = P.map(function (p, i) { return has(p) ? null : has(P[i + 1]) ? p.replace(/[,;]$/, '.') : p; }).filter(function (p) { return p != null; }); if (!K.length) return ''; var r = K.join(' ').replace(/[,;]$/, '.'); return r.charAt(0).toUpperCase() + r.slice(1); };
    var ed = new Date(end + 7 * 36e5), p2 = function (n) { return ('0' + n).slice(-2); }, until = p2(ed.getUTCHours()) + ':' + p2(ed.getUTCMinutes()) + ' ngày ' + p2(ed.getUTCDate()) + '/' + p2(ed.getUTCMonth() + 1); /* giờ Việt Nam */
    var fill = function (x) { return drop(drop(String(x || ''), price == null && '{gia}'), pf == null && '{giatb}').replace(/\{gia\}/g, gia).replace(/\{giatb\}/g, giatb).replace(/\{phantram\}|\{pt\}/g, String(mp).replace('.', ',')).replace(/\{gio\}/g, h); };
    return { end: end, moPct: mp, price: price, priceFull: pf, label: fill(E.label) || 'Early bird', title: fill(E.title), text: fill(E.text), btn: fill(E.btn) || 'Chọn khóa', short: fill(E.short), barBtn: fill(E.barBtn) || 'Nhận ưu đãi', hold: fill(E.hold), upNote: fill(E.upNote), start: t0, until: until, who: fill(E.who), whoLine: [fill(E.who), 'đến ' + until, ebRaw.txt && ebRaw.txt.launch].filter(Boolean).join(' · ') };
  };
  var ebFull0 = function () { return ebRaw.full || 0; };
  var ebFullm = function (base) { if (!EB || EB.priceFull == null || !ebFull0()) return null; return Math.max(0, base - (ebFull0() - EB.priceFull)); };
  var ebLeft = function (end) { var t = Math.max(0, Math.floor((end - Date.now()) / 1000)), d = Math.floor(t / 86400), p = function (n) { return ('0' + n).slice(-2); }, hms = p(Math.floor(t % 86400 / 3600)) + ':' + p(Math.floor(t % 3600 / 60)) + ':' + p(t % 60); return d ? d + ' ngày ' + hms : hms; };
  var ebTimer = null;
  document.addEventListener('click', function (e) { var x = e.target.closest && e.target.closest('[data-eb-x]'); if (!x || !EB) return; try { sessionStorage.setItem('itts-eb-x', String(EB.end)); } catch (y) {} x.closest('[data-eb-bar]').hidden = true; document.body.classList.remove('eb-on'); });
  var ebApply = function (E) {
    EB = E;
    var on = !!E;
    var ebX = false; try { ebX = on && sessionStorage.getItem('itts-eb-x') === String(E.end); } catch (x) {}
    $$('[data-eb]').forEach(function (el) { el.hidden = !on || (ebX && el.hasAttribute('data-eb-bar')); });
    document.body.classList.toggle('eb-on', on && !ebX);
    $$('.eb-plan,.eb-go').forEach(function (el) { el.hidden = !on; });
    $$('[data-eb-sub]').forEach(function (el) { el.hidden = on; });
    $$('[data-eb-off]').forEach(function (el) { el.hidden = on; });
    $$('[data-eb-on]').forEach(function (el) { el.hidden = !on; });
    /* "Học phí từ …/tháng" ở đầu trang: trong giờ Early bird đổi thành câu ưu đãi ngắn */
    $$('a[href="#hoc-phi"]').forEach(function (a) { if (a.closest('.nav,.jump,nav')) return; if (a.dataset.pm == null) { if (!/\/tháng|mỗi tháng|một khóa/.test(a.textContent)) return; a.dataset.pm = a.textContent; } a.textContent = on ? E.label + ': ' + (E.short || '') : a.dataset.pm; }); /* giá theo tháng không còn đúng khi đang 0đ */
    $$('[data-eb-alt]').forEach(function (el) { var best = !!el.closest('.best'); el.classList.toggle('b-f', !on && best); el.classList.toggle('b-r', !on && !best); el.classList.toggle('b-o', on); });
    $$('[data-eb-price]').forEach(function (el) {
      var full = +el.getAttribute('data-eb-price'), kd = el.getAttribute('data-eb-kind'), mn = +el.dataset.moN, mq = kd === 'mo' && mn && window.App && App.goalMonthPrice ? App.goalMonthPrice(App.GOAL, mn, el.dataset.moEx) : null, v = mq ? moPr(mq) : on ? (kd === 'mo' ? ebMo(full) : kd === 'full' ? E.priceFull : kd === 'fullm' ? ebFullm(full) : E.price == null ? null : E.price + (+el.getAttribute('data-eb-add') || 0)) : null;
      if (el.dataset.per == null) el.dataset.per = (el.querySelector('small') || {}).textContent || '';
      var per = el.dataset.per ? ' <small>' + el.dataset.per + '</small>' : '';
      el.innerHTML = v != null && v < full ? '<s>' + vnd(full) + '</s> ' + vnd(v) + per : vnd(full) + per;
    });
    $$('.plan').forEach(function (pl) { var pr = $('[data-eb-price]', pl), ep = $('.eb-plan', pl); if (ep) ep.hidden = !(pr && $('s', pr)); });
    campBars(); clearInterval(ebTimer);
    if (!on) { document.dispatchEvent(new Event('itts-eb')); return; }
    $$('[data-eb-f]').forEach(function (el) { el.textContent = E[el.getAttribute('data-eb-f')] || ''; });
    var tick = function () {
      if (Date.now() >= E.end) { ebApply(null); return; }
      $$('[data-eb-cd]').forEach(function (b) { b.textContent = ebLeft(E.end); });
    };
    tick(); ebTimer = setInterval(tick, 1000);
    document.dispatchEvent(new Event('itts-eb'));
  };
  ebApply(ebCalc(ebRaw.cfg));
  /* Thanh Early bird chỉ trượt lên khi đã cuộn qua màn đầu (đầu trang đã có dòng Early bird), cuộn về đầu thì lặn xuống */
  var ebShow = function () { document.body.classList.toggle('eb-show', window.scrollY > window.innerHeight * 0.7);
    /* Nút nổi Tư vấn cũng chờ người xem cuộn xuống (đầu trang đã có nút Đăng ký tư vấn), để lúc vừa mở trang không đè chữ ở màn đầu */
    document.body.classList.toggle('fab-show', window.scrollY > window.innerHeight * 0.4); };
  window.addEventListener('scroll', ebShow, { passive: true }); ebShow();
  /* Nút nổi không được che chỗ bấm: khi dưới nút có ô bấm, nút, ô nhập, khung Học thử hay form thì nút tạm ẩn (.fab-tuck), cuộn qua là hiện lại.
     Dò theo hình học (elementsFromPoint) nên đúng cho mọi khối, cả khối thêm sau này. */
  var fabEl = $('[data-fab]'), fabBtn = fabEl && $('.fab-btn', fabEl), fabRaf = 0, fabT = 0;
  var FAB_HIT = 'a[href], button, input, select, textarea, label, video, [data-game], form, .tile, .opt, .sh-seg, .demo-tabs';
  var fabSet = function (hit) {
    /* Ẩn ngay khi đè lên chỗ bấm; chỉ hiện lại khi đã 300ms không đè gì, để không chớp tắt khi cuộn qua nhiều link */
    clearTimeout(fabT);
    if (hit) document.body.classList.add('fab-tuck'); else fabT = setTimeout(function () { document.body.classList.remove('fab-tuck'); }, 300);
  };
  var fabAvoid = function () {
    fabRaf = 0;
    if (!fabBtn || fabEl.classList.contains('open') || !document.body.classList.contains('fab-show') || fabEl.contains(document.activeElement)) { clearTimeout(fabT); document.body.classList.remove('fab-tuck'); return; }
    var ae = document.activeElement; if (ae && ae.matches && ae.matches('input, textarea, select') && !ae.closest('[data-fab]')) { fabSet(true); return; } /* đang gõ (bàn phím điện thoại mở) thì cứ ẩn */
    var r = fabBtn.getBoundingClientRect(), pts = [[r.left + 6, r.top + 6], [r.right - 6, r.top + 6], [r.left + 6, r.bottom - 6], [r.left + r.width / 2, r.top + r.height / 2]], hit = false;
    pts.forEach(function (q) { if (hit) return; (document.elementsFromPoint(q[0], q[1]) || []).some(function (el) {
      if (el.closest('[data-fab]')) return false;
      var t = el.closest(FAB_HIT);
      /* Điện thoại: không đè lên chữ đang đọc */
      if (!t && innerWidth < 761) { var tx = el.closest('p, li, h1, h2, h3, h4, dt, dd, td, small, b, span'); if (tx && tx.textContent.trim()) { var g = document.createRange(); g.selectNodeContents(tx); if ([].some.call(g.getClientRects(), function (c) { return c.right > r.left && c.left < r.right && c.bottom > r.top && c.top < r.bottom; })) hit = true; } }
      if (t) {
        var b = t.getBoundingClientRect();
        /* Link chữ trong đoạn văn và thẻ lớn cả khối là link (thẻ kỳ thi...) thì che một góc không sao; chỉ tránh nút, ô nhỏ, khung Học thử, form */
        var inText = t.matches('a') && !t.classList.contains('btn') && t.parentElement && t.parentElement.matches('p, li, span');
        if (t.matches('[data-game], form, input, select, textarea, video') || (!inText && (b.width < innerWidth * 0.7 || b.height < 120))) hit = true;
      }
      return true;
    }); });
    fabSet(hit);
  };
  var fabQ = function () { if (!fabRaf) fabRaf = requestAnimationFrame(fabAvoid); };
  window.addEventListener('scroll', fabQ, { passive: true }); window.addEventListener('resize', fabQ);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', fabQ);
  document.addEventListener('focusin', fabQ); document.addEventListener('focusout', function () { setTimeout(fabQ, 50); });
  document.addEventListener('click', function () { setTimeout(fabQ, 50); }); fabQ();
  /* Chờ trang tải xong mới đọc bản đang chạy của app, không làm chậm lần mở trang */
  if (ebRaw.app) window.addEventListener('load', function () {
    var sc = document.createElement('script'); sc.async = true; sc.src = ebRaw.app + 'content-data.js?t=' + Math.floor(Date.now() / 3e5);
    sc.onload = function () { var DP = window.ITTS_CONTENT && window.ITTS_CONTENT.DISPLAY; if (DP && DP.uiZoom != null && window.ITTS_ZOOM) window.ITTS_ZOOM(DP.uiZoom); /* cỡ hiển thị đang chạy của app */ var CC = window.ITTS_CONTENT && window.ITTS_CONTENT.CAMPS; if (Array.isArray(CC) && window.App) { App.CAMPS = CC; ebApply(EB); } /* chiến dịch admin vừa xuất bản */ var X = window.ITTS_CONTENT && window.ITTS_CONTENT.EARLY; if (X) { var M = {}, k; for (k in (ebRaw.cfg || {})) M[k] = ebRaw.cfg[k]; for (k in X) if (X[k] != null) M[k] = X[k]; ebApply(ebCalc(M)); } };
    document.head.appendChild(sc);
  });

  /* Giữ utm_* của quảng cáo khi mở app */
  var q = new URLSearchParams(location.search), utm = [];
  q.forEach(function (v, k) { if (/^utm_|^gclid$|^fbclid$|^ttclid$/.test(k)) utm.push(encodeURIComponent(k) + '=' + encodeURIComponent(v)); });
  if (utm.length) $$('a[data-track=app]').forEach(function (a) {
    var u = a.getAttribute('href'), i = u.indexOf('#'), base = i < 0 ? u : u.slice(0, i), hash = i < 0 ? '' : u.slice(i);
    a.setAttribute('href', base + (base.indexOf('?') < 0 ? '?' : '&') + utm.join('&') + hash);
  });

  /* Đang chọn lộ trình mà bấm sang app: mang theo câu đã trả lời, app không hỏi lại (app đọc ở cuối src/js/views/guest.js) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-track=app]'), b = $('[data-planner]'), q = a && b && b._app && b._app(); if (!q) return;
    try { var u = new URL(a.href); u.searchParams.delete('nhip'); Object.keys(q).forEach(function (k) { if (q[k] !== '') u.searchParams.set(k, q[k]); }); a.href = u.href; } catch (x) { /* */ }
  }, true);
  /* Ghi sự kiện khi bấm liên hệ / mở app (chỉ chạy khi đã gắn mã đo lường trong src/noi-dung.json) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-track]'); if (!a) return;
    var kind = a.dataset.track; if (kind === 'zalo' && e.defaultPrevented) return; /* mới mở khung tóm tắt, chưa sang Zalo */
    track(kind, a.hasAttribute('data-zl-go') && zlHow ? zlHow : a.dataset.m || { zalo: 'Nhắn Zalo', call: 'Gọi hotline', app: 'Mở app', plan: 'Gửi lộ trình' }[kind] || kind);
  });

  /* Bánh răng trên thanh đầu trang mở menu: "Vào trang quản trị" hoặc "Sửa trực tiếp trên giao diện"
     (mở Quản trị web với trang này lớn bên phải, bấm chữ hay ảnh trên trang là tới đúng ô sửa).
     ?hl=<chữ> (nút "Xem trên web" trong Quản trị web): tô sáng và cuộn tới chỗ hiện chữ đó. */
  /* Bánh răng Quản trị web chỉ hiện với người đang đăng nhập Quản trị web trên máy này (cookie phiên còn hạn); khách không thấy.
     Trang không chứa đường dẫn trang quản trị (đường dẫn bí mật): máy đã vào quản trị tự nhớ đường dẫn (localStorage itts-web-admin). */
  (function () {
    var ap = ''; try { ap = localStorage.getItem('itts-web-admin') || ''; } catch (e) { /* chế độ riêng tư */ }
    if (!/^\/[a-z0-9-]+\/$/.test(ap) || !$$('.nav-gear').length || !window.fetch) return;
    /* Máy chủ trả kèm địa chỉ hiện tại (Quản trị có thể vừa đổi): dùng địa chỉ đó và nhớ lại. Hết phiên thì chỉ ẩn bánh răng,
       vẫn giữ địa chỉ đã nhớ để lần sau đăng nhập lại từ đó. */
    fetch('/api/me', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.user) return;
      if (j.adminPath && /^[a-z0-9-]+$/.test(j.adminPath)) { ap = '/' + j.adminPath + '/'; try { localStorage.setItem('itts-web-admin', ap); } catch (e) { /* */ } }
      $$('.nav-gear').forEach(function (g) { $$('a[data-adm]', g).forEach(function (a) { a.href = ap + a.getAttribute('data-adm'); }); g.classList.add('on'); });
    }).catch(function () { /* mạng lỗi: không hiện */ });
  })();
  document.addEventListener('click', function (e) { $$('.nav-gear[open]').forEach(function (d) { if (!d.contains(e.target) || e.target.closest('a')) d.open = false; }); });
  var hl = q.get('hl');
  if (hl) {
    var nz = function (t) { return String(t || '').toLowerCase().replace(/[*_`]+/g, ' ').replace(/\s+/g, ' ').trim(); };
    var n = nz(hl.split(/\{[\w.]+\}/).sort(function (a, b) { return b.length - a.length; })[0]).slice(0, 70), best = null, bl = 1e9;
    if (n.length >= 2) $$('body *').forEach(function (x) { if (x.closest('script,style,svg')) return; var tx = nz(x.textContent); if (tx.length >= n.length && tx.indexOf(n) >= 0 && tx.length < bl && x.getClientRects().length) { best = x; bl = tx.length; } });
    if (best) { var d = best.closest('details'); if (d) d.open = true; best.classList.add('wb-hl'); setTimeout(function () { best.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 300); setTimeout(function () { best.classList.remove('wb-hl'); }, 7000); }
  }
})();

/* ---------- Thanh đồng ý cookie (render.js ckBar; Consent Mode mặc định từ chối ở <head>) ---------- */
(function () {
  var bar = document.querySelector('[data-ck-bar]'); if (!bar) return;
  var get = function () { try { return localStorage.getItem('itts-ck') || ''; } catch (e) { return ''; } };
  var show = function (on) { bar.hidden = !on; };
  /* Điện thoại: thanh này che màn đầu (nút, form của landing), nên chỉ hỏi cookie sau khi đã cuộn (chưa hỏi thì vẫn đang từ chối) */
  if (!get()) {
    if (innerWidth < 761) {
      var late = function () { if (scrollY > innerHeight * .9) { window.removeEventListener('scroll', late); if (!get()) show(true); } };
      window.addEventListener('scroll', late, { passive: true });
    } else show(true);
  }
  bar.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-ck]'); if (!b) return;
    var y = b.getAttribute('data-ck') === 'y', g = y ? 'granted' : 'denied';
    try { localStorage.setItem('itts-ck', y ? 'y' : 'n'); } catch (er) { /* chế độ ẩn danh: chỉ áp cho lần xem này */ }
    window.ITTS_CK = y ? 'y' : 'n';
    if (window.gtag) window.gtag('consent', 'update', { analytics_storage: g, ad_storage: g, ad_user_data: g, ad_personalization: g });
    show(false);
  });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-ck-open]')) show(true); });
  /* Cột trái của bộ tính lộ trình dính theo khi cuộn (site.css, "Cân khối hai cột"): cột vừa màn thì nằm dưới menu,
     cột cao hơn màn thì trượt tới khi lộ đáy rồi mới dính, để không nút nào bị cắt */
  (function () {
    var cot = document.querySelector('.pl-in'), top = document.querySelector('.top');
    if (!cot) return;
    var dat = function () {
      var r = cot.getBoundingClientRect().height, z = r / (cot.offsetHeight || 1) || 1, menu = top ? top.getBoundingClientRect().height : 0;
      cot.style.setProperty('--dinh', Math.round(Math.min(menu + 14, window.innerHeight - r - 12) / z) + 'px');
    };
    dat(); window.addEventListener('resize', dat);
    if (window.ResizeObserver) { var o = new ResizeObserver(dat); o.observe(cot); if (top) o.observe(top); }
  })();
})();
