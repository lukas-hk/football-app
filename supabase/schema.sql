-- 在 Supabase Dashboard → SQL Editor 執行此檔案
-- Supabase Auth 已內置 users 表（auth.users），以下只建應用資料表

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text,
  favourite_team text,
  favourite_league text,
  created_at timestamptz default now()
);

create table if not exists public.favourites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('team','league','player')),
  ref_id text not null,
  ref_name text not null,
  created_at timestamptz default now(),
  unique (user_id, kind, ref_id)
);

create table if not exists public.saved_news (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  news_id text not null,
  title text not null,
  url text,
  created_at timestamptz default now(),
  unique (user_id, news_id)
);

-- 用戶註冊後自動建 profile（需在 Auth → Database Webhooks 或用 trigger）
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, username) values (new.id, new.email);
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row Level Security：每人只可讀寫自己的資料
alter table public.profiles enable row level security;
alter table public.favourites enable row level security;
alter table public.saved_news enable row level security;

create policy "本人可讀寫 profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "本人可讀寫 favourites" on public.favourites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "本人可讀寫 saved_news" on public.saved_news
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
