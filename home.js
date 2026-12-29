// Homepage: members who are logged in get a welcome back and shortcuts,
// instead of the "join the community" pitch meant for visitors.
(async function () {
  // While an event is on, everyone sees a banner for it at the top
  if (typeof UI !== "undefined") UI.eventBanner(document.querySelector("main"));
  if (typeof UI !== "undefined" && UI.saleBanner) UI.saleBanner(document.querySelector("main"));
  showReviews();
  const { data } = await supabaseClient.auth.getSession();
  if (!data.session) return;
  const { data: me } = await supabaseClient.from("profiles")
    .select("username").eq("id", data.session.user.id).maybeSingle();

  document.getElementById("hero-title").textContent =
    "Welcome back" + (me && me.username ? ", " + me.username : "") + " \u{1F331}";
  document.getElementById("hero-sub").textContent =
    "Catch up on the community, find your next favorite product, or tend to your shelf.";

  // ("Free to join" is for visitors)
  const trust = document.querySelector(".home-trust");
  if (trust) trust.hidden = true;

  const actions = document.getElementById("hero-actions");
  actions.replaceChildren();
  [["feed.html", "Community", "btn-solid"], ["reviews.html", "Reviews", "btn-ghost"], ["profile.html", "My shelf", "btn-ghost"]]
    .forEach(([href, text, style]) => {
      const a = document.createElement("a");
      a.href = href;
      a.className = "btn " + style;
      a.textContent = text;
      actions.appendChild(a);
    });

  // The starter checklist, under the welcome (also on Community and your profile)
  UI.starterChecklist((card) => document.querySelector(".hero").after(card));
  if (typeof DAILY !== "undefined") DAILY.card(document.querySelector(".hero-text"), document.getElementById("hero-actions"));
})();

// Real reviews (review-cards.js): the newest detailed one beside the
// sprout at the top, and three more further down, a critical one among
// them when there is one. Without any, the sprout shows on its own.
async function showReviews() {
  if (typeof REVIEW_CARDS === "undefined") return;
  const picks = await REVIEW_CARDS.load(4);
  if (!picks.length) return;
  const top = document.querySelector(".home-hero-review");
  if (top) {
    top.append(REVIEW_CARDS.card(picks[0], 160));
    top.hidden = false;
  }
  const rest = picks.slice(1);
  const section = document.querySelector(".home-reviews");
  if (section && rest.length) {
    const list = section.querySelector(".welcome-review-list");
    rest.forEach((r) => list.append(REVIEW_CARDS.card(r)));
    section.hidden = false;
  }
}
