import { useState } from 'react';
import { Camera } from 'lucide-react';
import type { GalleryPlate } from '../../config/storeConfig';

interface EditorialImageProps {
  plate: GalleryPlate;
  className?: string;
  showCaption?: boolean;
  onClick?: () => void;
}

/**
 * Displays the real store photograph when `plate.src` is provided in
 * `src/config/storeConfig.ts`. Until then, renders an intentional,
 * refined architectural placeholder plate styled in warm alabaster,
 * deep emerald, teak, and brushed brass tones — never a broken image.
 */
export function EditorialImage({
  plate,
  className = '',
  showCaption = true,
  onClick,
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);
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
            loading="lazy"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <ArchitecturalPlate variant={plate.variant} plateNumber={plate.plateNumber} title={plate.title} replaceHint={plate.replaceHint} />
        )}

        {/* Top hairline plate label */}
        <div className="pointer-events-none absolute left-4 right-4 top-4 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/10 bg-paper/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-charcoal backdrop-blur-sm">
            {plate.plateNumber}
          </span>
          {!hasPhoto && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-brass-line bg-brass-soft/95 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-brass-deep backdrop-blur-sm">
              <Camera className="h-3 w-3" />
              Photo Placeholder
            </span>
          )}
        </div>
      </div>

      {showCaption && (
        <figcaption className="mt-3 flex flex-col gap-0.5 px-1">
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-editorial text-lg text-charcoal">{plate.title}</span>
            {!hasPhoto && (
              <span className="hidden font-mono text-[10px] text-charcoal-muted sm:inline">
                {plate.replaceHint}
              </span>
            )}
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-charcoal-muted">{plate.caption}</p>
        </figcaption>
      )}
    </Wrapper>
  );
}

function ArchitecturalPlate({
  variant,
  plateNumber,
  title,
  replaceHint,
}: {
  variant: GalleryPlate['variant'];
  plateNumber: string;
  title: string;
  replaceHint: string;
}) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#EFEAE0]">
      {/* Warm sunlight diagonal wash */}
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

      {/* Fine architectural composition SVG — calm interior & storefront elevations */}
      <svg
        viewBox="0 0 600 600"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.025]"
        aria-hidden="true"
      >
        {/* Subtle vertical architectural columns */}
        <g stroke="#0F4C45" strokeOpacity="0.1" strokeWidth="1">
          <line x1="90" y1="0" x2="90" y2="600" />
          <line x1="300" y1="0" x2="300" y2="600" strokeDasharray="4 6" />
          <line x1="510" y1="0" x2="510" y2="600" />
          <line x1="0" y1="420" x2="600" y2="420" />
        </g>

        {variant === 'interior' && (
          <g>
            {/* Recessed illuminated apothecary shelf bay */}
            <rect x="125" y="108" width="350" height="270" rx="6" fill="#F8F5EE" stroke="#9E6D3B" strokeOpacity="0.35" strokeWidth="1.2" />
            <rect x="145" y="128" width="310" height="230" rx="2" fill="#EAE3D5" fillOpacity="0.55" />
            {/* Teak shelf horizontal planes */}
            <line x1="145" y1="205" x2="455" y2="205" stroke="#8C5F34" strokeWidth="3" strokeOpacity="0.55" />
            <line x1="145" y1="282" x2="455" y2="282" stroke="#8C5F34" strokeWidth="3" strokeOpacity="0.55" />
            {/* Minimal amber bottle silhouettes & ivory apothecary boxes */}
            <rect x="172" y="156" width="22" height="48" rx="4" fill="#9E6D3B" fillOpacity="0.32" />
            <rect x="178" y="148" width="10" height="8" rx="1" fill="#1A211E" fillOpacity="0.25" />
            <rect x="206" y="164" width="19" height="40" rx="3" fill="#0F4C45" fillOpacity="0.26" />
            <rect x="242" y="152" width="46" height="52" rx="2" fill="#FFFFFF" fillOpacity="0.88" stroke="#1A211E" strokeOpacity="0.12" />
            <rect x="304" y="160" width="20" height="44" rx="4" fill="#9E6D3B" fillOpacity="0.26" />
            <rect x="336" y="150" width="54" height="54" rx="2" fill="#E6EFEA" stroke="#0F4C45" strokeOpacity="0.18" />
            <rect x="404" y="162" width="24" height="42" rx="4" fill="#8C5F34" fillOpacity="0.34" />

            {/* Middle shelf */}
            <rect x="168" y="232" width="58" height="49" rx="2" fill="#FFFFFF" fillOpacity="0.86" stroke="#1A211E" strokeOpacity="0.12" />
            <rect x="244" y="238" width="22" height="43" rx="4" fill="#0F4C45" fillOpacity="0.32" />
            <rect x="276" y="244" width="18" height="37" rx="3" fill="#9E6D3B" fillOpacity="0.36" />
            <rect x="316" y="230" width="42" height="51" rx="2" fill="#F5EDE2" stroke="#9E6D3B" strokeOpacity="0.25" />
            <rect x="372" y="236" width="56" height="45" rx="2" fill="#FFFFFF" fillOpacity="0.82" stroke="#1A211E" strokeOpacity="0.12" />

            {/* Dispensing counter stone slab */}
            <rect x="76" y="388" width="448" height="18" rx="3" fill="#FFFFFF" stroke="#1A211E" strokeOpacity="0.14" />
            <rect x="92" y="406" width="416" height="132" fill="#0F4C45" fillOpacity="0.88" />
            {/* Fluted emerald counter slats */}
            <g stroke="#F8F6F1" strokeOpacity="0.14" strokeWidth="1.2">
              {Array.from({ length: 16 }).map((_, i) => (
                <line key={i} x1={116 + i * 24} y1="406" x2={116 + i * 24} y2="538" />
              ))}
            </g>
            {/* Brass mortar silhouette on counter */}
            <path d="M268 362 C268 380 284 388 300 388 C316 388 332 380 332 362 Z" fill="#9E6D3B" fillOpacity="0.65" />
            <line x1="308" y1="364" x2="326" y2="338" stroke="#7D5328" strokeWidth="5" strokeLinecap="round" opacity="0.65" />
          </g>
        )}

        {variant === 'storefront' && (
          <g>
            {/* Sunlit facade & emerald awning */}
            <rect x="90" y="138" width="420" height="282" fill="#F7F4ED" stroke="#1A211E" strokeOpacity="0.12" />
            {/* Deep emerald awning band */}
            <path d="M74 176 L526 176 L510 222 L90 222 Z" fill="#0F4C45" fillOpacity="0.9" />
            <line x1="90" y1="214" x2="510" y2="214" stroke="#DFC7AB" strokeWidth="1.5" strokeOpacity="0.65" />
            {/* Arched teak entrance doors */}
            <path d="M242 420 L242 292 A58 58 0 0 1 358 292 L358 420 Z" fill="#E6EFEA" stroke="#8C5F34" strokeWidth="6" strokeOpacity="0.7" />
            <line x1="300" y1="234" x2="300" y2="420" stroke="#8C5F34" strokeWidth="3" strokeOpacity="0.6" />
            {/* Display windows */}
            <rect x="116" y="252" width="96" height="140" rx="4" fill="#E6EFEA" fillOpacity="0.75" stroke="#8C5F34" strokeWidth="3" strokeOpacity="0.55" />
            <rect x="388" y="252" width="96" height="140" rx="4" fill="#E6EFEA" fillOpacity="0.75" stroke="#8C5F34" strokeWidth="3" strokeOpacity="0.55" />
            {/* Terracotta planter silhouettes */}
            <path d="M196 420 L204 388 L230 388 L238 420 Z" fill="#B67653" fillOpacity="0.72" />
            <circle cx="217" cy="368" r="22" fill="#0F4C45" fillOpacity="0.34" />
            <path d="M362 420 L370 388 L396 388 L404 420 Z" fill="#B67653" fillOpacity="0.72" />
            <circle cx="383" cy="368" r="22" fill="#0F4C45" fillOpacity="0.34" />
            {/* Stone steps */}
            <rect x="64" y="420" width="472" height="16" fill="#DDD6C7" />
            <rect x="44" y="436" width="512" height="18" fill="#CFC7B6" />
          </g>
        )}

        {variant === 'shelving' && (
          <g>
            {/* Close-up geometric pharmacy bay grid */}
            <rect x="60" y="96" width="480" height="390" fill="#F8F5EE" stroke="#8C5F34" strokeOpacity="0.35" strokeWidth="2" />
            {[188, 286, 384].map((y) => (
              <line key={y} x1="60" y1={y} x2="540" y2={y} stroke="#8C5F34" strokeWidth="4" strokeOpacity="0.5" />
            ))}
            {[180, 300, 420].map((x) => (
              <line key={x} x1={x} y1="96" x2={x} y2="486" stroke="#8C5F34" strokeWidth="1.5" strokeOpacity="0.28" />
            ))}
            {/* Curated bottles & boxes */}
            <rect x="92" y="132" width="26" height="54" rx="4" fill="#9E6D3B" fillOpacity="0.42" />
            <rect x="128" y="142" width="22" height="44" rx="3" fill="#0F4C45" fillOpacity="0.35" />
            <rect x="206" y="128" width="66" height="58" rx="2" fill="#FFFFFF" stroke="#1A211E" strokeOpacity="0.14" />
            <rect x="330" y="136" width="24" height="50" rx="4" fill="#9E6D3B" fillOpacity="0.34" />
            <rect x="364" y="126" width="32" height="60" rx="4" fill="#0F4C45" fillOpacity="0.28" />
            <rect x="444" y="138" width="68" height="48" rx="2" fill="#E6EFEA" stroke="#0F4C45" strokeOpacity="0.22" />

            <rect x="86" y="232" width="68" height="52" rx="2" fill="#F5EDE2" stroke="#9E6D3B" strokeOpacity="0.28" />
            <rect x="210" y="226" width="28" height="58" rx="5" fill="#0F4C45" fillOpacity="0.42" />
            <rect x="248" y="238" width="24" height="46" rx="4" fill="#9E6D3B" fillOpacity="0.35" />
            <rect x="326" y="228" width="64" height="56" rx="2" fill="#FFFFFF" stroke="#1A211E" strokeOpacity="0.12" />
            <rect x="452" y="222" width="28" height="62" rx="5" fill="#9E6D3B" fillOpacity="0.45" />

            <rect x="96" y="330" width="58" height="52" rx="2" fill="#FFFFFF" stroke="#1A211E" strokeOpacity="0.12" />
            <rect x="208" y="334" width="62" height="48" rx="2" fill="#E6EFEA" stroke="#0F4C45" strokeOpacity="0.2" />
            <rect x="336" y="324" width="30" height="58" rx="5" fill="#0F4C45" fillOpacity="0.36" />
            <rect x="444" y="332" width="68" height="50" rx="2" fill="#F5EDE2" stroke="#9E6D3B" strokeOpacity="0.24" />
          </g>
        )}

        {variant === 'counter' && (
          <g>
            {/* Overhead apothecary desk composition */}
            <rect x="0" y="340" width="600" height="260" fill="#E6EFEA" fillOpacity="0.55" />
            {/* Kraft prescription envelope */}
            <g transform="rotate(-4 240 280)">
              <rect x="148" y="200" width="192" height="142" rx="4" fill="#E8D8C1" stroke="#9E6D3B" strokeOpacity="0.4" strokeWidth="1.5" />
              <line x1="148" y1="248" x2="340" y2="248" stroke="#9E6D3B" strokeOpacity="0.35" strokeDasharray="3 3" />
              <circle cx="244" cy="248" r="9" fill="#0F4C45" fillOpacity="0.82" />
            </g>
            {/* Steel tray + amber bottle */}
            <rect x="336" y="246" width="166" height="106" rx="14" fill="#F7F6F2" stroke="#1A211E" strokeOpacity="0.2" strokeWidth="1.5" />
            <circle cx="388" cy="298" r="24" fill="#9E6D3B" fillOpacity="0.4" />
            <circle cx="388" cy="298" r="10" fill="#1A211E" fillOpacity="0.35" />
            <rect x="434" y="274" width="44" height="50" rx="3" fill="#0F4C45" fillOpacity="0.32" />
            {/* Brass pen */}
            <line x1="158" y1="392" x2="344" y2="372" stroke="#9E6D3B" strokeWidth="5" strokeLinecap="round" opacity="0.72" />
          </g>
        )}
      </svg>

      {/* Subtle bottom plate caption overlay */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ivory/95 via-ivory/70 to-transparent px-5 pb-4 pt-12">
        <p className="font-mono text-[10px] uppercase tracking-ledger text-emerald-deep">
          {plateNumber} · Illustrative Placeholder
        </p>
        <p className="mt-0.5 font-editorial text-lg text-charcoal">{title}</p>
        <p className="mt-0.5 font-mono text-[10px] text-charcoal-muted">Replace: {replaceHint}</p>
      </div>
    </div>
  );
}
