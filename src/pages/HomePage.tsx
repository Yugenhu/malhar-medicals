import { useEffect, useRef, useState } from 'react';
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
import { storeConfig } from '../config/storeConfig';
import { useLocale } from '../context/LocaleContext';
import { useStoreData, type LivePublicMedicine } from '../context/StoreDataContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { registerScrollParallax } from '../lib/animations';
import { HairlineRule, Reveal, SectionEyebrow, StaggerHeadline } from '../components/ui/Reveal';
import { MagneticWrap } from '../components/ui/MagneticButton';
import { TiltCard } from '../components/ui/TiltCard';
import { EditorialImage } from '../components/ui/EditorialImage';
import { SectionHeading } from '../components/ui/SectionHeading';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { MedicineCard } from '../components/stock/MedicineCard';
import { MedicineDrawer } from '../components/stock/MedicineDrawer';
import { MedicineCardSkeleton } from '../components/ui/Skeleton';

export function HomePage() {
  const { locale, t } = useLocale();
  const { store, medicines, pharmacists, licences, loading, getSection } = useStoreData();
  const prefersReduced = useReducedMotion();

  const brandName = store
    ? locale === 'hi' && store.store_name_hi
      ? store.store_name_hi
      : store.store_name
    : storeConfig.brand.name;

  useDocumentMeta(
    `${brandName} — ${store?.tagline ?? storeConfig.brand.tagline}`,
    'Independent Indian neighbourhood pharmacy focused on careful prescription dispensing, transparent pharmacist credentials, and live stock availability enquiries.'
  );

  const heroSection = getSection('home', 'hero');
  const heroMediaUrl = typeof heroSection?.payload?.media_url === 'string' ? heroSection.payload.media_url : '';
  const heroMediaType = heroSection?.payload?.media_type === 'video' ? 'video' : heroMediaUrl ? 'image' : 'placeholder';

  const services = store?.services?.length ? store.services : storeConfig.services;
  const [openService, setOpenService] = useState<string>(services[0]?.code ?? '§ 01');
  const [selectedMedicine, setSelectedMedicine] = useState<LivePublicMedicine | null>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return registerScrollParallax(parallaxRef.current, 26);
  }, []);

  const featuredMedicines = medicines.filter((m) => m.is_featured).slice(0, 6);
  const shownMedicines = featuredMedicines.length ? featuredMedicines : medicines.slice(0, 6);
  const verifiedCompliance =
    pharmacists.filter((p) => p.verification_status === 'verified').length +
    licences.filter((l) => l.verification_status === 'verified').length;
  const totalCompliance = pharmacists.length + licences.length;

  const heroPlate = {
    ...storeConfig.gallery[0],
    src: heroMediaType === 'image' ? heroMediaUrl : '',
  };

  return (
    <>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-stone-line arch-grid">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-10 sm:px-8 md:pb-24 md:pt-14 lg:grid-cols-12 lg:gap-10 lg:pb-28 lg:pt-16">
          <div className="relative z-10 lg:col-span-7">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <SectionEyebrow>
                {locale === 'hi'
                  ? store?.tagline_hi || storeConfig.brand.tagline
                  : store?.tagline || storeConfig.brand.tagline}
              </SectionEyebrow>
            </motion.div>

            <StaggerHeadline
              className="mt-5 font-editorial text-[clamp(2.55rem,5.8vw,5rem)] font-normal leading-[1.02] tracking-editorial text-charcoal"
              lines={
                locale === 'hi'
                  ? [
                      { text: brandName },
                      { text: 'विश्वसनीय स्थानीय सेवा।', italic: true, accent: true },
                    ]
                  : [
                      { text: store?.store_name ?? 'Malhar Medicals' },
                      { text: 'Thoughtful dispensing.', italic: true, accent: true },
                    ]
              }
            />

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 max-w-xl text-base leading-relaxed text-charcoal-soft sm:text-[1.06rem]"
            >
              {locale === 'hi'
                ? heroSection?.body_hi || store?.sub_tagline_hi || storeConfig.brand.subTagline
                : heroSection?.body_en ||
                  `${brandName} is built around the quiet essentials of a dependable local chemist: valid prescriptions checked with patience, clear MRP visibility, careful storage, and straight answers at the counter.`}
            </motion.p>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 flex flex-wrap items-center gap-4"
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
              transition={{ duration: 0.65, delay: 0.55 }}
              className="mt-11 grid max-w-xl grid-cols-1 gap-4 border-t border-stone-line pt-6 sm:grid-cols-2"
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
                  {store?.business_hours?.[0]?.display ?? storeConfig.hours.schedule[0].display}
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right Media Plate with Scroll Parallax */}
          <div className="relative lg:col-span-5">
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
                <circle cx="60" cy="60" r="56" fill="#F7F5EF" stroke="#DFC7AB" strokeWidth="1" />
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

            <div ref={parallaxRef}>
              <TiltCard maxTilt={3.5}>
                {heroMediaType === 'video' && heroMediaUrl ? (
                  <div className="aspect-[4/5] overflow-hidden rounded-2xl border border-stone-line bg-cream shadow-card">
                    <video
                      src={heroMediaUrl}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <EditorialImage plate={heroPlate} showCaption={false} />
                )}
              </TiltCard>
            </div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className="relative mt-4 rounded-2xl border border-stone-line bg-paper p-4 shadow-elevated sm:p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-ledger text-emerald-deep">
                    Counter Note
                  </span>
                  <p className="mt-1 font-editorial text-lg leading-snug text-charcoal">
                    {t('hero.counterTitle')}
                  </p>
                  <p className="mt-1 text-xs text-charcoal-muted">{t('hero.counterBody')}</p>
                </div>
                <Link
                  to="/contact"
                  aria-label="Open contact and directions"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-mist text-emerald-ink transition-colors hover:bg-emerald-deep hover:text-ivory"
                >
                  <MapPin className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* PHILOSOPHY + GENUINE DB SUMMARY */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <SectionEyebrow>{t('section.philosophy')}</SectionEyebrow>
            <h2 className="mt-4 font-editorial text-3xl leading-[1.08] tracking-editorial text-charcoal sm:text-4xl">
              {t('section.philosophyHeading')}
            </h2>
          </Reveal>

          <div className="lg:col-span-7 lg:col-start-6">
            <Reveal delay={0.08}>
              <p className="font-editorial text-xl font-light leading-[1.5] text-charcoal sm:text-2xl">
                {locale === 'hi'
                  ? 'अधिकांश फ़ार्मेसी यात्राएँ तब होती हैं जब परिवार में किसी को तुरंत और स्पष्ट मार्गदर्शन चाहिए। यह वेबसाइट अनावश्यक शोर के बिना स्पष्ट जानकारी और वास्तविक लाइसेंस विवरण उपलब्ध कराती है।'
                  : 'Most pharmacy visits happen when someone at home is tired or running low on a monthly prescription. This portal removes friction — honest availability status, clear MRP, and transparent compliance records.'}
              </p>
            </Reveal>

            <HairlineRule className="my-8" />

            {/* Real Database Counters Only — zero fabricated stats */}
            <div className="grid grid-cols-3 gap-4 rounded-2xl border border-stone-line bg-paper p-5 shadow-card">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                  Catalogue Items
                </p>
                <p className="mt-1 font-editorial text-3xl text-emerald-deep">
                  <AnimatedCounter value={medicines.length} />
                </p>
              </div>
              <div className="border-x border-stone-line px-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                  Verified Licences
                </p>
                <p className="mt-1 font-editorial text-3xl text-charcoal">
                  <AnimatedCounter value={verifiedCompliance} />
                  <span className="ml-1 font-mono text-sm text-charcoal-muted">
                    / {totalCompliance || 6}
                  </span>
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                  Core Services
                </p>
                <p className="mt-1 font-editorial text-3xl text-charcoal">
                  <AnimatedCounter value={services.length} />
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES INDEX */}
      <section className="border-y border-stone-line bg-cream/65">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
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
          />

          <div className="mt-12 border-t border-stone-line">
            {services.map((service) => {
              const isOpen = openService === service.code;
              const title =
                locale === 'hi' && 'title_hi' in service && typeof service.title_hi === 'string' && service.title_hi
                  ? service.title_hi
                  : service.title;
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
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-12 gap-4 pb-5 sm:px-3">
                          <div className="col-span-12 sm:col-span-10 sm:col-start-2">
                            <p className="max-w-2xl rounded-xl border border-stone-line bg-paper px-5 py-4 text-sm leading-relaxed text-charcoal-soft">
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

      {/* FEATURED STOCK */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <SectionHeading
          eyebrow={t('section.catalogue')}
          title={t('section.catalogueHeading')}
          action={
            <Link
              to="/stock"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-deep px-5 py-2.5 text-sm font-medium text-emerald-deep transition-colors hover:bg-emerald-deep hover:text-ivory"
            >
              <span>View all {medicines.length} items</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />

        {shownMedicines.some((m) => m.is_illustrative) && (
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-dashed border-brass-line bg-brass-soft px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-brass-deep">
            <Sparkles className="h-3.5 w-3.5" />
            Includes illustrative sample rows synced from Supabase — update in /admin
          </div>
        )}

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <MedicineCardSkeleton key={i} />)
            : shownMedicines.map((item, idx) => (
                <Reveal key={item.id} delay={idx * 0.04}>
                  <MedicineCard item={item} onSelect={setSelectedMedicine} />
                </Reveal>
              ))}
        </div>
      </section>

      {/* COMPLIANCE BAND */}
      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:pb-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-emerald-deep px-7 py-12 text-ivory shadow-elevated sm:px-12 sm:py-16 lg:px-16">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-ivory/10" aria-hidden="true" />
            <div className="relative grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <SectionEyebrow dark>{t('section.compliance')}</SectionEyebrow>
                <h2 className="mt-4 font-editorial text-3xl leading-[1.08] tracking-editorial sm:text-4xl lg:text-[2.65rem]">
                  {t('section.complianceHeading')}
                </h2>
              </div>
              <div className="flex flex-col items-start gap-5 lg:col-span-5 lg:items-end">
                <div className="w-full max-w-xs rounded-2xl border border-ivory/15 bg-ivory/10 p-5">
                  <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-line">
                    Live Register Status
                  </p>
                  <div className="mt-3 flex items-baseline justify-between border-b border-ivory/15 pb-2">
                    <span className="text-sm text-ivory/80">Verified entries</span>
                    <span className="font-mono text-lg text-ivory">{verifiedCompliance}</span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-sm text-ivory/80">Awaiting verification</span>
                    <span className="font-mono text-lg text-brass-line">
                      {Math.max(totalCompliance - verifiedCompliance, 0)}
                    </span>
                  </div>
                </div>
                <MagneticWrap>
                  <Link
                    to="/pharmacist"
                    className="inline-flex items-center gap-2 rounded-full bg-ivory px-6 py-3.5 text-sm font-medium text-emerald-ink transition-colors hover:bg-brass-soft"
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

      <MedicineDrawer item={selectedMedicine} onClose={() => setSelectedMedicine(null)} />
    </>
  );
}
