import { useCallback, useEffect, useState } from 'react';
import { ImagePlus, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { validateUploadFile } from '../../lib/validation';

interface StoreForm {
  store_name: string;
  store_name_hi: string;
  tagline: string;
  tagline_hi: string;
  proprietor_name: string;
  proprietor_bio: string;
  address_line1: string;
  address_line2: string;
  city_state_pin: string;
  phone_display: string;
  phone_e164: string;
  whatsapp_display: string;
  whatsapp_digits: string;
  email_display: string;
  google_maps_url: string;
  verification_status: string;
  is_preview_data: boolean;
}

interface CmsRow {
  id: string;
  page_slug: string;
  section_key: string;
  title_en: string;
  title_hi: string;
  body_en: string;
  body_hi: string;
  status: string;
}

export function AdminCms() {
  const { hasAnyRole, user } = useAuth();
  const { pushToast } = useToast();
  const canEdit = hasAnyRole(['super_admin', 'store_owner', 'content_editor']);

  const [storeForm, setStoreForm] = useState<StoreForm | null>(null);
  const [sections, setSections] = useState<CmsRow[]>([]);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    if (!supabase) return;
    const [s, c] = await Promise.all([
      supabase.from('malhar_store_profiles').select('*').eq('id', 'primary').maybeSingle(),
      supabase.from('malhar_content_sections').select('id,page_slug,section_key,title_en,title_hi,body_en,body_hi,status').order('page_slug'),
    ]);
    if (s.data) setStoreForm(s.data as StoreForm);
    setSections((c.data ?? []) as CmsRow[]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const saveStore = async () => {
    if (!supabase || !storeForm || !canEdit) return;
    const { error } = await supabase
      .from('malhar_store_profiles')
      .update({
        store_name: storeForm.store_name,
        store_name_hi: storeForm.store_name_hi,
        tagline: storeForm.tagline,
        tagline_hi: storeForm.tagline_hi,
        proprietor_name: storeForm.proprietor_name,
        proprietor_bio: storeForm.proprietor_bio,
        address_line1: storeForm.address_line1,
        address_line2: storeForm.address_line2,
        city_state_pin: storeForm.city_state_pin,
        phone_display: storeForm.phone_display,
        phone_e164: storeForm.phone_e164 || null,
        whatsapp_display: storeForm.whatsapp_display,
        whatsapp_digits: storeForm.whatsapp_digits || null,
        email_display: storeForm.email_display,
        google_maps_url: storeForm.google_maps_url || null,
        verification_status: storeForm.verification_status,
        is_preview_data: storeForm.is_preview_data,
        updated_by: user?.id ?? null,
      })
      .eq('id', 'primary');
    if (error) {
      pushToast('error', 'Save failed', error.message);
      return;
    }
    pushToast('success', 'Store profile published live');
  };

  const saveSection = async (row: CmsRow) => {
    if (!supabase || !canEdit) return;
    const { error } = await supabase
      .from('malhar_content_sections')
      .update({
        title_en: row.title_en,
        title_hi: row.title_hi,
        body_en: row.body_en,
        body_hi: row.body_hi,
        status: row.status,
        published_at: row.status === 'published' ? new Date().toISOString() : null,
        updated_by: user?.id ?? null,
      })
      .eq('id', row.id);
    if (error) {
      pushToast('error', 'Save failed', error.message);
      return;
    }
    pushToast('success', `Updated ${row.page_slug} / ${row.section_key}`);
  };

  const uploadMedia = async (file: File) => {
    if (!supabase || !canEdit) return;
    const err = validateUploadFile(file, ['image/jpeg', 'image/png', 'image/webp', 'image/avif'], 5 * 1024 * 1024);
    if (err) {
      pushToast('error', 'Invalid image', err);
      return;
    }
    setUploading(true);
    try {
      const path = `gallery/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const { error: upErr } = await supabase.storage
        .from('malhar-public-media')
        .upload(path, file, { upsert: false, contentType: file.type });
      if (upErr) throw upErr;
      const { data: pub } = supabase.storage.from('malhar-public-media').getPublicUrl(path);
      await supabase.from('malhar_media_assets').insert({
        bucket: 'malhar-public-media',
        storage_path: path,
        public_url: pub.publicUrl,
        title: file.name,
        category: 'gallery',
        mime_type: file.type,
        file_size_bytes: file.size,
        is_public: true,
        uploaded_by: user?.id ?? null,
      });
      pushToast('success', 'Image uploaded to public media bucket', pub.publicUrl);
    } catch (e) {
      pushToast('error', 'Upload failed', e instanceof Error ? e.message : 'Error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-ledger text-brass-deep">
            Lightweight Bilingual CMS
          </p>
          <h1 className="mt-1 font-editorial text-3xl text-charcoal dark:text-ivory">
            Store Profile &amp; Page Content
          </h1>
        </div>
        {canEdit && (
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-stone-line bg-paper px-4 py-2 text-xs font-medium dark:border-white/15 dark:bg-[#141E1C]">
            <ImagePlus className="h-3.5 w-3.5 text-emerald-deep" />
            {uploading ? 'Uploading...' : 'Upload Store Photo'}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadMedia(f); e.target.value = ''; }} />
          </label>
        )}
      </div>

      {storeForm && (
        <div className="rounded-2xl border border-stone-line bg-paper p-6 shadow-card dark:border-white/10 dark:bg-[#141E1C]">
          <h2 className="font-editorial text-2xl">Store Identity &amp; Contact</h2>
          <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
            <input value={storeForm.store_name} onChange={(e) => setStoreForm({ ...storeForm, store_name: e.target.value })} placeholder="Store Name (EN)" className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
            <input value={storeForm.store_name_hi} onChange={(e) => setStoreForm({ ...storeForm, store_name_hi: e.target.value })} placeholder="Store Name (HI)" className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
            <input value={storeForm.proprietor_name} onChange={(e) => setStoreForm({ ...storeForm, proprietor_name: e.target.value })} placeholder="Proprietor Name" className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
            <input value={storeForm.address_line1} onChange={(e) => setStoreForm({ ...storeForm, address_line1: e.target.value })} placeholder="Address Line 1" className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
            <input value={storeForm.address_line2} onChange={(e) => setStoreForm({ ...storeForm, address_line2: e.target.value })} placeholder="Address Line 2" className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
            <input value={storeForm.city_state_pin} onChange={(e) => setStoreForm({ ...storeForm, city_state_pin: e.target.value })} placeholder="City, State — PIN" className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
            <input value={storeForm.phone_e164 ?? ''} onChange={(e) => setStoreForm({ ...storeForm, phone_e164: e.target.value, phone_display: e.target.value })} placeholder="Phone E.164 (+9198...)" className="rounded-xl border border-stone-line bg-ivory px-3 py-2 font-mono dark:border-white/15 dark:bg-white/5" />
            <input value={storeForm.whatsapp_digits ?? ''} onChange={(e) => setStoreForm({ ...storeForm, whatsapp_digits: e.target.value, whatsapp_display: e.target.value })} placeholder="WhatsApp digits (9198...)" className="rounded-xl border border-stone-line bg-ivory px-3 py-2 font-mono dark:border-white/15 dark:bg-white/5" />
            <input value={storeForm.google_maps_url ?? ''} onChange={(e) => setStoreForm({ ...storeForm, google_maps_url: e.target.value })} placeholder="Google Maps URL" className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
            <select value={storeForm.verification_status} onChange={(e) => setStoreForm({ ...storeForm, verification_status: e.target.value })} className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5">
              <option value="placeholder">Placeholder Details</option>
              <option value="verified">Verified Store Details</option>
            </select>
            <label className="flex items-center gap-2 rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5">
              <input
                type="checkbox"
                checked={storeForm.is_preview_data ?? true}
                onChange={(e) => setStoreForm({ ...storeForm, is_preview_data: e.target.checked })}
              />
              <span>Preview Mode (hides from search indexing)</span>
            </label>
          </div>
          {canEdit && (
            <button type="button" onClick={() => void saveStore()} className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-deep px-5 py-2 text-xs font-medium text-ivory">
              <Save className="h-3.5 w-3.5" /> Save &amp; Publish Profile
            </button>
          )}
        </div>
      )}

      {/* Bilingual CMS Sections */}
      <div className="space-y-4">
        <h2 className="font-editorial text-2xl">Page Content &amp; Legal Copy (EN / HI)</h2>
        {sections.map((sec, idx) => (
          <div key={sec.id} className="space-y-3 rounded-2xl border border-stone-line bg-paper p-5 shadow-card text-xs dark:border-white/10 dark:bg-[#141E1C]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase text-emerald-deep dark:text-emerald-300">
                {sec.page_slug} / {sec.section_key}
              </span>
              <select value={sec.status} onChange={(e) => setSections((prev) => prev.map((x, i) => (i === idx ? { ...x, status: e.target.value } : x)))} className="rounded-full border border-stone-line bg-ivory px-3 py-1 dark:border-white/15 dark:bg-white/5">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="unpublished">Unpublished</option>
              </select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input value={sec.title_en} onChange={(e) => setSections((prev) => prev.map((x, i) => (i === idx ? { ...x, title_en: e.target.value } : x)))} placeholder="Title (EN)" className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
              <input value={sec.title_hi} onChange={(e) => setSections((prev) => prev.map((x, i) => (i === idx ? { ...x, title_hi: e.target.value } : x)))} placeholder="Title (HI)" className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
              <textarea rows={2} value={sec.body_en} onChange={(e) => setSections((prev) => prev.map((x, i) => (i === idx ? { ...x, body_en: e.target.value } : x)))} placeholder="Body (EN)" className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
              <textarea rows={2} value={sec.body_hi} onChange={(e) => setSections((prev) => prev.map((x, i) => (i === idx ? { ...x, body_hi: e.target.value } : x)))} placeholder="Body (HI)" className="rounded-xl border border-stone-line bg-ivory px-3 py-2 dark:border-white/15 dark:bg-white/5" />
            </div>
            {canEdit && (
              <button type="button" onClick={() => void saveSection(sec)} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-deep px-4 py-1.5 font-medium text-ivory">
                <Save className="h-3.5 w-3.5" /> Save Section
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
