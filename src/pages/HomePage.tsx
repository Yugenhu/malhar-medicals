import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  MapPin,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { storeConfig } from '../config/storeConfig';
import { useLocale } from '../context/LocaleContext';
import { useStoreData, type LivePublicMedicine } from '../context/StoreDataContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { registerScrollParallax } from '../lib/animations';
import { HairlineRule, Reveal, SectionEyebrow, StaggerHeadline } from '../components/ui/Reveal';
import { MagneticWrap } from '../components/ui/MagneticButton';
import { TiltCard } from '../components/ui/TiltCard';
import { SectionHeading } from '../components/ui/SectionHeading';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { MedicineCard } from '../components/stock/MedicineCard';
import { MedicineDrawer } from '../components/stock/MedicineDrawer';
import { MedicineCardSkeleton, Skeleton } from '../components/ui/Skeleton';

export function HomePage() {
  const { locale, t } = useLocale();
  const {
    store,
    medicines,
    complianceSummary,
    loading,
    status,
    refreshAll,
    getSection,
  } = useStoreData();
  const prefersReduced = useReducedMotion();

  const brandName = store
    ? locale === 'hi' && store.store_name_hi
      ? store.store_name_hi
      : store.store_name
    : locale === 'hi'
      ? 'मल्हार मेडिकल्स'
      : 'Malhar Medicals';

  useDocumentMeta(
    `${brandName} — ${locale === 'hi' ? store?.tagline_hi ?? storeConfig.brand.tagline_hi : store?.tagline ?? storeConfig.brand.tagline}`,
    'Independent Indian neighbourhood pharmacy focused on careful prescription dispensing, transparent pharmacist credentials, and approachable daily care.'
  );

  const heroSection = getSection('home', 'hero');
  const heroMediaUrl = typeof heroSection?.payload?.media_url === 'string' && heroSection.payload.media_url
    ? heroSection.payload.media_url
    : '/images/hero-interior.webp';
  const heroMediaType = heroSection?.payload?.media_type === 'video' ? 'video' : 'image';

  const services = store?.services?.length ? store.services : storeConfig.services;
  const [openService, setOpenService] = useState<string>(services[0]?.code ?? '§ 01');
  const [selectedMedicine, setSelectedMedicine] = useState<LivePublicMedicine | null>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return registerScrollParallax(parallaxRef.current, 24);
  }, []);

  const featuredMedicines = medicines.filter((m) => m.is_featured).slice(0, 6);
  const shownMedicines = featuredMedicines.length ? featuredMedicines : medicines.slice(0, 6);

  return (
    <>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-stone-line arch-grid">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-14 pt-8 sm:px-8 md:pb-20 md:pt-12 lg:grid-cols-12 lg:gap-10 lg:pb-20 lg:pt-12">
          <div className="relative z-10 lg:col-span-6">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <SectionEyebrow>
                {locale === 'hi'
                  ? store?.tagline_hi || storeConfig.brand.tagline_hi
                  : store?.tagline || storeConfig.brand.tagline}
              </SectionEyebrow>
            </motion.div>

            <StaggerHeadline
              className="mt-5 font-editorial text-[clamp(2.55rem,5.4vw,4.6rem)] font-normal leading-[1.02] tracking-editorial text-charcoal"
              lines={
                locale === 'hi'
                  ? [
                      { text: brandName },
                      { text: 'विश्वसनीय स्थानीय सेवा।', italic: true, accent: true },
                    ]
                  : [
                      { text: store?.store_name ?? 'Malhar Medicals' },
                      { text: 'Care, clearly dispensed.', italic: true, accent: true },
                    ]
              }
            />

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 max-w-lg text-base leading-relaxed text-charcoal-soft"
            >
              {locale === 'hi'
                ? heroSection?.body_hi || store?.sub_tagline_hi || storeConfig.services[0].summary_hi
                : heroSection?.body_en ||
                  store?.sub_tagline ||
                  storeConfig.brand.subTagline}
            </motion.p>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 flex flex-wrap items-center gap-3.5"
            >
              <MagneticWrap>
                <Link
                  to="/stock"
                  className="inline-flex items-center gap-2.5 rounded-full bg-emerald-deep px-7 py-3.5 text-sm font-medium text-ivory shadow-card transition-colors hover:bg-emerald-ink"
                >
                  <span>{t('hero.ctaStock')}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </MagneticWrap>

              <MagneticWrap strength={0.14}>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-charcoal/20 bg-paper px-6 py-3.5 text-sm font-medium text-charcoal transition-colors hover:border-emerald-deep hover:text-emerald-deep"
                >
                  <span>{t('hero.ctaContact')}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </MagneticWrap>
            </motion.div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.48 }}
              className="mt-9 grid max-w-lg grid-cols-1 gap-4 border-t border-stone-line pt-5 sm:grid-cols-2"
            >
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep" />
                <p className="text-xs leading-relaxed text-charcoal-muted">
                  <strong className="font-medium text-charcoal">{t('hero.ethics')}</strong>{' '}
                  {t('hero.ethicsBody')}
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brass-deep" />
                <p className="text-xs leading-relaxed text-charcoal-muted">
                  <strong className="font-medium text-charcoal">{t('hero.hoursLabel')}</strong>{' '}
                  {store?.business_hours?.[0]?.display ?? '8:30 AM – 10:00 PM'}
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right Editorial Photography Composition */}
          <div className="relative lg:col-span-6">
            <div ref={parallaxRef}>
              <TiltCard maxTilt={3}>
                <div className="relative overflow-hidden rounded-[2rem] border border-stone-line bg-cream shadow-elevated">
                  {heroMediaType === 'video' ? (
                    <video
                      src={heroMediaUrl}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  ) : (
                    <img
                      src={heroMediaUrl}
                      alt={`${brandName} sunlit dispensing counter and organised teak shelves`}
                      loading="eager"
                      decoding="sync"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  )}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/55 via-charcoal/15 to-transparent p-5">
                    <span className="inline-flex rounded-full bg-paper/90 px-3 py-1 font-mono text-[9px] uppercase tracking-wider text-charcoal backdrop-blur-sm">
                      {t('hero.representativeNote')}
                    </span>
                  </div>
                </div>
              </TiltCard>
            </div>

            {/* Subtle overlapping counter-care inset */}
            <div className="mt-4 grid gap-4 sm:grid-cols-12 sm:items-center">
              <div className="overflow-hidden rounded-2xl border border-stone-line bg-paper p-1.5 shadow-card sm:col-span-4">
                <img
                  src="/images/consultation-care.webp"
                  alt="Pharmacist handing a neatly packed prescription across the counter"
                  loading="lazy"
                  className="aspect-[3/2] w-full rounded-xl object-cover"
                />
              </div>
              <div className="flex items-start justify-between gap-3 rounded-2xl border border-stone-line bg-paper p-4 shadow-card sm:col-span-8">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-ledger text-emerald-deep">
                    {t('hero.counterEyebrow')}
                  </span>
                  <p className="mt-1 font-editorial text-lg leading-snug text-charcoal">
                    {t('hero.counterTitle')}
                  </p>
                  <p className="mt-1 text-xs text-charcoal-muted">{t('hero.counterBody')}</p>
                </div>
                <Link
                  to="/contact"
                  aria-label={t('hero.ctaContact')}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-mist text-emerald-ink transition-colors hover:bg-emerald-deep hover:text-ivory"
                >
                  <MapPin className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STORE INTRODUCTION & GENUINE METRICS */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <Reveal className="lg:col-span-4">
            <SectionEyebrow>{t('section.philosophy')}</SectionEyebrow>
            <h2 className="mt-3 font-editorial text-3xl leading-[1.08] tracking-editorial text-charcoal sm:text-4xl">
              {t('section.philosophyHeading')}
            </h2>
          </Reveal>

          <div className="lg:col-span-7 lg:col-start-6">
            <Reveal delay={0.06}>
              <p className="font-editorial text-lg font-light leading-[1.55] text-charcoal sm:text-xl">
                {t('section.philosophyBody')}
              </p>
            </Reveal>

            <HairlineRule className="my-7" />

            <div className="grid grid-cols-3 gap-4 rounded-2xl border border-stone-line bg-paper p-5 shadow-card">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                  {t('section.statsProducts')}
                </p>
                {loading ? (
                  <Skeleton className="mt-2 h-8 w-14" />
                ) : (
                  <p className="mt-1 font-editorial text-3xl text-emerald-deep">
                    <AnimatedCounter value={medicines.length} />
                  </p>
                )}
              </div>
              <div className="border-x border-stone-line px-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                  {t('section.statsLicences')}
                </p>
                {loading ? (
                  <Skeleton className="mt-2 h-8 w-20" />
                ) : (
                  <p className="mt-1 font-editorial text-3xl text-charcoal">
                    <AnimatedCounter value={complianceSummary.verified} />
                    <span className="ml-1 font-mono text-sm text-charcoal-muted">
                      / {complianceSummary.required}
                    </span>
                  </p>
                )}
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                  {t('section.statsServices')}
                </p>
                <p className="mt-1 font-editorial text-3xl text-charcoal">
                  <AnimatedCounter value={services.length} />
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="border-y border-stone-line bg-cream/65">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
          <SectionHeading
            eyebrow={t('section.services')}
            title={
              <>
                {t('section.servicesHeading')}{' '}
                <span className="italic font-light text-emerald-deep">
                  {t('section.servicesItalic')}
                </span>
              </>
            }
            description={t('section.servicesDesc')}
          />

          <div className="mt-10 border-t border-stone-line">
            {services.map((service) => {
              const isOpen = openService === service.code;
              const title =
                locale === 'hi' && 'title_hi' in service && typeof service.title_hi === 'string' && service.title_hi
                  ? service.title_hi
                  : service.title;
              const summary =
                locale === 'hi' && 'summary_hi' in service && typeof service.summary_hi === 'string' && service.summary_hi
                  ? service.summary_hi
                  : service.summary;
              const detail =
                locale === 'hi' && 'detail_hi' in service && typeof service.detail_hi === 'string' && service.detail_hi
                  ? service.detail_hi
                  : service.detail;
              return (
                <div key={service.code} className="border-b border-stone-line">
                  <button
                    type="button"
                    onClick={() => setOpenService(isOpen ? '' : service.code)}
                    aria-expanded={isOpen}
                    className="group grid w-full grid-cols-12 items-baseline gap-4 py-5 text-left transition-colors hover:bg-paper/60 sm:px-3"
                  >
                    <span className="col-span-2 font-mono text-xs text-brass-deep sm:col-span-1">
                      {service.code}
                    </span>
                    <span className="col-span-8 font-editorial text-xl text-charcoal transition-colors group-hover:text-emerald-deep sm:col-span-5 sm:text-2xl">
                      {title}
                    </span>
                    <span className="hidden text-sm leading-relaxed text-charcoal-muted sm:col-span-5 sm:block">
                      {summary}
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
                        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-12 gap-4 pb-5 sm:px-3">
                          <div className="col-span-12 sm:col-span-10 sm:col-start-2">
                            <p className="max-w-2xl rounded-xl border border-stone-line bg-paper px-5 py-4 text-sm leading-relaxed text-charcoal-soft">
                              {detail}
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

      {/* FEATURED MEDICINE CATALOGUE */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <SectionHeading
          eyebrow={t('section.catalogue')}
          title={t('section.catalogueHeading')}
          action={
            <Link
              to="/stock"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-deep px-5 py-2.5 text-sm font-medium text-emerald-deep transition-colors hover:bg-emerald-deep hover:text-ivory"
            >
              <span>
                {loading
                  ? t('section.catalogueViewAll')
                  : `${t('section.catalogueViewAll')} (${medicines.length})`}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />

        {status === 'error' || status === 'offline' ? (
          <div className="mt-8 rounded-2xl border border-dashed border-brass-line bg-brass-soft/75 p-8 text-center">
            <p className="font-editorial text-xl text-charcoal">{t('common.offlineTitle')}</p>
            <p className="mt-1 text-sm text-charcoal-muted">{t('common.offlineBody')}</p>
            <button
              type="button"
              onClick={() => void refreshAll()}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-deep px-5 py-2 text-xs font-medium text-ivory"
            >
              <RefreshCw className="h-3.5 w-3.5" /> {t('common.retry')}
            </button>
          </div>
        ) : (
          <>
            {!loading && shownMedicines.some((m) => m.is_illustrative) && (
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-dashed border-brass-line bg-brass-soft px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-brass-deep">
                <Sparkles className="h-3.5 w-3.5" />
                {t('section.catalogueSampleNote')}
              </div>
            )}
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => <MedicineCardSkeleton key={i} />)
                : shownMedicines.map((item, idx) => (
                    <Reveal key={item.id} delay={idx * 0.04}>
                      <MedicineCard item={item} onSelect={setSelectedMedicine} />
                    </Reveal>
                  ))}
            </div>
          </>
        )}
      </section>

      {/* COMPLIANCE BAND */}
      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:pb-20">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-emerald-deep px-7 py-12 text-ivory shadow-elevated sm:px-12 sm:py-14 lg:px-16">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-ivory/10" aria-hidden="true" />
            <div className="relative grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <SectionEyebrow dark>{t('section.compliance')}</SectionEyebrow>
                <h2 className="mt-3 font-editorial text-3xl leading-[1.08] tracking-editorial sm:text-4xl lg:text-[2.6rem]">
                  {t('section.complianceHeading')}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-ivory/80">
                  {t('section.complianceBody')}
                </p>
              </div>
              <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end">
                <div className="w-full max-w-xs rounded-2xl border border-ivory/15 bg-ivory/10 p-5">
                  <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-line">
                    {t('section.complianceBoxLabel')}
                  </p>
                  <div className="mt-3 flex items-baseline justify-between border-b border-ivory/15 pb-2">
                    <span className="text-sm text-ivory/80">{t('section.complianceVerified')}</span>
                    <span className="font-mono text-lg text-ivory">
                      {loading ? '—' : complianceSummary.verified}
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-sm text-ivory/80">{t('section.compliancePending')}</span>
                    <span className="font-mono text-lg text-brass-line">
                      {loading ? '—' : complianceSummary.pending}
                    </span>
                  </div>
                </div>
                <MagneticWrap>
                  <Link
                    to="/pharmacist"
                    className="inline-flex items-center gap-2 rounded-full bg-ivory px-6 py-3 text-sm font-medium text-emerald-ink transition-colors hover:bg-brass-soft"
                  >
                    <span>{t('section.complianceCta')}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </MagneticWrap>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* VISIT CTA BEFORE FOOTER */}
      <section className="border-t border-stone-line bg-cream/65">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-14 sm:px-8 lg:grid-cols-12">
          <div className="overflow-hidden rounded-2xl border border-stone-line bg-paper p-1.5 shadow-card lg:col-span-4">
            <img
              src="/images/storefront-exterior.webp"
              alt={`${brandName} exterior storefront`}
              loading="lazy"
              className="aspect-[3/2] w-full rounded-xl object-cover"
            />
          </div>
          <div className="lg:col-span-8">
            <SectionEyebrow>{t('home.visitCtaEyebrow')}</SectionEyebrow>
            <h2 className="mt-3 font-editorial text-3xl text-charcoal sm:text-4xl">
              {t('home.visitCtaTitle')}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-charcoal-muted sm:text-base">
              {t('home.visitCtaBody')}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-deep px-6 py-3 text-sm font-medium text-ivory hover:bg-emerald-ink"
              >
                {t('home.visitCtaBtn')}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-full border border-stone-line bg-paper px-6 py-3 text-sm font-medium text-charcoal hover:border-emerald-deep"
              >
                {t('nav.about')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <MedicineDrawer item={selectedMedicine} onClose={() => setSelectedMedicine(null)} />
    </>
  );
}
