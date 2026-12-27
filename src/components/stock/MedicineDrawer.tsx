import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  FileText,
  MessageCircle,
  Package,
  Thermometer,
  X,
} from 'lucide-react';
import { formatInr, type MedicineItem } from '../../data/medicines';
import { buildWhatsAppUrl, storeConfig } from '../../config/storeConfig';
import { StockStatusBadge } from '../ui/StatusBadge';
import { Link } from 'react-router-dom';

interface MedicineDrawerProps {
  item: MedicineItem | null;
  onClose: () => void;
}

export function MedicineDrawer({ item, onClose }: MedicineDrawerProps) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [item, onClose]);

  const enquiryMessage = item
    ? `Hello ${storeConfig.brand.name}, could you please confirm real availability and current batch MRP for: ${item.name} (${item.packSize})?`
    : '';
  const waUrl = item ? buildWhatsAppUrl(enquiryMessage) : null;

  return (
    <AnimatePresence>
      {item && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-medicine-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-charcoal/45 backdrop-blur-[2px]"
          />

          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { x: '100%' }}
            animate={prefersReduced ? { opacity: 1 } : { x: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-full w-full max-w-md flex-col justify-between overflow-y-auto bg-ivory shadow-2xl"
          >
            <div className="p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4 border-b border-stone-line pb-5">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-ledger text-brass-deep">
                    Illustrative Catalogue · Shelf {item.shelfCode}
                  </span>
                  <h2
                    id="drawer-medicine-title"
                    className="mt-2 font-editorial text-3xl leading-[1.1] text-charcoal"
                  >
                    {item.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close medicine details"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-stone-line bg-paper text-charcoal transition-colors hover:border-emerald-deep"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <StockStatusBadge status={item.stockStatus} />
                {item.prescriptionRequired ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-deep/25 bg-emerald-mist px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-emerald-ink">
                    <FileText className="h-3 w-3" />
                    Prescription Required
                  </span>
                ) : (
                  <span className="rounded-full border border-stone-line bg-paper px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-charcoal-soft">
                    Non-Rx Sample Entry
                  </span>
                )}
              </div>

              <div className="mt-6 rounded-2xl border border-stone-line bg-paper p-5">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-charcoal-muted">
                    Illustrative MRP
                  </span>
                  <span className="font-tabular font-mono text-2xl font-medium text-charcoal">
                    {formatInr(item.mrpInr)}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-charcoal-muted">
                  Sample price only. Confirm actual batch MRP printed on the pack at the counter.
                </p>
              </div>

              <dl className="mt-6 divide-y divide-stone-line text-sm">
                <div className="py-3.5">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                    Composition / Salt
                  </dt>
                  <dd className="mt-1 font-medium text-charcoal">{item.composition}</dd>
                </div>
                <div className="py-3.5">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                    Brand / Manufacturer
                  </dt>
                  <dd className="mt-1 text-charcoal-soft">{item.brand}</dd>
                </div>
                <div className="py-3.5">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                    Category &amp; Form
                  </dt>
                  <dd className="mt-1 text-charcoal-soft">
                    {item.category} · {item.form}
                  </dd>
                </div>
                <div className="flex items-start gap-2.5 py-3.5">
                  <Package className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep" />
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                      Pack Size
                    </dt>
                    <dd className="mt-0.5 text-charcoal-soft">{item.packSize}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 py-3.5">
                  <Thermometer className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep" />
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                      Storage Note
                    </dt>
                    <dd className="mt-0.5 text-charcoal-soft">{item.storageNote}</dd>
                  </div>
                </div>
              </dl>

              <div className="mt-6 rounded-xl border border-dashed border-brass-line bg-brass-soft/80 p-4 text-xs leading-relaxed text-brass-deep">
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>
                    {item.prescriptionRequired
                      ? 'Bring or share a valid prescription from a Registered Medical Practitioner before dispensing.'
                      : 'Illustrative sample listing only. Always check dosage instructions and allergies with a pharmacist or doctor.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-stone-line bg-paper p-6">
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-deep px-5 py-3.5 text-sm font-medium text-ivory transition-colors hover:bg-emerald-ink"
                >
                  <MessageCircle className="h-4 w-4" />
                  Confirm Availability on WhatsApp
                </a>
              ) : (
                <Link
                  to="/contact"
                  onClick={onClose}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-deep px-5 py-3.5 text-sm font-medium text-ivory transition-colors hover:bg-emerald-ink"
                >
                  <MessageCircle className="h-4 w-4" />
                  Enquire via Store Contact Page
                </Link>
              )}
              {!waUrl && (
                <p className="mt-2.5 text-center font-mono text-[10px] text-charcoal-muted">
                  WhatsApp number is currently a placeholder in storeConfig.ts
                </p>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
