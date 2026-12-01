-- =========================================================
-- Byome: featured achievements.
--
--   - Each member can pick up to 3 of their achievements to show off at
--     the top of their profile (the rest are tucked away by event).
--   - Until they choose, their 3 newest are shown.
--   - Only achievements they've earned can be picked; the site does the
--     choosing through set_featured_achievements.
--
-- Run in the Supabase SQL Editor BEFORE publishing the site update that
-- came with it. Safe to run again. Paste the whole file with nothing
-- highlighted.
-- =========================================================

alter table public.profiles add column if not exists featured_achievements text[];

-- Saves your picks (up to 3, in the order given, earned ones only).
-- An empty list goes back to showing your newest.
create or replace function public.set_featured_achievements(p_keys text[]) returns text[]
language plpgsql security definer set search_path to public as $$
declare
  me uuid := auth.uid();
  keep text[];
begin
  if me is null then
    raise exception 'Please log in first.';
  end if;
  select coalesce(array_agg(k order by first_at), '{}') into keep
  from (
    select k, min(o) as first_at
    from unnest(coalesce(p_keys, '{}')) with ordinality as picked(k, o)
    where exists (select 1 from user_achievements ua where ua.user_id = me and ua.achievement_key = picked.k)
    group by k
  ) chosen;
  keep := keep[1:3];
  update profiles set featured_achievements = case when cardinality(keep) = 0 then null else keep end where id = me;
  return keep;
end $$;
revoke execute on function public.set_featured_achievements(text[]) from public, anon;
grant execute on function public.set_featured_achievements(text[]) to authenticated;

-- Tell the API about the new column and function straight away
notify pgrst, 'reload schema';

-- Check: how many members have picked theirs
select count(*) filter (where featured_achievements is not null) as members_who_picked from public.profiles;
