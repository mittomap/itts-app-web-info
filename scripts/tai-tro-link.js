/* Link, QR tài trợ thành viên phát trước 31/12/2026 trỏ vào web: chuyển thẳng sang cùng trang ở app, giữ nguyên mã. build.js gọi, ghi vào vercel.json.
   Địa chỉ app lấy ở Quản trị web › Cài đặt chung (settings.appUrl): đổi địa chỉ app thì link cũ đi theo. */
const SLUG = 'thanh-vien-dac-biet', MA = ':ma((?:[Tt][Vv]|[Tt][Nn]|truong-nhom)[A-Za-z0-9-]*)';
module.exports = (v, appUrl) => {
  const app = String(appUrl || '').replace(/\/*$/, '/') + SLUG, mine = (r) => r.source.startsWith('/' + SLUG);
  v.redirects = v.redirects.filter((r) => !mine(r)).concat(['', '/', '/' + MA, '/' + MA + '/'].map((d) => ({ source: '/' + SLUG + d, destination: app + '/' + (/:ma/.test(d) ? ':ma' : ''), permanent: false })));
  v.rewrites = v.rewrites.filter((r) => !mine(r)); v.headers = v.headers.filter((r) => !mine(r));
};
