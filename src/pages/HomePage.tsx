import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  MapPin,
  Plus,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { storeConfig, getComplianceSummary } from '../config/storeConfig';
import { SAMPLE_MEDICINES } from '../data/medicines';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { HairlineRule, Reveal, SectionEyebrow, StaggerHeadline } from '../components/ui/Reveal';
import { MagneticWrap } from '../components/ui/MagneticButton';
import { TiltCard } from '../components/ui/TiltCard';
import { EditorialImage } from '../components/ui/EditorialImage';
import { SectionHeading } from '../components/ui/SectionHeading';
import { MedicineCard } from '../components/stock/MedicineCard';
import { MedicineDrawer } from '../components/stock/MedicineDrawer';
import type { MedicineItem } from '../data/medicines';

export function HomePage() {
  useDocumentMeta(
    `${storeConfig.brand.name} — ${storeConfig.brand.tagline}`,
    'Independent Indian neighbourhood pharmacy focused on careful prescription dispensing, transparent pharmacist credentials, and approachable daily care.'
  );

  const prefersReduced = useReducedMotion();
  const [openService, setOpenService] = useState<string>(storeConfig.services[0].code);
  const [selectedMedicine, setSelectedMedicine] = useState<MedicineItem | null>(null);

  const featuredMedicines = SAMPLE_MEDICINES.filter((m) => m.featured).slice(0, 6);
  const heroPlate = storeConfig.gallery[0];
  const compliance = getComplianceSummary();

  return (
    <>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-stone-line arch-grid">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-12 sm:px-8 md:pb-24 md:pt-16 lg:grid-cols-12 lg:gap-10 lg:pb-28 lg:pt-20">
          {/* Left Editorial Column */}
          <div className="relative z-10 lg:col-span-7">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <SectionEyebrow>{storeConfig.brand.tagline}</SectionEyebrow>
            </motion.div>

            <StaggerHeadline
              className="mt-6 font-editorial text-[clamp(2.65rem,6vw,5.1rem)] font-normal leading-[1.01] tracking-editorial text-charcoal"
              lines={[
                { text: 'Thoughtful dispensing' },
                { text: 'for the neighbourhood.', italic: true, accent: true },
              ]}
            />

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 max-w-xl text-base leading-relaxed text-charcoal-soft sm:text-[1.06rem]"
            >
              {storeConfig.brand.name} is designed around the quiet essentials of a dependable
              local chemist: valid prescriptions checked with patience, clear MRP visibility,
              careful storage, and straight answers at the counter.
            </motion.p>

            {/* Primary CTAs */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <MagneticWrap>
                <Link
                  to="/stock"
                  className="inline-flex items-center gap-2.5 rounded-full bg-emerald-deep px-7 py-3.5 text-sm font-medium text-ivory shadow-card transition-colors hover:bg-emerald-ink"
                >
                  <span>Browse Medicine Stock</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </MagneticWrap>

              <MagneticWrap strength={0.14}>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-charcoal/20 bg-paper/90 px-6 py-3.5 text-sm font-medium text-charcoal transition-colors hover:border-emerald-deep hover:text-emerald-deep"
                >
                  <span>Visit &amp; Contact</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </MagneticWrap>
            </motion.div>

            {/* Honest Counter Facts Strip (No fake trust statistics) */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.6 }}
              className="mt-12 grid max-w-xl grid-cols-1 gap-4 border-t border-stone-line pt-6 sm:grid-cols-2"
            >
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep" />
                <p className="text-xs leading-relaxed text-charcoal-muted">
                  <strong className="font-medium text-charcoal">Prescription-first ethics:</strong>{' '}
                  Schedule H, H1 &amp; X medicines dispensed only against valid prescriptions.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brass-deep" />
                <p className="text-xs leading-relaxed text-charcoal-muted">
                  <strong className="font-medium text-charcoal">Hours placeholder:</strong>{' '}
                  {storeConfig.hours.schedule[0].display} (verify before visiting).
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right Architectural Image Frame */}
          <div className="relative lg:col-span-5">
            {/* Tasteful slowly rotating brass seal accent — clear of image badges */}
            <div
              className="pointer-events-none relative z-20 mb-3 hidden justify-end pr-2 sm:flex"
              aria-hidden="true"
            >
              <svg viewBox="0 0 120 120" className="h-24 w-24 animate-slow-spin drop-shadow-sm">
                <defs>
                  <path
                    id="sealCircle"
                    d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
                  />
                </defs>
                <circle cx="60" cy="60" r="56" fill="#F8F6F1" stroke="#DFC7AB" strokeWidth="1" />
                <text
                  fill="#7D5328"
                  fontSize="9.2"
                  fontFamily="IBM Plex Mono, monospace"
                  letterSpacing="2.8"
                >
                  <textPath href="#sealCircle">
                    • INDEPENDENT PHARMACY • COUNTER CARE
                  </textPath>
                </text>
              </svg>
            </div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              <TiltCard maxTilt={4}>
                <EditorialImage plate={heroPlate} showCaption={false} />
              </TiltCard>
            </motion.div>

            {/* Cleanly positioned editorial note card below plate (never overlaps caption) */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.52, ease: [0.22, 1, 0.36, 1] }}
              className="relative mt-4 rounded-2xl border border-stone-line bg-paper p-4 shadow-elevated sm:p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-ledger text-emerald-deep">
                    Counter Note
                  </span>
                  <p className="mt-1 font-editorial text-lg leading-snug text-charcoal">
                    Need to confirm stock before stepping out?
                  </p>
                  <p className="mt-1 text-xs text-charcoal-muted">
                    Browse our illustrative sample list or reach the desk directly.
                  </p>
                </div>
                <Link
                  to="/contact"
                  aria-label="Open contact and hours page"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-mist text-emerald-ink transition-colors hover:bg-emerald-deep hover:text-ivory"
                >
                  <MapPin className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* STORE INTRODUCTION — ASYMMETRIC EDITORIAL SPLIT */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <SectionEyebrow>Our Philosophy</SectionEyebrow>
            <h2 className="mt-4 font-editorial text-3xl leading-[1.08] tracking-editorial text-charcoal sm:text-4xl">
              Healthcare belongs in a calm, human conversation.
            </h2>
          </Reveal>

          <div className="lg:col-span-7 lg:col-start-6">
            <Reveal delay={0.1}>
              <p className="font-editorial text-xl font-light leading-[1.5] text-charcoal sm:text-2xl">
                Most pharmacy visits happen when someone at home is tired, worried, or simply
                running low on a monthly prescription. This storefront is built to reduce friction —
                clear information first, no loud banners, and never a substitute for your doctor.
              </p>
            </Reveal>

            <HairlineRule className="my-10" />

            <div className="grid gap-8 sm:grid-cols-2">
              <Reveal delay={0.15}>
                <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-deep">
                  01 · Transparency First
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-charcoal-muted">
                  A dedicated Pharmacist &amp; Licence register gives neighbours a clear place to
                  verify official registrations once store documents are entered — never disguised
                  in tiny footer text.
                </p>
              </Reveal>
              <Reveal delay={0.22}>
                <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-deep">
                  02 · Built for Local Trust
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-charcoal-muted">
                  All numbers, MRP values, and store photographs in this Phase 1 preview are
                  honestly labelled as illustrative placeholders so nothing misleading is ever
                  presented as verified fact.
                </p>
              </Reveal>
            </div>

            <Reveal delay={0.25} className="mt-9">
              <Link
                to="/about"
                className="group inline-flex items-center gap-2 font-medium text-emerald-deep transition-colors hover:text-emerald-ink"
              >
                <span className="border-b border-emerald-deep/40 pb-0.5 group-hover:border-emerald-deep">
                  Read about the store &amp; proprietor
                </span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SERVICE INDEX — HAIRLINE-RULED EDITORIAL ACCORDION */}
      <section className="border-y border-stone-line bg-cream/65">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
          <SectionHeading
            eyebrow="Counter Services"
            title={
              <>
                Everyday pharmacy care,{' '}
                <span className="italic font-light text-emerald-deep">quietly organised.</span>
              </>
            }
            description="Practical services tailored to families, elders, and monthly prescription schedules."
          />

          <div className="mt-14 border-t border-stone-line">
            {storeConfig.services.map((service) => {
              const isOpen = openService === service.code;
              return (
                <div key={service.code} className="border-b border-stone-line">
                  <button
                    type="button"
                    onClick={() => setOpenService(isOpen ? '' : service.code)}
                    aria-expanded={isOpen}
                    className="group grid w-full grid-cols-12 items-baseline gap-4 py-6 text-left transition-colors hover:bg-paper/50 sm:px-3"
                  >
                    <span className="col-span-2 font-mono text-xs text-brass-deep sm:col-span-1">
                      {service.code}
                    </span>
                    <span className="col-span-8 font-editorial text-xl text-charcoal transition-colors group-hover:text-emerald-deep sm:col-span-5 sm:text-2xl">
                      {service.title}
                    </span>
                    <span className="hidden text-sm leading-relaxed text-charcoal-muted sm:col-span-5 sm:block">
                      {service.summary}
                    </span>
                    <span className="col-span-2 flex justify-end sm:col-span-1">
                      <span
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-300 ${
                          isOpen
                            ? 'rotate-45 border-emerald-deep bg-emerald-deep text-ivory'
                            : 'border-stone-line bg-paper text-charcoal group-hover:border-emerald-deep'
                        }`}
                      >
                        <Plus className="h-4 w-4" />
                      </span>
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
                        animate={prefersReduced ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                        exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-12 gap-4 pb-6 sm:px-3">
                          <div className="col-span-12 sm:col-span-10 sm:col-start-2">
                            <p className="mb-2 text-sm text-charcoal-soft sm:hidden">
                              {service.summary}
                            </p>
                            <p className="max-w-2xl rounded-xl border border-stone-line/90 bg-paper px-5 py-4 text-sm leading-relaxed text-charcoal-soft">
                              {service.detail}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED MEDICINE STOCK PREVIEW */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <SectionHeading
          eyebrow="Sample Medicine Catalogue"
          title="Search what you need before you visit."
          description="Below is a small illustrative preview stored locally in the frontend. Open the full catalogue to search, filter by category, and check prescription notes."
          action={
            <Link
              to="/stock"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-deep bg-transparent px-5 py-2.5 text-sm font-medium text-emerald-deep transition-colors hover:bg-emerald-deep hover:text-ivory"
            >
              <span>View all {SAMPLE_MEDICINES.length} sample items</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />

        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-dashed border-brass-line bg-brass-soft px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-brass-deep">
          <Sparkles className="h-3.5 w-3.5" />
          Illustrative Sample Inventory — Prices &amp; availability are fictional examples
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredMedicines.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 0.05}>
              <MedicineCard item={item} onSelect={setSelectedMedicine} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* COMPLIANCE & PHARMACIST TRANSPARENCY BAND */}
      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:pb-28">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-emerald-deep px-7 py-12 text-ivory shadow-elevated sm:px-12 sm:py-16 lg:px-16">
            {/* Subtle architectural ring accent */}
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-ivory/10"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-28 right-12 h-80 w-80 rounded-full border border-brass-line/15"
              aria-hidden="true"
            />

            <div className="relative grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <SectionEyebrow dark>Regulatory Transparency</SectionEyebrow>
                <h2 className="mt-4 font-editorial text-3xl leading-[1.08] tracking-editorial sm:text-4xl lg:text-[2.7rem]">
                  Registered pharmacist &amp; drug licence details in plain sight.
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-ivory/80 sm:text-base">
                  No license numbers or qualifications are invented in this template. Every field on
                  our compliance page is ready for entry from official Form 20/21 certificates and
                  clearly separates verified records from placeholders.
                </p>
              </div>

              <div className="flex flex-col items-start gap-5 lg:col-span-5 lg:items-end">
                <div className="w-full max-w-xs rounded-2xl border border-ivory/15 bg-ivory/10 p-5 backdrop-blur-sm">
                  <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-line">
                    Current Register Status
                  </p>
                  <div className="mt-3 flex items-baseline justify-between border-b border-ivory/15 pb-2">
                    <span className="text-sm text-ivory/80">Verified entries</span>
                    <span className="font-mono text-lg text-ivory">{compliance.verifiedCount}</span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-sm text-ivory/80">Awaiting verification</span>
                    <span className="font-mono text-lg text-brass-line">
                      {compliance.placeholderCount}
                    </span>
                  </div>
                </div>

                <MagneticWrap>
                  <Link
                    to="/pharmacist"
                    className="inline-flex items-center gap-2 rounded-full bg-ivory px-6 py-3.5 text-sm font-medium text-emerald-ink transition-colors hover:bg-brass-soft"
                  >
                    <span>Open Compliance Register</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </MagneticWrap>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <MedicineDrawer item={selectedMedicine} onClose={() => setSelectedMedicine(null)} />
    </>
  );
}
