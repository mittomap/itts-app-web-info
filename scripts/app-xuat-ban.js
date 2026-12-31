/* Bản nội dung admin app vừa xuất bản (giá, giờ trực, thời hạn, liên hệ, tài khoản nhận tiền...). Nguồn giá là admin app; repo app chỉ giữ giá gốc, nên web phải đọc thêm bản này,
   không thì đổi giá trong admin mà web và chính sách vẫn giá cũ (31/12/2026). Dùng ở: sync-from-app.js (đè lên bản gốc trong repo app), server/app.js (theoApp), workflow:
     node scripts/app-xuat-ban.js --moi    in số bản nếu bản đang chạy ở app khác bản web đã lấy (src/app-xuat-ban.json); giống nhau hoặc không đọc được thì không in gì
   Địa chỉ: Quản trị web › Cài đặt › Liên kết › Địa chỉ admin app; để trống thì dùng GOC. Khi chuyển hẳn app sang tên miền riêng thì ô đó trùng Địa chỉ app học. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), GOC = 'https://app.thetutors.edu.vn/', TEP = path.join(ROOT, 'src/app-xuat-ban.json');
/* Chỉ lấy phần bán hàng và cài đặt mà web dùng. Không lấy bài học (web đọc theo repo app) và mã giới thiệu (repo này công khai) */
const KHOA = ['_mv', 'EXAMS', 'PATHS', 'COURSE_INFO', 'APP_PLANS', 'EARLY', 'CONSULT', 'MENTOR_ROOM', 'MENTOR', 'MENTOR_UNITS', 'TUTOR', 'CAMPS', 'RULES', 'DISPLAY', 'PAYMENT', 'UI_TEXT', 'CONTACT', 'GOAL'];
const json = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return {}; } };
/* Chỉ đọc từ tên miền của trung tâm, và KHÔNG chạy mã trong file đó: lượt dựng web có khóa database, khóa đăng web */
const DUOC = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && !x.username && (/(^|\.)(thetutors|ieltsthetutors)\.edu\.vn$/.test(x.hostname) || x.hostname === 'mittomap.github.io'); } catch (e) { return false; } };
const goc = () => { const u = String((json(path.join(ROOT, 'src/noi-dung.json')).settings || {}).appAdmin || '').trim(); return (DUOC(u) ? u : GOC).replace(/\/?$/, '/'); };
const daLay = () => +json(TEP).id || 0;
const doi = (ms) => new Promise((r) => setTimeout(r, ms));
const mo = (ms) => fetch(goc() + 'content-data.js?moi=1', { signal: AbortSignal.timeout(ms), headers: { 'User-Agent': 'itts-web' } }).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r; });
/* Chỉ số bản: đọc mấy trăm chữ đầu rồi thôi (cả file hơn 1 MB). Chưa xuất bản lần nào thì 0; không đọc được thì null */
async function soBan(ms = 6000) {
  try { const rd = (await mo(ms)).body.getReader(); let t = ''; while (t.length < 400) { const x = await rd.read(); if (x.done) break; t += Buffer.from(x.value).toString('latin1'); } rd.cancel().catch(() => {});
    const m = t.match(/ITTS_CONTENT_ID = (\d+)/); return m ? +m[1] : /ITTS_CONTENT\b/.test(t) ? 0 : null; } catch (e) { return null; }
}
/* Đọc file content-data.js thành { id, data }: chỉ JSON.parse đúng dòng nội dung. Thiếu, cụt, lạ thì báo lỗi */
function tach(t) {
  const n = String(t).match(/^window\.ITTS_CONTENT = (\{.*\})\s*;?\s*$/m), i = String(t).match(/^window\.ITTS_CONTENT_ID = (\d+);?\s*$/m); if (!n) throw new Error('không thấy nội dung');
  const o = JSON.parse(n[1]), id = i ? +i[1] : 0; return { id, data: id ? Object.fromEntries(KHOA.filter((k) => o[k] !== undefined).map((k) => [k, o[k]])) : {} };
}
/* { id, data }; đọc 3 lần không được thì null */
async function lay() {
  for (let i = 0; i < 3; i++) {
    try { return tach(await (await mo(20000)).text());
    } catch (e) { if (i === 2) { console.warn('Không đọc được bản admin app vừa xuất bản: ' + e.message); return null; } await doi(3000 * (i + 1)); }
  }
}
/* Đoạn nối vào content-data.js của repo app khi mở app trong máy để lấy dữ liệu, chụp ảnh */
const noi = (x) => (x && x.id ? `\n;window.ITTS_CONTENT = Object.assign(window.ITTS_CONTENT || {}, ${JSON.stringify(x.data)});` : '');
/* Mỗi số bản chỉ nhờ GitHub dựng lại một lần trong 2 giờ, ghi ở database nên mọi máy chủ, mọi lịch cùng biết: bản nào dựng hỏng thì không gọi lại mỗi 10 phút, người lạ gọi dồn cũng không sinh thêm lượt */
const xinGoi = async (db, id) => !!(await db.q(`insert into web_settings (key, value) values ('app_moi', $1) on conflict (key) do update set value = excluded.value, updated_at = now() where web_settings.value <> excluded.value or web_settings.updated_at < now() - interval '2 hours' returning key`, [String(+id || 0)])).rows.length;
module.exports = { GOC, KHOA, TEP, goc, daLay, soBan, tach, lay, noi, xinGoi, DUOC };
if (require.main === module && process.argv.includes('--moi')) soBan(15000).then((n) => { if (n && n !== daLay()) console.log(n); });
