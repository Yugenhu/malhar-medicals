import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { storeConfig } from '../config/storeConfig';
import {
  MEDICINE_CATEGORIES,
  SAMPLE_MEDICINES,
  type MedicineCategory,
  type MedicineItem,
  type StockStatus,
} from '../data/medicines';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { SectionEyebrow } from '../components/ui/Reveal';
import { MedicineCard } from '../components/stock/MedicineCard';
import { MedicineDrawer } from '../components/stock/MedicineDrawer';

type SortOption = 'name' | 'mrp_asc' | 'mrp_desc';

export function StockPage() {
  useDocumentMeta(
    `Medicine Stock (Sample) — ${storeConfig.brand.name}`,
    'Searchable illustrative medicine inventory with category filters, MRP placeholders, prescription tags, and stock status indicators.'
  );

  const prefersReduced = useReducedMotion();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<MedicineCategory | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<StockStatus | 'all'>('all');
  const [rxOnly, setRxOnly] = useState<'all' | 'rx' | 'otc'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('name');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedMedicine, setSelectedMedicine] = useState<MedicineItem | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SAMPLE_MEDICINES.filter((item) => {
      if (activeCategory !== 'All' && item.category !== activeCategory) return false;
      if (statusFilter !== 'all' && item.stockStatus !== statusFilter) return false;
      if (rxOnly === 'rx' && !item.prescriptionRequired) return false;
      if (rxOnly === 'otc' && item.prescriptionRequired) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.composition.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.shelfCode.toLowerCase().includes(q)
      );
    }).sort((a, b) => {
      if (sortBy === 'mrp_asc') return a.mrpInr - b.mrpInr;
      if (sortBy === 'mrp_desc') return b.mrpInr - a.mrpInr;
      return a.name.localeCompare(b.name);
    });
  }, [query, activeCategory, statusFilter, rxOnly, sortBy]);

  const counts = useMemo(() => {
    return {
      total: SAMPLE_MEDICINES.length,
      inStock: SAMPLE_MEDICINES.filter((m) => m.stockStatus === 'in_stock').length,
      lowStock: SAMPLE_MEDICINES.filter((m) => m.stockStatus === 'low_stock').length,
      outStock: SAMPLE_MEDICINES.filter((m) => m.stockStatus === 'out_of_stock').length,
    };
  }, []);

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
      {/* Top Banner */}
      <section className="border-b border-stone-line arch-grid">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-14 sm:px-8 lg:pt-20">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <SectionEyebrow>Medicine Stock Catalogue</SectionEyebrow>
              <h1 className="mt-5 font-editorial text-4xl leading-[1.05] tracking-editorial text-charcoal sm:text-5xl lg:text-[3.5rem]">
                Browse sample{' '}
                <span className="italic font-light text-emerald-deep">inventory.</span>
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-charcoal-soft sm:text-base">
                Search by medicine name, salt composition, brand, or category. Select any card to
                view storage notes and prepare a quick availability enquiry.
              </p>
            </div>

            {/* Compact sample count summary */}
            <div className="grid grid-cols-3 gap-2 rounded-2xl border border-stone-line bg-paper p-3 shadow-card sm:gap-3">
              <div className="px-2.5 text-center">
                <span className="block font-mono text-lg font-medium text-emerald-deep">
                  {counts.inStock}
                </span>
                <span className="font-mono text-[9px] uppercase tracking-wider text-charcoal-muted">
                  In Stock
                </span>
              </div>
              <div className="border-x border-stone-line px-3 text-center">
                <span className="block font-mono text-lg font-medium text-brass-deep">
                  {counts.lowStock}
                </span>
                <span className="font-mono text-[9px] uppercase tracking-wider text-charcoal-muted">
                  Low Stock
                </span>
              </div>
              <div className="px-2.5 text-center">
                <span className="block font-mono text-lg font-medium text-charcoal-muted">
                  {counts.outStock}
                </span>
                <span className="font-mono text-[9px] uppercase tracking-wider text-charcoal-muted">
                  Out
                </span>
              </div>
            </div>
          </div>

          {/* Explicit Illustrative Disclaimer */}
          <div className="mt-8 flex items-start gap-3 rounded-2xl border border-dashed border-brass-line bg-brass-soft/85 px-4 py-3.5 text-xs leading-relaxed text-brass-deep sm:items-center sm:px-5 sm:text-sm">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
            <p>
              <strong className="font-semibold text-charcoal">Illustrative Sample Inventory:</strong>{' '}
              Stored locally for Phase 1 frontend preview only. No live stock sync is connected —
              always confirm real-time availability and batch MRP at the store counter.
            </p>
          </div>
        </div>
      </section>

      {/* Search & Filter Console */}
      <section className="mx-auto max-w-7xl px-5 pb-24 pt-8 sm:px-8">
        <div className="sticky top-[4.5rem] z-30 -mx-5 border-b border-stone-line bg-ivory px-5 py-4 sm:mx-0 sm:rounded-2xl sm:border sm:px-5 sm:shadow-card">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
              <label htmlFor="medicine-search" className="sr-only">
                Search medicines by name, composition, or brand
              </label>
              <input
                id="medicine-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search medicine, salt, or brand..."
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

            {/* Mobile Filter Toggle */}
            <div className="flex items-center justify-between gap-2 md:justify-end">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-full border border-stone-line bg-paper px-4 py-2 text-xs font-medium text-charcoal md:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filters
                {hasActiveFilters && (
                  <span className="h-2 w-2 rounded-full bg-emerald-deep" aria-hidden="true" />
                )}
              </button>

              {/* Desktop inline controls */}
              <div className="hidden items-center gap-2 md:flex">
                <select
                  aria-label="Filter by stock status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as StockStatus | 'all')}
                  className="rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs font-medium text-charcoal focus:border-emerald-deep focus:outline-none"
                >
                  <option value="all">All Status</option>
                  <option value="in_stock">In Stock</option>
                  <option value="low_stock">Low Stock</option>
                  <option value="out_of_stock">Out of Stock</option>
                </select>

                <select
                  aria-label="Filter by prescription requirement"
                  value={rxOnly}
                  onChange={(e) => setRxOnly(e.target.value as 'all' | 'rx' | 'otc')}
                  className="rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs font-medium text-charcoal focus:border-emerald-deep focus:outline-none"
                >
                  <option value="all">Rx &amp; OTC</option>
                  <option value="rx">Rx Only</option>
                  <option value="otc">OTC Sample</option>
                </select>

                <select
                  aria-label="Sort medicines"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs font-medium text-charcoal focus:border-emerald-deep focus:outline-none"
                >
                  <option value="name">Sort: A–Z</option>
                  <option value="mrp_asc">MRP: Low to High</option>
                  <option value="mrp_desc">MRP: High to Low</option>
                </select>
              </div>

              {/* View Mode Switch */}
              <div className="inline-flex items-center rounded-full border border-stone-line bg-paper p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  className={`rounded-full p-2 transition-colors ${
                    viewMode === 'grid' ? 'bg-emerald-deep text-ivory' : 'text-charcoal-muted hover:text-charcoal'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                  className={`rounded-full p-2 transition-colors ${
                    viewMode === 'list' ? 'bg-emerald-deep text-ivory' : 'text-charcoal-muted hover:text-charcoal'
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Mobile expandable filter panel */}
          {mobileFiltersOpen && (
            <div className="mt-3 grid grid-cols-1 gap-2 border-t border-stone-line pt-3 sm:grid-cols-3 md:hidden">
              <select
                aria-label="Filter by stock status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StockStatus | 'all')}
                className="rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs text-charcoal"
              >
                <option value="all">All Status</option>
                <option value="in_stock">In Stock</option>
                <option value="low_stock">Low Stock</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
              <select
                aria-label="Filter by prescription requirement"
                value={rxOnly}
                onChange={(e) => setRxOnly(e.target.value as 'all' | 'rx' | 'otc')}
                className="rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs text-charcoal"
              >
                <option value="all">Rx &amp; OTC</option>
                <option value="rx">Rx Only</option>
                <option value="otc">OTC Sample</option>
              </select>
              <select
                aria-label="Sort medicines"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs text-charcoal"
              >
                <option value="name">Sort: A–Z</option>
                <option value="mrp_asc">MRP: Low to High</option>
                <option value="mrp_desc">MRP: High to Low</option>
              </select>
            </div>
          )}

          {/* Category Filter Chips */}
          <div className="no-scrollbar mt-3.5 flex gap-2 overflow-x-auto pb-1">
            {(['All', ...MEDICINE_CATEGORIES] as Array<'All' | MedicineCategory>).map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active ? 'text-ivory' : 'border border-stone-line bg-paper text-charcoal-soft hover:border-emerald-deep/40 hover:text-emerald-deep'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeCategoryChip"
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 380, damping: 32 }
                      }
                      className="absolute inset-0 rounded-full bg-emerald-deep"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Result Count & Reset */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 px-1">
          <p className="font-mono text-[11px] uppercase tracking-wider text-charcoal-muted">
            Showing <span className="font-semibold text-charcoal">{filtered.length}</span> of{' '}
            {counts.total} illustrative entries
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-deep hover:underline hover:underline-offset-4"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-stone-line bg-paper px-6 py-16 text-center">
            <p className="font-editorial text-2xl text-charcoal">No sample medicines match.</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-charcoal-muted">
              Try a broader search term like “Paracetamol” or “Vitamin”, or clear your category and
              status filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-deep px-5 py-2.5 text-sm font-medium text-ivory hover:bg-emerald-ink"
            >
              <RotateCcw className="h-4 w-4" />
              Clear all filters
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
              <MedicineCard
                key={item.id}
                item={item}
                viewMode={viewMode}
                onSelect={setSelectedMedicine}
              />
            ))}
          </div>
        )}
      </section>

      <MedicineDrawer item={selectedMedicine} onClose={() => setSelectedMedicine(null)} />
    </>
  );
}
