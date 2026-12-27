import { Link } from 'react-router-dom';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { BrandMark } from '../ui/BrandMark';
import { storeConfig, getComplianceSummary } from '../../config/storeConfig';

export function Footer() {
  const compliance = getComplianceSummary();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="no-print border-t border-stone-line bg-emerald-ink text-ivory">
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-16 sm:px-8 lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <BrandMark inverted className="h-10 w-10" />
              <div>
                <p className="font-editorial text-2xl leading-none text-ivory">
                  {storeConfig.brand.name}
                </p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-ledger text-brass-line">
                  {storeConfig.brand.tagline}
                </p>
              </div>
            </div>

            <p className="mt-6 max-w-md text-sm leading-relaxed text-ivory/75">
              {storeConfig.brand.subTagline} Every medicine enquiry is handled with care,
              clear pricing visibility, and respect for valid medical prescriptions.
            </p>

            <Link
              to="/pharmacist"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-ivory/20 bg-ivory/5 px-4 py-2 text-xs text-ivory/90 transition-colors hover:border-brass-line hover:bg-ivory/10"
            >
              <ShieldCheck className="h-4 w-4 text-brass-line" />
              <span>
                Compliance register: {compliance.verifiedCount} verified ·{' '}
                {compliance.placeholderCount} awaiting entry
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-75" />
            </Link>
          </div>

          {/* Navigation */}
          <div className="sm:col-span-4 lg:col-span-2">
            <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-line">
              Navigation
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/80">
              {[
                { to: '/', label: 'Home' },
                { to: '/about', label: 'About Store' },
                { to: '/pharmacist', label: 'Pharmacist & Licences' },
                { to: '/stock', label: 'Medicine Stock' },
                { to: '/contact', label: 'Contact & Hours' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="transition-colors hover:text-brass-line hover:underline hover:underline-offset-4"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Hours */}
          <div className="sm:col-span-4 lg:col-span-3">
            <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-line">
              Business Hours (Placeholder)
            </p>
            <ul className="mt-4 space-y-3 text-sm">
              {storeConfig.hours.schedule.map((row) => (
                <li key={row.days} className="border-b border-ivory/10 pb-2.5 last:border-b-0">
                  <span className="block text-xs text-ivory/60">{row.days}</span>
                  <span className="mt-0.5 block font-medium text-ivory/90">{row.display}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="sm:col-span-4 lg:col-span-2">
            <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-line">
              Visit &amp; Reach
            </p>
            <div className="mt-4 space-y-2.5 text-sm text-ivory/80">
              <p className="leading-relaxed">
                {storeConfig.contact.addressLine1}
                <br />
                {storeConfig.contact.cityStatePin}
              </p>
              <p className="font-mono text-xs text-ivory/90">{storeConfig.contact.phoneDisplay}</p>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1 pt-1 text-xs font-medium text-brass-line hover:underline hover:underline-offset-4"
              >
                Directions &amp; WhatsApp
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-ivory/12 pt-6 text-xs leading-relaxed text-ivory/60">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <p>
              © {currentYear} {storeConfig.brand.name}. {storeConfig.brand.editionNote}.
            </p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-ivory/50">
              Frontend Only · No Live Sync · No Medical Advice
            </p>
          </div>
          <p className="mt-3 max-w-4xl text-[11px] text-ivory/55">
            Important notice: Information on this website is for general store visibility only and
            does not substitute professional medical advice, diagnosis, or treatment. Sample
            medicine stock, MRP figures, and placeholder compliance slots must be replaced with
            verified records prior to public launch. Schedule H, H1, and X medicines require a
            valid prescription.
          </p>
        </div>
      </div>
    </footer>
  );
}
