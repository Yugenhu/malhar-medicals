-- ============================================================================
-- MALHAR MEDICALS — 004: CLEAN FICTIONAL PREVIEW DATA & ENQUIRY RATE LIMITING
-- Safe & non-destructive: updates ONLY rows where verification_status = 'placeholder'.
-- Never marks illustrative entries as government-verified.
-- Never overwrites real store records entered by the administrator.
-- ============================================================================

ALTER TABLE public.malhar_store_profiles
  ADD COLUMN IF NOT EXISTS is_preview_data boolean NOT NULL DEFAULT true;

UPDATE public.malhar_store_profiles
SET
  store_name = 'Malhar Medicals',
  store_name_hi = 'मल्हार मेडिकल्स',
  tagline = 'Your Trusted Neighbourhood Pharmacy',
  tagline_hi = 'आपकी भरोसेमंद स्थानीय फार्मेसी',
  sub_tagline = 'Everyday prescriptions, careful storage, and honest counter guidance for families in our neighbourhood.',
  sub_tagline_hi = 'हमारे मोहल्ले के परिवारों के लिए नियमित प्रिस्क्रिप्शन, सुरक्षित भंडारण और स्पष्ट काउंटर मार्गदर्शन।',
  established_label = 'Est. 2018 · Illustrative Preview',
  proprietor_name = 'Aditya Sharma',
  proprietor_role = 'Proprietor — Illustrative Profile',
  proprietor_bio = 'Aditya Sharma founded this preview profile of Malhar Medicals with a simple goal: an unhurried neighbourhood pharmacy where prescriptions are read carefully, storage temperatures are respected, and families receive straightforward answers.',
  address_line1 = 'Shop No. 12, Shree Wellness Complex',
  address_line2 = 'Anand Nagar',
  locality = 'Lucknow, Uttar Pradesh',
  city_state_pin = '226000 — illustrative only',
  phone_display = '+91 00000 00000',
  phone_e164 = NULL,
  whatsapp_display = '+91 00000 00000',
  whatsapp_digits = NULL,
  email_display = 'contact@malhar-medicals.example',
  google_maps_url = NULL,
  parking_note = 'Street-side access and ground-floor counter entry.',
  is_preview_data = true,
  verification_status = 'placeholder'
WHERE id = 'primary'
  AND verification_status = 'placeholder';

UPDATE public.malhar_pharmacists
SET
  full_name = 'Rohan Verma',
  qualification = 'B.Pharm',
  council_name = 'Uttar Pradesh — illustrative entry',
  registration_number = 'DEMO-PCI-2026-001',
  duty_hours = '9:00 AM – 7:00 PM',
  admin_note = 'Illustrative pharmacist profile. Replace with genuine State Pharmacy Council certificate details before public launch.',
  verification_status = 'placeholder'
WHERE verification_status = 'placeholder';

UPDATE public.malhar_pharmacy_licences
SET licence_number = 'DEMO-DL-20-2026-001',
    issuing_authority = 'State Drugs Control Dept. — illustrative',
    retention_note = 'Illustrative entry. Replace with verified Form 20 certificate details before live launch.'
WHERE licence_type = 'Form 20' AND verification_status = 'placeholder';

UPDATE public.malhar_pharmacy_licences
SET licence_number = 'DEMO-DL-21-2026-002',
    issuing_authority = 'State Drugs Control Dept. — illustrative',
    retention_note = 'Illustrative entry. Replace with verified Form 21 certificate details before live launch.'
WHERE licence_type = 'Form 21' AND verification_status = 'placeholder';

UPDATE public.malhar_pharmacy_licences
SET licence_number = 'Not Applicable — illustrative entry',
    issuing_authority = 'Retail-only illustrative premises',
    verification_status = 'not_applicable',
    retention_note = 'Excluded from required retail verification count.'
WHERE licence_type = 'Form 20B / 21B' AND verification_status = 'placeholder';

UPDATE public.malhar_pharmacy_licences
SET licence_number = 'DEMO-GSTIN-001',
    issuing_authority = 'GST Council — illustrative entry',
    retention_note = 'Illustrative entry. Verify active GSTIN with your CA before publishing.'
WHERE licence_type = 'GSTIN' AND verification_status = 'placeholder';

UPDATE public.malhar_pharmacy_licences
SET licence_number = 'DEMO-BR-2026-001',
    issuing_authority = 'Municipal Licensing Dept. — illustrative',
    retention_note = 'Illustrative Business Registration entry.'
WHERE licence_type = 'Trade Licence' AND verification_status = 'placeholder';

-- Rate-limiting & duplicate submission guard on public enquiry RPC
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
  v_recent_count integer := 0;
  v_dup_count integer := 0;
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
  IF p_enquiry_type NOT IN ('availability_check','refill_enquiry','hours_directions','general') THEN
    RAISE EXCEPTION 'Invalid enquiry type.' USING ERRCODE = '22023';
  END IF;

  -- Duplicate guard (same name + message within 2 minutes)
  SELECT count(*) INTO v_dup_count
  FROM public.malhar_customer_enquiries
  WHERE lower(customer_name) = lower(v_name)
    AND lower(message) = lower(v_msg)
    AND created_at >= timezone('utc', now()) - INTERVAL '2 minutes';
  IF v_dup_count > 0 THEN
    RAISE EXCEPTION 'This enquiry was just received. Please wait a moment before sending again.' USING ERRCODE = '22023';
  END IF;

  -- Basic burst rate limit (max 5 per 10 min for same name or phone)
  SELECT count(*) INTO v_recent_count
  FROM public.malhar_customer_enquiries
  WHERE created_at >= timezone('utc', now()) - INTERVAL '10 minutes'
    AND (
      lower(customer_name) = lower(v_name)
      OR (NULLIF(v_phone, '') IS NOT NULL AND contact_phone = v_phone)
    );
  IF v_recent_count >= 5 THEN
    RAISE EXCEPTION 'Too many enquiries submitted recently. Please try again in a few minutes.' USING ERRCODE = '42900';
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
