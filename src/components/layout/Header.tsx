import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { BrandMark } from '../ui/BrandMark';
import { storeConfig } from '../../config/storeConfig';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About Store' },
  { to: '/pharmacist', label: 'Pharmacist & Licences' },
  { to: '/stock', label: 'Medicine Stock' },
  { to: '/contact', label: 'Contact' },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();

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
      {/* Subtle honest top preview ribbon */}
      <div className="no-print border-b border-stone-line/80 bg-cream/90 px-4 py-1.5 text-center font-mono text-[10px] tracking-wider text-charcoal-soft sm:text-[11px]">
        <span className="text-brass-deep">PHASE 1 PREVIEW</span>
        <span className="mx-2 text-stone-line">•</span>
        <span>Frontend demonstration with editable placeholder details &amp; illustrative sample stock</span>
      </div>

      <header
        className={`no-print sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-b border-stone-line bg-ivory shadow-[0_8px_24px_-20px_rgba(26,33,30,0.35)]'
            : 'border-b border-stone-line/50 bg-ivory'
        }`}
      >
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            to="/"
            className="group flex shrink-0 items-center gap-3 rounded-lg pr-2 transition-opacity hover:opacity-90"
            aria-label={`${storeConfig.brand.name} — Home`}
          >
            <BrandMark className="h-9 w-9 transition-transform duration-500 group-hover:rotate-[6deg]" />
            <div className="leading-none">
              <span className="block font-editorial text-lg font-medium tracking-editorial text-charcoal sm:text-[1.2rem]">
                {storeConfig.brand.name}
              </span>
              <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-ledger text-charcoal-muted">
                {storeConfig.brand.tagline}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation with animated layoutId indicator */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 rounded-full border border-stone-line/90 bg-paper/75 p-1 shadow-[0_1px_2px_rgba(26,33,30,0.03)] lg:flex"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors ${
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

          {/* Right CTA + Mobile Trigger */}
          <div className="flex items-center gap-2.5">
            <Link
              to="/stock"
              className="hidden items-center gap-1.5 rounded-full border border-emerald-deep/20 bg-emerald-mist px-4 py-2 text-[13px] font-medium text-emerald-ink transition-colors hover:border-emerald-deep hover:bg-emerald-deep hover:text-ivory sm:inline-flex"
            >
              <span>Check Stock</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-line bg-paper text-charcoal transition-colors hover:border-emerald-deep hover:text-emerald-deep lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Elegant Full-Height Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" id="mobile-nav-drawer" role="dialog" aria-modal="true" aria-label="Site navigation">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-charcoal/40 backdrop-blur-[2px]"
            />

            <motion.aside
              initial={prefersReduced ? { opacity: 0 } : { x: '100%' }}
              animate={prefersReduced ? { opacity: 1 } : { x: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { x: '100%' }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-0 top-0 flex h-full w-full max-w-sm flex-col justify-between bg-ivory px-6 pb-8 pt-6 shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-stone-line pb-5">
                  <div className="flex items-center gap-2.5">
                    <BrandMark className="h-8 w-8" />
                    <span className="font-editorial text-lg text-charcoal">
                      {storeConfig.brand.name}
                    </span>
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
                  {NAV_ITEMS.map((item, idx) => (
                    <motion.div
                      key={item.to}
                      initial={prefersReduced ? false : { opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.06 + idx * 0.045, duration: 0.3 }}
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
                                Current
                              </span>
                            )}
                          </>
                        )}
                      </NavLink>
                    </motion.div>
                  ))}
                </nav>
              </div>

              <div className="rounded-2xl border border-stone-line bg-paper p-4">
                <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-deep">
                  Store Hours (Placeholder)
                </p>
                <p className="mt-1.5 text-sm text-charcoal-soft">
                  {storeConfig.hours.schedule[0].days}: {storeConfig.hours.schedule[0].display}
                </p>
                <p className="mt-2 font-mono text-[11px] text-charcoal-muted">
                  {storeConfig.contact.phoneDisplay}
                </p>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
