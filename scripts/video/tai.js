#!/usr/bin/env node
/* Kho file video = GitHub Release "video" của repo web (công khai). Repo chỉ giữ src/video.json (tên file, độ dài, câu chữ).
   Chạy không tham số: tải mọi video web đang dùng về assets/video/gt/ (bước đầu của npm run build). Mạng lỗi thì web vẫn dựng, khối video tự ẩn. */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const WEB = path.resolve(__dirname, '../..'), KHO = path.join(WEB, 'video/_kho'), NOI = path.join(WEB, 'assets/video/gt');
const REPO = 'mittomap/itts-app-web-info', TAG = 'video', GOC = `https://github.com/${REPO}/releases/download/${TAG}/`;
/* curl chứ không fetch: theo đúng cài đặt proxy, chứng chỉ của máy */
const lay = (t, ra) => { const tam = ra + '.tam'; try { execFileSync('curl', ['-fsSL', '--retry', '3', '--max-time', '180', '-o', tam, GOC + encodeURIComponent(t)], { stdio: ['ignore', 'ignore', 'ignore'] }); fs.renameSync(tam, ra); return true; } catch (e) { fs.rmSync(tam, { force: true }); return false; } };
async function tai(ds, o = {}) { fs.mkdirSync(KHO, { recursive: true }); let du = true; for (const t of ds) { const f = path.join(KHO, t); if (fs.existsSync(f) && !(o.moi && process.env.CI)) continue; if (!lay(t, f)) { du = false; if (!o.im) console.log('  không tải được ' + t); } } return du; }
function len(song) {
  const gh = (a) => execFileSync('gh', a, { cwd: WEB, stdio: ['ignore', 'pipe', 'inherit'] }).toString();
  try { execFileSync('gh', ['release', 'view', TAG, '-R', REPO], { stdio: 'ignore' }); } catch (e) { gh(['release', 'create', TAG, '-R', REPO, '--title', 'Kho video giới thiệu', '--notes', 'Máy tự đưa lên (scripts/video/dung.js). Không sửa tay. Xem docs/video.md.', '--latest=false']); }
  const co = JSON.parse(gh(['release', 'view', TAG, '-R', REPO, '--json', 'assets'])).assets, ten = new Set(co.map((a) => a.name));
  const moi = song.filter((t) => !ten.has(t) && fs.existsSync(path.join(KHO, t)));
  /* Dọn TRƯỚC khi đưa lên, vì GitHub chỉ cho 1.000 file một kho (23/12/2026 đầy kho, quay xong mà không lên được web).
     File không còn dùng: quá 7 ngày thì xóa; kho sắp quá TRAN file thì xóa thêm từ cũ nhất. Không đụng file web đang chạy còn gọi (src/video.json bản đã lưu) và file mới dưới 3 giờ */
  const TRAN = 700; let dangChay = ''; try { dangChay = execFileSync('git', ['show', 'HEAD:src/video.json'], { cwd: WEB, stdio: ['ignore', 'pipe', 'ignore'] }).toString(); } catch (e) { /* chưa có */ }
  const tuoi = (a) => Date.now() - new Date(a.createdAt), cu = co.filter((a) => a.name !== 'dau-van.json' && !song.includes(a.name) && !dangChay.includes('"' + a.name + '"') && tuoi(a) > 3 * 36e5).sort((a, b) => tuoi(b) - tuoi(a));
  const du = co.length + moi.length - TRAN, bo = cu.filter((a, i) => i < du || tuoi(a) > 7 * 864e5);
  /* GitHub lỗi lúc xóa một file cũ thì bỏ qua, lượt sau xóa tiếp (31/12/2026 một lỗi 500 làm mất cả lượt quay 13 phút) */
  let xoa = 0; bo.forEach((a) => { try { gh(['release', 'delete-asset', TAG, a.name, '-R', REPO, '-y']); xoa++; } catch (e) { console.log('Chưa xóa được file cũ ' + a.name + ', để lượt sau'); } });
  if (moi.length) gh(['release', 'upload', TAG, '-R', REPO, ...moi.map((t) => path.join(KHO, t))]);
  gh(['release', 'upload', TAG, '-R', REPO, '--clobber', path.join(KHO, 'dau-van.json')]);
  console.log(`Kho video: thêm ${moi.length} file, xóa ${xoa} file cũ, còn ${co.length + moi.length - xoa} file`);
}
module.exports = { tai, len, KHO };
if (require.main === module) (async () => {
  let D; try { D = JSON.parse(fs.readFileSync(path.join(WEB, 'src/video.json'), 'utf8')); } catch (e) { return; }
  const can = Object.values(D.phim || {}).flatMap((p) => ['ngang', 'doc'].filter((k) => p[k]).flatMap((k) => [p[k].tep, p[k].bia, p[k].biaNho])); if (!can.length) return;
  fs.mkdirSync(NOI, { recursive: true }); for (const f of fs.readdirSync(NOI)) if (!can.includes(f)) fs.rmSync(path.join(NOI, f));
  let thieu = 0; for (const t of can) { const f = path.join(NOI, t), k = path.join(KHO, t); if (fs.existsSync(f)) continue; if (fs.existsSync(k)) fs.copyFileSync(k, f); else if (!lay(t, f)) { thieu++; console.log(`::warning::Không tải được video ${t}, khối video dùng file này sẽ ẩn`); } }
  /* Video dùng trong app (phim có "app": true): thêm bản tên cố định ở assets/vd/ để app gọi, không bị lưu đệm vĩnh viễn như assets/video/ */
  const APPVD = path.join(WEB, 'assets/vd'); fs.rmSync(APPVD, { recursive: true, force: true }); fs.mkdirSync(APPVD, { recursive: true });
  for (const [id, p] of Object.entries(D.phim)) { let co = false; try { co = JSON.parse(fs.readFileSync(path.join(WEB, 'video/phim', id + '.json'), 'utf8')).app; } catch (e) { /* phim đã bỏ */ } if (!co) continue;
    for (const k of ['ngang', 'doc']) if (p[k]) for (const [t, d] of [[p[k].tep, 'mp4'], [p[k].bia, 'webp']]) { const f = path.join(NOI, t); if (fs.existsSync(f)) fs.copyFileSync(f, path.join(APPVD, `${id}-${k}.${d}`)); } }
  console.log(`Video giới thiệu: ${can.length - thieu}/${can.length} file`);
})();
