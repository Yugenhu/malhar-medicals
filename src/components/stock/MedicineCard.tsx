import { motion } from 'framer-motion';
import { ArrowUpRight, FileText } from 'lucide-react';
import { formatInr } from '../../data/medicines';
import { useLocale } from '../../context/LocaleContext';
import { useStoreData, type LivePublicMedicine } from '../../context/StoreDataContext';
import { StockStatusBadge } from '../ui/StatusBadge';

interface MedicineCardProps {
  item: LivePublicMedicine;
  viewMode?: 'grid' | 'list';
  onSelect: (item: LivePublicMedicine) => void;
}

export function MedicineCard({ item, viewMode = 'grid', onSelect }: MedicineCardProps) {
  const { locale, t } = useLocale();
  const { categories } = useStoreData();
  const catObj = categories.find((c) => c.slug === item.category_slug);
  const categoryLabel =
    locale === 'hi' && catObj?.name_hi ? catObj.name_hi : item.category_name ?? '';
  const mrpLabel = item.is_illustrative ? t('stock.sampleMrp') : t('stock.packMrp');
  const thumb = item.image_url || '/images/shelving-detail.webp';

  if (viewMode === 'list') {
    return (
      <motion.button
        layout
        type="button"
        onClick={() => onSelect(item)}
        className="group grid w-full grid-cols-1 gap-3 rounded-xl border border-stone-line bg-paper p-4 text-left transition-all duration-200 hover:border-emerald-deep/40 hover:shadow-card sm:grid-cols-12 sm:items-center"
      >
        <div className="flex items-center gap-3 sm:col-span-4">
          <img
            src={thumb}
            alt={item.name}
            loading="lazy"
            className="h-12 w-12 shrink-0 rounded-lg border border-stone-line object-cover"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-charcoal-muted">
                {item.shelf_code || item.sku}
              </span>
              {item.prescription_required && (
                <span className="inline-flex items-center gap-1 rounded bg-emerald-mist px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-wider text-emerald-ink">
                  <FileText className="h-2.5 w-2.5" />
                  {item.prescription_class.replace('_', ' ')}
                </span>
              )}
            </div>
            <h3 className="mt-0.5 truncate font-editorial text-lg leading-snug text-charcoal group-hover:text-emerald-deep">
              {item.name}
            </h3>
            <p className="truncate text-xs text-charcoal-muted">{item.salt_composition}</p>
          </div>
        </div>

        <div className="text-xs text-charcoal-soft sm:col-span-3">
          <span className="block font-medium">{item.brand_name || item.manufacturer}</span>
          <span className="text-charcoal-muted">
            {categoryLabel} · {item.pack_size}
          </span>
        </div>

        <div className="flex items-center gap-3 sm:col-span-3">
          <StockStatusBadge status={item.stock_status} />
        </div>

        <div className="flex items-baseline justify-between border-t border-stone-line/70 pt-2.5 sm:col-span-2 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
          <span className="font-tabular font-mono text-base font-medium text-charcoal">
            {formatInr(Number(item.mrp))}
          </span>
          <span className="font-mono text-[9px] uppercase tracking-wider text-charcoal-muted">
            {mrpLabel}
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
      className="group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border border-stone-line bg-paper p-5 text-left shadow-[0_1px_2px_rgba(24,36,33,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-deep/35 hover:shadow-elevated"
    >
      <span
        className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-emerald-deep transition-transform duration-300 group-hover:scale-x-100"
        aria-hidden="true"
      />

      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
            {item.shelf_code || item.sku} · {item.dosage_form}
          </span>
          <StockStatusBadge status={item.stock_status} />
        </div>

        <div className="mt-4 flex items-start gap-3">
          <img
            src={thumb}
            alt={item.name}
            loading="lazy"
            className="h-14 w-14 shrink-0 rounded-xl border border-stone-line object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="min-w-0">
            <h3 className="font-editorial text-[1.28rem] leading-[1.18] tracking-editorial text-charcoal transition-colors group-hover:text-emerald-deep">
              {item.name}
            </h3>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-charcoal-muted">
              {item.salt_composition}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {categoryLabel && (
            <span className="rounded-full bg-cream px-2.5 py-0.5 text-[11px] font-medium text-charcoal-soft">
              {categoryLabel}
            </span>
          )}
          {item.prescription_required ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-deep/20 bg-emerald-mist px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-emerald-ink">
              <FileText className="h-2.5 w-2.5" />
              {item.prescription_class.replace('_', ' ')}
            </span>
          ) : (
            <span className="rounded-full border border-stone-line bg-ivory px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
              {t('stock.otc')}
            </span>
          )}
          {item.is_illustrative && (
            <span className="rounded-full border border-dashed border-brass-line bg-brass-soft px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-brass-deep">
              {t('common.sample')}
            </span>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-end justify-between border-t border-stone-line/80 pt-3.5">
        <div>
          <span className="block text-[11px] font-medium text-charcoal-soft">
            {item.brand_name || item.manufacturer}
          </span>
          <span className="block text-[11px] text-charcoal-muted">{item.pack_size}</span>
        </div>

        <div className="text-right">
          <div className="flex items-center justify-end gap-1.5">
            <span className="font-tabular font-mono text-lg font-medium text-charcoal">
              {formatInr(Number(item.mrp))}
            </span>
            <ArrowUpRight className="h-4 w-4 text-charcoal-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-deep" />
          </div>
          <span className="font-mono text-[9px] uppercase tracking-wider text-brass-deep">
            {mrpLabel}
          </span>
        </div>
      </div>
    </motion.button>
  );
}
