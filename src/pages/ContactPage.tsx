import { useState, type FormEvent } from 'react';
import {
  Check,
  Clock,
  Copy,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  getIndicativeOpenStatus,
  storeConfig,
} from '../config/storeConfig';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { Reveal, SectionEyebrow } from '../components/ui/Reveal';
import { VerificationBadge } from '../components/ui/StatusBadge';
import { MagneticWrap } from '../components/ui/MagneticButton';
import { MapPlaceholder } from '../components/contact/MapPlaceholder';

export function ContactPage() {
  useDocumentMeta(
    `Contact & Hours — ${storeConfig.brand.name}`,
    'Store address, business hours, call and WhatsApp enquiry links, and directions for our independent neighbourhood pharmacy.'
  );

  const openStatus = getIndicativeOpenStatus();
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('Medicine availability check');
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [draftReady, setDraftReady] = useState(false);

  const hasPhone = Boolean(storeConfig.contact.phoneHref.trim());
  const defaultWaUrl = buildWhatsAppUrl(
    `Hello ${storeConfig.brand.name}, I would like to enquire about medicine availability / store hours.`
  );

  const composedMessage = `Hello ${storeConfig.brand.name},\nName: ${name.trim() || '[Your Name]'}\nEnquiry: ${topic}\nDetails: ${note.trim() || '[List medicine name & strength if applicable]'}`;
  const customWaUrl = buildWhatsAppUrl(composedMessage);

  const handleCompose = (e: FormEvent) => {
    e.preventDefault();
    setDraftReady(true);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      {/* Header */}
      <section className="border-b border-stone-line arch-grid">
        <div className="mx-auto max-w-7xl px-5 pb-14 pt-14 sm:px-8 lg:pb-18 lg:pt-20">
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
                <span
                  className={`h-2 w-2 rounded-full ${
                    openStatus.isOpen ? 'bg-emerald-deep' : 'bg-brass'
                  }`}
                  aria-hidden="true"
                />
                <span className="font-medium text-charcoal">{openStatus.label}</span>
              </div>
              <p className="mt-2 font-mono text-[10px] text-charcoal-muted">
                {openStatus.timeNote}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Split Layout */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left: Direct Contact Details & Buttons */}
          <div className="space-y-6 lg:col-span-5">
            <Reveal>
              <div className="rounded-3xl border border-stone-line bg-paper p-6 shadow-card sm:p-8">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-ledger text-emerald-deep">
                    Direct Contact
                  </span>
                  <VerificationBadge status={storeConfig.contact.verification} compact />
                </div>

                {/* Primary Call + WhatsApp actions */}
                <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  <MagneticWrap className="w-full" strength={0.14}>
                    {hasPhone ? (
                      <a
                        href={`tel:${storeConfig.contact.phoneHref}`}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-deep px-5 py-3.5 text-sm font-medium text-ivory transition-colors hover:bg-emerald-ink"
                      >
                        <Phone className="h-4 w-4" />
                        Call Pharmacy
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        title="Add phoneHref in src/config/storeConfig.ts to activate"
                        className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full border border-dashed border-brass-line bg-brass-soft px-5 py-3.5 text-sm font-medium text-brass-deep"
                      >
                        <Phone className="h-4 w-4" />
                        Call (Set Number)
                      </button>
                    )}
                  </MagneticWrap>

                  <MagneticWrap className="w-full" strength={0.14}>
                    {defaultWaUrl ? (
                      <a
                        href={defaultWaUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-deep bg-emerald-mist px-5 py-3.5 text-sm font-medium text-emerald-ink transition-colors hover:bg-emerald-deep hover:text-ivory"
                      >
                        <MessageCircle className="h-4 w-4" />
                        WhatsApp Desk
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        title="Add whatsappDigits in src/config/storeConfig.ts to activate"
                        className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full border border-dashed border-brass-line bg-paper px-5 py-3.5 text-sm font-medium text-brass-deep"
                      >
                        <MessageCircle className="h-4 w-4" />
                        WhatsApp (Set No.)
                      </button>
                    )}
                  </MagneticWrap>
                </div>

                {!hasPhone && !defaultWaUrl && (
                  <p className="mt-3 text-center font-mono text-[10px] leading-relaxed text-charcoal-muted">
                    Update <code className="text-charcoal">contact.phoneHref</code> and{' '}
                    <code className="text-charcoal">contact.whatsappDigits</code> in{' '}
                    <code className="text-charcoal">storeConfig.ts</code> to enable live dialing.
                  </p>
                )}

                <div className="mt-7 space-y-5 border-t border-stone-line pt-6 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep" />
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                        Store Address
                      </span>
                      <p className="mt-1 leading-relaxed text-charcoal">
                        {storeConfig.contact.addressLine1}
                        <br />
                        {storeConfig.contact.addressLine2}
                        <br />
                        {storeConfig.contact.locality}
                        <br />
                        {storeConfig.contact.cityStatePin}
                      </p>
                      <p className="mt-2 text-xs text-charcoal-muted">
                        {storeConfig.contact.parkingNote}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep" />
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                        Phone &amp; WhatsApp
                      </span>
                      <p className="mt-1 font-mono text-xs text-charcoal">
                        {storeConfig.contact.phoneDisplay}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep" />
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                        Email
                      </span>
                      <p className="mt-1 font-mono text-xs text-charcoal">
                        {storeConfig.contact.emailDisplay}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="rounded-3xl border border-stone-line bg-cream/70 p-6 sm:p-7">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-ledger text-emerald-deep">
                  <Clock className="h-3.5 w-3.5" />
                  Business Hours · {storeConfig.hours.timezone}
                </div>
                <ul className="mt-4 divide-y divide-stone-line text-sm">
                  {storeConfig.hours.schedule.map((row) => (
                    <li key={row.days} className="flex items-baseline justify-between gap-4 py-3">
                      <div>
                        <span className="block font-medium text-charcoal">{row.days}</span>
                        {row.note && (
                          <span className="block text-[11px] text-charcoal-muted">{row.note}</span>
                        )}
                      </div>
                      <span className="shrink-0 font-mono text-xs text-charcoal-soft">
                        {row.display}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs leading-relaxed text-charcoal-muted">
                  {storeConfig.hours.note}
                </p>
              </div>
            </Reveal>
          </div>

          {/* Right: Map Placeholder + Frontend-Only Enquiry Composer */}
          <div className="space-y-8 lg:col-span-7">
            <Reveal>
              <MapPlaceholder />
            </Reveal>

            <Reveal delay={0.1}>
              <div className="rounded-3xl border border-stone-line bg-paper p-6 shadow-card sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-ledger text-brass-deep">
                      Frontend-Only Helper
                    </span>
                    <h2 className="mt-1 font-editorial text-2xl text-charcoal sm:text-3xl">
                      Prepare an enquiry message
                    </h2>
                  </div>
                  <span className="rounded-full border border-stone-line bg-ivory px-3 py-1 font-mono text-[10px] text-charcoal-muted">
                    No backend submission
                  </span>
                </div>
                <p className="mt-2 text-sm text-charcoal-muted">
                  Draft a polite message with your medicine list, then copy it or send via WhatsApp
                  once your store number is configured.
                </p>

                <form onSubmit={handleCompose} className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enquiry-name"
                        className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted"
                      >
                        Your Name
                      </label>
                      <input
                        id="enquiry-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Optional"
                        className="w-full rounded-xl border border-stone-line bg-ivory px-4 py-2.5 text-sm text-charcoal focus:border-emerald-deep focus:outline-none focus:ring-2 focus:ring-emerald-deep/15"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="enquiry-topic"
                        className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted"
                      >
                        Enquiry Type
                      </label>
                      <select
                        id="enquiry-topic"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        className="w-full rounded-xl border border-stone-line bg-ivory px-4 py-2.5 text-sm text-charcoal focus:border-emerald-deep focus:outline-none"
                      >
                        <option>Medicine availability check</option>
                        <option>Monthly chronic-care refill</option>
                        <option>Store hours &amp; directions</option>
                        <option>Cold-chain / insulin enquiry</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-note"
                      className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted"
                    >
                      Message Note
                    </label>
                    <textarea
                      id="enquiry-note"
                      rows={3}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Example: Paracetamol 650 mg (1 strip) and asking if store is open this Sunday afternoon."
                      className="w-full rounded-xl border border-stone-line bg-ivory px-4 py-2.5 text-sm text-charcoal focus:border-emerald-deep focus:outline-none focus:ring-2 focus:ring-emerald-deep/15"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-emerald-deep px-6 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-emerald-ink"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Preview Message Draft
                    </button>
                    {customWaUrl && (
                      <a
                        href={customWaUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-emerald-deep bg-emerald-mist px-5 py-2.5 text-sm font-medium text-emerald-ink hover:bg-emerald-deep hover:text-ivory"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Open in WhatsApp
                      </a>
                    )}
                  </div>
                </form>

                {draftReady && (
                  <div className="mt-6 rounded-2xl border border-stone-line bg-ivory p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-deep">
                        Prepared Draft (Local Browser Only)
                      </span>
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex items-center gap-1.5 rounded-full border border-stone-line bg-paper px-3 py-1 text-xs font-medium text-charcoal hover:border-emerald-deep"
                      >
                        {copied ? <Check className="h-3.5 w-3.5 text-emerald-deep" /> : <Copy className="h-3.5 w-3.5" />}
                        {copied ? 'Copied' : 'Copy text'}
                      </button>
                    </div>
                    <pre className="mt-2.5 whitespace-pre-wrap font-mono text-xs leading-relaxed text-charcoal-soft">
                      {composedMessage}
                    </pre>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
