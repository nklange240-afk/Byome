-- =========================================================
-- Byome: the Honey pot, designed by jamiliahtate, winner of Byome's first
-- design contest.
--
--   - A small heirloom pot, dripping with honey, in the Byome Shop from
--     now on for 300 Byome points. Limited edition: 50 made, numbered, and
--     one per member.
--   - jamiliahtate gets No. 1 of 50 free, plus 40 Byome points for
--     winning, with a thank-you notification. It's given once, however
--     often this file is run.
--
-- Run in the Supabase SQL Editor. Safe to run again. Paste the whole file
-- with nothing highlighted.
-- =========================================================

insert into public.point_rules (action, label, community_points, biome_points, notify, description) values
  ('design_contest', 'Design contest', 0, 40, false, 'Winning a Byome design contest.')
on conflict (action) do nothing;

insert into public.biome_items (key, kind, size, name, description, rarity, price, image, sort_order, max_supply, max_per_member)
values ('honey', 'pot', 'small', 'Honey pot',
        'A sweet little crock, overflowing with golden honey. Designed by jamiliahtate, winner of Byome''s first design contest.',
        'heirloom', 300, 'biome-assets/pot-honey.png', 45, 50, 1)
on conflict (key) do nothing;

-- The winner's prize: No. 1 of 50 and 40 Byome points (once)
do $$
declare
  winner uuid;
  new_sold int;
  new_id uuid;
begin
  select id into winner from public.profiles where lower(username) = 'jamiliahtate' and deleted_at is null;
  if winner is null then
    raise notice 'There''s no member called jamiliahtate, so nothing was given.';
    return;
  end if;

  if not exists (select 1 from public.biome_inventory where user_id = winner and item_key = 'honey') then
    -- (one at a time, like buying, so the numbers never repeat)
    perform 1 from public.biome_items where key = 'honey' for update;
    update public.biome_items set sold = sold + 1 where key = 'honey' returning sold into new_sold;
    insert into public.biome_inventory (user_id, item_key, serial, source) values (winner, 'honey', new_sold, 'gift');
  end if;

  insert into public.point_ledger (user_id, action, community_points, biome_points, ref_type, ref_id)
  values (winner, 'design_contest', 0, 40, 'design_contest', md5('design-contest-1')::uuid)
  on conflict (user_id, action, ref_id) where revoked_at is null and ref_id is not null do nothing
  returning id into new_id;
  if new_id is not null then
    perform public.create_notification(winner, null, 'gift', new_id,
      'You won Byome''s first design contest! Your Honey pot (No. 1 of 50) is waiting for your shelf, with 40 Byome points. Thank you for designing it!',
      'profile.html?shelf=edit');
  end if;
end $$;

-- Tell the API about the new item straight away
notify pgrst, 'reload schema';

-- Check: how many are left, and who has one
select name, max_supply - sold as left_to_sell, sold from public.biome_items where key = 'honey';
select p.username, v.serial, v.source from public.biome_inventory v join public.profiles p on p.id = v.user_id
where v.item_key = 'honey' order by v.serial;
