// The welcome page: where ads and shared links land (signup.html?from=...
// sends visitors here first). It explains Byome, then offers to join or
// look around. ui.js remembers where they came from for sign-up.

// While new members get the Mini Christmas tree (same date as signup.js)
const WELCOME_TREE_ENDS = new Date("2027-01-15T06:00:00Z");
if (Date.now() < WELCOME_TREE_ENDS.getTime()) {
  document.querySelectorAll(".welcome-gift").forEach((el) => { el.hidden = false; });
}

// Where the visitor came from can change the headline (?from=tyb: people
// looking for a new beauty community; Byome has no discount codes, so
// that's said plainly). Anything else keeps the page as written.
const WELCOME_HEADLINES = {
  tyb: {
    title: "A beauty community where what you earn stays yours",
    sub: "Honest reviews, friendly people and a little hand-drawn shelf you grow as you go. "
      + "Byome has no discount codes: points are for your shelf, so nobody can change their worth overnight.",
  },
};
(function () {
  const from = (new URLSearchParams(window.location.search).get("from") || "").toLowerCase();
  const h = WELCOME_HEADLINES[from];
  if (!h) return;
  document.getElementById("welcome-title").textContent = h.title;
  document.getElementById("welcome-sub").textContent = h.sub;
})();

// The Join buttons go straight to the form, keeping the ad's ?from= in the
// link too, in case this browser can't remember it.
(function () {
  const from = new URLSearchParams(window.location.search).get("from");
  const href = "signup.html?" + (from && /^[a-z0-9_-]{1,30}$/i.test(from) ? "from=" + encodeURIComponent(from) + "&" : "") + "join=1";
  document.querySelectorAll(".welcome-join").forEach((a) => { a.href = href; });
})();

// The leaf drawing used for ratings (the same as reviews.js)
function leafIcon() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "leaf-icon");
  svg.setAttribute("aria-hidden", "true");
  const body = document.createElementNS(ns, "path");
  body.setAttribute("class", "leaf-body");
  body.setAttribute("d", "M20 4C10 4 4.5 9.5 4.5 15c0 2.2 1.3 4 3.5 4C14.5 19 20 14 20 4z");
  const vein = document.createElementNS(ns, "path");
  vein.setAttribute("class", "leaf-vein");
  vein.setAttribute("d", "M3.5 21C7 15 11 11.5 15 9");
  svg.append(body, vein);
  return svg;
}

// A few recent reviews, so visitors see real ones. The longest of the
// latest twenty, shown newest first.
async function showRecentReviews() {
  const section = document.querySelector(".welcome-reviews");
  if (typeof supabaseClient === "undefined") return;
  let data = null;
  try {
    ({ data } = await supabaseClient.from("reviews")
      .select("id, product_id, rating, title, body, created_at, profiles!user_id(username), products!product_id!inner(name, brand)")
      .is("held_at", null)
      .order("created_at", { ascending: false })
      .limit(20));
  } catch (e) { return; }
  const picks = (data || [])
    .filter((r) => r.body && r.body.trim().length >= 60 && r.products)
    .sort((a, b) => b.body.length - a.body.length)
    .slice(0, 3)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  if (!picks.length) return;

  const list = section.querySelector(".welcome-review-list");
  for (const r of picks) {
    const card = document.createElement("a");
    card.className = "welcome-review";
    card.href = "reviews.html?product=" + encodeURIComponent(r.product_id);

    const product = document.createElement("p");
    product.className = "welcome-review-product";
    product.textContent = [r.products.brand, r.products.name].filter(Boolean).join(" ");

    const rating = Math.max(0, Math.min(5, Math.round(Number(r.rating) || 0)));
    // Rated in leaves, drawn like the reviews page (reviews.js)
    const stars = document.createElement("div");
    stars.className = "review-rating welcome-review-leaves";
    for (let i = 1; i <= 5; i++) {
      const leaf = document.createElement("span");
      leaf.className = "rating-leaf static" + (i <= rating ? " on" : "");
      leaf.appendChild(leafIcon());
      stars.appendChild(leaf);
    }
    stars.setAttribute("role", "img");
    stars.setAttribute("aria-label", "Rated " + rating + " out of 5 leaves");

    const title = document.createElement("h3");
    title.textContent = r.title || "";

    const body = document.createElement("p");
    body.className = "welcome-review-body";
    const text = r.body.trim().replace(/\s+/g, " ");
    body.textContent = text.length > 220 ? text.slice(0, 210).replace(/\s+\S*$/, "").replace(/[.,;:!?]+$/, "") + "…" : text;

    const who = document.createElement("p");
    who.className = "welcome-review-who";
    who.textContent = r.profiles && r.profiles.username ? "by " + r.profiles.username : "";

    card.append(product, stars);
    if (r.title) card.append(title);
    card.append(body, who);
    list.append(card);
  }
  section.hidden = false;
}
showRecentReviews();

// The founder's note shows Noel's profile picture, from their profile, so it
// stays current when they change it. Without one, the note shows on its own.
async function showFounderPhoto() {
  if (typeof supabaseClient === "undefined") return;
  try {
    const { data } = await supabaseClient.from("profiles").select("avatar_path").eq("username", "Noel").maybeSingle();
    if (!data || !data.avatar_path) return;
    const link = document.querySelector(".welcome-founder-photo");
    link.querySelector("img").src = supabaseClient.storage.from("avatars").getPublicUrl(data.avatar_path).data.publicUrl;
    link.hidden = false;
  } catch (e) { /* the note is fine without it */ }
}
showFounderPhoto();
