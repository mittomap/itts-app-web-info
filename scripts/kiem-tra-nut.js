/* Nút theo kênh (docs/10 mục 52b của repo app; anh 31/12/2026: "Tính đồng bộ trong thiết kế bị bỏ sót", nút Tư vấn nổi mở nhiều cách liên hệ mà mang logo Zalo).
   Mở mọi trang ở máy tính và điện thoại, đo bằng nut-kenh-do.js (chép từ app qua sync-from-app.js, sửa ở repo app). Trước đó thử thước đo trên mẫu sai: phải bắt đủ.
   Chạy riêng:  node scripts/kiem-tra-nut.js [địa chỉ]   (kiem-tra.js tự gọi, ~10 giây) */
const DO = require('./nut-kenh-do.js');
const TRANG = ['/', '/vstep/', '/aptis/', '/toeic/', '/landing/v1/', '/landing/v2/', '/landing/v3/', '/landing/v4/', '/landing/v5/', ...require('./chinh-sach-ds.js').slugs().map((x) => '/' + x + '/'), '/thanh-vien-dac-biet/', '/404.html'];
const MAU = '<style>.btn{background:#fff}</style><a class="btn"><svg></svg>Tư vấn qua Zalo</a><a class="btn"><svg class="ic-zl"></svg>Nhắn Zalo</a><a class="btn"><svg class="ic-zl"></svg>Nhận tư vấn</a><button aria-expanded="false"><svg class="ic-zl"></svg>Tư vấn</button><button aria-expanded="false"><svg><path d="M5 4h4l2 5z"/></svg>Liên hệ</button>';
async function run(b, B, log = console.log) {
  const TH = new Map(); let man = 0;
  { const p = await b.newPage(); await p.setContent(MAU); const n = new Set((await p.evaluate(DO)).map((x) => x.loai)).size; await p.close(); if (n !== 5) TH.set('mau', { loai: 'thước đo hỏng', cho: `bắt ${n}/5 kiểu sai ở mẫu`, ten: 'nut-kenh-do.js', chu: '', o: [] }); }
  for (const w of [1366, 390]) { const c = await b.newContext({ viewport: { width: w, height: 800 }, reducedMotion: 'reduce', locale: 'vi-VN' }), p = await c.newPage(); await p.route((u) => !u.href.startsWith(B), (r) => { const u = new URL(r.request().url()); return /^\/assets\//.test(u.pathname) ? r.fetch({ url: B + u.pathname }).then((x) => r.fulfill({ response: x })).catch(() => r.abort()) : r.abort(); }); /* 404.html ghi địa chỉ đầy đủ tới CSS của web thật: lấy bản tại máy */
   
    for (const t of TRANG) { await p.goto(B + t); await p.addStyleTag({ content: '*{transition:none!important}' }); await p.waitForTimeout(150); man++;
      const D = await p.evaluate(DO), them = async (f) => { if (await p.evaluate(f)) { await p.waitForTimeout(120); D.push(...await p.evaluate(DO)); } };
      /* trạng thái bấm mới có: menu điện thoại, bảng nút nổi, khung chép tin, form Tư vấn ở từng kỳ thi, mức, tốc độ; rồi hiện cả nút đang ẩn vì tắt mua */
      await them(() => { const m = document.querySelector('.mnav'); if (m) m.open = true; return !!m; });
      await them(() => { const f = document.querySelector('.fab-btn'); if (f) f.click(); return !!f; });
      if (w > 1000) for (const k of ['exam', 'goal', 'when', 'pace']) for (let i = 0; i < 4; i++) { if (!await p.evaluate(([k, i]) => { const L = document.querySelectorAll(`[data-planner] button[data-k=${k}]`), n = document.querySelector('[data-planner] [data-k=now]'); if (!L[i]) return false; L[i].click(); if (n && !n.value && n.options[1]) { n.value = n.options[1].value; n.dispatchEvent(new Event('change', { bubbles: true })); } return true; }, [k, i])) break; D.push(...await p.evaluate(DO)); }
      await them(() => { document.querySelectorAll('[data-tv]').forEach((e) => e.removeAttribute('data-tv')); document.querySelectorAll('.btn[hidden]').forEach((e) => { e.hidden = false; }); return true; });
      await them(() => { const z = [...document.querySelectorAll('a[data-pop=""]')].find((a) => !a.closest('[data-lead-pop]')); if (z) z.click(); return !!z; });
      for (const x of D) { const k = x.loai + '|' + x.ten + '|' + x.chu; if (!TH.has(k)) TH.set(k, { ...x, o: [] }); if (!TH.get(k).o.includes(`${t} ${w}px`)) TH.get(k).o.push(`${t} ${w}px`); } }
    await c.close(); }
  const L = [...TH.values()]; L.forEach((x) => log(`FAIL ${x.loai}: ${x.cho} · ${x.ten} "${x.chu}" · ${x.o.slice(0, 3).join(', ')}${x.o.length > 3 ? '... ' + x.o.length + ' màn' : ''}`));
  log(L.length ? `FAIL nút theo kênh: ${L.length} chỗ, đã đo ${man} màn` : `ok   nút theo kênh (Zalo, gọi, tư vấn) đúng logo, màu, chữ, đã đo ${man} màn (kiem-tra-nut.js)`); return { fail: L.length ? 1 : 0 };
}
module.exports = { run };
if (require.main === module) (async () => { const b = await require('playwright').chromium.launch(), r = await run(b, (process.argv[2] || 'http://localhost:8799').replace(/\/$/, '')); await b.close(); process.exit(r.fail); })();
