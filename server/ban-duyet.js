/* Lưu, đọc ý kiến duyệt của trang /ban-duyet/. Quyền: mã suy ra từ khóa nằm sau dấu # của link; ở đây chỉ giữ dấu băm của mã (ban-duyet.json, do dung.js ghi).
   Nội dung ý kiến mã hóa ở trình duyệt, máy chủ chỉ cất. */
const C = require('crypto');
const db = require('./db');
const KHO = [require('./ban-duyet.json').h, require('./ban-gia.json').h]; /* mỗi trang một khóa, một kho riêng: /ban-duyet/ và /ban-gia/ */
const TOI_DA = 3000; /* tổng số lần lưu, chặn gửi dồn làm đầy database */

module.exports = async (body, fail) => {
  const ma = String(body.ma || '');
  const h = C.createHash('sha256').update(ma).digest('hex');
  if (ma.length > 100 || !KHO.some((k) => C.timingSafeEqual(Buffer.from(h), Buffer.from(k)))) fail(403, 'link', 'Link không đúng hoặc đã hết hiệu lực');
  if (body.viec === 'luu') {
    const muc = String(body.muc || ''), v = String(body.v || '');
    if (!/^[a-z0-9-]{1,60}$/.test(muc) || !/^[A-Za-z0-9+/]{30,16000}={0,2}$/.test(v)) fail(400, 'data', 'Ghi chú quá dài hoặc không đúng dạng');
    /* thay = lần lưu mới nhất người gửi đang thấy: có người vừa lưu sau đó thì báo lại, không lặng lẽ đè lên */
    if (body.thay !== undefined) {
      const c = await db.q('select coalesce(max(id), 0) as id from web_ban_duyet where kho = $1 and muc = $2', [h, muc]);
      if (Number(c.rows[0].id) > (Number(body.thay) || 0)) fail(409, 'co_moi', 'Có người vừa cho ý kiến mục này');
    }
    const r = await db.q('insert into web_ban_duyet (kho, muc, v) select $1, $2, $3 where (select count(*) from web_ban_duyet where kho = $1) < $4 returning id, luc', [h, muc, v, TOI_DA]);
    if (!r.rows.length) fail(429, 'full', 'Đã quá số lần lưu cho phép');
    return { ok: true, id: Number(r.rows[0].id), luc: r.rows[0].luc };
  }
  const r = await db.q('select id, muc, v, luc from web_ban_duyet where kho = $1 order by id', [h]);
  return { ok: true, ds: r.rows.map((x) => ({ id: Number(x.id), muc: x.muc, v: x.v, luc: x.luc })) };
};
