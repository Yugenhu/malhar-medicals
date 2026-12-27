import { useCallback, useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface EnquiryRow {
  id: string;
  reference_code: string;
  customer_name: string;
  contact_phone: string | null;
  enquiry_type: string;
  medicine_name_snapshot: string | null;
  message: string;
  status: 'new' | 'in_progress' | 'resolved' | 'closed' | 'archived';
  admin_notes: string;
  created_at: string;
}

export function AdminEnquiries() {
  const { hasAnyRole } = useAuth();
  const { pushToast } = useToast();
  const canEdit = hasAnyRole(['super_admin', 'store_owner', 'pharmacist', 'inventory_manager']);
  const [rows, setRows] = useState<EnquiryRow[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data } = await supabase
      .from('malhar_customer_enquiries')
      .select('id,reference_code,customer_name,contact_phone,enquiry_type,medicine_name_snapshot,message,status,admin_notes,created_at')
      .order('created_at', { ascending: false });
    setRows((data ?? []) as EnquiryRow[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const updateStatus = async (id: string, status: EnquiryRow['status']) => {
    if (!supabase || !canEdit) return;
    const { error } = await supabase.from('malhar_customer_enquiries').update({ status }).eq('id', id);
    if (error) {
      pushToast('error', 'Failed to update status', error.message);
      return;
    }
    pushToast('success', `Marked as ${status.replace('_', ' ')}`);
    await load();
  };

  const shown = filter === 'all' ? rows : rows.filter((r) => r.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-deep">
            Voluntary Customer Requests
          </p>
          <h1 className="mt-1 font-editorial text-3xl text-charcoal dark:text-ivory">
            Enquiries Inbox ({shown.length})
          </h1>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-full border border-stone-line bg-paper px-4 py-2 text-xs dark:border-white/15 dark:bg-[#141E1C]"
        >
          <option value="all">All Status</option>
          <option value="new">New</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="space-y-3">
        {loading ? (
          <p className="py-10 text-center text-xs text-charcoal-muted">Loading enquiries...</p>
        ) : shown.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-line bg-paper p-10 text-center text-sm text-charcoal-muted dark:border-white/15 dark:bg-[#141E1C]">
            No enquiries in this status view.
          </div>
        ) : (
          shown.map((e) => {
            const digits = e.contact_phone?.replace(/\D/g, '') ?? '';
            return (
              <div key={e.id} className="rounded-2xl border border-stone-line bg-paper p-5 shadow-card dark:border-white/10 dark:bg-[#141E1C]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-deep dark:text-emerald-300">
                      {e.reference_code} · {e.enquiry_type.replace('_', ' ')}
                    </span>
                    <h2 className="mt-1 font-editorial text-xl">{e.customer_name}</h2>
                    {e.medicine_name_snapshot && (
                      <p className="text-xs font-medium text-brass-deep">Medicine: {e.medicine_name_snapshot}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {digits && (
                      <a
                        href={`https://wa.me/${digits}?text=${encodeURIComponent(`Hello ${e.customer_name}, regarding your Malhar Medicals enquiry (${e.reference_code}): `)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-mist px-3 py-1.5 text-[11px] font-medium text-emerald-ink"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Reply
                      </a>
                    )}
                    <select
                      disabled={!canEdit}
                      value={e.status}
                      onChange={(ev) => void updateStatus(e.id, ev.target.value as EnquiryRow['status'])}
                      className="rounded-full border border-stone-line bg-ivory px-3 py-1.5 text-[11px] font-medium dark:border-white/15 dark:bg-white/5"
                    >
                      <option value="new">New</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                </div>
                <p className="mt-3 rounded-xl bg-ivory p-3 text-sm text-charcoal-soft dark:bg-white/5 dark:text-ivory/80">
                  {e.message}
                </p>
                <p className="mt-2 font-mono text-[10px] text-charcoal-muted">
                  {e.contact_phone || 'No phone provided'} · {new Date(e.created_at).toLocaleString('en-IN')}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
