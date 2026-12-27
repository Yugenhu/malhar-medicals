import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function AdminUsers() {
  const { roles } = useAuth();
  const { pushToast } = useToast();
  const [allRoles, setAllRoles] = useState<Array<{ code: string; label: string; description: string }>>([]);
  const [audit, setAudit] = useState<Array<{ id: string; action: string; entity_table: string; created_at: string }>>([]);
  const [qrUri, setQrUri] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.from('malhar_roles').select('code,label,description').then(({ data }) => {
      setAllRoles((data ?? []) as typeof allRoles);
    });
    supabase.from('malhar_audit_logs').select('id,action,entity_table,created_at').order('created_at', { ascending: false }).limit(20).then(({ data }) => {
      setAudit((data ?? []) as typeof audit);
    });
  }, []);

  const enrollMfa = async () => {
    if (!supabase) return;
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Malhar Admin TOTP' });
    if (error) {
      pushToast('error', 'MFA enrollment failed', error.message);
      return;
    }
    setQrUri(data.totp.qr_code);
    pushToast('info', 'Scan the QR code with your authenticator app');
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-deep">
          Security &amp; RBAC Governance
        </p>
        <h1 className="mt-1 font-editorial text-3xl text-charcoal dark:text-ivory">
          Roles, MFA &amp; Audit Logs
        </h1>
      </div>

      {/* MFA Enrollment */}
      <div className="rounded-2xl border border-stone-line bg-paper p-6 shadow-card dark:border-white/10 dark:bg-[#141E1C]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-emerald-deep" />
            <div>
              <h2 className="font-editorial text-xl">Optional Two-Factor Authentication (TOTP)</h2>
              <p className="text-xs text-charcoal-muted">Your active roles: <strong>{roles.join(', ') || 'None'}</strong></p>
            </div>
          </div>
          <button type="button" onClick={() => void enrollMfa()} className="rounded-full bg-emerald-deep px-4 py-2 text-xs font-medium text-ivory">
            Enroll Authenticator App
          </button>
        </div>
        {qrUri && (
          <div className="mt-4 inline-block rounded-2xl border border-stone-line bg-white p-3">
            <img src={qrUri} alt="TOTP QR code" className="h-44 w-44" />
          </div>
        )}
      </div>

      {/* Role Matrix */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {allRoles.map((r) => (
          <div key={r.code} className="rounded-2xl border border-stone-line bg-paper p-5 shadow-card dark:border-white/10 dark:bg-[#141E1C]">
            <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-deep dark:text-emerald-300">
              {r.code}
            </span>
            <h3 className="mt-1 font-editorial text-xl">{r.label}</h3>
            <p className="mt-1.5 text-xs text-charcoal-muted">{r.description}</p>
          </div>
        ))}
      </div>

      {/* Audit Trail */}
      <div className="rounded-2xl border border-stone-line bg-paper p-5 shadow-card dark:border-white/10 dark:bg-[#141E1C]">
        <h2 className="font-editorial text-xl">Recent Audit Trail</h2>
        <div className="mt-4 divide-y divide-stone-line/70 text-xs dark:divide-white/10">
          {audit.length === 0 ? (
            <p className="py-6 text-center text-charcoal-muted">No audit events recorded yet (or restricted to Owner / Super Admin).</p>
          ) : audit.map((a) => (
            <div key={a.id} className="flex items-center justify-between py-2.5">
              <div>
                <span className="font-mono font-medium">{a.action}</span>
                <span className="ml-2 text-charcoal-muted">{a.entity_table}</span>
              </div>
              <span className="font-mono text-[10px] text-charcoal-muted">{new Date(a.created_at).toLocaleString('en-IN')}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
