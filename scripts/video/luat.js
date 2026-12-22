/* Luật phụ đề: mỗi câu phải ở trên màn đủ lâu để người vừa đọc vừa nhìn hình đọc xong. Dùng chung cho máy quay và bài kiểm. */
'use strict';
const TOI_DA = 13; /* số tiếng nhiều nhất trong một câu */
const soTieng = (t) => String(t).replace(/[*.,!?:;"“”()]/g, ' ').split(/\s+/).filter(Boolean).reduce((n, x) => n + (/^[A-ZĐ]{4,}$/.test(x) ? 2 : 1), 0); /* VSTEP, APTIS, TOEIC đọc thành 2 tiếng */
/* 1,3 giây (trừ 0,3 giây chữ hiện dần) để mắt tìm thấy câu + 0,36 giây mỗi tiếng (khoảng 165 tiếng một phút, chậm hơn đọc sách vì còn nhìn hình). Khổ dọc xem trên điện thoại: thêm 15% */
const giay = (t, kho) => Math.max(3.2, (1.3 + 0.36 * soTieng(t)) * (kho === 'doc' ? 1.15 : 1));
module.exports = { TOI_DA, soTieng, giay };
