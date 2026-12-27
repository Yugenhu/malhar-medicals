import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import { storeConfig } from '../../config/storeConfig';

/**
 * Refined architectural neighbourhood map placeholder.
 * Replaces broken iframes while keeping a clean slot ready for a real
 * Google Maps embed URL in `storeConfig.ts`.
 */
export function MapPlaceholder() {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-stone-line bg-[#EFEAE0] shadow-card">
      <div className="relative aspect-[16/11] w-full overflow-hidden">
        {/* Custom minimalist street grid SVG */}
        <svg
          viewBox="0 0 800 550"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          aria-label="Illustrative map placeholder showing pharmacy location marker"
        >
          <rect width="800" height="550" fill="#ECE7DC" />

          {/* Soft green park blocks */}
          <rect x="44" y="42" width="158" height="128" rx="14" fill="#D9E4DC" />
          <rect x="598" y="346" width="160" height="154" rx="14" fill="#D9E4DC" />
          <circle cx="678" cy="422" r="34" fill="#C7D9CD" />

          {/* City blocks */}
          <g fill="#F8F6F1" stroke="#DDD6C7" strokeWidth="1.5">
            <rect x="234" y="36" width="156" height="118" rx="8" />
            <rect x="424" y="36" width="140" height="118" rx="8" />
            <rect x="596" y="36" width="164" height="118" rx="8" />
            <rect x="44" y="204" width="158" height="112" rx="8" />
            <rect x="234" y="204" width="156" height="112" rx="8" />
            <rect x="424" y="204" width="140" height="112" rx="8" />
            <rect x="596" y="204" width="164" height="112" rx="8" />
            <rect x="44" y="352" width="158" height="148" rx="8" />
            <rect x="234" y="352" width="156" height="148" rx="8" />
            <rect x="424" y="352" width="140" height="148" rx="8" />
          </g>

          {/* Secondary roads */}
          <g stroke="#FFFFFF" strokeWidth="14" strokeLinecap="round" opacity="0.9">
            <line x1="0" y1="180" x2="800" y2="180" />
            <line x1="216" y1="0" x2="216" y2="550" />
            <line x1="580" y1="0" x2="580" y2="550" />
          </g>

          {/* Main avenue */}
          <g stroke="#FFFFFF" strokeWidth="24" strokeLinecap="round">
            <line x1="0" y1="334" x2="800" y2="334" />
            <line x1="406" y1="0" x2="406" y2="550" />
          </g>
          <line
            x1="0"
            y1="334"
            x2="800"
            y2="334"
            stroke="#DFC7AB"
            strokeWidth="1.5"
            strokeDasharray="8 8"
          />

          {/* Subtle walking radius */}
          <circle
            cx="406"
            cy="262"
            r="84"
            fill="#0F4C45"
            fillOpacity="0.06"
            stroke="#0F4C45"
            strokeOpacity="0.22"
            strokeDasharray="4 6"
          />
          <circle cx="406" cy="262" r="42" fill="#0F4C45" fillOpacity="0.08" />

          {/* Pharmacy pin */}
          <g transform="translate(406, 262)">
            <circle r="18" fill="#0F4C45" />
            <path d="M-6 0H6M0 -6V6" stroke="#F8F6F1" strokeWidth="2.4" strokeLinecap="round" />
          </g>

          {/* Labels */}
          <text x="68" y="108" fill="#4A6355" fontSize="12" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.5">
            [LOCAL PARK]
          </text>
          <text x="46" y="328" fill="#7C776D" fontSize="11" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.2">
            [MAIN ROAD PLACEHOLDER]
          </text>
        </svg>

        {/* Top badge */}
        <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-dashed border-brass-line bg-brass-soft/95 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-brass-deep backdrop-blur-sm">
          <MapPin className="h-3 w-3" />
          Map Placeholder
        </div>
      </div>

      {/* Footer action strip */}
      <div className="flex flex-col gap-4 border-t border-stone-line bg-paper p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-editorial text-lg text-charcoal">{storeConfig.brand.name}</p>
          <p className="mt-0.5 text-xs text-charcoal-muted">
            {storeConfig.contact.googleMapsEmbedNote}
          </p>
        </div>

        <a
          href={storeConfig.contact.googleMapsUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-emerald-deep px-5 py-2.5 text-xs font-medium text-ivory transition-colors hover:bg-emerald-ink"
        >
          <Navigation className="h-3.5 w-3.5" />
          Open Google Maps
          <ExternalLink className="h-3 w-3 opacity-80" />
        </a>
      </div>
    </div>
  );
}
