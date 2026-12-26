// Review cards for pages visitors see first (the homepage and the welcome
// page): a few real, recent reviews, rated in leaves like the reviews page.
const REVIEW_CARDS = (function () {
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

  // Five leaves, the first `rating` filled in
  function leaves(rating) {
    const box = document.createElement("div");
    box.className = "review-rating welcome-review-leaves";
    for (let i = 1; i <= 5; i++) {
      const leaf = document.createElement("span");
      leaf.className = "rating-leaf static" + (i <= rating ? " on" : "");
      leaf.appendChild(leafIcon());
      box.appendChild(leaf);
    }
    box.setAttribute("role", "img");
    box.setAttribute("aria-label", "Rated " + rating + " out of 5 leaves");
    return box;
  }

  // The most detailed of the latest reviews, newest first. When there's a
  // critical one (2 leaves or fewer) among them, it's always included, so
  // visitors see that not every review is glowing.
  async function load(count) {
    if (typeof supabaseClient === "undefined") return [];
    let data = null;
    try {
      ({ data } = await supabaseClient.from("reviews")
        .select("id, product_id, rating, title, body, created_at, profiles!user_id(username), products!product_id!inner(name, brand)")
        .is("held_at", null)
        .order("created_at", { ascending: false })
        .limit(30));
    } catch (e) { return []; }
    const good = (data || []).filter((r) => r.body && r.body.trim().length >= 60 && r.products)
      .sort((a, b) => b.body.length - a.body.length);
    let picks = good.slice(0, count);
    const critical = good.find((r) => Number(r.rating) <= 2);
    if (critical && !picks.includes(critical)) picks = picks.slice(0, count - 1).concat(critical);
    return picks.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  // One review as a card linking to the product's reviews
  function card(r, limit) {
    const a = document.createElement("a");
    a.className = "welcome-review";
    a.href = "reviews.html?product=" + encodeURIComponent(r.product_id);

    const product = document.createElement("p");
    product.className = "welcome-review-product";
    product.textContent = [r.products.brand, r.products.name].filter(Boolean).join(" ");

    const rating = Math.max(0, Math.min(5, Math.round(Number(r.rating) || 0)));

    const title = document.createElement("h3");
    title.textContent = r.title || "";

    const body = document.createElement("p");
    body.className = "welcome-review-body";
    const max = limit || 220;
    const text = r.body.trim().replace(/\s+/g, " ");
    body.textContent = text.length > max ? text.slice(0, max - 10).replace(/\s+\S*$/, "").replace(/[.,;:!?]+$/, "") + "…" : text;

    const who = document.createElement("p");
    who.className = "welcome-review-who";
    who.textContent = r.profiles && r.profiles.username ? "by " + r.profiles.username : "";

    a.append(product, leaves(rating));
    if (r.title) a.append(title);
    a.append(body, who);
    return a;
  }

  return { load, card, leaves };
})();
