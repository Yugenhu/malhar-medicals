-- ============================================================================
-- MALHAR MEDICALS — 002: STORAGE BUCKETS, SAFE PUBLIC VIEW, RPCs & REALTIME
-- ============================================================================

-- 1. Storage buckets (isolated from existing 'medical-assets' bucket)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'malhar-public-media',
  'malhar-public-media',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'malhar-compliance-docs',
  'malhar-compliance-docs',
  false,
  10485760,
  ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS (remember: upsert requires INSERT + SELECT + UPDATE!)
CREATE POLICY "malhar_pub_media_read" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'malhar-public-media');

CREATE POLICY "malhar_pub_media_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'malhar-public-media'
    AND malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'content_editor', 'inventory_manager', 'pharmacist'])
  );

CREATE POLICY "malhar_pub_media_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'malhar-public-media'
    AND malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'content_editor', 'inventory_manager', 'pharmacist'])
  )
  WITH CHECK (
    bucket_id = 'malhar-public-media'
    AND malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'content_editor', 'inventory_manager', 'pharmacist'])
  );

CREATE POLICY "malhar_pub_media_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'malhar-public-media'
    AND malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'content_editor'])
  );

CREATE POLICY "malhar_comp_docs_storage_select" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'malhar-compliance-docs'
    AND malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist'])
  );

CREATE POLICY "malhar_comp_docs_storage_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'malhar-compliance-docs'
    AND malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist'])
  );

CREATE POLICY "malhar_comp_docs_storage_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'malhar-compliance-docs'
    AND malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist'])
  )
  WITH CHECK (
    bucket_id = 'malhar-compliance-docs'
    AND malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist'])
  );

CREATE POLICY "malhar_comp_docs_storage_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'malhar-compliance-docs'
    AND malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner'])
  );

-- 2. Safe Public Medicine View (security_invoker = true, hides sensitive fields)
CREATE OR REPLACE VIEW public.malhar_public_medicines
WITH (security_invoker = true) AS
SELECT
  m.id,
  m.sku,
  m.name,
  m.brand_name,
  m.generic_name,
  m.salt_composition,
  m.manufacturer,
  m.category_id,
  c.name AS category_name,
  c.slug AS category_slug,
  m.dosage_form,
  m.strength,
  m.pack_size,
  m.mrp,
  m.stock_status,
  m.prescription_class,
  m.prescription_required,
  m.storage_requirements,
  m.shelf_code,
  m.image_url,
  m.is_featured,
  m.is_illustrative,
  m.updated_at
FROM public.malhar_medicines m
LEFT JOIN public.malhar_medicine_categories c ON c.id = m.category_id
WHERE m.is_public = true
  AND m.is_archived = false;

GRANT SELECT ON public.malhar_public_medicines TO anon, authenticated;

-- 3. Auto-create profile row on auth.users signup (in private schema)
CREATE OR REPLACE FUNCTION malhar_internal.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.malhar_profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(COALESCE(NEW.email, ''), '@', 1))
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- Note: only attach trigger if not conflicting with existing Medical Clients trigger
-- (checked during execution)

-- 4. Transactional optimistic-locked stock adjustment RPC (prevents negative & lost updates)
CREATE OR REPLACE FUNCTION public.malhar_adjust_stock(
  p_batch_id uuid,
  p_delta integer,
  p_transaction_type text,
  p_reason text,
  p_expected_medicine_version integer DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_batch record;
  v_med record;
  v_new_qty integer;
BEGIN
  IF v_uid IS NULL OR NOT malhar_internal.has_any_role(ARRAY['super_admin', 'store_owner', 'pharmacist', 'inventory_manager']) THEN
    RAISE EXCEPTION 'Unauthorized: insufficient permissions to adjust inventory.' USING ERRCODE = '42501';
  END IF;

  IF p_transaction_type NOT IN ('opening', 'restock', 'sale_out', 'adjustment', 'return_in', 'expiry_writeoff', 'import_sync') THEN
    RAISE EXCEPTION 'Invalid transaction type.' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_batch
  FROM public.malhar_medicine_batches
  WHERE id = p_batch_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Batch not found.' USING ERRCODE = 'P0002';
  END IF;

  SELECT * INTO v_med
  FROM public.malhar_medicines
  WHERE id = v_batch.medicine_id
  FOR UPDATE;

  IF p_expected_medicine_version IS NOT NULL AND v_med.row_version <> p_expected_medicine_version THEN
    RAISE EXCEPTION 'Conflict: medicine record was updated by another user. Please refresh and retry.' USING ERRCODE = '40001';
  END IF;

  v_new_qty := v_batch.quantity + p_delta;
  IF v_new_qty < 0 THEN
    RAISE EXCEPTION 'Invalid stock adjustment: resulting quantity (%) cannot be negative.', v_new_qty USING ERRCODE = '22003';
  END IF;

  UPDATE public.malhar_medicine_batches
  SET quantity = v_new_qty,
      updated_at = timezone('utc', now())
  WHERE id = p_batch_id;

  INSERT INTO public.malhar_inventory_transactions (
    medicine_id, batch_id, transaction_type, quantity_delta,
    previous_quantity, new_quantity, reason, source, performed_by
  )
  VALUES (
    v_batch.medicine_id, p_batch_id, p_transaction_type, p_delta,
    v_batch.quantity, v_new_qty, COALESCE(NULLIF(trim(p_reason), ''), 'Manual stock adjustment'),
    'admin_rpc', v_uid
  );

  INSERT INTO public.malhar_audit_logs (actor_id, action, entity_table, entity_id, diff)
  VALUES (
    v_uid, 'adjust_stock', 'malhar_medicine_batches', p_batch_id::text,
    jsonb_build_object('delta', p_delta, 'previous', v_batch.quantity, 'new', v_new_qty, 'type', p_transaction_type, 'reason', p_reason)
  );

  RETURN jsonb_build_object(
    'batch_id', p_batch_id,
    'medicine_id', v_batch.medicine_id,
    'previous_quantity', v_batch.quantity,
    'new_quantity', v_new_qty
  );
END;
$$;

REVOKE ALL ON FUNCTION public.malhar_adjust_stock(uuid, integer, text, text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.malhar_adjust_stock(uuid, integer, text, text, integer) TO authenticated;

-- 5. Safe public enquiry submission RPC (consent + validation + minimal fields)
CREATE OR REPLACE FUNCTION public.malhar_submit_enquiry(
  p_customer_name text,
  p_contact_phone text,
  p_enquiry_type text,
  p_medicine_id uuid,
  p_message text,
  p_consent_given boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_name text := left(trim(COALESCE(p_customer_name, '')), 120);
  v_phone text := left(trim(COALESCE(p_contact_phone, '')), 30);
  v_msg text := left(trim(COALESCE(p_message, '')), 1200);
  v_med_name text := NULL;
  v_ref text;
  v_id uuid;
BEGIN
  IF p_consent_given IS NOT TRUE THEN
    RAISE EXCEPTION 'Please confirm consent before submitting your enquiry.' USING ERRCODE = '22023';
  END IF;

  IF char_length(v_name) < 2 THEN
    RAISE EXCEPTION 'Please enter your name.' USING ERRCODE = '22023';
  END IF;

  IF char_length(v_msg) < 4 THEN
    RAISE EXCEPTION 'Please include a brief enquiry note.' USING ERRCODE = '22023';
  END IF;

  IF p_enquiry_type NOT IN ('availability_check', 'refill_enquiry', 'hours_directions', 'general') THEN
    RAISE EXCEPTION 'Invalid enquiry type.' USING ERRCODE = '22023';
  END IF;

  IF p_medicine_id IS NOT NULL THEN
    SELECT name INTO v_med_name
    FROM public.malhar_medicines
    WHERE id = p_medicine_id AND is_public = true AND is_archived = false;
  END IF;

  INSERT INTO public.malhar_customer_enquiries (
    customer_name, contact_phone, enquiry_type,
    medicine_id, medicine_name_snapshot, message, consent_given
  )
  VALUES (
    v_name, NULLIF(v_phone, ''), p_enquiry_type,
    p_medicine_id, v_med_name, v_msg, true
  )
  RETURNING id, reference_code INTO v_id, v_ref;

  INSERT INTO public.malhar_notifications (severity, title, body, entity_type, entity_id)
  VALUES (
    'info',
    'New stock enquiry: ' || v_ref,
    v_name || ' submitted a ' || replace(p_enquiry_type, '_', ' ') || ' enquiry.',
    'enquiry',
    v_id::text
  );

  RETURN jsonb_build_object('id', v_id, 'reference_code', v_ref);
END;
$$;

REVOKE ALL ON FUNCTION public.malhar_submit_enquiry(text, text, text, uuid, text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.malhar_submit_enquiry(text, text, text, uuid, text, boolean) TO anon, authenticated;

-- 6. Safe Realtime publication additions (public store/stock/CMS + staff notifications)
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.malhar_medicines;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.malhar_store_profiles;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.malhar_content_sections;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.malhar_notifications;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
