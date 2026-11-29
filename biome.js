// Biome shelf: draws a shelf with a pot (and maybe a plant) in each spot.
//
// Every position below was measured on the ORIGINAL 2700 x 3600 shelf
// artwork and is converted to a percentage of the shelf, so the whole
// thing scales cleanly to any screen size.
//
// Spots are numbered 0-3 (top row), 4-7 (middle row), 8-10 (bottom row).
const BIOME = (function () {
  // Bump this whenever you replace a picture in biome-assets/ with a new
  // drawing under the same name. Browsers keep old pictures for a while;
  // a new number makes every browser fetch the new ones straight away.
  const ART_VERSION = "10";

  function src(path) {
    return path + (path.indexOf("?") === -1 ? "?" : "&") + "v=" + ART_VERSION;
  }

  const CANVAS = { w: 2700, h: 3600 };

  // The three openings in the shelf, top to bottom. "floor" is the y position
  // of the board a pot sits on; "sink" is how far the pot sits down onto it,
  // so pots rest ON the shelf instead of floating. The bottom board shows
  // more of its top surface, so pots sit further onto it.
  const ROWS = [
    { size: "small", count: 4, floor: 1189, sink: 25, name: "top shelf" },
    { size: "small", count: 4, floor: 2096, sink: 40, name: "middle shelf" },
    { size: "medium", count: 3, floor: 3212, sink: 90, name: "bottom shelf" },
  ];
  const OPENING = { left: 374, width: 1905 };

  // Pot and plant art: a square canvas (512px small, 640px medium) with the
  // same proportions at either size. Measured on the 512 canvas.
  const ART = { canvas: 512, left: 46, top: 54, width: 404, height: 392, bottom: 445 };

  // A potted plant is a sandwich, back to front:
  //   1. the complete pot   2. the plant   3. the pot's front overlay
  // The overlay is the front of the rim and body only, saved next to the pot
  // with "-front" added to its name (pot-terra-cotta.png ->
  // pot-terra-cotta-front.png). It hides the bottom of the plant and its soil,
  // so the plant looks like it's growing inside the pot.
  // The plant's bottom edge (y=462 on its canvas) lines up with y=110 on
  // the pot's canvas, which puts a soil mound drawn from about y=400 inside
  // the pot opening.
  const PLANT_BASE_Y = 462;
  const POT_SEAT_Y = 110;
  // How far a tall pot's art (640 x 1024) reaches above its spot's square
  // canvas, as a share of the canvas width (matches .biome-pot.is-tall)
  const TALL_RISE = 0.73125;

  function frontOf(image) {
    return image.replace(/\.png$/, "-front.png");
  }

  // How wide a pot's art appears on the shelf, in shelf pixels.
  // Medium ("Large" to members) is 1.25x small (a 640 canvas), the most that
  // fits the bottom row. Small pots can go on any shelf.
  const ART_WIDTH = { small: 404, medium: 505 };

  function sizeOfSlot(slot) {
    return slot >= 8 ? "medium" : "small";
  }

  // Where each spot's canvas box goes, as percentages of the shelf
  function layoutSlots() {
    const slots = [];
    let index = 0;
    ROWS.forEach((row) => {
      const artWidth = ART_WIDTH[row.size];
      const scale = artWidth / ART.width;
      const gap = (OPENING.width - row.count * artWidth) / (row.count + 1);
      for (let i = 0; i < row.count; i++) {
        const artLeft = OPENING.left + gap + i * (artWidth + gap);
        const left = artLeft - ART.left * scale;
        const top = row.floor + row.sink - ART.bottom * scale;
        slots.push({
          slot: index++,
          size: row.size,
          label: "Spot " + (i + 1) + " on the " + row.name,
          left: (left / CANVAS.w) * 100,
          top: (top / CANVAS.h) * 100,
          width: ((ART.canvas * scale) / CANVAS.w) * 100,
        });
      }
    });
    return slots;
  }

  // Open shelves (a trial, see profile.js): the same three rows and spots,
  // each row drawn as a wall plank instead of a bookcase shelf. Measured in
  // the same units as the bookcase: each plank is as wide as the bookcase's
  // opening, with the pots spaced exactly as they are in the bookcase.
  const PLANK = { image: "biome-assets/plank-wood.png", w: 1144, h: 86, floor: 0.21 };
  // A shelf skin's plank (same canvas as the plain one); skins without
  // their own plank yet use the plain wood
  const PLANK_SKINS = { "painted-shelf": "biome-assets/plank-painted.png", "poinsettia-shelf": "biome-assets/plank-poinsettia.png" };
  // A shelf decoration's version for one plank, where there is one: drawn
  // on the plank's canvas (1144 wide, its top lined up with the plank's
  // top), x and w in those units, as it can reach past the plank's ends.
  // Others show on the bookcase only.
  const PLANK_OVERLAYS = {
    "string-lights": { image: "biome-assets/overlay-string-lights-plank.png", x: -10, w: 1164 },
  };
  function layoutPlanks() {
    const w = OPENING.width;
    const plankH = (w * PLANK.h) / PLANK.w;
    const rows = [];
    let index = 0;
    ROWS.forEach((row) => {
      const artWidth = ART_WIDTH[row.size];
      const scale = artWidth / ART.width;
      const gap = (w - row.count * artWidth) / (row.count + 1);
      // Room above the plank for the tallest plants. A Large row also fits
      // a tall pot (the Christmas tree, its star at the top of its canvas),
      // so nothing reaches the plank above.
      let headroom = (ART.bottom + (PLANT_BASE_Y - POT_SEAT_Y)) * scale * 0.85;
      if (row.size === "medium") {
        headroom = Math.max(headroom, (ART.bottom + TALL_RISE * ART.canvas) * scale + 20);
      }
      const h = headroom + plankH;
      const floor = headroom + plankH * PLANK.floor;
      const slots = [];
      for (let i = 0; i < row.count; i++) {
        slots.push({
          slot: index++,
          size: row.size,
          label: "Spot " + (i + 1) + " on the " + row.name,
          // in plank units; turned into percentages of the plank's box below
          x: gap + i * (artWidth + gap) - ART.left * scale,
          y: floor - ART.bottom * scale,
          cw: ART.canvas * scale,
        });
      }
      rows.push({ w, h, headroom, slots });
    });
    return rows;
  }

  function img(className, path, alt) {
    const i = document.createElement("img");
    i.className = className;
    i.src = src(path);
    i.alt = alt;
    i.loading = "lazy";
    i.decoding = "async";
    i.addEventListener("error", () => i.remove());
    return i;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  const RARITY = { common: "Common", uncommon: "Uncommon", rare: "Rare", heirloom: "Heirloom" };

  // One item's part of the info box: name, rarity, its story, how it was earned
  function describe(item, prefix) {
    const part = el("div", "biome-tip-item");
    const head = el("div", "biome-tip-head");
    head.appendChild(el("strong", null, (prefix || "") + item.name));
    if (item.rarity) {
      const sparkly = item.rarity === "rare" || item.rarity === "heirloom";
      head.appendChild(el("span", "rarity rarity-" + item.rarity, (sparkly ? "\u2726 " : "") + (RARITY[item.rarity] || item.rarity)));
    }
    part.appendChild(head);
    if (item.description) part.appendChild(el("p", "biome-tip-text", item.description));
    if (item.earnedWith) part.appendChild(el("p", "biome-tip-earned", "Earned with \u201c" + item.earnedWith + "\u201d"));
    return part;
  }

  // The info box shown when you hover over (or tap, or tab to) a plant, pot
  // or the shelf. It never takes clicks, sits above the item, and disappears
  // when you move away, tap elsewhere or press Escape.
  function addInfoBox(wrap, shelf, overlay) {
    const tip = el("div", "biome-tip");
    tip.id = "biome-tip-" + Math.random().toString(36).slice(2);
    tip.setAttribute("role", "tooltip");
    tip.hidden = true;
    wrap.appendChild(tip);
    let current = null;

    function contentFor(target) {
      if (target === wrap) {
        if (!shelf) return null;
        return overlay ? [describe(shelf), describe(overlay)] : [describe(shelf)];
      }
      let pot = target._pot;
      const plant = target._plant, companion = target._companion;
      // "Mini Christmas tree, Classic"
      if (target._theme && target._theme.image) pot = Object.assign({}, pot, { name: pot.name + ", " + target._theme.name });
      const parts = plant ? [describe(plant), describe(pot, "In a ")] : [describe(pot)];
      if (companion) parts.push(describe(companion));
      return parts;
    }

    function show(target) {
      const parts = contentFor(target);
      if (!parts) return;
      if (current && current !== wrap) current.classList.remove("is-active");
      current = target;
      // The plant gives a little sway when you look at it (see style.css)
      if (target !== wrap) target.classList.add("is-active");
      tip.replaceChildren(...parts);
      tip.hidden = false;

      // Place it above the item (above the plant if there is one), centred,
      // kept inside the shelf; below the item if there's no room above.
      const box = wrap.getBoundingClientRect();
      const anchor = target === wrap ? wrap.querySelector(".biome-shelf-img") : (target.querySelector(".biome-plant:not(.biome-soil)") || target.querySelector(".biome-pot"));
      const r = (anchor || target).getBoundingClientRect();
      const tw = tip.offsetWidth, th = tip.offsetHeight;
      let left = r.left - box.left + r.width / 2 - tw / 2;
      left = Math.max(4, Math.min(left, box.width - tw - 4));
      // Above the item, even if that pokes out over the top of the shelf
      // (so it never covers other plants); below only if it would go off
      // the top of the screen.
      let top = r.top - box.top - th - 6;
      if (target === wrap) top = box.height * 0.03; // shelf: along the top board
      else if (box.top + top < 4) top = r.bottom - box.top + 6;
      tip.style.left = left + "px";
      tip.style.top = top + "px";
      target.setAttribute("aria-describedby", tip.id);
    }

    function hide() {
      if (current) current.removeAttribute("aria-describedby");
      if (current && current !== wrap) current.classList.remove("is-active");
      current = null;
      tip.hidden = true;
    }

    function targetOf(node) {
      const spot = node.closest(".biome-slot");
      return spot || (node.classList.contains("biome-shelf-img") || node.classList.contains("biome-shelf-overlay") ? wrap : null);
    }

    let lastPointer = "mouse";
    let pressing = false; // a tap/click also focuses the item; let the click decide
    wrap.addEventListener("pointerdown", (e) => { lastPointer = e.pointerType; pressing = true; });
    wrap.addEventListener("pointerover", (e) => {
      if (e.pointerType !== "mouse") return;
      const t = targetOf(e.target);
      if (t && t !== current) show(t); else if (!t) hide();
    });
    wrap.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") hide(); });
    // Tap (phones): tap an item to show its box, tap it again or anywhere else to hide
    wrap.addEventListener("click", (e) => {
      pressing = false;
      if (lastPointer === "mouse") return;
      const t = targetOf(e.target);
      if (!t || t === current) hide(); else show(t);
    });
    document.addEventListener("click", (e) => { if (current && !wrap.contains(e.target)) hide(); });
    // Keyboard: Tab to an item to show its box
    wrap.addEventListener("focusin", (e) => {
      if (pressing) return;
      const t = e.target === wrap ? wrap : targetOf(e.target);
      if (t) show(t);
    });
    wrap.addEventListener("focusout", (e) => { if (!wrap.contains(e.relatedTarget)) hide(); });
    wrap.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
  }

  // items:   { key: { name, image, rarity, description, earnedWith } } from biome_items
  // shelfKey: which shelf to draw
  // placed:  { slotNumber: { pot: key, plant: key or null, companion: key or null } }
  // options: { editable, selected, onSelect(slot) } for arranging your own
  //          shelf, and overlay: a shelf decoration's key (like the cobwebs)
  function build(items, shelfKey, placed, options) {
    const opts = options || {};
    const open = !!opts.open;
    const wrap = document.createElement("div");
    wrap.className = "biome-shelf" + (opts.editable ? " is-editable" : "") + (open ? " is-open" : "");
    wrap.setAttribute("role", "group");

    // Open shelves use the shelf skin's plank where there is one (see
    // PLANK_SKINS), and a shelf decoration's plank version (PLANK_OVERLAYS)
    const shelf = open ? null : items[shelfKey] || items["default-shelf"];
    wrap.setAttribute("aria-label", open ? "Plant shelves" : shelf ? "Plant shelf: " + shelf.name : "Plant shelf");
    if (shelf) wrap.appendChild(img("biome-shelf-img", shelf.image, ""));
    // A shelf decoration covers the whole shelf (same canvas), over the pots
    const overlay = opts.overlay && items[opts.overlay];
    if (shelf && overlay) wrap.appendChild(img("biome-shelf-overlay", overlay.image, ""));
    const plankOverlay = open && overlay ? PLANK_OVERLAYS[opts.overlay] : null;

    // Where each spot goes: on the bookcase, or on its plank
    const entries = [];
    if (open) {
      // On computers the three planks run down the middle column. While
      // arranging, the columns either side show open spots where more
      // planks could go one day (see style.css; phones show just the three).
      layoutPlanks().forEach((row, r) => {
        const rowEl = el("div", "biome-plank-row");
        rowEl.style.aspectRatio = row.w.toFixed(1) + " / " + row.h.toFixed(1);
        rowEl.style.gridRow = String(r + 1);
        const board = img("biome-plank", PLANK_SKINS[shelfKey] || PLANK.image, "");
        board.style.top = ((row.headroom / row.h) * 100).toFixed(3) + "%";
        rowEl.appendChild(board);
        if (plankOverlay) {
          const deco = img("biome-plank-overlay", plankOverlay.image, "");
          deco.style.top = board.style.top;
          deco.style.left = ((plankOverlay.x / 1144) * 100).toFixed(3) + "%";
          deco.style.width = ((plankOverlay.w / 1144) * 100).toFixed(3) + "%";
          rowEl.appendChild(deco);
        }
        wrap.appendChild(rowEl);
        row.slots.forEach((s) => entries.push({ s, row, rowEl }));
        if (opts.editable) {
          ["left", "right"].forEach((side) => {
            // Hover, tap or focus one to see what it's for
            const spare = el("button", "biome-plank-open is-" + side);
            spare.type = "button";
            spare.style.gridRow = String(r + 1);
            const note = el("span", "biome-plank-open-note",
              "More shelves could go here in the future, if open shelves become a permanent part of Byome.");
            note.id = "plank-open-" + side + "-" + r + "-" + Math.random().toString(36).slice(2, 7);
            note.setAttribute("role", "tooltip");
            spare.setAttribute("aria-describedby", note.id);
            spare.append(el("span", "biome-plank-open-label", "Open"), note);
            spare.addEventListener("click", (e) => {
              e.stopPropagation();
              const showing = spare.classList.toggle("is-showing");
              wrap.querySelectorAll(".biome-plank-open.is-showing").forEach((o) => { if (o !== spare) o.classList.remove("is-showing"); });
              if (showing) document.addEventListener("click", () => spare.classList.remove("is-showing"), { once: true });
            });
            spare.addEventListener("mouseleave", () => spare.classList.remove("is-showing"));
            wrap.appendChild(spare);
          });
        }
      });
    } else {
      layoutSlots().forEach((s) => entries.push({ s }));
    }

    entries.forEach(({ s, row, rowEl }) => {
      const here = (placed && placed[s.slot]) || {};
      const pot = here.pot && items[here.pot];
      const plant = here.plant && items[here.plant];
      const companion = pot && here.companion && items[here.companion];
      if (!pot && !opts.editable) return; // empty spots are only drawn while arranging

      const spot = document.createElement(opts.editable ? "button" : "div");
      spot.className = "biome-slot biome-slot-" + s.size + (pot ? "" : " is-empty");
      let left, top, width;
      const shrink = pot && pot.size === "small" && s.size === "medium";
      const f = ART_WIDTH.small / ART_WIDTH.medium;
      if (open) {
        let { x, y, cw } = s;
        if (shrink) {
          y += (ART.bottom / ART.canvas) * cw * (1 - f);
          x += (cw * (1 - f)) / 2;
          cw *= f;
        }
        left = (x / row.w) * 100;
        top = (y / row.h) * 100;
        width = (cw / row.w) * 100;
      } else {
        ({ left, top, width } = s);
        // A small pot on the bottom shelf keeps its own (small) size, centred
        // in the spot and standing on the same shelf
        if (shrink) {
          const widthPx = (width / 100) * CANVAS.w;
          top += ((ART.bottom / ART.canvas) * widthPx * (1 - f) / CANVAS.h) * 100;
          left += (width * (1 - f)) / 2;
          width *= f;
        }
      }
      spot.style.left = left.toFixed(3) + "%";
      spot.style.top = top.toFixed(3) + "%";
      spot.style.width = width.toFixed(3) + "%";
      spot.dataset.slot = String(s.slot);

      // A pot's decorations (the Christmas tree's themes), if it has any:
      // the one chosen for this spot, or the default
      const themes = pot && pot.themes ? pot.themes : null;
      const theme = themes ? (themes.find((t) => t.key === here.theme) || themes.find((t) => t.is_default) || null) : null;
      let description = pot ? (plant ? plant.name + " in a " + pot.name.toLowerCase() : pot.name) : "empty";
      if (theme && theme.image) description += ", " + theme.name;
      if (companion) description += ", with a " + companion.name.toLowerCase();
      if (opts.editable) {
        spot.type = "button";
        spot.setAttribute("aria-label", s.label + ": " + description);
        spot.setAttribute("aria-pressed", String(opts.selected === s.slot));
        spot.appendChild(Object.assign(document.createElement("span"), { className: "biome-slot-ring" }));
        spot.addEventListener("click", () => opts.onSelect && opts.onSelect(s.slot));
      } else {
        // Focusable, so keyboard users can open the info box too
        spot.tabIndex = 0;
        spot.setAttribute("role", "img");
        spot.setAttribute("aria-label", description);
        spot._pot = pot;
        spot._theme = theme;
        spot._plant = plant;
        spot._companion = companion;
      }

      // (a tall pot, like the Christmas tree, reaches up above its spot;
      // one that comes with its own plant never holds another)
      if (pot) spot.appendChild(img("biome-pot pot-" + here.pot + (pot.tall ? " is-tall" : ""), pot.image, ""));
      if (theme && theme.image) spot.appendChild(img("biome-pot-theme" + (pot.tall ? " is-tall" : ""), theme.image, ""));
      if (pot && plant && pot.holds_plant !== false) {
        // Most plants sit inside the pot (pot, plant, pot front). Plants whose
        // leaves spill over the rim, like the African violet, are marked
        // over_pot and drawn on top of the whole pot instead.
        // Some plants come with their own soil, which sits inside the pot
        const soil = typeof UI !== "undefined" && UI.soilImage ? UI.soilImage(plant) : null;
        if (soil) spot.appendChild(img("biome-plant biome-soil plant-" + plant.key, soil, ""));
        if (plant.over_pot) {
          spot.appendChild(img("biome-pot-front pot-" + here.pot, frontOf(pot.image), ""));
          spot.appendChild(img("biome-plant is-over-pot plant-" + plant.key, plant.image, ""));
        } else {
          spot.appendChild(img("biome-plant plant-" + plant.key, plant.image, ""));
          spot.appendChild(img("biome-pot-front pot-" + here.pot, frontOf(pot.image), ""));
        }
      }
      // A companion visits the pot: its canvas is as wide as the pot's (and
      // can be taller), with the bottoms lined up, so the swallowtail sits
      // up among the plant's leaves and the ladybug on the pot itself.
      // Flying ones drift gently (see style.css).
      // (companions for one pot size, like the ladybug, sit on the pot and keep still)
      if (companion) spot.appendChild(img("biome-companion companion-" + here.companion + (companion.size ? " is-resting" : ""), companion.image, ""));
      // Rare pots twinkle (not while arranging, to keep that view calm).
      // Only pots for now: plants and companions don't.
      if (!opts.editable && typeof UI !== "undefined" && pot && (pot.rarity === "rare" || pot.rarity === "heirloom")) {
        UI.sparkles(spot, pot.rarity);
      }
      (rowEl || wrap).appendChild(spot);
    });

    if (!opts.editable) {
      if (shelf) wrap.tabIndex = 0; // focusing the shelf itself shows the shelf's info
      addInfoBox(wrap, shelf, overlay);
    }
    return wrap;
  }

  return { build, layoutSlots, sizeOfSlot, src, ART };
})();
