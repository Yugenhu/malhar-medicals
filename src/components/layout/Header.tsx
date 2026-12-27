import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Globe, Menu, X } from 'lucide-react';
import { BrandMark } from '../ui/BrandMark';
import { useLocale } from '../../context/LocaleContext';
import { useStoreData } from '../../context/StoreDataContext';
import { storeConfig } from '../../config/storeConfig';

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();
  const { locale, toggleLocale, t } = useLocale();
  const { store, getSection, isLiveBackend } = useStoreData();

  const announcement = getSection('home', 'announcement');
  const showAnnouncement = Boolean(
    announcement?.status === 'published' &&
      (announcement.payload?.active === true || announcement.title_en)
  );

  const brandName = store
    ? locale === 'hi' && store.store_name_hi
      ? store.store_name_hi
      : store.store_name
    : storeConfig.brand.name;

  const tagline = store
    ? locale === 'hi' && store.tagline_hi
      ? store.tagline_hi
      : store.tagline
    : storeConfig.brand.tagline;

  const navItems = [
    { to: '/', label: t('nav.home'), end: true },
    { to: '/about', label: t('nav.about') },
    { to: '/pharmacist', label: t('nav.pharmacist') },
    { to: '/stock', label: t('nav.stock') },
    { to: '/contact', label: t('nav.contact') },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      {showAnnouncement ? (
        <div className="no-print bg-emerald-deep px-4 py-1.5 text-center text-xs text-ivory">
          <span className="font-medium">
            {locale === 'hi' && announcement?.title_hi
              ? announcement.title_hi
              : announcement?.title_en}
          </span>
          {(announcement?.body_en || announcement?.body_hi) && (
            <span className="ml-2 text-ivory/80">
              {locale === 'hi' && announcement?.body_hi
                ? announcement.body_hi
                : announcement?.body_en}
            </span>
          )}
        </div>
      ) : (
        <div className="no-print border-b border-stone-line/80 bg-cream px-4 py-1.5 text-center font-mono text-[10px] tracking-wider text-charcoal-soft sm:text-[11px]">
          <span className={isLiveBackend ? 'text-emerald-deep' : 'text-brass-deep'}>
            {isLiveBackend ? 'LIVE · SUPABASE' : 'OFFLINE PREVIEW'}
          </span>
          <span className="mx-2 text-stone-line">•</span>
          <span>
            {store?.verification_status === 'verified'
              ? tagline
              : locale === 'hi'
                ? 'प्लेसहोल्डर और नमूना स्टॉक विवरण सत्यापन की प्रतीक्षा में'
                : 'Placeholder details & illustrative stock awaiting verification'}
          </span>
        </div>
      )}

      <header
        className={`no-print sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-b border-stone-line bg-ivory shadow-[0_8px_24px_-20px_rgba(24,36,33,0.35)]'
            : 'border-b border-stone-line/60 bg-ivory'
        }`}
      >
        <div className="mx-auto flex h-[4.25rem] max-w-7xl items-center justify-between gap-2 px-4 sm:h-[4.5rem] sm:gap-4 sm:px-8">
          <Link
            to="/"
            className="group flex min-w-0 items-center gap-2.5 rounded-lg pr-1 transition-opacity hover:opacity-90 sm:gap-3 sm:pr-2"
            aria-label={`${brandName} — Home`}
          >
            {store?.logo_url ? (
              <img
                src={store.logo_url}
                alt={brandName}
                className="h-8 w-8 shrink-0 rounded-xl border border-stone-line object-cover sm:h-9 sm:w-9"
              />
            ) : (
              <BrandMark className="h-8 w-8 shrink-0 transition-transform duration-500 group-hover:rotate-[6deg] sm:h-9 sm:w-9" />
            )}
            <div className="min-w-0 leading-none">
              <span className="block truncate font-editorial text-base font-medium tracking-editorial text-charcoal sm:text-[1.22rem]">
                {brandName}
              </span>
              <span className="mt-0.5 hidden truncate font-mono text-[9px] uppercase tracking-ledger text-charcoal-muted sm:block">
                {tagline}
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 rounded-full border border-stone-line bg-paper p-1 shadow-[0_1px_2px_rgba(24,36,33,0.03)] xl:flex"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors ${
                    isActive ? 'text-ivory' : 'text-charcoal-soft hover:text-emerald-deep'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="activeNavPill"
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 360, damping: 32 }
                        }
                        className="absolute inset-0 rounded-full bg-emerald-deep"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* EN / HI Language Switch */}
            <button
              type="button"
              onClick={toggleLocale}
              aria-label={locale === 'en' ? 'Switch language to Hindi' : 'Switch language to English'}
              className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full border border-stone-line bg-paper px-2.5 font-mono text-[11px] font-medium text-charcoal transition-colors hover:border-emerald-deep hover:text-emerald-deep sm:gap-1.5 sm:px-3"
            >
              <Globe className="h-3.5 w-3.5 text-emerald-deep" />
              <span>{locale === 'en' ? 'हिन्दी' : 'EN'}</span>
            </button>

            <Link
              to="/stock"
              className="hidden items-center gap-1.5 rounded-full border border-emerald-deep/20 bg-emerald-mist px-4 py-2 text-[13px] font-medium text-emerald-ink transition-colors hover:border-emerald-deep hover:bg-emerald-deep hover:text-ivory sm:inline-flex"
            >
              <span>{t('nav.checkStock')}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-line bg-paper text-charcoal transition-colors hover:border-emerald-deep hover:text-emerald-deep xl:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <div
            className="fixed inset-0 z-50 xl:hidden"
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-charcoal/45 backdrop-blur-[2px]"
            />

            <motion.aside
              initial={prefersReduced ? { opacity: 0 } : { x: '100%' }}
              animate={prefersReduced ? { opacity: 1 } : { x: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { x: '100%' }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-0 top-0 flex h-full w-full max-w-sm flex-col justify-between bg-ivory px-6 pb-8 pt-6 shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-stone-line pb-5">
                  <div className="flex items-center gap-2.5">
                    <BrandMark className="h-8 w-8" />
                    <span className="font-editorial text-lg text-charcoal">{brandName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-line bg-paper text-charcoal"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav aria-label="Mobile navigation" className="mt-6 flex flex-col divide-y divide-stone-line/80">
                  {navItems.map((item, idx) => (
                    <motion.div
                      key={item.to}
                      initial={prefersReduced ? false : { opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 + idx * 0.04, duration: 0.28 }}
                    >
                      <NavLink
                        to={item.to}
                        end={item.end}
                        className={({ isActive }) =>
                          `flex items-baseline justify-between py-4 transition-colors ${
                            isActive ? 'text-emerald-deep' : 'text-charcoal hover:text-emerald-deep'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <span className="flex items-baseline gap-3">
                              <span className="font-mono text-[11px] text-brass-deep">
                                0{idx + 1}
                              </span>
                              <span className="font-editorial text-2xl">{item.label}</span>
                            </span>
                            {isActive && (
                              <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-deep">
                                •
                              </span>
                            )}
                          </>
                        )}
                      </NavLink>
                    </motion.div>
                  ))}
                </nav>
              </div>

              <div className="space-y-3">
                <Link
                  to="/admin"
                  className="flex items-center justify-center rounded-full border border-stone-line bg-paper py-2.5 text-xs font-medium text-charcoal-soft hover:border-emerald-deep hover:text-emerald-deep"
                >
                  {t('footer.admin')}
                </Link>
                <div className="rounded-2xl border border-stone-line bg-paper p-4">
                  <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-deep">
                    {t('footer.hours')}
                  </p>
                  <p className="mt-1.5 text-sm text-charcoal-soft">
                    {(store?.business_hours?.[0]?.display) ?? storeConfig.hours.schedule[0].display}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-charcoal-muted">
                    {store?.phone_display ?? storeConfig.contact.phoneDisplay}
                  </p>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
