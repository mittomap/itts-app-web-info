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
  var EB = null; /* Early bird đang chạy (xem phần Early bird bên dưới) */
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var track = function (kind, label) {
    try {
      if (window.gtag) {
        gtag('event', kind === 'app' ? 'select_content' : 'generate_lead', { method: label, page_path: location.pathname });
        if (kind !== 'app' && window.ITTS_ADS_LEAD) gtag('event', 'conversion', { send_to: window.ITTS_ADS_LEAD });
      }
      if (window.fbq) fbq('track', kind === 'app' ? 'ViewContent' : kind === 'lead' ? 'Lead' : 'Contact', { content_name: label });
      if (window.ttq) ttq.track(kind === 'app' ? 'ViewContent' : kind === 'lead' ? 'SubmitForm' : 'Contact', { content_name: label });
    } catch (err) { /* không chặn thao tác */ }
  };

  /* Thanh trên cùng có viền khi cuộn */
  var top = document.getElementById('top');
  var onScroll = function () { if (top) top.classList.toggle('sc', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Đóng menu điện thoại khi chọn mục */
  $$('.mnav a').forEach(function (a) { a.addEventListener('click', function () { a.closest('details').open = false; }); });

  /* ---------- Bé đồng hành ---------- */
  var dataEl = document.getElementById('bd-data');
  var BD = dataEl ? JSON.parse(dataEl.textContent) : null;
  var DEFB = html.getAttribute('data-bd-def') || 'cam'; /* bé mặc định: quản trị web › Bé và giao diện */
  var cur = function () { return (BD && BD[html.dataset.bd]) ? html.dataset.bd : DEFB; };
  var pick = function (L, i) { L = L || []; return String(L.length ? L[(i == null ? Math.floor(Math.random() * L.length) : i) % L.length] : '').replace('{n}', '4'); };
  var line = function (k, i) { var b = BD && BD[cur()]; if (!b) return ''; return pick((b.lines || {})[k] || [b[k] || b.hi], i); };
  var artOf = function (mood) { var b = BD && BD[cur()]; return b ? (b.arts[mood] || b.arts.hi) : ''; };
  var swapArt = function (svg, mood) { var t = document.createElement('div'); t.innerHTML = artOf(mood || svg.getAttribute('data-mood') || 'hi'); if (t.firstChild) svg.replaceWith(t.firstChild); };
  var setBuddy = function (id, save) {
    if (!BD || !BD[id]) return;
    html.dataset.bd = id;
    if (save && !html.hasAttribute('data-bd-nosave')) { try { localStorage.setItem('itts-web-bd', id); } catch (e) { /* chế độ riêng tư */ } }
    var b = BD[id];
    $$('[data-buddy]').forEach(function (box) {
      $$('.sh-seg button', box).forEach(function (x) { x.setAttribute('aria-checked', String(x.dataset.bd === id)); });
      var big = $('.big', box); if (big) big.innerHTML = save ? b.arts.win : b.arts.hi;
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

  /* ---------- Hiện dần, số đếm, clip tự chạy ---------- */
  var count = function (el) {
    var to = +el.dataset.count; if (calm || !to) return;
    var t0 = null, step = function (t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 900); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    el.textContent = '0'; requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return; e.target.classList.add('in'); $$('[data-count]', e.target).forEach(count); io.unobserve(e.target); });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.rv').forEach(function (el) { io.observe(el); });
  } else { $$('.rv').forEach(function (el) { el.classList.add('in'); }); }

  var clips = $$('video[data-clip]');
  var playable = function (v) { return !v.closest('[hidden]') && v.offsetWidth > 0; };
  var play = function (v) { if (calm || !playable(v)) return; v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; }); };
  if (calm) clips.forEach(function (v) { v.controls = true; v.loop = false; });
  if ('IntersectionObserver' in window) {
    var vo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var v = e.target; v._seen = e.isIntersecting; if (e.isIntersecting) play(v); else v.pause(); });
    }, { threshold: 0.35 });
    clips.forEach(function (v) { vo.observe(v); });
  }

  /* ---------- Xem app chạy: tab đổi clip, xem hết một clip tự sang tab sau ---------- */
  $$('[data-demo]').forEach(function (box) {
    var tabs = $$('[data-tab]', box), auto = true;
    var show = function (k, byUser) {
      if (byUser) auto = false;
      tabs.forEach(function (t) { var on = t.dataset.tab === k; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; t.style.setProperty('--p', '0%'); });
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

  /* ---------- Chơi thử: một phần học mini như trong app ----------
     Lật thẻ (đã nhớ = đúng), chọn đáp án, đúng sai. Đúng: +XP, liền 3 câu lên combo (+XP thưởng). Sai: mất 1 tim, bé giải thích.
     Điểm XP mỗi câu, thưởng combo, số tim lấy đúng quy tắc của app (admin app › Quy tắc học & điểm XP). */
  $$('[data-game]').forEach(function (box) {
    var sets = $$('.gm-set', box), qs = [], fb = $('.gm-fb', box), end = $('.gm-end', box), out = $('.gm-out', box), bar = $('.gm-bar', box);
    var xpR = +box.dataset.xpR || 10, xpC = +box.dataset.xpC || 5, H0 = +box.dataset.hearts || 5;
    var xpEl = $('[data-xp]', box), hEl = $('[data-hearts]', box), comboEl = $('.gm-combo', box), again = $('[data-again]', box);
    /* Mỗi lượt chơi một bộ câu; chơi lại là sang bộ kế tiếp. Mỗi máy chơi tối đa data-max lượt (đếm khi trả lời câu đầu của bộ). */
    var MAX = +box.dataset.max || 5, LIM = !box.hasAttribute('data-nolimit'), KEY = 'itts-web-game';
    var mem = { plays: 0, next: 0 };
    try { mem = Object.assign(mem, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
    var save = function () { if (LIM) try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} };
    var left = function () { return LIM ? Math.max(0, MAX - mem.plays) : MAX; };
    var st, cur = 0, started = false;
    var pop = function (el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };
    var outView = function () {
      [$('.gm-body', box), $('.gm-top', box), $('.gm-pick', box), fb, end, comboEl].forEach(function (el) { el.hidden = true; });
      out.hidden = false;
    };
    var useSet = function (n) {
      cur = n % sets.length;
      sets.forEach(function (x, k) { x.hidden = k !== cur; });
      $$('[data-pick]', box).forEach(function (b) { b.setAttribute('aria-checked', String(+b.dataset.pick === cur)); });
      qs = $$('.gm-q', sets[cur]);
      qs.forEach(function (q) { $$('.opt', q).forEach(function (x) { x.disabled = false; x.classList.remove('good', 'bad'); }); var c = $('.gm-card', q); if (c) { c.classList.remove('on'); c.setAttribute('aria-label', 'Lật thẻ'); } });
      bar.setAttribute('aria-valuemax', qs.length);
      st = { i: 0, xp: 0, streak: 0, best: 0, hearts: H0, right: 0 }; started = false;
      xpEl.textContent = '0'; hEl.textContent = H0; comboEl.hidden = true;
    };
    var progress = function () { var n = Math.min(st.i, qs.length); bar.firstElementChild.style.width = (n / qs.length * 100) + '%'; bar.setAttribute('aria-valuenow', n); };
    var show = function (i) {
      qs.forEach(function (q, k) { q.hidden = k !== i; });
      fb.hidden = true; fb.className = 'gm-fb'; out.hidden = true; end.hidden = i < qs.length; $('.gm-body', box).hidden = i >= qs.length; $('.gm-top', box).hidden = i >= qs.length;
      progress();
      if (i >= qs.length) {
        $('[data-end=xp]', end).textContent = st.xp; $('[data-end=combo]', end).textContent = st.best; $('[data-end=hearts]', end).textContent = st.hearts;
        var svg = $('svg.mascot', end); if (svg) swapArt(svg, st.right >= qs.length - 1 ? 'win' : 'ok');
        comboEl.hidden = true;
        var L = left(), sp = $('span', again);
        again.hidden = LIM && L <= 0;
        var last = $('.gm-last', end); if (last) last.hidden = !(LIM && L <= 0);
        if (sp) sp.textContent = (again.dataset.tpl || '').replace(/\{left\}/g, L);
        track('try', 'Chơi thử xong ' + st.right + '/' + qs.length);
      }
    };
    var say = function (ok, extra) {
      var mood = ok ? (st.streak >= 3 ? 'combo' : 'ok') : 'sad';
      var svg = $('.say svg.mascot', fb); if (svg) swapArt(svg, mood);
      var t = BD ? (ok ? (st.streak >= 3 ? line('combo') : line('ok')) : line('no')) : '';
      $('[data-say]', fb).innerHTML = '';
      $('[data-say]', fb).appendChild(document.createTextNode(t ? t + (/[.!?…]$/.test(t) ? ' ' : '. ') : ''));
      if (extra) { var w = document.createElement('span'); w.innerHTML = extra; $('[data-say]', fb).appendChild(w); }
      fb.className = 'gm-fb ' + (ok ? 'ok' : 'no'); fb.hidden = false;
      var nx = $('[data-next]', fb); nx.focus({ preventScroll: true });
    };
    var answer = function (ok, q) {
      if (!started) { started = true; mem.plays++; mem.next = cur + 1; save(); var pb = $('[data-pick="' + cur + '"]', box); if (pb) pb.classList.add('done'); track('try', 'Bắt đầu chơi thử, lượt ' + mem.plays); }
      if (ok) {
        st.right++; st.streak++; st.best = Math.max(st.best, st.streak);
        st.xp += xpR + (st.streak >= 3 ? xpC : 0); xpEl.textContent = st.xp; pop(xpEl.parentNode);
        if (st.streak >= 3) { $('[data-combo]', comboEl).textContent = st.streak; comboEl.hidden = false; pop(comboEl); }
      } else {
        st.streak = 0; comboEl.hidden = true; st.hearts = Math.max(0, st.hearts - 1); hEl.textContent = st.hearts; pop(hEl.parentNode);
      }
      st.i++; progress();
      var why = $('.gm-why', q);
      say(ok, why ? why.innerHTML : '');
    };
    $$('.gm-q', box).forEach(function (q) {
      var t = q.dataset.t;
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
          answer(ok, q);
        });
      });
    });
    $('[data-next]', fb).addEventListener('click', function () { show(st.i); var f = qs[st.i] && $('.opt,.gm-card', qs[st.i]); if (f) f.focus({ preventScroll: true }); });
    again.addEventListener('click', function () {
      if (LIM && left() <= 0) { outView(); track('try', 'Hết lượt chơi thử'); return; }
      useSet(cur + 1); show(0);
      var f = $('.opt,.gm-card', qs[0]); if (f) f.focus({ preventScroll: true });
    });
    /* Người xem tự chọn bộ câu muốn chơi; đang chơi dở mà đổi bộ thì lượt đó vẫn tính */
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

  /* ---------- Lập lộ trình thử ---------- */
  var LV = { '0': 0, A2: 1, B1: 2, B2: 3 };
  $$('[data-planner]').forEach(function (box) {
    var P = JSON.parse($('[data-plan-data]', box).textContent);
    var st = { ex: box.dataset.ex || 'VSTEP', now: 'A2', goal: 'B1' };
    var out = function (k) { return $('[data-pl=' + k + ']', box); };
    var date = $('[data-k=date]', box);
    var d0 = new Date(); date.min = d0.toISOString().slice(0, 10);
    var path = function () {
      var L = P.courses.filter(function (c) { return c.exam === st.ex; });
      var by = function (id) { return L.filter(function (c) { return c.id === id; })[0]; };
      var main = L.filter(function (c) { return /^[AB][12]$/.test(c.target) && !/ft$|ld$/.test(c.id); });
      var from = LV[st.now], to = LV[st.goal];
      var pick = main.filter(function (c) { var t = LV[c.target]; return t > from && t <= to; });
      if (!pick.length) {
        /* Đã ở bậc cần đạt: VSTEP luyện đề cấp tốc, APTIS B1 rút gọn, nếu không có thì khóa bậc mục tiêu */
        var fast = by(st.ex.toLowerCase() + (st.ex === 'VSTEP' ? '-ld' : '-b1ft'));
        if (fast && (st.ex === 'VSTEP' || st.goal === 'B1')) pick = [fast];
        else pick = main.filter(function (c) { return c.target === st.goal; });
      }
      return pick;
    };
    var calc = function () {
      var pk = path(), min = +$('[data-k=min]', box).value, days = +$('[data-k=days]', box).value;
      var sessions = pk.reduce(function (s, c) { return s + c.sessions; }, 0);
      var total = pk.reduce(function (s, c) { return s + c.sessions * c.mins; }, 0);
      var perWeek = min * days, weeks = Math.ceil(total / perWeek);
      out('path').innerHTML = pk.map(function (c, i) { return '<li>' + (i ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>' : '') + '<span class="tag ac">' + c.name + '</span></li>'; }).join('');
      out('sessions').textContent = sessions; out('weeks').textContent = weeks;
      var left = null, v = out('verdict'), ic, msg, cls;
      if (date.value) { left = Math.floor((new Date(date.value + 'T00:00:00') - new Date(d0.toDateString())) / 864e5 / 7 * 10) / 10; }
      out('left').textContent = left == null ? '–' : Math.max(0, Math.floor(left));
      /* Mỗi khóa là một gói riêng: chọn gói ngắn nhất đủ thời gian học khóa dài nhất trên lộ trình */
      var months = Math.max.apply(null, pk.map(function (c) { return Math.ceil(c.sessions * c.mins / perWeek / 4.3); }));
      var plans = P.plans.slice().sort(function (a, b) { return a.months - b.months; });
      var plan = plans.filter(function (p) { return p.months >= months; })[0] || plans[plans.length - 1];
      var ebp = plan && EB && EB.price < plan.price ? EB.price : null; /* Early bird đang chạy thì tính theo giá ưu đãi */
      var cost = plan ? pk.length + ' khóa × ' + (ebp != null ? vnd(ebp) + ' (' + EB.label + ', giá thường ' + vnd(plan.price) + ')' : vnd(plan.price) + ' (' + plan.name.replace(/^App Tự học /, 'gói ') + ')') : '';
      if (left == null) { cls = 'mid'; msg = 'Với nhịp ' + min + ' phút × ' + days + ' ngày mỗi tuần, học hết khoảng ' + weeks + ' tuần. Nhập ngày thi để biết có kịp không.'; }
      else if (left <= 0) { cls = 'no'; msg = 'Ngày thi đã qua hoặc là hôm nay. Chọn lại ngày thi nhé.'; }
      else if (weeks <= left * 0.85) { cls = 'ok'; msg = 'Kịp, còn dư khoảng ' + Math.floor(left - weeks) + ' tuần để luyện đề và thi thử.'; }
      else if (weeks <= left) { cls = 'mid'; msg = 'Vừa kịp, gần như không có tuần dự phòng. Nên tăng thời gian học mỗi ngày nếu được.'; }
      else { var need = Math.ceil(total / (left * days) / 5) * 5; cls = 'no'; msg = 'Chưa kịp với nhịp này. Cần khoảng ' + need + ' phút mỗi ngày (' + days + ' ngày/tuần), hoặc ưu tiên phần thi và đề luyện.'; }
      v.className = 'pl-verdict ' + cls; v.hidden = false; v.textContent = msg + (cost ? ' Học phí tham khảo: ' + cost + '.' : '');
      var say = out('say');
      say.textContent = cls === 'ok' ? line('ok') + ' Lộ trình này ổn áp đó!' : cls === 'no' ? 'Hơi gấp rồi, nhưng chia nhỏ mỗi ngày thì vẫn có cách. Nhờ tư vấn viên xem giúp nha.' : 'Học đều mỗi ngày một buổi ngắn là về đích. Vào app nhập ngày thi để có lịch chi tiết.';
      var svg = $('.pl-say svg.mascot', box); if (svg && BD) swapArt(svg, cls === 'ok' ? 'win' : cls === 'no' ? 'think' : 'ok');
      box._sum = 'Kỳ thi ' + st.ex + ', trình độ ' + (st.now === '0' ? 'mới bắt đầu' : st.now) + ', cần ' + st.goal + (date.value ? ', thi ngày ' + date.value.split('-').reverse().join('/') : '') + '. Lộ trình gợi ý: ' + pk.map(function (c) { return c.name; }).join(' → ') + ' (' + sessions + ' buổi, học ' + min + ' phút × ' + days + ' ngày/tuần ≈ ' + weeks + ' tuần).';
    };
    $$('.sh-seg button', box).forEach(function (b) {
      b.addEventListener('click', function () {
        st[b.dataset.k] = b.dataset.v;
        $$('[data-k=' + b.dataset.k + ']', box).forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); });
        calc();
      });
    });
    $$('input,select', box).forEach(function (el) { el.addEventListener('change', calc); el.addEventListener('input', calc); });
    out('cta').addEventListener('click', function () {
      /* Gửi lộ trình: điền sẵn vào popup đăng ký (mở tại chỗ). Không có popup thì điền form cuối trang như cũ. */
      var pop = $('[data-lead-pop] [data-lead]'), f = pop || $('[data-lead]'); if (!f) return;
      var ex = f.querySelector('[name=exam]'), g = f.querySelector('[name=goal]'), n = f.querySelector('[name=note]');
      if (ex) ex.value = st.ex; if (g) g.value = st.goal; if (n && box._sum) n.value = box._sum;
      if (!pop) setTimeout(function () { var nm = f.querySelector('[name=name]'); if (nm) nm.focus({ preventScroll: true }); }, 500);
    });
    calc();
    document.addEventListener('itts-eb', calc); /* Early bird bật/tắt thì tính lại học phí */
  });

  /* ---------- Quy đổi điểm VSTEP (trung bình 4 kỹ năng, làm tròn 0,5) ---------- */
  $$('[data-score-calc]').forEach(function (box) {
    var ins = $$('[data-sk]', box), rows = $$('.sc-tab tbody tr', box);
    var bands = rows.map(function (r) { var m = String(r.dataset.band).replace(',', '.').match(/\d+(\.\d+)?/); return { min: m ? +m[0] : NaN, lv: r.dataset.lv, r: r, below: /dưới/i.test(r.dataset.band) }; });
    var calc = function () {
      var v = ins.map(function (i) { var x = parseFloat(String(i.value).replace(',', '.')); var bad = i.value !== '' && (isNaN(x) || x < 0 || x > 10); i.parentNode.classList.toggle('bad', bad); return bad ? NaN : x; });
      var ok = v.every(function (x) { return !isNaN(x); });
      rows.forEach(function (r) { r.classList.remove('on'); });
      if (!ok) { $('[data-sc=avg]', box).textContent = '–'; $('[data-sc=lv]', box).textContent = 'Nhập điểm 4 kỹ năng'; $('[data-sc=note]', box).textContent = ''; return; }
      var avg = Math.round(v.reduce(function (s, x) { return s + x; }, 0) / 4 * 2) / 2;
      var hit = bands.filter(function (b) { return !b.below && !isNaN(b.min) && avg >= b.min; }).sort(function (a, b) { return b.min - a.min; })[0];
      var row = hit ? hit.r : (bands.filter(function (b) { return b.below; })[0] || {}).r;
      if (row) row.classList.add('on');
      $('[data-sc=avg]', box).textContent = avg.toFixed(1).replace('.', ',');
      $('[data-sc=lv]', box).textContent = hit ? 'Bậc ' + hit.lv : (row ? row.cells[2].textContent : 'Chưa đạt');
      var next = bands.filter(function (b) { return !b.below && b.min > avg; }).sort(function (a, b) { return a.min - b.min; })[0];
      $('[data-sc=note]', box).textContent = next ? 'Thiếu ' + String(next.min - avg).replace('.', ',') + ' điểm trung bình nữa là lên ' + next.lv + '.' : 'Đã ở bậc cao nhất của bảng.';
    };
    ins.forEach(function (i) { i.addEventListener('input', calc); });
  });

  /* ---------- Popup đăng ký ----------
     Nút có data-pop mở popup tại chỗ (data-pop="12" chọn sẵn gói 12 tháng). Không có JavaScript thì nút vẫn mở Zalo như link thường. */
  var popEl = $('[data-lead-pop]');
  if (popEl) {
    var popPrev = null, popF = $('[data-lead]', popEl);
    /* Cùng logic hộp mua gói của app: 1 mục đang chọn (tư vấn / gói app / Mentor / module), dòng tóm tắt + giá ngay trên nút gửi */
    var lpTab = 'tv', lpMM = 's', modOff = (+popEl.dataset.modOff || 0) / 100;
    var vndJ = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ'; };
    var mmLists = function () { return $$('[data-lp-mm-list]', popEl); };
    var mmCur = function () { var L = mmLists(); return L.length > 1 ? $('[data-lp-mm-list="' + lpMM + '"]', popEl) : L[0]; };
    var pickedEls = function () {
      if (lpTab === 'app') return $$('[name=pk-app]:checked', popEl);
      if (lpTab === 'mt') { var l = mmCur(); return l ? $$('[name=pk-mt]:checked', l) : []; }
      if (lpTab === 'mod') return $$('[name=pk-mod]:checked', popEl);
      return [];
    };
    var cart = function () {
      var P = pickedEls(); if (!P.length) return null;
      var sum = P.reduce(function (t, x) { return t + (+x.dataset.price || 0); }, 0), off = lpTab === 'mod' && P.length >= 2 ? Math.round(sum * modOff) : 0;
      return { name: P.map(function (x) { return x.dataset.label; }).join(' + '), price: sum - off, off: off };
    };
    var mark = function () {
      $$('.sh-opt', popEl).forEach(function (o) { o.classList.toggle('on', $('input', o).checked); });
      $$('[data-lp-tab]', popEl).forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.lpTab === lpTab)); });
      $$('[data-lp-pane]', popEl).forEach(function (p) { p.hidden = p.dataset.lpPane !== lpTab; });
      $$('[data-lp-mm]', popEl).forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.lpMm === lpMM)); });
      var L = mmLists(); L.forEach(function (l) { l.hidden = L.length > 1 && l.dataset.lpMmList !== lpMM; });
      var c = cart(), box = $('[data-lp-cart]', popEl);
      if (box) { box.hidden = !c; if (c) { $('[data-lp-cart-name]', box).textContent = c.name; $('[data-lp-cart-price]', box).textContent = vndJ(c.price); var o = $('[data-lp-cart-off]', box); o.hidden = !c.off; o.textContent = c.off ? (popEl.dataset.offLabel || 'Đã giảm') + ' ' + vndJ(c.off) : ''; } }
      setTimeout(popMore, 0);
    };
    var setTab = function (t, val) {
      lpTab = t;
      if (t === 'app') { var r = val ? $('[name=pk-app][value="' + val + '"]', popEl) : null; if (r) r.checked = true; else if (!$('[name=pk-app]:checked', popEl)) { var f0 = $('[name=pk-app]', popEl); if (f0) f0.checked = true; } }
      if (t === 'mt') { var l = mmCur(); if (l && !$('[name=pk-mt]:checked', l)) { $$('[name=pk-mt]', popEl).forEach(function (x) { x.checked = false; }); var m0 = $('[name=pk-mt]', l); if (m0) m0.checked = true; } }
      mark();
    };
    popEl.addEventListener('change', function (e) { if (/^pk-/.test(e.target.name || '')) mark(); });
    popEl.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-lp-tab]'); if (t) { e.preventDefault(); setTab(t.dataset.lpTab); return; }
      var mm = e.target.closest && e.target.closest('[data-lp-mm]'); if (mm) { e.preventDefault(); lpMM = mm.dataset.lpMm; setTab('mt'); }
    });
    popEl.leadCart = function () { return lpTab === 'tv' ? null : cart(); };
    /* Còn nội dung bên dưới thì mờ dần ở đáy + nút "Xem thêm bên dưới" để người xem biết cuộn tiếp */
    var popBox = $('.dlg', popEl), popMore = function () { if (!popBox) return; popBox.classList.toggle('more', popBox.scrollTop + popBox.clientHeight < popBox.scrollHeight - 8); };
    if (popBox) {
      popBox.addEventListener('scroll', popMore, { passive: true }); window.addEventListener('resize', popMore);
      var mb = document.createElement('button'); mb.type = 'button'; mb.className = 'dlg-more'; mb.setAttribute('aria-hidden', 'true'); mb.tabIndex = -1;
      mb.innerHTML = (popEl.dataset.moreLabel || 'Xem thêm bên dưới') + ' <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
      mb.addEventListener('click', function () { popBox.scrollBy({ top: popBox.clientHeight * 0.7, behavior: 'smooth' }); });
      popBox.appendChild(mb);
    }
    var popClose = function () {
      if (popEl.hidden) return;
      popEl.hidden = true; document.body.classList.remove('pop-on');
      if (popPrev && popPrev.focus) popPrev.focus({ preventScroll: true });
    };
    var popOpen = function (btn) {
      popPrev = btn;
      var want = btn && btn.dataset.pop;
      if (want !== undefined) { if (!want) setTab('tv'); else if (want === 'mentor') setTab($('[data-lp-pane=mt]', popEl) ? 'mt' : 'tv'); else if (/^mod:/.test(want)) { var mc = $('[name=pk-mod][value="' + want.slice(4) + '"]', popEl); if (mc) mc.checked = true; setTab('mod'); } else setTab('app', want); }
      if ($('.ld-done:not([hidden])', popF)) { $$('.ld-done', popF).forEach(function (d) { d.hidden = true; }); var sb = $('button[type=submit]', popF); sb.disabled = false; }
      popEl.hidden = false; document.body.classList.add('pop-on');
      setTimeout(popMore, 40);
      var nm = $('[name=name]', popEl); setTimeout(function () { if (nm) nm.focus({ preventScroll: true }); }, 30);
    };
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-pop]');
      if (b) { e.preventDefault(); popOpen(b); return; }
      if (e.target === popEl || (e.target.closest && e.target.closest('[data-pop-x]'))) popClose();
    });
    document.addEventListener('keydown', function (e) {
      if (popEl.hidden) return;
      if (e.key === 'Escape') popClose();
      if (e.key === 'Tab') { var f = $$('button,a[href],input:not([type=hidden]):not(.vh),select', popEl).filter(function (x) { return x.offsetParent; }); var a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    });
  }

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
    var endForm = $('#dang-ky .ldf');
    if (endForm && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (x) { fab.classList.toggle('away', x.isIntersecting); if (x.isIntersecting) fSet(false); }); }, { threshold: 0.15 }).observe(endForm);
  }

  /* ---------- Form đăng ký tư vấn ---------- */
  $$('[data-lead]').forEach(function (f) {
    var err = $('[data-ld=err]', f), btn = $('button[type=submit]', f), url = f.dataset.endpoint;
    var zalo = ($('.ld-zalo a', f) || {}).href;
    var fail = function (m, el) { err.textContent = m; err.hidden = false; if (el) { el.parentNode.classList.add('bad'); el.focus(); } };
    f.addEventListener('input', function (e) { if (e.target.parentNode) e.target.parentNode.classList.remove('bad'); err.hidden = true; });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var g = function (n) { var el = f.elements[n]; return el ? (el.type === 'checkbox' ? el.checked : String(el.value).trim()) : ''; };
      if (g('website')) return; /* ô ẩn chặn máy tự điền */
      var phone = g('phone').replace(/[\s.\-]/g, '').replace(/^\+84/, '0');
      if (g('name').length < 2) return fail('Bạn nhập họ tên giúp trung tâm nhé.', f.elements.name);
      if (!/^0\d{9}$/.test(phone)) return fail('Số điện thoại chưa đúng, cần 10 số và bắt đầu bằng 0.', f.elements.phone);
      if (!g('agree')) return fail('Bạn tích ô đồng ý để trung tâm được liên hệ tư vấn nhé.');
      var lp = f.closest('[data-lead-pop]'), lc = lp && lp.leadCart ? lp.leadCart() : null, plan = lc ? lc.name + ' (' + String(Math.round(lc.price)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ)' : '';
      var data = { plan: plan, name: g('name'), phone: phone, exam: g('exam'), goal: g('goal'), note: (plan ? 'Muốn đăng ký: ' + plan + '. ' : '') + g('note'), page: location.pathname, source: new URLSearchParams(location.search).get('utm_source') || document.referrer || '', time: new Date().toISOString() };
      var done = function (sel) { $$('.ld-done', f).forEach(function (d) { d.hidden = !d.matches(sel); }); track('lead', 'Form đăng ký'); };
      if (url) {
        btn.disabled = true; btn.lastChild.nodeValue = 'Đang gửi…';
        var body = new FormData(); Object.keys(data).forEach(function (k) { body.append(k, data[k]); });
        fetch(url, { method: 'POST', body: body, mode: /script\.google\.com/.test(url) ? 'no-cors' : 'cors', headers: /script\.google\.com/.test(url) ? {} : { Accept: 'application/json' } })
          .then(function (r) { if (r.type !== 'opaque' && !r.ok) throw new Error(r.status); done(':not(.ld-zalo)'); })
          .catch(function () { btn.disabled = false; btn.lastChild.nodeValue = 'Gửi đăng ký'; fail('Chưa gửi được, bạn thử lại hoặc nhắn Zalo / gọi hotline giúp trung tâm nhé.'); });
        return;
      }
      /* Chưa nối dịch vụ nhận form: chép nội dung rồi mở Zalo của trung tâm */
      var msg = 'Chào The Tutors, ' + (data.plan ? 'mình muốn đăng ký ' + data.plan + '.' : 'mình muốn được tư vấn app ITTs.') + '\nHọ tên: ' + data.name + '\nSĐT: ' + phone + '\nKỳ thi: ' + data.exam + (data.goal ? ', cần ' + data.goal : '') + (g('note') ? '\nGhi chú: ' + g('note') : '');
      /* Chép trước rồi mở Zalo ngay trong cùng lượt bấm để trình duyệt điện thoại không chặn cửa sổ mới */
      try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg).catch(function () {}); } catch (x) { /* trình duyệt cũ */ }
      $('[data-ld=msg]', f).textContent = msg;
      done('.ld-zalo'); if (zalo) window.open(zalo, '_blank', 'noopener');
    });
  });

  /* ---------- Early bird ----------
     Cùng quy tắc với A.early() của app: khung giờ chung start (giờ Việt Nam) + hours, ngoài khung thì không hiện gì.
     Đọc cấu hình đồng bộ sẵn trong trang, rồi đọc content-data.js đang chạy của app (bản admin vừa xuất bản) để bật/tắt theo ngay. */
  var ebEl = document.getElementById('eb-data'), ebRaw = ebEl ? JSON.parse(ebEl.textContent) : {};
  var ebStart = function (x) { var m = String(x || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?$/); return m ? Date.parse(m[1] + '-' + m[2] + '-' + m[3] + 'T' + ('0' + (m[4] || 0)).slice(-2) + ':' + (m[5] || '00') + ':00+07:00') : NaN; };
  var ebCalc = function (E) {
    if (!E || E.on === false) return null;
    var t0 = ebStart(E.start), h = +E.hours, now = Date.now(); if (isNaN(t0) || !(h > 0)) return null;
    var end = t0 + h * 36e5; if (now < t0 || now >= end) return null;
    var price = Math.max(0, Math.round(+E.price || 0)), gia = vnd(price);
    var fill = function (x) { return String(x || '').replace(/\{gia\}/g, gia).replace(/\{gio\}/g, h); };
    return { end: end, price: price, label: fill(E.label) || 'Early bird', title: fill(E.title), text: fill(E.text), btn: fill(E.btn) || 'Chọn khóa' };
  };
  var ebLeft = function (end) { var t = Math.max(0, Math.floor((end - Date.now()) / 1000)), d = Math.floor(t / 86400), p = function (n) { return ('0' + n).slice(-2); }, hms = p(Math.floor(t % 86400 / 3600)) + ':' + p(Math.floor(t % 3600 / 60)) + ':' + p(t % 60); return d ? d + ' ngày ' + hms : hms; };
  var ebTimer = null;
  var ebApply = function (E) {
    EB = E;
    var on = !!E;
    $$('[data-eb]').forEach(function (el) { el.hidden = !on; });
    $$('.eb-plan,.eb-go').forEach(function (el) { el.hidden = !on; });
    $$('[data-eb-sub]').forEach(function (el) { el.hidden = on; }); /* giá theo tháng không còn đúng khi đang 0đ */
    $$('[data-eb-alt]').forEach(function (el) { var best = !!el.closest('.best'); el.classList.toggle('b-f', !on && best); el.classList.toggle('b-r', !on && !best); el.classList.toggle('b-o', on); });
    $$('[data-eb-price]').forEach(function (el) {
      var full = +el.getAttribute('data-eb-price');
      el.innerHTML = on && E.price < full ? '<s>' + vnd(full) + '</s> ' + vnd(E.price) + ' <small>/ khóa</small>' : vnd(full) + ' <small>/ khóa</small>';
    });
    clearInterval(ebTimer);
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
  /* Chờ trang tải xong mới đọc bản đang chạy của app, không làm chậm lần mở trang */
  if (ebRaw.app) window.addEventListener('load', function () {
    var sc = document.createElement('script'); sc.async = true; sc.src = ebRaw.app + 'content-data.js?t=' + Math.floor(Date.now() / 3e5);
    sc.onload = function () { var X = window.ITTS_CONTENT && window.ITTS_CONTENT.EARLY; if (X) { var M = {}, k; for (k in (ebRaw.cfg || {})) M[k] = ebRaw.cfg[k]; for (k in X) if (X[k] != null) M[k] = X[k]; ebApply(ebCalc(M)); } };
    document.head.appendChild(sc);
  });

  /* Giữ utm_* của quảng cáo khi mở app */
  var q = new URLSearchParams(location.search), utm = [];
  q.forEach(function (v, k) { if (/^utm_|^gclid$|^fbclid$/.test(k)) utm.push(encodeURIComponent(k) + '=' + encodeURIComponent(v)); });
  if (utm.length) $$('a[data-track=app]').forEach(function (a) {
    var u = a.getAttribute('href'), i = u.indexOf('#'), base = i < 0 ? u : u.slice(0, i), hash = i < 0 ? '' : u.slice(i);
    a.setAttribute('href', base + (base.indexOf('?') < 0 ? '?' : '&') + utm.join('&') + hash);
  });

  /* Ghi sự kiện khi bấm liên hệ / mở app (chỉ chạy khi đã gắn mã đo lường trong src/noi-dung.json) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-track]'); if (!a) return;
    var kind = a.dataset.track;
    track(kind, { zalo: 'Nhắn Zalo', call: 'Gọi hotline', app: 'Mở app', plan: 'Gửi lộ trình' }[kind] || kind);
  });
})();
