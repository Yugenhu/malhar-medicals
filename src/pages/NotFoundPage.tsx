import { Link } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { SectionEyebrow } from '../components/ui/Reveal';

export function NotFoundPage() {
  useDocumentMeta('Page Not Found — Malhar Medicals', 'The requested page could not be found.');

  return (
    <section className="mx-auto flex min-h-[65vh] max-w-3xl flex-col items-center justify-center px-5 py-20 text-center">
      <SectionEyebrow>Error 404</SectionEyebrow>
      <h1 className="mt-5 font-editorial text-5xl tracking-editorial text-charcoal sm:text-6xl">
        Page not found.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-charcoal-muted sm:text-base">
        The link you opened may have moved or no longer exists. Browse our medicine stock or head
        back to the home page.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full bg-emerald-deep px-6 py-3 text-sm font-medium text-ivory hover:bg-emerald-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          to="/stock"
          className="inline-flex items-center gap-2 rounded-full border border-stone-line bg-paper px-6 py-3 text-sm font-medium text-charcoal hover:border-emerald-deep"
        >
          <Search className="h-4 w-4" />
          Check Medicine Stock
        </Link>
      </div>
    </section>
  );
}
