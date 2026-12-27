-- ============================================================================
-- MALHAR MEDICALS — 001: NORMALIZED SCHEMA, CONSTRAINTS, INDEXES & RLS
-- Target: Supabase PostgreSQL 17 (Project: Medical Clients, isolated malhar_* prefix)
-- NOTE: Does NOT touch existing medical_clients, medical_admins,
--       pharmacy_publications, or kasaudhan_public_profile tables.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Non-exposed internal schema for authorization helper functions & triggers
CREATE SCHEMA IF NOT EXISTS malhar_internal;
REVOKE ALL ON SCHEMA malhar_internal FROM PUBLIC;
GRANT USAGE ON SCHEMA malhar_internal TO authenticated;

-- ----------------------------------------------------------------------------
-- UTILITY: automatic updated_at trigger
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION malhar_internal.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := timezone('utc', now());
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. ROLES & PROFILES (RBAC)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.malhar_roles (
  code text PRIMARY KEY CHECK (code IN (
    'super_admin',
    'store_owner',
    'pharmacist',
    'inventory_manager',
    'content_editor',
    'read_only_staff'
  )),
  label text NOT NULL,
  description text NOT NULL,
  permissions jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.malhar_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text,
  phone text,
  avatar_path text,
  is_active boolean NOT NULL DEFAULT true,
  preferred_locale text NOT NULL DEFAULT 'en' CHECK (preferred_locale IN ('en', 'hi')),
  preferred_theme text NOT NULL DEFAULT 'light' CHECK (preferred_theme IN ('light', 'dark')),
  last_seen_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.malhar_user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.malhar_profiles(id) ON DELETE CASCADE,
  role_code text NOT NULL REFERENCES public.malhar_roles(code) ON DELETE RESTRICT,
  assigned_by uuid REFERENCES public.malhar_profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, role_code)
);

CREATE INDEX IF NOT EXISTS idx_malhar_user_roles_user ON public.malhar_user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_malhar_user_roles_role ON public.malhar_user_roles(role_code);

-- Authorization helper functions in non-exposed schema (never use user_metadata!)
CREATE OR REPLACE FUNCTION malhar_internal.has_any_role(required_roles text[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.malhar_user_roles ur
    JOIN public.malhar_profiles p ON p.id = ur.user_id
    WHERE ur.user_id = (SELECT auth.uid())
      AND p.is_active = true
      AND ur.role_code = ANY(required_roles)
  );
$$;

CREATE OR REPLACE FUNCTION malhar_internal.is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT malhar_internal.has_any_role(ARRAY[
    'super_admin',
    'store_owner',
    'pharmacist',
    'inventory_manager',
    'content_editor',
    'read_only_staff'
  ]);
$$;

REVOKE ALL ON FUNCTION malhar_internal.has_any_role(text[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION malhar_internal.has_any_role(text[]) TO authenticated;
REVOKE ALL ON FUNCTION malhar_internal.is_staff() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION malhar_internal.is_staff() TO authenticated;

-- ----------------------------------------------------------------------------
-- 2. STORE PROFILE & SETTINGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.malhar_store_profiles (
  id text PRIMARY KEY DEFAULT 'primary' CHECK (id = 'primary'),
  store_name text NOT NULL DEFAULT 'Malhar Medicals',
  store_name_hi text NOT NULL DEFAULT 'मल्हार मेडिकल्स',
  tagline text NOT NULL DEFAULT 'Independent Neighbourhood Pharmacy',
  tagline_hi text NOT NULL DEFAULT 'स्वतंत्र स्थानीय फार्मेसी',
  sub_tagline text NOT NULL DEFAULT 'Dispensing care with clarity, patience, and honest guidance.',
  sub_tagline_hi text NOT NULL DEFAULT 'स्पष्टता, धैर्य और विश्वसनीय मार्गदर्शन के साथ औषधि वितरण।',
  established_label text NOT NULL DEFAULT 'Est. [Year Placeholder]',
  logo_url text,
  proprietor_name text NOT NULL DEFAULT '[Proprietor Full Name — Placeholder]',
  proprietor_role text NOT NULL DEFAULT 'Proprietor & Store Steward',
  proprietor_bio text NOT NULL DEFAULT '',
  proprietor_photo_url text,
  proprietor_verified boolean NOT NULL DEFAULT false,
  address_line1 text NOT NULL DEFAULT '[Shop No. & Building Name — Placeholder]',
  address_line2 text NOT NULL DEFAULT '[Street / Main Road, Near Landmark — Placeholder]',
  locality text NOT NULL DEFAULT '[Locality / Ward — Placeholder]',
  city_state_pin text NOT NULL DEFAULT '[City], [State] — [PIN Code]',
  phone_display text NOT NULL DEFAULT '+91 [00000 00000]',
  phone_e164 text,
  whatsapp_display text NOT NULL DEFAULT '+91 [00000 00000]',
  whatsapp_digits text,
  email_display text NOT NULL DEFAULT '[store-email@yourdomain.in]',
  google_maps_url text,
  google_maps_embed_url text,
  parking_note text DEFAULT '',
  business_hours jsonb NOT NULL DEFAULT '[]'::jsonb,
  holiday_schedule jsonb NOT NULL DEFAULT '[]'::jsonb,
  store_description text DEFAULT '',
  store_description_hi text DEFAULT '',
  services jsonb NOT NULL DEFAULT '[]'::jsonb,
  verification_status text NOT NULL DEFAULT 'placeholder' CHECK (verification_status IN ('verified', 'placeholder')),
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  updated_by uuid REFERENCES public.malhar_profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.malhar_website_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_public boolean NOT NULL DEFAULT true,
  description text,
  updated_by uuid REFERENCES public.malhar_profiles(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- ----------------------------------------------------------------------------
-- 3. PHARMACISTS, LICENCES & PRIVATE COMPLIANCE DOCUMENTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.malhar_pharmacists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  qualification text NOT NULL DEFAULT '',
  photo_path text,
  council_name text NOT NULL DEFAULT '',
  registration_number text NOT NULL DEFAULT '',
  valid_from date,
  valid_until date,
  duty_hours text NOT NULL DEFAULT '',
  is_primary boolean NOT NULL DEFAULT false,
  is_public boolean NOT NULL DEFAULT true,
  verification_status text NOT NULL DEFAULT 'placeholder'
    CHECK (verification_status IN ('verified', 'pending', 'expired', 'placeholder', 'not_applicable')),
  admin_note text DEFAULT '',
  verified_at timestamptz,
  verified_by uuid REFERENCES public.malhar_profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CHECK (valid_until IS NULL OR valid_from IS NULL OR valid_until >= valid_from)
);

CREATE TABLE IF NOT EXISTS public.malhar_pharmacy_licences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  licence_type text NOT NULL, -- e.g. 'Form 20', 'Form 21', 'Form 20B / 21B', 'GSTIN', 'Trade Licence'
  category text NOT NULL DEFAULT 'drug_licence' CHECK (category IN ('drug_licence', 'tax', 'trade', 'other')),
  purpose text NOT NULL DEFAULT '',
  licence_number text NOT NULL DEFAULT '',
  issuing_authority text NOT NULL DEFAULT '',
  issued_date date,
  valid_from date,
  valid_until date,
  retention_note text DEFAULT '',
  is_public boolean NOT NULL DEFAULT true,
  verification_status text NOT NULL DEFAULT 'placeholder'
    CHECK (verification_status IN ('verified', 'pending', 'expired', 'placeholder', 'not_applicable')),
  display_order integer NOT NULL DEFAULT 0,
  updated_by uuid REFERENCES public.malhar_profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CHECK (valid_until IS NULL OR valid_from IS NULL OR valid_until >= valid_from)
);

CREATE TABLE IF NOT EXISTS public.malhar_compliance_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  licence_id uuid REFERENCES public.malhar_pharmacy_licences(id) ON DELETE SET NULL,
  pharmacist_id uuid REFERENCES public.malhar_pharmacists(id) ON DELETE SET NULL,
  title text NOT NULL,
  storage_bucket text NOT NULL DEFAULT 'malhar-compliance-docs',
  storage_path text NOT NULL,
  mime_type text NOT NULL,
  file_size_bytes bigint NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 10485760),
  is_public_disclosed boolean NOT NULL DEFAULT false,
  verification_status text NOT NULL DEFAULT 'pending'
    CHECK (verification_status IN ('pending', 'admin_reviewed', 'expired', 'not_applicable')),
  notes text DEFAULT '',
  uploaded_by uuid REFERENCES public.malhar_profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_malhar_comp_docs_licence ON public.malhar_compliance_documents(licence_id);
CREATE INDEX IF NOT EXISTS idx_malhar_comp_docs_pharmacist ON public.malhar_compliance_documents(pharmacist_id);

-- ----------------------------------------------------------------------------
-- 4. MEDICINES, CATEGORIES, BATCHES & TRANSACTIONAL INVENTORY
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.malhar_medicine_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  name_hi text NOT NULL DEFAULT '',
  description text DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.malhar_medicines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sku text UNIQUE NOT NULL,
  name text NOT NULL,
  brand_name text NOT NULL DEFAULT '',
  generic_name text NOT NULL DEFAULT '',
  salt_composition text NOT NULL DEFAULT '',
  manufacturer text NOT NULL DEFAULT '',
  category_id uuid REFERENCES public.malhar_medicine_categories(id) ON DELETE SET NULL,
  dosage_form text NOT NULL DEFAULT 'Tablet',
  strength text NOT NULL DEFAULT '',
  pack_size text NOT NULL DEFAULT '',
  mrp numeric(10, 2) NOT NULL DEFAULT 0 CHECK (mrp >= 0),
  selling_price numeric(10, 2) CHECK (selling_price IS NULL OR selling_price >= 0),
  total_quantity integer NOT NULL DEFAULT 0 CHECK (total_quantity >= 0),
  min_stock_threshold integer NOT NULL DEFAULT 5 CHECK (min_stock_threshold >= 0),
  stock_status text NOT NULL DEFAULT 'out_of_stock'
    CHECK (stock_status IN ('in_stock', 'low_stock', 'out_of_stock')),
  prescription_class text NOT NULL DEFAULT 'OTC'
    CHECK (prescription_class IN ('OTC', 'Rx', 'Schedule_H', 'Schedule_H1', 'Schedule_X')),
  prescription_required boolean NOT NULL DEFAULT false,
  storage_requirements text NOT NULL DEFAULT 'Store in a cool, dry place below 30°C.',
  shelf_code text NOT NULL DEFAULT '',
  barcode text UNIQUE,
  image_url text,
  is_public boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  is_illustrative boolean NOT NULL DEFAULT false,
  is_archived boolean NOT NULL DEFAULT false,
  source_system text NOT NULL DEFAULT 'manual'
    CHECK (source_system IN ('manual', 'csv_import', 'google_sheets', 'marg_erp')),
  row_version integer NOT NULL DEFAULT 1,
  updated_by uuid REFERENCES public.malhar_profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_malhar_meds_category ON public.malhar_medicines(category_id);
CREATE INDEX IF NOT EXISTS idx_malhar_meds_public_active ON public.malhar_medicines(is_public, is_archived, stock_status);
CREATE INDEX IF NOT EXISTS idx_malhar_meds_name_trgm ON public.malhar_medicines USING gin (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_malhar_meds_salt_trgm ON public.malhar_medicines USING gin (salt_composition gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_malhar_meds_brand_trgm ON public.malhar_medicines USING gin (brand_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_malhar_meds_barcode ON public.malhar_medicines(barcode) WHERE barcode IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.malhar_medicine_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  medicine_id uuid NOT NULL REFERENCES public.malhar_medicines(id) ON DELETE CASCADE,
  batch_number text NOT NULL,
  mfg_date date,
  expiry_date date NOT NULL,
  mrp numeric(10, 2) NOT NULL DEFAULT 0 CHECK (mrp >= 0),
  quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  supplier_name text DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (medicine_id, batch_number),
  CHECK (mfg_date IS NULL OR expiry_date >= mfg_date)
);

CREATE INDEX IF NOT EXISTS idx_malhar_batches_medicine ON public.malhar_medicine_batches(medicine_id);
CREATE INDEX IF NOT EXISTS idx_malhar_batches_expiry ON public.malhar_medicine_batches(expiry_date) WHERE is_active = true AND quantity > 0;

CREATE TABLE IF NOT EXISTS public.malhar_inventory_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  medicine_id uuid NOT NULL REFERENCES public.malhar_medicines(id) ON DELETE CASCADE,
  batch_id uuid REFERENCES public.malhar_medicine_batches(id) ON DELETE SET NULL,
  transaction_type text NOT NULL CHECK (transaction_type IN (
    'opening', 'restock', 'sale_out', 'adjustment', 'return_in', 'expiry_writeoff', 'import_sync'
  )),
  quantity_delta integer NOT NULL,
  previous_quantity integer NOT NULL CHECK (previous_quantity >= 0),
  new_quantity integer NOT NULL CHECK (new_quantity >= 0),
  reason text NOT NULL DEFAULT '',
  source text NOT NULL DEFAULT 'admin_ui',
  performed_by uuid REFERENCES public.malhar_profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_malhar_inv_tx_medicine ON public.malhar_inventory_transactions(medicine_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_malhar_inv_tx_batch ON public.malhar_inventory_transactions(batch_id);

-- Automatic stock recalculation trigger (medicine.total_quantity & stock_status)
CREATE OR REPLACE FUNCTION malhar_internal.compute_stock_status(qty integer, threshold integer)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = ''
AS $$
  SELECT CASE
    WHEN qty <= 0 THEN 'out_of_stock'
    WHEN qty <= GREATEST(threshold, 1) THEN 'low_stock'
    ELSE 'in_stock'
  END;
$$;

CREATE OR REPLACE FUNCTION malhar_internal.sync_medicine_stock_from_batches()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  target_med_id uuid;
  new_total integer;
  thresh integer;
BEGIN
  target_med_id := COALESCE(NEW.medicine_id, OLD.medicine_id);

  SELECT COALESCE(SUM(quantity), 0)
  INTO new_total
  FROM public.malhar_medicine_batches
  WHERE medicine_id = target_med_id
    AND is_active = true
    AND expiry_date >= CURRENT_DATE;

  SELECT min_stock_threshold
  INTO thresh
  FROM public.malhar_medicines
  WHERE id = target_med_id;

  UPDATE public.malhar_medicines
  SET total_quantity = COALESCE(new_total, 0),
      stock_status = malhar_internal.compute_stock_status(COALESCE(new_total, 0), COALESCE(thresh, 5)),
      row_version = row_version + 1,
      updated_at = timezone('utc', now())
  WHERE id = target_med_id;

  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_malhar_batches_sync_stock ON public.malhar_medicine_batches;
CREATE TRIGGER trg_malhar_batches_sync_stock
AFTER INSERT OR UPDATE OR DELETE ON public.malhar_medicine_batches
FOR EACH ROW EXECUTE FUNCTION malhar_internal.sync_medicine_stock_from_batches();

-- Keep stock_status accurate whenever threshold changes manually on medicine
CREATE OR REPLACE FUNCTION malhar_internal.before_medicine_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.stock_status := malhar_internal.compute_stock_status(NEW.total_quantity, NEW.min_stock_threshold);
  NEW.prescription_required := NEW.prescription_class <> 'OTC';
  NEW.updated_at := timezone('utc', now());
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_malhar_med_before_write ON public.malhar_medicines;
CREATE TRIGGER trg_malhar_med_before_write
BEFORE INSERT OR UPDATE ON public.malhar_medicines
FOR EACH ROW EXECUTE FUNCTION malhar_internal.before_medicine_update();

-- ----------------------------------------------------------------------------
-- 5. SYNC LOGS, ENQUIRIES, CMS, MEDIA, NOTIFICATIONS, AUDIT LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.malhar_stock_sync_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_type text NOT NULL CHECK (source_type IN ('csv_import', 'google_sheets', 'marg_erp', 'manual_bulk')),
  status text NOT NULL CHECK (status IN ('queued', 'running', 'success', 'partial', 'failed')),
  authoritative_source text NOT NULL DEFAULT 'supabase',
  rows_processed integer NOT NULL DEFAULT 0,
  rows_created integer NOT NULL DEFAULT 0,
  rows_updated integer NOT NULL DEFAULT 0,
  rows_skipped integer NOT NULL DEFAULT 0,
  rows_failed integer NOT NULL DEFAULT 0,
  error_summary jsonb NOT NULL DEFAULT '[]'::jsonb,
  triggered_by uuid REFERENCES public.malhar_profiles(id) ON DELETE SET NULL,
  started_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  completed_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_malhar_sync_logs_started ON public.malhar_stock_sync_logs(started_at DESC);

CREATE TABLE IF NOT EXISTS public.malhar_customer_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code text UNIQUE NOT NULL DEFAULT ('MLR-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  customer_name text NOT NULL,
  contact_phone text,
  enquiry_type text NOT NULL DEFAULT 'availability_check'
    CHECK (enquiry_type IN ('availability_check', 'refill_enquiry', 'hours_directions', 'general')),
  medicine_id uuid REFERENCES public.malhar_medicines(id) ON DELETE SET NULL,
  medicine_name_snapshot text,
  message text NOT NULL CHECK (char_length(message) <= 1200),
  consent_given boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'in_progress', 'resolved', 'closed', 'archived')),
  admin_notes text DEFAULT '',
  assigned_to uuid REFERENCES public.malhar_profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_malhar_enquiries_status ON public.malhar_customer_enquiries(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_malhar_enquiries_medicine ON public.malhar_customer_enquiries(medicine_id);

CREATE TABLE IF NOT EXISTS public.malhar_content_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_slug text NOT NULL,
  section_key text NOT NULL,
  title_en text NOT NULL DEFAULT '',
  title_hi text NOT NULL DEFAULT '',
  body_en text NOT NULL DEFAULT '',
  body_hi text NOT NULL DEFAULT '',
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'unpublished')),
  version integer NOT NULL DEFAULT 1,
  revisions jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_by uuid REFERENCES public.malhar_profiles(id) ON DELETE SET NULL,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (page_slug, section_key)
);

CREATE TABLE IF NOT EXISTS public.malhar_media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket text NOT NULL,
  storage_path text NOT NULL,
  public_url text,
  title text NOT NULL DEFAULT '',
  alt_text text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'general' CHECK (category IN ('hero', 'gallery', 'product', 'proprietor', 'pharmacist', 'logo', 'compliance', 'general')),
  mime_type text NOT NULL,
  file_size_bytes bigint NOT NULL CHECK (file_size_bytes > 0),
  width integer,
  height integer,
  is_public boolean NOT NULL DEFAULT true,
  uploaded_by uuid REFERENCES public.malhar_profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (bucket, storage_path)
);

CREATE TABLE IF NOT EXISTS public.malhar_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_user_id uuid REFERENCES public.malhar_profiles(id) ON DELETE CASCADE,
  target_role text REFERENCES public.malhar_roles(code) ON DELETE CASCADE,
  severity text NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'critical')),
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  entity_type text,
  entity_id text,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_malhar_notifications_unread ON public.malhar_notifications(is_read, created_at DESC);

CREATE TABLE IF NOT EXISTS public.malhar_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.malhar_profiles(id) ON DELETE SET NULL,
  actor_email text,
  action text NOT NULL,
  entity_table text NOT NULL,
  entity_id text,
  diff jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_malhar_audit_created ON public.malhar_audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_malhar_audit_entity ON public.malhar_audit_logs(entity_table, entity_id);

-- Attach updated_at triggers
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'malhar_profiles',
    'malhar_store_profiles',
    'malhar_pharmacists',
    'malhar_pharmacy_licences',
    'malhar_compliance_documents',
    'malhar_medicine_categories',
    'malhar_medicine_batches',
    'malhar_customer_enquiries',
    'malhar_content_sections'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', t, t);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION malhar_internal.set_updated_at();', t, t);
  END LOOP;
END;
$$;

-- ----------------------------------------------------------------------------
-- 6. ENABLE ROW LEVEL SECURITY ON EVERY MALHAR TABLE
-- ----------------------------------------------------------------------------
ALTER TABLE public.malhar_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.malhar_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.malhar_user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.malhar_store_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.malhar_website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.malhar_pharmacists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.malhar_pharmacy_licences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.malhar_compliance_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.malhar_medicine_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.malhar_medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.malhar_medicine_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.malhar_inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.malhar_stock_sync_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.malhar_customer_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.malhar_content_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.malhar_media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.malhar_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.malhar_audit_logs ENABLE ROW LEVEL SECURITY;

-- Explicit table grants (Data API exposure with RLS active)
GRANT SELECT ON public.malhar_store_profiles,
                public.malhar_website_settings,
                public.malhar_pharmacists,
                public.malhar_pharmacy_licences,
                public.malhar_medicine_categories,
                public.malhar_medicines,
                public.malhar_content_sections,
                public.malhar_media_assets
  TO anon, authenticated;

GRANT ALL ON public.malhar_roles,
             public.malhar_profiles,
             public.malhar_user_roles,
             public.malhar_store_profiles,
             public.malhar_website_settings,
             public.malhar_pharmacists,
             public.malhar_pharmacy_licences,
             public.malhar_compliance_documents,
             public.malhar_medicine_categories,
             public.malhar_medicines,
             public.malhar_medicine_batches,
             public.malhar_inventory_transactions,
             public.malhar_stock_sync_logs,
             public.malhar_customer_enquiries,
             public.malhar_content_sections,
             public.malhar_media_assets,
             public.malhar_notifications,
             public.malhar_audit_logs
  TO authenticated;

-- ---- Policies: malhar_roles ----
CREATE POLICY "malhar_roles_select_staff" ON public.malhar_roles
  FOR SELECT TO authenticated
  USING (malhar_internal.is_staff());

-- ---- Policies: malhar_profiles ----
CREATE POLICY "malhar_profiles_select_own_or_admin" ON public.malhar_profiles
  FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()) OR malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner']));

CREATE POLICY "malhar_profiles_update_own_or_admin" ON public.malhar_profiles
  FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()) OR malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner']))
  WITH CHECK (id = (SELECT auth.uid()) OR malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner']));

-- ---- Policies: malhar_user_roles ----
CREATE POLICY "malhar_user_roles_select_own_or_admin" ON public.malhar_user_roles
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner']));

CREATE POLICY "malhar_user_roles_manage_super_admin" ON public.malhar_user_roles
  FOR ALL TO authenticated
  USING (malhar_internal.has_any_role(ARRAY['super_admin']))
  WITH CHECK (malhar_internal.has_any_role(ARRAY['super_admin']));

-- ---- Policies: malhar_store_profiles ----
CREATE POLICY "malhar_store_anon_read" ON public.malhar_store_profiles FOR SELECT TO anon USING (status = 'published');
CREATE POLICY "malhar_store_auth_read" ON public.malhar_store_profiles FOR SELECT TO authenticated USING (status = 'published' OR malhar_internal.is_staff());

CREATE POLICY "malhar_store_update_authorized" ON public.malhar_store_profiles
  FOR UPDATE TO authenticated
  USING (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'content_editor']))
  WITH CHECK (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'content_editor']));

-- ---- Policies: malhar_website_settings ----
CREATE POLICY "malhar_settings_anon_read" ON public.malhar_website_settings FOR SELECT TO anon USING (is_public = true);
CREATE POLICY "malhar_settings_auth_read" ON public.malhar_website_settings FOR SELECT TO authenticated USING (is_public = true OR malhar_internal.is_staff());

CREATE POLICY "malhar_settings_manage_admin" ON public.malhar_website_settings
  FOR ALL TO authenticated
  USING (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner']))
  WITH CHECK (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner']));

-- ---- Policies: malhar_pharmacists ----
CREATE POLICY "malhar_pharmacists_anon_read" ON public.malhar_pharmacists FOR SELECT TO anon USING (is_public = true);
CREATE POLICY "malhar_pharmacists_auth_read" ON public.malhar_pharmacists FOR SELECT TO authenticated USING (is_public = true OR malhar_internal.is_staff());

CREATE POLICY "malhar_pharmacists_manage_compliance" ON public.malhar_pharmacists
  FOR ALL TO authenticated
  USING (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist']))
  WITH CHECK (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist']));

-- ---- Policies: malhar_pharmacy_licences ----
CREATE POLICY "malhar_licences_anon_read" ON public.malhar_pharmacy_licences FOR SELECT TO anon USING (is_public = true);
CREATE POLICY "malhar_licences_auth_read" ON public.malhar_pharmacy_licences FOR SELECT TO authenticated USING (is_public = true OR malhar_internal.is_staff());

CREATE POLICY "malhar_licences_manage_compliance" ON public.malhar_pharmacy_licences
  FOR ALL TO authenticated
  USING (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist']))
  WITH CHECK (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist']));

-- ---- Policies: malhar_compliance_documents (STRICTLY PRIVATE unless explicitly disclosed & signed) ----
CREATE POLICY "malhar_comp_docs_select_authorized" ON public.malhar_compliance_documents
  FOR SELECT TO authenticated
  USING (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist']));

CREATE POLICY "malhar_comp_docs_insert_authorized" ON public.malhar_compliance_documents
  FOR INSERT TO authenticated
  WITH CHECK (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist']));

CREATE POLICY "malhar_comp_docs_update_authorized" ON public.malhar_compliance_documents
  FOR UPDATE TO authenticated
  USING (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist']))
  WITH CHECK (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist']));

CREATE POLICY "malhar_comp_docs_delete_owner" ON public.malhar_compliance_documents
  FOR DELETE TO authenticated
  USING (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner']));

-- ---- Policies: malhar_medicine_categories ----
CREATE POLICY "malhar_categories_anon_read" ON public.malhar_medicine_categories FOR SELECT TO anon USING (is_active = true);
CREATE POLICY "malhar_categories_auth_read" ON public.malhar_medicine_categories FOR SELECT TO authenticated USING (is_active = true OR malhar_internal.is_staff());

CREATE POLICY "malhar_categories_manage_inventory" ON public.malhar_medicine_categories
  FOR ALL TO authenticated
  USING (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'inventory_manager']))
  WITH CHECK (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'inventory_manager']));

-- ---- Policies: malhar_medicines ----
CREATE POLICY "malhar_medicines_anon_read" ON public.malhar_medicines FOR SELECT TO anon USING (is_public = true AND is_archived = false);
CREATE POLICY "malhar_medicines_auth_read" ON public.malhar_medicines FOR SELECT TO authenticated USING ((is_public = true AND is_archived = false) OR malhar_internal.is_staff());

CREATE POLICY "malhar_medicines_manage_inventory" ON public.malhar_medicines
  FOR ALL TO authenticated
  USING (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist', 'inventory_manager']))
  WITH CHECK (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist', 'inventory_manager']));

-- ---- Policies: malhar_medicine_batches (INTERNAL STAFF ONLY) ----
CREATE POLICY "malhar_batches_select_staff" ON public.malhar_medicine_batches
  FOR SELECT TO authenticated
  USING (malhar_internal.is_staff());

CREATE POLICY "malhar_batches_manage_inventory" ON public.malhar_medicine_batches
  FOR ALL TO authenticated
  USING (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist', 'inventory_manager']))
  WITH CHECK (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist', 'inventory_manager']));

-- ---- Policies: malhar_inventory_transactions (INTERNAL APPEND-ONLY LOG) ----
CREATE POLICY "malhar_inv_tx_select_staff" ON public.malhar_inventory_transactions
  FOR SELECT TO authenticated
  USING (malhar_internal.is_staff());

CREATE POLICY "malhar_inv_tx_insert_inventory" ON public.malhar_inventory_transactions
  FOR INSERT TO authenticated
  WITH CHECK (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist', 'inventory_manager']));

-- ---- Policies: malhar_stock_sync_logs ----
CREATE POLICY "malhar_sync_logs_select_staff" ON public.malhar_stock_sync_logs
  FOR SELECT TO authenticated
  USING (malhar_internal.is_staff());

CREATE POLICY "malhar_sync_logs_manage_inventory" ON public.malhar_stock_sync_logs
  FOR ALL TO authenticated
  USING (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'inventory_manager']))
  WITH CHECK (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'inventory_manager']));

-- ---- Policies: malhar_customer_enquiries (PUBLIC inserts go via validated RPC only!) ----
CREATE POLICY "malhar_enquiries_select_staff" ON public.malhar_customer_enquiries
  FOR SELECT TO authenticated
  USING (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist', 'inventory_manager', 'read_only_staff']));

CREATE POLICY "malhar_enquiries_update_staff" ON public.malhar_customer_enquiries
  FOR UPDATE TO authenticated
  USING (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist', 'inventory_manager']))
  WITH CHECK (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist', 'inventory_manager']));

-- ---- Policies: malhar_content_sections ----
CREATE POLICY "malhar_content_anon_read" ON public.malhar_content_sections FOR SELECT TO anon USING (status = 'published');
CREATE POLICY "malhar_content_auth_read" ON public.malhar_content_sections FOR SELECT TO authenticated USING (status = 'published' OR malhar_internal.is_staff());

CREATE POLICY "malhar_content_manage_editors" ON public.malhar_content_sections
  FOR ALL TO authenticated
  USING (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'content_editor']))
  WITH CHECK (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'content_editor']));

-- ---- Policies: malhar_media_assets ----
CREATE POLICY "malhar_media_anon_read" ON public.malhar_media_assets FOR SELECT TO anon USING (is_public = true);
CREATE POLICY "malhar_media_auth_read" ON public.malhar_media_assets FOR SELECT TO authenticated USING (is_public = true OR malhar_internal.is_staff());

CREATE POLICY "malhar_media_manage_staff" ON public.malhar_media_assets
  FOR ALL TO authenticated
  USING (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'content_editor', 'inventory_manager', 'pharmacist']))
  WITH CHECK (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'content_editor', 'inventory_manager', 'pharmacist']));

-- ---- Policies: malhar_notifications ----
CREATE POLICY "malhar_notifications_select_staff" ON public.malhar_notifications
  FOR SELECT TO authenticated
  USING (
    malhar_internal.is_staff()
    AND (recipient_user_id IS NULL OR recipient_user_id = (SELECT auth.uid()))
  );

CREATE POLICY "malhar_notifications_update_staff" ON public.malhar_notifications
  FOR UPDATE TO authenticated
  USING (
    malhar_internal.is_staff()
    AND (recipient_user_id IS NULL OR recipient_user_id = (SELECT auth.uid()))
  )
  WITH CHECK (
    malhar_internal.is_staff()
    AND (recipient_user_id IS NULL OR recipient_user_id = (SELECT auth.uid()))
  );

-- ---- Policies: malhar_audit_logs (APPEND-ONLY FOR AUTH, READ FOR ADMINS/OWNERS) ----
CREATE POLICY "malhar_audit_select_admin" ON public.malhar_audit_logs
  FOR SELECT TO authenticated
  USING (malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner']));

CREATE POLICY "malhar_audit_insert_staff" ON public.malhar_audit_logs
  FOR INSERT TO authenticated
  WITH CHECK (malhar_internal.is_staff() AND (actor_id IS NULL OR actor_id = (SELECT auth.uid())));
