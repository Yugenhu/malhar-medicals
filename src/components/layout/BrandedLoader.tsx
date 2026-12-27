import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BrandMark } from '../ui/BrandMark';

/**
 * Refined, ultra-brief branded reveal shown only once per browser session.
 * Never blocks interaction or slows down repeat visits / reduced motion users.
 */
export function BrandedLoader() {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (prefersReduced) return false;
    try {
      return sessionStorage.getItem('malhar-intro-seen') !== '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return;
    try {
      sessionStorage.setItem('malhar-intro-seen', '1');
    } catch {
      // ignore
    }
    const timer = window.setTimeout(() => setVisible(false), 620);
    return () => window.clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-emerald-deep text-ivory"
          aria-hidden="true"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-3"
          >
            <BrandMark inverted className="h-12 w-12" />
            <span className="font-editorial text-2xl tracking-editorial">Malhar Medicals</span>
            <span className="font-mono text-[10px] uppercase tracking-ledger text-brass-line">
              Independent Pharmacy
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
