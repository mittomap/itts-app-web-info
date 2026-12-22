/* Chặn câu chữ đã bị loại quay lại (docs/giong-van.md mục "Câu nghe tự nhiên"; bảng đầy đủ: docs/12-cach-viet-cau-chu.md của repo app).
   kiem-tra.js gọi, hoặc chạy riêng: node scripts/kiem-tra-cau-chu.js. Danh sách CAM giữ giống scripts/cau-chu-test.js của repo app. */
const fs = require('fs'), path = require('path');
/* [mẫu, viết lại thế nào] */
const CAM = [
  [/(chưa |không |cho |để )kịp hạn|sát hạn (thi|bạn)/i, 'nói rõ "kịp ngày bạn cần", "chưa kịp trong 3 tháng"'],
  [/kịp hơn/i, 'nói việc cần làm: "Để kịp ngày bạn cần, bạn có thể tăng giờ học mỗi ngày"'],
  [/mua dài/i, '"mua nhiều tháng thì mỗi tháng rẻ hơn"'],
  [/gói[^.]{0,24} mở (cả|mọi)/i, '"bạn học được cả lộ trình"'],
  [/gói[^.,]{0,16} học được (cả|mọi)/i, 'gói không tự học: "Với gói tháng, bạn học được cả lộ trình"'],
  [/vừa trình độ|nhịp vừa sức/i, '"hợp với trình độ", "học vừa sức"'],
  [/cần đầu ra nào|nâng đầu ra/i, '"cần đạt mức nào", "chọn mục tiêu cao hơn"'],
  [/đường (nhanh|rút gọn)/i, '"lộ trình rút gọn"'],
  [/app khuyến nghị/i, '"app gợi ý"'],
  [/được tư vấn trước/i, '"Hỏi tư vấn trước"'],
  [/một hạn chung|vào hạn đang có/i, '"dùng chung một thời hạn", "cộng tiếp vào thời hạn đang có"'],
  [/^đã chép tóm tắt/i, '"Bạn dán tin nhắn này vào Zalo nhé"'],
  [/đậu mục tiêu/i, '"đạt mục tiêu"'],
  [/không ép mua/i, '"không bắt buộc phải mua"'],
  [/giảm thêm giảm|thêm giảm thêm/i, '"mức giảm tăng thêm {buoc}%"'],
  [/trông thế nào/i, '"diễn ra thế nào"']
];
const soat = (t) => CAM.filter(([re]) => re.test(t.trim())).map(([, sua]) => sua);
const run = (log) => {
  const ROOT = path.join(__dirname, '..'), L = [];
  const di = (o, p) => { if (typeof o === 'string') L.push([p, o]); else if (o && typeof o === 'object') Object.keys(o).forEach((k) => di(o[k], p ? p + '.' + k : k)); };
  di(JSON.parse(fs.readFileSync(path.join(ROOT, 'src/noi-dung.json'), 'utf8')), '');
  ['scripts/render.js', 'assets/js/site.js', 'assets/admin/admin.js'].forEach((f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, (x) => x.replace(/[^\n]/g, ' ')).split('\n').forEach((l, i) => (l.match(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|>[^<>`]+</g) || []).forEach((x) => L.push([f + ':' + (i + 1), x.slice(1, -1)]))));
  let fail = 0;
  L.forEach(([p, t]) => soat(t).forEach((sua) => { fail++; log(`FAIL câu chữ ${p} "${t.slice(0, 140)}" → nên viết: ${sua}`); }));
  if (!fail) log(`ok   câu chữ: ${L.length} chuỗi không còn câu cũ đã loại`);
  return { fail };
};
module.exports = { CAM, soat, run };
if (require.main === module) process.exit(run(console.log).fail ? 1 : 0);
