/* Đặt lộ trình mẫu của app về mức vừa sức trước khi chụp ảnh, quay clip (dùng chung: sync-from-app.js, record-clips.js).
   Chọn ngày thi, số phút mỗi ngày gần nhất mà app báo "Kịp", để ảnh trên web không hiện cảnh báo "Lộ trình đang quá dày". */
'use strict';
const vuaSuc = async (p, base) => {
  for (const d of [45, 60, 75, 90, 120, 150, 180]) for (const m of [60, 90, 120]) {
    await p.evaluate(([d, m]) => { const A = window.App, s = A.store.get(), t = new Date(Date.now() + d * 864e5); s.profile.examDate = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
      s.plan = Object.assign({}, s.plan, { mins: m, day: '', sig: '', tasks: [] }); A.store.save(); }, [d, m]);
    await p.goto('about:blank'); await p.goto(base + '#/lo-trinh'); await p.waitForTimeout(700);
    if (await p.locator('.pl-ok').count()) { console.log(`  Lộ trình mẫu cho ảnh: thi sau ${d} ngày, ${m} phút mỗi ngày`); return; }
  }
  console.warn('  Lộ trình mẫu vẫn báo quá dày, xem lại dữ liệu mẫu của app');
};
module.exports = { vuaSuc };
