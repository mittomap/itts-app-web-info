/* Repo app không giữ trang html từ 29/12/2026 (trang thật là Next.js). Web chụp ảnh, đọc dữ liệu, quay video từ bản tĩnh của app thì dựng ra trước bằng chính scripts/khung.js của repo app.
   Bản app cũ còn html sẵn thì không làm gì. */
const fs = require('fs'), path = require('path');
module.exports = (APP) => { const f = path.join(APP, 'scripts/khung.js'); if (fs.existsSync(f)) require('child_process').execFileSync(process.execPath, [f, '--neu-cu'], { cwd: APP, stdio: ['ignore', 'ignore', 'inherit'] }); return APP; };
