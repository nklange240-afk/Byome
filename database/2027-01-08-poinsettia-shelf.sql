-- =========================================================
-- Byome: the Poinsettia shelf, the prize for Cozy Week (week 1's bonus in
-- Cozy Christmas: any 4 of the week's 6 challenges).
--
--   - A cream bookcase lined in Christmas red, its shelves painted with a
--     border of poinsettias. On open shelves, the planks wear the same
--     border.
--   - Everyone who has already finished Cozy Week gets it straight away
--     (their points were paid then), and anyone finishing it from now on
--     gets it with their points.
--
-- Run in the Supabase SQL Editor. Safe to run again. Paste the whole file
-- with nothing highlighted. Needs 2027-01-06-cozy-christmas.sql first.
-- =========================================================

insert into public.biome_items (key, kind, size, name, description, rarity, price, image, sort_order, max_per_member)
values ('poinsettia-shelf', 'shelf', null, 'Poinsettia shelf',
        'Cream and Christmas red, with a border of poinsettias painted along every shelf. For a cozy week during Cozy Christmas 2026.',
        'rare', null, 'biome-assets/shelf-poinsettia.webp', 4, 1)
on conflict (key) do nothing;

-- The prize for Cozy Week, handed to everyone who already finished it
select public.release_event_reward('cc-cozy-week-1', 'poinsettia-shelf');

-- Tell the API about the new item straight away
notify pgrst, 'reload schema';
