# TimelineTuner

No-code AI timeline analytics and prediction for agencies — Next.js 15 · React 19 · TypeScript · Tailwind · Supabase.

**What's in the box**

| Area | Details |
|---|---|
| Public site | Home (13 sections), 4 product pages, 12 solution pages, ideal-projects (index + 8), pricing, case studies, resources, about, careers, contact, demo, FAQs, trust & security, privacy, comparison |
| Auth | Sign-up, log-in, log-out, forgot/reset password, session middleware, protected `/app/*` |
| Application | Dashboard (portfolio health), projects, task editor, CSV import (+ private storage), Gantt, **Analyze** (CPM + 5 schedule-quality checks), **Forecast** (3,000-run Monte Carlo, P50/P80/P90, criticality index), **Tune** (cost-aware compression scenarios), AI briefings, notifications, billing & usage, settings |
| Backend | Supabase Auth + Postgres + Storage, RLS on every table (`supabase/migrations/003_tlt_schema.sql`) |
| AI | Gemini (server-side, structured JSON, zod-validated). The model only *narrates* numbers computed by the deterministic engine in `src/lib/engine.ts` |
| Payments | Selar hosted checkout links; plans activate only via a verified webhook (never a redirect) |

## Setup

```bash
npm install
cp .env.example .env.local      # fill in values
```

1. **Database (required once).** Supabase Dashboard → SQL Editor → paste `supabase/migrations/003_tlt_schema.sql` → Run.
2. **Auth URLs.** Supabase → Authentication → URL Configuration: set *Site URL* to your deployed URL and add `https://YOUR-DOMAIN/auth/callback` (and `http://localhost:3000/auth/callback`) to *Redirect URLs* — needed for password-reset links.
3. **Email.** Supabase's built-in mailer is heavily rate-limited; configure custom SMTP for production. If you want email confirmation, enable *Confirm email* in Auth settings — the app handles both modes.
4. `npm run dev`

## Environment variables

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | Supabase client |
| `SUPABASE_SERVICE_ROLE_KEY` | **server only** | used solely by `/api/webhooks/selar` to activate plans |
| `NEXT_PUBLIC_SITE_URL` | public | canonical URL |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | server only | AI briefings (feature is disabled, not faked, when unset) |
| `NEXT_PUBLIC_SELAR_STARTER_URL` / `_PRO_URL` / `_AGENCY_URL` | public | checkout links ($47 / $57 / $97) |
| `SELAR_WEBHOOK_SECRET` | server only | shared secret for the payment webhook |

## Payments flow

1. User pays on the Selar link (Billing page or Pricing).
2. User submits the order reference on **Billing** → stored as a *pending* `payment_claim`.
3. A trusted process activates the plan: `POST /api/webhooks/selar` with header `x-webhook-secret` and JSON `{ email, plan, reference }` (adapt your provider's payload to this shape), **or** an admin inserts a row in `subscriptions` using the service role.

Users cannot write to `subscriptions` (no RLS insert policy). Verified by test against a local Postgres.

## Deploy (Vercel)

Import the repo, add the variables above (never commit `.env.local`), deploy. No build-time secrets are required.

## Credits

Analyze/Forecast = 1 credit, Tune = 2, AI briefing +1. Free Trial: 1 project / 5 credits; Starter 5 / 40; Pro 20 / 120; Agency 100 / 400. Limits are enforced server-side in `/api/projects/[id]/analyze` and server actions.

## Known limitations

- Blueprint (baseline generation from a brief) is marked *Coming soon* and is not implemented.
- Testimonials/case studies are clearly labelled illustrative personas — replace with real customer quotes when you have them.
- Account self-deletion is not exposed (needs a service-role endpoint).
