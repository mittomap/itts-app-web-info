-- Ý kiến duyệt ở trang /ban-duyet/ (docs/luong/trang-ban-hang.md mục "Trang bản duyệt"). v là chữ đã mã hóa ở trình duyệt, máy chủ không đọc được.
-- Chỉ thêm dòng, không đè: dòng mới nhất của mỗi mục là ý kiến hiện tại, các dòng trước là lịch sử.
create table if not exists web_ban_duyet (id bigserial primary key, kho text not null, muc text not null, v text not null, luc timestamptz not null default now());
create index if not exists web_ban_duyet_kho on web_ban_duyet (kho, id);
