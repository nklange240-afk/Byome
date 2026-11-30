// Confirming a new member's email (confirm.html). The sign-up email links
// here, on byome.xyz, rather than straight to Supabase: spam filters trust
// an email more when its link matches the sender, and the button means
// email scanners that open links (Outlook does) can't use up the one-time
// link before the member sees it. The email template is in
// email-templates/confirm-signup.html.
const params = new URLSearchParams(window.location.search);
const tokenHash = params.get("token_hash");
const type = ["email", "signup"].indexOf(params.get("type")) !== -1 ? params.get("type") : "email";
const card = document.getElementById("confirm-card");
const button = document.getElementById("confirm-btn");
const messageEl = document.getElementById("confirm-message");

function done() {
  const box = document.createElement("div");
  box.className = "signup-done";
  box.setAttribute("role", "status");
  const sprout = document.createElement("img");
  sprout.src = "biome-assets/plant-welcome-sprout.png";
  sprout.alt = "";
  sprout.className = "signup-done-art";
  const h = document.createElement("h1");
  h.textContent = "You're in!";
  const p = document.createElement("p");
  p.textContent = "Welcome to Byome. Your shelf is waiting, with a little sprout to start you off.";
  const go = document.createElement("a");
  go.className = "btn btn-solid";
  go.href = "profile.html";
  go.textContent = "Find your shelf";
  const also = document.createElement("p");
  also.className = "auth-switch";
  const link = document.createElement("a");
  link.href = "feed.html";
  link.textContent = "say hello in the Community";
  also.append("Or ", link, ".");
  box.append(sprout, h, p, go, also);
  card.replaceChildren(box);
}

function problem(text) {
  messageEl.textContent = text;
  const login = document.createElement("p");
  login.className = "auth-switch";
  const a = document.createElement("a");
  a.href = "login.html";
  a.textContent = "Log in";
  login.append(a, " · ");
  const b = document.createElement("a");
  b.href = "signup.html";
  b.textContent = "Sign up";
  login.append(b);
  card.appendChild(login);
}

if (!tokenHash) {
  button.hidden = true;
  problem("This page finishes joining Byome from the link in your confirmation email. Open that email and tap its button.");
} else {
  button.addEventListener("click", async () => {
    button.disabled = true;
    button.textContent = "Confirming...";
    messageEl.textContent = "";
    const { error } = await supabaseClient.auth.verifyOtp({ token_hash: tokenHash, type: type });
    if (!error) { done(); return; }
    button.hidden = true;
    problem("This link has expired or has already been used. If you've confirmed before, just log in. If not, sign up again and we'll send a fresh link.");
  });
}
