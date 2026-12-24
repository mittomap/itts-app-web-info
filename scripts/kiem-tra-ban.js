/* Kiểm cách bán (23/12/2026): gói chung VSTEP + APTIS, chiến dịch ưu đãi tự bật tắt theo ngày Việt Nam, Mentor theo ngày / tuần / tháng, học 1-1.
   Chạy: node scripts/kiem-tra-ban.js (tự mở máy chủ tĩnh cổng 8798). kiem-tra.js tự gọi. Giá mong đợi tính từ src/app-data.json, không viết cứng. */
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), PORT = 8798;
const run = async (log = console.log) => {
  const { chromium } = require('./chu-thuong.js'), D = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/app-data.json'), 'utf8')), C = (D.ban.camps || [])[0], G = D.goal.G; let fail = 0;
  const ok = (v, t) => { log((v ? 'ok   ' : 'LỖI  ') + t); if (!v) fail++; }, w = { App: {} }; new Function('window', fs.readFileSync(path.join(ROOT, 'assets/js/goal-calc.js'), 'utf8'))(w);
  const vnd = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ', gia = (n, ex, at) => { w.App.GOAL = G; w.App.CAMPS = D.ban.camps; return w.App.goalMonthPrice(G, n, ex, null, at).price; };
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
  const sv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : b); }); }).listen(PORT);
  const b = await chromium.launch(), U = 'http://127.0.0.1:' + PORT + '/';
  const open = async (url, iso, vp) => { const p = await b.newPage({ viewport: vp || { width: 1366, height: 900 } }); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message)); await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort()); if (iso) await p.clock.setFixedTime(new Date(iso)); await p.goto(U + url, { waitUntil: 'load' }); return p; };
  try {
    /* 1. Gói chung: VSTEP và APTIS cùng giá, TOEIC riêng */
    const K = w.App.goalPack(G, 'APTIS'); ok(K.every((e) => [1, 3, 6, 12].every((n) => gia(n, e, 0) === gia(n, K[0], 0))), 'các kỳ thi chung gói (' + K.join(', ') + ') cùng học phí');
    for (const [ex, pg] of [['VSTEP', 'vstep/'], ['APTIS', 'aptis/'], ['TOEIC', 'toeic/']]) { const h = fs.readFileSync(path.join(ROOT, pg, 'index.html'), 'utf8').replace(/<script[\s\S]*?<\/script>/g, ''), L = w.App.goalPack(G, ex);
      ok(L.length > 1 ? h.includes('mọi đầu ra ' + L.join(' và ')) : !h.includes('mọi đầu ra VSTEP'), pg + ' nói đúng gói gồm kỳ thi nào'); ok(!/7 ngày, khi chưa học|đổi khóa trong 7 ngày/.test(h), pg + ' không còn hứa đổi trong 7 ngày'); }
    /* 2. Chiến dịch: trước, trong, sau */
    if (C) { const [y, m, d] = C.from.split('-').map(Number), t0 = Date.UTC(y, m - 1, d) - 7 * 36e5, [y2, m2, d2] = C.to.split('-').map(Number), t1 = Date.UTC(y2, m2 - 1, d2 + 1) - 7 * 36e5, M = w.App.campMarks(C), n0 = M[0];
      for (const [ten, at, on] of [['trước 30 phút', t0 - 18e5, false], ['ngay khi mở', t0 + 6e4, true], ['phút cuối', t1 - 6e4, true], ['vừa hết', t1 + 6e4, false]]) {
        const p = await open('landing/v3/', new Date(at).toISOString()); const r = await p.evaluate(([n]) => { const $ = (s) => document.querySelector(s), sl = $('[data-mo-r]'); sl.value = n; sl.dispatchEvent(new Event('input')); return { bar: !$('[data-camp-bar]').hidden && $('[data-camp-bar]').textContent, gia: $('[data-mo=price]').lastChild.textContent, s: !!$('[data-mo=price] s'), dong: $('[data-mo=camp]').hidden ? '' : $('[data-mo=camp]').textContent, bang: $('td[data-mo-n="' + n + '"][data-mo-ex=VSTEP]').lastChild.textContent }; }, [n0]);
        const X = vnd(gia(n0, 'VSTEP', at)); ok(!!r.bar === on && !!r.dong === on && r.s === on && r.gia.trim() === X && r.bang.trim() === X, `chiến dịch ${ten}: ${on ? 'có' : 'không'} ưu đãi, thanh trượt và bảng đều ${X}` + (r.gia.trim() === X ? '' : ' ' + JSON.stringify(r))); ok(!p.errs.length, 'không lỗi mã' + p.errs.join()); await p.close(); }
      const p = await open('vstep/', new Date(t0 + 864e5).toISOString()); await p.evaluate(() => document.querySelector('#hoc-phi [data-pop=mo]').click()); await p.waitForSelector('[data-lp-mor]', { state: 'visible' });
      const set = (n) => p.evaluate((n) => { const r = document.querySelector('[data-lp-mor]'); r.value = n; r.dispatchEvent(new Event('input', { bubbles: true })); const c = document.querySelector('[data-lp-camp]'); return { cart: document.querySelector('[data-lp-cart-price]').lastChild.textContent.trim(), camp: c.hidden ? '' : c.textContent, moi: document.querySelector('[data-lp-moi] b').lastChild.textContent.trim() }; }, n);
      for (const n of [2, n0, n0 + 1, M[M.length - 1]]) { const r = await set(n), X = vnd(gia(n, 'VSTEP', t0 + 864e5)); ok(r.cart === X && r.moi === X && r.camp, `popup trong chiến dịch: ${n} tháng ${X}` + (r.cart === X ? '' : ' ' + JSON.stringify(r))); }
      w.App.priceAt = t0 + 864e5; /* campBetter xét chiến dịch theo ngày này, không theo ngày chạy máy */
      const hop = w.App.campBetter(M[1] - 1, 'VSTEP', (n) => gia(n, 'VSTEP', t0 + 864e5), 12); if (hop) { await set(M[1] - 1); await p.click('[data-lp-camp] button'); ok(await p.$eval('[data-lp-mor]', (r) => +r.value) === hop.m, 'bấm Chọn ' + hop.m + ' tháng thì thanh trượt nhảy tới mốc'); }
      await p.close();
      /* Form tư vấn: mốc ưu đãi dài hơn mà rẻ hơn số tháng cần thì gợi ý thẳng mốc đó, có lý do; ngày thường gợi ý đúng số tháng cần */
      for (const [at, on] of [[t0 + 864e5, true], [t0 - 864e5, false]]) { const q = await open('vstep/', new Date(at).toISOString()); await q.selectOption('#pl-now', { index: 1 }); w.App.priceAt = at; let thay = 0;
        for (const g of await q.$$eval('[data-k=hpd][data-v]', (L) => L.map((x) => x.dataset.v))) { await q.click(`[data-k=hpd][data-v="${g}"]`); await q.waitForTimeout(60);
          const r = await q.evaluate(() => { const B = document.querySelector('[data-planner]') || document, o = (k) => document.querySelector('[data-pl=' + k + ']'); return { m: +document.querySelector('[data-k=months]').value + 1, camp: o('camp').hidden ? '' : o('camp').textContent, back: !o('moback').hidden, mon: o('mon').textContent }; });
          const c = /Lộ trình cần (\d+) tháng/.exec(r.camp), can = c ? +c[1] : r.m, u = w.App.campBetter(can, 'VSTEP', (n) => gia(n, 'VSTEP', at), 12); if (c) thay++; ok(!r.back && r.m === (on && u ? u.m : can), `form tư vấn ${on ? 'trong chiến dịch' : 'ngày thường'}: cần ${can}, gợi ý ${r.m} tháng` + (r.back ? ' ' + JSON.stringify(r) : '')); }
        ok(on ? thay > 0 : !thay, on ? 'có ca gợi ý mốc ưu đãi kèm lý do' : 'ngày thường không nhắc mốc ưu đãi'); ok(!q.errs.length, 'không lỗi mã' + q.errs.join()); await q.close(); } w.App.priceAt = 0; }
    /* Early bird cùng lúc chiến dịch: mốc gợi ý phải rẻ hơn theo đúng giá đang hiện */
    if (C) { const at = Date.parse(C.from + 'T03:00:00Z') + 864e5; w.App.priceAt = at;
      const giaEb = (n) => { w.App.GOAL = G; w.App.CAMPS = D.ban.camps; const x = w.App.goalMonthPrice(G, n, 'VSTEP'); return x.camp ? x.price : Math.round(x.price * 0.6 / 1000) * 1000; };
      const js = fs.readFileSync(path.join(ROOT, 'assets/js/site.js'), 'utf8'); ok(/App\.moPay = moPr/.test(js), 'web tính mốc gợi ý theo giá đã trừ Early bird'); w.App.moPay = (x) => (x.camp ? x.price : Math.round(x.price * 0.6 / 1000) * 1000);
      const RR = [0.5, 1, 1.5, 3].map((hpd) => w.App.goalCalc({ exam: 'VSTEP', goal: 'B2', now: 'A1', hpd, pace: 'mid' }, G, D.goal.D)).filter((r) => r.ok); ok(RR.length && RR.every((r) => r.sugMonths === r.needMonths || giaEb(r.sugMonths) < giaEb(r.needMonths)), 'Early bird 40% cùng chiến dịch: không gợi ý mốc đắt hơn ' + RR.map((r) => r.needMonths + '→' + r.sugMonths).join()); delete w.App.moPay; w.App.priceAt = 0; }
    /* 3. Popup: thêm Mentor cộng đúng tiền; Mentor ở Tư vấn lộ trình đổi số lượng đúng công thức */
    { const p = await open('aptis/', '2026-12-24T03:00:00Z', { width: 390, height: 844 }); await p.evaluate(() => document.querySelector('#hoc-phi [data-pop=mo]').click()); await p.waitForSelector('[data-lp-mor]', { state: 'visible' });
      for (const m of D.mentor.rows) { await p.click(`[data-lp-mt="${m.id}"]`); const t = await p.$eval('[data-lp-cart-price]', (x) => x.lastChild.textContent.trim()), n = await p.$eval('[data-lp-cart-name]', (x) => x.textContent); ok(t === vnd(gia(1, 'APTIS', 0) + m.price) && n.includes(m.name) && n.includes(w.App.goalPack(G, 'APTIS').join(' và ')), 'popup thêm ' + m.name + ': ' + t + ', ' + n); }
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'điện thoại không tràn ngang'); await p.close();
      const q = await open('vstep/', '2026-12-24T03:00:00Z'), MU = D.goal.D.MENTOR_UNITS; await q.selectOption('#pl-now', { index: 1 }); await q.evaluate(() => { document.querySelector('[data-pl=adbox]').open = true; });
      for (const k of Object.keys(MU)) { await q.click(`[data-adm="${k}"]`); await q.click('.pl-opt:not([hidden]).has-q [data-q="1"]'); const r = await q.evaluate(() => { const l = document.querySelector('.pl-opt.on.has-q'); return { t: l.querySelector('.pl-otx b').textContent, g: l.querySelector('.pl-oprice b').textContent, tong: document.querySelector('[data-pl=pk-price]').lastChild.textContent.trim(), m: +document.querySelector('[data-k=months]').value + 1 }; }); const x = w.App.unitPrice(MU[k], 2); ok(r.g === vnd(x) && r.t.includes('2 ' + MU[k].dv) && r.tong === vnd(gia(r.m, 'VSTEP', 0) + x), `tư vấn: thêm Mentor 2 ${MU[k].dv} ${vnd(x)}` + ' ' + JSON.stringify(r)); ok(/Giá tạm/.test(r.t) === !!MU[k].tam, 'nhãn Giá tạm đúng cài đặt của app'); }
      ok(!q.errs.length, 'không lỗi mã' + q.errs.join()); 
      /* 4. Học 1-1: nút mở khung nhắn tư vấn viên với câu hỏi đúng đầu ra */
      if (D.ban.tutor) { await q.evaluate(() => document.querySelector('.tu11 [data-ask]').click()); await q.waitForTimeout(400); const t = await q.evaluate(() => document.body.innerText + [...document.querySelectorAll('textarea')].map((x) => x.value).join()); ok(t.includes(D.ban.tutor.rows.find((r) => r.exam === 'VSTEP').ask), 'học 1-1: tin nhắn ghi đúng đầu ra'); }
      await q.close(); }
  } catch (e) { ok(false, 'bài kiểm dừng giữa chừng: ' + e.message.slice(0, 300)); }
  await b.close(); sv.close(); return { fail };
};
module.exports = { run };
if (require.main === module) run().then((r) => { console.log(r.fail ? r.fail + ' lỗi' : 'Đạt'); process.exit(r.fail ? 1 : 0); });
