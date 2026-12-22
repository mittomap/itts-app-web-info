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
  if (moi.length) gh(['release', 'upload', TAG, '-R', REPO, ...moi.map((t) => path.join(KHO, t))]);
  gh(['release', 'upload', TAG, '-R', REPO, '--clobber', path.join(KHO, 'dau-van.json')]);
  /* File không còn dùng: giữ thêm 7 ngày rồi xóa cho kho gọn */
  const bo = co.filter((a) => a.name !== 'dau-van.json' && !song.includes(a.name) && Date.now() - new Date(a.createdAt) > 7 * 864e5);
  bo.forEach((a) => gh(['release', 'delete-asset', TAG, a.name, '-R', REPO, '-y'])); console.log(`Kho video: thêm ${moi.length} file, xóa ${bo.length} file cũ`);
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
