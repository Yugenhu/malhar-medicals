import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { MobileActionBar } from './MobileActionBar';
import { CookieBanner } from './CookieBanner';
import { BrandedLoader } from './BrandedLoader';
import { startSmoothScroll } from '../../lib/animations';

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  useEffect(() => {
    const cleanup = startSmoothScroll();
    return cleanup;
  }, []);

  return (
    <div className="paper-grain flex min-h-screen flex-col bg-ivory text-charcoal">
      <BrandedLoader />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-emerald-deep focus:px-4 focus:py-2 focus:text-sm focus:text-ivory"
      >
        Skip to main content
      </a>
      <Header />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <MobileActionBar />
      <CookieBanner />
    </div>
  );
}
