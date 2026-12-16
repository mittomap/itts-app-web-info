-- Máy chủ của website giới thiệu (thetutors.edu.vn): tài khoản quản trị, đăng ký tư vấn, nội dung web.
-- Chuẩn Postgres thường (Vercel Postgres / Neon, hoặc Postgres bất kỳ từ bản 13): đổi nhà cung cấp chỉ cần đổi URL_DATABASE.

-- Tài khoản nhân sự vào Quản trị web. Vai trò: admin (mọi việc + tài khoản), editor (sửa, xuất bản nội dung), sales (xử lý đăng ký tư vấn).
create table if not exists web_users (
  id            uuid primary key default gen_random_uuid(),
  username      text not null,
  email         text not null default '',
  name          text not null default '',
  role          text not null default 'editor' check (role in ('admin', 'editor', 'sales')),
  password_hash text not null,                -- scrypt, không lưu mật khẩu thô
  must_change   boolean not null default false, -- mật khẩu tạm: bắt đổi ở lần đăng nhập sau
  disabled      boolean not null default false,
  created_at    timestamptz not null default now(),
  last_login_at timestamptz
);
create unique index if not exists web_users_username on web_users (lower(username));

-- Phiên đăng nhập: trình duyệt giữ mã phiên, máy chủ chỉ giữ bản băm. Tự gia hạn khi còn dùng.
create table if not exists web_sessions (
  token_hash   text primary key,
  user_id      uuid not null references web_users (id) on delete cascade,
  ua           text not null default '',
  created_at   timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at   timestamptz not null
);
create index if not exists web_sessions_user on web_sessions (user_id);

-- Lần đăng nhập sai (chống dò mật khẩu)
create table if not exists web_login_fails (
  id    bigserial primary key,
  login text not null,
  ip    text not null default '',
  at    timestamptz not null default now()
);
create index if not exists web_login_fails_login on web_login_fails (login, at desc);
create index if not exists web_login_fails_ip on web_login_fails (ip, at desc);

-- Đăng ký tư vấn từ web (popup và form cuối trang). data = mọi ô form gửi lên (gói, giá, mã giới thiệu, nguồn quảng cáo...).
create table if not exists web_leads (
  id         bigserial primary key,
  name       text not null,
  phone      text not null,
  data       jsonb not null default '{}',
  status     text not null default 'Mới',
  handled    text not null default '',        -- ghi chú xử lý của trung tâm
  ip         text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  updated_by uuid references web_users (id) on delete set null
);
create index if not exists web_leads_created on web_leads (created_at desc);
create index if not exists web_leads_ip on web_leads (ip, created_at desc);

-- Nội dung web (thay file src/noi-dung.json tải tay): một bản nháp dùng chung + các bản đã xuất bản.
-- Kiểu json (không phải jsonb) để giữ nguyên thứ tự khóa: thứ tự khối, mục trong file nội dung là thứ tự trên trang.
create table if not exists web_content_draft (
  id         int primary key default 1 check (id = 1),
  data       json not null,
  rev        int not null default 1,          -- tăng mỗi lần lưu, chặn hai người lưu đè nhau
  updated_by uuid references web_users (id) on delete set null,
  updated_at timestamptz not null default now()
);
create table if not exists web_content_versions (
  id          bigserial primary key,
  data        json not null,
  note        text not null default '',
  by_id       uuid references web_users (id) on delete set null,
  created_at  timestamptz not null default now(),
  deployed_at timestamptz                      -- workflow đã dựng và đăng bản này lên web
);

create table if not exists web_admin_log (
  id     bigserial primary key,
  by_id  uuid references web_users (id) on delete set null,
  action text not null,
  target text not null default '',
  detail jsonb,
  at     timestamptz not null default now()
);

-- Tài khoản quản trị đầu tiên (anh yêu cầu 16/12/2026): tên đăng nhập admin, mật khẩu tạm admin, email t8mclub@gmail.com.
-- must_change = true: lần đăng nhập đầu bắt đổi mật khẩu mới vào được Quản trị web.
insert into web_users (username, email, name, role, password_hash, must_change)
values ('admin', 't8mclub@gmail.com', 'Quản trị', 'admin',
        'scrypt$91dfc08d5956871e99fbb8d0ebebe05e$1cea774985f0743b7917419b7f18315dcc074fc4b78c3bc95bc44befd25d807d21fc896f97aa72ef10d4523caa59530fdd564a1342d473fab52f1f2560caeaca',
        true)
on conflict do nothing;
