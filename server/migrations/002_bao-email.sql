-- Email báo đăng ký mới (16/12/2026): mã dùng một lần để Apps Script hỏi máy chủ "gửi báo cho ai".
-- Người nhận đặt ở Quản trị web › Cài đặt › Liên kết và form; Apps Script không tự nhận người nhận từ yêu cầu gửi tới.
alter table web_leads add column if not exists sheet_key text;
