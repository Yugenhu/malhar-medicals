import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useStoreData } from '../context/StoreDataContext';
import { useLocale } from '../context/LocaleContext';
import { useCookies } from '../context/CookieContext';
import { useToast } from '../context/ToastContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { SectionEyebrow } from '../components/ui/Reveal';

export function LegalPage({ kind }: { kind: 'privacy' | 'terms' | 'cookies' }) {
  const { getSection, store } = useStoreData();
  const { locale } = useLocale();
  const { prefs, savePrefs } = useCookies();
  const { pushToast } = useToast();

  const [prefToggle, setPrefToggle] = useState(prefs.preferences);
  const [analyticsToggle, setAnalyticsToggle] = useState(prefs.analytics);

  const section = getSection('legal', kind);
  const fallbackTitles = {
    privacy: { en: 'Privacy Policy', hi: 'गोपनीयता नीति' },
    terms: { en: 'Terms of Use', hi: 'उपयोग की शर्तें' },
    cookies: { en: 'Cookie Preferences', hi: 'कुकी प्राथमिकताएँ' },
  };

  const title =
    (locale === 'hi' ? section?.title_hi : section?.title_en) ||
    fallbackTitles[kind][locale];
  const body =
    (locale === 'hi' ? section?.body_hi : section?.body_en) ||
    'Legal copy is editable inside the /admin CMS.';

  useDocumentMeta(`${title} — ${store?.store_name ?? 'Malhar Medicals'}`, body.slice(0, 150));

  return (
    <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8 lg:py-24">
      <SectionEyebrow>Legal &amp; Governance</SectionEyebrow>
      <h1 className="mt-4 font-editorial text-4xl tracking-editorial text-charcoal sm:text-5xl">
        {title}
      </h1>
      <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-charcoal-muted">
        Updated:{' '}
        {section?.updated_at
          ? new Date(section.updated_at).toLocaleDateString('en-IN')
          : 'Published Default'}
      </p>

      <div className="mt-8 rounded-3xl border border-stone-line bg-paper p-7 shadow-card sm:p-10">
        <p className="whitespace-pre-line text-base leading-relaxed text-charcoal-soft">{body}</p>

        {kind === 'cookies' && (
          <div className="mt-8 space-y-4 border-t border-stone-line pt-6">
            <div className="flex items-center justify-between rounded-2xl border border-stone-line bg-ivory p-4">
              <div>
                <p className="font-medium text-charcoal">Essential Storage</p>
                <p className="text-xs text-charcoal-muted">Required for security and admin session.</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-mist px-3 py-1 font-mono text-[10px] uppercase text-emerald-ink">
                <ShieldCheck className="h-3 w-3" /> Always Active
              </span>
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-stone-line bg-ivory p-4">
              <div>
                <p className="font-medium text-charcoal">Preferences (Language &amp; Theme)</p>
                <p className="text-xs text-charcoal-muted">Remembers EN/HI selection.</p>
              </div>
              <input
                type="checkbox"
                checked={prefToggle}
                onChange={(e) => setPrefToggle(e.target.checked)}
                className="h-5 w-5 rounded border-stone-line text-emerald-deep"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-stone-line bg-ivory p-4">
              <div>
                <p className="font-medium text-charcoal">Optional Analytics</p>
                <p className="text-xs text-charcoal-muted">Disabled by default; no third-party ad trackers.</p>
              </div>
              <input
                type="checkbox"
                checked={analyticsToggle}
                onChange={(e) => setAnalyticsToggle(e.target.checked)}
                className="h-5 w-5 rounded border-stone-line text-emerald-deep"
              />
            </label>

            <button
              type="button"
              onClick={() => {
                savePrefs({ preferences: prefToggle, analytics: analyticsToggle });
                pushToast('success', 'Cookie preferences saved');
              }}
              className="rounded-full bg-emerald-deep px-6 py-2.5 text-sm font-medium text-ivory hover:bg-emerald-ink"
            >
              Save Preferences
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
