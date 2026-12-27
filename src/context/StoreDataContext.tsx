import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { isSupabaseConfigured } from '../config/env';

export interface LiveStoreProfile {
  id: string;
  store_name: string;
  store_name_hi: string;
  tagline: string;
  tagline_hi: string;
  sub_tagline: string;
  sub_tagline_hi: string;
  established_label: string;
  logo_url: string | null;
  proprietor_name: string;
  proprietor_role: string;
  proprietor_bio: string;
  proprietor_photo_url: string | null;
  proprietor_verified: boolean;
  address_line1: string;
  address_line2: string;
  locality: string;
  city_state_pin: string;
  phone_display: string;
  phone_e164: string | null;
  whatsapp_display: string;
  whatsapp_digits: string | null;
  email_display: string;
  google_maps_url: string | null;
  google_maps_embed_url: string | null;
  parking_note: string;
  business_hours: Array<{ days: string; days_hi?: string; open: string; close: string; display: string; note?: string }>;
  services: Array<{ code: string; title: string; title_hi?: string; summary: string; summary_hi?: string; detail: string; detail_hi?: string }>;
  is_preview_data?: boolean;
  verification_status: 'verified' | 'placeholder';
  updated_at: string;
}

export interface LivePharmacist {
  id: string;
  full_name: string;
  qualification: string;
  photo_path: string | null;
  council_name: string;
  registration_number: string;
  valid_from: string | null;
  valid_until: string | null;
  duty_hours: string;
  is_primary: boolean;
  verification_status: 'verified' | 'pending' | 'expired' | 'placeholder' | 'not_applicable';
}

export interface LiveLicence {
  id: string;
  licence_type: string;
  category: 'drug_licence' | 'tax' | 'trade' | 'other';
  purpose: string;
  licence_number: string;
  issuing_authority: string;
  valid_from: string | null;
  valid_until: string | null;
  retention_note: string;
  verification_status: 'verified' | 'pending' | 'expired' | 'placeholder' | 'not_applicable';
  display_order: number;
}

export interface LiveCategory {
  id: string;
  slug: string;
  name: string;
  name_hi: string;
  sort_order: number;
}

export interface LivePublicMedicine {
  id: string;
  sku: string;
  name: string;
  brand_name: string;
  generic_name: string;
  salt_composition: string;
  manufacturer: string;
  category_id: string | null;
  category_name: string | null;
  category_slug: string | null;
  dosage_form: string;
  strength: string;
  pack_size: string;
  mrp: number;
  stock_status: 'in_stock' | 'low_stock' | 'out_of_stock';
  prescription_class: 'OTC' | 'Rx' | 'Schedule_H' | 'Schedule_H1' | 'Schedule_X';
  prescription_required: boolean;
  storage_requirements: string;
  shelf_code: string;
  image_url: string | null;
  is_featured: boolean;
  is_illustrative: boolean;
  updated_at: string;
}

export interface LiveContentSection {
  id: string;
  page_slug: string;
  section_key: string;
  title_en: string;
  title_hi: string;
  body_en: string;
  body_hi: string;
  payload: Record<string, unknown>;
  status: 'draft' | 'published' | 'unpublished';
  updated_at: string;
}

export type DataStatus = 'loading' | 'ready' | 'error' | 'offline';

interface StoreDataContextValue {
  store: LiveStoreProfile | null;
  pharmacists: LivePharmacist[];
  licences: LiveLicence[];
  categories: LiveCategory[];
  medicines: LivePublicMedicine[];
  content: LiveContentSection[];
  lastSyncedAt: string | null;
  status: DataStatus;
  loading: boolean;
  isPreviewMode: boolean;
  isLiveBackend: boolean;
  error: string | null;
  complianceSummary: { verified: number; required: number; pending: number; notApplicable: number };
  refreshAll: () => Promise<void>;
  getSection: (pageSlug: string, sectionKey: string) => LiveContentSection | undefined;
}

const StoreDataContext = createContext<StoreDataContextValue | undefined>(undefined);

export function StoreDataProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<LiveStoreProfile | null>(null);
  const [pharmacists, setPharmacists] = useState<LivePharmacist[]>([]);
  const [licences, setLicences] = useState<LiveLicence[]>([]);
  const [categories, setCategories] = useState<LiveCategory[]>([]);
  const [medicines, setMedicines] = useState<LivePublicMedicine[]>([]);
  const [content, setContent] = useState<LiveContentSection[]>([]);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [status, setStatus] = useState<DataStatus>(isSupabaseConfigured ? 'loading' : 'offline');
  const [error, setError] = useState<string | null>(null);
  const inFlightRef = useRef<Promise<void> | null>(null);

  const refreshAll = useCallback(async () => {
    if (!supabase) {
      setStatus('offline');
      return;
    }
    if (inFlightRef.current) return inFlightRef.current;

    const task = (async () => {
      try {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          setStatus('offline');
          return;
        }

        const [sRes, pRes, lRes, cRes, mRes, cmsRes] = await Promise.all([
          supabase.from('malhar_store_profiles').select('*').eq('id', 'primary').maybeSingle(),
          supabase.from('malhar_pharmacists').select('id,full_name,qualification,photo_path,council_name,registration_number,valid_from,valid_until,duty_hours,is_primary,verification_status').eq('is_public', true).order('is_primary', { ascending: false }),
          supabase.from('malhar_pharmacy_licences').select('id,licence_type,category,purpose,licence_number,issuing_authority,valid_from,valid_until,retention_note,verification_status,display_order').eq('is_public', true).order('display_order', { ascending: true }),
          supabase.from('malhar_medicine_categories').select('id,slug,name,name_hi,sort_order').eq('is_active', true).order('sort_order', { ascending: true }),
          supabase.from('malhar_public_medicines').select('*').order('name', { ascending: true }),
          supabase.from('malhar_content_sections').select('id,page_slug,section_key,title_en,title_hi,body_en,body_hi,payload,status,updated_at').eq('status', 'published'),
        ]);

        const firstErr = sRes.error || pRes.error || lRes.error || cRes.error || mRes.error || cmsRes.error;
        if (firstErr) {
          setError(firstErr.message);
          setStatus('error');
          return;
        }

        setError(null);
        if (sRes.data) setStore(sRes.data as LiveStoreProfile);
        setPharmacists((pRes.data ?? []) as LivePharmacist[]);
        setLicences((lRes.data ?? []) as LiveLicence[]);
        setCategories((cRes.data ?? []) as LiveCategory[]);
        const meds = (mRes.data ?? []) as LivePublicMedicine[];
        setMedicines(meds);
        setContent((cmsRes.data ?? []) as LiveContentSection[]);

        const newest = meds.reduce<string | null>((acc, item) => {
          if (!acc || item.updated_at > acc) return item.updated_at;
          return acc;
        }, null);
        setLastSyncedAt(newest ?? new Date().toISOString());
        setStatus('ready');
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unable to reach store records.');
        setStatus(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'error');
      } finally {
        inFlightRef.current = null;
      }
    })();

    inFlightRef.current = task;
    return task;
  }, []);

  useEffect(() => {
    void refreshAll();

    const onOnline = () => void refreshAll();
    const onOffline = () => setStatus('offline');
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    if (!supabase) {
      return () => {
        window.removeEventListener('online', onOnline);
        window.removeEventListener('offline', onOffline);
      };
    }

    const channel = supabase
      .channel('malhar-public-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'malhar_medicines' }, () => {
        void refreshAll();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'malhar_store_profiles' }, () => {
        void refreshAll();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'malhar_content_sections' }, () => {
        void refreshAll();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'malhar_pharmacists' }, () => {
        void refreshAll();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'malhar_pharmacy_licences' }, () => {
        void refreshAll();
      })
      .subscribe();

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      void supabase?.removeChannel(channel);
    };
  }, [refreshAll]);

  const getSection = useCallback(
    (pageSlug: string, sectionKey: string) =>
      content.find((s) => s.page_slug === pageSlug && s.section_key === sectionKey),
    [content]
  );

  // Exclude `not_applicable` from required verification denominator!
  const allStatuses = [
    ...pharmacists.map((p) => p.verification_status),
    ...licences.map((l) => l.verification_status),
  ];
  const notApplicable = allStatuses.filter((s) => s === 'not_applicable').length;
  const required = allStatuses.length - notApplicable;
  const verified = allStatuses.filter((s) => s === 'verified').length;
  const pending = Math.max(required - verified, 0);

  const isPreviewMode =
    store?.is_preview_data === true ||
    store?.verification_status === 'placeholder' ||
    medicines.some((m) => m.is_illustrative);

  // Manage robots meta dynamically so fictional preview data & /admin are not indexed
  useEffect(() => {
    const meta = document.querySelector('meta[name="robots"]');
    if (!meta) return;
    if (window.location.pathname.startsWith('/admin') || isPreviewMode) {
      meta.setAttribute('content', 'noindex, nofollow');
    } else {
      meta.setAttribute('content', 'index, follow');
    }
  }, [isPreviewMode]);

  return (
    <StoreDataContext.Provider
      value={{
        store,
        pharmacists,
        licences,
        categories,
        medicines,
        content,
        lastSyncedAt,
        status,
        loading: status === 'loading',
        isPreviewMode,
        isLiveBackend: isSupabaseConfigured && status === 'ready',
        error,
        complianceSummary: { verified, required, pending, notApplicable },
        refreshAll,
        getSection,
      }}
    >
      {children}
    </StoreDataContext.Provider>
  );
}

export function useStoreData(): StoreDataContextValue {
  const ctx = useContext(StoreDataContext);
  if (!ctx) throw new Error('useStoreData must be used inside StoreDataProvider');
  return ctx;
}
