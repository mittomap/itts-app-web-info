/* Chạy TRONG app trước mọi mã của app khi quay video: số ngẫu nhiên cố định, video do máy quay đẩy từng khung, báo khi màn hình đổi. */
(() => {
  let a = 20261222; Math.random = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  if (window === window.top) return;
  window.__ban = true;
  document.addEventListener('DOMContentLoaded', () => {
    const s = document.createElement('style');
    /* Ẩn phần không phải của học viên (nút quản trị), bé nổi che chữ, tour, thanh cuộn */
    const F = (f, u) => [560, 700, 800].map((w) => `@font-face{font-family:'Plus Jakarta Sans';font-weight:${w};src:url(/__web/assets/fonts/plus-jakarta-sans-${f}-wght-normal.woff2) format('woff2');unicode-range:${u}}`).join(''); /* phông của app tải từ Google; lúc quay không ra mạng nên lấy bản lưu sẵn của web. Ba nét như app tải, không có 400, 600 (app docs/10 mục 69) */
    s.textContent = F('vietnamese', 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB') + F('latin-ext', 'U+0100-02BA,U+1E00-1E9F,U+1EF2-1EFF') + F('latin', 'U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2192') + '.toasts,.tpop,.tutor-fab,.adm-tog,.adm-fab,.adm-menu,.chip-adm,.tour,[data-hint-box],a[href*="admin"],.demo-fill{display:none!important}*{scroll-behavior:auto!important;caret-color:transparent!important}::-webkit-scrollbar{display:none}';
    document.head.appendChild(s);
    new MutationObserver(() => { window.__ban = true; }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
  });
  /* Mic, camera, thông báo coi như đã cho phép (cảnh Hỏi Mentor) */
  try { const dv = [{ kind: 'audioinput', deviceId: 'm', label: 'Mic', groupId: '' }, { kind: 'videoinput', deviceId: 'c', label: 'Camera', groupId: '' }]; Object.defineProperty(navigator, 'mediaDevices', { value: { enumerateDevices: () => Promise.resolve(dv), getUserMedia: () => Promise.resolve(new MediaStream()), addEventListener() {}, removeEventListener() {} } });
    navigator.permissions.query = () => Promise.resolve({ state: 'granted', addEventListener() {} }); const N = function () { return { close() {} }; }; N.permission = 'granted'; N.requestPermission = () => Promise.resolve('granted'); window.Notification = N; } catch (e) { /* bỏ qua */ }
  document.addEventListener('scroll', () => { window.__ban = true; }, true);
  for (const k of ['scrollTo', 'scrollBy', 'scrollIntoView']) for (const P of [Element.prototype, window]) if (P[k]) { const f = P[k]; P[k] = function (o, ...r) { return f.call(this, o && typeof o === 'object' ? { ...o, behavior: 'auto' } : o, ...r); }; }
  /* Video: play() chỉ đánh dấu, khung hình do __videoTick đặt theo đồng hồ của video đang quay */
  const M = HTMLMediaElement.prototype, chay = new Set(), bao = (v, t) => v.dispatchEvent(new Event(t));
  Object.defineProperty(M, 'paused', { get() { return !chay.has(this); } });
  M.play = function () { if (!chay.has(this)) { chay.add(this); bao(this, 'play'); bao(this, 'playing'); } return Promise.resolve(); };
  M.pause = function () { if (chay.delete(this)) bao(this, 'pause'); };
  const st = window.setTimeout.bind(window);
  window.__videoTick = async (dt) => {
    let c = false;
    for (const v of [...chay]) {
      if (!v.isConnected && v.tagName === 'VIDEO') { chay.delete(v); continue; }
      if (!v.duration) { v.load && v.readyState === 0 && !v.__tai && (v.__tai = 1, v.load()); continue; }
      const t = Math.min(v.duration, v.currentTime + dt * (v.playbackRate || 1)); c = true;
      await new Promise((r) => { let x = 0; const f = () => { if (!x) { x = 1; r(); } }; v.addEventListener('seeked', f, { once: true }); v.currentTime = t; Promise.resolve(window.__cho ? window.__cho(400) : null).then(f); });
      bao(v, 'timeupdate'); if (t >= v.duration - 0.02) { chay.delete(v); bao(v, 'pause'); bao(v, 'ended'); }
    }
    return c;
  };
})();
