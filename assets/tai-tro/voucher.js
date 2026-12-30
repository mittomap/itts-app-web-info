/* Luồng [afi]: voucher của mã kích hoạt (ảnh 1080×1440 vẽ bằng canvas, có QR quét được dẫn tới link kích hoạt). Chữ ở taiTro.text (vc*), sửa ở Quản trị web ›
   Tài trợ thành viên › Chữ và đường dẫn. Dùng ở trang trưởng nhóm (trang.js) và nút Xem thử voucher trong Quản trị web. */
(function (A) {
  if (!A.afi || !A.qrDraw) return;
  const F = A.afi, W = 1080, H = 1440, RED = '#E11D2A', INK = '#12151C', MUTE = '#454C5A';
  const pic = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const font = (w, s) => `${w} ${s}px Plus Jakarta Sans, system-ui, sans-serif`;
  /* Ngắt dòng theo bề rộng; quá số dòng thì thu nhỏ chữ dần */
  const fit = (g, text, w, size, min, maxLines, weight, maxH) => { for (let s = size; ; s -= 2) { g.font = font(weight, s); const L = []; let ln = ''; String(text).split(/[ \n]+/).forEach((x) => { const t = ln ? ln + ' ' + x : x; if (ln && g.measureText(t).width > w) { L.push(ln); ln = x; } else ln = t; }); if (ln) L.push(ln);
    if (L.length <= maxLines && (!maxH || L.length * s * 1.18 <= maxH) && L.every((l) => g.measureText(l).width <= w)) return { L, s }; if (s <= min) { if (L.length > maxLines) { L.length = maxLines; L[maxLines - 1] += '…'; } return { L, s }; } } };
  const vars = (g, club) => ({ clb: club, khoa: F.names(g.cids, g.pct), thang: g.months, giam: g.pct, ma: F.show(g.c), han: F.dmy(g.until), them: F.addTx(g.add) });
  /* Trả về canvas. g: suất như máy chủ trả ({ c, cids, one, months, pct, until }) */
  const draw = async (g, club) => {
    const v = vars(g, club), t = (k) => F.tx(k, v), free = g.pct >= 100;
    try { await Promise.all([700, 500].map((w) => document.fonts.load(font(w, 40), 'Khóa học Tiếng Việt ưđ ' + t('vcTitle') + v.khoa))); } catch (e) { /* dùng chữ hệ thống */ }
    const svg = (A.buddyArt ? A.buddyArt('happy', 220) : A.cam('happy', 220)).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    const [logo, bud] = await Promise.all([pic((A.afi.data.root || '/') + 'assets/img/logo.png'), pic('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg))]);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.wordSpacing = '.07em'; /* canvas không theo CSS */
    /* Nền đỏ thương hiệu, vòng bia ngắm lấy từ logo */
    const bg = c.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#E8323E'); bg.addColorStop(1, '#A3141F'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,.10)'; c.lineWidth = 34; [150, 260, 370, 480].forEach((r) => { c.beginPath(); c.arc(W - 90, 90, r, 0, 7); c.stroke(); });
    /* Thân vé: hai khấc tròn và đường xé */
    const X = 70, Y = 70, w = W - 140, h = 1170, CUT = 625, R = 44, N = 34;
    c.beginPath(); c.moveTo(X + R, Y); c.arcTo(X + w, Y, X + w, Y + h, R); c.lineTo(X + w, Y + CUT - N); c.arc(X + w, Y + CUT, N, -Math.PI / 2, Math.PI / 2, true); c.arcTo(X + w, Y + h, X, Y + h, R); c.arcTo(X, Y + h, X, Y, R); c.lineTo(X, Y + CUT + N); c.arc(X, Y + CUT, N, Math.PI / 2, -Math.PI / 2, true); c.arcTo(X, Y, X + w, Y, R); c.closePath();
    c.save(); c.shadowColor = 'rgba(60,0,5,.35)'; c.shadowBlur = 40; c.shadowOffsetY = 14; c.fillStyle = '#FFFFFF'; c.fill(); c.restore();
    c.strokeStyle = '#D5D9E0'; c.lineWidth = 4; c.setLineDash([14, 14]); c.beginPath(); c.moveTo(X + N + 18, Y + CUT); c.lineTo(X + w - N - 18, Y + CUT); c.stroke(); c.setLineDash([]);
    const L = X + 64, IW = w - 128; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    if (logo) c.drawImage(logo, L, Y + 52, 236, 236 * logo.height / logo.width);
    if (bud) c.drawImage(bud, X + w - 64 - 170, Y + 40, 170, 170);
    /* Nửa trên: ai gửi, khóa gì, được gì */
    let y = Y + 236; c.fillStyle = RED; c.font = font(700, 30); c.fillText(t('vcTitle').toUpperCase(), L, y); y += 50; const from = fit(c, t('vcFrom'), IW, 36, 26, 2, 500); c.fillStyle = MUTE; from.L.forEach((l) => { c.fillText(l, L, y); y += from.s * 1.3; }); y -= from.s * 0.35;
    if (g.one && F.chon(g)) { c.font = font(700, 34); c.fillStyle = INK; c.fillText(t('vcPick'), L, y + 28); y += 62; }
    const gy = Y + CUT - 134, kem = g.add && g.add.length ? fit(c, t('vcAdd'), IW, 32, 24, 2, 600) : null, name = fit(c, F.units({ cids: g.cids, pct: g.pct }).map((u) => u.name.replace(/ /g, '\u00a0')).join(', '), IW, 110, 30, 4, 700, gy - 14 - y - (kem ? kem.L.length * kem.s * 1.3 + 6 : 0)); y += name.s * 0.9; c.fillStyle = INK; name.L.forEach((l) => { c.fillText(l, L, y); y += name.s * 1.18; }); if (kem) { y += kem.s - name.s * 0.9 + 4; c.font = font(600, kem.s); c.fillStyle = MUTE; kem.L.forEach((l) => { c.fillText(l, L, y); y += kem.s * 1.3; }); }
    const gift = fit(c, t(free ? 'vcFree' : 'vcOff'), IW - 72, 44, 28, 1, 700), gw = c.measureText(gift.L[0]).width + 72; c.fillStyle = '#FDECEC'; c.beginPath(); c.moveTo(L + 42, gy); c.arcTo(L + gw, gy, L + gw, gy + 84, 42); c.arcTo(L + gw, gy + 84, L, gy + 84, 42); c.arcTo(L, gy + 84, L, gy, 42); c.arcTo(L, gy, L + gw, gy, 42); c.fill(); c.fillStyle = '#B4141F'; c.fillText(gift.L[0], L + 36, gy + 42 + gift.s * 0.36);
    /* Nửa dưới: QR, mã, cách dùng */
    const Q = 372, qy = Y + CUT + 46; A.qrDraw(c, F.link(g.c), L - 26, qy - 10, Q, INK); const TX = L + Q + 12, TW = X + w - 48 - TX;
    c.fillStyle = MUTE; c.font = font(500, 30); c.fillText(t('vcCode'), TX, qy + 52); const code = fit(c, v.ma, TW, 58, 36, 1, 700); c.fillStyle = RED; c.fillText(v.ma, TX, qy + 122);
    let sy = qy + 182; String(t(!free ? 'vcStepsPay' : g.one && F.chon(g) ? 'vcStepsPick' : 'vcSteps')).split('\n').filter(Boolean).slice(0, 4).forEach((s) => { const k = fit(c, s, TW, 34, 28, 2, 500); c.fillStyle = INK; k.L.forEach((l) => { c.fillText(l, TX, sy); sy += k.s * 1.25; }); sy += 10; });
    if (g.until) { c.fillStyle = INK; const e = fit(c, t('vcHan'), IW, 34, 26, 1, 700); c.fillText(e.L[0], L, Y + h - 46); }
    /* Chân */
    c.textAlign = 'center'; c.fillStyle = '#FFFFFF'; const f1 = fit(c, t('vcFoot'), w, 34, 24, 1, 700); c.fillText(f1.L[0], W / 2, 1318); const C = A.contact ? A.contact() : A.CONTACT || {}, hot = C.hotline || C.zalo; if (hot) { const f2 = fit(c, F.tx('vcHelp', { sdt: hot, web: F.link().replace(/^https?:\/\//, '') }), w, 31, 22, 1, 500); c.fillStyle = '#FFFFFF'; c.fillText(f2.L[0], W / 2, 1370); }
    return cv;
  };
  const blobOf = async (g, club) => { const cv = await draw(g, club); return new Promise((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error('blob'))), 'image/png')); };
  const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); };
  const fname = (g) => 'voucher-' + F.show(g.c) + '.png';

  /* Gói nhiều ảnh thành một file .zip (không nén, PNG đã nén sẵn) */
  const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (u) => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  const zip = (files) => { const out = [], cen = []; let off = 0, csz = 0; const d = new Date(), tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(({ name, u }) => { const n = new TextEncoder().encode(name), c = crc(u), head = (sig, more) => { const b = new DataView(new ArrayBuffer(sig === 0x04034b50 ? 30 : 46)); b.setUint32(0, sig, true); let p = 4; if (more) { b.setUint16(p, 20, true); p += 2; } [20, 0, 0, tm, dt].forEach((x) => { b.setUint16(p, x, true); p += 2; }); [c, u.length, u.length].forEach((x) => { b.setUint32(p, x, true); p += 4; }); b.setUint16(p, n.length, true); if (more) b.setUint32(42, off, true); return new Uint8Array(b.buffer); };
      const l = head(0x04034b50), z = head(0x02014b50, true); out.push(l, n, u); cen.push(z, n); off += l.length + n.length + u.length; csz += z.length + n.length; });
    const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csz, true); e.setUint32(16, off, true); return new Blob(out.concat(cen, [new Uint8Array(e.buffer)]), { type: 'application/zip' }); };
  const saveAll = async (G, club, step) => { const files = []; for (let i = 0; i < G.length; i++) { if (step) step(i + 1); files.push({ name: fname(G[i]), u: new Uint8Array(await (await blobOf(G[i], club)).arrayBuffer()) }); } save(zip(files), 'voucher-' + G.length + '-ma.zip'); };

  /* Hộp xem voucher: ảnh, chia sẻ (bảng chia sẻ của máy có Zalo, Messenger...), tải ảnh, chép lời nhắn. sent: gọi khi đã gửi đi; demo: xem thử trong admin */
  const open = async (g, club, o) => {
    o = o || {}; const { esc, icon } = A, done = () => { if (o.sent) o.sent(g); }; let blob = null, url = '';
    const file = () => new File([blob], fname(g), { type: 'image/png' }), can = () => { try { return !!(navigator.canShare && navigator.canShare({ files: [file()] })); } catch (e) { return false; } };
    try { blob = await blobOf(g, club); } catch (e) { A.toast('Chưa tạo được ảnh voucher. Bạn chép lời nhắn để gửi nhé.', { type: 'err' }); return; }
    url = URL.createObjectURL(blob); const share = can(), touch = matchMedia('(pointer: coarse)').matches, el = document.createElement('div');
    el.className = 'dlg-back'; el.innerHTML = `<section class="dlg vc-dlg" role="dialog" aria-modal="true" aria-labelledby="vc-t"><button type="button" class="dlg-x" data-vc="x" aria-label="Đóng">×</button><h2 id="vc-t">${o.demo ? 'Xem thử voucher' : 'Voucher ' + F.show(g.c)}</h2><img class="vc-img" src="${url}" width="${W}" height="${H}" alt="Voucher ${esc(F.names(g.cids, g.pct))}, mã ${F.show(g.c)}, có mã QR mở khóa">
      <div class="vc-act">${share && !o.demo ? `<button type="button" class="btn b-r" data-vc="share">${icon.share(16)} ${esc(F.tx('vcShare'))}</button>` : ''}<button type="button" class="btn ${share && !o.demo ? 'b-o' : 'b-r'}" data-vc="save">${esc(F.tx('vcSave'))}</button>${o.demo ? '' : `<button type="button" class="btn b-o" data-vc="msg">${icon.copy(15)} Chép lời nhắn</button>`}</div>${o.demo ? '<p class="muted afi-help">Mã và link trong ảnh này chỉ để xem, không dùng được.</p>' : `<p class="muted afi-help">${esc(F.tx(share ? 'vcTipTouch' : touch ? 'vcTipHold' : 'vcTip'))}</p>`}</section>`;
    const prev = document.activeElement, end = () => { el.remove(); document.removeEventListener('keydown', key, true); window.removeEventListener('hashchange', end); setTimeout(() => URL.revokeObjectURL(url), 8000); if (prev && prev.isConnected) prev.focus({ preventScroll: true }); };
    const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); end(); return; } if (e.key !== 'Tab') return; const B = [...el.querySelectorAll('button')], a = B[0], z = B[B.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } };
    el.addEventListener('click', async (e) => { if (e.target === el) return end(); const b = e.target.closest('[data-vc]'); if (!b) return; e.stopPropagation(); const k = b.dataset.vc;
      if (k === 'x') end(); else if (k === 'save') { save(blob, fname(g)); A.toast('Đã tải ảnh voucher'); if (!o.demo) done(); } else if (k === 'msg') { F.copy(F.message(g, club), 'Đã chép lời nhắn'); done(); }
      else if (k === 'share') { const m = F.message(g, club); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(m).catch(() => {}); try { await navigator.share({ files: [file()], text: m }); done(); A.toast('Nếu tin nhắn chưa có link, bạn dán lời nhắn đã được chép sẵn vào cùng cuộc trò chuyện nhé.', { long: true }); } catch (er) { if (!er || er.name !== 'AbortError') A.toast('Máy không mở được bảng chia sẻ. Bạn tải ảnh rồi gửi nhé.', { type: 'warn' }); } } });
    document.addEventListener('keydown', key, true); window.addEventListener('hashchange', end); document.body.appendChild(el); (el.querySelector('.vc-act .btn') || el).focus({ preventScroll: true });
  };
  /* Điện thoại có bảng chia sẻ nhận file: gửi nhiều voucher một lần. Zalo, Messenger nhận tối đa khoảng 10 ảnh mỗi lượt nên chia nhóm 10; mỗi nhóm một nút */
  const PER = 10;
  const canMany = () => { try { return matchMedia('(pointer: coarse)').matches && !!navigator.canShare && navigator.canShare({ files: [new File([new Uint8Array(8)], 'a.png', { type: 'image/png' })] }); } catch (e) { return false; } };
  const openMany = async (G, club, sent) => {
    const { esc, icon } = A, T = (k, v) => esc(F.tx(k, v)), files = [], sentG = new Set(); let stop = false, err = false; const N = Math.ceil(G.length / PER), el = document.createElement('div'); el.className = 'dlg-back';
    const paint = () => { const n = files.length, busy = n < G.length;
      el.innerHTML = `<section class="dlg vc-dlg" role="dialog" aria-modal="true" aria-labelledby="vc-t" tabindex="-1"><button type="button" class="dlg-x" data-vc="x" aria-label="Đóng">×</button><h2 id="vc-t">${T('vmTitle', { n: G.length })}</h2>
        ${err ? `<p class="er-err" role="alert">Chưa tạo được voucher. Bạn đóng hộp này rồi thử lại nhé.</p>` : busy ? `<div role="status"><p class="muted">${T('vmBusy', { i: n + 1, n: G.length })}</p><span class="bar" aria-hidden="true"><i style="width:${Math.round(n / G.length * 100)}%"></i></span></div>`
          : `<div class="vc-many">${Array.from({ length: N }, (_, i) => { const m = Math.min(PER, G.length - i * PER), ok = sentG.has(i); return `<button type="button" class="btn ${ok || i > [...Array(N).keys()].find((x) => !sentG.has(x)) ? 'b-o' : 'b-r'}" data-vcg="${i}">${ok ? icon.check(16) : icon.share(16)} ${N > 1 ? T('vmBtnGroup', { i: i + 1, m }) : T('vmBtn', { m })}</button>`; }).join('')}</div><p class="muted afi-help">${T('vmTip')}</p><button type="button" class="btn b-link" data-vc="zip">${T('vmZip')}</button>`}</section>`; };
    const end = () => { stop = true; el.remove(); document.removeEventListener('keydown', key, true); window.removeEventListener('hashchange', end); };
    const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); end(); } };
    el.addEventListener('click', async (e) => { if (e.target === el) return end(); const b = e.target.closest('[data-vc],[data-vcg]'); if (!b) return; e.stopPropagation();
      if (b.dataset.vc === 'x') return end(); if (b.dataset.vc === 'zip') { A.busyBtn(saveAll(G, club).then(() => sent(G)), b); return; }
      const i = +b.dataset.vcg, S = G.slice(i * PER, i * PER + PER), text = S.map((g) => F.show(g.c) + '  ' + F.link(g.c)).join('\n'); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(() => {});
      try { await navigator.share({ files: files.slice(i * PER, i * PER + PER) }); sentG.add(i); sent(S); paint(); } catch (er) { if (!er || er.name !== 'AbortError') A.toast('Máy này không mở được bảng chia sẻ. Bạn bấm tải cả loạt về rồi gửi nhé.', { type: 'warn' }); } });
    document.addEventListener('keydown', key, true); window.addEventListener('hashchange', end); document.body.appendChild(el); paint(); el.querySelector('.dlg').focus({ preventScroll: true });
    try { for (const g of G) { if (stop) return; files.push(new File([await blobOf(g, club)], fname(g), { type: 'image/png' })); if (!stop) paint(); } } catch (e) { err = true; paint(); }
  };
  A.voucher = { draw, blobOf, open, saveAll, canMany, openMany };
})(window.App);
