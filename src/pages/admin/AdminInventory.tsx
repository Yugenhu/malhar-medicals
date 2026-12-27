import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Archive,
  Download,
  Edit3,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Upload,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { downloadCsv, parseCsv } from '../../lib/csv';
import { formatInr } from '../../data/medicines';
import { StockStatusBadge } from '../../components/ui/StatusBadge';

interface MedRow {
  id: string;
  sku: string;
  name: string;
  brand_name: string;
  salt_composition: string;
  manufacturer: string;
  category_id: string | null;
  dosage_form: string;
  strength: string;
  pack_size: string;
  mrp: number;
  total_quantity: number;
  min_stock_threshold: number;
  stock_status: 'in_stock' | 'low_stock' | 'out_of_stock';
  prescription_class: 'OTC' | 'Rx' | 'Schedule_H' | 'Schedule_H1' | 'Schedule_X';
  storage_requirements: string;
  shelf_code: string;
  barcode: string | null;
  is_public: boolean;
  is_featured: boolean;
  is_illustrative: boolean;
  is_archived: boolean;
  row_version: number;
}

interface BatchRow {
  id: string;
  medicine_id: string;
  batch_number: string;
  expiry_date: string;
  mrp: number;
  quantity: number;
}

export function AdminInventory({ globalSearch }: { globalSearch: string }) {
  const { hasAnyRole, user } = useAuth();
  const { pushToast } = useToast();
  const canEdit = hasAnyRole(['super_admin', 'store_owner', 'pharmacist', 'inventory_manager']);
  const fileRef = useRef<HTMLInputElement>(null);

  const [meds, setMeds] = useState<MedRow[]>([]);
  const [batches, setBatches] = useState<BatchRow[]>([]);
  const [cats, setCats] = useState<Array<{ id: string; name: string }>>([]);
  const [showArchived, setShowArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<MedRow> | null>(null);
  const [adjustTarget, setAdjustTarget] = useState<{ med: MedRow; batches: BatchRow[] } | null>(null);
  const [selectedBatchId, setSelectedBatchId] = useState('');
  const [delta, setDelta] = useState(0);
  const [adjReason, setAdjReason] = useState('');
  const [newBatchNo, setNewBatchNo] = useState('');
  const [newBatchExpiry, setNewBatchExpiry] = useState('');
  const [newBatchQty, setNewBatchQty] = useState(10);

  const load = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const [mRes, bRes, cRes] = await Promise.all([
      supabase.from('malhar_medicines').select('*').order('name', { ascending: true }),
      supabase.from('malhar_medicine_batches').select('id,medicine_id,batch_number,expiry_date,mrp,quantity').eq('is_active', true).order('expiry_date', { ascending: true }),
      supabase.from('malhar_medicine_categories').select('id,name').order('sort_order', { ascending: true }),
    ]);
    setMeds((mRes.data ?? []) as MedRow[]);
    setBatches((bRes.data ?? []) as BatchRow[]);
    setCats((cRes.data ?? []) as Array<{ id: string; name: string }>);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return meds.filter((m) => {
      if (showArchived !== m.is_archived) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.sku.toLowerCase().includes(q) ||
        m.salt_composition.toLowerCase().includes(q) ||
        (m.barcode ?? '').toLowerCase().includes(q) ||
        m.brand_name.toLowerCase().includes(q)
      );
    });
  }, [meds, globalSearch, showArchived]);

  const handleSaveMedicine = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !editing || !canEdit) return;
    try {
      const payload = {
        sku: editing.sku?.trim(),
        name: editing.name?.trim(),
        brand_name: editing.brand_name?.trim() ?? '',
        salt_composition: editing.salt_composition?.trim() ?? '',
        manufacturer: editing.manufacturer?.trim() ?? '',
        category_id: editing.category_id || null,
        dosage_form: editing.dosage_form?.trim() || 'Tablet',
        strength: editing.strength?.trim() ?? '',
        pack_size: editing.pack_size?.trim() ?? '',
        mrp: Number(editing.mrp ?? 0),
        min_stock_threshold: Math.max(0, Number(editing.min_stock_threshold ?? 5)),
        prescription_class: editing.prescription_class ?? 'OTC',
        storage_requirements: editing.storage_requirements?.trim() || 'Store below 30°C.',
        shelf_code: editing.shelf_code?.trim() ?? '',
        barcode: editing.barcode?.trim() || null,
        is_public: editing.is_public ?? true,
        is_featured: editing.is_featured ?? false,
        is_illustrative: false,
        updated_by: user?.id ?? null,
      };
      if (editing.id) {
        const { error } = await supabase.from('malhar_medicines').update(payload).eq('id', editing.id);
        if (error) throw error;
        pushToast('success', 'Medicine updated');
      } else {
        const { error } = await supabase.from('malhar_medicines').insert(payload);
        if (error) throw error;
        pushToast('success', 'Medicine added');
      }
      setEditing(null);
      await load();
    } catch (err) {
      pushToast('error', 'Save failed', err instanceof Error ? err.message : 'Check fields');
    }
  };

  const toggleArchive = async (m: MedRow) => {
    if (!supabase || !canEdit) return;
    const actionLabel = m.is_archived ? 'restore' : 'archive';
    if (!window.confirm(`Are you sure you want to ${actionLabel} "${m.name}"?`)) return;
    const { error } = await supabase
      .from('malhar_medicines')
      .update({ is_archived: !m.is_archived })
      .eq('id', m.id);
    if (error) {
      pushToast('error', 'Action failed', error.message);
      return;
    }
    pushToast('success', m.is_archived ? 'Medicine restored' : 'Medicine archived');
    await load();
  };

  const handleAdjustStock = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !adjustTarget || !selectedBatchId) return;
    const { error } = await supabase.rpc('malhar_adjust_stock', {
      p_batch_id: selectedBatchId,
      p_delta: Number(delta),
      p_transaction_type: delta >= 0 ? 'restock' : 'adjustment',
      p_reason: adjReason || 'Admin desk stock adjustment',
      p_expected_medicine_version: adjustTarget.med.row_version,
    });
    if (error) {
      pushToast('error', 'Adjustment rejected', error.message);
      return;
    }
    pushToast('success', 'Stock updated atomically');
    setAdjustTarget(null);
    setDelta(0);
    setAdjReason('');
    await load();
  };

  const handleAddBatch = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !adjustTarget) return;
    const { error } = await supabase.from('malhar_medicine_batches').insert({
      medicine_id: adjustTarget.med.id,
      batch_number: newBatchNo.trim(),
      expiry_date: newBatchExpiry,
      mrp: adjustTarget.med.mrp,
      quantity: Math.max(0, Number(newBatchQty)),
    });
    if (error) {
      pushToast('error', 'Batch creation failed', error.message);
      return;
    }
    pushToast('success', 'Batch added');
    setNewBatchNo('');
    setNewBatchExpiry('');
    setAdjustTarget(null);
    await load();
  };

  const handleExport = () => {
    downloadCsv(
      `malhar-inventory-${new Date().toISOString().slice(0, 10)}.csv`,
      ['SKU', 'Name', 'Brand', 'Salt', 'Manufacturer', 'MRP', 'TotalQty', 'Status', 'RxClass', 'Shelf', 'Barcode'],
      filtered.map((m) => [m.sku, m.name, m.brand_name, m.salt_composition, m.manufacturer, m.mrp, m.total_quantity, m.stock_status, m.prescription_class, m.shelf_code, m.barcode ?? ''])
    );
    pushToast('success', 'Inventory CSV exported');
  };

  const handleCsvImport = async (file: File) => {
    if (!supabase || !canEdit) return;
    const text = await file.text();
    const { rows } = parseCsv(text);
    let created = 0;
    let updated = 0;
    let failed = 0;
    for (const r of rows) {
      const sku = r.SKU || r.sku;
      const name = r.Name || r.name;
      if (!sku || !name) continue;
      const existing = meds.find((m) => m.sku === sku);
      const payload = {
        sku,
        name,
        brand_name: r.Brand || r.brand_name || '',
        salt_composition: r.Salt || r.salt_composition || '',
        manufacturer: r.Manufacturer || r.manufacturer || '',
        mrp: Math.max(0, Number(r.MRP || r.mrp || 0)),
        shelf_code: r.Shelf || r.shelf_code || '',
        is_illustrative: false,
        source_system: 'csv_import',
      };
      const { error } = existing
        ? await supabase.from('malhar_medicines').update(payload).eq('id', existing.id)
        : await supabase.from('malhar_medicines').insert(payload);
      if (error) failed++;
      else if (existing) updated++;
      else created++;
    }
    await supabase.from('malhar_stock_sync_logs').insert({
      source_type: 'csv_import',
      status: failed === 0 ? 'success' : 'partial',
      rows_processed: rows.length,
      rows_created: created,
      rows_updated: updated,
      rows_failed: failed,
      triggered_by: user?.id ?? null,
      completed_at: new Date().toISOString(),
    });
    pushToast('success', 'CSV import completed', `${created} created · ${updated} updated · ${failed} failed`);
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-deep">
            Batch-Tracked Inventory
          </p>
          <h1 className="mt-1 font-editorial text-3xl text-charcoal dark:text-ivory">
            Medicine Inventory ({filtered.length})
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowArchived((v) => !v)}
            className="rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs font-medium dark:border-white/15 dark:bg-white/5"
          >
            {showArchived ? 'Show Active' : 'Show Archived'}
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs font-medium dark:border-white/15 dark:bg-white/5"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          {canEdit && (
            <>
              <input
                ref={fileRef}
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleCsvImport(f);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-line bg-paper px-3.5 py-2 text-xs font-medium dark:border-white/15 dark:bg-white/5"
              >
                <Upload className="h-3.5 w-3.5" /> Import CSV
              </button>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    sku: `MLR-${Date.now().toString().slice(-5)}`,
                    mrp: 0,
                    min_stock_threshold: 5,
                    prescription_class: 'OTC',
                    is_public: true,
                    dosage_form: 'Tablet',
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-deep px-4 py-2 text-xs font-medium text-ivory"
              >
                <Plus className="h-3.5 w-3.5" /> Add Medicine
              </button>
            </>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-stone-line bg-paper shadow-card dark:border-white/10 dark:bg-[#141E1C]">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="border-b border-stone-line bg-cream/60 font-mono text-[10px] uppercase tracking-wider text-charcoal-muted dark:border-white/10 dark:bg-white/5 dark:text-ivory/60">
            <tr>
              <th className="px-4 py-3">SKU / Name</th>
              <th className="px-4 py-3">Brand / Salt</th>
              <th className="px-4 py-3">MRP</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Class</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-line/70 dark:divide-white/10">
            {loading ? (
              <tr><td colSpan={7} className="p-8 text-center text-charcoal-muted">Loading inventory...</td></tr>
            ) : filtered.map((m) => (
              <tr key={m.id} className="hover:bg-ivory/70 dark:hover:bg-white/5">
                <td className="px-4 py-3">
                  <p className="font-medium text-charcoal dark:text-ivory">{m.name}</p>
                  <p className="font-mono text-[10px] text-charcoal-muted">
                    {m.sku} {m.is_illustrative ? '· SAMPLE' : ''}
                  </p>
                </td>
                <td className="px-4 py-3 max-w-[220px]">
                  <p className="truncate">{m.brand_name || '—'}</p>
                  <p className="truncate text-[11px] text-charcoal-muted">{m.salt_composition}</p>
                </td>
                <td className="px-4 py-3 font-mono font-medium">{formatInr(Number(m.mrp))}</td>
                <td className="px-4 py-3 font-mono font-semibold">{m.total_quantity}</td>
                <td className="px-4 py-3"><StockStatusBadge status={m.stock_status} /></td>
                <td className="px-4 py-3 font-mono text-[10px]">{m.prescription_class.replace('_', ' ')}</td>
                <td className="px-4 py-3 text-right">
                  {canEdit && (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          const mb = batches.filter((b) => b.medicine_id === m.id);
                          setAdjustTarget({ med: m, batches: mb });
                          setSelectedBatchId(mb[0]?.id ?? '');
                        }}
                        title="Batches & Stock Adjustment"
                        className="rounded-lg border border-stone-line p-1.5 hover:border-emerald-deep dark:border-white/15"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditing(m)}
                        title="Edit"
                        className="rounded-lg border border-stone-line p-1.5 hover:border-emerald-deep dark:border-white/15"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleArchive(m)}
                        title={m.is_archived ? 'Restore' : 'Archive'}
                        className="rounded-lg border border-stone-line p-1.5 hover:border-brass dark:border-white/15"
                      >
                        {m.is_archived ? <RotateCcw className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Medicine Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4">
          <form onSubmit={handleSaveMedicine} className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-stone-line bg-paper p-6 shadow-2xl dark:border-white/10 dark:bg-[#141E1C]">
            <div className="flex items-center justify-between border-b border-stone-line pb-3 dark:border-white/10">
              <h2 className="font-editorial text-2xl">{editing.id ? 'Edit Medicine' : 'Add Medicine'}</h2>
              <button type="button" onClick={() => setEditing(null)}><X className="h-4 w-4" /></button>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 text-xs">
              <input required placeholder="SKU *" value={editing.sku ?? ''} onChange={(e) => setEditing({ ...editing, sku: e.target.value })} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
              <input required placeholder="Medicine Name *" value={editing.name ?? ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
              <input placeholder="Brand Name" value={editing.brand_name ?? ''} onChange={(e) => setEditing({ ...editing, brand_name: e.target.value })} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
              <input placeholder="Manufacturer" value={editing.manufacturer ?? ''} onChange={(e) => setEditing({ ...editing, manufacturer: e.target.value })} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
              <input placeholder="Salt Composition" value={editing.salt_composition ?? ''} onChange={(e) => setEditing({ ...editing, salt_composition: e.target.value })} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 sm:col-span-2 dark:border-white/15 dark:bg-white/5" />
              <select value={editing.category_id ?? ''} onChange={(e) => setEditing({ ...editing, category_id: e.target.value })} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5">
                <option value="">Select Category</option>
                {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <select value={editing.prescription_class ?? 'OTC'} onChange={(e) => setEditing({ ...editing, prescription_class: e.target.value as MedRow['prescription_class'] })} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5">
                <option value="OTC">OTC</option>
                <option value="Rx">Rx</option>
                <option value="Schedule_H">Schedule H</option>
                <option value="Schedule_H1">Schedule H1</option>
                <option value="Schedule_X">Schedule X</option>
              </select>
              <input type="number" step="0.01" min="0" placeholder="MRP (INR)" value={editing.mrp ?? 0} onChange={(e) => setEditing({ ...editing, mrp: Number(e.target.value) })} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
              <input type="number" min="0" placeholder="Min Stock Threshold" value={editing.min_stock_threshold ?? 5} onChange={(e) => setEditing({ ...editing, min_stock_threshold: Number(e.target.value) })} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
              <input placeholder="Pack Size" value={editing.pack_size ?? ''} onChange={(e) => setEditing({ ...editing, pack_size: e.target.value })} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
              <input placeholder="Shelf Code" value={editing.shelf_code ?? ''} onChange={(e) => setEditing({ ...editing, shelf_code: e.target.value })} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
              <input placeholder="Barcode (optional)" value={editing.barcode ?? ''} onChange={(e) => setEditing({ ...editing, barcode: e.target.value })} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 sm:col-span-2 dark:border-white/15 dark:bg-white/5" />
              <label className="flex items-center gap-2"><input type="checkbox" checked={editing.is_public ?? true} onChange={(e) => setEditing({ ...editing, is_public: e.target.checked })} /> Publicly Visible</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={editing.is_featured ?? false} onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })} /> Featured on Home</label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded-full border border-stone-line px-4 py-2 text-xs">Cancel</button>
              <button type="submit" className="rounded-full bg-emerald-deep px-5 py-2 text-xs font-medium text-ivory">Save Medicine</button>
            </div>
          </form>
        </div>
      )}

      {/* Batch & Atomic Stock Adjust Modal */}
      {adjustTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-stone-line bg-paper p-6 shadow-2xl dark:border-white/10 dark:bg-[#141E1C]">
            <div className="flex items-center justify-between border-b border-stone-line pb-3 dark:border-white/10">
              <div>
                <h2 className="font-editorial text-xl">{adjustTarget.med.name}</h2>
                <p className="font-mono text-[10px] text-charcoal-muted">v{adjustTarget.med.row_version} · Atomic RPC adjustment</p>
              </div>
              <button type="button" onClick={() => setAdjustTarget(null)}><X className="h-4 w-4" /></button>
            </div>

            {adjustTarget.batches.length > 0 && (
              <form onSubmit={handleAdjustStock} className="mt-4 space-y-3 border-b border-stone-line pb-5 text-xs dark:border-white/10">
                <p className="font-semibold">Adjust Existing Batch Quantity</p>
                <select value={selectedBatchId} onChange={(e) => setSelectedBatchId(e.target.value)} className="w-full rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5">
                  {adjustTarget.batches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.batch_number} — Qty {b.quantity} — Exp {b.expiry_date}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" required placeholder="Delta (+10 or -2)" value={delta} onChange={(e) => setDelta(Number(e.target.value))} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
                  <input placeholder="Reason" value={adjReason} onChange={(e) => setAdjReason(e.target.value)} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
                </div>
                <button type="submit" className="rounded-full bg-emerald-deep px-4 py-2 font-medium text-ivory">Apply Atomic Adjustment</button>
              </form>
            )}

            <form onSubmit={handleAddBatch} className="mt-4 space-y-3 text-xs">
              <p className="font-semibold">Add New Batch</p>
              <div className="grid grid-cols-3 gap-2">
                <input required placeholder="Batch No." value={newBatchNo} onChange={(e) => setNewBatchNo(e.target.value)} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
                <input type="date" required value={newBatchExpiry} onChange={(e) => setNewBatchExpiry(e.target.value)} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
                <input type="number" min="0" required placeholder="Qty" value={newBatchQty} onChange={(e) => setNewBatchQty(Number(e.target.value))} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
              </div>
              <button type="submit" className="rounded-full border border-emerald-deep px-4 py-2 font-medium text-emerald-deep dark:text-emerald-300">Add Batch</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
