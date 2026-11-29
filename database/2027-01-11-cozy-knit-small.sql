-- =========================================================
-- Byome: the Cozy knit pot becomes a small pot.
--
--   - It went out as a large pot (2027-01-10-cozy-knit-pot.sql). Everyone
--     who has it now has the small one instead, and it's Winter Rescue's
--     prize from now on.
--   - Small pots fit any spot, so a knit pot already on a shelf stays where
--     it is. A large plant can't go in a small pot, though: if one is in
--     it, the plant moves to the free large terra cotta pot, and the knit
--     pot waits for them in "Edit my shelf".
--
-- Run in the Supabase SQL Editor. Safe to run again. Paste the whole file
-- with nothing highlighted. Needs 2027-01-10-cozy-knit-pot.sql first.
-- =========================================================

insert into public.biome_items (key, kind, size, name, description, rarity, price, image, sort_order)
values ('cozy-knit', 'pot', 'small', 'Cozy knit pot',
        'Wrapped up warm in a soft cable knit, like your favorite sweater. For a winter rescue during Cozy Christmas 2026.',
        'uncommon', null, 'biome-assets/pot-cozy-knit.png', 44)
on conflict (key) do nothing;

-- A large plant in the knit pot moves to the free large terra cotta pot
update public.biome_slots s
set pot_key = (select key from public.biome_items where kind = 'pot' and starter and size = 'medium' order by sort_order limit 1),
    updated_at = now()
where s.pot_key = 'cozy-knit-medium'
  and exists (select 1 from public.biome_items p where p.key = s.plant_key and p.size = 'medium');

-- Everywhere else, the large knit pot becomes the small one
update public.biome_slots set pot_key = 'cozy-knit', updated_at = now() where pot_key = 'cozy-knit-medium';
update public.biome_inventory set item_key = 'cozy-knit' where item_key = 'cozy-knit-medium';
update public.achievements set reward_item = 'cozy-knit' where reward_item = 'cozy-knit-medium';

-- The prize for Winter Rescue, for anyone who did it but hasn't got it
select public.release_event_reward('cc-winter-rescue', 'cozy-knit');

-- The large one is no longer used
delete from public.biome_items i where i.key = 'cozy-knit-medium'
  and not exists (select 1 from public.biome_inventory v where v.item_key = i.key)
  and not exists (select 1 from public.biome_slots b where b.pot_key = i.key or b.plant_key = i.key);

-- Tell the API about the change straight away
notify pgrst, 'reload schema';
