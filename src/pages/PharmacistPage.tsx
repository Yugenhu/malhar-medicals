import { AlertTriangle, Building2, FileBadge2, Printer, ShieldAlert, UserCheck } from 'lucide-react';
import { useStoreData } from '../context/StoreDataContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { Reveal, SectionEyebrow } from '../components/ui/Reveal';
import { VerificationBadge } from '../components/ui/StatusBadge';

function mapStatus(s: string): 'verified' | 'placeholder' {
  return s === 'verified' ? 'verified' : 'placeholder';
}

export function PharmacistPage() {
  const { store, pharmacists, licences } = useStoreData();
  const brandName = store?.store_name ?? 'Malhar Medicals';

  useDocumentMeta(
    `Pharmacist & Licences — ${brandName}`,
    'Compliance register for registered pharmacist credentials, Form 20/21/20B-21B drug licences, GSTIN, and regulatory disclosures.'
  );

  const drugLicences = licences.filter((l) => l.category === 'drug_licence');
  const businessLicences = licences.filter((l) => l.category !== 'drug_licence');

  const totalCount = pharmacists.length + licences.length;
  const verifiedCount =
    pharmacists.filter((p) => p.verification_status === 'verified').length +
    licences.filter((l) => l.verification_status === 'verified').length;

  return (
    <>
      <section className="border-b border-stone-line arch-grid">
        <div className="mx-auto max-w-7xl px-5 pb-14 pt-14 sm:px-8 lg:pt-20">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <SectionEyebrow>Compliance &amp; Regulatory Register</SectionEyebrow>
              <h1 className="mt-5 font-editorial text-4xl leading-[1.05] tracking-editorial text-charcoal sm:text-5xl lg:text-[3.5rem]">
                Pharmacist &amp; drug licence{' '}
                <span className="italic font-light text-emerald-deep">transparency.</span>
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-charcoal-soft sm:text-base">
                Every record below is loaded directly from Supabase. No licence numbers or council
                registrations are fabricated, and uploading a document does not automatically mark
                it government-verified.
              </p>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-stone-line bg-paper px-5 py-2.5 text-sm font-medium text-charcoal shadow-card hover:border-emerald-deep hover:text-emerald-deep"
            >
              <Printer className="h-4 w-4" />
              Print Register Sheet
            </button>
          </div>

          <div className="mt-10 grid gap-4 rounded-2xl border border-stone-line bg-paper p-5 sm:grid-cols-3 sm:p-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-ledger text-charcoal-muted">
                Live Register Summary
              </p>
              <p className="mt-1.5 font-editorial text-2xl text-charcoal">
                {verifiedCount} of {totalCount} verified
              </p>
              <p className="mt-1 text-xs text-charcoal-muted">
                {Math.max(totalCount - verifiedCount, 0)} awaiting certificate verification.
              </p>
            </div>
            <div className="border-t border-stone-line pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
              <VerificationBadge status="verified" />
              <p className="mt-2 text-xs text-charcoal-muted">
                Shown only when an authorized administrator explicitly confirms official records.
              </p>
            </div>
            <div className="border-t border-stone-line pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
              <VerificationBadge status="placeholder" />
              <p className="mt-2 text-xs text-charcoal-muted">
                Pending entry, placeholder, expired, or awaiting renewal review.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Registered Pharmacists */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-mist text-emerald-ink">
            <UserCheck className="h-5 w-5" />
          </div>
          <h2 className="font-editorial text-2xl text-charcoal sm:text-3xl">
            Registered Pharmacist on Duty
          </h2>
        </div>

        <div className="space-y-6">
          {pharmacists.map((ph) => (
            <Reveal key={ph.id}>
              <div className="print-clean grid gap-8 rounded-3xl border border-stone-line bg-paper p-6 shadow-card lg:grid-cols-12 lg:p-8">
                <div className="lg:col-span-4">
                  <div className="flex aspect-[4/5] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-brass-line bg-ivory px-6 text-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full border border-stone-line bg-paper text-emerald-deep">
                      <UserCheck className="h-8 w-8 stroke-[1.4]" />
                    </div>
                    <p className="mt-5 font-mono text-[10px] uppercase tracking-ledger text-brass-deep">
                      Pharmacist Photograph Slot
                    </p>
                    <p className="mt-2 max-w-[220px] text-xs text-charcoal-muted">
                      Private document uploads are protected in Supabase Storage.
                    </p>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
                  {[
                    { label: 'Full Legal Name', value: ph.full_name },
                    { label: 'Qualification', value: ph.qualification },
                    { label: 'State Pharmacy Council', value: ph.council_name },
                    { label: 'Registration Number', value: ph.registration_number, mono: true },
                    {
                      label: 'Registration Validity',
                      value:
                        ph.valid_from || ph.valid_until
                          ? `${ph.valid_from ?? '—'} → ${ph.valid_until ?? '—'}`
                          : '[DD MMM YYYY — Pending]',
                      mono: true,
                    },
                    { label: 'Duty Hours', value: ph.duty_hours },
                  ].map((f) => (
                    <div
                      key={f.label}
                      className={`rounded-2xl border p-4 ${
                        ph.verification_status === 'verified'
                          ? 'border-emerald-deep/25 bg-emerald-mist/35'
                          : 'border-dashed border-brass-line bg-ivory/75'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                          {f.label}
                        </span>
                        <VerificationBadge status={mapStatus(ph.verification_status)} compact />
                      </div>
                      <p className={`mt-2.5 text-sm font-medium text-charcoal ${f.mono ? 'font-mono text-[13px]' : ''}`}>
                        {f.value || '—'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Drug Licences */}
      <section className="border-y border-stone-line bg-cream/65">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-mist text-emerald-ink">
              <FileBadge2 className="h-5 w-5" />
            </div>
            <h2 className="font-editorial text-2xl text-charcoal sm:text-3xl">
              Drug Licence Numbers &amp; Validity
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {drugLicences.map((lic, idx) => (
              <Reveal key={lic.id} delay={idx * 0.05}>
                <article className="print-clean flex h-full flex-col justify-between rounded-3xl border border-stone-line bg-paper p-6 shadow-card">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-lg bg-emerald-deep px-3 py-1 font-mono text-xs font-medium text-ivory">
                        {lic.licence_type}
                      </span>
                      <span className="rounded-full border border-dashed border-brass-line bg-brass-soft px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-brass-deep">
                        {lic.verification_status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-charcoal-soft">{lic.purpose}</p>
                    <div className="mt-5 rounded-xl border border-dashed border-brass-line bg-brass-soft/55 p-3.5">
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-brass-deep">
                        Licence Number
                      </span>
                      <span className="mt-1 block break-words font-mono text-xs font-medium text-charcoal">
                        {lic.licence_number}
                      </span>
                    </div>
                    <dl className="mt-5 space-y-3 text-xs">
                      <div className="border-b border-stone-line/80 pb-2.5">
                        <dt className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                          Issuing Authority
                        </dt>
                        <dd className="mt-0.5 text-charcoal-soft">{lic.issuing_authority}</dd>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <dt className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                            Valid From
                          </dt>
                          <dd className="mt-0.5 font-mono text-charcoal">{lic.valid_from ?? '[Pending]'}</dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                            Valid Until
                          </dt>
                          <dd className="mt-0.5 font-mono text-charcoal">{lic.valid_until ?? '[Pending]'}</dd>
                        </div>
                      </div>
                    </dl>
                  </div>
                  {lic.retention_note && (
                    <p className="mt-5 border-t border-stone-line/80 pt-3.5 text-[11px] text-charcoal-muted">
                      {lic.retention_note}
                    </p>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Business & GSTIN */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-mist text-emerald-ink">
            <Building2 className="h-5 w-5" />
          </div>
          <h2 className="font-editorial text-2xl text-charcoal sm:text-3xl">
            GSTIN &amp; Business Registrations
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {businessLicences.map((lic) => (
            <div key={lic.id} className="print-clean rounded-2xl border border-stone-line bg-paper p-5 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                  {lic.licence_type}
                </span>
                <VerificationBadge status={mapStatus(lic.verification_status)} compact />
              </div>
              <p className="mt-2.5 font-mono text-[13px] font-medium text-charcoal">
                {lic.licence_number}
              </p>
              <p className="mt-2 text-xs text-charcoal-muted">{lic.purpose}</p>
            </div>
          ))}
        </div>

        <div className="print-clean mt-10 rounded-2xl border border-brass-line bg-brass-soft/80 p-6">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-brass-deep" />
            <div className="space-y-1.5 text-xs leading-relaxed text-brass-deep sm:text-sm">
              <p className="font-medium text-charcoal">Important compliance notice</p>
              <p className="flex items-center gap-1.5 font-mono text-[11px]">
                <AlertTriangle className="h-3.5 w-3.5" />
                Schedule H, H1, and X medicines require a valid prescription from a Registered Medical Practitioner.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
