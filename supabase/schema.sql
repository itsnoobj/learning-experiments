-- Run once in the Supabase SQL editor. Safe security model:
-- the anon key is public by design; these RLS rules are what protect the data.

-- 1. Per-user story progress. A user can only touch their own row.
create table if not exists public.progress (
  user_id uuid primary key references auth.users on delete cascade,
  completed_chapters text[] not null default '{}'
    check (cardinality(completed_chapters) <= 500),
  updated_at timestamptz not null default now()
);
alter table public.progress enable row level security;

-- Project was created with "auto-grant API access" OFF, so grant explicitly.
-- `waitlist` gets no grant on purpose: only join_waitlist() can touch it.
grant select, insert, update on public.progress to authenticated;

create policy "progress select own" on public.progress
  for select using (auth.uid() = user_id);
create policy "progress insert own" on public.progress
  for insert with check (auth.uid() = user_id);
create policy "progress update own" on public.progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 2. Community waitlist: phone only (E.164). RLS on with no policies = the
-- public cannot read or write the table directly. Only join_waitlist() can add.
create table if not exists public.waitlist (
  phone text primary key check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  created_at timestamptz not null default now()
);
alter table public.waitlist enable row level security;

create or replace function public.join_waitlist(p_phone text)
returns void language sql security definer set search_path = public as $$
  insert into public.waitlist (phone) values (p_phone) on conflict do nothing;
$$;
revoke all on function public.join_waitlist(text) from public;
grant execute on function public.join_waitlist(text) to anon, authenticated;

-- 3. Self-service removal. Same pattern as join_waitlist: no table access for
-- the public. Deletes silently whether or not the number exists, so callers
-- cannot probe who is on the list.
create or replace function public.leave_waitlist(p_phone text)
returns void language sql security definer set search_path = public as $$
  delete from public.waitlist where phone = p_phone;
$$;
revoke all on function public.leave_waitlist(text) from public;
grant execute on function public.leave_waitlist(text) to anon, authenticated;
