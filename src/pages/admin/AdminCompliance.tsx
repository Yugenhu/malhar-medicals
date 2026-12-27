import { useCallback, useEffect, useState } from 'react';
import { Eye, FileUp, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { validateUploadFile } from '../../lib/validation';

interface PharmacistRow {
  id: string;
  full_name: string;
  qualification: string;
  council_name: string;
  registration_number: string;
  valid_from: string | null;
  valid_until: string | null;
  duty_hours: string;
  verification_status: string;
}

interface LicenceRow {
  id: string;
  licence_type: string;
  licence_number: string;
  issuing_authority: string;
  valid_from: string | null;
  valid_until: string | null;
  verification_status: string;
}

interface CompDocRow {
  id: string;
  title: string;
  storage_path: string;
  mime_type: string;
  verification_status: string;
  created_at: string;
}

export function AdminCompliance() {
  const { hasAnyRole, user } = useAuth();
  const { pushToast } = useToast();
  const canEdit = hasAnyRole(['super_admin', 'store_owner', 'pharmacist']);

  const [pharmacists, setPharmacists] = useState<PharmacistRow[]>([]);
  const [licences, setLicences] = useState<LicenceRow[]>([]);
  const [docs, setDocs] = useState<CompDocRow[]>([]);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    if (!supabase) return;
    const [p, l, d] = await Promise.all([
      supabase.from('malhar_pharmacists').select('*').order('is_primary', { ascending: false }),
      supabase.from('malhar_pharmacy_licences').select('*').order('display_order', { ascending: true }),
      supabase.from('malhar_compliance_documents').select('id,title,storage_path,mime_type,verification_status,created_at').order('created_at', { ascending: false }),
    ]);
    setPharmacists((p.data ?? []) as PharmacistRow[]);
    setLicences((l.data ?? []) as LicenceRow[]);
    setDocs((d.data ?? []) as CompDocRow[]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const savePharmacist = async (ph: PharmacistRow) => {
    if (!supabase || !canEdit) return;
    const { error } = await supabase
      .from('malhar_pharmacists')
      .update({
        full_name: ph.full_name,
        qualification: ph.qualification,
        council_name: ph.council_name,
        registration_number: ph.registration_number,
        valid_from: ph.valid_from || null,
        valid_until: ph.valid_until || null,
        duty_hours: ph.duty_hours,
        verification_status: ph.verification_status,
      })
      .eq('id', ph.id);
    if (error) {
      pushToast('error', 'Update failed', error.message);
      return;
    }
    pushToast('success', 'Pharmacist record saved');
    await load();
  };

  const saveLicence = async (lic: LicenceRow) => {
    if (!supabase || !canEdit) return;
    const { error } = await supabase
      .from('malhar_pharmacy_licences')
      .update({
        licence_number: lic.licence_number,
        issuing_authority: lic.issuing_authority,
        valid_from: lic.valid_from || null,
        valid_until: lic.valid_until || null,
        verification_status: lic.verification_status,
      })
      .eq('id', lic.id);
    if (error) {
      pushToast('error', 'Update failed', error.message);
      return;
    }
    pushToast('success', `${lic.licence_type} saved`);
    await load();
  };

  const uploadPrivateDoc = async (file: File) => {
    if (!supabase || !canEdit) return;
    const err = validateUploadFile(
      file,
      ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
      10 * 1024 * 1024
    );
    if (err) {
      pushToast('error', 'Invalid document', err);
      return;
    }
    setUploading(true);
    try {
      const path = `records/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const { error: upErr } = await supabase.storage
        .from('malhar-compliance-docs')
        .upload(path, file, { upsert: false, contentType: file.type });
      if (upErr) throw upErr;
      const { error: dbErr } = await supabase.from('malhar_compliance_documents').insert({
        title: file.name,
        storage_bucket: 'malhar-compliance-docs',
        storage_path: path,
        mime_type: file.type,
        file_size_bytes: file.size,
        verification_status: 'pending',
        uploaded_by: user?.id ?? null,
      });
      if (dbErr) throw dbErr;
      pushToast('success', 'Uploaded to private compliance storage', 'Marked as pending review — never auto-verified.');
      await load();
    } catch (e) {
      pushToast('error', 'Upload failed', e instanceof Error ? e.message : 'Check permissions');
    } finally {
      setUploading(false);
    }
  };

  const viewSignedDoc = async (storagePath: string) => {
    if (!supabase) return;
    const { data, error } = await supabase.storage
      .from('malhar-compliance-docs')
      .createSignedUrl(storagePath, 120);
    if (error || !data?.signedUrl) {
      pushToast('error', 'Could not generate signed link', error?.message);
      return;
    }
    window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-deep">
          Private Regulatory Desk
        </p>
        <h1 className="mt-1 font-editorial text-3xl text-charcoal dark:text-ivory">
          Pharmacist &amp; Licence Management
        </h1>
        <p className="mt-1 text-xs text-charcoal-muted">
          Documents uploaded here stay private in <code>malhar-compliance-docs</code> and are never
          automatically marked government-verified.
        </p>
      </div>

      {/* Pharmacists */}
      <div className="space-y-4">
        <h2 className="font-editorial text-2xl">Registered Pharmacist</h2>
        {pharmacists.map((ph, idx) => (
          <div key={ph.id} className="grid gap-3 rounded-2xl border border-stone-line bg-paper p-5 shadow-card dark:border-white/10 dark:bg-[#141E1C] sm:grid-cols-2 lg:grid-cols-3 text-xs">
            <input value={ph.full_name} onChange={(e) => setPharmacists((prev) => prev.map((x, i) => (i === idx ? { ...x, full_name: e.target.value } : x)))} placeholder="Full Legal Name" className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
            <input value={ph.qualification} onChange={(e) => setPharmacists((prev) => prev.map((x, i) => (i === idx ? { ...x, qualification: e.target.value } : x)))} placeholder="Qualification" className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
            <input value={ph.council_name} onChange={(e) => setPharmacists((prev) => prev.map((x, i) => (i === idx ? { ...x, council_name: e.target.value } : x)))} placeholder="Pharmacy Council" className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
            <input value={ph.registration_number} onChange={(e) => setPharmacists((prev) => prev.map((x, i) => (i === idx ? { ...x, registration_number: e.target.value } : x)))} placeholder="Registration Number" className="rounded-xl border border-stone-line bg-ivory px-3 py-2 font-mono dark:border-white/15 dark:bg-white/5" />
            <input value={ph.duty_hours} onChange={(e) => setPharmacists((prev) => prev.map((x, i) => (i === idx ? { ...x, duty_hours: e.target.value } : x)))} placeholder="Duty Hours" className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
            <select value={ph.verification_status} onChange={(e) => setPharmacists((prev) => prev.map((x, i) => (i === idx ? { ...x, verification_status: e.target.value } : x)))} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5">
              <option value="placeholder">Placeholder</option>
              <option value="pending">Pending Review</option>
              <option value="verified">Admin Verified</option>
              <option value="expired">Expired</option>
              <option value="not_applicable">Not Applicable</option>
            </select>
            {canEdit && (
              <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
                <button type="button" onClick={() => void savePharmacist(ph)} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-deep px-4 py-2 font-medium text-ivory">
                  <Save className="h-3.5 w-3.5" /> Save Pharmacist
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Licences */}
      <div className="space-y-4">
        <h2 className="font-editorial text-2xl">Drug Licences, GSTIN &amp; Trade Registrations</h2>
        {licences.map((lic, idx) => (
          <div key={lic.id} className="grid gap-3 rounded-2xl border border-stone-line bg-paper p-5 shadow-card dark:border-white/10 dark:bg-[#141E1C] sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <div className="flex items-center font-mono font-semibold text-emerald-deep dark:text-emerald-300">{lic.licence_type}</div>
            <input value={lic.licence_number} onChange={(e) => setLicences((prev) => prev.map((x, i) => (i === idx ? { ...x, licence_number: e.target.value } : x)))} placeholder="Licence Number" className="rounded-xl border border-stone-line bg-ivory px-3 py-2 font-mono dark:border-white/15 dark:bg-white/5" />
            <input type="date" value={lic.valid_until ?? ''} onChange={(e) => setLicences((prev) => prev.map((x, i) => (i === idx ? { ...x, valid_until: e.target.value } : x)))} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
            <div className="flex items-center gap-2">
              <select value={lic.verification_status} onChange={(e) => setLicences((prev) => prev.map((x, i) => (i === idx ? { ...x, verification_status: e.target.value } : x)))} className="flex-1 rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5">
                <option value="placeholder">Placeholder</option>
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="expired">Expired</option>
                <option value="not_applicable">N/A</option>
              </select>
              {canEdit && (
                <button type="button" onClick={() => void saveLicence(lic)} className="rounded-xl bg-emerald-deep p-2 text-ivory">
                  <Save className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Private Documents */}
      <div className="rounded-2xl border border-stone-line bg-paper p-5 shadow-card dark:border-white/10 dark:bg-[#141E1C]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-editorial text-xl">Private Supporting Documents</h2>
          {canEdit && (
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-emerald-deep px-4 py-2 text-xs font-medium text-ivory">
              <FileUp className="h-3.5 w-3.5" />
              {uploading ? 'Uploading...' : 'Upload PDF / Image'}
              <input
                type="file"
                accept="application/pdf,image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void uploadPrivateDoc(f);
                  e.target.value = '';
                }}
              />
            </label>
          )}
        </div>
        <div className="mt-4 divide-y divide-stone-line text-xs dark:divide-white/10">
          {docs.length === 0 ? (
            <p className="py-6 text-center text-charcoal-muted">No compliance documents uploaded yet.</p>
          ) : docs.map((d) => (
            <div key={d.id} className="flex items-center justify-between py-3">
              <div>
                <p className="font-medium">{d.title}</p>
                <p className="font-mono text-[10px] text-charcoal-muted">{d.verification_status} · {new Date(d.created_at).toLocaleDateString('en-IN')}</p>
              </div>
              <button type="button" onClick={() => void viewSignedDoc(d.storage_path)} className="inline-flex items-center gap-1 rounded-full border border-stone-line px-3 py-1 hover:border-emerald-deep dark:border-white/15">
                <Eye className="h-3.5 w-3.5" /> View (Signed 2m)
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
