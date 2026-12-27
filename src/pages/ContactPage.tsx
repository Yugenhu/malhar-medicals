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
import { useLocale } from '../context/LocaleContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabase';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { Reveal, SectionEyebrow } from '../components/ui/Reveal';
import { VerificationBadge } from '../components/ui/StatusBadge';
import { MagneticWrap } from '../components/ui/MagneticButton';
import { MapPlaceholder } from '../components/contact/MapPlaceholder';

export function ContactPage() {
  const { store, isPreviewMode, loading } = useStoreData();
  const { locale, t } = useLocale();
  const { pushToast } = useToast();
  const brandName = store
    ? locale === 'hi' && store.store_name_hi
      ? store.store_name_hi
      : store.store_name
    : 'Malhar Medicals';

  useDocumentMeta(
    `${t('nav.contact')} — ${brandName}`,
    'Store address, business hours, enquiry desk, and directions.'
  );

  const hours = store?.business_hours?.length ? store.business_hours : storeConfig.hours.schedule;
  const openStatus = getIndicativeOpenStatus(hours);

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
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(`Hello ${store?.store_name ?? 'Malhar Medicals'}, I would like to enquire about medicine availability.`)}`
    : null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || submitting) return;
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
      const ref = (data as { reference_code?: string })?.reference_code ?? 'MLR-OK';
      setSubmittedRef(ref);
      setName('');
      setPhone('');
      setNote('');
      setConsent(false);
      pushToast('success', t('contact.successTitle'), ref);
    } catch (err) {
      pushToast('error', t('common.offlineTitle'), err instanceof Error ? err.message : undefined);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="border-b border-stone-line arch-grid">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-12 sm:px-8 lg:pt-16">
          <SectionEyebrow>{t('contact.eyebrow')}</SectionEyebrow>
          <div className="mt-4 grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <h1 className="font-editorial text-4xl leading-[1.05] tracking-editorial text-charcoal sm:text-5xl lg:text-[3.5rem]">
                {t('contact.titleMain')}{' '}
                <span className="italic font-light text-emerald-deep">{t('contact.titleItalic')}</span>
              </h1>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              {/* Never show real "Open Now" status while loading or on fictional/preview hours */}
              <div className="inline-flex items-center gap-2 rounded-full border border-stone-line bg-paper px-4 py-2 text-xs shadow-card">
                <span
                  className={`h-2 w-2 rounded-full ${
                    loading || isPreviewMode ? 'bg-brass' : openStatus.isOpen ? 'bg-emerald-deep' : 'bg-charcoal-muted'
                  }`}
                />
                <span className="font-medium text-charcoal">
                  {loading || isPreviewMode
                    ? t('contact.hoursPreviewPill')
                    : openStatus.isOpen
                      ? t('contact.hoursOpenPill')
                      : t('contact.hoursClosedPill')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-stone-line bg-paper p-2 shadow-card">
              <img
                src="/images/storefront-exterior.webp"
                alt={`${brandName} exterior storefront`}
                loading="lazy"
                className="aspect-[3/2] w-full rounded-2xl object-cover"
              />
            </div>

            <Reveal>
              <div className="rounded-3xl border border-stone-line bg-paper p-6 shadow-card sm:p-7">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-ledger text-emerald-deep">
                    {t('contact.directLabel')}
                  </span>
                  <VerificationBadge status={store?.verification_status ?? 'placeholder'} compact />
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  <MagneticWrap className="w-full" strength={0.14}>
                    {phoneE164 ? (
                      <a
                        href={`tel:${phoneE164}`}
                        className="flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-emerald-deep px-4 text-xs font-medium text-ivory hover:bg-emerald-ink sm:text-sm"
                      >
                        <Phone className="h-4 w-4 shrink-0" />
                        {t('contact.callBtn')}
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 whitespace-nowrap rounded-full border border-dashed border-brass-line bg-brass-soft px-4 text-xs font-medium text-brass-deep"
                      >
                        <Phone className="h-4 w-4 shrink-0" />
                        {t('contact.callDisabled')}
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
                        {t('contact.whatsappBtn')}
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 whitespace-nowrap rounded-full border border-dashed border-brass-line bg-paper px-4 text-xs font-medium text-brass-deep"
                      >
                        <MessageCircle className="h-4 w-4 shrink-0" />
                        {t('contact.whatsappDisabled')}
                      </button>
                    )}
                  </MagneticWrap>
                </div>

                {!phoneE164 && !waUrl && (
                  <p className="mt-3 text-center text-[11px] leading-relaxed text-charcoal-muted">
                    {t('contact.previewContactNote')}
                  </p>
                )}

                <div className="mt-6 space-y-4 border-t border-stone-line pt-5 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep" />
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                        {t('contact.addressLabel')}
                      </span>
                      <p className="mt-1 leading-relaxed text-charcoal">
                        {store?.address_line1 ?? storeConfig.contact.addressLine1}
                        <br />
                        {store?.address_line2 ?? storeConfig.contact.addressLine2},{' '}
                        {store?.locality ?? storeConfig.contact.locality}
                        <br />
                        {store?.city_state_pin ?? storeConfig.contact.cityStatePin}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep" />
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                        {t('contact.phoneLabel')}
                      </span>
                      <p className="mt-0.5 font-mono text-xs text-charcoal">
                        {store?.phone_display ?? storeConfig.contact.phoneDisplay}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep" />
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                        {t('contact.emailLabel')}
                      </span>
                      <p className="mt-0.5 font-mono text-xs text-charcoal">
                        {store?.email_display ?? storeConfig.contact.emailDisplay}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.06}>
              <div className="rounded-3xl border border-stone-line bg-cream/70 p-6">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-ledger text-emerald-deep">
                  <Clock className="h-3.5 w-3.5" />
                  {t('contact.hoursHeading')}
                </div>
                <ul className="mt-4 divide-y divide-stone-line text-sm">
                  {hours.map((row) => (
                    <li key={row.days} className="flex items-baseline justify-between gap-4 py-3">
                      <span className="font-medium text-charcoal">
                        {locale === 'hi' && row.days_hi ? row.days_hi : row.days}
                      </span>
                      <span className="shrink-0 font-mono text-xs text-charcoal-soft">{row.display}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-charcoal-muted">{t('contact.hoursNote')}</p>
              </div>
            </Reveal>
          </div>

          <div className="space-y-8 lg:col-span-7">
            <Reveal>
              <MapPlaceholder />
            </Reveal>

            <Reveal delay={0.08}>
              <div className="rounded-3xl border border-stone-line bg-paper p-6 shadow-card sm:p-8">
                <span className="font-mono text-[10px] uppercase tracking-ledger text-emerald-deep">
                  {t('contact.formEyebrow')}
                </span>
                <h2 className="mt-1 font-editorial text-2xl text-charcoal sm:text-3xl">
                  {t('contact.formHeading')}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-charcoal-muted">
                  {t('contact.formIntro')}
                </p>

                {submittedRef ? (
                  <div className="mt-6 rounded-2xl border border-emerald-deep/25 bg-emerald-mist p-6 text-emerald-ink">
                    <div className="flex items-center gap-2 font-medium">
                      <CheckCircle2 className="h-5 w-5" />
                      {t('contact.successTitle')} — {submittedRef}
                    </div>
                    <p className="mt-2 text-sm">{t('contact.successBody')}</p>
                    <button
                      type="button"
                      onClick={() => setSubmittedRef(null)}
                      className="mt-4 rounded-full bg-emerald-deep px-4 py-2 text-xs font-medium text-ivory"
                    >
                      {t('contact.sendAnother')}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="enq-name" className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                          {t('contact.labelName')}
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
                          {t('contact.labelPhone')}
                        </label>
                        <input
                          id="enq-phone"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 …"
                          className="w-full rounded-xl border border-stone-line bg-ivory px-4 py-2.5 text-sm text-charcoal"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="enq-type" className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                        {t('contact.labelType')}
                      </label>
                      <select
                        id="enq-type"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value as typeof topic)}
                        className="w-full rounded-xl border border-stone-line bg-ivory px-4 py-2.5 text-sm text-charcoal"
                      >
                        <option value="availability_check">{t('contact.typeAvailability')}</option>
                        <option value="refill_enquiry">{t('contact.typeRefill')}</option>
                        <option value="hours_directions">{t('contact.typeHours')}</option>
                        <option value="general">{t('contact.typeGeneral')}</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="enq-msg" className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                        {t('contact.labelMessage')}
                      </label>
                      <textarea
                        id="enq-msg"
                        required
                        minLength={4}
                        maxLength={1200}
                        rows={3}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder={t('contact.msgPlaceholder')}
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
                      <span>{t('contact.consent')}</span>
                    </label>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 rounded-full bg-emerald-deep px-6 py-3 text-sm font-medium text-ivory transition-colors hover:bg-emerald-ink disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" />
                      {submitting ? t('contact.submitting') : t('contact.submit')}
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
