/* Kiểm cách bán (23/12/2026): gói chung VSTEP + APTIS, chiến dịch ưu đãi tự bật tắt theo ngày Việt Nam, Mentor theo ngày / tuần / tháng, học 1-1.
   Chạy: node scripts/kiem-tra-ban.js (tự mở máy chủ tĩnh cổng 8798). kiem-tra.js tự gọi. Giá mong đợi tính từ src/app-data.json, không viết cứng. */
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), PORT = 8798;
const run = async (log = console.log) => {
  const { chromium } = require('./chu-thuong.js'), D = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/app-data.json'), 'utf8')), G = D.goal.G; let fail = 0;
  /* App chưa đặt chiến dịch nào (anh hủy chiến dịch đầu năm 28/12/2026) thì kiểm công cụ bằng mẫu này, máy chủ kiểm chèn vào trang */
  const TRONG = !(D.ban.camps || []).length, MAU = [{ id: 'mau', on: true, name: 'Ưu đãi đầu năm', from: '2027-01-01', to: '2027-06-30', marks: '3, 6, 12', pct: 50, exams: '', renew: true, promo: false, text: 'Mua {moc} tháng, mỗi tháng {gia}.' }]; if (TRONG) D.ban.camps = MAU; const C = D.ban.camps[0]; let chen = true;
  const ok = (v, t) => { log((v ? 'ok   ' : 'LỖI  ') + t); if (!v) fail++; }, w = { App: {} }; new Function('window', fs.readFileSync(path.join(ROOT, 'assets/js/goal-calc.js'), 'utf8'))(w);
  const vnd = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ', gia = (n, ex, at) => { w.App.GOAL = G; w.App.CAMPS = D.ban.camps; return w.App.goalMonthPrice(G, n, ex, null, at).price; };
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
  const sv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : TRONG && chen && f.endsWith('.html') ? String(b).replace('"camps":[]', () => '"camps":' + JSON.stringify(MAU)) : b); }); }).listen(PORT);
  const b = await chromium.launch(), U = 'http://127.0.0.1:' + PORT + '/';
  const open = async (url, iso, vp) => { const p = await b.newPage({ viewport: vp || { width: 1366, height: 900 } }); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message)); await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort()); if (iso) await p.clock.setFixedTime(new Date(iso)); await p.goto(U + url, { waitUntil: 'load' }); return p; };
  try {
    /* 1. Gói chung: VSTEP và APTIS cùng giá, TOEIC riêng */
    const K = w.App.goalPack(G, 'APTIS'); ok(K.every((e) => [1, 3, 6, 12].every((n) => gia(n, e, 0) === gia(n, K[0], 0))), 'các kỳ thi chung gói (' + K.join(', ') + ') cùng học phí');
    for (const [ex, pg] of [['VSTEP', 'vstep/'], ['APTIS', 'aptis/'], ['TOEIC', 'toeic/']].filter(([, pg]) => fs.existsSync(path.join(ROOT, pg, 'index.html')))) { const h = fs.readFileSync(path.join(ROOT, pg, 'index.html'), 'utf8').replace(/<script[\s\S]*?<\/script>/g, ''), L = w.App.goalPack(G, ex);
      ok(L.length > 1 ? h.includes('mọi đầu ra ' + L.join(' và ')) : !h.includes('mọi đầu ra VSTEP'), pg + ' nói đúng gói gồm kỳ thi nào'); ok(!/7 ngày, khi chưa học|đổi khóa trong 7 ngày/.test(h), pg + ' không còn hứa đổi trong 7 ngày'); }
    if (TRONG) { chen = false; const p = await open('landing/v3/', '2027-02-10T03:00:00Z'); ok(await p.evaluate(() => document.querySelector('[data-camp-bar]').hidden && !document.querySelector('td[data-mo-n="3"] s')), 'app không có chiến dịch: web 10/2/2027 vẫn giá thường, không dải báo'); await p.close(); chen = true; }
    /* 2. Chiến dịch: trước, trong, sau */
    if (C) { const [y, m, d] = C.from.split('-').map(Number), t0 = Date.UTC(y, m - 1, d) - 7 * 36e5, [y2, m2, d2] = C.to.split('-').map(Number), t1 = Date.UTC(y2, m2 - 1, d2 + 1) - 7 * 36e5, M = w.App.campMarks(C), n0 = M[0];
      for (const [ten, at, on] of [['trước 30 phút', t0 - 18e5, false], ['ngay khi mở', t0 + 6e4, true], ['phút cuối', t1 - 6e4, true], ['vừa hết', t1 + 6e4, false]]) {
        const p = await open('landing/v3/', new Date(at).toISOString()); const r = await p.evaluate(([n]) => { const $ = (s) => document.querySelector(s), sl = $('[data-mo-r]'); sl.value = n; sl.dispatchEvent(new Event('input')); return { bar: !$('[data-camp-bar]').hidden && $('[data-camp-bar]').textContent, gia: $('[data-mo=price]').lastChild.textContent, s: !!$('[data-mo=price] s'), dong: $('[data-mo=camp]').hidden ? '' : $('[data-mo=camp]').textContent, bang: $('td[data-mo-n="' + n + '"][data-mo-ex=VSTEP]').lastChild.textContent }; }, [n0]);
        const X = vnd(gia(n0, 'VSTEP', at)); ok(!!r.bar === on && !!r.dong === on && r.s === on && r.gia.trim() === X && r.bang.trim() === X, `chiến dịch ${ten}: ${on ? 'có' : 'không'} ưu đãi, thanh trượt và bảng đều ${X}` + (r.gia.trim() === X ? '' : ' ' + JSON.stringify(r))); ok(!p.errs.length, 'không lỗi mã' + p.errs.join()); await p.close(); }
      const p = await open('vstep/', new Date(t0 + 864e5).toISOString()); await p.evaluate(() => document.querySelector('main [data-pop=mo]:not([data-pl])').click()); await p.waitForSelector('[data-lp-mor]', { state: 'visible' });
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
    /* 3. Form đăng ký đúng giá app; Mentor ở Học phí đổi số lượng đúng công thức */
    { const p = await open('aptis/', '2026-12-24T03:00:00Z', { width: 390, height: 844 }); await p.evaluate(() => document.querySelector('main [data-pop=mo]:not([data-pl])').click()); await p.waitForSelector('[data-lp-mor]', { state: 'visible' });
      /* 30/12/2026: chọn Mentor nằm ở Học phí, form đăng ký không hỏi lại */
      ok(!(await p.$('[data-lp-mt]')), 'form đăng ký không hỏi thêm Mentor');
      { const bad = []; for (const n of [2, 5, 4, 12, 7]) { const r = await p.evaluate((n) => { const e = document.querySelector('[data-lp-mor]'); e.value = n; e.dispatchEvent(new Event('input', { bubbles: true })); return [+e.value, document.querySelector('[data-lp-cart-price]').lastChild.textContent.trim()]; }, n); if (r[0] !== n || r[1] !== vnd(gia(n, 'APTIS', 0))) bad.push([n].concat(r)); } ok(!bad.length, 'form đăng ký: đúng số tháng, đúng giá ' + JSON.stringify(bad)); }
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'điện thoại không tràn ngang'); await p.close();
      const q = await open('vstep/', '2026-12-24T03:00:00Z'), MU = D.goal.D.MENTOR_UNITS; await q.selectOption('#pl-now', { index: 1 });
      ok(!(await q.$('[data-planner] [data-adm]')), 'Tư vấn không còn chỗ chọn Mentor, chỉ dẫn xuống Học phí');
      ok(!q.errs.length, 'không lỗi mã' + q.errs.join()); 
      /* 4. Mentor và Giáo viên 1-1 (ba nhóm bán, 30/12/2026): đổi người dạy, cách mua, số lượng tại chỗ, đúng giá app; tin nhắn tư vấn viên ghi đúng lựa chọn */
      if (D.ban.tutor) { const T = D.ban.tutor, bam = (v) => q.evaluate((v) => document.querySelector('[data-k1goc] [data-k1="' + v + '"]').click(), v), gia1 = () => q.$eval('[data-k1goc] [data-k1tien]', (x) => x.textContent), keo = (i) => q.evaluate((i) => { const e = document.querySelector('[data-k1goc] .pl-range'); e.value = i; ['input', 'change'].forEach((t) => e.dispatchEvent(new Event(t, { bubbles: true }))); }, i), chu = () => q.$eval('[data-k1goc]', (x) => x.innerText.replace(/\u00a0/g, ' ')), G1 = (n) => T.gia.find((r) => +r.buoi === n);
        ok(!(await q.$('[data-k1goc] [data-k1^="goi:"]')) && !(await q.$('[data-k1goc] [data-k1^="lv:"]')), 'ba nhóm: không còn chọn gói nhu cầu, mục tiêu');
        for (const [c, n] of [['day', 3], ['month', 6]]) { await bam('ai:mentor'); await bam('cach:' + c); await keo(n - 1); const t = await chu(), g = await gia1(); ok(g === vnd(w.App.unitPrice(MU[c], n)) && /Cách gặp Mentor/.test(t) && /Không bao gồm/.test(t) && /Cần có gói app còn hạn/.test(t), 'Mentor ' + n + ' ' + MU[c].dv + ' đúng giá app, có Bao gồm, Cách gặp Mentor: ' + g); }
        for (const [ai, cot] of [['mentor', 'mentor'], ['gv', 'gv']]) { await bam('ai:' + ai); if (ai === 'mentor') await bam('cach:buoi'); for (const n of [1, 5, 10, 15, 20]) { await keo(n - 1); const g = await gia1(); ok(g === vnd(G1(n)[cot]), ai + ' 1-1, ' + n + ' buổi: ' + g); } }
        const tr = await chu(); ok(!(await q.$('[data-k1goc] [data-k1^="cach:"]')) && !/gói app/i.test(tr), 'Giáo viên 1-1 chỉ theo buổi, không nhắc gói app');
        await keo(9); await q.evaluate(() => document.querySelector('[data-k1goc] [data-k1hoi]').click()); await q.waitForTimeout(400); const t = await q.evaluate(() => (document.body.innerText + [...document.querySelectorAll('textarea')].map((x) => x.value).join()).replace(/\u00a0/g, ' ')); ok(/Giáo viên 1-1/.test(t) && t.includes('10 buổi') && t.includes(vnd(G1(10).gv)), 'tin nhắn ghi đúng người dạy, số buổi, giá'); }
      await q.close(); }
  } catch (e) { ok(false, 'bài kiểm dừng giữa chừng: ' + e.message.slice(0, 300)); }
  await b.close(); sv.close(); return { fail };
};
module.exports = { run };
if (require.main === module) run().then((r) => { console.log(r.fail ? r.fail + ' lỗi' : 'Đạt'); process.exit(r.fail ? 1 : 0); });
