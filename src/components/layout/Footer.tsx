import { Link } from 'react-router-dom';
import { ArrowUpRight, Lock, ShieldCheck } from 'lucide-react';
import { BrandMark } from '../ui/BrandMark';
import { useLocale } from '../../context/LocaleContext';
import { useStoreData } from '../../context/StoreDataContext';

export function Footer() {
  const { locale, t } = useLocale();
  const { store, complianceSummary, loading } = useStoreData();
  const currentYear = new Date().getFullYear();

  const brandName = store
    ? locale === 'hi' && store.store_name_hi
      ? store.store_name_hi
      : store.store_name
    : locale === 'hi'
      ? 'मल्हार मेडिकल्स'
      : 'Malhar Medicals';

  const tagline = store
    ? locale === 'hi' && store.tagline_hi
      ? store.tagline_hi
      : store.tagline
    : locale === 'hi'
      ? 'आपकी भरोसेमंद स्थानीय फार्मेसी'
      : 'Your Trusted Neighbourhood Pharmacy';

  const subTagline = store
    ? locale === 'hi' && store.sub_tagline_hi
      ? store.sub_tagline_hi
      : store.sub_tagline
    : locale === 'hi'
      ? 'हमारे मोहल्ले के परिवारों के लिए नियमित प्रिस्क्रिप्शन, सुरक्षित भंडारण और स्पष्ट काउंटर मार्गदर्शन।'
      : 'Everyday prescriptions, careful storage, and honest counter guidance for families in our neighbourhood.';

  const hours = store?.business_hours?.length
    ? store.business_hours
    : [
        { days: 'Monday – Saturday', days_hi: 'सोमवार – शनिवार', display: '8:30 AM – 10:00 PM' },
        { days: 'Sunday', days_hi: 'रविवार', display: '9:30 AM – 8:30 PM' },
        { days: 'Public Holidays', days_hi: 'सार्वजनिक अवकाश', display: 'Limited operating hours' },
      ];

  return (
    <footer className="no-print border-t border-stone-line bg-emerald-ink pb-20 text-ivory lg:pb-0">
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-14 sm:px-8 lg:pt-18">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <BrandMark inverted className="h-10 w-10" />
              <div>
                <p className="font-editorial text-2xl leading-none text-ivory">{brandName}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-ledger text-brass-line">
                  {tagline}
                </p>
              </div>
            </div>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-ivory/75">{subTagline}</p>

            <Link
              to="/pharmacist"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-ivory/20 bg-ivory/5 px-4 py-2 text-xs text-ivory/90 transition-colors hover:border-brass-line hover:bg-ivory/10"
            >
              <ShieldCheck className="h-4 w-4 text-brass-line" />
              <span>
                {loading
                  ? t('common.loading')
                  : `${complianceSummary.verified} / ${complianceSummary.required} ${t('footer.complianceBtn')}`}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-75" />
            </Link>
          </div>

          <div className="sm:col-span-4 lg:col-span-2">
            <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-line">
              {t('footer.navigation')}
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/80">
              {[
                { to: '/', label: t('nav.home') },
                { to: '/about', label: t('nav.about') },
                { to: '/pharmacist', label: t('nav.pharmacist') },
                { to: '/stock', label: t('nav.stock') },
                { to: '/contact', label: t('nav.contact') },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="transition-colors hover:text-brass-line hover:underline hover:underline-offset-4"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="sm:col-span-4 lg:col-span-3">
            <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-line">
              {t('footer.hours')}
            </p>
            <ul className="mt-4 space-y-3 text-sm">
              {hours.map((row) => (
                <li key={row.days} className="border-b border-ivory/10 pb-2.5 last:border-b-0">
                  <span className="block text-xs text-ivory/60">
                    {locale === 'hi' && row.days_hi ? row.days_hi : row.days}
                  </span>
                  <span className="mt-0.5 block font-medium text-ivory/90">{row.display}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="sm:col-span-4 lg:col-span-3">
            <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-line">
              {t('footer.visit')}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ivory/80">
              {store?.address_line1 ?? 'Shop No. 12, Shree Wellness Complex'}
              <br />
              {store?.address_line2 ?? 'Anand Nagar'}, {store?.locality ?? 'Lucknow, Uttar Pradesh'}
            </p>
            <p className="mt-2 font-mono text-xs text-ivory/90">
              {store?.phone_display ?? '+91 00000 00000'}
            </p>

            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-ivory/70">
              <Link to="/privacy" className="hover:text-brass-line">
                {t('footer.privacy')}
              </Link>
              <Link to="/terms" className="hover:text-brass-line">
                {t('footer.terms')}
              </Link>
              <Link to="/cookies" className="hover:text-brass-line">
                {t('footer.cookies')}
              </Link>
            </div>

            <Link
              to="/admin"
              className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-ivory/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-ivory/75 transition-colors hover:border-brass-line hover:text-brass-line"
            >
              <Lock className="h-3 w-3" />
              {t('footer.admin')}
            </Link>
          </div>
        </div>

        <div className="mt-12 border-t border-ivory/12 pt-6 text-xs leading-relaxed text-ivory/60">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <p>© {currentYear} {brandName}</p>
            <p className="text-[11px] text-ivory/60">{t('footer.disclaimer')}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
