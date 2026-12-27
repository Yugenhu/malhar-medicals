import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Clock, MapPin, User, X } from 'lucide-react';
import { storeConfig, type GalleryPlate } from '../config/storeConfig';
import { useStoreData } from '../context/StoreDataContext';
import { useLocale } from '../context/LocaleContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { HairlineRule, Reveal, SectionEyebrow } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { EditorialImage } from '../components/ui/EditorialImage';
import { VerificationBadge } from '../components/ui/StatusBadge';

export function AboutPage() {
  const { store } = useStoreData();
  const { locale } = useLocale();
  const brandName = store?.store_name ?? storeConfig.brand.name;

  useDocumentMeta(
    `About Store — ${brandName}`,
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

  const services = store?.services?.length ? store.services : storeConfig.services;
  const hours = store?.business_hours?.length ? store.business_hours : storeConfig.hours.schedule;

  return (
    <>
      <section className="border-b border-stone-line arch-grid">
        <div className="mx-auto max-w-7xl px-5 pb-16 pt-14 sm:px-8 lg:pb-20 lg:pt-20">
          <SectionEyebrow>{locale === 'hi' ? 'स्टोर के बारे में' : 'About the Store'}</SectionEyebrow>
          <div className="mt-5 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <h1 className="font-editorial text-4xl leading-[1.04] tracking-editorial text-charcoal sm:text-5xl lg:text-6xl">
                {locale === 'hi' ? (
                  <>एक स्वतंत्र फार्मेसी जो <span className="italic font-light text-emerald-deep">भरोसे और स्पष्टता पर टिकी है।</span></>
                ) : (
                  <>An independent chemist built on <span className="italic font-light text-emerald-deep">steady local care.</span></>
                )}
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-sm leading-relaxed text-charcoal-soft sm:text-base">
                {store?.established_label ?? storeConfig.brand.establishedLabel} · Manage store copy,
                photos, and hours directly inside <code className="rounded bg-cream px-1.5 py-0.5 font-mono text-xs">/admin</code>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Milestones */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <SectionEyebrow>Store Story</SectionEyebrow>
            <h2 className="mt-4 font-editorial text-3xl leading-tight text-charcoal">
              Quiet continuity over loud promises.
            </h2>
          </Reveal>
          <div className="space-y-8 lg:col-span-7 lg:col-start-6">
            {storeConfig.milestones.map((m, idx) => (
              <Reveal key={m.index} delay={idx * 0.08}>
                <div className="grid gap-3 border-b border-stone-line pb-8 sm:grid-cols-12">
                  <div className="sm:col-span-3">
                    <span className="block font-mono text-[11px] uppercase tracking-ledger text-brass-deep">
                      {m.index}
                    </span>
                    <span className="mt-1 block font-mono text-xs text-charcoal-muted">{m.period}</span>
                  </div>
                  <div className="sm:col-span-9">
                    <h3 className="font-editorial text-2xl text-charcoal">{m.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">{m.description}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Proprietor */}
      <section className="border-y border-stone-line bg-cream/65">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <div className="overflow-hidden rounded-2xl border border-stone-line bg-paper p-3 shadow-card">
                {store?.proprietor_photo_url ? (
                  <img
                    src={store.proprietor_photo_url}
                    alt={store.proprietor_name}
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
                  </div>
                )}
              </div>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-7 lg:col-start-6">
              <div className="flex flex-wrap items-center gap-3">
                <SectionEyebrow>Proprietor Details</SectionEyebrow>
                <VerificationBadge status={store?.proprietor_verified ? 'verified' : 'placeholder'} compact />
              </div>
              <h2 className="mt-4 font-editorial text-3xl text-charcoal sm:text-4xl">
                {store?.proprietor_name ?? storeConfig.proprietor.name}
              </h2>
              <p className="mt-1 font-mono text-xs uppercase tracking-wider text-emerald-deep">
                {store?.proprietor_role ?? storeConfig.proprietor.role}
              </p>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-charcoal-soft">
                {store?.proprietor_bio || storeConfig.proprietor.bio}
              </p>
              <HairlineRule className="my-8" />
              <Link
                to="/pharmacist"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-deep px-5 py-2.5 text-sm font-medium text-ivory hover:bg-emerald-ink"
              >
                View Pharmacist &amp; Licences
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <SectionHeading
          eyebrow="Store Gallery"
          title="Spaces designed for calm clarity."
          description="Click any architectural plate to inspect closely."
        />
        <div className="mt-12 grid gap-8 md:grid-cols-12">
          <Reveal className="md:col-span-5">
            <EditorialImage plate={storeConfig.gallery[0]} onClick={() => setLightboxPlate(storeConfig.gallery[0])} />
          </Reveal>
          <Reveal delay={0.08} className="md:col-span-7 md:pt-12">
            <EditorialImage plate={storeConfig.gallery[1]} onClick={() => setLightboxPlate(storeConfig.gallery[1])} />
          </Reveal>
          <Reveal delay={0.06} className="md:col-span-7">
            <EditorialImage plate={storeConfig.gallery[3]} onClick={() => setLightboxPlate(storeConfig.gallery[3])} />
          </Reveal>
          <Reveal delay={0.12} className="md:col-span-5 md:-mt-16">
            <EditorialImage plate={storeConfig.gallery[2]} onClick={() => setLightboxPlate(storeConfig.gallery[2])} />
          </Reveal>
        </div>
      </section>

      {/* Services + Address */}
      <section className="border-t border-stone-line bg-paper">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionEyebrow>Pharmacy Services</SectionEyebrow>
            <div className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {services.map((s) => (
                <div key={s.code} className="border-t border-stone-line pt-4">
                  <span className="font-mono text-[10px] text-brass-deep">{s.code}</span>
                  <h3 className="mt-1.5 font-editorial text-xl text-charcoal">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-charcoal-muted">{s.summary}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-stone-line bg-ivory p-7 shadow-card">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-ledger text-emerald-deep">
                  Visit Details
                </span>
                <VerificationBadge status={store?.verification_status ?? 'placeholder'} compact />
              </div>
              <div className="mt-6 flex items-start gap-3">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-emerald-deep" />
                <div className="text-sm leading-relaxed text-charcoal-soft">
                  <p className="font-medium text-charcoal">{brandName}</p>
                  <p>{store?.address_line1 ?? storeConfig.contact.addressLine1}</p>
                  <p>{store?.address_line2 ?? storeConfig.contact.addressLine2}</p>
                  <p>{store?.city_state_pin ?? storeConfig.contact.cityStatePin}</p>
                </div>
              </div>
              <div className="mt-6 border-t border-stone-line pt-6">
                <div className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-ledger text-charcoal-muted">
                  <Clock className="h-3.5 w-3.5 text-brass-deep" />
                  Business Hours · IST (UTC+5:30)
                </div>
                <ul className="space-y-2.5 text-sm">
                  {hours.map((row) => (
                    <li key={row.days} className="flex items-baseline justify-between gap-4">
                      <span className="text-charcoal-muted">{row.days}</span>
                      <span className="font-medium text-charcoal">{row.display}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {lightboxPlate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8" role="dialog" aria-modal="true">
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
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-line bg-paper text-charcoal hover:border-emerald-deep"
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
