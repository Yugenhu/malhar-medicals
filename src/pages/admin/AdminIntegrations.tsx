import { useCallback, useEffect, useState } from 'react';
import { FileSpreadsheet, Link2, RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';

interface SyncLogRow {
  id: string;
  source_type: string;
  status: string;
  rows_processed: number;
  rows_created: number;
  rows_updated: number;
  rows_failed: number;
  started_at: string;
}

export function AdminIntegrations() {
  const { pushToast } = useToast();
  const [logs, setLogs] = useState<SyncLogRow[]>([]);
  const [running, setRunning] = useState(false);

  const load = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from('malhar_stock_sync_logs')
      .select('id,source_type,status,rows_processed,rows_created,rows_updated,rows_failed,started_at')
      .order('started_at', { ascending: false })
      .limit(15);
    setLogs((data ?? []) as SyncLogRow[]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const triggerSheetsSync = async () => {
    if (!supabase) return;
    setRunning(true);
    try {
      const { error } = await supabase.functions.invoke('sync-google-sheets', { body: {} });
      if (error) throw error;
      pushToast('success', 'Google Sheets sync finished');
      await load();
    } catch (err) {
      pushToast(
        'info',
        'Google Sheets not yet authorized',
        err instanceof Error ? err.message : 'Add GOOGLE_SHEETS_API_KEY and GOOGLE_SHEETS_ID in Supabase Edge Function Secrets.'
      );
      await load();
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-deep">
          Authoritative Source: Supabase PostgreSQL
        </p>
        <h1 className="mt-1 font-editorial text-3xl text-charcoal dark:text-ivory">
          Sync &amp; External Integrations
        </h1>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-stone-line bg-paper p-6 shadow-card dark:border-white/10 dark:bg-[#141E1C]">
          <div className="flex items-start justify-between gap-2">
            <FileSpreadsheet className="h-6 w-6 text-emerald-deep" />
            <span className="rounded-full border border-dashed border-brass-line bg-brass-soft px-2.5 py-0.5 font-mono text-[10px] uppercase text-brass-deep">
              Awaiting Secrets
            </span>
          </div>
          <h2 className="mt-4 font-editorial text-2xl">Google Sheets Sync</h2>
          <p className="mt-2 text-xs leading-relaxed text-charcoal-muted">
            Edge Function <code>sync-google-sheets</code> is ready in <code>supabase/functions/</code>.
            Configure <code>GOOGLE_SHEETS_API_KEY</code> and <code>GOOGLE_SHEETS_ID</code> in
            Supabase Secrets before running live synchronization.
          </p>
          <button
            type="button"
            disabled={running}
            onClick={() => void triggerSheetsSync()}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-deep px-4 py-2 text-xs font-medium text-ivory disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${running ? 'animate-spin' : ''}`} />
            {running ? 'Checking Sync...' : 'Test / Run Sync'}
          </button>
        </div>

        <div className="rounded-2xl border border-stone-line bg-paper p-6 shadow-card dark:border-white/10 dark:bg-[#141E1C]">
          <div className="flex items-start justify-between gap-2">
            <Link2 className="h-6 w-6 text-charcoal-muted" />
            <span className="rounded-full border border-stone-line bg-ivory px-2.5 py-0.5 font-mono text-[10px] uppercase text-charcoal-muted dark:border-white/15 dark:bg-white/5">
              Not Connected
            </span>
          </div>
          <h2 className="mt-4 font-editorial text-2xl">Marg ERP / Billing Adapter</h2>
          <p className="mt-2 text-xs leading-relaxed text-charcoal-muted">
            Reserved adapter interface for future authorized exports or documented billing APIs.
            No claim of live Marg ERP connectivity is made until configured and tested.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-stone-line bg-paper p-5 shadow-card dark:border-white/10 dark:bg-[#141E1C]">
        <h2 className="font-editorial text-xl">Synchronization History</h2>
        <table className="mt-4 w-full min-w-[600px] text-left text-xs">
          <thead className="border-b border-stone-line font-mono text-[10px] uppercase text-charcoal-muted dark:border-white/10">
            <tr>
              <th className="py-2">Source</th>
              <th className="py-2">Status</th>
              <th className="py-2">Processed</th>
              <th className="py-2">Created / Updated</th>
              <th className="py-2">Failed</th>
              <th className="py-2">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-line/60 dark:divide-white/10">
            {logs.length === 0 ? (
              <tr><td colSpan={6} className="py-6 text-center text-charcoal-muted">No sync runs logged yet.</td></tr>
            ) : logs.map((l) => (
              <tr key={l.id}>
                <td className="py-2.5 font-mono">{l.source_type}</td>
                <td className="py-2.5 font-mono uppercase">{l.status}</td>
                <td className="py-2.5 font-mono">{l.rows_processed}</td>
                <td className="py-2.5 font-mono">{l.rows_created} / {l.rows_updated}</td>
                <td className="py-2.5 font-mono">{l.rows_failed}</td>
                <td className="py-2.5 font-mono text-charcoal-muted">{new Date(l.started_at).toLocaleString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
