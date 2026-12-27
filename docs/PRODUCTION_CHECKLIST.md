# Malhar Medicals — Production Readiness Checklist

## Database & Security
- [x] 18 normalized `malhar_*` tables isolated from existing `Medical Clients` tables
- [x] RLS enabled on all 18 `malhar_*` tables + explicit `USING` and `WITH CHECK` policies
- [x] Column-level `SELECT` restriction on `malhar_medicines` for `anon` (internal qty/selling price hidden)
- [x] `malhar_public_medicines` view configured with `WITH (security_invoker = true)`
- [x] `malhar_adjust_stock` RPC converted to `SECURITY INVOKER` with optimistic locking (`row_version`) and `EXECUTE` revoked from `PUBLIC`/`anon`
- [x] `pg_trgm` extension moved from `public` to `extensions` schema
- [x] Private storage bucket `malhar-compliance-docs` (no anonymous access, 2-minute signed URLs only)
- [x] Public storage bucket `malhar-public-media` (5 MB, image MIME allowlist)
- [x] Strict CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy` in `public/_headers`
- [ ] **Owner Action:** Enable **Leaked Password Protection** in Supabase Dashboard → Auth → Password Security
- [ ] **Owner Action:** Assign first `super_admin` user in `malhar_user_roles` & enable TOTP MFA
- [ ] **Owner Action:** Replace all placeholder store details, phone/WhatsApp, pharmacist registration, Form 20/21/20B-21B, GSTIN, and sample inventory (`is_illustrative = true`)
- [ ] **Owner Action (Optional):** Set `GOOGLE_SHEETS_API_KEY` and `GOOGLE_SHEETS_ID` in Supabase Edge Function secrets and deploy `sync-google-sheets`

## Known Limitations
- **Marg ERP Integration:** Not connected (reserved adapter interface only, explicitly labelled in `/admin`).
- **Google Sheets Live Sync:** Edge Function authored; awaiting authorized Google Sheet credentials/secrets before live runs.
- **Photography:** Using architectural SVG placeholder plates until real store/pharmacist photos are uploaded via `/admin` → CMS & Profile.
- **Rate Limiting:** Basic client/DB validation active; Supabase Auth handles brute-force rate limiting natively. Consider Cloudflare WAF rate-limiting rules on public RPC endpoints if traffic spikes.
