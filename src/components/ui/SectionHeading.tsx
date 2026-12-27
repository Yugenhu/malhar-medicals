import type { ReactNode } from 'react';
import { SectionEyebrow } from './Reveal';

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  action?: ReactNode;
  dark?: boolean;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  dark = false,
}: SectionHeadingProps) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <SectionEyebrow dark={dark}>{eyebrow}</SectionEyebrow>
        <h2
          className={`mt-4 font-editorial text-3xl leading-[1.08] tracking-editorial sm:text-4xl lg:text-[2.85rem] ${
            dark ? 'text-ivory' : 'text-charcoal'
          }`}
        >
          {title}
        </h2>
        {description && (
          <p
            className={`mt-4 max-w-xl text-base leading-relaxed ${
              dark ? 'text-ivory/75' : 'text-charcoal-muted'
            }`}
          >
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
