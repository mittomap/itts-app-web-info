/* Mọi đường dẫn /api/* chạy hàm này (vercel.json chuyển về đây). Mã ở server/app.js. */
module.exports = require('../server/app').handler;
