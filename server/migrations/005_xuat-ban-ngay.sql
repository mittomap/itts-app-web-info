-- Bấm Xuất bản là máy chủ gọi GitHub chạy ngay workflow dựng + đăng web (server/app.js, triggerBuild).
-- build_at: lúc gọi được GitHub; build_err: vì sao chưa gọi được (no_token, http_401, net...). docs/bao-tri.md mục 9.
alter table web_content_versions add column if not exists build_at timestamptz;
alter table web_content_versions add column if not exists build_err text;
