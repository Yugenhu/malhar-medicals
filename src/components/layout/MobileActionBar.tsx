import { Link } from 'react-router-dom';
import { MapPin, MessageCircle, Phone, Pill } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { useLocale } from '../../context/LocaleContext';

/**
 * Sticky mobile-first action bar: Call, WhatsApp, Directions, Medicine Stock.
 * Hidden on desktop (`lg:hidden`).
 */
export function MobileActionBar() {
  const { store } = useStoreData();
  const { t } = useLocale();

  const phone = store?.phone_e164?.trim();
  const waDigits = store?.whatsapp_digits?.replace(/\D/g, '');
  const mapsUrl = store?.google_maps_url || 'https://maps.google.com/?q=India';

  return (
    <nav
      aria-label="Quick contact actions"
      className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-stone-line bg-ivory px-2 py-2 shadow-[0_-6px_24px_-16px_rgba(24,36,33,0.28)] lg:hidden"
    >
      {phone ? (
        <a
          href={`tel:${phone}`}
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium text-charcoal-soft active:bg-cream"
        >
          <Phone className="h-4 w-4 text-emerald-deep" />
          <span>{t('mobile.call')}</span>
        </a>
      ) : (
        <Link
          to="/contact"
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium text-charcoal-soft active:bg-cream"
        >
          <Phone className="h-4 w-4 text-emerald-deep" />
          <span>{t('mobile.call')}</span>
        </Link>
      )}

      {waDigits ? (
        <a
          href={`https://wa.me/${waDigits}`}
          target="_blank"
          rel="noreferrer"
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium text-charcoal-soft active:bg-cream"
        >
          <MessageCircle className="h-4 w-4 text-emerald-deep" />
          <span>{t('mobile.whatsapp')}</span>
        </a>
      ) : (
        <Link
          to="/contact"
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium text-charcoal-soft active:bg-cream"
        >
          <MessageCircle className="h-4 w-4 text-emerald-deep" />
          <span>{t('mobile.whatsapp')}</span>
        </Link>
      )}

      {mapsUrl && !mapsUrl.endsWith('?q=India') ? (
        <a
          href={mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium text-charcoal-soft active:bg-cream"
        >
          <MapPin className="h-4 w-4 text-emerald-deep" />
          <span>{t('mobile.directions')}</span>
        </a>
      ) : (
        <Link
          to="/contact"
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium text-charcoal-soft active:bg-cream"
        >
          <MapPin className="h-4 w-4 text-emerald-deep" />
          <span>{t('mobile.directions')}</span>
        </Link>
      )}

      <Link
        to="/stock"
        className="flex flex-col items-center justify-center gap-0.5 rounded-xl bg-emerald-deep py-1.5 text-[10px] font-medium text-ivory"
      >
        <Pill className="h-4 w-4" />
        <span>{t('mobile.stock')}</span>
      </Link>
    </nav>
  );
}
