/* Playwright cho các bài kiểm có đọc chữ trên màn: src/js/ngat-dong.js đổi vài dấu cách thành dấu cách dính (U+00A0) để không gãy dòng,
   nên innerText, textContent đọc ra ở đây được trả về dấu cách thường, bài kiểm cứ so chữ như thường.
   Dùng:  const { chromium } = require('./chu-thuong.js');   Bài đo chỗ xuống dòng (ngat-dong-test.js) thì dùng thẳng playwright. */
const pw = require('playwright');
const doc = () => { [[Node.prototype, 'textContent'], [HTMLElement.prototype, 'innerText']].forEach(([P, k]) => { const d = Object.getOwnPropertyDescriptor(P, k); if (!d || d.get._thuong) return;
  const get = function () { const v = d.get.call(this); return typeof v === 'string' ? v.replace(/\u00a0/g, ' ') : v; }; get._thuong = 1; Object.defineProperty(P, k, Object.assign({}, d, { get })); }); };
/* p.innerText(), locator.textContent()... đọc ở thế giới riêng của Playwright, không qua hàm trên: đổi lại ở phía Node */
const sach = (v) => (typeof v === 'string' ? v.replace(/\u00a0/g, ' ') : Array.isArray(v) ? v.map(sach) : v);
const vaLop = (o) => { const P = Object.getPrototypeOf(o); ['innerText', 'textContent', 'allInnerTexts', 'allTextContents'].forEach((k) => { const f = P[k]; if (typeof f !== 'function' || f._thuong) return; P[k] = async function (...a) { return sach(await f.apply(this, a)); }; P[k]._thuong = 1; }); };
/* p.$(), p.$$(), waitForSelector() trả về ElementHandle: vá lớp đó ở lần đầu gặp */
const vaTay = (o) => { const P = Object.getPrototypeOf(o); ['$', '$$', 'waitForSelector'].forEach((k) => { const f = P[k]; if (typeof f !== 'function' || f._thuong) return; P[k] = async function (...a) { const r = await f.apply(this, a); [].concat(r || []).slice(0, 1).forEach((h) => { vaLop(h); vaTay(h); }); return r; }; P[k]._thuong = 1; }); };
const vaTrang = (p) => { vaTay(p); vaTay(p.mainFrame()); vaLop(p); vaLop(p.mainFrame()); vaLop(p.locator('body')); return p; };
const boc = (T) => new Proxy(T, { get: (t, k) => { const v = t[k]; if (k === 'launch') return async (...a) => trinhDuyet(await t.launch(...a)); if (k === 'launchPersistentContext') return async (...a) => { const c = await t.launchPersistentContext(...a); await c.addInitScript(doc); return c; }; return typeof v === 'function' ? v.bind(t) : v; } });
/* App đang tạm tắt mua (A.PAYMENT.buyOn). Bài kiểm luồng mua, thanh toán dùng require('./chu-thuong.js').muaThu() để bật lại riêng trong trình duyệt kiểm (A.muaOn); bài khác chạy đúng như người dùng thật đang thấy */
let MUA = false, HIEN = false; const batMua = (o) => (MUA || HIEN ? o.addInitScript(([m, h]) => { if (m) window.ITTS_MUA_THU = 1; if (h) window.ITTS_HIEN_THU = 1; }, [MUA, HIEN]) : null);
/* TOEIC đang ẩn với khách, học viên (EXAMS.TOEIC.on). Bài kiểm có vai học viên TOEIC gọi thêm .hienThu() để thấy như lúc đã mở lại; kiểm chính việc ẩn, mở: exam-off-test.js */
const trinhDuyet = (b) => { const nc = b.newContext.bind(b); b.newContext = async (...a) => { const c = await nc(...a); await c.addInitScript(doc); await batMua(c); c.on('page', vaTrang); return c; };
  const np = b.newPage.bind(b); b.newPage = async (...a) => { const p = await np(...a); await p.addInitScript(doc); await batMua(p); return vaTrang(p); }; return b; };
module.exports = Object.assign({}, pw, { chromium: boc(pw.chromium), webkit: boc(pw.webkit), firefox: boc(pw.firefox), muaThu() { MUA = true; return module.exports; }, hienThu() { HIEN = true; return module.exports; } });
