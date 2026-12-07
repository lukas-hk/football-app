-- 圈子帖文表（Phase 1：先建表，發帖功能待 UI 接通後啟用）。
-- 在 Supabase Dashboard → SQL Editor 貼上並執行此檔案。
-- 不影響現有 profiles / favourites / saved_news 表。
create table if not exists public.circle_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade not null,
  circle text not null, -- 例：arsenal、mancity、hkfootball
  title text not null,
  body text not null,
  likes int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.circle_posts enable row level security;

-- 所有人可讀圈子帖文
create policy "所有人可讀圈子帖文"
  on public.circle_posts for select
  using (true);

-- 登入用戶可發帖（只可以自己的 user_id）
create policy "本人可發圈子帖文"
  on public.circle_posts for insert
  with check (auth.uid() = user_id);

-- 本人可改 / 刪自己的帖文
create policy "本人可改自己圈子帖文"
  on public.circle_posts for update
  using (auth.uid() = user_id);

create policy "本人可刪自己圈子帖文"
  on public.circle_posts for delete
  using (auth.uid() = user_id);
