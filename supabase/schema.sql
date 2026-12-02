-- Swipit database schema for Supabase (Postgres).
-- Run this once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Safe to re-run: every statement checks whether the object already exists.
--
-- Security model: Row Level Security is on for every table, and each policy
-- limits a signed-in user to their own rows. No card numbers, CVVs or expiry
-- dates are stored anywhere; at most the last 4 digits, if the user types them.

create extension if not exists pgcrypto;

-- ---------- profiles ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text check (char_length(full_name) <= 80),
  city        text check (char_length(city) <= 60),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Create a profile row automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- cards a user holds (chosen from the catalog) ----------
create table if not exists public.user_cards (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  catalog_id    text not null check (catalog_id ~ '^[a-z0-9-]{3,40}$'),
  nickname      text check (char_length(nickname) <= 40),
  last4         text check (last4 ~ '^[0-9]{4}$'),
  credit_limit  integer check (credit_limit between 0 and 100000000),
  due_day       smallint check (due_day between 1 and 31),
  created_at    timestamptz not null default now()
);
create index if not exists user_cards_user_idx on public.user_cards (user_id);

-- ---------- transactions / payments logged in the app ----------
create table if not exists public.transactions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  card_id      uuid references public.user_cards (id) on delete set null,
  merchant     text not null check (char_length(merchant) between 1 and 80),
  category     text not null check (char_length(category) between 1 and 30),
  amount       numeric(12,2) not null check (amount between -10000000 and 10000000),
  saved        numeric(12,2) not null default 0 check (saved between 0 and 10000000),
  occurred_at  timestamptz not null default now()
);
create index if not exists transactions_user_idx on public.transactions (user_id, occurred_at desc);

-- ---------- browser push subscriptions ----------
create table if not exists public.push_subscriptions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  endpoint    text not null unique check (char_length(endpoint) <= 1000),
  p256dh      text not null check (char_length(p256dh) <= 200),
  auth        text not null check (char_length(auth) <= 100),
  created_at  timestamptz not null default now()
);

-- ---------- AI usage counter (users can read, never write directly) ----------
create table if not exists public.ai_usage (
  user_id  uuid not null references auth.users (id) on delete cascade,
  day      date not null default current_date,
  count    integer not null default 0,
  primary key (user_id, day)
);

-- Atomically count one AI request for the calling user; returns false over the limit.
create or replace function public.bump_ai_usage(daily_limit integer)
returns boolean language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  if auth.uid() is null then return false; end if;
  insert into public.ai_usage (user_id, day, count) values (auth.uid(), current_date, 1)
  on conflict (user_id, day) do update set count = ai_usage.count + 1
  returning count into n;
  return n <= daily_limit;
end $$;
revoke all on function public.bump_ai_usage(integer) from public, anon;
grant execute on function public.bump_ai_usage(integer) to authenticated;

-- ---------- Row Level Security ----------
alter table public.profiles            enable row level security;
alter table public.user_cards          enable row level security;
alter table public.transactions        enable row level security;
alter table public.push_subscriptions  enable row level security;
alter table public.ai_usage            enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "own cards" on public.user_cards;
create policy "own cards" on public.user_cards
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "own transactions" on public.transactions;
create policy "own transactions" on public.transactions
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "own push" on public.push_subscriptions;
create policy "own push" on public.push_subscriptions
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "read own ai usage" on public.ai_usage;
create policy "read own ai usage" on public.ai_usage
  for select to authenticated using (user_id = auth.uid());
