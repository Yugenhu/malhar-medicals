# Malhar Medicals — Full-Stack Pharmacy Platform (v2.0)

Production-ready public pharmacy website and protected `/admin` management portal built with **React + TypeScript + Tailwind CSS + Framer Motion + GSAP + Lenis + Supabase + Cloudflare Workers Static Assets**.

## Architecture

- **Public Website (`BrowserRouter` clean URLs):** `/`, `/about`, `/pharmacist`, `/stock`, `/contact`, `/privacy`, `/terms`, `/cookies`, and custom `404`.
- **Protected Admin Portal (`/admin`):** Email/Password, 6-digit Email OTP, Password Reset, optional TOTP MFA, session management (`Sign Out All Devices`), collapsible sidebar, light/dark modes, live notifications, Recharts dashboards, batch-tracked inventory, CSV import/export, compliance & private document uploads, bilingual EN/HI CMS, Google Sheets sync adapter, and RBAC/audit logs.
- **Backend (Supabase PostgreSQL 17 — Mumbai `ap-south-1`):** 18 normalized `malhar_*` tables isolated cleanly in `Medical Clients` (`azdcwsplabtodvxmdmwq`), `malhar_internal` authorization helpers, strict RLS on every table, column-level security on `malhar_medicines` for `anon`, `security_invoker` public view `malhar_public_medicines`, optimistic-locked `malhar_adjust_stock` RPC, consent-validated `malhar_submit_enquiry` RPC, private `malhar-compliance-docs` bucket, public `malhar-public-media` bucket, and Realtime subscriptions.
- **Deployment:** Cloudflare Workers Static Assets (`wrangler.jsonc`) with SPA fallback routing, `observability.logs` & `observability.traces` enabled, security headers (`public/_headers`), `robots.txt`, and `sitemap.xml`.

## Setup & Environment

1. Copy `.env.example` to `.env.local` and set:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` *(publishable client key only — NEVER `service_role`!)*
2. SQL Migrations (version-controlled under `supabase/migrations/`):
   - `001_malhar_schema.sql` — Tables, indexes, constraints, triggers, `malhar_internal` helpers, RLS.
   - `002_malhar_storage_and_rpcs.sql` — Buckets, storage RLS, column grants, `malhar_public_medicines`, RPCs, Realtime.
   - `003_malhar_seed_dev.sql` — Roles, placeholder store profile/licences, bilingual CMS defaults, 16 clearly marked illustrative sample medicines.
3. First Admin Onboarding (never hardcoded!):
   - Create/invite the owner account inside **Supabase Dashboard → Authentication → Users**.
   - Run once in Supabase SQL Editor (replace `<USER_UUID>` and email):
     ```sql
     INSERT INTO public.malhar_profiles (id, email, full_name)
     VALUES ('<USER_UUID>', '<OWNER_EMAIL>', 'Store Owner')
     ON CONFLICT (id) DO NOTHING;

     INSERT INTO public.malhar_user_roles (user_id, role_code)
     VALUES ('<USER_UUID>', 'super_admin')
     ON CONFLICT (user_id, role_code) DO NOTHING;
     ```
   - Sign in at `/admin`, optionally enroll TOTP MFA under **Roles, Security & Audit**, and replace placeholder store/pharmacist/licence records.

## Optional Google Sheets Integration

Deploy `supabase/functions/sync-google-sheets/index.ts` and configure **server-only** Edge Function secrets:
- `GOOGLE_SHEETS_API_KEY`
- `GOOGLE_SHEETS_ID`
- `GOOGLE_SHEETS_RANGE` (e.g. `Inventory!A1:M500`)

Marg ERP remains cleanly un-connected behind an adapter placeholder until an authorized export/API method is supplied.

## Cloudflare Build & Rollback

```bash
npm install
npm run typecheck
npm run build
npx wrangler deploy   # reads wrangler.jsonc (SPA routing + logs + traces)
```

For safe staged releases, push feature branches first for Cloudflare preview verification and merge to `main` only after approval. To roll back, select a previous Version ID in Cloudflare Workers → Deployments → Rollback.
