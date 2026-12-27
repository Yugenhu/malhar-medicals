import { AlertTriangle, Building2, Camera, FileBadge2, Printer, ShieldAlert, UserCheck } from 'lucide-react';
import { useStoreData } from '../context/StoreDataContext';
import { useLocale } from '../context/LocaleContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { Reveal, SectionEyebrow } from '../components/ui/Reveal';
import { VerificationBadge, type ComplianceStatus } from '../components/ui/StatusBadge';
import { Skeleton } from '../components/ui/Skeleton';

export function PharmacistPage() {
  const { store, pharmacists, licences, complianceSummary, loading } = useStoreData();
  const { t } = useLocale();
  const brandName = store?.store_name ?? 'Malhar Medicals';

  useDocumentMeta(
    `${t('nav.pharmacist')} — ${brandName}`,
    'Compliance register displaying pharmacist credentials, retail drug licences, GSTIN, and business registration status.'
  );

  const drugLicences = licences.filter((l) => l.category === 'drug_licence');
  const businessLicences = licences.filter((l) => l.category !== 'drug_licence');

  return (
    <>
      <section className="border-b border-stone-line arch-grid">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-12 sm:px-8 lg:pt-16">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <SectionEyebrow>{t('pharm.eyebrow')}</SectionEyebrow>
              <h1 className="mt-4 font-editorial text-4xl leading-[1.05] tracking-editorial text-charcoal sm:text-5xl lg:text-[3.5rem]">
                {t('pharm.titleMain')}{' '}
                <span className="italic font-light text-emerald-deep">{t('pharm.titleItalic')}</span>
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-charcoal-soft sm:text-base">
                {t('pharm.intro')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-stone-line bg-paper px-5 py-2.5 text-sm font-medium text-charcoal shadow-card hover:border-emerald-deep hover:text-emerald-deep"
            >
              <Printer className="h-4 w-4" />
              {t('common.print')}
            </button>
          </div>

          <div className="mt-9 grid gap-4 rounded-2xl border border-stone-line bg-paper p-5 sm:grid-cols-3 sm:p-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-ledger text-charcoal-muted">
                {t('pharm.summaryLabel')}
              </p>
              {loading ? (
                <Skeleton className="mt-2 h-8 w-36" />
              ) : (
                <>
                  <p className="mt-1.5 font-editorial text-2xl text-charcoal">
                    {complianceSummary.verified} {t('pharm.of')} {complianceSummary.required}{' '}
                    {t('pharm.requiredVerified')}
                  </p>
                  {complianceSummary.notApplicable > 0 && (
                    <p className="mt-1 text-xs text-charcoal-muted">{t('pharm.naExcluded')}</p>
                  )}
                </>
              )}
            </div>
            <div className="border-t border-stone-line pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
              <VerificationBadge status="verified" />
              <p className="mt-2 text-xs text-charcoal-muted">{t('pharm.legendVerifiedDesc')}</p>
            </div>
            <div className="border-t border-stone-line pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
              <VerificationBadge status="pending" />
              <p className="mt-2 text-xs text-charcoal-muted">{t('pharm.legendPendingDesc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Registered Pharmacist */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-18">
        <div className="mb-7 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-mist text-emerald-ink">
            <UserCheck className="h-5 w-5" />
          </div>
          <h2 className="font-editorial text-2xl text-charcoal sm:text-3xl">
            {t('pharm.sectionPharmacist')}
          </h2>
        </div>

        <div className="space-y-6">
          {loading ? (
            <Skeleton className="h-80 w-full rounded-3xl" />
          ) : (
            pharmacists.map((ph) => (
              <Reveal key={ph.id}>
                <div className="print-clean grid gap-8 rounded-3xl border border-stone-line bg-paper p-6 shadow-card lg:grid-cols-12 lg:p-8">
                  <div className="lg:col-span-4">
                    <div className="relative overflow-hidden rounded-2xl border border-stone-line bg-cream">
                      <img
                        src={ph.photo_path || '/images/pharmacist-portrait.webp'}
                        alt={`${ph.full_name} — ${t('pharm.portraitBadge')}`}
                        loading="lazy"
                        className="aspect-[3/4] w-full object-cover object-top"
                      />
                      <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-paper/92 px-3 py-2 text-[10px] leading-snug text-charcoal-soft backdrop-blur-sm">
                        <span className="inline-flex items-center gap-1 font-mono uppercase tracking-wider text-brass-deep">
                          <Camera className="h-3 w-3" /> {t('pharm.portraitBadge')}
                        </span>
                        <p className="mt-0.5 text-[11px]">{t('pharm.portraitCaption')}</p>
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
                    {[
                      { label: t('pharm.fieldName'), value: ph.full_name },
                      { label: t('pharm.fieldQualification'), value: ph.qualification },
                      { label: t('pharm.fieldCouncil'), value: ph.council_name },
                      { label: t('pharm.fieldRegNo'), value: ph.registration_number, mono: true },
                      {
                        label: t('pharm.fieldValidity'),
                        value:
                          ph.valid_from || ph.valid_until
                            ? `${ph.valid_from ?? '—'} → ${ph.valid_until ?? '—'}`
                            : t('common.pending'),
                        mono: Boolean(ph.valid_from || ph.valid_until),
                      },
                      { label: t('pharm.fieldDutyHours'), value: ph.duty_hours },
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
                          <VerificationBadge status={ph.verification_status as ComplianceStatus} compact />
                        </div>
                        <p className={`mt-2.5 text-sm font-medium text-charcoal ${f.mono ? 'font-mono text-[13px]' : ''}`}>
                          {f.value || '—'}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))
          )}
        </div>
      </section>

      {/* Drug Licences */}
      <section className="border-y border-stone-line bg-cream/65">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-18">
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-mist text-emerald-ink">
              <FileBadge2 className="h-5 w-5" />
            </div>
            <h2 className="font-editorial text-2xl text-charcoal sm:text-3xl">
              {t('pharm.sectionLicences')}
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
                      <VerificationBadge status={lic.verification_status as ComplianceStatus} compact />
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-charcoal-soft">{lic.purpose}</p>
                    <div className="mt-5 rounded-xl border border-dashed border-brass-line bg-brass-soft/55 p-3.5">
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-brass-deep">
                        {t('pharm.licenceNumber')}
                      </span>
                      <span className="mt-1 block break-words font-mono text-xs font-medium text-charcoal">
                        {lic.licence_number}
                      </span>
                    </div>
                    <dl className="mt-5 space-y-3 text-xs">
                      <div className="border-b border-stone-line/80 pb-2.5">
                        <dt className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                          {t('pharm.issuingAuthority')}
                        </dt>
                        <dd className="mt-0.5 text-charcoal-soft">{lic.issuing_authority}</dd>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <dt className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                            {t('pharm.validFrom')}
                          </dt>
                          <dd className="mt-0.5 font-mono text-charcoal">{lic.valid_from ?? '—'}</dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                            {t('pharm.validUntil')}
                          </dt>
                          <dd className="mt-0.5 font-mono text-charcoal">{lic.valid_until ?? '—'}</dd>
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
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-18">
        <div className="mb-7 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-mist text-emerald-ink">
            <Building2 className="h-5 w-5" />
          </div>
          <h2 className="font-editorial text-2xl text-charcoal sm:text-3xl">
            {t('pharm.sectionBusiness')}
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {businessLicences.map((lic) => (
            <div key={lic.id} className="print-clean rounded-2xl border border-stone-line bg-paper p-5 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                  {lic.licence_type}
                </span>
                <VerificationBadge status={lic.verification_status as ComplianceStatus} compact />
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
              <p className="font-medium text-charcoal">{t('pharm.noticeTitle')}</p>
              <p className="flex items-start gap-1.5">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{t('pharm.noticeBody')}</span>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
