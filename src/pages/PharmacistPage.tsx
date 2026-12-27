import { AlertTriangle, Building2, FileBadge2, Printer, ShieldAlert, UserCheck } from 'lucide-react';
import { getComplianceSummary, storeConfig } from '../config/storeConfig';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { Reveal, SectionEyebrow } from '../components/ui/Reveal';
import { VerificationBadge } from '../components/ui/StatusBadge';

export function PharmacistPage() {
  useDocumentMeta(
    `Pharmacist & Licence Details — ${storeConfig.brand.name}`,
    'Compliance register for registered pharmacist credentials, Indian retail drug licence slots (Forms 20/21/20B/21B), GSTIN, and regulatory notices.'
  );

  const summary = getComplianceSummary();

  return (
    <>
      {/* Header */}
      <section className="border-b border-stone-line arch-grid">
        <div className="mx-auto max-w-7xl px-5 pb-14 pt-14 sm:px-8 lg:pb-18 lg:pt-20">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <SectionEyebrow>Compliance &amp; Regulatory Register</SectionEyebrow>
              <h1 className="mt-5 font-editorial text-4xl leading-[1.05] tracking-editorial text-charcoal sm:text-5xl lg:text-[3.5rem]">
                Pharmacist &amp; drug licence{' '}
                <span className="italic font-light text-emerald-deep">transparency.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-charcoal-soft sm:text-base">
                {storeConfig.pharmacist.verificationNote}
              </p>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-stone-line bg-paper px-5 py-2.5 text-sm font-medium text-charcoal shadow-card transition-colors hover:border-emerald-deep hover:text-emerald-deep"
            >
              <Printer className="h-4 w-4" />
              Print Register Sheet
            </button>
          </div>

          {/* Honest Verification Legend */}
          <div className="mt-10 grid gap-4 rounded-2xl border border-stone-line bg-paper p-5 sm:grid-cols-3 sm:p-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-ledger text-charcoal-muted">
                Register Status Summary
              </p>
              <p className="mt-1.5 font-editorial text-2xl text-charcoal">
                {summary.verifiedCount} of {summary.total} verified
              </p>
              <p className="mt-1 text-xs text-charcoal-muted">
                {summary.placeholderCount} fields currently marked as placeholders.
              </p>
            </div>
            <div className="border-t border-stone-line pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
              <VerificationBadge status="verified" />
              <p className="mt-2 text-xs leading-relaxed text-charcoal-muted">
                Shown only when an official certificate has been entered and confirmed in{' '}
                <code className="font-mono text-[10px]">storeConfig.ts</code>.
              </p>
            </div>
            <div className="border-t border-stone-line pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
              <VerificationBadge status="placeholder" />
              <p className="mt-2 text-xs leading-relaxed text-charcoal-muted">
                Template slot awaiting genuine license numbers, dates, or council registration.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Registered Pharmacist Section */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-mist text-emerald-ink">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-editorial text-2xl text-charcoal sm:text-3xl">
              Registered Pharmacist on Duty
            </h2>
            <p className="text-xs text-charcoal-muted">
              Statutory display slots for qualification, council registration, and photograph.
            </p>
          </div>
        </div>

        <Reveal>
          <div className="print-clean grid gap-8 rounded-3xl border border-stone-line bg-paper p-6 shadow-card lg:grid-cols-12 lg:p-8">
            {/* Portrait Placeholder */}
            <div className="lg:col-span-4">
              {storeConfig.pharmacist.photoSrc ? (
                <img
                  src={storeConfig.pharmacist.photoSrc}
                  alt="Registered Pharmacist"
                  className="aspect-[4/5] w-full rounded-2xl object-cover"
                />
              ) : (
                <div className="flex aspect-[4/5] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-brass-line bg-ivory px-6 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full border border-stone-line bg-paper text-emerald-deep">
                    <UserCheck className="h-8 w-8 stroke-[1.4]" />
                  </div>
                  <p className="mt-5 font-mono text-[10px] uppercase tracking-ledger text-brass-deep">
                    Pharmacist Photograph Placeholder
                  </p>
                  <p className="mt-2 max-w-[230px] text-xs leading-relaxed text-charcoal-muted">
                    {storeConfig.pharmacist.photoHint}
                  </p>
                  <span className="mt-4 rounded-full border border-stone-line bg-paper px-3 py-1 font-mono text-[10px] text-charcoal-muted">
                    pharmacist.photoSrc
                  </span>
                </div>
              )}
            </div>

            {/* Credential Ledger */}
            <div className="lg:col-span-8">
              <div className="grid gap-4 sm:grid-cols-2">
                {storeConfig.pharmacist.fields.map((field) => (
                  <div
                    key={field.label}
                    className={`rounded-2xl border p-4 sm:p-5 ${
                      field.verification === 'verified'
                        ? 'border-emerald-deep/25 bg-emerald-mist/35'
                        : 'border-dashed border-brass-line/90 bg-ivory/75'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                        {field.label}
                      </span>
                      <VerificationBadge status={field.verification} compact />
                    </div>
                    <p
                      className={`mt-2.5 text-sm font-medium text-charcoal sm:text-[15px] ${
                        field.mono ? 'font-mono text-[13px]' : ''
                      }`}
                    >
                      {field.value}
                    </p>
                    {field.hint && (
                      <p className="mt-2 text-[11px] leading-relaxed text-charcoal-muted">
                        {field.hint}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Drug Licenses Grid */}
      <section className="border-y border-stone-line bg-cream/65">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-mist text-emerald-ink">
              <FileBadge2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-editorial text-2xl text-charcoal sm:text-3xl">
                Drug Licence Numbers &amp; Validity
              </h2>
              <p className="text-xs text-charcoal-muted">
                Indian Drugs and Cosmetics Rules retail licence slots — enter verbatim from active
                certificates.
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {storeConfig.drugLicenses.map((license, idx) => (
              <Reveal key={license.id} delay={idx * 0.06}>
                <article className="print-clean flex h-full flex-col justify-between rounded-3xl border border-stone-line bg-paper p-6 shadow-card">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-lg bg-emerald-deep px-3 py-1 font-mono text-xs font-medium text-ivory">
                        {license.formCode}
                      </span>
                      <VerificationBadge status={license.verification} compact />
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-charcoal-soft">
                      {license.purpose}
                    </p>

                    <div className="mt-5 rounded-xl border border-dashed border-brass-line bg-brass-soft/55 p-3.5">
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-brass-deep">
                        Licence Number
                      </span>
                      <span className="mt-1 block break-words font-mono text-xs font-medium text-charcoal">
                        {license.licenseNumber}
                      </span>
                    </div>

                    <dl className="mt-5 space-y-3 text-xs">
                      <div className="border-b border-stone-line/80 pb-2.5">
                        <dt className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                          Licensing Authority
                        </dt>
                        <dd className="mt-0.5 text-charcoal-soft">{license.authority}</dd>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <dt className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                            Valid From
                          </dt>
                          <dd className="mt-0.5 font-mono text-charcoal">{license.validFrom}</dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                            Valid Until
                          </dt>
                          <dd className="mt-0.5 font-mono text-charcoal">{license.validUntil}</dd>
                        </div>
                      </div>
                    </dl>
                  </div>

                  {license.note && (
                    <p className="mt-5 border-t border-stone-line/80 pt-3.5 text-[11px] leading-relaxed text-charcoal-muted">
                      {license.note}
                    </p>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Business & GSTIN Registration */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-mist text-emerald-ink">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-editorial text-2xl text-charcoal sm:text-3xl">
              Business &amp; Tax Registration (GSTIN)
            </h2>
            <p className="text-xs text-charcoal-muted">
              Display GSTIN and local trade licence numbers where applicable to your business.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {storeConfig.businessCompliance.map((field) => (
            <div
              key={field.label}
              className="print-clean rounded-2xl border border-stone-line bg-paper p-5 shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                  {field.label}
                </span>
                <VerificationBadge status={field.verification} compact />
              </div>
              <p
                className={`mt-2.5 text-sm font-medium text-charcoal ${
                  field.mono ? 'font-mono text-[13px]' : ''
                }`}
              >
                {field.value}
              </p>
              {field.hint && (
                <p className="mt-2 text-xs text-charcoal-muted">{field.hint}</p>
              )}
            </div>
          ))}
        </div>

        {/* Regulatory Advisory Note */}
        <div className="print-clean mt-10 rounded-2xl border border-brass-line bg-brass-soft/80 p-6">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-brass-deep" />
            <div className="space-y-1.5 text-xs leading-relaxed text-brass-deep sm:text-sm">
              <p className="font-medium text-charcoal">Important compliance notice before launch</p>
              <p>
                Under the Drugs and Cosmetics Act and Rules in India, retail pharmacies must display
                active licences and registered pharmacist credentials accurately on premises. Never
                publish placeholder, expired, or unverified registration numbers on a live customer
                website.
              </p>
              <p className="flex items-center gap-1.5 pt-1 font-mono text-[11px]">
                <AlertTriangle className="h-3.5 w-3.5" />
                Schedule H, H1, and X medicines require a valid prescription.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
