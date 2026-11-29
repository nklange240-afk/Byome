-- =========================================================
-- Byome: the Cozy knit pot, the prize for Winter Rescue in Cozy Christmas
-- (a review ticked "This is a winter or holiday product").
--
--   - A large pot in a soft grey cable knit, like a favorite sweater.
--   - Everyone who has already done Winter Rescue gets it straight away
--     (their points were paid then), and anyone doing it from now on gets
--     it with their points.
--
-- Run in the Supabase SQL Editor. Safe to run again. Paste the whole file
-- with nothing highlighted. Needs 2027-01-06-cozy-christmas.sql first.
-- =========================================================

insert into public.biome_items (key, kind, size, name, description, rarity, price, image, sort_order)
values ('cozy-knit-medium', 'pot', 'medium', 'Cozy knit pot',
        'Wrapped up warm in a soft cable knit, like your favorite sweater. For a winter rescue during Cozy Christmas 2026.',
        'uncommon', null, 'biome-assets/pot-cozy-knit-medium.png', 44)
on conflict (key) do nothing;

-- The prize for Winter Rescue, handed to everyone who already did it
select public.release_event_reward('cc-winter-rescue', 'cozy-knit-medium');

-- Tell the API about the new item straight away
notify pgrst, 'reload schema';
