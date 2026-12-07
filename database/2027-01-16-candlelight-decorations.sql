-- =========================================================
-- Byome: Candlelight decorations for the Mini Christmas tree, the prize
-- for Fireside Chat in Cozy Christmas week 2 (Community posts on 2
-- different days).
--
--   - Little glowing candles, like an old-fashioned candlelit tree.
--     Members who have them choose them when they arrange their shelf,
--     like the Snowflake decorations.
--   - Everyone who has already done Fireside Chat gets them straight away
--     (their points were paid then), with a notification, and anyone
--     doing it from now on gets them with their points.
--
-- Run in the Supabase SQL Editor. Safe to run again. Paste the whole file
-- with nothing highlighted. Needs 2027-01-14-christmas-week-2.sql first,
-- and the art in GitHub first: biome-assets/tree-candles.png (640 x 1024).
-- =========================================================

insert into public.biome_items (key, kind, size, name, description, rarity, price, image, sort_order, max_per_member)
values ('tree-candles', 'theme', null, 'Candlelight decorations',
        'Little candles glowing on the branches, like an old-fashioned candlelit tree. Choose them when you arrange your shelf. For fireside chats during Cozy Christmas 2026.',
        'uncommon', null, 'biome-assets/tree-candles.png', 2, 1)
on conflict (key) do nothing;
insert into public.item_themes (item_key, key, name, color, image, sort_order, is_default, unlock_item)
values ('christmas-tree', 'candlelight', 'Candlelight', '#f2b35a', 'biome-assets/tree-candles.png', 3, false, 'tree-candles')
on conflict (item_key, key) do update set unlock_item = excluded.unlock_item, image = excluded.image;

-- The prize for Fireside Chat, handed to everyone who already did it
-- (once: run again, it changes nothing)
select public.add_challenge_prize('cc-hot-cocoa', 'tree-candles');

-- Tell the API about the new item straight away
notify pgrst, 'reload schema';
