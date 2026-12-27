import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Clock, MapPin, X } from 'lucide-react';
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
  const { locale, t } = useLocale();
  const brandName = store
    ? locale === 'hi' && store.store_name_hi
      ? store.store_name_hi
      : store.store_name
    : locale === 'hi'
      ? 'मल्हार मेडिकल्स'
      : 'Malhar Medicals';

  useDocumentMeta(
    `${t('nav.about')} — ${brandName}`,
    'Learn about Malhar Medicals, our proprietor profile, store interior photography, cold-chain facility, services, and hours.'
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
        <div className="mx-auto max-w-7xl px-5 pb-14 pt-12 sm:px-8 lg:pb-18 lg:pt-16">
          <SectionEyebrow>{t('about.eyebrow')}</SectionEyebrow>
          <div className="mt-4 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <h1 className="font-editorial text-4xl leading-[1.04] tracking-editorial text-charcoal sm:text-5xl lg:text-6xl">
                {t('about.titleMain')}{' '}
                <span className="italic font-light text-emerald-deep">{t('about.titleItalic')}</span>
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-sm leading-relaxed text-charcoal-soft sm:text-base">
                {store?.established_label ?? storeConfig.brand.establishedLabel}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Milestones */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <SectionEyebrow>{t('about.storyEyebrow')}</SectionEyebrow>
            <h2 className="mt-3 font-editorial text-3xl leading-tight text-charcoal">
              {t('about.storyHeading')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-charcoal-muted">{t('about.storyDesc')}</p>
          </Reveal>
          <div className="space-y-7 lg:col-span-7 lg:col-start-6">
            {storeConfig.milestones.map((m, idx) => (
              <Reveal key={m.index} delay={idx * 0.06}>
                <div className="grid gap-3 border-b border-stone-line pb-7 sm:grid-cols-12">
                  <div className="sm:col-span-3">
                    <span className="block font-mono text-[11px] uppercase tracking-ledger text-brass-deep">
                      {m.index}
                    </span>
                    <span className="mt-1 block font-mono text-xs text-charcoal-muted">
                      {locale === 'hi' ? m.period_hi : m.period}
                    </span>
                  </div>
                  <div className="sm:col-span-9">
                    <h3 className="font-editorial text-2xl text-charcoal">
                      {locale === 'hi' ? m.title_hi : m.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
                      {locale === 'hi' ? m.description_hi : m.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Proprietor */}
      <section className="border-y border-stone-line bg-cream/65">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-stone-line bg-paper p-2 shadow-card">
                <img
                  src={store?.proprietor_photo_url || '/images/storefront-exterior.webp'}
                  alt={brandName}
                  loading="lazy"
                  className="aspect-[3/2] w-full rounded-xl object-cover"
                />
              </div>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <SectionEyebrow>{t('about.proprietorEyebrow')}</SectionEyebrow>
                <VerificationBadge status={store?.proprietor_verified ? 'verified' : 'placeholder'} compact />
              </div>
              <h2 className="mt-3 font-editorial text-3xl text-charcoal sm:text-4xl">
                {store?.proprietor_name ?? 'Aditya Sharma'}
              </h2>
              <p className="mt-1 font-mono text-xs uppercase tracking-wider text-emerald-deep">
                {store?.proprietor_role ?? 'Proprietor — Illustrative Profile'}
              </p>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-charcoal-soft">
                {store?.proprietor_bio || t('about.proprietorNote')}
              </p>
              <HairlineRule className="my-7" />
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/pharmacist"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-deep px-5 py-2.5 text-sm font-medium text-ivory hover:bg-emerald-ink"
                >
                  {t('about.viewLicences')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-stone-line bg-paper px-5 py-2.5 text-sm font-medium text-charcoal hover:border-emerald-deep"
                >
                  {t('about.contactStore')}
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <SectionHeading
          eyebrow={t('about.galleryEyebrow')}
          title={t('about.galleryTitle')}
          description={t('about.galleryDesc')}
        />
        <div className="mt-10 grid gap-6 md:grid-cols-12">
          {storeConfig.gallery.map((plate, idx) => {
            const localizedPlate: GalleryPlate = {
              ...plate,
              title: locale === 'hi' ? plate.title_hi : plate.title,
              caption: locale === 'hi' ? plate.caption_hi : plate.caption,
            };
            const colClass = idx === 2 ? 'md:col-span-4' : idx === 3 ? 'md:col-span-8' : idx < 2 ? 'md:col-span-6' : 'md:col-span-12';
            return (
              <Reveal key={plate.id} delay={idx * 0.04} className={colClass}>
                <EditorialImage
                  plate={idx === 4 ? { ...localizedPlate, aspect: 'wide' } : localizedPlate}
                  onClick={() => setLightboxPlate(localizedPlate)}
                />
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Services + Address */}
      <section className="border-t border-stone-line bg-paper">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionEyebrow>{t('about.servicesEyebrow')}</SectionEyebrow>
            <h2 className="mt-3 font-editorial text-3xl text-charcoal">{t('about.servicesHeading')}</h2>
            <div className="mt-7 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {services.map((s) => (
                <div key={s.code} className="border-t border-stone-line pt-4">
                  <span className="font-mono text-[10px] text-brass-deep">{s.code}</span>
                  <h3 className="mt-1 font-editorial text-xl text-charcoal">
                    {locale === 'hi' && 'title_hi' in s && typeof s.title_hi === 'string' && s.title_hi ? s.title_hi : s.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-charcoal-muted">
                    {locale === 'hi' && 'summary_hi' in s && typeof s.summary_hi === 'string' && s.summary_hi ? s.summary_hi : s.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-stone-line bg-ivory p-7 shadow-card">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-ledger text-emerald-deep">
                  {t('about.visitLabel')}
                </span>
                <VerificationBadge status={store?.verification_status ?? 'placeholder'} compact />
              </div>
              <div className="mt-5 flex items-start gap-3">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-emerald-deep" />
                <div className="text-sm leading-relaxed text-charcoal-soft">
                  <p className="font-medium text-charcoal">{brandName}</p>
                  <p>{store?.address_line1 ?? storeConfig.contact.addressLine1}</p>
                  <p>{store?.address_line2 ?? storeConfig.contact.addressLine2}</p>
                  <p>{store?.locality ?? storeConfig.contact.locality}</p>
                  <p>{store?.city_state_pin ?? storeConfig.contact.cityStatePin}</p>
                </div>
              </div>
              <div className="mt-6 border-t border-stone-line pt-5">
                <div className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-ledger text-charcoal-muted">
                  <Clock className="h-3.5 w-3.5 text-brass-deep" />
                  {t('about.hoursLabel')}
                </div>
                <ul className="space-y-2.5 text-sm">
                  {hours.map((row) => (
                    <li key={row.days} className="flex items-baseline justify-between gap-4">
                      <span className="text-charcoal-muted">
                        {locale === 'hi' && row.days_hi ? row.days_hi : row.days}
                      </span>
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
                  {lightboxPlate.plateNumber} · {lightboxPlate.title}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxPlate(null)}
                  aria-label={t('common.close')}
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
