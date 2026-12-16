-- Bảo mật (16/12/2026), xem docs/bao-mat.md.
-- Cài đặt của máy chủ (không nằm trong nội dung web công khai): admin_path = đường dẫn bí mật của trang Quản trị web.
create table if not exists web_settings (
  key        text primary key,
  value      text not null,
  updated_by uuid references web_users (id) on delete set null,
  updated_at timestamptz not null default now()
);

-- Mật khẩu tạm có hạn: quá hạn chưa đổi thì không đăng nhập được nữa, nhờ người quản trị đặt lại.
alter table web_users add column if not exists temp_until timestamptz;
update web_users set temp_until = now() + interval '3 days' where must_change and temp_until is null;

-- Phiên đăng nhập chuyển từ mã lưu trong trình duyệt (localStorage) sang cookie HttpOnly: phiên cũ bỏ hết, mọi người đăng nhập lại một lần.
delete from web_sessions;
