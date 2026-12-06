# InteractUp email templates

Branded HTML for Supabase Auth emails. Paste each into Supabase: **Authentication → Emails → Templates**.
Pick the template, set the subject, switch the body to source, paste the whole file, then save.

| Supabase template | Subject | File |
|---|---|---|
| Confirm signup | Confirm your InteractUp account | `confirm-signup.html` |
| Reset password | Reset your InteractUp password | `reset-password.html` |
| Magic link | Your InteractUp sign-in link | `magic-link.html` |
| Change email address | Confirm your new email for InteractUp | `change-email.html` |
| Invite user | You're invited to InteractUp | `invite-user.html` |
| Reauthentication | Your InteractUp security code | `reauthentication.html` |

Notes

- Links use `{{ .ConfirmationURL }}`, which works with the site's `/auth/callback` route. The greeting uses the name given at sign-up (`{{ .Data.full_name }}`).
- Built with tables and inline styles only, so they render in Gmail, Outlook and phone mail apps. No images, so nothing is blocked.
- The sender name shown in the inbox (InteractUp rather than Supabase Auth) comes from custom SMTP, not from these templates.
