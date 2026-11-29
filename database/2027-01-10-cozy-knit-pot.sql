-- =========================================================
-- Byome: the Cozy knit pot, the prize for Winter Rescue in Cozy Christmas
-- (a review ticked "This is a winter or holiday product").
--
--   - A small pot in a soft grey cable knit, like a favorite sweater (it
--     was large at first: 2027-01-11-cozy-knit-small.sql moves it over).
--   - Everyone who has already done Winter Rescue gets it straight away
--     (their points were paid then), and anyone doing it from now on gets
--     it with their points.
--
-- Run in the Supabase SQL Editor. Safe to run again. Paste the whole file
-- with nothing highlighted. Needs 2027-01-06-cozy-christmas.sql first.
-- =========================================================

insert into public.biome_items (key, kind, size, name, description, rarity, price, image, sort_order)
values ('cozy-knit', 'pot', 'small', 'Cozy knit pot',
        'Wrapped up warm in a soft cable knit, like your favorite sweater. For a winter rescue during Cozy Christmas 2026.',
        'uncommon', null, 'biome-assets/pot-cozy-knit.png', 44)
on conflict (key) do nothing;

-- The prize for Winter Rescue, handed to everyone who already did it
-- (unless it went out as the large pot, which the next file moves over)
select public.release_event_reward('cc-winter-rescue', 'cozy-knit')
where not exists (select 1 from public.biome_items where key = 'cozy-knit-medium');

-- Tell the API about the new item straight away
notify pgrst, 'reload schema';
