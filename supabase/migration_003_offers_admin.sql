-- Migration 003: editable offers + admin role. Additive only; safe to re-run.
create table if not exists public.offers (
  id            text primary key check (id ~ '^[a-z0-9-]{2,80}$'),
  merchant      text not null check (char_length(merchant) between 1 and 60),
  title         text not null check (char_length(title) between 1 and 120),
  code          text check (char_length(code) <= 30),
  issuer        text check (char_length(issuer) <= 60),
  network       text check (network in ('visa','mc','amex','rupay')),
  pct           numeric(5,2) check (pct between 0 and 100),
  flat          numeric(12,2) check (flat >= 0),
  max_discount  numeric(12,2) check (max_discount >= 0),
  min_spend     numeric(12,2) not null default 0 check (min_spend >= 0),
  valid_until   date,
  active        boolean not null default true,
  updated_at    timestamptz not null default now(),
  check (pct is not null or flat is not null)
);

create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create or replace function public.admin_stats()
returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  return json_build_object(
    'users',            (select count(*) from auth.users),
    'newUsers7d',       (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'cards',            (select count(*) from public.user_cards),
    'usersWithCards',   (select count(distinct user_id) from public.user_cards),
    'transactions',     (select count(*) from public.transactions),
    'totalSaved',       (select coalesce(round(sum(saved)),0) from public.transactions),
    'aiMessagesToday',  (select coalesce(sum(count),0) from public.ai_usage where day = current_date),
    'pushSubscribers',  (select count(distinct user_id) from public.push_subscriptions),
    'activeOffers',     (select count(*) from public.offers where active),
    'topCards',         (select coalesce(json_agg(t),'[]'::json) from (select catalog_id, count(*) as holders from public.user_cards group by 1 order by 2 desc limit 5) t)
  );
end $$;
revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;

alter table public.offers enable row level security;
alter table public.admins enable row level security;

drop policy if exists "anyone reads live offers" on public.offers;
create policy "anyone reads live offers" on public.offers for select to anon, authenticated
  using (active and (valid_until is null or valid_until >= current_date));
drop policy if exists "admins read all offers" on public.offers;
create policy "admins read all offers" on public.offers for select to authenticated using (public.is_admin());
drop policy if exists "admins write offers" on public.offers;
create policy "admins write offers" on public.offers for insert to authenticated with check (public.is_admin());
drop policy if exists "admins update offers" on public.offers;
create policy "admins update offers" on public.offers for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admins delete offers" on public.offers;
create policy "admins delete offers" on public.offers for delete to authenticated using (public.is_admin());
drop policy if exists "admins see admins" on public.admins;
create policy "admins see admins" on public.admins for select to authenticated using (public.is_admin());

insert into public.offers (id, merchant, title, code, issuer, network, pct, flat, max_discount, min_spend) values
('amz-hdfc', 'Amazon', '10% instant discount with HDFC Bank cards', null, 'HDFC Bank', null, 10, null, 1500, 5000),
('amz-gen', 'Amazon', 'Extra 10% off', 'AMZ10', null, null, 10, null, 750, 1000),
('fk-axis', 'Flipkart', '10% off with Axis Bank cards', null, 'Axis Bank', null, 10, null, 1250, 4000),
('fk-gen', 'Flipkart', '₹500 off on ₹3,000', 'FKBIG', null, null, null, 500, null, 3000),
('myn-gen', 'Myntra', 'Flat 20% off', 'MYN20', null, null, 20, null, 400, 999),
('myn-icici', 'Myntra', '10% off with ICICI Bank cards', null, 'ICICI Bank', null, 10, null, 1000, 2999),
('ajio-gen', 'Ajio', 'Extra 15% off', 'AJIO15', null, null, 15, null, 300, 1499),
('nyk-gen', 'Nykaa', '15% off beauty', 'NYK15', null, null, 15, null, 250, 999),
('swg-gen', 'Swiggy', '60% off up to ₹120', 'SWG60', null, null, 60, null, 120, 199),
('zom-gen', 'Zomato', '50% off up to ₹100', 'ZOM50', null, null, 50, null, 100, 159),
('mmt-sbi', 'MakeMyTrip', '12% off flights with SBI Card', 'SBIFLY', 'SBI Card', null, 12, null, 2000, 5000),
('mmt-gen', 'MakeMyTrip', '₹1,200 off domestic flights', 'MMTFLY', null, null, null, 1200, null, 8000),
('bms-gen', 'BookMyShow', 'Buy 1 get 1 on movie tickets', 'BMS1', null, 'visa', 50, null, 250, 300),
('amex-dine', 'District', '20% off dining with Amex', null, 'American Express', null, 20, null, 1000, 2000)
on conflict (id) do nothing;

select (select count(*) from public.offers) as offers, (select count(*) from public.admins) as admins;
