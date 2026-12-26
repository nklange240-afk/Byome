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

// A few recent reviews, so visitors see real ones (review-cards.js)
async function showRecentReviews() {
  const section = document.querySelector(".welcome-reviews");
  if (!section || typeof REVIEW_CARDS === "undefined") return;
  const picks = await REVIEW_CARDS.load(3);
  if (!picks.length) return;
  const list = section.querySelector(".welcome-review-list");
  picks.forEach((r) => list.append(REVIEW_CARDS.card(r)));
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
