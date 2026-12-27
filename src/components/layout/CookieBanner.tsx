import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { useCookies } from '../../context/CookieContext';
import { useLocale } from '../../context/LocaleContext';

export function CookieBanner() {
  const { showBanner, savePrefs } = useCookies();
  const { t } = useLocale();

  return (
    <AnimatePresence>
      {showBanner && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          role="region"
          aria-label="Cookie preferences"
          className="no-print fixed bottom-20 left-3 right-3 z-[65] rounded-2xl border border-stone-line bg-paper p-4 shadow-elevated sm:left-auto sm:right-5 sm:max-w-md lg:bottom-5 lg:right-5"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-mist text-emerald-ink">
                <Shield className="h-4 w-4" />
              </div>
              <div>
                <p className="font-editorial text-lg text-charcoal">{t('cookie.title')}</p>
                <p className="mt-1 text-xs leading-relaxed text-charcoal-muted">
                  {t('cookie.body')}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:flex-col sm:items-stretch">
              <button
                type="button"
                onClick={() => savePrefs({ preferences: true, analytics: false })}
                className="rounded-full bg-emerald-deep px-4 py-2 text-xs font-medium text-ivory transition-colors hover:bg-emerald-ink"
              >
                {t('cookie.acceptEssential')}
              </button>
              <button
                type="button"
                onClick={() => savePrefs({ preferences: true, analytics: true })}
                className="rounded-full border border-emerald-deep/25 bg-emerald-mist px-4 py-2 text-xs font-medium text-emerald-ink transition-colors hover:bg-emerald-deep hover:text-ivory"
              >
                {t('cookie.acceptAll')}
              </button>
              <Link
                to="/cookies"
                onClick={() => savePrefs({ preferences: true, analytics: false })}
                className="px-2 py-1 text-center font-mono text-[10px] uppercase tracking-wider text-charcoal-muted hover:text-emerald-deep"
              >
                {t('cookie.manage')}
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
