/* Đo khối nhiều cột: cột ngắn để trống một đầu so với cột cao bên cạnh (anh góp ý 22/12/2026).
   Báo lỗi khi khoảng trống lệch về một phía quá 120px mà cột ngắn không dính theo khi cuộn (position: sticky),
   và khi phần dính bị menu trên che hay bị cắt đáy.
   Chạy riêng:  node scripts/kiem-tra-cot.js [địa chỉ]   (kiem-tra.js tự gọi)
   Bỏ qua chân trang: các cột liên kết dài ngắn khác nhau là bình thường. */
const TRANG = ['/', '/vstep/', '/aptis/', '/toeic/', '/landing/v1/', '/landing/v2/', '/landing/v3/', '/landing/v4/', '/landing/v5/', ...require('./chinh-sach-ds.js').slugs().map((x) => '/' + x + '/'), '/404.html'].filter((t) => !/^\/(vstep|aptis|toeic)\/$/.test(t) || require('fs').existsSync(require('path').join(__dirname, '..', t))) /* kỳ thi app đang ẩn thì không có trang */;
const CO = [[1440, 900], [1100, 800], [820, 1100]];
/* màn thấp, bấm từng nút của bộ tính lộ trình rồi đo lại: cột dính đổi chiều cao theo lựa chọn */
const CO_BAM = [[1366, 650], [1440, 760], [900, 800]], TRANG_BAM = ['/', '/vstep/', '/toeic/', '/landing/v3/'].filter((t) => TRANG.includes(t));
const LECH = 120;

/* Chạy trong trình duyệt. goc: chỉ đo bên trong phần tử này (popup), bỏ trống thì đo cả trang */
function do_(LECH, goc) {
  const loi = [], cat = (r, el, root) => { let t = r.top, b = r.bottom, l = r.left, q = r.right;
    for (let e = el.parentElement; e && e !== root.parentElement; e = e.parentElement) { const c = getComputedStyle(e);
      if (c.overflowY !== 'visible' || c.overflowX !== 'visible') { const x = e.getBoundingClientRect(); t = Math.max(t, x.top); b = Math.min(b, x.bottom); l = Math.max(l, x.left); q = Math.min(q, x.right); } }
    return { top: t, bottom: b, width: q - l, height: b - t }; };
  /* mép trên, mép dưới của phần nhìn thấy: chữ, ảnh, nút, nền có màu; bỏ phần bị khung cắt */
  const nhin = (root) => { let t = 1e9, b = -1e9; const w = document.createTreeWalker(root, 5); let n = root;
    do { let r; const E = n.nodeType === 3 ? n.parentElement : n; if (E.checkVisibility && !E.checkVisibility()) continue; /* phần đang gập (details) không tính */
      if (n.nodeType === 3) { if (!n.data.trim()) continue; const g = document.createRange(); g.selectNodeContents(n); r = cat(g.getBoundingClientRect(), n, root); }
      else { const c = getComputedStyle(n); if (c.visibility === 'hidden') continue;
        if (!/^(img|video|svg|input|select|button|canvas)$/i.test(n.tagName) && /^(rgba\(.*, 0\)|transparent)$/.test(c.backgroundColor) && c.backgroundImage === 'none' && c.borderTopWidth === '0px') continue;
        r = cat(n.getBoundingClientRect(), n, root); }
      if (r.width < 3 || r.height < 3) continue; t = Math.min(t, r.top); b = Math.max(b, r.bottom);
    } while ((n = w.nextNode())); return { t, b }; };
  const top = document.querySelector('.top'), menu = top ? top.offsetHeight : 0;
  const pham = goc ? document.querySelector(goc) : document;
  if (!pham) return loi;
  pham.querySelectorAll(goc ? '*' : 'main *').forEach((e) => {
    if (!/grid|flex/.test(getComputedStyle(e).display) || (!goc && e.closest('dialog,[hidden]')) || e.closest('.foot')) return;
    const con = [...e.children].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 150 && r.height > 20 && getComputedStyle(x).position !== 'absolute'; });
    if (con.length < 2) return;
    const O = con.map((x) => ({ x, r: x.getBoundingClientRect(), v: nhin(x) }));
    O.forEach((a) => {
      const canh = O.filter((o) => o !== a && (o.r.left >= a.r.right - 2 || o.r.right <= a.r.left + 2) && o.r.top < a.r.bottom - 10 && a.r.top < o.r.bottom - 10);
      if (!canh.length) return;
      const cung = O.filter((o) => o !== a && o.r.left < a.r.right - 10 && o.r.right > a.r.left + 10); /* xếp chồng cùng cột, che bớt chỗ trống */
      const T = Math.min(...canh.map((o) => o.v.t)), B = Math.max(...canh.map((o) => o.v.b));
      let tren = Math.max(0, a.v.t - T), duoi = Math.max(0, B - a.v.b);
      cung.forEach((o) => { if (o.v.b <= a.v.t + 5) tren = 0; if (o.v.t >= a.v.b - 5) duoi = 0; });
      const st = [a.x, ...a.x.querySelectorAll('*')].find((y) => getComputedStyle(y).position === 'sticky');
      const ten = ((e.closest('section') || {}).id || (e.closest('dialog') ? 'popup' : '?')) + ' › ' + String(a.x.className || a.x.tagName).split(' ').slice(0, 2).join('.');
      if (st) { const k = st.getBoundingClientRect().height, z = k / (st.offsetHeight || 1), y = (parseFloat(getComputedStyle(st).top) || 0) * z;
        if (!goc && y < menu * z && k + menu * z + 20 < innerHeight) loi.push(`${ten}: phần dính nằm dưới menu (top ${Math.round(y)}, menu ${Math.round(menu * z)})`);
        if (!goc && k + y > innerHeight + 2) loi.push(`${ten}: phần dính bị cắt đáy ${Math.round(k + y - innerHeight)}px`);
        if (duoi > LECH) return; }
      if (Math.abs(tren - duoi) > LECH) loi.push(`${ten}: trống trên ${Math.round(tren)}px, dưới ${Math.round(duoi)}px`);
    });
  });
  return [...new Set(loi)];
}

async function run(browser, base, log = console.log) {
  let fail = 0;
  for (const [w, h] of CO) {
    const p = await browser.newPage({ viewport: { width: w, height: h } });
    await p.route(/googletagmanager|google-analytics|facebook/, (r) => r.abort());
    for (const t of TRANG) {
      await p.goto(base + t, { waitUntil: 'load' });
      await p.addStyleTag({ content: '.rv{opacity:1!important;transform:none!important}' });
      await p.evaluate(() => Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.decode().catch(() => 0); })));
      await p.waitForTimeout(250);
      const L = await p.evaluate(`(${do_})(${LECH})`);
      if (L.length) { fail++; log(`FAIL ${w}px ${t} cột lệch: ${L.join(' | ')}`); }
    }
    await p.close();
    log(`ok   ${w}px: đã đo khối nhiều cột trên ${TRANG.length} trang`);
  }
  for (const [w, h] of CO_BAM) {
    const p = await browser.newPage({ viewport: { width: w, height: h } });
    await p.route(/googletagmanager|google-analytics|facebook/, (r) => r.abort());
    for (const t of TRANG_BAM) {
      await p.goto(base + t, { waitUntil: 'load' }); await p.waitForTimeout(250);
      await p.addStyleTag({ content: '.rv{opacity:1!important;transform:none!important}' });
      const n = await p.evaluate(() => document.querySelectorAll('.pl-in .sh-seg button').length), L = new Set();
      for (let i = -1; i < n; i++) {
        await p.evaluate((k) => { const x = document.querySelectorAll('.pl-in .sh-seg button')[k]; if (x && !x.disabled && x.offsetHeight) x.click(); }, i);
        await p.waitForTimeout(80);
        (await p.evaluate(`(${do_})(${LECH})`)).forEach((x) => L.add(x));
      }
      if (L.size) { fail++; log(`FAIL ${w}x${h} ${t} cột lệch: ${[...L].join(' | ')}`); }
    }
    await p.close();
    log(`ok   ${w}x${h}: đã đo bộ tính lộ trình ở mọi lựa chọn`);
  }
  return { fail };
}
module.exports = { run, do_ };
if (require.main === module) (async () => { const b = await require('./chu-thuong.js').chromium.launch(); const r = await run(b, (process.argv[2] || 'http://localhost:8899').replace(/\/$/, '')); await b.close(); process.exit(r.fail ? 1 : 0); })();
