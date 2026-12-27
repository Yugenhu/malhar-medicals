import { Link } from 'react-router-dom';
import { ArrowUpRight, Lock, ShieldCheck } from 'lucide-react';
import { BrandMark } from '../ui/BrandMark';
import { storeConfig } from '../../config/storeConfig';
import { useLocale } from '../../context/LocaleContext';
import { useStoreData } from '../../context/StoreDataContext';

export function Footer() {
  const { locale, t } = useLocale();
  const { store, pharmacists, licences } = useStoreData();
  const currentYear = new Date().getFullYear();

  const brandName = store
    ? locale === 'hi' && store.store_name_hi
      ? store.store_name_hi
      : store.store_name
    : storeConfig.brand.name;

  const verifiedCount =
    pharmacists.filter((p) => p.verification_status === 'verified').length +
    licences.filter((l) => l.verification_status === 'verified').length;
  const totalCount = pharmacists.length + licences.length || 6;

  const hours = store?.business_hours?.length ? store.business_hours : storeConfig.hours.schedule;

  return (
    <footer className="no-print border-t border-stone-line bg-emerald-ink pb-20 text-ivory lg:pb-0">
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-16 sm:px-8 lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <BrandMark inverted className="h-10 w-10" />
              <div>
                <p className="font-editorial text-2xl leading-none text-ivory">{brandName}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-ledger text-brass-line">
                  {store
                    ? locale === 'hi' && store.tagline_hi
                      ? store.tagline_hi
                      : store.tagline
                    : storeConfig.brand.tagline}
                </p>
              </div>
            </div>

            <p className="mt-6 max-w-md text-sm leading-relaxed text-ivory/75">
              {store
                ? locale === 'hi' && store.sub_tagline_hi
                  ? store.sub_tagline_hi
                  : store.sub_tagline
                : storeConfig.brand.subTagline}
            </p>

            <Link
              to="/pharmacist"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-ivory/20 bg-ivory/5 px-4 py-2 text-xs text-ivory/90 transition-colors hover:border-brass-line hover:bg-ivory/10"
            >
              <ShieldCheck className="h-4 w-4 text-brass-line" />
              <span>
                Compliance: {verifiedCount} / {totalCount} verified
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
                    {locale === 'hi' && 'days_hi' in row && row.days_hi ? row.days_hi : row.days}
                  </span>
                  <span className="mt-0.5 block font-medium text-ivory/90">{row.display}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="sm:col-span-4 lg:col-span-3">
            <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-line">
              {t('footer.legal')} &amp; {t('footer.visit')}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ivory/80">
              {store?.address_line1 ?? storeConfig.contact.addressLine1}
              <br />
              {store?.city_state_pin ?? storeConfig.contact.cityStatePin}
            </p>
            <p className="mt-2 font-mono text-xs text-ivory/90">
              {store?.phone_display ?? storeConfig.contact.phoneDisplay}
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

        <div className="mt-14 border-t border-ivory/12 pt-6 text-xs leading-relaxed text-ivory/60">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <p>© {currentYear} {brandName}. Informational pharmacy portal.</p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-ivory/50">
              Prescription-First · No Online Drug Sales · No Medical Advice
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
