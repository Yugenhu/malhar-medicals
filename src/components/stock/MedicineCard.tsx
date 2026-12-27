import { motion } from 'framer-motion';
import { ArrowUpRight, FileText } from 'lucide-react';
import { formatInr, type MedicineItem } from '../../data/medicines';
import { StockStatusBadge } from '../ui/StatusBadge';

interface MedicineCardProps {
  item: MedicineItem;
  viewMode?: 'grid' | 'list';
  onSelect: (item: MedicineItem) => void;
}

export function MedicineCard({ item, viewMode = 'grid', onSelect }: MedicineCardProps) {
  if (viewMode === 'list') {
    return (
      <motion.button
        layout
        type="button"
        onClick={() => onSelect(item)}
        className="group grid w-full grid-cols-1 gap-3 rounded-xl border border-stone-line bg-paper p-4 text-left transition-all duration-200 hover:border-emerald-deep/40 hover:shadow-card sm:grid-cols-12 sm:items-center"
      >
        <div className="sm:col-span-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-charcoal-muted">{item.shelfCode}</span>
            {item.prescriptionRequired && (
              <span className="inline-flex items-center gap-1 rounded bg-emerald-mist px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-wider text-emerald-ink">
                <FileText className="h-2.5 w-2.5" />
                Rx
              </span>
            )}
          </div>
          <h3 className="mt-1 font-editorial text-lg leading-snug text-charcoal group-hover:text-emerald-deep">
            {item.name}
          </h3>
          <p className="text-xs text-charcoal-muted">{item.composition}</p>
        </div>

        <div className="text-xs text-charcoal-soft sm:col-span-3">
          <span className="block font-medium">{item.brand}</span>
          <span className="text-charcoal-muted">{item.category} · {item.packSize}</span>
        </div>

        <div className="flex items-center justify-between gap-3 sm:col-span-3 sm:justify-start">
          <StockStatusBadge status={item.stockStatus} />
        </div>

        <div className="flex items-baseline justify-between border-t border-stone-line/70 pt-2.5 sm:col-span-2 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
          <span className="font-tabular font-mono text-base font-medium text-charcoal">
            {formatInr(item.mrpInr)}
          </span>
          <span className="font-mono text-[9px] uppercase tracking-wider text-charcoal-muted">
            Illustrative MRP
          </span>
        </div>
      </motion.button>
    );
  }

  return (
    <motion.button
      layout
      type="button"
      onClick={() => onSelect(item)}
      className="group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border border-stone-line bg-paper p-5 text-left shadow-[0_1px_2px_rgba(26,33,30,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-deep/35 hover:shadow-elevated"
    >
      {/* Top subtle accent rule */}
      <span
        className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-emerald-deep transition-transform duration-300 group-hover:scale-x-100"
        aria-hidden="true"
      />

      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
            {item.shelfCode} · {item.form}
          </span>
          <StockStatusBadge status={item.stockStatus} />
        </div>

        <div className="mt-4">
          <h3 className="font-editorial text-[1.35rem] leading-[1.18] tracking-editorial text-charcoal transition-colors group-hover:text-emerald-deep">
            {item.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-charcoal-muted">
            {item.composition}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-cream px-2.5 py-0.5 text-[11px] font-medium text-charcoal-soft">
            {item.category}
          </span>
          {item.prescriptionRequired ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-deep/20 bg-emerald-mist px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-emerald-ink">
              <FileText className="h-2.5 w-2.5" />
              Rx Required
            </span>
          ) : (
            <span className="rounded-full border border-stone-line bg-ivory px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
              OTC Sample
            </span>
          )}
        </div>
      </div>

      <div className="mt-6 flex items-end justify-between border-t border-stone-line/80 pt-4">
        <div>
          <span className="block text-[11px] text-charcoal-muted">{item.brand}</span>
          <span className="block text-[11px] text-charcoal-soft">{item.packSize}</span>
        </div>

        <div className="text-right">
          <div className="flex items-center justify-end gap-1.5">
            <span className="font-tabular font-mono text-lg font-medium text-charcoal">
              {formatInr(item.mrpInr)}
            </span>
            <ArrowUpRight className="h-4 w-4 text-charcoal-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-deep" />
          </div>
          <span className="font-mono text-[9px] uppercase tracking-wider text-brass-deep">
            Sample MRP
          </span>
        </div>
      </div>
    </motion.button>
  );
}
