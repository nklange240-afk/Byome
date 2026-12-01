// =========================================================
// Byome: pictures to share (Instagram and anywhere else)
//
//   - SHARE.studio(...) opens the little studio: a live preview, the
//     choices (background, words, your invite code...), then Share (on
//     phones that can share pictures), Download picture, Copy link.
//   - SHARE.achievement(...) is the studio for an achievement you earned:
//     its badge, name and prize, with your invite code if you like.
//   - The drawing helpers (background, logo, invite code, the line at the
//     bottom) are shared with "Share my shelf" in profile.js.
//
// Pictures are 1080 x 1350, the shape Instagram likes. Links count sign-ups
// (?from=..., database/2027-01-13-signup-source.sql). Only your own art is
// used: the item and badge pictures, drawn onto the canvas.
//
// Loaded by profile.html, and by ui.js when someone taps Share on an
// achievement pop-up anywhere else.
// =========================================================

const SHARE = (function () {
  const W = 1080, H = 1350;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Art paths with the cache-busting number when biome.js is on the page
  function art(path) {
    return typeof BIOME !== "undefined" ? BIOME.src(path) : path;
  }

  // Plain backgrounds: [name, top color, bottom color, light (dark text)]
  const PLAINS = {
    cream: ["Cream", [246, 241, 230], [233, 222, 199], true],
    green: ["Green", [52, 86, 64], [24, 44, 32], false],
    night: ["Night", [44, 56, 88], [14, 20, 38], false],
    blush: ["Blush", [250, 228, 228], [236, 196, 200], true],
    berry: ["Berry", [128, 24, 36], [60, 10, 20], false],
  };

  function readPrefs(key, defaults) {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || "{}") || {}; } catch (e) { /* fine */ }
    return Object.assign({}, defaults, saved);
  }

  function savePrefs(key, prefs) {
    try { localStorage.setItem(key, JSON.stringify(prefs)); } catch (e) { /* fine */ }
  }

  // Your invite code (database/2026-10-19-referrals.sql), or null
  function inviteCode() {
    return supabaseClient.rpc("my_referrals")
      .then((res) => (res.error || !res.data ? null : res.data.code || null), () => null);
  }

  // The biomes you can use as a background: the free ones and any you own
  async function myBiomes() {
    const { data: session } = await supabaseClient.auth.getSession();
    if (!session.session) return [];
    const [{ data: biomes }, { data: mine }] = await Promise.all([
      supabaseClient.from("biome_items").select("key, starter, sort_order").eq("kind", "biome"),
      supabaseClient.from("biome_inventory").select("item_key").eq("user_id", session.session.user.id),
    ]);
    const owned = {};
    (mine || []).forEach((r) => { owned[r.item_key] = true; });
    return (biomes || []).filter((b) => (b.starter || owned[b.key]) && UI.biomeLook(b.key))
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)).map((b) => b.key);
  }

  // Background choices: your biomes (with their art), then the plain colors
  function backgroundChoices(biomeKeys) {
    return biomeKeys.map((key) => { const look = UI.biomeLook(key); return ["biome:" + key, look.name, [look.top, look.deep]]; })
      .concat(Object.keys(PLAINS).map((k) => ["plain:" + k, PLAINS[k][0], [PLAINS[k][1], PLAINS[k][2]]]));
  }

  function hasBackground(value, biomeKeys) {
    const [kind, key] = (value || "").split(":");
    return kind === "plain" ? Boolean(PLAINS[key]) : biomeKeys.indexOf(key) !== -1;
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => resolve(null);
      i.src = src;
    });
  }

  async function fontsReady() {
    if (document.fonts) {
      await Promise.all([document.fonts.load("600 64px Fraunces"), document.fonts.load("600 34px 'Work Sans'"),
        document.fonts.load("500 30px 'Work Sans'")]).catch(() => {});
    }
  }

  // A blank picture with its background: a plain color, or a biome with its
  // hand-drawn art down both sides as on the site
  // shape: "post" (1080 x 1350, for the feed) or "story" (1080 x 1920, for
  // Instagram and Facebook Stories). Stories keep the words clear of the
  // top and bottom, where the app puts its own buttons.
  async function paint(background, shape) {
    const story = shape === "story";
    const H = story ? 1920 : 1350;
    await fontsReady();
    const [kind, key] = (background || "plain:green").split(":");
    let stops, light, layers = [];
    if (kind === "plain" && PLAINS[key]) {
      stops = [PLAINS[key][1], PLAINS[key][2]];
      light = PLAINS[key][3];
    } else {
      const look = UI.biomeLook(key) || UI.biomeLook("forest");
      stops = look.stops || [look.top, look.deep];
      light = Boolean(look.light);
      layers = look.overlays || (look.overlay ? [{ image: look.overlay }] : []);
    }
    const [logo, layerArt] = await Promise.all([
      loadImage(light ? "logo-wordmark-green.png" : "logo-wordmark.png"),
      Promise.all(layers.map((o) => loadImage(art(o.image)).then((img) => ({ img, o })))),
    ]);
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    stops.forEach((c, k) => grad.addColorStop(k / (stops.length - 1), "rgb(" + c.join(",") + ")"));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    layerArt.forEach(({ img, o }) => {
      if (!img) return;
      ctx.globalAlpha = o.opacity === undefined ? 0.6 : o.opacity;
      const h = img.naturalHeight * W / img.naturalWidth;
      for (let y = -((o.offsetY || 0) % h); y < H; y += h) ctx.drawImage(img, 0, y, W, h);
    });
    ctx.globalAlpha = 1;
    ctx.textAlign = "center";
    const ink = light ? "#24402F" : "#F3EDE0";
    return { canvas, ctx, ink, light, logo, W, H, story, top: story ? 250 : 56, pillY: story ? 1540 : 1200 };
  }

  // What Byome is, in a few words: under the logo on every picture, and
  // in the message that goes with it
  const TAGLINE = "The beauty community for honest reviews";
  const ABOUT = "a beauty community for honest reviews";

  // The logo at the top, with what Byome is underneath; returns where the
  // next thing can go
  function drawLogo(pic, y, width) {
    const ctx = pic.ctx;
    if (pic.logo) {
      const lw = width || 280, lh = lw * pic.logo.naturalHeight / pic.logo.naturalWidth;
      ctx.drawImage(pic.logo, (W - lw) / 2, y, lw, lh);
      y += lh;
    }
    ctx.fillStyle = pic.ink;
    ctx.font = font(500, 28);
    ctx.globalAlpha = 0.85;
    ctx.fillText(TAGLINE, W / 2, y + 40);
    ctx.globalAlpha = 1;
    return y + 54;
  }

  function font(weight, size, serif) {
    return weight + " " + size + "px " + (serif ? "Fraunces, Georgia, serif" : "'Work Sans', Helvetica, Arial, sans-serif");
  }

  // Splits text into lines that fit, at most maxLines (the last one trimmed)
  function wrap(ctx, text, maxWidth, maxLines) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = [];
    let line = "";
    words.forEach((w) => {
      const next = line ? line + " " + w : w;
      if (ctx.measureText(next).width <= maxWidth || !line) line = next;
      else { lines.push(line); line = w; }
    });
    if (line) lines.push(line);
    if (lines.length > maxLines) {
      lines.length = maxLines;
      let last = lines[maxLines - 1];
      while (ctx.measureText(last + "...").width > maxWidth && last.length > 1) last = last.slice(0, -1);
      lines[maxLines - 1] = last.replace(/[\s,.;:]+$/, "") + "...";
    }
    return lines;
  }

  // Waits for a node's pictures to load
  function ready(node) {
    const imgs = Array.from(node.querySelectorAll("img"));
    imgs.forEach((i) => { i.loading = "eager"; });
    return Promise.all(imgs.map((i) => (i.complete && i.naturalWidth ? Promise.resolve() : i.decode().catch(() => {}))));
  }

  // Draws the pictures in a node (built off-screen) into the area given,
  // as big as fits, in the order the page paints them
  function drawNode(pic, node, area) {
    const ctx = pic.ctx;
    const imgs = Array.from(node.querySelectorAll("img")).filter((img) => img.naturalWidth && img.offsetParent !== null);
    if (!imgs.length) return null;
    const rects = imgs.map((img) => img.getBoundingClientRect());
    const box = {
      left: Math.min(...rects.map((r) => r.left)), top: Math.min(...rects.map((r) => r.top)),
      right: Math.max(...rects.map((r) => r.right)), bottom: Math.max(...rects.map((r) => r.bottom)),
    };
    const bw = box.right - box.left, bh = box.bottom - box.top;
    const scale = Math.min(area.w / bw, area.h / bh);
    const ox = area.x + (area.w - bw * scale) / 2, oy = area.y + (area.h - bh * scale) / 2;
    imgs.map((img, order) => {
      const cs = getComputedStyle(img);
      return { img, order, r: rects[order], z: cs.position === "static" ? -1 : (parseInt(cs.zIndex, 10) || 0), opacity: Number(cs.opacity) };
    }).sort((a, b) => a.z - b.z || a.order - b.order).forEach(({ img, r, opacity }) => {
      ctx.globalAlpha = opacity;
      ctx.drawImage(img, ox + (r.left - box.left) * scale, oy + (r.top - box.top) * scale, r.width * scale, r.height * scale);
    });
    ctx.globalAlpha = 1;
    return { x: ox, y: oy, w: bw * scale, h: bh * scale };
  }

  // "Use my invite code: CODE", centered on the line y
  function drawInvite(pic, code, y) {
    const ctx = pic.ctx;
    const label = "Use my invite code: ";
    ctx.fillStyle = pic.ink;
    ctx.font = font(600, 36);
    const cw = ctx.measureText(code).width;
    ctx.font = font(500, 32);
    const lw = ctx.measureText(label).width;
    const x0 = (W - lw - cw) / 2;
    ctx.textAlign = "left";
    ctx.fillText(label, x0, y);
    ctx.font = font(600, 36);
    ctx.fillText(code, x0 + lw, y);
    ctx.textAlign = "center";
  }

  // The line at the bottom, in a honey-gold pill whose top is at y
  function drawPill(pic, text, y) {
    const ctx = pic.ctx;
    ctx.font = font(600, 34);
    const pw = ctx.measureText(text).width + 80, ph = 76, px = (W - pw) / 2;
    ctx.fillStyle = "#E0A83E";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(px, y, pw, ph, ph / 2); else ctx.rect(px, y, pw, ph);
    ctx.fill();
    ctx.fillStyle = "#2A2412";
    ctx.fillText(text, W / 2, y + 50);
  }

  // The bottom of the picture, from the bottom up: the line in its pill,
  // then your invite code. Returns how far up they reach.
  function drawBottom(pic, footer, code) {
    const pillY = pic.pillY;
    const codeY = footer ? pillY - 24 : pillY + 90;
    if (code) drawInvite(pic, code, codeY);
    if (footer) drawPill(pic, footer, pillY);
    return code ? codeY - 50 : footer ? pillY - 40 : pillY + 100;
  }

  function footerText(value) {
    return value === "grow" ? "Grow your own shelf, free at byome.xyz" : value === "join" ? "Join me on Byome: byome.xyz" : "";
  }

  function toBlob(canvas) {
    return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("no picture"))), "image/png"));
  }

  // Somewhere off-screen to build things at a fixed size before drawing them
  function stage(node, className) {
    const box = el("div", "shelf-share-render" + (className ? " " + className : ""));
    box.appendChild(node);
    document.body.appendChild(box);
    return box;
  }

  // ---------- The studio ----------
  // options: heading, alt, fileName, title (for the share menu), prefs (an
  //   object, changed as people choose), prefsKey (where they're
  //   remembered), groups: [{ name, legend, options: [[value, label,
  //   swatch?]] }] (or select: true for a drop-down), draw(prefs) -> a
  //   picture (Blob), url(prefs), text(prefs, url), onClose
  function studio(options) {
    const prefs = options.prefs;
    const dialog = el("dialog", "celebrate share-dialog");
    dialog.setAttribute("aria-labelledby", "share-heading");
    const h = el("h2", null, options.heading);
    h.id = "share-heading";
    const preview = el("img", "share-preview");
    preview.alt = options.alt;
    const status = el("p", "share-status", "Making your picture...");
    status.setAttribute("aria-live", "polite");
    dialog.append(h, preview, status);

    function changed(name, value) {
      prefs[name] = value;
      if (options.prefsKey) savePrefs(options.prefsKey, prefs);
      redraw();
    }

    // Every picture comes as a post or a story
    if (!prefs.shape) prefs.shape = "post";
    const groups = [{ name: "shape", legend: "Size", options: [["post", "Post"], ["story", "Story"]] }].concat(options.groups);
    groups.forEach((g) => {
      const set = el("fieldset", "a11y-group");
      set.appendChild(el("legend", null, g.legend));
      if (g.select) {
        const select = el("select", "share-select");
        select.setAttribute("aria-label", g.legend);
        g.options.forEach(([value, label]) => {
          const o = el("option", null, label);
          o.value = value;
          o.selected = prefs[g.name] === value;
          select.appendChild(o);
        });
        select.addEventListener("change", () => changed(g.name, select.value));
        set.appendChild(select);
        dialog.appendChild(set);
        return;
      }
      const choices = el("div", "a11y-choices");
      g.options.forEach(([value, label, swatch]) => {
        const choice = el("label", "a11y-choice");
        const input = el("input");
        input.type = "radio";
        input.name = "share-" + g.name;
        input.value = value;
        input.checked = prefs[g.name] === value;
        input.addEventListener("change", () => { if (input.checked) changed(g.name, value); });
        const text = el("span", null, label);
        if (swatch) {
          const dot = el("span", "share-swatch");
          dot.style.background = "linear-gradient(rgb(" + swatch[0].join(",") + "), rgb(" + swatch[1].join(",") + "))";
          text.prepend(dot);
        }
        choice.append(input, text);
        choices.appendChild(choice);
      });
      set.appendChild(choices);
      dialog.appendChild(set);
    });

    const actions = el("div", "celebrate-actions");
    const shareNow = el("button", "btn btn-solid", "Share");
    shareNow.type = "button";
    shareNow.hidden = true;
    const save = el("a", "btn btn-solid", "Download picture");
    save.download = options.fileName;
    const copy = el("button", "btn btn-ghost", "Copy link");
    copy.type = "button";
    const close = el("button", "btn btn-ghost", "Close");
    close.type = "button";
    actions.append(shareNow, save, copy, close);
    dialog.appendChild(actions);
    // Where it can go: phones share straight to the apps
    const hint = el("p", "share-hint");
    dialog.appendChild(hint);
    const hintText = (canShare) => (canShare
      ? "Share opens your phone's share menu: pick Instagram (Story or post), Facebook, Messages and more. For a Story, choose the Story size, and add your link with Instagram's link sticker."
      : "To post straight to Instagram Stories, open Byome on your phone and tap Share there. Or download the picture and post it yourself.");

    let blob = null, picture = null;
    const asFile = (b) => new File([b], options.fileName, { type: "image/png" });
    const canShareFiles = (b) => Boolean(navigator.canShare && navigator.canShare({ files: [asFile(b)] }));
    shareNow.addEventListener("click", async () => {
      if (!blob) return;
      const url = options.url(prefs);
      try { await navigator.share({ files: [asFile(blob)], title: options.title, text: options.text(prefs, url) }); }
      catch (e) { /* closed the share menu */ }
    });
    copy.addEventListener("click", async () => {
      const url = options.url(prefs);
      try { await navigator.clipboard.writeText(url); copy.textContent = "Link copied!"; }
      catch (e) { window.prompt("Copy this link:", url); }
    });
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => {
      dialog.remove();
      if (picture) URL.revokeObjectURL(picture);
      if (options.onClose) options.onClose();
    });
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
    document.body.appendChild(dialog);
    dialog.showModal();

    let drawing = 0;
    async function redraw() {
      const mine = ++drawing;
      status.hidden = false;
      status.textContent = "Making your picture...";
      try {
        const b = await options.draw(prefs);
        if (mine !== drawing) return;
        copy.textContent = "Copy link";
        blob = b;
        if (picture) URL.revokeObjectURL(picture);
        picture = URL.createObjectURL(blob);
        preview.src = picture;
        save.href = picture;
        status.hidden = true;
        shareNow.hidden = !canShareFiles(blob);
        hint.textContent = hintText(!shareNow.hidden);
        save.className = shareNow.hidden ? "btn btn-solid" : "btn btn-ghost";
      } catch (e) {
        if (mine === drawing) status.textContent = "Sorry, the picture couldn't be made. Please try again.";
      }
    }
    redraw();
    return dialog;
  }

  // ---------- Achievements ----------
  // An achievement card: its event badge, its name and what it's for, the
  // prize (or the points), and who earned it when.
  //
  // options: achievements: [{ key, name, description, earned_at,
  //   event: { key, name, badge_image } | null, item: biome item | null,
  //   points }], chosen: the key to start on, username (looked up if
  //   missing), biomes (keys, looked up if missing)
  // Event colors for the background the first time (people can change it)
  const EVENT_BACKGROUNDS = { "christmas-2026": "plain:berry" };
  const ACHIEVEMENT_PREFS_KEY = "byome-share-achievement";

  async function achievement(options) {
    const list = (options.achievements || []).filter(Boolean);
    if (!list.length) return null;
    const [code, biomeKeys, username] = await Promise.all([
      inviteCode(),
      options.biomes ? Promise.resolve(options.biomes) : myBiomes().catch(() => []),
      options.username ? Promise.resolve(options.username) : myUsername(),
    ]);
    const first = list.find((a) => a.key === options.chosen) || list[list.length - 1];
    const saved = readPrefs(ACHIEVEMENT_PREFS_KEY, { shape: "post", name: "on", date: "on", footer: "grow", code: "on" });
    const prefs = Object.assign({}, saved, { achievement: first.key });
    // The event's own color the first time; after that, what they chose
    if (!saved.background || !hasBackground(saved.background, biomeKeys)) {
      prefs.background = (first.event && EVENT_BACKGROUNDS[first.event.key]) || "plain:green";
    }

    const groups = [];
    if (list.length > 1) {
      groups.push({ name: "achievement", legend: "Achievement", select: true,
        options: list.slice().reverse().map((a) => [a.key, a.name]) });
    }
    groups.push(
      { name: "background", legend: "Background", options: backgroundChoices(biomeKeys) },
      { name: "name", legend: "Your name", options: [["on", "Show"], ["off", "Hide"]] },
      { name: "date", legend: "Date earned", options: [["on", "Show"], ["off", "Hide"]] },
      { name: "footer", legend: "Bottom line", options: [["grow", "Grow your own shelf"], ["join", "Join me on Byome"], ["none", "None"]] },
    );
    if (code) groups.push({ name: "code", legend: "Your invite code (" + code + ")", options: [["on", "Show"], ["off", "Hide"]] });

    const current = () => list.find((a) => a.key === prefs.achievement) || first;
    const url = (p) => (p.code === "on" && code
      ? window.location.origin + "/signup.html?ref=" + encodeURIComponent(code) + "&from=achievement"
      : window.location.origin + "/signup.html?from=achievement");
    // (only the choices worth keeping for next time are remembered)
    const remember = () => savePrefs(ACHIEVEMENT_PREFS_KEY, { shape: prefs.shape, background: prefs.background, name: prefs.name, date: prefs.date, footer: prefs.footer, code: prefs.code });

    return studio({
      heading: "Share your achievement",
      alt: "A picture of your Byome achievement",
      fileName: "my-byome-achievement.png",
      title: "My Byome achievement",
      prefs: prefs,
      groups: groups,
      draw: (p) => { remember(); return drawAchievement(current(), p, username, p.code === "on" ? code : null); },
      url: url,
      text: (p, link) => {
        const a = current();
        return "I earned \"" + a.name + "\" on Byome, " + ABOUT + "!" + (p.code === "on" && code
          ? " Come join me and use my invite code " + code + ": " + link
          : " Come join me: " + link);
      },
    });
  }

  async function myUsername() {
    const { data } = await supabaseClient.auth.getSession();
    if (!data.session) return "";
    const { data: row } = await supabaseClient.from("profiles").select("username").eq("id", data.session.user.id).maybeSingle();
    return (row && row.username) || "";
  }

  async function drawAchievement(a, prefs, username, code) {
    const pic = await paint(prefs.background, prefs.shape);
    const ctx = pic.ctx;
    const event = a.event || null;
    const badge = event && event.badge_image ? await loadImage(art(event.badge_image)) : null;

    // The prize, built off-screen with the same picture as the pop-up
    let itemStage = null, itemNode = null;
    if (a.item && a.item.image && typeof UI !== "undefined") {
      itemNode = UI.itemArt(a.item, "celebrate-art");
      itemStage = stage(itemNode, "share-art-render");
      await ready(itemNode);
    }
    try {
      let y = drawLogo(pic, pic.top, 240) + 40;
      const hasPrize = Boolean(itemNode) || Boolean(a.points);

      // The event's badge (big when there's no prize to show)
      if (badge && hasPrize) {
        ctx.drawImage(badge, (W - 150) / 2, y, 150, 150);
        y += 150 + 24;
      }

      // "COZY CHRISTMAS ACHIEVEMENT"
      ctx.fillStyle = pic.ink;
      ctx.font = font(600, 28);
      const label = (event ? event.name + " achievement" : "Achievement unlocked").toUpperCase();
      if ("letterSpacing" in ctx) ctx.letterSpacing = "4px";
      ctx.globalAlpha = 0.85;
      ctx.fillText(label, W / 2, y + 28);
      ctx.globalAlpha = 1;
      if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
      y += 50;

      // The achievement's name, then what it was for
      ctx.font = font(600, 76, true);
      wrap(ctx, a.name, W - 160, 2).forEach((line) => { ctx.fillText(line, W / 2, y + 72); y += 88; });
      if (a.description) {
        ctx.font = font(400, 32);
        ctx.globalAlpha = 0.9;
        y += 8;
        wrap(ctx, a.description, W - 200, 3).forEach((line) => { ctx.fillText(line, W / 2, y + 34); y += 44; });
        ctx.globalAlpha = 1;
      }

      // From the bottom up: the line in its pill, your invite code, who
      // earned it and when
      const footer = footerText(prefs.footer);
      const reach = drawBottom(pic, footer, code);
      const earned = a.earned_at ? new Date(a.earned_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "";
      const when = prefs.date !== "off" ? earned : "";
      const who = prefs.name === "on" && username
        ? "Earned by " + username + (when ? " on " + when : "")
        : when ? "Earned " + when : "";
      let bottom = reach;
      if (who) {
        ctx.fillStyle = pic.ink;
        ctx.font = font(500, 30);
        ctx.globalAlpha = 0.9;
        let t = who;
        while (ctx.measureText(t).width > W - 120 && t.length > 4) t = t.slice(0, -2);
        ctx.fillText(t, W / 2, reach - 14);
        ctx.globalAlpha = 1;
        bottom = reach - 64;
      }

      // The prize in the space left, with what it is underneath
      const top = y + 36;
      const caption = a.item ? "Prize: " + a.item.name + (a.points ? " + " + a.points + " Byome points" : "") : "";
      if (itemNode) {
        const area = { x: 140, y: top, w: W - 280, h: Math.max(120, bottom - top - (caption ? 70 : 10)) };
        const drawn = drawNode(pic, itemNode, area);
        if (drawn && caption) {
          ctx.fillStyle = pic.ink;
          ctx.font = font(600, 34);
          ctx.fillText(caption, W / 2, drawn.y + drawn.h + 52);
        }
      } else if (a.points) {
        // Points instead of a prize: the number, big, in the middle
        const mid = (top + bottom) / 2;
        ctx.fillStyle = pic.ink;
        ctx.font = font(600, 150, true);
        ctx.fillText("+" + a.points, W / 2, mid + 20);
        ctx.font = font(600, 40);
        ctx.fillText("Byome points", W / 2, mid + 80);
      } else if (badge) {
        const size = Math.min(380, bottom - top - 20);
        ctx.drawImage(badge, (W - size) / 2, top + (bottom - top - size) / 2, size, size);
      } else {
        // No badge or prize: the sparkle star from the achievement chip
        const size = Math.min(340, bottom - top - 40);
        ctx.save();
        ctx.translate((W - size) / 2, top + (bottom - top - size) / 2);
        ctx.scale(size / 24, size / 24);
        ctx.fillStyle = "#E0A83E";
        ctx.fill(new Path2D("M12 2c.7 5.6 3.9 9.3 10 10-6.1.7-9.3 4.4-10 10-.7-5.6-3.9-9.3-10-10 6.1-.7 9.3-4.4 10-10z"));
        ctx.restore();
      }
      return await toBlob(pic.canvas);
    } finally {
      if (itemStage) itemStage.remove();
    }
  }

  return { W, H, TAGLINE, ABOUT, PLAINS, readPrefs, savePrefs, inviteCode, myBiomes, backgroundChoices, hasBackground, loadImage, paint, drawLogo,
    font, wrap, ready, drawNode, drawInvite, drawPill, drawBottom, footerText, toBlob, stage, studio, achievement };
})();
