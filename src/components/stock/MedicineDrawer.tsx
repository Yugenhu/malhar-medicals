import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  MessageCircle,
  Package,
  Send,
  Thermometer,
  X,
} from 'lucide-react';
import { formatInr } from '../../data/medicines';
import { useStoreData, type LivePublicMedicine } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';
import { supabase } from '../../lib/supabase';
import { StockStatusBadge } from '../ui/StatusBadge';
import { Link } from 'react-router-dom';

interface MedicineDrawerProps {
  item: LivePublicMedicine | null;
  onClose: () => void;
}

export function MedicineDrawer({ item, onClose }: MedicineDrawerProps) {
  const prefersReduced = useReducedMotion();
  const { store } = useStoreData();
  const { pushToast } = useToast();

  const [showEnquiry, setShowEnquiry] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (!item) return;
    setShowEnquiry(false);
    setSubmittedRef(null);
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

  const waDigits = store?.whatsapp_digits?.replace(/\D/g, '') ?? '';
  const storeName = store?.store_name ?? 'Malhar Medicals';
  const waMessage = item
    ? `Hello ${storeName}, could you please confirm availability and current batch MRP for: ${item.name} (${item.pack_size})?`
    : '';
  const waUrl = waDigits ? `https://wa.me/${waDigits}?text=${encodeURIComponent(waMessage)}` : null;

  const handleEnquiry = async (e: FormEvent) => {
    e.preventDefault();
    if (!item || !supabase) return;
    setSubmitting(true);
    try {
      const { data, error } = await supabase.rpc('malhar_submit_enquiry', {
        p_customer_name: name,
        p_contact_phone: phone,
        p_enquiry_type: 'availability_check',
        p_medicine_id: item.id,
        p_message: note.trim() || `Checking availability for ${item.name} (${item.pack_size}).`,
        p_consent_given: consent,
      });
      if (error) throw error;
      const ref = (data as { reference_code?: string })?.reference_code ?? 'SUBMITTED';
      setSubmittedRef(ref);
      pushToast('success', 'Enquiry sent to store desk', `Reference: ${ref}`);
      setName('');
      setPhone('');
      setNote('');
      setConsent(false);
    } catch (err) {
      pushToast('error', 'Could not send enquiry', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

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
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-full w-full max-w-md flex-col justify-between overflow-y-auto bg-ivory shadow-2xl"
          >
            <div className="p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4 border-b border-stone-line pb-5">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-ledger text-brass-deep">
                    {item.is_illustrative ? 'Illustrative Sample' : 'Store Catalogue'} ·{' '}
                    {item.shelf_code || item.sku}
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
                <StockStatusBadge status={item.stock_status} />
                {item.prescription_required ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-deep/25 bg-emerald-mist px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-emerald-ink">
                    <FileText className="h-3 w-3" />
                    {item.prescription_class.replace('_', ' ')} Required
                  </span>
                ) : (
                  <span className="rounded-full border border-stone-line bg-paper px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-charcoal-soft">
                    OTC Informational
                  </span>
                )}
              </div>

              <div className="mt-6 rounded-2xl border border-stone-line bg-paper p-5">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-charcoal-muted">
                    {item.is_illustrative ? 'Illustrative MRP' : 'Indicative Pack MRP'}
                  </span>
                  <span className="font-tabular font-mono text-2xl font-medium text-charcoal">
                    {formatInr(Number(item.mrp))}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-charcoal-muted">
                  Confirm actual batch MRP printed on the pack at the pharmacy counter.
                </p>
              </div>

              <dl className="mt-6 divide-y divide-stone-line text-sm">
                <div className="py-3.5">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                    Composition / Salt
                  </dt>
                  <dd className="mt-1 font-medium text-charcoal">{item.salt_composition}</dd>
                </div>
                <div className="py-3.5">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                    Brand / Manufacturer
                  </dt>
                  <dd className="mt-1 text-charcoal-soft">
                    {[item.brand_name, item.manufacturer].filter(Boolean).join(' · ') || '—'}
                  </dd>
                </div>
                <div className="flex items-start gap-2.5 py-3.5">
                  <Package className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep" />
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                      Pack Size &amp; Form
                    </dt>
                    <dd className="mt-0.5 text-charcoal-soft">
                      {item.pack_size} · {item.dosage_form}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 py-3.5">
                  <Thermometer className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep" />
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                      Storage Guidance
                    </dt>
                    <dd className="mt-0.5 text-charcoal-soft">{item.storage_requirements}</dd>
                  </div>
                </div>
              </dl>

              <div className="mt-5 rounded-xl border border-dashed border-brass-line bg-brass-soft/80 p-4 text-xs leading-relaxed text-brass-deep">
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>
                    {item.prescription_required
                      ? 'Informational only. Bring a valid prescription from a Registered Medical Practitioner to the store counter. Do not self-medicate.'
                      : 'Informational listing only — no automated medical or dosage advice is provided.'}
                  </p>
                </div>
              </div>

              {/* Voluntary Availability Enquiry Form */}
              {submittedRef ? (
                <div className="mt-5 rounded-2xl border border-emerald-deep/25 bg-emerald-mist p-4 text-xs text-emerald-ink">
                  <div className="flex items-center gap-2 font-medium">
                    <CheckCircle2 className="h-4 w-4" />
                    Enquiry logged · Ref {submittedRef}
                  </div>
                  <p className="mt-1">The store desk will review your availability request.</p>
                </div>
              ) : showEnquiry && supabase ? (
                <form onSubmit={handleEnquiry} className="mt-5 space-y-3 rounded-2xl border border-stone-line bg-paper p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-deep">
                    Ask Store Desk (No Prescription Needed Here)
                  </p>
                  <input
                    required
                    minLength={2}
                    placeholder="Your name *"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-stone-line bg-ivory px-3 py-2 text-xs text-charcoal"
                  />
                  <input
                    placeholder="Phone number (optional)"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-stone-line bg-ivory px-3 py-2 text-xs text-charcoal"
                  />
                  <textarea
                    rows={2}
                    placeholder="Quantity or question (do not share medical records)"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full rounded-xl border border-stone-line bg-ivory px-3 py-2 text-xs text-charcoal"
                  />
                  <label className="flex items-start gap-2 text-[11px] text-charcoal-muted">
                    <input
                      type="checkbox"
                      required
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 rounded border-stone-line text-emerald-deep"
                    />
                    <span>I consent to sharing this contact note solely to check medicine availability.</span>
                  </label>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-deep px-4 py-2 text-xs font-medium text-ivory hover:bg-emerald-ink disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {submitting ? 'Sending...' : 'Submit Availability Enquiry'}
                  </button>
                </form>
              ) : null}
            </div>

            <div className="space-y-2.5 border-t border-stone-line bg-paper p-5">
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-deep px-5 py-3 text-sm font-medium text-ivory transition-colors hover:bg-emerald-ink"
                >
                  <MessageCircle className="h-4 w-4" />
                  Confirm via WhatsApp
                </a>
              )}
              {supabase && !submittedRef && (
                <button
                  type="button"
                  onClick={() => setShowEnquiry((v) => !v)}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-deep/25 bg-emerald-mist px-5 py-2.5 text-xs font-medium text-emerald-ink hover:bg-emerald-deep hover:text-ivory"
                >
                  <Send className="h-3.5 w-3.5" />
                  {showEnquiry ? 'Hide Enquiry Form' : 'Send Availability Enquiry'}
                </button>
              )}
              {!waUrl && !supabase && (
                <Link
                  to="/contact"
                  onClick={onClose}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-deep px-5 py-3 text-sm font-medium text-ivory"
                >
                  Enquire via Contact Page
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
