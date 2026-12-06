-- =========================================================
-- Byome: Cozy Christmas, week 2.
--
--  Six new challenges and a bonus, open from Sunday December 6 (Central)
--  until the event ends; like week 1's, they can be finished during the
--  grace period. Only things done from December 6 count. Running this
--  file makes them appear straight away, and anyone who has already done
--  one since December 6 gets it then.
--
--  Week 2 (25 Byome points each, points only for now):
--   Ghosts of Christmas Past  a review ticked "This is a Ghost of Christmas
--                             Past" (the "I no longer use this" box, with
--                             Christmas wording)
--   Christmas Caroling        like Community posts by 3 different members
--   Comfort and Joy           a review written from December 6 gets 2
--                             Helpful marks from other members
--   Santa's Little Helper     a gift idea (50+ characters) in the pinned
--                             gift-guide post
--   Fresh Snowfall            3 product suggestions (made from December 6)
--                             approved
--   Hot Cocoa Chat            Community posts on 2 different days
--   Merry and Bright (50)     any 4 of the 6 above
--
-- Run in the Supabase SQL Editor. Safe to run again. Paste the whole file
-- with nothing highlighted. Needs 2027-01-06-cozy-christmas.sql first.
-- Run it before publishing the site update that came with it.
--
-- Handy lines (SQL Editor):
--  * After posting the gift-guide thread (this also pins and features it,
--    and counts gift ideas already left on it):
--      select public.set_challenge_post('cc-santas-helper', 'paste the post link here');
--  * To give a week 2 challenge a prize once its art is in (I'll add the
--    item; everyone who already did the challenge gets it too):
--      select public.add_challenge_prize('cc-ghosts', 'item-key');
-- =========================================================


-- ---------- The review box ----------
-- Each event can word "I no longer use this" its own way (null: as written)
alter table public.events add column if not exists no_longer_using_label text;
update public.events
set no_longer_using_box = true,
    no_longer_using_label = 'This is a Ghost of Christmas Past (I no longer use it).'
where key = 'christmas-2026';


-- ---------- The challenges ----------
insert into public.achievements (key, name, description, how_to, reward_item, event_key, event_points, sort_order, week, drops_at, bonus_need) values
  ('cc-ghosts', 'Ghosts of Christmas Past',
   'Reviewed a ghost of Christmas past, during Cozy Christmas 2026.',
   'Review a product that still haunts you, good or bad: the one that broke you out, the one you loved but let go, the discontinued favorite. Tick "This is a Ghost of Christmas Past."',
   null, 'christmas-2026', 25, 60, 2, '2026-12-06 00:00 America/Chicago', null),
  ('cc-caroling', 'Christmas Caroling',
   'Spread some cheer with likes, during Cozy Christmas 2026.',
   'Like Community posts by 3 different members. Liking your own posts doesn''t count.',
   null, 'christmas-2026', 25, 61, 2, '2026-12-06 00:00 America/Chicago', null),
  ('cc-comfort-joy', 'Comfort and Joy',
   'Wrote a review others found helpful, during Cozy Christmas 2026.',
   'Write a new review, and have it marked Helpful by at least 2 other members. Only reviews written from December 6 count.',
   null, 'christmas-2026', 25, 62, 2, '2026-12-06 00:00 America/Chicago', null),
  ('cc-santas-helper', 'Santa''s Little Helper',
   'Shared a gift idea, during Cozy Christmas 2026.',
   'Share a gift idea for a beauty lover in the pinned gift-guide post. At least 50 characters.',
   null, 'christmas-2026', 25, 63, 2, '2026-12-06 00:00 America/Chicago', null),
  ('cc-fresh-snowfall', 'Fresh Snowfall',
   'Added 3 products to Byome, during Cozy Christmas 2026.',
   'Suggest products that aren''t on Byome yet. It counts once 3 of your suggestions from December 6 have been approved.',
   null, 'christmas-2026', 25, 64, 2, '2026-12-06 00:00 America/Chicago', null),
  ('cc-hot-cocoa', 'Hot Cocoa Chat',
   'Started conversations on 2 days, during Cozy Christmas 2026.',
   'Make a Community post on 2 different days: a question, a tip or something you''re loving.',
   null, 'christmas-2026', 25, 65, 2, '2026-12-06 00:00 America/Chicago', null),
  ('cc-merry-bright', 'Merry and Bright',
   'Completed 4 week 2 challenges, during Cozy Christmas 2026.',
   'Complete any 4 of this week''s 6 challenges.',
   null, 'christmas-2026', 50, 69, 2, '2026-12-06 00:00 America/Chicago', 4)
on conflict (key) do update set
  name = excluded.name, description = excluded.description, how_to = excluded.how_to,
  event_key = excluded.event_key, event_points = excluded.event_points, sort_order = excluded.sort_order,
  week = excluded.week, drops_at = excluded.drops_at, bonus_need = excluded.bonus_need,
  reward_item = coalesce(public.achievements.reward_item, excluded.reward_item);
-- points only, until a prize is added (see the top)
update public.achievements set points_only = true
where key in ('cc-ghosts', 'cc-caroling', 'cc-comfort-joy', 'cc-santas-helper', 'cc-fresh-snowfall', 'cc-hot-cocoa', 'cc-merry-bright')
  and reward_item is null;

-- A challenge's own pinned post (Santa's Little Helper's gift guide)
alter table public.achievements add column if not exists thread_post_id uuid;


-- ---------- Earning them ----------
-- When week 2 starts counting
create or replace function public.cc_week_2() returns timestamptz
language sql stable set search_path to public as $$
  select '2026-12-06 00:00 America/Chicago'::timestamptz
$$;

-- Ghosts of Christmas Past
create or replace function public.cc_check_ghost(p_user uuid) returns void
language plpgsql security definer set search_path to public as $$
declare e events := cozy_christmas();
begin
  if e.key is null then return; end if;
  if exists (select 1 from reviews where user_id = p_user and no_longer_using and held_at is null
             and created_at between cc_week_2() and e.ends_at) then
    perform cc_qualify(p_user, 'cc-ghosts');
  end if;
end $$;
revoke execute on function public.cc_check_ghost(uuid) from public, anon, authenticated;

-- Christmas Caroling: likes on posts by 3 different other members
create or replace function public.cc_check_caroling(p_user uuid) returns void
language plpgsql security definer set search_path to public as $$
declare e events := cozy_christmas();
begin
  if e.key is null then return; end if;
  if (select count(distinct p.user_id) from likes l join posts p on p.id = l.post_id
      where l.user_id = p_user and p.user_id <> p_user and p.held_at is null
        and l.created_at between cc_week_2() and e.ends_at) >= 3 then
    perform cc_qualify(p_user, 'cc-caroling');
  end if;
end $$;
revoke execute on function public.cc_check_caroling(uuid) from public, anon, authenticated;

-- Comfort and Joy: a review from December 6 with 2 Helpful marks from
-- other members (marks given during the grace period count too)
create or replace function public.cc_check_comfort(p_user uuid) returns void
language plpgsql security definer set search_path to public as $$
declare e events := cozy_christmas();
begin
  if e.key is null then return; end if;
  if exists (select 1 from reviews v
             where v.user_id = p_user and v.held_at is null and v.created_at between cc_week_2() and e.ends_at
               and (select count(distinct k.user_id) from review_likes k
                    where k.review_id = v.id and k.user_id <> p_user) >= 2) then
    perform cc_qualify(p_user, 'cc-comfort-joy');
  end if;
end $$;
revoke execute on function public.cc_check_comfort(uuid) from public, anon, authenticated;

-- Santa's Little Helper: a 50-character comment on the gift-guide post
create or replace function public.cc_check_helper(p_user uuid) returns void
language plpgsql security definer set search_path to public as $$
declare
  e events := cozy_christmas();
  pid uuid := (select thread_post_id from achievements where key = 'cc-santas-helper');
begin
  if e.key is null or pid is null then return; end if;
  if exists (select 1 from comments where user_id = p_user and post_id = pid and held_at is null
             and created_at between cc_week_2() and e.ends_at and event_text_length(body) >= 50) then
    perform cc_qualify(p_user, 'cc-santas-helper');
  end if;
end $$;
revoke execute on function public.cc_check_helper(uuid) from public, anon, authenticated;

-- Fresh Snowfall: 3 suggestions from December 6 approved
create or replace function public.cc_check_snowfall(p_user uuid) returns void
language plpgsql security definer set search_path to public as $$
declare e events := cozy_christmas();
begin
  if e.key is null or p_user is null then return; end if;
  if (select count(*) from products where suggested_by = p_user and status = 'approved'
      and created_at between cc_week_2() and e.ends_at) >= 3 then
    perform cc_qualify(p_user, 'cc-fresh-snowfall');
  end if;
end $$;
revoke execute on function public.cc_check_snowfall(uuid) from public, anon, authenticated;

-- Hot Cocoa Chat: posts on 2 different days (Central time)
create or replace function public.cc_check_cocoa(p_user uuid) returns void
language plpgsql security definer set search_path to public as $$
declare e events := cozy_christmas();
begin
  if e.key is null then return; end if;
  if (select count(distinct (created_at at time zone 'America/Chicago')::date) from posts
      where user_id = p_user and held_at is null and created_at between cc_week_2() and e.ends_at) >= 2 then
    perform cc_qualify(p_user, 'cc-hot-cocoa');
  end if;
end $$;
revoke execute on function public.cc_check_cocoa(uuid) from public, anon, authenticated;


-- ---------- When they're checked ----------
-- Reviews: Winter Rescue and Secret Santa (as in week 1's file), plus
-- Ghosts of Christmas Past and Comfort and Joy
create or replace function public.cc_on_review() returns trigger
language plpgsql security definer set search_path to public as $$
begin
  if new.held_at is not null then return new; end if;
  if new.seasonal and cc_during(new.created_at) then perform cc_qualify(new.user_id, 'cc-winter-rescue'); end if;
  perform cc_check_secret_santa(new.user_id);
  perform cc_check_ghost(new.user_id);
  perform cc_check_comfort(new.user_id);
  return new;
end $$;
drop trigger if exists cc_after_review on public.reviews;
create trigger cc_after_review after insert or update of held_at, seasonal, no_longer_using on public.reviews
  for each row execute function public.cc_on_review();

-- Posts: Secret Santa (as before), Hot Cocoa Chat, and Christmas Caroling
-- for anyone who liked a post that comes back from being held
create or replace function public.cc_on_post() returns trigger
language plpgsql security definer set search_path to public as $$
declare r record;
begin
  if new.held_at is null then
    perform cc_check_secret_santa(new.user_id);
    perform cc_check_cocoa(new.user_id);
    if tg_op = 'UPDATE' then
      for r in select user_id from likes where post_id = new.id loop perform cc_check_caroling(r.user_id); end loop;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists cc_after_post on public.posts;
create trigger cc_after_post after insert or update of held_at on public.posts
  for each row execute function public.cc_on_post();

-- Comments: Dear Santa and Spread Some Cheer (as in week 1's file), plus
-- Santa's Little Helper
create or replace function public.cc_on_comment() returns trigger
language plpgsql security definer set search_path to public as $$
declare e events := cozy_christmas();
begin
  if new.held_at is not null or e.key is null or not cc_during(new.created_at) then return new; end if;
  if e.story_post_id is not null and new.post_id = e.story_post_id and event_text_length(new.body) >= 50 then
    perform cc_qualify(new.user_id, 'cc-dear-santa');
  end if;
  perform cc_check_cheer(new.user_id);
  perform cc_check_helper(new.user_id);
  return new;
end $$;
drop trigger if exists cc_after_comment on public.comments;
create trigger cc_after_comment after insert or update of held_at, body on public.comments
  for each row execute function public.cc_on_comment();

-- Likes: Christmas Caroling
create or replace function public.cc_on_like() returns trigger
language plpgsql security definer set search_path to public as $$
begin
  perform cc_check_caroling(new.user_id);
  return new;
end $$;
drop trigger if exists cc_after_like on public.likes;
create trigger cc_after_like after insert on public.likes
  for each row execute function public.cc_on_like();

-- Helpful marks: Comfort and Joy, for the review's writer
create or replace function public.cc_on_helpful() returns trigger
language plpgsql security definer set search_path to public as $$
begin
  perform cc_check_comfort((select user_id from reviews where id = new.review_id));
  return new;
end $$;
drop trigger if exists cc_after_helpful on public.review_likes;
create trigger cc_after_helpful after insert on public.review_likes
  for each row execute function public.cc_on_helpful();

-- Approved suggestions: Fresh Snowfall
create or replace function public.cc_on_product() returns trigger
language plpgsql security definer set search_path to public as $$
begin
  if new.status = 'approved' and new.status is distinct from old.status then
    perform cc_check_snowfall(new.suggested_by);
  end if;
  return new;
end $$;
drop trigger if exists cc_after_product on public.products;
create trigger cc_after_product after update of status on public.products
  for each row execute function public.cc_on_product();


-- ---------- The gift-guide post ----------
-- Paste the post's link (or its id). It's pinned to the top of the
-- Community and featured in the event, and gift ideas already left on it
-- count. SQL Editor only.
create or replace function public.set_challenge_post(p_achievement text, p_post text) returns text
language plpgsql security definer set search_path to public as $$
declare
  pid uuid := (substring(p_post from '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}'))::uuid;
  t text;
  ev text;
  r record;
begin
  if pid is null then return 'That doesn''t look like a post link.'; end if;
  select title into t from posts where id = pid;
  if t is null then return 'There''s no post with that link.'; end if;
  update achievements set thread_post_id = pid where key = p_achievement returning event_key into ev;
  if ev is null then return 'There''s no event challenge "' || p_achievement || '".'; end if;
  perform set_config('byome.pinning', 'on', true);
  update posts set event_key = ev, featured_at = coalesce(featured_at, now()),
                   pinned_at = coalesce(pinned_at, now()) where id = pid;
  perform set_config('byome.pinning', 'off', true);
  for r in select distinct user_id from comments where post_id = pid loop
    perform cc_check_helper(r.user_id);
  end loop;
  return 'Done: "' || t || '" is the gift-guide post. It''s pinned and featured.';
end $$;
revoke execute on function public.set_challenge_post(text, text) from public, anon, authenticated;


-- ---------- Adding a prize later ----------
-- Week 2's challenges pay points straight away, so members already have
-- the achievement. This attaches a prize and gives it to everyone who did
-- the challenge, with a notification. Only once per challenge: run again,
-- it changes nothing. SQL Editor only.
create or replace function public.add_challenge_prize(p_achievement text, p_item text) returns text
language plpgsql security definer set search_path to public as $$
declare
  a achievements%rowtype;
  it biome_items%rowtype;
  r record;
  n int := 0;
begin
  select * into a from achievements where key = p_achievement and event_key is not null;
  if a.key is null then return 'There''s no event challenge "' || p_achievement || '".'; end if;
  select * into it from biome_items where key = p_item;
  if it.key is null then return 'There''s no item "' || p_item || '" yet.'; end if;
  if a.reward_item is not null then return '"' || a.name || '" already has a prize.'; end if;
  update achievements set reward_item = p_item where key = p_achievement;
  for r in select q.user_id from event_qualifications q join profiles p on p.id = q.user_id
           where q.achievement_key = p_achievement and p.deleted_at is null loop
    insert into biome_inventory (user_id, item_key, source) values (r.user_id, p_item, 'achievement');
    perform create_notification(r.user_id, null, 'achievement', null,
      'A prize for "' || a.name || '" is here: ' || it.name || '. Find it under "Edit my shelf."', 'events.html');
    n := n + 1;
  end loop;
  return 'Done: ' || n || ' member' || case when n = 1 then '' else 's' end || ' got ' || it.name || '.';
end $$;
revoke execute on function public.add_challenge_prize(text, text) from public, anon, authenticated;


-- ---------- Catching up ----------
-- Anyone who has already done a week 2 challenge since December 6
do $$
declare r record;
begin
  if now() < cc_week_2() then return; end if;
  for r in select id from profiles where deleted_at is null loop
    perform cc_check_ghost(r.id);
    perform cc_check_caroling(r.id);
    perform cc_check_comfort(r.id);
    perform cc_check_helper(r.id);
    perform cc_check_snowfall(r.id);
    perform cc_check_cocoa(r.id);
  end loop;
end $$;
