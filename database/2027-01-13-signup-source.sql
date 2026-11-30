-- =========================================================
-- Byome: where new members came from (for ads and links shared elsewhere).
--
--   - Add ?from=something to any link to Byome, for example
--       https://byome.xyz/signup.html?from=ig
--     (?utm_source=... works too). The site remembers it on that device
--     for 30 days, and if they sign up, it's saved with their account.
--   - Saved in signup_sources, which only you can read (SQL Editor);
--     nobody else can see where anyone came from.
--   - Only letters, numbers, - and _ are kept (up to 30 characters).
--
-- Handy line (SQL Editor): sign-ups from each source, and how many of them
-- have posted or reviewed since:
--   select s.source, count(*) as signed_up,
--          count(*) filter (where exists (select 1 from posts p where p.user_id = s.user_id)) as posted,
--          count(*) filter (where exists (select 1 from reviews r where r.user_id = s.user_id)) as reviewed
--   from signup_sources s group by s.source order by signed_up desc;
--
-- Run in the Supabase SQL Editor BEFORE publishing the site update that
-- came with it. Safe to run again. Paste the whole file with nothing
-- highlighted.
-- =========================================================

create table if not exists public.signup_sources (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  source text not null,
  created_at timestamptz not null default now()
);
-- (no policies: members can't read or change it; the SQL Editor can)
alter table public.signup_sources enable row level security;

-- When a profile is made for a new account, keep the source it signed up
-- with (sent along with the username, as "signup_from")
create or replace function public.record_signup_source() returns trigger
language plpgsql security definer set search_path to public as $$
declare src text;
begin
  select lower(left(raw_user_meta_data ->> 'signup_from', 30)) into src from auth.users where id = new.id;
  if src is not null and src ~ '^[a-z0-9_-]+$' then
    insert into signup_sources (user_id, source) values (new.id, src) on conflict (user_id) do nothing;
  end if;
  return new;
exception when others then
  return new;  -- (never let this stop a sign-up)
end $$;
revoke execute on function public.record_signup_source() from public, anon, authenticated;

drop trigger if exists profiles_signup_source on public.profiles;
create trigger profiles_signup_source after insert on public.profiles
  for each row execute function public.record_signup_source();

-- Check: sign-ups by source so far
select source, count(*) from public.signup_sources group by source;
