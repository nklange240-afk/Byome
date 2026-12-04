// The welcome page: where ads and shared links land (signup.html?from=...
// sends visitors here first). It explains Byome, then offers to join or
// look around. ui.js remembers where they came from for sign-up.

// While new members get the Mini Christmas tree (same date as signup.js)
const WELCOME_TREE_ENDS = new Date("2027-01-15T06:00:00Z");
if (Date.now() < WELCOME_TREE_ENDS.getTime()) {
  document.querySelectorAll(".welcome-gift").forEach((el) => { el.hidden = false; });
}

// The Join buttons go straight to the form, keeping the ad's ?from= in the
// link too, in case this browser can't remember it.
(function () {
  const from = new URLSearchParams(window.location.search).get("from");
  const href = "signup.html?" + (from && /^[a-z0-9_-]{1,30}$/i.test(from) ? "from=" + encodeURIComponent(from) + "&" : "") + "join=1";
  document.querySelectorAll(".welcome-join").forEach((a) => { a.href = href; });
})();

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
    const stars = document.createElement("p");
    stars.className = "welcome-review-stars";
    stars.textContent = "★".repeat(rating) + "☆".repeat(5 - rating);
    stars.setAttribute("aria-label", "Rated " + rating + " out of 5");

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
