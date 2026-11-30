# Email templates

The emails byome sends for accounts, kept here as a backup. They're sent through Resend from `hello@byome.xyz`.

To change one, edit the file here, then paste its contents into **Supabase → Authentication → Email Templates** (and set the subject, which is written at the top of each file).

| File | Supabase template | Subject |
|---|---|---|
| `confirm-signup.html` | Confirm signup | Confirm your email to join Byome |
| `reset-password.html` | Reset password | Let's get you back into byome |

Notes:

- The sign-up email's button goes to `https://byome.xyz/confirm.html?token_hash={{ .TokenHash }}&type=email`, a page on byome.xyz with a "Confirm my email" button (`confirm.js`), not straight to Supabase. Spam filters trust an email more when its links match the sender's domain, and email scanners that open links (Outlook does) can't use up the one-time link, because confirming needs a tap. Keep `{{ .TokenHash }}` exactly as written.
- `{{ .ConfirmationURL }}` (used in the password email) is the link Supabase fills in. Keep it exactly as written.
- `{{ .Data.username }}` is the member's username, which is left out if it's missing.
- Styles are written on each tag (not in `style.css`) because email apps ignore separate stylesheets.
- The logo at the top loads from `https://byome.xyz/logo-wordmark-green.png`, so don't rename that file.

Keeping these emails out of spam:

- byome.xyz must be verified in Resend (SPF and DKIM records), with a DMARC record at the domain: name `_dmarc`, value `v=DMARC1; p=none; rua=mailto:hello@byome.xyz`.
- Resend's click and open tracking stay off (tracking rewrites links through another domain).
- Subjects without emoji or shouting, and the sender set to `hello@byome.xyz` with the name "Byome" (Supabase → Authentication → SMTP settings).
