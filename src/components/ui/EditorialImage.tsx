import { useState } from 'react';
import { Camera } from 'lucide-react';
import type { GalleryPlate } from '../../config/storeConfig';
import { useLocale } from '../../context/LocaleContext';

interface EditorialImageProps {
  plate: GalleryPlate;
  className?: string;
  showCaption?: boolean;
  priority?: boolean;
  onClick?: () => void;
}

/**
 * Displays optimized local/uploaded photography when available.
 * Shows a refined, customer-friendly architectural placeholder if an image
 * fails to load — zero broken image boxes and zero developer notes.
 */
export function EditorialImage({
  plate,
  className = '',
  showCaption = true,
  priority = false,
  onClick,
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);
  const { locale } = useLocale();

  const aspectClass =
    plate.aspect === 'portrait'
      ? 'aspect-[4/5]'
      : plate.aspect === 'wide'
        ? 'aspect-[16/9]'
        : 'aspect-[16/10]';

  const hasPhoto = Boolean(plate.src) && !failed;
  const Wrapper = onClick ? 'button' : 'figure';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`group block w-full text-left ${onClick ? 'cursor-zoom-in' : ''} ${className}`}
    >
      <div
        className={`relative ${aspectClass} w-full overflow-hidden rounded-2xl border border-stone-line bg-cream shadow-card transition-shadow duration-500 group-hover:shadow-elevated`}
      >
        {hasPhoto ? (
          <img
            src={plate.src}
            alt={plate.title}
            loading={priority ? 'eager' : 'lazy'}
            decoding={priority ? 'sync' : 'async'}
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <ArchitecturalPlate variant={plate.variant} title={plate.title} />
        )}

        <div className="pointer-events-none absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/10 bg-paper/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-charcoal backdrop-blur-sm">
            {plate.plateNumber}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brass-line/80 bg-paper/90 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-brass-deep backdrop-blur-sm">
            <Camera className="h-2.5 w-2.5" />
            {locale === 'hi' ? 'प्रतिनिधि चित्र' : 'Representative Photo'}
          </span>
        </div>
      </div>

      {showCaption && (
        <figcaption className="mt-3 flex flex-col gap-0.5 px-1">
          <span className="font-editorial text-lg text-charcoal">{plate.title}</span>
          <p className="max-w-xl text-sm leading-relaxed text-charcoal-muted">{plate.caption}</p>
        </figcaption>
      )}
    </Wrapper>
  );
}

function ArchitecturalPlate({
  variant,
  title,
}: {
  variant: GalleryPlate['variant'];
  title: string;
}) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#EFEAE0]">
      <div
        className="absolute inset-0"
        style={{
          background:
            variant === 'interior'
              ? 'linear-gradient(145deg, #F6F2E9 0%, #EAE3D5 58%, #DDE5DE 100%)'
              : variant === 'storefront'
                ? 'linear-gradient(160deg, #EDF0EA 0%, #EFEADF 50%, #E3D7C3 100%)'
                : variant === 'shelving'
                  ? 'linear-gradient(135deg, #F4EFE5 0%, #E6DEC8 55%, #DCE4DE 100%)'
                  : 'linear-gradient(155deg, #F5F2EB 0%, #E7E3D8 55%, #D9E2DC 100%)',
        }}
      />
      <svg
        viewBox="0 0 600 600"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.025]"
        aria-hidden="true"
      >
        <g stroke="#104F49" strokeOpacity="0.1" strokeWidth="1">
          <line x1="90" y1="0" x2="90" y2="600" />
          <line x1="300" y1="0" x2="300" y2="600" strokeDasharray="4 6" />
          <line x1="510" y1="0" x2="510" y2="600" />
          <line x1="0" y1="420" x2="600" y2="420" />
        </g>
        {variant === 'interior' && (
          <g>
            <rect x="125" y="108" width="350" height="270" rx="6" fill="#F8F5EE" stroke="#9E6D3B" strokeOpacity="0.35" strokeWidth="1.2" />
            <rect x="145" y="128" width="310" height="230" rx="2" fill="#EAE3D5" fillOpacity="0.55" />
            <line x1="145" y1="205" x2="455" y2="205" stroke="#8C5F34" strokeWidth="3" strokeOpacity="0.55" />
            <line x1="145" y1="282" x2="455" y2="282" stroke="#8C5F34" strokeWidth="3" strokeOpacity="0.55" />
            <rect x="76" y="388" width="448" height="18" rx="3" fill="#FFFFFF" stroke="#182421" strokeOpacity="0.14" />
            <rect x="92" y="406" width="416" height="132" fill="#104F49" fillOpacity="0.9" />
          </g>
        )}
        {variant === 'storefront' && (
          <g>
            <rect x="90" y="138" width="420" height="282" fill="#F7F4ED" stroke="#182421" strokeOpacity="0.12" />
            <path d="M74 176 L526 176 L510 222 L90 222 Z" fill="#104F49" fillOpacity="0.92" />
            <path d="M242 420 L242 292 A58 58 0 0 1 358 292 L358 420 Z" fill="#E5EFEA" stroke="#8C5F34" strokeWidth="6" strokeOpacity="0.7" />
          </g>
        )}
        {variant === 'shelving' && (
          <g>
            <rect x="60" y="96" width="480" height="390" fill="#F8F5EE" stroke="#8C5F34" strokeOpacity="0.35" strokeWidth="2" />
            {[188, 286, 384].map((y) => (
              <line key={y} x1="60" y1={y} x2="540" y2={y} stroke="#8C5F34" strokeWidth="4" strokeOpacity="0.5" />
            ))}
          </g>
        )}
        {variant === 'counter' && (
          <g>
            <rect x="148" y="200" width="192" height="142" rx="4" fill="#E8D8C1" stroke="#9E6D3B" strokeOpacity="0.4" strokeWidth="1.5" />
            <rect x="336" y="246" width="166" height="106" rx="14" fill="#F7F6F2" stroke="#182421" strokeOpacity="0.2" strokeWidth="1.5" />
          </g>
        )}
      </svg>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ivory/95 via-ivory/70 to-transparent px-5 pb-4 pt-12">
        <p className="font-editorial text-lg text-charcoal">{title}</p>
      </div>
    </div>
  );
}
