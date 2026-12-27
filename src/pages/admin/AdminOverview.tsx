import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  FileBadge2,
  MessageSquare,
  PackageCheck,
  PackageX,
  Pill,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { supabase } from '../../lib/supabase';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';
import type { AdminSection } from './AdminLayout';

interface OverviewStats {
  total: number;
  inStock: number;
  lowStock: number;
  outStock: number;
  expiringBatches: number;
  expiredBatches: number;
  pendingEnquiries: number;
  verifiedCompliance: number;
  totalCompliance: number;
  lastSync: string | null;
  categoryBreakdown: Array<{ name: string; count: number }>;
  recentAudit: Array<{ id: string; action: string; entity_table: string; created_at: string }>;
  expiringList: Array<{ id: string; batch_number: string; expiry_date: string; quantity: number; medicine_name: string }>;
}

export function AdminOverview({ onNavigate }: { onNavigate: (s: AdminSection) => void }) {
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!supabase) return;
      const today = new Date();
      const soon = new Date(today.getTime() + 60 * 86400000).toISOString().slice(0, 10);
      const todayStr = today.toISOString().slice(0, 10);

      const [medRes, catRes, batchRes, enqRes, phRes, licRes, syncRes, auditRes] = await Promise.all([
        supabase.from('malhar_medicines').select('id,name,stock_status,category_id,is_archived').eq('is_archived', false),
        supabase.from('malhar_medicine_categories').select('id,name'),
        supabase.from('malhar_medicine_batches').select('id,medicine_id,batch_number,expiry_date,quantity,is_active').eq('is_active', true),
        supabase.from('malhar_customer_enquiries').select('id,status'),
        supabase.from('malhar_pharmacists').select('verification_status'),
        supabase.from('malhar_pharmacy_licences').select('verification_status'),
        supabase.from('malhar_stock_sync_logs').select('completed_at,status').order('started_at', { ascending: false }).limit(1),
        supabase.from('malhar_audit_logs').select('id,action,entity_table,created_at').order('created_at', { ascending: false }).limit(6),
      ]);

      const meds = medRes.data ?? [];
      const cats = catRes.data ?? [];
      const batches = batchRes.data ?? [];
      const medMap = new Map(meds.map((m) => [m.id, m.name]));
      const catCounts = new Map<string, number>();
      meds.forEach((m) => {
        const label = cats.find((c) => c.id === m.category_id)?.name ?? 'Uncategorised';
        catCounts.set(label, (catCounts.get(label) ?? 0) + 1);
      });

      const expiring = batches.filter((b) => b.quantity > 0 && b.expiry_date >= todayStr && b.expiry_date <= soon);
      const expired = batches.filter((b) => b.quantity > 0 && b.expiry_date < todayStr);
      const pendingEnq = (enqRes.data ?? []).filter((e) => e.status === 'new' || e.status === 'in_progress').length;
      const allComp = [...(phRes.data ?? []), ...(licRes.data ?? [])].filter(
        (c) => c.verification_status !== 'not_applicable'
      );
      const verifiedComp = allComp.filter((c) => c.verification_status === 'verified').length;

      setStats({
        total: meds.length,
        inStock: meds.filter((m) => m.stock_status === 'in_stock').length,
        lowStock: meds.filter((m) => m.stock_status === 'low_stock').length,
        outStock: meds.filter((m) => m.stock_status === 'out_of_stock').length,
        expiringBatches: expiring.length,
        expiredBatches: expired.length,
        pendingEnquiries: pendingEnq,
        verifiedCompliance: verifiedComp,
        totalCompliance: allComp.length,
        lastSync: syncRes.data?.[0]?.completed_at ?? null,
        categoryBreakdown: Array.from(catCounts.entries()).map(([name, count]) => ({ name, count })),
        recentAudit: (auditRes.data ?? []) as OverviewStats['recentAudit'],
        expiringList: expiring.slice(0, 6).map((b) => ({
          id: b.id,
          batch_number: b.batch_number,
          expiry_date: b.expiry_date,
          quantity: b.quantity,
          medicine_name: medMap.get(b.medicine_id) ?? 'Unknown',
        })),
      });
      setLoading(false);
    };
    void load();
  }, []);

  if (loading || !stats) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl border border-stone-line bg-paper dark:border-white/10 dark:bg-white/5" />
        ))}
      </div>
    );
  }

  const pieData = [
    { name: 'In Stock', value: stats.inStock, color: '#104F49' },
    { name: 'Low Stock', value: stats.lowStock, color: '#9E6D3B' },
    { name: 'Out of Stock', value: stats.outStock, color: '#7D8A85' },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-deep">
            Live Database Metrics
          </p>
          <h1 className="mt-1 font-editorial text-3xl text-charcoal dark:text-ivory">
            Dashboard Overview
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('inventory')}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-deep px-4 py-2 text-xs font-medium text-ivory"
          >
            Manage Stock <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('compliance')}
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-line bg-paper px-4 py-2 text-xs font-medium text-charcoal dark:border-white/15 dark:bg-white/5 dark:text-ivory"
          >
            Compliance Desk
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total Products', value: stats.total, icon: Pill, tone: 'text-emerald-deep dark:text-emerald-300' },
          { label: 'In Stock', value: stats.inStock, icon: PackageCheck, tone: 'text-emerald-deep dark:text-emerald-300' },
          { label: 'Low Stock Alerts', value: stats.lowStock, icon: AlertTriangle, tone: 'text-brass-deep dark:text-brass-line' },
          { label: 'Out of Stock', value: stats.outStock, icon: PackageX, tone: 'text-charcoal-muted dark:text-ivory/70' },
          { label: 'Expiring (≤60d)', value: stats.expiringBatches, icon: Clock, tone: 'text-brass-deep dark:text-brass-line' },
          { label: 'Expired Batches', value: stats.expiredBatches, icon: AlertTriangle, tone: 'text-red-600 dark:text-red-400' },
          { label: 'Pending Enquiries', value: stats.pendingEnquiries, icon: MessageSquare, tone: 'text-emerald-deep dark:text-emerald-300' },
          { label: 'Verified Compliance', value: stats.verifiedCompliance, suffix: ` / ${stats.totalCompliance}`, icon: FileBadge2, tone: 'text-charcoal dark:text-ivory' },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-stone-line bg-paper p-5 shadow-card dark:border-white/10 dark:bg-[#141E1C]"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-charcoal-muted dark:text-ivory/60">
                  {kpi.label}
                </span>
                <Icon className={`h-4 w-4 ${kpi.tone}`} />
              </div>
              <p className={`mt-3 font-editorial text-3xl ${kpi.tone}`}>
                <AnimatedCounter value={kpi.value} />
                {kpi.suffix && <span className="font-mono text-sm text-charcoal-muted">{kpi.suffix}</span>}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-stone-line bg-paper p-5 shadow-card dark:border-white/10 dark:bg-[#141E1C] lg:col-span-5">
          <h2 className="font-editorial text-xl">Inventory Status Split</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={3}>
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 text-xs">
            {pieData.map((d) => (
              <span key={d.name} className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                {d.name}: {d.value}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-stone-line bg-paper p-5 shadow-card dark:border-white/10 dark:bg-[#141E1C] lg:col-span-7">
          <h2 className="font-editorial text-xl">Category-Wise Breakdown</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.categoryBreakdown} margin={{ left: -20, bottom: 20 }}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-22} textAnchor="end" />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#104F49" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Expiring Batches + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-stone-line bg-paper p-5 shadow-card dark:border-white/10 dark:bg-[#141E1C]">
          <h2 className="font-editorial text-xl">Upcoming Batch Expiries (≤60 days)</h2>
          <div className="mt-4 divide-y divide-stone-line dark:divide-white/10">
            {stats.expiringList.length === 0 ? (
              <p className="py-6 text-center text-xs text-charcoal-muted">No active batches expiring in the next 60 days.</p>
            ) : (
              stats.expiringList.map((b) => (
                <div key={b.id} className="flex items-center justify-between py-3 text-xs">
                  <div>
                    <p className="font-medium">{b.medicine_name}</p>
                    <p className="font-mono text-[10px] text-charcoal-muted">
                      Batch {b.batch_number} · Qty {b.quantity}
                    </p>
                  </div>
                  <span className="rounded-full bg-brass-soft px-2.5 py-1 font-mono text-[10px] text-brass-deep">
                    {b.expiry_date}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-stone-line bg-paper p-5 shadow-card dark:border-white/10 dark:bg-[#141E1C]">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl">Recent Admin Activity</h2>
            <span className="font-mono text-[10px] text-charcoal-muted">
              Last Sync: {stats.lastSync ? new Date(stats.lastSync).toLocaleDateString('en-IN') : 'None yet'}
            </span>
          </div>
          <div className="mt-4 divide-y divide-stone-line dark:divide-white/10">
            {stats.recentAudit.length === 0 ? (
              <p className="py-6 text-center text-xs text-charcoal-muted">Audit entries appear as staff make changes.</p>
            ) : (
              stats.recentAudit.map((a) => (
                <div key={a.id} className="flex items-center justify-between py-3 text-xs">
                  <div>
                    <p className="font-mono font-medium">{a.action}</p>
                    <p className="text-[11px] text-charcoal-muted">{a.entity_table}</p>
                  </div>
                  <span className="font-mono text-[10px] text-charcoal-muted">
                    {new Date(a.created_at).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
