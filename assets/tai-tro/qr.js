/* Mã QR thật (quét được), không dùng thư viện ngoài. A.qr(chuỗi) trả { n, on(hàng, cột) }; A.qrDraw vẽ lên canvas. Kiểu byte UTF-8, sửa lỗi mức M,
   phiên bản 1 đến 10 (tối đa 213 byte), đủ cho link kích hoạt và chuỗi chuyển khoản. Đã đọc ngược lại bằng jsQR 215 chuỗi đủ mọi độ dài; scripts/afi-test.js tự đọc lại voucher nếu máy có jsqr. */
(function (A) {
  const TOT = [26, 44, 70, 100, 134, 172, 196, 242, 292, 346], ECC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLK = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
  const POS = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 255; };
  const divisor = (d) => { const r = Array(d).fill(0); r[d - 1] = 1; let root = 1; for (let i = 0; i < d; i++) { for (let j = 0; j < d; j++) { r[j] = mul(r[j], root); if (j + 1 < d) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; };
  const remain = (data, div) => { const r = div.map(() => 0); data.forEach((b) => { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= mul(c, f); }); }); return r; };
  A.qr = (text) => {
    const bytes = [...new TextEncoder().encode(String(text))]; let v = 0;
    while (v < 10 && 4 + (v < 9 ? 8 : 16) + bytes.length * 8 > (TOT[v] - ECC[v] * BLK[v]) * 8) v++;
    if (v >= 10) throw new Error('qr: chuỗi quá dài');
    const cap = TOT[v] - ECC[v] * BLK[v], bits = []; const put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1); };
    put(4, 4); put(bytes.length, v < 9 ? 8 : 16); bytes.forEach((b) => put(b, 8)); put(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 0xEC; data.length < cap; p ^= 0xEC ^ 0x11) data.push(p);
    /* Chia khối, thêm mã sửa lỗi, trộn xen kẽ */
    const nb = BLK[v], short = nb - (TOT[v] % nb), len = Math.floor(TOT[v] / nb), div = divisor(ECC[v]), B = []; let k = 0;
    for (let i = 0; i < nb; i++) { const d = data.slice(k, k += len - ECC[v] + (i < short ? 0 : 1)), e = remain(d, div); if (i < short) d.push(null); B.push(d.concat(e)); }
    const all = []; for (let i = 0; i < B[0].length; i++) B.forEach((b) => { if (b[i] != null) all.push(b[i]); });
    /* Khung cố định */
    const n = v * 4 + 21, M = Array.from({ length: n }, () => Array(n).fill(0)), X = Array.from({ length: n }, () => Array(n).fill(0));
    const set = (r, c, d) => { if (r >= 0 && c >= 0 && r < n && c < n) { M[r][c] = d ? 1 : 0; X[r][c] = 1; } };
    for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [3, n - 4], [n - 4, 3]].forEach(([r, c]) => { for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(r + y, c + x, d !== 2 && d !== 4); } });
    const P = POS[v], z = P.length - 1; P.forEach((r, i) => P.forEach((c, j) => { if ((i === 0 && j === 0) || (i === 0 && j === z) || (i === z && j === 0)) return; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(r + y, c + x, Math.max(Math.abs(x), Math.abs(y)) !== 1); }));
    const fmt = (m) => { let r = m; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((m << 10) | r) ^ 0x5412, g = (i) => (b >>> i) & 1; /* mức M có mã 00 */
      for (let i = 0; i <= 5; i++) set(i, 8, g(i)); set(7, 8, g(6)); set(8, 8, g(7)); set(8, 7, g(8)); for (let i = 9; i < 15; i++) set(8, 14 - i, g(i));
      for (let i = 0; i < 8; i++) set(8, n - 1 - i, g(i)); for (let i = 8; i < 15; i++) set(n - 15 + i, 8, g(i)); set(n - 8, 8, 1); };
    fmt(0);
    if (v >= 6) { let r = v + 1; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = ((v + 1) << 12) | r; for (let i = 0; i < 18; i++) { const d = (b >>> i) & 1, a = n - 11 + (i % 3), c = Math.floor(i / 3); set(a, c, d); set(c, a, d); } }
    /* Đổ dữ liệu theo đường zíc zắc */
    let i = 0; for (let right = n - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) { const c = right - j, up = ((right + 1) & 2) === 0, r = up ? n - 1 - vert : vert; if (!X[r][c] && i < all.length * 8) { M[r][c] = (all[i >>> 3] >>> (7 - (i & 7))) & 1; i++; } } }
    const MASK = [(r, c) => (r + c) % 2, (r) => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => (Math.floor(c / 3) + Math.floor(r / 2)) % 2, (r, c) => ((r * c) % 2) + ((r * c) % 3), (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2];
    const flip = (m) => { for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!X[r][c] && MASK[m](r, c) === 0) M[r][c] ^= 1; };
    /* Điểm phạt: chuỗi cùng màu, ô vuông 2×2, lệch tỉ lệ đen trắng (đủ để chọn mặt nạ dễ quét) */
    const score = () => { let s = 0, dark = 0; for (let a = 0; a < 2; a++) for (let r = 0; r < n; r++) { let run = 0, last = -1; for (let c = 0; c < n; c++) { const d = a ? M[c][r] : M[r][c]; if (d === last) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else { last = d; run = 1; } if (!a) { dark += d; if (r && c && d === M[r - 1][c] && d === M[r][c - 1] && d === M[r - 1][c - 1]) s += 3; } } } return s + Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10; };
    let best = 0, low = Infinity; for (let m = 0; m < 8; m++) { flip(m); fmt(m); const s = score(); if (s < low) { low = s; best = m; } flip(m); } flip(best); fmt(best);
    return { n, on: (r, c) => !!M[r][c] };
  };
  /* Vẽ vào canvas: ô vuông cạnh sz tại (x, y), đã chừa lề trắng 4 ô theo chuẩn */
  A.qrDraw = (g, text, x, y, sz, color) => { const q = A.qr(text), u = Math.floor(sz / (q.n + 8)), o = Math.round((sz - u * q.n) / 2); g.fillStyle = '#FFFFFF'; g.fillRect(x, y, sz, sz); g.fillStyle = color || '#12151C'; for (let r = 0; r < q.n; r++) for (let c = 0; c < q.n; c++) if (q.on(r, c)) g.fillRect(x + o + c * u, y + o + r * u, u, u); };
})(window.App = window.App || {});
