/* Quét mọi tổ hợp câu trả lời ở Chọn lộ trình (anh 22/12/2026: "làm việc logic đứng đầu"): mọi con số trên màn phải khớp nhau và khớp cách tính.
   Đọc chữ đang hiện trên trang, tự tính lại từ số buổi, số đề, số giờ, không gọi lại kết quả của goalCalc. kiem-tra.js gọi; chạy riêng (cần máy chủ 8799): node scripts/kiem-tra-lo-trinh.js */
const quet = (page) => page.evaluate(async () => {
  const box = document.querySelector('[data-planner]'), P = JSON.parse(box.querySelector('[data-plan-data]').textContent), G = P.G, bad = {}, $ = (s) => box.querySelector(s), o = (k) => $('[data-pl="' + k + '"]'), T = (k) => o(k).textContent.trim();
  const num = (v, d) => (Number.isFinite(+v) && v !== '' && v != null ? +v : d), HB = num(G.hoursPerSession, 2), HD = num(G.hoursPerMock, 3), DAYS = num(G.daysPerWeek, 6);
  const gio = (t) => { const L = []; String(t).replace(/(\d+) giờ(?: (\d+) phút)?|(\d+) phút/g, (m, g, p, q) => { L.push(g ? +g + (+p || 0) / 60 : +q / 60); return ''; }); return L; }, gan = (a, b) => Math.abs(a - b) < 0.02, tien = (t) => { const L = String(t).match(/\d[\d.]*(?=đ)/g) || []; return +(L[L.length - 1] || '').replace(/\./g, ''); };
  const set = (k, v) => { const e = $(`[data-k="${k}"]`); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, all = (k) => [...box.querySelectorAll(`button[data-k="${k}"]`)];
  let n = 0; const loi = (k, ctx) => { (bad[k] = bad[k] || []).push(ctx); };
  const xem = (cx) => { n++;
    const hpd = +$('[data-k=hpd]').dataset.stops.split(',')[+$('[data-k=hpd]').value], mode = $('button[data-k=whenMode][aria-checked=true]').dataset.v, W = mode === 'none' ? 0 : +$('[data-k=when]').dataset.stops.split(',')[+$('[data-k=when]').value];
    const h = gio(T('hours'))[0], w = +T('weeks'), ses = +T('sessions'), cls = !o('spd').hidden && !!$('button[data-k=pace][data-v=rush][aria-checked=true]') && o('spa').hidden /* Cấp tốc: lớp có giáo viên */, soon = !o('open').hidden, vh = T('vh'), vt = T('vt'), all = vh + ' ' + vt, mocks = +((T('path').match(/Luyện (\d+) đề/) || [])[1] || 0), c = cx + ` | ${T('hours')}, ${w} tuần, ${ses} buổi | ${vh} | ${T('mon')}`;
    if (/NaN|undefined|\{|null/.test(box.querySelector('.pl-out').textContent)) loi('chữ còn biến hoặc NaN', c);
    if (/\d\.\d+ (giờ|tuần)|\d\.\d{1,2}(?!\d)/.test(all)) loi('số thập phân viết dấu chấm', c);
    if (cls) return;
    if (!gan(h, hpd)) loi('số giờ ở kết quả khác số giờ khách chọn', c);
    if (/như bạn chọn/.test(T('lh')) !== gan(h, hpd)) loi('nhãn dưới số giờ sai', c);
    /* Số giờ ở câu kết luận: đúng số ở ô, số khách chọn, hoặc số giờ cần (phải lớn hơn số khách chọn và câu có nói cả hai) */
    gio(all.replace(/học [^.]*? mỗi ngày cũng chưa hết/, '') /* mức cao nhất trên thanh, nêu để nói vẫn không kịp */).forEach((x) => { if (gan(x, h) || gan(x, hpd)) return; if (x > hpd && /[Cc]ần|nên học|khuyến nghị|nếu học|tăng lên/i.test(all) && (/tăng lên|cần học [^.]* để kịp thi/.test(all) || gio(all).some((y) => gan(y, hpd)))) return; loi('số giờ ở câu kết luận lệch với ô và với số khách chọn', c); });
    { const ST = $('[data-k=hpd]').dataset.stops.split(',').map(Number), th = ses * HB + mocks * HD, can = (vh.match(/cần học (?:ít nhất )?(.*?) mỗi ngày để kịp thi/) || [])[1]; if (can) { const x = gio(can)[0], j = ST.findIndex((y) => gan(y, x)); if (j < 0) loi('khuyên số giờ không có trên thanh', c); else if (Math.ceil(th / (x * DAYS) - 1e-9) > W) loi('khuyên số giờ mà vẫn trễ', c); else if (ST[j - 1] > hpd && Math.ceil(th / (ST[j - 1] * DAYS) - 1e-9) <= W) loi('khuyên nhiều giờ hơn mức cần để kịp', c); } if (/còn khoảng 0 tuần/.test(all)) loi('nói còn 0 tuần để ôn', c); }
    if (soon && !gio(vh).every((x) => gan(x, h))) loi('tiêu đề (bài đang mở dần) ghi số giờ khác ô bên dưới', c);
    if (Math.abs(Math.ceil((ses * HB + mocks * HD) / (h * DAYS) - 1e-9) - w) > (h < 0.3 ? 2 : 1)) loi('số tuần không bằng số buổi, số đề chia số giờ', c + ' tính ra ' + Math.ceil((ses * HB + mocks * HD) / (h * DAYS)));
    const steps = [...o('path').querySelectorAll('.tag')].map((x) => x.textContent).filter((x) => / → /.test(x)); if (!steps.length) loi('không có chặng', c); else { const goal = $('button[data-k=goal][aria-checked=true]').textContent, now = $('[data-k=now]').value; if (!steps[steps.length - 1].includes('→ ' + goal)) loi('chặng cuối không tới mức cần đạt', c + T('path')); if (/^[A-C]\d/.test(now) ? !steps[0].startsWith(now) : +now > 0 && parseInt(steps[0], 10) > +now) loi('chặng đầu không bắt đầu từ trình độ', c + T('path')); }
    if (mode !== 'none' && !soon) { const tag = T('tag'); if (tag === 'Kịp' && w > W) loi('ghi Kịp mà số tuần dài hơn tới ngày thi', c); if (tag === 'Chưa kịp' && w <= W) loi('ghi Chưa kịp mà số tuần vừa tới ngày thi', c); }
    const m = +$('[data-k=months]').value + 1, ten = +(T('pk-name').match(/(\d+) tháng/) || [])[1], gia = tien(T('pk-price')), g = $('button[data-k=goal][aria-checked=true]').dataset.v, ex = P.exs.length > 1 ? $('button[data-k=exam][aria-checked=true]').dataset.v : P.exs[0], mon = T('mon'), sug = +(mon.match(/gợi ý (?:gói )?(\d+) tháng|cần (\d+) tháng/) || []).slice(1).find(Boolean);
    if (m !== ten) loi('tên gói khác số tháng trên thanh', c); if (!T('o-months').startsWith(m + ' tháng')) loi('chữ trên thanh khác vị trí thanh', c);
    if (gia !== App.goalMonthPrice(G, m, ex, g).price) loi('giá khác công thức', c); if (tien(T('o-months')) !== gia) loi('giá trên thanh khác giá gói', c);
    const qua = /chưa đủ hết lộ trình/.test(mon); if (qua) { if (App.moDays(12) >= w * 7) loi('nói 12 tháng chưa đủ mà vẫn đủ', c); return; }
    if (sug !== m) loi('câu gợi ý nói số tháng khác thanh', c); if (sug * 4.35 < w - 0.5) loi('số tháng gợi ý ngắn hơn số tuần học', c);
    let it = 12; for (let k = 1; k < 13; k++) if (App.moDays(k) >= w * 7) { it = k; break; } if (sug !== it) loi('số tháng gợi ý không phải số nhỏ nhất đủ lộ trình', c + ' tính ra ' + it);
    const tm = mon.match(/lộ trình (\d+) tuần|cần (?:khoảng )?(\d+) tuần/); if (tm && +(tm[1] || tm[2]) !== w) loi('số tuần ở câu gợi ý khác ô số tuần', c);
    const m2 = mon.match(/chọn (\d+) tháng.*cần (\d+) tháng, bạn dời/); if (m2 && +m2[2] <= +m2[1]) loi('nói cần N tháng rồi khuyên chọn đúng N tháng', c); if (mode !== 'none' && !soon && W * 7 - App.moDays(m) >= 7 && w <= W && !/hết hạn trước ngày thi/.test(mon)) loi('gói hết hạn trước ngày thi mà không nói', c);
    const base = m; /* khách tự kéo: câu, giá, nút phải theo, bấm Về là đúng gợi ý */
    [1, 12].filter((x) => x !== base && n % 7 === 0).forEach((x) => { set('months', x - 1); if (+(T('pk-name').match(/(\d+) tháng/) || [])[1] !== x || tien(T('pk-price')) !== App.goalMonthPrice(G, x, ex, g).price) loi('kéo thanh mà gói, giá không theo', c + ' kéo ' + x);
      const t = T('mon'); if (!/cần \d+ tháng/.test(t) && +(t.match(x < base ? /Ít hơn gợi ý (\d+)/ : /nhiều hơn (\d+) tháng/) || [])[1] !== Math.abs(x - base)) loi('kéo thanh mà câu so sai', c + ' kéo ' + x + ': ' + t);
      o('moback').click(); if (+$('[data-k=months]').value + 1 !== base) loi('nút Về không về đúng gợi ý', c); }); };
  /* Tốc độ học (23/12/2026): chỉ hiện khi có từ 2 tốc độ; khóa có điều kiện đầu vào thì phải hỏi, chưa trả lời thì chưa đổi số buổi */
  const chon = (v, cx) => { const b = all('pace').find((x) => x.dataset.v === v); if (o('spd').hidden || !b) return; const cu = T('sessions'), dang = b.getAttribute('aria-checked') === 'true', need = (G.paceNeed || {})[((App.goalCalc({ exam: P.exs.length > 1 ? $('button[data-k=exam][aria-checked=true]').dataset.v : P.exs[0], goal: $('button[data-k=goal][aria-checked=true]').dataset.v, now: $('[data-k=now]').value, weeks: 0, hpd: 1.5, pace: 'mid', focus: 'app' }, G, P.D).speeds || []).find((x) => x.id === v) || {}).cid];
    b.click(); if (dang) return; if (!need) { if (!o('spa').hidden) loi('tốc độ không có điều kiện mà vẫn hỏi', cx); return; }
    if (o('spa').hidden || !T('spq').includes(need)) loi('tốc độ có điều kiện đầu vào mà không hỏi', cx); if (T('sessions') !== cu) loi('chưa trả lời điều kiện mà đã đổi lộ trình', cx);
    $('[data-pace-ok="1"]').click(); if (!o('spa').hidden || !T('spn').startsWith(T('sessions') + ' buổi') && !T('spn').includes(' ' + T('sessions') + ' buổi')) loi('chọn tốc độ mà số buổi không theo', cx + ' ' + T('spn') + ' / ' + T('sessions')); };
  sessionStorage.removeItem('itts-web-test');
  for (const ex of all('exam').length ? all('exam') : [null]) { if (ex) ex.click();
    if (!box.querySelector('.pl-wait')) loi('chưa chọn trình độ mà đã hiện số', ex && ex.textContent);
    const NOW = [...$('[data-k=now]').options].map((x) => x.value).filter(Boolean), GOAL = all('goal').map((x) => x.dataset.v);
    for (const now of NOW) { set('now', now); for (const g of GOAL) { const b = $(`button[data-k=goal][data-v="${g}"]`); if (b.disabled) continue; b.click();
      for (const pace of o('spd').hidden ? ['mid'] : all('pace').map((x) => x.dataset.v)) { chon(pace, [ex && ex.textContent, now, '→', g, pace].join(' ')); for (const mode of ['range', 'none']) { $(`button[data-k=whenMode][data-v=${mode}]`).click();
        for (let i = 0; i <= (mode === 'none' ? 0 : +$('[data-k=when]').max); i++) { if (mode !== 'none') set('when', i); for (let j = 0; j <= +$('[data-k=hpd]').max; j++) { set('hpd', j); xem([ex && ex.textContent, now, '→', g, pace, mode === 'none' ? 'chưa có lịch' : T('o-when'), T('o-hpd')].join(' ')); } } } } chon('mid'); } }
  }
  /* Đầu ra: trình độ cao đẩy đầu ra lên thì phải nói; trình độ về thấp thì về đúng mức cũ, cả khi khách tự chọn và khi để mặc định */
  for (const ex of all('exam').length ? all('exam') : [null]) for (const tu of [0, 1]) { if (ex) { all('exam').find((x) => x !== ex).click(); ex.click(); } const NOW = [...$('[data-k=now]').options].map((x) => x.value).filter(Boolean), g = () => $('button[data-k=goal][aria-checked=true]').dataset.v; if (tu) all('goal')[0].click(); const g0 = g(), up = () => !o('up').hidden;
    if (up()) loi('chưa đổi gì mà đã báo app đổi đầu ra', g0); set('now', NOW[NOW.length - 1]); if (g() === g0 || !up()) loi('trình độ cao hơn đầu ra mà không đổi hoặc không báo', g0); set('now', NOW[0]); if (g() !== g0 || up()) loi('trình độ về thấp mà đầu ra không về mức cũ', g0 + ' → ' + g());
    all('goal').slice(-1)[0].click(); if (up()) loi('khách tự chọn đầu ra mà báo là app đổi', g()); }
  { const f = $('button[data-k=focus][data-v=mentor]'); if (f) { f.click(); if (box.querySelector('[data-plad]:checked') && !o('adbox').open) loi('mục tính tiền tích sẵn mà ô đang gập', T('pk-why')); $('button[data-k=focus][data-v=app]').click(); } }
  return { n, bad: Object.entries(bad).map(([k, L]) => `${k} (${L.length} ca), ví dụ ${L[0]}`) };
});
module.exports = { quet };
if (require.main === module) (async () => { const { chromium } = require('playwright'), b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', (e) => console.log('LỖI', e.message)); await p.goto((process.argv[2] || 'http://127.0.0.1:8799/')); await p.waitForTimeout(500); const r = await quet(p); console.log(r.n + ' tổ hợp'); r.bad.forEach((x) => console.log('FAIL ' + x)); await b.close(); process.exit(r.bad.length ? 1 : 0); })();
