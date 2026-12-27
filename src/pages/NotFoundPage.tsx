import { Link } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { SectionEyebrow } from '../components/ui/Reveal';

export function NotFoundPage() {
  const { t } = useLocale();
  useDocumentMeta(`${t('notFound.title')} — Malhar Medicals`, t('notFound.body'));

  return (
    <section className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-5 py-20 text-center">
      <SectionEyebrow>{t('notFound.eyebrow')}</SectionEyebrow>
      <h1 className="mt-5 font-editorial text-5xl tracking-editorial text-charcoal sm:text-6xl">
        {t('notFound.title')}
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-charcoal-muted sm:text-base">
        {t('notFound.body')}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full bg-emerald-deep px-6 py-3 text-sm font-medium text-ivory hover:bg-emerald-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('notFound.homeBtn')}
        </Link>
        <Link
          to="/stock"
          className="inline-flex items-center gap-2 rounded-full border border-stone-line bg-paper px-6 py-3 text-sm font-medium text-charcoal hover:border-emerald-deep"
        >
          <Search className="h-4 w-4" />
          {t('notFound.stockBtn')}
        </Link>
      </div>
    </section>
  );
}
