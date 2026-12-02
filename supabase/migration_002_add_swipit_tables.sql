-- Adds the Swipit backend tables to an existing Supabase project WITHOUT changing
-- anything that is already there (existing profiles table, handle_new_user trigger,
-- cards/bookings tables and their policies are left untouched). Additive only.
create extension if not exists pgcrypto;

-- profiles already exists (id, full_name, phone, created_at): add the two columns the API uses.
alter table public.profiles add column if not exists city text check (char_length(city) <= 60);
alter table public.profiles add column if not exists updated_at timestamptz not null default now();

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

create table if not exists public.push_subscriptions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  endpoint    text not null unique check (char_length(endpoint) <= 1000),
  p256dh      text not null check (char_length(p256dh) <= 200),
  auth        text not null check (char_length(auth) <= 100),
  created_at  timestamptz not null default now()
);

create table if not exists public.ai_usage (
  user_id  uuid not null references auth.users (id) on delete cascade,
  day      date not null default current_date,
  count    integer not null default 0,
  primary key (user_id, day)
);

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

alter table public.user_cards          enable row level security;
alter table public.transactions        enable row level security;
alter table public.push_subscriptions  enable row level security;
alter table public.ai_usage            enable row level security;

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

-- Check what was created.
select table_name, (select count(*) from information_schema.columns c where c.table_schema='public' and c.table_name=t.table_name) as columns,
       (select relrowsecurity from pg_class where oid = ('public.'||t.table_name)::regclass) as rls_on
from information_schema.tables t
where table_schema='public' and table_name in ('profiles','user_cards','transactions','push_subscriptions','ai_usage')
order by 1;
