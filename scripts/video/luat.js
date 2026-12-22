/* Luật phụ đề: mỗi câu phải ở trên màn đủ lâu để người vừa đọc vừa nhìn hình đọc xong. Dùng chung cho máy quay và bài kiểm. */
'use strict';
const TOI_DA = 13; /* số tiếng nhiều nhất trong một câu */
const soTieng = (t) => String(t).replace(/[*.,!?:;"“”()]/g, ' ').split(/\s+/).filter(Boolean).length;
/* 1 giây để mắt tìm thấy câu + 0,36 giây mỗi tiếng (khoảng 165 tiếng một phút, chậm hơn đọc sách vì còn nhìn hình). Khổ dọc xem trên điện thoại: thêm 15% */
const giay = (t, kho) => Math.max(2.5, (1 + 0.36 * soTieng(t)) * (kho === 'doc' ? 1.15 : 1));
module.exports = { TOI_DA, soTieng, giay };
