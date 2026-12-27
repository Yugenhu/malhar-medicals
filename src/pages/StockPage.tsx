import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  LayoutGrid,
  List,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useStoreData, type LivePublicMedicine } from '../context/StoreDataContext';
import { useLocale } from '../context/LocaleContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { SectionEyebrow } from '../components/ui/Reveal';
import { MedicineCard } from '../components/stock/MedicineCard';
import { MedicineDrawer } from '../components/stock/MedicineDrawer';
import { MedicineCardSkeleton, Skeleton } from '../components/ui/Skeleton';

type SortOption = 'name' | 'mrp_asc' | 'mrp_desc';

export function StockPage() {
  const { store, medicines, categories, lastSyncedAt, status, loading, refreshAll } = useStoreData();
  const { locale, t } = useLocale();
  const prefersReduced = useReducedMotion();

  useDocumentMeta(
    `${t('nav.stock')} — ${store?.store_name ?? 'Malhar Medicals'}`,
    'Searchable medicine catalogue with category, availability, prescription class, and price filters.'
  );

  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [rxOnly, setRxOnly] = useState<'all' | 'rx' | 'otc'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('name');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedMedicine, setSelectedMedicine] = useState<LivePublicMedicine | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return medicines
      .filter((item) => {
        if (activeCategory !== 'All' && item.category_slug !== activeCategory) return false;
        if (statusFilter !== 'all' && item.stock_status !== statusFilter) return false;
        if (rxOnly === 'rx' && !item.prescription_required) return false;
        if (rxOnly === 'otc' && item.prescription_required) return false;
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.salt_composition.toLowerCase().includes(q) ||
          item.brand_name.toLowerCase().includes(q) ||
          item.manufacturer.toLowerCase().includes(q) ||
          (item.category_name ?? '').toLowerCase().includes(q) ||
          item.shelf_code.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'mrp_asc') return Number(a.mrp) - Number(b.mrp);
        if (sortBy === 'mrp_desc') return Number(b.mrp) - Number(a.mrp);
        return a.name.localeCompare(b.name);
      });
  }, [medicines, query, activeCategory, statusFilter, rxOnly, sortBy]);

  const counts = useMemo(
    () => ({
      total: medicines.length,
      inStock: medicines.filter((m) => m.stock_status === 'in_stock').length,
      lowStock: medicines.filter((m) => m.stock_status === 'low_stock').length,
      outStock: medicines.filter((m) => m.stock_status === 'out_of_stock').length,
      hasIllustrative: medicines.some((m) => m.is_illustrative),
    }),
    [medicines]
  );

  const hasActiveFilters =
    query.trim() !== '' || activeCategory !== 'All' || statusFilter !== 'all' || rxOnly !== 'all';

  const resetFilters = () => {
    setQuery('');
    setActiveCategory('All');
    setStatusFilter('all');
    setRxOnly('all');
    setSortBy('name');
  };

  return (
    <>
      <section className="border-b border-stone-line arch-grid">
        <div className="mx-auto max-w-7xl px-5 pb-10 pt-12 sm:px-8 lg:pt-16">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <SectionEyebrow>
                {counts.hasIllustrative ? t('stock.eyebrowPreview') : t('stock.eyebrowLive')}
              </SectionEyebrow>
              <h1 className="mt-4 font-editorial text-4xl leading-[1.05] tracking-editorial text-charcoal sm:text-5xl lg:text-[3.5rem]">
                {t('stock.title')}{' '}
                <span className="italic font-light text-emerald-deep">{t('stock.titleItalic')}</span>
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-charcoal-muted">
                <span>
                  {t('stock.lastUpdated')}:{' '}
                  <strong className="font-mono text-charcoal">
                    {loading
                      ? '…'
                      : lastSyncedAt
                        ? new Date(lastSyncedAt).toLocaleString(locale === 'hi' ? 'hi-IN' : 'en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })
                        : '—'}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => void refreshAll()}
                  className="inline-flex items-center gap-1 rounded-full border border-stone-line bg-paper px-2.5 py-1 font-mono text-[10px] text-charcoal-soft hover:border-emerald-deep hover:text-emerald-deep"
                >
                  <RefreshCw className="h-3 w-3" />
                  {t('stock.refresh')}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-2xl border border-stone-line bg-paper p-3 shadow-card sm:gap-3">
              {loading ? (
                <>
                  <Skeleton className="h-11 w-16" />
                  <Skeleton className="h-11 w-16" />
                  <Skeleton className="h-11 w-16" />
                </>
              ) : (
                <>
                  <div className="px-2.5 text-center">
                    <span className="block font-mono text-lg font-medium text-emerald-deep">
                      {counts.inStock}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-charcoal-muted">
                      {t('stock.inStock')}
                    </span>
                  </div>
                  <div className="border-x border-stone-line px-3 text-center">
                    <span className="block font-mono text-lg font-medium text-brass-deep">
                      {counts.lowStock}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-charcoal-muted">
                      {t('stock.lowStock')}
                    </span>
                  </div>
                  <div className="px-2.5 text-center">
                    <span className="block font-mono text-lg font-medium text-charcoal-muted">
                      {counts.outStock}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-charcoal-muted">
                      {t('stock.outOfStock')}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="mt-7 flex items-start gap-3 rounded-2xl border border-dashed border-brass-line bg-brass-soft/85 px-4 py-3 text-xs leading-relaxed text-brass-deep sm:items-center sm:px-5 sm:text-sm">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
            <p>
              <strong className="font-semibold text-charcoal">{t('stock.bannerTitle')}</strong>{' '}
              {counts.hasIllustrative ? `${t('stock.bannerSample')} ` : ''}
              {t('stock.bannerBody')}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 pt-7 sm:px-8">
        <div className="sticky top-[4.25rem] z-30 -mx-5 border-b border-stone-line bg-ivory px-5 py-4 sm:top-[4.5rem] sm:mx-0 sm:rounded-2xl sm:border sm:px-5 sm:shadow-card">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
              <input
                id="medicine-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={t('stock.searchPlaceholder')}
                placeholder={t('stock.searchPlaceholder')}
                className="w-full rounded-full border border-stone-line bg-paper py-2.5 pl-11 pr-10 text-sm text-charcoal placeholder:text-charcoal-muted/80 focus:border-emerald-deep focus:outline-none focus:ring-2 focus:ring-emerald-deep/15"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t('common.close')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-charcoal-muted hover:text-charcoal"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 md:justify-end">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-full border border-stone-line bg-paper px-4 py-2 text-xs font-medium text-charcoal md:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                {t('stock.filters')}
              </button>

              <div className="hidden items-center gap-2 md:flex">
                <select
                  aria-label={t('stock.allAvailability')}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs font-medium text-charcoal"
                >
                  <option value="all">{t('stock.allAvailability')}</option>
                  <option value="in_stock">{t('stock.inStock')}</option>
                  <option value="low_stock">{t('stock.lowStock')}</option>
                  <option value="out_of_stock">{t('stock.outOfStock')}</option>
                </select>
                <select
                  aria-label={t('stock.allClasses')}
                  value={rxOnly}
                  onChange={(e) => setRxOnly(e.target.value as 'all' | 'rx' | 'otc')}
                  className="rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs font-medium text-charcoal"
                >
                  <option value="all">{t('stock.allClasses')}</option>
                  <option value="rx">{t('stock.rxOnly')}</option>
                  <option value="otc">{t('stock.otcOnly')}</option>
                </select>
                <select
                  aria-label={t('stock.sortName')}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs font-medium text-charcoal"
                >
                  <option value="name">{t('stock.sortName')}</option>
                  <option value="mrp_asc">{t('stock.sortPriceAsc')}</option>
                  <option value="mrp_desc">{t('stock.sortPriceDesc')}</option>
                </select>
              </div>

              <div className="inline-flex items-center rounded-full border border-stone-line bg-paper p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`rounded-full p-2 ${viewMode === 'grid' ? 'bg-emerald-deep text-ivory' : 'text-charcoal-muted'}`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  className={`rounded-full p-2 ${viewMode === 'list' ? 'bg-emerald-deep text-ivory' : 'text-charcoal-muted'}`}
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {mobileFiltersOpen && (
            <div className="mt-3 grid grid-cols-1 gap-2 border-t border-stone-line pt-3 sm:grid-cols-3 md:hidden">
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs">
                <option value="all">{t('stock.allAvailability')}</option>
                <option value="in_stock">{t('stock.inStock')}</option>
                <option value="low_stock">{t('stock.lowStock')}</option>
                <option value="out_of_stock">{t('stock.outOfStock')}</option>
              </select>
              <select value={rxOnly} onChange={(e) => setRxOnly(e.target.value as 'all' | 'rx' | 'otc')} className="rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs">
                <option value="all">{t('stock.allClasses')}</option>
                <option value="rx">{t('stock.rxOnly')}</option>
                <option value="otc">{t('stock.otcOnly')}</option>
              </select>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortOption)} className="rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs">
                <option value="name">{t('stock.sortName')}</option>
                <option value="mrp_asc">{t('stock.sortPriceAsc')}</option>
                <option value="mrp_desc">{t('stock.sortPriceDesc')}</option>
              </select>
            </div>
          )}

          <div className="no-scrollbar mt-3.5 flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setActiveCategory('All')}
              className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                activeCategory === 'All' ? 'text-ivory' : 'border border-stone-line bg-paper text-charcoal-soft'
              }`}
            >
              {activeCategory === 'All' && (
                <motion.span
                  layoutId="activeCategoryChip"
                  transition={prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-emerald-deep"
                />
              )}
              <span className="relative z-10">{t('stock.allCategories')}</span>
            </button>
            {categories.map((cat) => {
              const active = activeCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.slug)}
                  className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active ? 'text-ivory' : 'border border-stone-line bg-paper text-charcoal-soft hover:border-emerald-deep/40'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeCategoryChip"
                      transition={prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-emerald-deep"
                    />
                  )}
                  <span className="relative z-10">
                    {locale === 'hi' && cat.name_hi ? cat.name_hi : cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <MedicineCardSkeleton key={i} />)}
          </div>
        ) : status === 'error' || status === 'offline' ? (
          <div className="mt-10 rounded-3xl border border-dashed border-brass-line bg-brass-soft/80 px-6 py-16 text-center">
            <p className="font-editorial text-2xl text-charcoal">{t('stock.errorTitle')}</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-charcoal-muted">{t('common.offlineBody')}</p>
            <button
              type="button"
              onClick={() => void refreshAll()}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-deep px-5 py-2.5 text-sm font-medium text-ivory"
            >
              <RefreshCw className="h-4 w-4" /> {t('common.retry')}
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 px-1">
              <p className="font-mono text-[11px] uppercase tracking-wider text-charcoal-muted">
                {t('stock.showing')} <span className="font-semibold text-charcoal">{filtered.length}</span>{' '}
                {t('stock.itemsOf')} {counts.total} {t('stock.items')}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-deep hover:underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t('common.reset')}
                </button>
              )}
            </div>

            {filtered.length === 0 ? (
              <div className="mt-10 rounded-3xl border border-dashed border-stone-line bg-paper px-6 py-16 text-center">
                <p className="font-editorial text-2xl text-charcoal">{t('stock.emptyTitle')}</p>
                <p className="mx-auto mt-2 max-w-md text-sm text-charcoal-muted">{t('stock.emptyBody')}</p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-deep px-5 py-2.5 text-sm font-medium text-ivory"
                >
                  <RotateCcw className="h-4 w-4" />
                  {t('common.reset')}
                </button>
              </div>
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3'
                    : 'mt-6 flex flex-col gap-3'
                }
              >
                {filtered.map((item) => (
                  <MedicineCard key={item.id} item={item} viewMode={viewMode} onSelect={setSelectedMedicine} />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <MedicineDrawer item={selectedMedicine} onClose={() => setSelectedMedicine(null)} />
    </>
  );
}
