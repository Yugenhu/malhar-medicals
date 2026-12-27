import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Clock, MapPin, User, X } from 'lucide-react';
import { storeConfig, type GalleryPlate } from '../config/storeConfig';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { HairlineRule, Reveal, SectionEyebrow } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { EditorialImage } from '../components/ui/EditorialImage';
import { VerificationBadge } from '../components/ui/StatusBadge';

export function AboutPage() {
  useDocumentMeta(
    `About Store — ${storeConfig.brand.name}`,
    'Learn about our independent neighbourhood pharmacy, proprietor profile, store gallery, services, and business hours.'
  );

  const [lightboxPlate, setLightboxPlate] = useState<GalleryPlate | null>(null);

  useEffect(() => {
    if (!lightboxPlate) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxPlate(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxPlate]);

  return (
    <>
      {/* Editorial Opening */}
      <section className="border-b border-stone-line arch-grid">
        <div className="mx-auto max-w-7xl px-5 pb-16 pt-14 sm:px-8 lg:pb-20 lg:pt-20">
          <SectionEyebrow>About the Store</SectionEyebrow>
          <div className="mt-5 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <h1 className="font-editorial text-4xl leading-[1.04] tracking-editorial text-charcoal sm:text-5xl lg:text-6xl">
                An independent chemist built on{' '}
                <span className="italic font-light text-emerald-deep">steady local care.</span>
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-sm leading-relaxed text-charcoal-soft sm:text-base">
                {storeConfig.brand.establishedLabel} · Replace the placeholder story, proprietor
                bio, and photographs in <code className="rounded bg-cream px-1.5 py-0.5 font-mono text-xs">src/config/storeConfig.ts</code>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Store History / Milestones */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <SectionEyebrow>Store Story</SectionEyebrow>
            <h2 className="mt-4 font-editorial text-3xl leading-tight text-charcoal">
              Quiet continuity over loud promises.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-charcoal-muted">
              Rather than inventing customer counts or years in operation, these milestone slots
              are structured cleanly so your pharmacy can publish its real history.
            </p>
          </Reveal>

          <div className="space-y-8 lg:col-span-7 lg:col-start-6">
            {storeConfig.milestones.map((m, idx) => (
              <Reveal key={m.index} delay={idx * 0.08}>
                <div className="grid gap-3 border-b border-stone-line pb-8 sm:grid-cols-12">
                  <div className="sm:col-span-3">
                    <span className="block font-mono text-[11px] uppercase tracking-ledger text-brass-deep">
                      {m.index}
                    </span>
                    <span className="mt-1 block font-mono text-xs text-charcoal-muted">
                      {m.period}
                    </span>
                  </div>
                  <div className="sm:col-span-9">
                    <h3 className="font-editorial text-2xl text-charcoal">{m.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
                      {m.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Proprietor Profile */}
      <section className="border-y border-stone-line bg-cream/65">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <div className="overflow-hidden rounded-2xl border border-stone-line bg-paper p-3 shadow-card">
                {storeConfig.proprietor.photoSrc ? (
                  <img
                    src={storeConfig.proprietor.photoSrc}
                    alt={storeConfig.proprietor.name}
                    className="aspect-[4/5] w-full rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex aspect-[4/5] w-full flex-col items-center justify-center rounded-xl border border-dashed border-brass-line bg-ivory px-6 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full border border-stone-line bg-paper text-emerald-deep">
                      <User className="h-7 w-7 stroke-[1.5]" />
                    </div>
                    <p className="mt-4 font-mono text-[10px] uppercase tracking-ledger text-brass-deep">
                      Proprietor Portrait Placeholder
                    </p>
                    <p className="mt-1.5 max-w-[220px] text-xs leading-relaxed text-charcoal-muted">
                      Add a real photograph path under{' '}
                      <code className="font-mono text-[10px]">proprietor.photoSrc</code>.
                    </p>
                  </div>
                )}
              </div>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-7 lg:col-start-6">
              <div className="flex flex-wrap items-center gap-3">
                <SectionEyebrow>Proprietor Details</SectionEyebrow>
                <VerificationBadge status={storeConfig.proprietor.verification} compact />
              </div>

              <h2 className="mt-4 font-editorial text-3xl text-charcoal sm:text-4xl">
                {storeConfig.proprietor.name}
              </h2>
              <p className="mt-1 font-mono text-xs uppercase tracking-wider text-emerald-deep">
                {storeConfig.proprietor.role}
              </p>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-charcoal-soft">
                {storeConfig.proprietor.bio}
              </p>

              <HairlineRule className="my-8" />

              <div className="flex flex-wrap items-center gap-4 text-sm">
                <Link
                  to="/pharmacist"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-deep px-5 py-2.5 font-medium text-ivory transition-colors hover:bg-emerald-ink"
                >
                  View Pharmacist &amp; Licences
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 font-medium text-emerald-deep underline-offset-4 hover:underline"
                >
                  Reach the counter
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Store Gallery — Asymmetric Editorial Layout */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <SectionHeading
          eyebrow="Store Gallery"
          title="Spaces designed for calm clarity."
          description="Click any architectural placeholder plate to inspect it closely. Replace the image paths in storeConfig.ts with your actual store photography."
        />

        <div className="mt-12 grid gap-8 md:grid-cols-12">
          <Reveal className="md:col-span-5">
            <EditorialImage
              plate={storeConfig.gallery[0]}
              onClick={() => setLightboxPlate(storeConfig.gallery[0])}
            />
          </Reveal>
          <Reveal delay={0.08} className="md:col-span-7 md:pt-12">
            <EditorialImage
              plate={storeConfig.gallery[1]}
              onClick={() => setLightboxPlate(storeConfig.gallery[1])}
            />
          </Reveal>
          <Reveal delay={0.06} className="md:col-span-7">
            <EditorialImage
              plate={storeConfig.gallery[3]}
              onClick={() => setLightboxPlate(storeConfig.gallery[3])}
            />
          </Reveal>
          <Reveal delay={0.12} className="md:col-span-5 md:-mt-16">
            <EditorialImage
              plate={storeConfig.gallery[2]}
              onClick={() => setLightboxPlate(storeConfig.gallery[2])}
            />
          </Reveal>
        </div>
      </section>

      {/* Services + Address & Hours Summary */}
      <section className="border-t border-stone-line bg-paper">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-7">
            <SectionEyebrow>Pharmacy Services</SectionEyebrow>
            <h2 className="mt-4 font-editorial text-3xl text-charcoal sm:text-4xl">
              What we help with every day.
            </h2>

            <div className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {storeConfig.services.map((s) => (
                <div key={s.code} className="border-t border-stone-line pt-4">
                  <span className="font-mono text-[10px] text-brass-deep">{s.code}</span>
                  <h3 className="mt-1.5 font-editorial text-xl text-charcoal">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-charcoal-muted">{s.summary}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-stone-line bg-ivory p-7 shadow-card sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-ledger text-emerald-deep">
                  Visit Details
                </span>
                <VerificationBadge status={storeConfig.contact.verification} compact />
              </div>

              <div className="mt-6 flex items-start gap-3">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-emerald-deep" />
                <div className="text-sm leading-relaxed text-charcoal-soft">
                  <p className="font-medium text-charcoal">{storeConfig.brand.name}</p>
                  <p>{storeConfig.contact.addressLine1}</p>
                  <p>{storeConfig.contact.addressLine2}</p>
                  <p>{storeConfig.contact.locality}</p>
                  <p>{storeConfig.contact.cityStatePin}</p>
                </div>
              </div>

              <div className="mt-6 border-t border-stone-line pt-6">
                <div className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-ledger text-charcoal-muted">
                  <Clock className="h-3.5 w-3.5 text-brass-deep" />
                  Business Hours · {storeConfig.hours.timezone}
                </div>
                <ul className="space-y-2.5 text-sm">
                  {storeConfig.hours.schedule.map((row) => (
                    <li key={row.days} className="flex items-baseline justify-between gap-4">
                      <span className="text-charcoal-muted">{row.days}</span>
                      <span className="font-medium text-charcoal">{row.display}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to="/contact"
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-emerald-deep px-5 py-3 text-sm font-medium text-ivory transition-colors hover:bg-emerald-ink"
              >
                Open Directions &amp; Contact
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Lightbox */}
      <AnimatePresence>
        {lightboxPlate && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={lightboxPlate.title}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxPlate(null)}
              className="absolute inset-0 bg-charcoal/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25 }}
              className="relative z-10 w-full max-w-3xl overflow-hidden rounded-3xl border border-stone-line bg-ivory p-4 shadow-2xl sm:p-6"
            >
              <div className="mb-3 flex items-center justify-between gap-4 border-b border-stone-line pb-3">
                <span className="font-mono text-[10px] uppercase tracking-ledger text-emerald-deep">
                  {lightboxPlate.plateNumber} · Gallery Preview
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxPlate(null)}
                  aria-label="Close gallery preview"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-line bg-paper text-charcoal shadow-sm transition-colors hover:border-emerald-deep hover:text-emerald-deep"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <EditorialImage plate={{ ...lightboxPlate, aspect: 'landscape' }} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
