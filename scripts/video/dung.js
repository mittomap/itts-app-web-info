#!/usr/bin/env node
/* Dựng video giới thiệu. Chạy: node scripts/video/dung.js ../itts-appweb [--chi trang-chu,vstep] [--ep] [--len]
   1. Dò từng cảnh trên app hiện tại (vài giây một cảnh), so với lần quay trước.  2. Cảnh nào đổi mới quay lại.
   3. Ghép video nào có cảnh đổi.  4. --len: đưa file lên GitHub Release "video" (kho file, không làm phình repo).
   Cảnh hỏng (app đổi nút, đổi trang) thì giữ clip cũ, video cũ vẫn chạy trên web, và báo rõ cảnh nào, bước nào. docs/video.md */
'use strict';
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const M = require('./may'), L = require('./luat'), T = require('./tai');
const K = require('./kich-ban')();
const co = (n) => process.argv.includes(n), gt = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : ''; };
const APP = path.resolve(process.argv[2] || '../itts-appweb'), KHO = T.KHO, LOI = path.join(KHO, 'loi');
require('../app-html.js')(APP);
const DS = path.join(M.WEB, 'src/video.json'), DV = path.join(KHO, 'dau-van.json');
const doc = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return d; } };
const ff = (a, vao) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { input: vao, maxBuffer: 1e8 });
const R = 32, C = 20;
const thuNho = (b64) => ff(['-f', 'image2pipe', '-i', '-', '-vf', `scale=${R}:${C}:flags=area,format=gray`, '-f', 'rawvideo', '-'], Buffer.from(b64, 'base64')).toString('base64');
/* Hai lần dò có khác nhau đủ để quay lại không: chữ trên màn đổi, hoặc hình đổi thấy được */
const khac = (a, b) => {
  if (!a || !b || a.length !== b.length) return 'số bước đổi';
  for (let i = 0; i < a.length; i++) {
    if (a[i].chu !== b[i].chu) return `chữ trên màn đổi ở ${b[i].ten}`;
    const x = Buffer.from(a[i].anh, 'base64'), y = Buffer.from(b[i].anh, 'base64'); let tong = 0, lon = 0; for (let k = 0; k < x.length; k++) { const d = Math.abs(x[k] - y[k]); tong += d; if (d > lon) lon = d; }
    if (lon > 22 || tong / x.length > 1.6) return `hình đổi ở ${b[i].ten}`;
  } return '';
};

(async () => {
  if (K.loi.length) { console.error('Kịch bản sai:\n' + K.loi.join('\n')); process.exit(1); }
  K.nhac.forEach((x) => console.log('::warning::' + x));
  fs.mkdirSync(KHO, { recursive: true }); fs.rmSync(LOI, { recursive: true, force: true }); fs.mkdirSync(LOI);
  await T.tai(['dau-van.json'], { im: true, moi: true });
  const cu = doc(DV, { canh: {} }), ds = doc(DS, { phim: {} }), chi = gt('--chi').split(',').filter(Boolean);
  let commit = ''; try { commit = execFileSync('git', ['-C', APP, 'rev-parse', 'HEAD']).toString().trim(); } catch (e) { /* không phải repo git */ }
  const may = M.bam(['may.js', 'san-khau.html', 'trong-app.js', 'luat.js', 'may-chu.js', 'may-chu-web.js'].map((f) => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\0'));
  /* Cảnh quay trang tài trợ của web còn phải dò lại khi trang đó đổi, không chỉ khi app đổi */
  const webTT = M.bam(['thanh-vien-dac-biet/index.html', 'server/tai-tro.js', ...fs.readdirSync(path.join(M.WEB, 'assets/tai-tro')).map((f) => 'assets/tai-tro/' + f)].map((f) => fs.readFileSync(path.join(M.WEB, f), 'utf8')).join('\0')).slice(0, 12);
  const banCua = (v) => (commit && [].concat(v.canh.mayChu || []).some((l) => l && l.web) ? commit + '+' + webTT : commit);
  const thang = M.ngayQuay().toISOString().slice(0, 7);
  const phim = Object.entries(K.phim).filter(([id, p]) => !p.an && (!chi.length || chi.includes(id))), dangAn = new Set(Object.values(K.phim).filter((p) => p.an).flatMap((p) => p.canh)); /* phim của kỳ thi đang ẩn: giữ bản đã quay */
  const viec = {}, cuaPhim = {};
  for (const [id, p] of phim) for (const kho of ['ngang', 'doc']) {
    cuaPhim[id + '|' + kho] = p.canh.map((c, i) => { const k = `${c}|${kho}|${i ? 0 : 1}`; viec[k] = viec[k] || { k, ten: c, kho, dau: !i, canh: K.canh[c] }; return k; });
    if (p.ket) { const k = `ket-${M.bam(p.ket.chu + '|' + p.ket.phu).slice(0, 6)}|${kho}|0`; viec[k] = viec[k] || { k, ten: 'thẻ kết ' + id, kho, dau: false, canh: { the: { chu: p.ket.chu, phu: p.ket.phu } } }; cuaPhim[id + '|' + kho].push(k); }
  }
  for (const v of Object.values(viec)) v.ma = M.bam(may + JSON.stringify(v.canh) + v.kho + v.dau).slice(0, 12);
  const loi = [], bao = []; let giu = 0, quay = 0; const T0 = Date.now();
  const sv = await M.mayChu(APP), hang = Object.values(viec); let browser = null;
  const lam = async (v) => {
    const c = cu.canh[v.k], ban = banCua(v);
    if (!co('--ep') && c && c.ma === v.ma && c.app === ban && c.thang === thang && commit) { giu++; return; } /* app và kịch bản y nguyên: khỏi dò */
    const o = { goc: sv.goc, app: APP, canh: v.canh, kho: v.kho, dau: v.dau, anhLoi: path.join(LOI, v.k.replace(/\|/g, '-') + '.png') };
    try {
      const d = await M.chayCanh(browser, { ...o, ra: null }), van = d.van.map((x) => ({ ...x, anh: thuNho(x.anh) }));
      const vi = co('--ep') ? 'bắt buộc quay lại' : !c ? 'cảnh mới' : c.ma !== v.ma ? 'kịch bản hoặc máy quay đổi' : khac(c.van, van);
      if (!vi) { c.app = ban; c.thang = thang; giu++; return; }
      const tam = path.join(KHO, `tam-${process.pid}-${v.k.replace(/\|/g, '-')}.mp4`), q = await M.chayCanh(browser, { ...o, ra: tam });
      const tep = `canh-${v.k.split('|').slice(0, 2).join('-')}${v.dau ? '-dau' : ''}-${M.bam(fs.readFileSync(tam)).slice(0, 8)}.mp4`; fs.renameSync(tam, path.join(KHO, tep));
      for (const x of q.phuDe) if (!v.canh.the && x.giay < L.giay(x.chu, v.kho) - .1) throw new Error(`câu "${x.chu}" chỉ hiện ${x.giay} giây, cần ${L.giay(x.chu, v.kho).toFixed(1)}`);
      if (q.loiTrang.length) bao.push(`${v.ten} (${v.kho}): app báo lỗi trong lúc quay: ${q.loiTrang[0]}`);
      cu.canh[v.k] = { ma: v.ma, app: ban, thang, van, tep, dai: q.dai, phuDe: q.phuDe }; quay++;
      console.log(`  quay ${v.ten} (${v.kho}): ${vi}, ${q.dai} giây, ${Math.round(fs.statSync(path.join(KHO, tep)).size / 1024)} KB`);
    } catch (e) { const s = `cảnh ${v.ten} (${v.kho})${e.buoc ? ', ' + e.buoc : ''}: ${e.message.split('\n')[0]}`; loi.push(s); console.log(`::error::Video: ${s}. ${c ? 'Giữ clip cũ' : 'Chưa có clip cũ'}, sửa ở video/canh/${v.k.split('|')[0]}.json`); }
  };
  if (hang.length) { browser = await M.chromium.launch(); await Promise.all(Array.from({ length: +gt('--cung-luc') || 3 }, async () => { while (hang.length) await lam(hang.shift()); })); await browser.close(); }
  sv.dong();

  /* ---- Ghép ---- */
  let ghep = 0;
  for (const [id, p] of phim) for (const kho of ['ngang', 'doc']) {
    const cs = cuaPhim[id + '|' + kho].map((k) => cu.canh[k]); if (cs.some((c) => !c)) { console.log(`  ${id} (${kho}): còn cảnh chưa quay được, giữ video cũ`); continue; }
    const ma = M.bam(cs.map((c) => c.tep).join()).slice(0, 8), ten = `${id}-${kho}-${ma}`, D = ds.phim[id] = ds.phim[id] || {}, cua = D[kho];
    D.ten = p.ten; D.o = p.o || ''; let t = 0; const cau = []; cs.forEach((c) => { (c.phuDe || []).forEach((x) => cau.push(x.chu)); t += c.dai; }); if (kho === 'ngang') D.cau = cau;
    if (cua && cua.tep === ten + '.mp4') continue;
    if (!(await T.tai(cs.map((c) => c.tep)))) { loi.push(`video ${id} (${kho}): không tải được clip cũ từ kho`); continue; }
    const ls = path.join(KHO, 'ghep.txt'); fs.writeFileSync(ls, cs.map((c) => `file '${path.join(KHO, c.tep)}'`).join('\n'));
    const ra = path.join(KHO, ten + '.mp4'); ff(['-f', 'concat', '-safe', '0', '-i', ls, '-c', 'copy', '-movflags', '+faststart', ra]); fs.rmSync(ls);
    ff(['-i', ra, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '82', path.join(KHO, ten + '.webp')]);
    ff(['-i', ra, '-frames:v', '1', '-vf', `scale=${kho === 'doc' ? 720 : 960}:-2:flags=lanczos`, '-c:v', 'libwebp', '-quality', '78', path.join(KHO, ten + '-nho.webp')]);
    D[kho] = { tep: ten + '.mp4', bia: ten + '.webp', biaNho: ten + '-nho.webp', w: M.KHO[kho].ra[0], h: M.KHO[kho].ra[1], dai: +t.toFixed(1), kb: Math.round(fs.statSync(ra).size / 1024), ngay: new Date().toISOString().slice(0, 10) }; ghep++;
    console.log(`  ghép ${id} (${kho}): ${t.toFixed(1)} giây, ${D[kho].kb} KB`);
  }
  for (const id of Object.keys(ds.phim)) if (!K.phim[id]) delete ds.phim[id];
  /* Danh sách cảnh, câu gốc cho Quản trị web hiện ô sửa */
  ds.canh = Object.fromEntries(Object.entries(K.canh).map(([id, c]) => [id, { ten: c.ten, cau: c.buoc.filter((b) => b.noi != null).map((b) => b.goc) }]));
  ds.ket = Object.fromEntries(Object.entries(K.phim).filter(([, p]) => p.ket).map(([id, p]) => [id, { chu: p.ket.gocChu, phu: p.ket.gocPhu }]));
  ds.loi = loi; const song = new Set(); Object.values(ds.phim).forEach((p) => ['ngang', 'doc'].forEach((k) => p[k] && [p[k].tep, p[k].bia, p[k].biaNho].forEach((x) => song.add(x))));
  if (!chi.length) for (const k of Object.keys(cu.canh)) if (!viec[k] && !dangAn.has(k.split('|')[0])) delete cu.canh[k];
  Object.values(cu.canh).forEach((c) => song.add(c.tep));
  fs.writeFileSync(DV, JSON.stringify(cu)); fs.writeFileSync(DS, JSON.stringify(ds, null, 1) + '\n');
  console.log(`Video: ${quay} cảnh quay lại, ${giu} cảnh giữ nguyên, ${ghep} video ghép lại, ${loi.length} lỗi, ${Math.round((Date.now() - T0) / 1000)} giây`);
  bao.forEach((x) => console.log('::warning::' + x));
  if (co('--len')) T.len([...song]);
  if (loi.length) process.exitCode = 2;
})().catch((e) => { console.error(e); process.exit(1); });
