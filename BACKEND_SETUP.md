# Swipit: how the site and backend are set up

**Live site:** https://swipit.in, hosted on **Vercel** (team `lmi-cap`, project `swipit`, backup address https://swipit-xi.vercel.app).
**Database and logins:** **Supabase** project `rgwphrcsacffkcccavfx` (region Seoul).
**Domain:** bought at **GoDaddy**. DNS: `A @ 216.198.79.1`, `CNAME www → 8c5fb47a1c22b696.vercel-dns-017.com`.
(The old Netlify copy at swipit-app.netlify.app still exists as a backup.)

## Publish a new version
```bash
cd "/Users/shivam/Downloads/swipit 2" && npx vercel@latest deploy --prod --yes
```

## What's built

| Feature | Endpoint(s) | Needs |
|---|---|---|
| Health and feature flags | `GET /api/health`, `GET /api/config` | nothing |
| Card catalog (16 Indian cards) | `GET /api/catalog` | nothing |
| Offers (editable on the admin page) | `GET /api/offers` | Supabase |
| Best-card engine | `POST /api/best-card` | nothing (login: uses your saved cards) |
| Sign up / log in with password, remember me | `POST /api/auth/signup`, `/auth/login`, `/auth/logout` | Supabase |
| Change and forgot password | `POST /api/auth/password`, `/auth/forgot`, `/auth/reset` | Supabase (+ an email sender for reset emails) |
| Profile, cards, payments, savings | `/api/me`, `/api/cards`, `/api/transactions` | Supabase |
| Admin page `/admin.html` (stats + offers) | `/api/admin/*` | an account in the `admins` table |
| AI card assistant | `POST /api/ai/chat` (30/user/day) | `ANTHROPIC_API_KEY` |
| Flight search | `POST /api/flights/search` | `DUFFEL_ACCESS_TOKEN` (test token = sample fares) |
| Daily bill reminders (9:00 IST) | Vercel Cron → `/api/cron/push-reminders` | `SUPABASE_SERVICE_ROLE_KEY`, VAPID keys, `CRON_SECRET` |

Code: `netlify/functions/api.mjs` (all API logic), `api/index.mjs` (Vercel adapter), `api/cron/push-reminders.mjs`,
`netlify/lib/` (catalog, engine, offers), `public/js/live.js` (login and live data on the page), `public/js/admin.js`.
Database: `supabase/migration_002_add_swipit_tables.sql` and `migration_003_offers_admin.sql` (both already applied).
Don't run `supabase/schema.sql` on this project; it would replace the existing sign-up trigger.

## Adding or changing a key (no pasting needed)
Copy the key on the provider's website, then run (example for the AI key):
```bash
cd "/Users/shivam/Downloads/swipit 2" && bash scripts/vercel-key.sh ANTHROPIC_API_KEY sk-ant-
```
Other names and prefixes: `SUPABASE_SERVICE_ROLE_KEY sb_secret_`, `DUFFEL_ACCESS_TOKEN duffel_`.
After adding a key, publish a new version (command above) so it takes effect.

## Still optional
- **AI assistant:** an Anthropic API key from console.anthropic.com.
- **Phone push reminders:** a real Supabase secret key (`sb_secret_…`).
- **Reset emails for everyone:** an email sender (e.g. Resend) in Supabase → Authentication → Emails → SMTP.
- **Real flight prices:** a live flight API. The Duffel account is registered as Australian, so ask Duffel sales about India or use an Indian provider (TBO, Tripjack, Amadeus).

## Security notes
- No card numbers, CVVs or expiry dates are stored; at most the last 4 digits.
- Every table has Row Level Security: users only see their own rows. Admin rights come from the `admins` table.
- Login sessions are `HttpOnly; Secure; SameSite=Lax` cookies scoped to `/api`.
- Write requests must be JSON from the same site; other origins get 403.
- Supabase "Confirm email" is OFF (anyone can sign up with any email). Turn it on after setting up an email sender.
- `.env` and `.env.local` are git-ignored. Never commit them.
- Card reward rates and offers are estimates and samples. Review them before real users rely on them.
