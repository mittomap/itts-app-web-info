-- Ảnh tải lên từ Quản trị web (17/12/2026), xem docs/anh-tai-len.md.
-- id = 20 ký tự đầu mã băm sha256 của chính file: cùng một ảnh tải hai lần chỉ lưu một bản, đường dẫn không bao giờ đổi nội dung (cache lâu được).
-- Web đọc ảnh qua /assets/img/up/<id>.<đuôi>: khi xuất bản, workflow chép ảnh đang dùng vào repo (file tĩnh); ảnh chưa chép thì máy chủ trả từ bảng này.
create table if not exists web_images (
  id         text primary key,
  mime       text not null check (mime in ('image/webp', 'image/png', 'image/jpeg')),
  bytes      bytea not null,
  size       integer not null,
  w          integer,
  h          integer,
  name       text,
  by_id      uuid references web_users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists web_images_created on web_images (created_at desc);
