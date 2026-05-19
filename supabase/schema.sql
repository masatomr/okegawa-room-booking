-- 部屋マスタ
create table rooms (
  id text primary key,
  name text not null,
  floor integer not null,
  is_reservable boolean not null default true
);

-- 予約テーブル
create table reservations (
  id uuid primary key default gen_random_uuid(),
  room_id text not null references rooms(id),
  date date not null,
  start_time time not null,
  end_time time not null,
  reserver_name text not null,
  organization text not null,
  created_at timestamptz not null default now(),
  constraint no_overlap exclude using gist (
    room_id with =,
    date with =,
    tsrange(
      (date + start_time)::timestamp,
      (date + end_time)::timestamp
    ) with &&
  )
);

-- インデックス
create index reservations_room_date_idx on reservations (room_id, date);

-- RLS有効化
alter table rooms enable row level security;
alter table reservations enable row level security;

-- 全員が読み取り可能
create policy "rooms_read_all" on rooms for select using (true);
create policy "reservations_read_all" on reservations for select using (true);

-- 誰でも予約作成可能（認証なし）
create policy "reservations_insert_all" on reservations for insert with check (true);

-- 削除はservice_roleのみ（管理者APIで使う）
create policy "reservations_delete_service" on reservations for delete using (auth.role() = 'service_role');

-- 部屋データ挿入
insert into rooms (id, name, floor, is_reservable) values
  ('101', '101号室', 1, true),
  ('102', '102号室', 1, true),
  ('103', '103号室', 1, true),
  ('104', '104号室', 1, true),
  ('105', '105号室', 1, true),
  ('106', '106号室（バプテスマフォント）', 1, true),
  ('107', '107号室', 1, true),
  ('108', '108号室', 1, true),
  ('109', '109号室', 1, true),
  ('201', '201号室', 2, true),
  ('202', '202号室', 2, true),
  ('kitchen', '台所（キッチン）', 2, true),
  ('chapel', '礼拝堂', 2, true);
