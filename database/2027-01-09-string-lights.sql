-- =========================================================
-- Byome: String lights, the prize for Dear Santa in Cozy Christmas (a
-- comment of 50+ characters on the pinned wish-list post).
--
--   - A shelf decoration, like the Cobwebs: on the bookcase, a strand of
--     colored lights drapes under each shelf. Unlike the Cobwebs, it shows
--     on open shelves too: a strand hangs from each plank.
--   - Everyone who has already done Dear Santa gets it straight away
--     (their points were paid then), and anyone doing it from now on gets
--     it with their points.
--
-- Run in the Supabase SQL Editor. Safe to run again. Paste the whole file
-- with nothing highlighted. Needs 2027-01-06-cozy-christmas.sql first.
-- =========================================================

insert into public.biome_items (key, kind, size, name, description, rarity, price, image, sort_order, max_per_member)
values ('string-lights', 'shelf_overlay', null, 'String lights',
        'A strand of colored lights for every shelf, glowing just for you. For sharing your wish list during Cozy Christmas 2026.',
        'uncommon', null, 'biome-assets/overlay-string-lights.webp', 2, 1)
on conflict (key) do nothing;

-- The prize for Dear Santa, handed to everyone who already did it
select public.release_event_reward('cc-dear-santa', 'string-lights');

-- Tell the API about the new item straight away
notify pgrst, 'reload schema';
