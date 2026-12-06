-- =========================================================
-- Byome: the Gingerbread pot, the prize for Comfort and Joy in Cozy
-- Christmas week 2 (a new review marked Helpful by 2 other members).
--
--   - A small pot iced like a fresh-baked gingerbread cookie.
--   - Everyone who has already done Comfort and Joy gets it straight
--     away (their points were paid then), and anyone earning it from now
--     on gets it with their points.
--
-- Run in the Supabase SQL Editor. Safe to run again. Paste the whole file
-- with nothing highlighted. Needs 2027-01-14-christmas-week-2.sql first,
-- and the art in GitHub first: biome-assets/pot-gingerbread.png and
-- biome-assets/pot-gingerbread-front.png (512 x 512).
-- =========================================================

insert into public.biome_items (key, kind, size, name, description, rarity, price, image, sort_order)
values ('gingerbread', 'pot', 'small', 'Gingerbread pot',
        'Iced like a fresh-baked gingerbread cookie, sweet enough to eat. For a review that brought comfort and joy during Cozy Christmas 2026.',
        'rare', null, 'biome-assets/pot-gingerbread.png', 46)
on conflict (key) do nothing;

-- The prize for Comfort and Joy, handed to everyone who already did it
-- (once: run again, it changes nothing)
select public.add_challenge_prize('cc-comfort-joy', 'gingerbread');

-- Tell the API about the new item straight away
notify pgrst, 'reload schema';
