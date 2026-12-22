-- Tài trợ thành viên (luồng [afi], docs/luong/tai-tro.md). Từ 22/12/2026 danh sách mã nằm ở đây (trước đó ở Google Sheet của app).
-- data là toàn bộ bản ghi; các cột rời để tìm nhanh và chặn trùng mã. Người và câu lạc bộ là nhiều với nhiều, nối qua web_tt_phan_cong.
create table if not exists web_tt_truong (id text primary key, stt bigserial, data jsonb not null);
create table if not exists web_tt_cau_lac_bo (id text primary key, stt bigserial, data jsonb not null);
create table if not exists web_tt_truong_nhom (id text primary key, stt bigserial, data jsonb not null);
create index if not exists web_tt_truong_nhom_bam on web_tt_truong_nhom ((data->>'h'));
create table if not exists web_tt_phan_cong (id text primary key, stt bigserial, data jsonb not null);
create table if not exists web_tt_dot (id text primary key, stt bigserial, data jsonb not null);
create table if not exists web_tt_ma (id text primary key, stt bigserial, ma text not null unique, dot text not null, clb text not null, giu text not null, sdt text not null default '', data jsonb not null);
create index if not exists web_tt_ma_dot on web_tt_ma (dot);
create index if not exists web_tt_ma_clb on web_tt_ma (clb);
create index if not exists web_tt_ma_giu on web_tt_ma (giu);
create index if not exists web_tt_ma_sdt on web_tt_ma (sdt) where sdt <> '';
create table if not exists web_tt_nhat_ky (id bigserial primary key, luc timestamptz not null default now(), ai text not null, viec text not null, dot text, clb text, nhom text, ma text, ct jsonb);
create index if not exists web_tt_nhat_ky_ma on web_tt_nhat_ky (ma);
create table if not exists web_tt_cai_dat (khoa text primary key, gia_tri jsonb, luc timestamptz not null default now());
create table if not exists web_tt_sai (ip text not null, luc timestamptz not null default now());
create index if not exists web_tt_sai_ip on web_tt_sai (ip, luc);
