-- =========================================================
-- Byome: the Snowdrop, the prize for Fresh Snowfall in Cozy Christmas
-- week 2 (3 product suggestions approved).
--
--   - A small plant: a clump of snowdrops, the first flowers through the
--     snow.
--   - Everyone who has already done Fresh Snowfall gets it straight away
--     (their points were paid then), with a notification, and anyone
--     doing it from now on gets it with their points (on their shelf, if
--     there's a free spot).
--
-- Run in the Supabase SQL Editor. Safe to run again. Paste the whole file
-- with nothing highlighted. Needs 2027-01-14-christmas-week-2.sql first,
-- and the art in GitHub first: biome-assets/plant-snowdrop.png (512 x 512).
-- =========================================================

insert into public.biome_items (key, kind, size, name, description, rarity, price, image, over_pot, sort_order)
values ('snowdrop', 'plant', 'small', 'Snowdrop',
        'The first flowers to push up through the snow, nodding their little white heads. For fresh snowfall during Cozy Christmas 2026.',
        'uncommon', null, 'biome-assets/plant-snowdrop.png', false, 41)
on conflict (key) do nothing;

-- The prize for Fresh Snowfall, handed to everyone who already did it
-- (once: run again, it changes nothing)
select public.add_challenge_prize('cc-fresh-snowfall', 'snowdrop');

-- Tell the API about the new item straight away
notify pgrst, 'reload schema';
