# Malhar Medicals — Premium Independent Pharmacy Website (Phase 1 Frontend)

A handcrafted, responsive, five-page frontend website for an independent Indian neighbourhood pharmacy built with **React + TypeScript + Tailwind CSS + Framer Motion**.

> **Phase 1 Scope:** Frontend only. No backend services, database, authentication, Google Sheets integration, payment gateways, or live inventory sync are included.

## Pages Included

1. **Home (`/`)** — Editorial hero, subtle 3D tilt architectural plate, philosophy split, expandable hairline-ruled services index, featured illustrative medicine stock preview, compliance transparency band, and editorial footer.
2. **About Store (`/about`)** — Founding milestones (placeholder slots), proprietor profile, asymmetric store gallery with interactive lightbox, services, and address/hours summary.
3. **Pharmacist & Licences (`/pharmacist`)** — Transparent compliance register clearly separating `Verified` records from `Placeholder · Verify` slots (Form 20, Form 21, Form 20B/21B, State Pharmacy Council registration, qualification, pharmacist photo placeholder, GSTIN). Includes print-friendly `@media print` styling.
4. **Medicine Stock (`/stock`)** — Searchable frontend-only catalogue with category chips, stock status & Rx/OTC filters, sorting, Grid/List toggle, slide-over detail drawer, and WhatsApp enquiry draft. All entries are explicitly labelled as **illustrative sample inventory**.
5. **Contact (`/contact`)** — Address, IST indicative open/closed indicator, business hours, Call & WhatsApp buttons (safe until real numbers are configured), architectural map placeholder with Google Maps link, and a local enquiry message draft composer.

## Customising Store Details

Edit **one file** to personalise the entire website:

```
src/config/storeConfig.ts
```

- Replace placeholder address, phone (`phoneHref`), WhatsApp (`whatsappDigits`), email, and Google Maps link.
- Replace store/pharmacist photographs by placing images inside `public/images/` and setting `src` / `photoSrc` paths (e.g., `/images/hero-pharmacy.jpg`).
- Enter verified drug licences, GSTIN, and pharmacist details directly from official certificates, then switch each field's `verification` flag from `'placeholder'` to `'verified'`.
- Replace sample inventory in `src/data/medicines.ts` (or connect a live API in Phase 2).

## Development & Build

```bash
npm install
npm run dev       # Start local dev server
npm run typecheck # Run TypeScript check
npm run build     # Production build in dist/
npm run preview   # Preview production build locally
```
