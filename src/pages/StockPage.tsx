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
import { MedicineCardSkeleton } from '../components/ui/Skeleton';

type SortOption = 'name' | 'mrp_asc' | 'mrp_desc';

export function StockPage() {
  const { store, medicines, categories, lastSyncedAt, isLiveBackend, loading, refreshAll } = useStoreData();
  const { locale, t } = useLocale();
  const prefersReduced = useReducedMotion();

  useDocumentMeta(
    `Medicine Stock — ${store?.store_name ?? 'Malhar Medicals'}`,
    'Searchable medicine stock catalogue synced with Supabase. Filter by salt, brand, manufacturer, category, availability, prescription class, and price.'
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
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-14 sm:px-8 lg:pt-20">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <SectionEyebrow>
                {isLiveBackend ? 'Live Synced Catalogue' : 'Medicine Catalogue'}
              </SectionEyebrow>
              <h1 className="mt-5 font-editorial text-4xl leading-[1.05] tracking-editorial text-charcoal sm:text-5xl lg:text-[3.5rem]">
                {t('stock.title')}{' '}
                <span className="italic font-light text-emerald-deep">{t('stock.titleItalic')}</span>
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-charcoal-muted">
                <span>
                  Last updated:{' '}
                  <strong className="font-mono text-charcoal">
                    {lastSyncedAt
                      ? new Date(lastSyncedAt).toLocaleString('en-IN', {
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
                  Refresh
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-2xl border border-stone-line bg-paper p-3 shadow-card sm:gap-3">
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
            </div>
          </div>

          <div className="mt-8 flex items-start gap-3 rounded-2xl border border-dashed border-brass-line bg-brass-soft/85 px-4 py-3.5 text-xs leading-relaxed text-brass-deep sm:items-center sm:px-5 sm:text-sm">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
            <p>
              <strong className="font-semibold text-charcoal">
                {counts.hasIllustrative ? 'Illustrative Sample Entries Present:' : 'Informational Catalogue:'}
              </strong>{' '}
              Internal batch quantities and selling details are hidden from public view. This site
              does not sell medicines online or provide automated medical/dosage recommendations.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-24 pt-8 sm:px-8">
        <div className="sticky top-[4.5rem] z-30 -mx-5 border-b border-stone-line bg-ivory px-5 py-4 sm:mx-0 sm:rounded-2xl sm:border sm:px-5 sm:shadow-card">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
              <label htmlFor="medicine-search" className="sr-only">
                Search medicines
              </label>
              <input
                id="medicine-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('stock.searchPlaceholder')}
                className="w-full rounded-full border border-stone-line bg-paper py-2.5 pl-11 pr-10 text-sm text-charcoal placeholder:text-charcoal-muted/80 focus:border-emerald-deep focus:outline-none focus:ring-2 focus:ring-emerald-deep/15"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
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
                Filters
              </button>

              <div className="hidden items-center gap-2 md:flex">
                <select
                  aria-label="Filter by availability"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs font-medium text-charcoal"
                >
                  <option value="all">All Availability</option>
                  <option value="in_stock">In Stock</option>
                  <option value="low_stock">Low Stock</option>
                  <option value="out_of_stock">Out of Stock</option>
                </select>
                <select
                  aria-label="Filter by prescription class"
                  value={rxOnly}
                  onChange={(e) => setRxOnly(e.target.value as 'all' | 'rx' | 'otc')}
                  className="rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs font-medium text-charcoal"
                >
                  <option value="all">Rx &amp; OTC</option>
                  <option value="rx">Rx Required</option>
                  <option value="otc">OTC Only</option>
                </select>
                <select
                  aria-label="Sort medicines"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs font-medium text-charcoal"
                >
                  <option value="name">Sort: A–Z</option>
                  <option value="mrp_asc">MRP: Low to High</option>
                  <option value="mrp_desc">MRP: High to Low</option>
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
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs"
              >
                <option value="all">All Availability</option>
                <option value="in_stock">In Stock</option>
                <option value="low_stock">Low Stock</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
              <select
                value={rxOnly}
                onChange={(e) => setRxOnly(e.target.value as 'all' | 'rx' | 'otc')}
                className="rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs"
              >
                <option value="all">Rx &amp; OTC</option>
                <option value="rx">Rx Required</option>
                <option value="otc">OTC Only</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs"
              >
                <option value="name">Sort: A–Z</option>
                <option value="mrp_asc">MRP: Low to High</option>
                <option value="mrp_desc">MRP: High to Low</option>
              </select>
            </div>
          )}

          <div className="no-scrollbar mt-3.5 flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setActiveCategory('All')}
              className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                activeCategory === 'All'
                  ? 'text-ivory'
                  : 'border border-stone-line bg-paper text-charcoal-soft'
              }`}
            >
              {activeCategory === 'All' && (
                <motion.span
                  layoutId="activeCategoryChip"
                  transition={prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-emerald-deep"
                />
              )}
              <span className="relative z-10">{locale === 'hi' ? 'सभी' : 'All'}</span>
            </button>
            {categories.map((cat) => {
              const active = activeCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.slug)}
                  className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'text-ivory'
                      : 'border border-stone-line bg-paper text-charcoal-soft hover:border-emerald-deep/40'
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

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 px-1">
          <p className="font-mono text-[11px] uppercase tracking-wider text-charcoal-muted">
            Showing <span className="font-semibold text-charcoal">{filtered.length}</span> of{' '}
            {counts.total} items
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-deep hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <MedicineCardSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-stone-line bg-paper px-6 py-16 text-center">
            <p className="font-editorial text-2xl text-charcoal">No matching medicines found.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-deep px-5 py-2.5 text-sm font-medium text-ivory"
            >
              <RotateCcw className="h-4 w-4" />
              Clear filters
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
      </section>

      <MedicineDrawer item={selectedMedicine} onClose={() => setSelectedMedicine(null)} />
    </>
  );
}
