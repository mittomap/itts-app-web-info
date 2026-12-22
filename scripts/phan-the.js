/* Ảnh, clip "Học một buổi" luôn mở phần có thẻ từ vựng (flashcard) của buổi mẫu. App đổi thứ tự phần (22/12/2026 thêm Mini-test vào đầu buổi, phần sau khóa
   tới khi xong phần trước) thì tạm mở khóa toàn bộ trên máy mẫu rồi tự dò. Đường dẫn trong SHOTS, CLIPS viết đuôi "phan-the".
   Trả về: null = đường dẫn thường, true = đã mở đúng phần, false = không thấy (nơi gọi giữ ảnh, clip cũ). Dùng chung cho sync-from-app.js, record-clips.js. */
module.exports = async (p, base, route) => {
  if (!/\/phan-the$/.test(route)) return null;
  const khoa = (v) => p.evaluate((v) => { const s = window.App.store; s.get().unlockAll = v; s.save(); }, v);
  await khoa(true); let ok = false;
  for (let i = 1; i <= 8 && !ok; i++) {
    await p.goto('about:blank'); await p.goto(base + route.replace(/the$/, i)); await p.waitForTimeout(1300);
    const n = await p.locator('.fc').count(); ok = n > 3 && n < 13; /* bộ thẻ vừa phải để quay gọn */
  }
  await khoa(false);
  return ok;
};
