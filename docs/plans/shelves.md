# Plan: Byome shelves (agreed so far, not built yet)

Byome's shelf becomes a beauty shelf: the products a member actually uses stand on it next to their plants. The decisions are the owner's. Anything marked **(to decide)** is still open. Nothing changes on the site until the mockups and the survey are done.

## Why
- Strangers couldn't tell what Byome was: the first thing they saw was a plant shelf with no beauty around it. A shelf of beauty products says "beauty" instantly.
- It ties the fun part (the shelf) directly to the core activity (sharing what you use and what you think of it).
- It's shareable ("my Byome shelfie"), and the hand-drawn art stays the star.
- Closest comparison: Fragrantica's "I have / I had / I want" lists, but for all of beauty, visual and hand-drawn.

## Three shelves, one toggle
| Shelf | What's on it | Look |
|---|---|---|
| **My shelf** (the default, and what visitors see first) | Products the member uses now, plus plants, pots and decorations | The member's chosen biome behind it |
| **Empties** | Finished or retired products | Its own dusty, dim backdrop, a worn plank and the Cobwebs; products look faded |
| **Wishlist** | Products the member wants to try | Its own dreamy backdrop: clouds, gold, sparkles, maybe a rainbow; a gold shelf |

- Moving a product between shelves is one tap. Underneath, it's one list: each product is on the shelf, finished or wished for.
- Biomes stay as the background of **My shelf** only. Empties and Wishlist have fixed backdrops, so the three are instantly different. (Two new backgrounds to draw, not a version of every biome.)

## Adding products
- **Some form of review is required for My shelf and Empties; a quick rating is the minimum.** Adding a product asks for a leaf rating (plus, optionally, the existing quick questions): about 30 seconds a product, and every item on a shelf is backed by an opinion. A rating on its own is new: today a rating only exists inside a written review.
- **A full written review** earns more points, gets a small leaf badge, and puts the review on the product's card. Tapping any product opens a card: the product, the member's leaf rating and a snippet of their review, with "Read the review". With only a rating, the card says "no written review yet" and invites them to write one.
- **The Wishlist needs no review**: members add whatever they want.
- **(to decide)** Whether the product's own reviews page shows "On 12 members' shelves", and lists members' shelves by skin type.

## Empties
- Moving a product to Empties asks one question: **"Would you buy it again?"** (Byome's reviews already have a would-repurchase answer.)
  - **No:** cobwebs, and dealbreaker tags.
  - **Yes:** "Used it up, loved it", with a shine or sparkle instead of cobwebs. A loved empty must look clearly different from a graveyard one.
- **Dealbreaker tags** (one tap each, several allowed): Broke me out · Irritated my skin · No results · Texture · Scent · Too pricey · Packaging · Discontinued **(to decide: the final list)**.
- Plus an optional short note: "Why I didn't repurchase" **(to decide: length, maybe 140 characters)**. Notes go through the automod and moderation like any post.
- Product pages can add it up: "Why members moved on: Broke me out (4), Too pricey (2)".
- Empty bottles are the same product drawings with a faded look added by the site, so they need no extra art.

## Wishlist
- An optional note: "Why I want to try it".
- A **"Tried a sample, want the full size"** mark, for any product (fragrance, skincare, makeup).
- Members can get a gentle notification when a product on their wishlist gets new reviews, at most once a day.
- Later, it shows real demand, which is useful for brand partnerships.

## Placement: spacing that "breathes"
- Items keep the order the member chooses (drag to reorder). No fixed spots, no snapping.
- The space between two items depends on their size: big pots get more room, small items sit closer to their neighbors, so a lipstick never looks stranded.
- Spacing grows with free space, up to a limit. Past the limit, the row sits centered. When a shelf is too full for the minimum spacing, the next item starts a new plank.
- Open shelves (planks) are the default and, at launch, the only style. The bookcase fights items of different heights. **(to decide, after the survey: whether the bookcase comes back as an optional style.)**

## Scale
- The existing small pots are about 400 px wide for a pot about 10 cm across: about **40 px per cm**. Pots and plants stay as they are.
- **Products are drawn at 50 px per cm of the real product.** That's about 1.25 times real size next to the pots, so small things stay readable on a phone, while the scale still feels realistic. Check every mockup at phone size.
- Each item is drawn on a canvas cropped close around it: **10 px of empty space at the top, left and right, and none at the bottom**, so its base touches the bottom edge. The site lines items up by their bottom edge.
- **Everything stands on the plank's top surface, not its top edge.** On a plank (1144 × 86), the top surface runs from about 8% of the way down the image (its back edge) to about 37% (its front edge). Each kind of item has its own seat height on that surface, where its bottom edge goes:
  - **pots: 30%** of the way down the plank
  - **products: 28%**
  - trays, risers and holders: to decide when they're drawn, and each gets a surface of its own for the products standing on it
  - **products on the basic tray: 67% of the way down the tray drawing** (row 182 of its 1200 × 300 canvas, where the drawing runs from row 113 to 217), so their bottoms tuck just behind the front lip and labels stay visible

  The current open shelves seat pots at 21% (`PLANK.floor` in biome.js), which looks slightly lifted; the update moves them to 30%.
- Draw from the same viewpoint as the pots (slightly from above, so a lid or rim shows a sliver of its top), with light from the same side as the pots' shine.

## Trays, risers and holders (collectible)
They replace any "group together" setting: members group things by placing them.
- **Trays:** products side by side, closer together than on the open shelf. What fits depends on width: each tray has an inside width at the drawing scale. **Pots can't go on trays** (the scale is too different).
- **Risers:** a raised level, like a two-tier stand, so taller items show behind smaller ones. Great for perfume.
- **Holders:** a cup or canister for skinny upright items (brushes, liners, mascaras), holding 3 to 6. The skinny items are drawn as separate pieces, so the site can stand them at different heights and angles.
- On the open shelf, a tray, riser or holder counts as one item for spacing.
- Trays and risers need their front lip drawn separately (like pot fronts), so items look like they sit in or on them.
- **Everyone gets a free basic tray and holder.** Grouping is never paywalled; the collectible ones make it fun.
- **Matching sets** (marble, acrylic, rattan, gold, seasonal): a tray, holder and riser in one style. Completing a set earns an achievement or a small sparkle: cosmetic only, never points or advantages.
- New shop category: trays, risers, holders, and non-plant decorations. Things stay plant-heavy, but plants aren't the only focus.

## Product art
- **Skincare first.** Other categories come once the mechanics are nailed down.
- **Shapes follow the packaging, not the category:** dropper bottle, pump bottle, jar, tube, pouch or sachet (sheet masks), stick, spray bottle, compact **(to decide: the final list)**. Each category has a sensible default ("moisturizer: jar"), and a product's packaging can be changed when it's wrong. Later categories reuse the same shapes.
- **Members choose the color:** the Byome palette first, as one-tap swatches, plus "More colors" for any color. The palette comes from the owner's own pots and Byome's colors, so products look like they belong:

  | Slot | Name | Color | Taken from |
  |---|---|---|---|
  | Red | Rosehip | `#B5473F` | the Terra cotta pot, a little redder |
  | Orange | Apricot | `#E08A3C` | a softer Harvest orange |
  | Yellow | Buttercup | `#EFC96A` | the Buttercup pot |
  | Green | Fern | `#6E9A5A` | Byome's moss green |
  | Blue | Speckled blue | `#6F9CC0` | the Blue speckled pot |
  | Indigo | Twilight | `#4B5A9A` | a dusky blue-violet |
  | Violet | Lilac | `#A88BC9` | the Lilac pot, a shade deeper |
  | White | Cream | `#F3EDE0` | Byome's cream |
  | Black | Ink | `#2E2B2A` | the Midnight black pot |
  | Brown | Cocoa | `#7A5238` | the Gingerbread and Honey pots |
  | Pink | Blush | `#E3A1BC` | the Sweetheart and Blush pots |

  Inside glass bottles the colors look softer, because the glass layer adds a light tint over them. Opaque packaging shows them exactly. The site fills the shape's color area with the chosen color. Brand art can't be recolored.
- **Each shape is 2 or 3 files**, all PNG with a transparent background, the same canvas size and lined up exactly (at the shared scale, cropped tight, base at the bottom edge):
  - `pkg-NAME-back.png` (optional): anything behind the color, like the back of a glass bottle.
  - `pkg-NAME-color.png`: the color area as a flat shape in any solid color (grey is fine). Only its outline is used: opaque where the color goes, transparent everywhere else.
  - `pkg-NAME-front.png`: anything in front of the color, like the glass, outline, cap, label, and all shading and shine. Shading is drawn semi-transparent (dark or light), so the chosen color shows through it.
  - The site stacks them back, color, front. A glass bottle puts the glass in `front`, over the liquid. An opaque tube puts its body in `color` and its cap, label and outline in `front`.
- **(later, maybe)** A second color area, for example a cap colored separately from the contents.

## First assets so far (in-chat tests, not on the site)
- **Dropper bottle**, **jar** (drawn at about 1.8 times face-cream size, scaled down) and **tube** (about 4.7 × 10 cm, used as drawn), each as color and front layers.
- **Basic tray**: about 20.9 cm outside (1043 px), as a whole-tray back file and a front-lip file. It fits a jar, a tube and a dropper with room to spare.

## Art polish (before launch, not needed for the mockups)
- Jar: thicker body outline (it's drawn at about 1.8 times face-cream size, so its line shrinks below the pots' when scaled down), a slightly darker lid outline, and a light highlight so dark colors like Ink aren't flat.
- Dropper bottle: a faint shadow on the liquid in the front layer, so white liquid looks rounded.
- Tube: the white sprout nearly disappears on Cream tubes; a thin outline would fix it.

## Brands (later, with firm rules)
Brands could sponsor decorations, or their own products' art in place of the generic drawing. To keep the member promise ("brands don't get a say"):
1. A brand's product art only appears on the shelves of members who added that product. Brands can never pay to be put on someone's shelf.
2. It shows whatever the rating. No brand can hide a one-leaf review.
3. Sponsored decorations are labeled (the FTC requires disclosure anyway).
4. No real logos or packaging without the brand's permission. Everything uses generic art until a brand partners with Byome.

## Before building
1. **Mockups** by the owner, at the shared scale, including a phone-sized check.
2. **A short survey** (about 6 questions, with mockup images), shared with members **and** outsiders: people leaving TYB, Reddit, TikTok. Ask about behavior ("would you add the products you use?"), not just opinions. Collect emails from anyone who wants to hear when it launches.
3. **Keep finding people while it's built.** Outreach doesn't wait for the shelves.

## Building it, in two stages
1. **First:** My shelf with products (generic art, leaf badges, review cards), the new spacing, open shelves, Empties with tags and the repurchase question, a free basic tray and holder.
2. **Then:** Wishlist (notes, sample mark, notifications), matching sets, risers, brand art.

## Later ideas (from the survey)
- **Vanity:** a beauty-themed upgrade from shelves (mirror, tabletop, drawers). Unlocked through levels or Helpful marks, not raw review count, so it never rewards rushed reviews. A large piece of art, so it comes after the first launch.
- **Mirror stickers:** little hand-drawn stickers with a word or two, stuck on the vanity mirror. Earned from events, levels and calendar stamps, and giftable: a member can send one to say thanks for a helpful review, which makes it the "compliments on shelves" feature. Phrases are Byome's own, in its cozy, plant-themed voice ("Growing on me", "Rooting for you", "Glow at your own pace"), never another brand's slogans.

## Events
After Cozy Christmas ends, the Events tab is hidden from everyone but beta testers for a while, to focus on core features and marketing. A simple monthly prompt in the Community, with points, keeps active members engaged.
