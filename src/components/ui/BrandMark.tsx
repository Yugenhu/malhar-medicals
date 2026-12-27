interface BrandMarkProps {
  className?: string;
  inverted?: boolean;
}

/**
 * Custom geometric apothecary emblem:
 * Minimal architectural mortar silhouette intersected by an apothecary cross
 * inside a double-hairline botanical seal.
 */
export function BrandMark({ className = 'h-9 w-9', inverted = false }: BrandMarkProps) {
  const stroke = inverted ? '#F8F6F1' : '#0F4C45';
  const accent = inverted ? '#DFC7AB' : '#9E6D3B';

  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="40" height="40" rx="10" stroke={stroke} strokeWidth="1.25" />
      <rect x="6" y="6" width="32" height="32" rx="7" stroke={accent} strokeWidth="0.75" strokeDasharray="2 2" opacity="0.85" />
      <path d="M22 13V31" stroke={stroke} strokeWidth="2.1" strokeLinecap="round" />
      <path d="M13 22H31" stroke={stroke} strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="22" cy="22" r="2.25" fill={inverted ? '#0F4C45' : '#F8F6F1'} stroke={accent} strokeWidth="1.25" />
    </svg>
  );
}
