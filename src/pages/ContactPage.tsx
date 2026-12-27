import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { getIndicativeOpenStatus, storeConfig } from '../config/storeConfig';
import { useStoreData } from '../context/StoreDataContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabase';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { Reveal, SectionEyebrow } from '../components/ui/Reveal';
import { VerificationBadge } from '../components/ui/StatusBadge';
import { MagneticWrap } from '../components/ui/MagneticButton';
import { MapPlaceholder } from '../components/contact/MapPlaceholder';

export function ContactPage() {
  const { store } = useStoreData();
  const { pushToast } = useToast();
  const brandName = store?.store_name ?? storeConfig.brand.name;

  useDocumentMeta(
    `Contact & Directions — ${brandName}`,
    'Store address, business hours, Call and WhatsApp actions, directions, and availability enquiry form.'
  );

  const openStatus = getIndicativeOpenStatus();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState<'availability_check' | 'refill_enquiry' | 'hours_directions' | 'general'>('availability_check');
  const [note, setNote] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const phoneE164 = store?.phone_e164?.trim() ?? '';
  const waDigits = store?.whatsapp_digits?.replace(/\D/g, '') ?? '';
  const waUrl = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(`Hello ${brandName}, I would like to enquire about medicine availability / store hours.`)}`
    : null;
  const hours = store?.business_hours?.length ? store.business_hours : storeConfig.hours.schedule;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      pushToast('error', 'Backend unavailable', 'Supabase connection is not configured.');
      return;
    }
    setSubmitting(true);
    try {
      const { data, error } = await supabase.rpc('malhar_submit_enquiry', {
        p_customer_name: name,
        p_contact_phone: phone,
        p_enquiry_type: topic,
        p_medicine_id: null,
        p_message: note,
        p_consent_given: consent,
      });
      if (error) throw error;
      const ref = (data as { reference_code?: string })?.reference_code ?? 'MLR-NEW';
      setSubmittedRef(ref);
      setName('');
      setPhone('');
      setNote('');
      setConsent(false);
      pushToast('success', 'Enquiry submitted', `Reference code: ${ref}`);
    } catch (err) {
      pushToast('error', 'Submission failed', err instanceof Error ? err.message : 'Please check your input.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="border-b border-stone-line arch-grid">
        <div className="mx-auto max-w-7xl px-5 pb-14 pt-14 sm:px-8 lg:pt-20">
          <SectionEyebrow>Contact &amp; Directions</SectionEyebrow>
          <div className="mt-5 grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <h1 className="font-editorial text-4xl leading-[1.05] tracking-editorial text-charcoal sm:text-5xl lg:text-[3.5rem]">
                Reach the counter{' '}
                <span className="italic font-light text-emerald-deep">before you step out.</span>
              </h1>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <div className="inline-flex items-center gap-2 rounded-full border border-stone-line bg-paper px-4 py-2 text-xs shadow-card">
                <span className={`h-2 w-2 rounded-full ${openStatus.isOpen ? 'bg-emerald-deep' : 'bg-brass'}`} />
                <span className="font-medium text-charcoal">{openStatus.label}</span>
              </div>
              <p className="mt-2 font-mono text-[10px] text-charcoal-muted">{openStatus.timeNote}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <Reveal>
              <div className="rounded-3xl border border-stone-line bg-paper p-6 shadow-card sm:p-8">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-ledger text-emerald-deep">
                    Direct Contact
                  </span>
                  <VerificationBadge status={store?.verification_status ?? 'placeholder'} compact />
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  <MagneticWrap className="w-full" strength={0.14}>
                    {phoneE164 ? (
                      <a
                        href={`tel:${phoneE164}`}
                        className="flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-emerald-deep px-4 text-xs font-medium text-ivory hover:bg-emerald-ink sm:text-sm"
                      >
                        <Phone className="h-4 w-4 shrink-0" />
                        Call Pharmacy
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 whitespace-nowrap rounded-full border border-dashed border-brass-line bg-brass-soft px-4 text-xs font-medium text-brass-deep"
                      >
                        <Phone className="h-4 w-4 shrink-0" />
                        Call (Set in /admin)
                      </button>
                    )}
                  </MagneticWrap>

                  <MagneticWrap className="w-full" strength={0.14}>
                    {waUrl ? (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-emerald-deep bg-emerald-mist px-4 text-xs font-medium text-emerald-ink hover:bg-emerald-deep hover:text-ivory sm:text-sm"
                      >
                        <MessageCircle className="h-4 w-4 shrink-0" />
                        WhatsApp Desk
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 whitespace-nowrap rounded-full border border-dashed border-brass-line bg-paper px-4 text-xs font-medium text-brass-deep"
                      >
                        <MessageCircle className="h-4 w-4 shrink-0" />
                        WhatsApp (Set in /admin)
                      </button>
                    )}
                  </MagneticWrap>
                </div>

                <div className="mt-7 space-y-5 border-t border-stone-line pt-6 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep" />
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                        Store Address
                      </span>
                      <p className="mt-1 leading-relaxed text-charcoal">
                        {store?.address_line1 ?? storeConfig.contact.addressLine1}
                        <br />
                        {store?.address_line2 ?? storeConfig.contact.addressLine2}
                        <br />
                        {store?.city_state_pin ?? storeConfig.contact.cityStatePin}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep" />
                    <p className="font-mono text-xs text-charcoal">
                      {store?.phone_display ?? storeConfig.contact.phoneDisplay}
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep" />
                    <p className="font-mono text-xs text-charcoal">
                      {store?.email_display ?? storeConfig.contact.emailDisplay}
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="rounded-3xl border border-stone-line bg-cream/70 p-6 sm:p-7">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-ledger text-emerald-deep">
                  <Clock className="h-3.5 w-3.5" />
                  Business Hours · IST (UTC+5:30)
                </div>
                <ul className="mt-4 divide-y divide-stone-line text-sm">
                  {hours.map((row) => (
                    <li key={row.days} className="flex items-baseline justify-between gap-4 py-3">
                      <span className="font-medium text-charcoal">{row.days}</span>
                      <span className="shrink-0 font-mono text-xs text-charcoal-soft">{row.display}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          <div className="space-y-8 lg:col-span-7">
            <Reveal>
              <MapPlaceholder />
            </Reveal>

            <Reveal delay={0.1}>
              <div className="rounded-3xl border border-stone-line bg-paper p-6 shadow-card sm:p-8">
                <span className="font-mono text-[10px] uppercase tracking-ledger text-emerald-deep">
                  Live Store Enquiry
                </span>
                <h2 className="mt-1 font-editorial text-2xl text-charcoal sm:text-3xl">
                  Send an availability enquiry
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-charcoal-muted">
                  Saved directly to the store&apos;s protected enquiry inbox. Please do not upload
                  prescriptions or sensitive medical records here.
                </p>

                {submittedRef ? (
                  <div className="mt-6 rounded-2xl border border-emerald-deep/25 bg-emerald-mist p-6 text-emerald-ink">
                    <div className="flex items-center gap-2 font-medium">
                      <CheckCircle2 className="h-5 w-5" />
                      Enquiry Received — {submittedRef}
                    </div>
                    <p className="mt-2 text-sm">
                      Thank you! Keep your reference code handy when calling or visiting the counter.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmittedRef(null)}
                      className="mt-4 rounded-full bg-emerald-deep px-4 py-2 text-xs font-medium text-ivory"
                    >
                      Send Another Enquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="enq-name" className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                          Your Name *
                        </label>
                        <input
                          id="enq-name"
                          required
                          minLength={2}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full rounded-xl border border-stone-line bg-ivory px-4 py-2.5 text-sm text-charcoal"
                        />
                      </div>
                      <div>
                        <label htmlFor="enq-phone" className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                          Phone (Optional)
                        </label>
                        <input
                          id="enq-phone"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 ..."
                          className="w-full rounded-xl border border-stone-line bg-ivory px-4 py-2.5 text-sm text-charcoal"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="enq-type" className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                        Enquiry Type
                      </label>
                      <select
                        id="enq-type"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value as typeof topic)}
                        className="w-full rounded-xl border border-stone-line bg-ivory px-4 py-2.5 text-sm text-charcoal"
                      >
                        <option value="availability_check">Medicine availability check</option>
                        <option value="refill_enquiry">Monthly refill coordination</option>
                        <option value="hours_directions">Store hours &amp; directions</option>
                        <option value="general">General question</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="enq-msg" className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                        Message *
                      </label>
                      <textarea
                        id="enq-msg"
                        required
                        minLength={4}
                        maxLength={1200}
                        rows={3}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="List medicine name/strength or store question..."
                        className="w-full rounded-xl border border-stone-line bg-ivory px-4 py-2.5 text-sm text-charcoal"
                      />
                    </div>

                    <label className="flex items-start gap-2.5 text-xs text-charcoal-muted">
                      <input
                        type="checkbox"
                        required
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        className="mt-0.5 rounded border-stone-line text-emerald-deep"
                      />
                      <span>
                        I consent to submitting this enquiry so the store desk can respond regarding
                        availability or timings. (No sensitive health records attached.)
                      </span>
                    </label>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 rounded-full bg-emerald-deep px-6 py-3 text-sm font-medium text-ivory transition-colors hover:bg-emerald-ink disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" />
                      {submitting ? 'Submitting...' : 'Submit Enquiry'}
                    </button>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
