import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { useLocale } from '../../context/LocaleContext';

/**
 * Clean illustrative location map shown until verified Google Maps coordinates
 * are configured. Never links to a generic country-wide map URL.
 */
export function MapPlaceholder() {
  const { store } = useStoreData();
  const { t } = useLocale();
  const mapsUrl = store?.google_maps_url?.trim();
  const hasRealMap = Boolean(mapsUrl && !mapsUrl.endsWith('?q=India'));

  return (
    <div className="relative overflow-hidden rounded-3xl border border-stone-line bg-[#EFEAE0] shadow-card">
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <svg
          viewBox="0 0 800 500"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          aria-label={t('contact.mapBadge')}
        >
          <rect width="800" height="500" fill="#ECE7DC" />
          <rect x="44" y="38" width="158" height="118" rx="14" fill="#D9E4DC" />
          <rect x="598" y="318" width="160" height="142" rx="14" fill="#D9E4DC" />
          <circle cx="678" cy="390" r="32" fill="#C7D9CD" />
          <g fill="#F7F5EF" stroke="#DDD4C4" strokeWidth="1.5">
            <rect x="234" y="32" width="156" height="110" rx="8" />
            <rect x="424" y="32" width="140" height="110" rx="8" />
            <rect x="596" y="32" width="164" height="110" rx="8" />
            <rect x="44" y="186" width="158" height="102" rx="8" />
            <rect x="234" y="186" width="156" height="102" rx="8" />
            <rect x="424" y="186" width="140" height="102" rx="8" />
            <rect x="596" y="186" width="164" height="102" rx="8" />
            <rect x="44" y="324" width="158" height="136" rx="8" />
            <rect x="234" y="324" width="156" height="136" rx="8" />
            <rect x="424" y="324" width="140" height="136" rx="8" />
          </g>
          <g stroke="#FFFFFF" strokeWidth="14" strokeLinecap="round" opacity="0.9">
            <line x1="0" y1="164" x2="800" y2="164" />
            <line x1="216" y1="0" x2="216" y2="500" />
            <line x1="580" y1="0" x2="580" y2="500" />
          </g>
          <g stroke="#FFFFFF" strokeWidth="22" strokeLinecap="round">
            <line x1="0" y1="306" x2="800" y2="306" />
            <line x1="406" y1="0" x2="406" y2="500" />
          </g>
          <line x1="0" y1="306" x2="800" y2="306" stroke="#DFC7AB" strokeWidth="1.5" strokeDasharray="8 8" />
          <circle cx="406" cy="238" r="82" fill="#104F49" fillOpacity="0.06" stroke="#104F49" strokeOpacity="0.22" strokeDasharray="4 6" />
          <g transform="translate(406, 238)">
            <circle r="18" fill="#104F49" />
            <path d="M-6 0H6M0 -6V6" stroke="#F7F5EF" strokeWidth="2.4" strokeLinecap="round" />
          </g>
          <text x="64" y="102" fill="#4A6355" fontSize="12" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.5">
            ANAND NAGAR
          </text>
          <text x="48" y="298" fill="#7C776D" fontSize="11" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.2">
            SHREE WELLNESS COMPLEX
          </text>
        </svg>

        <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-brass-line bg-paper/95 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-brass-deep backdrop-blur-sm">
          <MapPin className="h-3 w-3" />
          {t('contact.mapBadge')}
        </div>
      </div>

      <div className="flex flex-col gap-4 border-t border-stone-line bg-paper p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-editorial text-lg text-charcoal">
            {store?.store_name ?? 'Malhar Medicals'}
          </p>
          <p className="mt-0.5 text-xs text-charcoal-muted">
            {store?.address_line1 ?? 'Shop No. 12, Shree Wellness Complex'},{' '}
            {store?.locality ?? 'Lucknow, Uttar Pradesh'}
          </p>
          {!hasRealMap && (
            <p className="mt-1 text-[11px] text-brass-deep">{t('contact.mapNote')}</p>
          )}
        </div>

        {hasRealMap ? (
          <a
            href={mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-emerald-deep px-5 py-2.5 text-xs font-medium text-ivory transition-colors hover:bg-emerald-ink"
          >
            <Navigation className="h-3.5 w-3.5" />
            {t('contact.mapOpenBtn')}
            <ExternalLink className="h-3 w-3 opacity-80" />
          </a>
        ) : (
          <span className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-dashed border-brass-line bg-brass-soft px-4 py-2 text-[11px] font-medium text-brass-deep">
            <Navigation className="h-3.5 w-3.5" />
            {t('contact.mapDisabledBtn')}
          </span>
        )}
      </div>
    </div>
  );
}
