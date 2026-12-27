import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

export function Reveal({ children, delay = 0, y = 20, className = '' }: RevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Smooth staggered headline line reveal */
export function StaggerHeadline({
  lines,
  className = '',
}: {
  lines: Array<{ text: string; italic?: boolean; accent?: boolean }>;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <h1 className={className}>
      {lines.map((line, idx) => (
        <span key={idx} className="block overflow-hidden pb-1">
          {prefersReduced ? (
            <span
              className={`block ${line.italic ? 'italic font-light' : ''} ${
                line.accent ? 'text-emerald-deep' : ''
              }`}
            >
              {line.text}
            </span>
          ) : (
            <motion.span
              initial={{ y: '108%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{
                duration: 0.85,
                delay: 0.08 + idx * 0.11,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`block ${line.italic ? 'italic font-light' : ''} ${
                line.accent ? 'text-emerald-deep' : ''
              }`}
            >
              {line.text}
            </motion.span>
          )}
        </span>
      ))}
    </h1>
  );
}

export function HairlineRule({ className = '' }: { className?: string }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={`h-px w-full bg-stone-line ${className}`} />;
  }

  return (
    <motion.div
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformOrigin: 'left center' }}
      className={`h-px w-full bg-stone-line ${className}`}
    />
  );
}

export function SectionEyebrow({
  children,
  dark = false,
}: {
  children: ReactNode;
  dark?: boolean;
}) {
  return (
    <div
      className={`inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-ledger ${
        dark ? 'text-brass-line' : 'text-brass-deep'
      }`}
    >
      <span className={`h-px w-7 ${dark ? 'bg-brass-line/70' : 'bg-brass'}`} aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
