-- ============================================================================
-- MALHAR MEDICALS — 003: INITIAL ROLES, PLACEHOLDER CONFIG & ILLUSTRATIVE SEED
-- IMPORTANT: Zero fabricated license numbers, pharmacist credentials, or fake
--            historical stats. Every unverified record is explicitly marked
--            'placeholder' or 'is_illustrative = true'.
-- ============================================================================

-- 1. RBAC Roles
INSERT INTO public.malhar_roles (code, label, description, permissions) VALUES
  ('super_admin', 'Super Admin', 'Full system access including user role assignment and audit logs.', '["*"]'::jsonb),
  ('store_owner', 'Store Owner', 'Manage store profile, compliance records, inventory, CMS, and view audit logs.', '["store:write","compliance:write","inventory:write","cms:write","enquiries:write","audit:read"]'::jsonb),
  ('pharmacist', 'Pharmacist', 'Manage pharmacist details, drug licences, compliance docs, inventory verification, and enquiries.', '["compliance:write","inventory:write","enquiries:write"]'::jsonb),
  ('inventory_manager', 'Inventory Manager', 'Manage medicines, batches, stock adjustments, CSV/Sheets imports, and enquiries.', '["inventory:write","enquiries:write"]'::jsonb),
  ('content_editor', 'Content Editor', 'Edit store profile copy, gallery media, homepage sections, FAQs, and legal pages.', '["store:write","cms:write"]'::jsonb),
  ('read_only_staff', 'Read-only Staff', 'View inventory, dashboard analytics, and enquiries without modifying data.', '["inventory:read","enquiries:read","dashboard:read"]'::jsonb)
ON CONFLICT (code) DO NOTHING;

-- 2. Initial Store Profile (Placeholders — owner updates via /admin)
INSERT INTO public.malhar_store_profiles (
  id, store_name, store_name_hi, tagline, tagline_hi,
  business_hours, holiday_schedule, services, verification_status, status
) VALUES (
  'primary',
  'Malhar Medicals',
  'मल्हार मेडिकल्स',
  'Independent Neighbourhood Pharmacy',
  'स्वतंत्र स्थानीय फार्मेसी',
  '[
    {"days":"Monday – Saturday","days_hi":"सोमवार – शनिवार","open":"08:30","close":"22:00","display":"8:30 AM – 10:00 PM"},
    {"days":"Sunday","days_hi":"रविवार","open":"09:30","close":"20:30","display":"9:30 AM – 8:30 PM","note":"Confirm holiday hours"},
    {"days":"Public Holidays","days_hi":"सार्वजनिक अवकाश","open":"10:00","close":"14:00","display":"Limited hours (call ahead)","note":"Placeholder"}
  ]'::jsonb,
  '[]'::jsonb,
  '[
    {"code":"§ 01","title":"Prescription Dispensing","title_hi":"प्रिस्क्रिप्शन औषधि वितरण","summary":"Careful verification of valid medical prescriptions, dosage labels, and batch expiry before handing over medicines.","detail":"Schedule H, H1, and X medicines are dispensed strictly against a valid prescription from a Registered Medical Practitioner."},
    {"code":"§ 02","title":"Cold-Chain Storage","title_hi":"कोल्ड-चेन स्टोरेज","summary":"Dedicated refrigerated storage for insulins, vaccines, and temperature-sensitive formulations.","detail":"Ask at the counter about insulated carrying options when transporting temperature-sensitive medicines home."},
    {"code":"§ 03","title":"Generic & Salt-Matched Enquiries","title_hi":"जेनेरिक एवं साल्ट मार्गदर्शन","summary":"Transparent discussion on identical salt compositions and manufacturer options when appropriate and approved.","detail":"Always consult your prescribing doctor before switching brands for narrow-therapeutic-index or chronic medications."},
    {"code":"§ 04","title":"Chronic Care Refill Coordination","title_hi":"मासिक रिफिल समन्वय","summary":"Organised refill requests for regular monthly prescriptions so families do not run short on essentials.","detail":"Share your prescription reference ahead of your refill date to check stock."},
    {"code":"§ 05","title":"OTC, First Aid & Hygiene","title_hi":"ओटीसी, प्राथमिक चिकित्सा एवं स्वच्छता","summary":"Everyday wound care, bandages, oral rehydration, thermometers, diagnostic strips, and seasonal essentials.","detail":"Plain-language guidance on storage, pack usage, and when to seek timely medical consultation."},
    {"code":"§ 06","title":"Senior-Citizen Counter Assistance","title_hi":"वरिष्ठ नागरिक सहायता","summary":"Clear large-print timing cues written on packs and patient walkthroughs for multi-medicine prescriptions.","detail":"Unhurried, respectful counter care for families."}
  ]'::jsonb,
  'placeholder',
  'published'
) ON CONFLICT (id) DO NOTHING;

-- 3. Default website settings
INSERT INTO public.malhar_website_settings (key, value, is_public, description) VALUES
  ('sync_policy', '{"authoritative_source":"supabase","google_sheets_connected":false,"marg_erp_connected":false,"last_synced_at":null}'::jsonb, false, 'Single authoritative inventory source & integration status'),
  ('seo_defaults', '{"canonical_base":"https://malhar-medicals.eatoniainfotech.workers.dev","og_title":"Malhar Medicals — Independent Neighbourhood Pharmacy","og_description":"Prescription-first neighbourhood pharmacy with transparent compliance records and live stock enquiry."}'::jsonb, true, 'Default SEO metadata'),
  ('cookie_defaults', '{"essential":true,"analytics":false,"preferences":true}'::jsonb, true, 'Default cookie preference configuration')
ON CONFLICT (key) DO NOTHING;

-- 4. Placeholder Pharmacist Row (ZERO fabricated registration IDs!)
INSERT INTO public.malhar_pharmacists (
  full_name, qualification, council_name, registration_number, duty_hours, is_primary, is_public, verification_status, admin_note
)
SELECT
  '[Full Legal Name as on Registration Certificate]',
  '[e.g., D.Pharm / B.Pharm / M.Pharm — Pending Entry]',
  '[State Pharmacy Council Name — Pending Entry]',
  '[REG-NO / PENDING VERIFICATION]',
  '[Shift / Duty Schedule — Pending Entry]',
  true, true, 'placeholder',
  'Replace with verified details directly from the State Pharmacy Council certificate.'
WHERE NOT EXISTS (SELECT 1 FROM public.malhar_pharmacists);

-- 5. Placeholder Drug Licence & Business Compliance Rows
INSERT INTO public.malhar_pharmacy_licences (licence_type, category, purpose, licence_number, issuing_authority, retention_note, is_public, verification_status, display_order)
SELECT v.licence_type, v.category, v.purpose, v.licence_number, v.issuing_authority, v.retention_note, true, 'placeholder', v.ord
FROM (VALUES
  ('Form 20', 'drug_licence', 'Retail sale of drugs other than specified in Schedules C, C(1), and X', '[PENDING ENTRY — FORM 20 LICENSE NO.]', '[State Drugs Control Department]', 'Update from original Drugs & Cosmetics Rules certificate.', 1),
  ('Form 21', 'drug_licence', 'Retail sale of biological & special drugs specified in Schedules C & C(1) (excluding X)', '[PENDING ENTRY — FORM 21 LICENSE NO.]', '[State Drugs Control Department]', 'Required for biologicals, vaccines, insulins, and cold-chain products.', 2),
  ('Form 20B / 21B', 'drug_licence', 'Wholesale licence slot (display only if applicable to this premises)', '[NOT ENTERED / MARK N/A IF RETAIL ONLY]', '[State Drugs Control Department]', 'Mark as Not Applicable if strictly retail.', 3),
  ('GSTIN', 'tax', 'Goods and Services Tax Identification Number (where applicable)', '[15-CHARACTER GSTIN — PENDING / N/A IF EXEMPT]', 'GST Council / CBIC', 'Verify active GST status with your CA.', 4),
  ('Trade Licence', 'trade', 'Local Municipal / Shop & Establishment Registration', '[LOCAL REGISTRATION NO. — PENDING ENTRY]', '[Municipal Corporation / Labour Dept.]', 'Update from current annual certificate.', 5)
) AS v(licence_type, category, purpose, licence_number, issuing_authority, retention_note, ord)
WHERE NOT EXISTS (SELECT 1 FROM public.malhar_pharmacy_licences);

-- 6. Medicine Categories (EN + HI)
INSERT INTO public.malhar_medicine_categories (slug, name, name_hi, sort_order) VALUES
  ('pain-fever', 'Pain & Fever', 'दर्द एवं बुखार', 1),
  ('cold-allergy', 'Cold & Allergy', 'सर्दी एवं एलर्जी', 2),
  ('digestive', 'Digestive', 'पाचन तंत्र', 3),
  ('vitamins-minerals', 'Vitamins & Minerals', 'विटामिन एवं मिनरल्स', 4),
  ('chronic-care', 'Chronic Care', 'नियमित देखभाल', 5),
  ('diabetes-care', 'Diabetes Care', 'मधुमेह देखभाल', 6),
  ('first-aid-skin', 'First Aid & Skin', 'प्राथमिक चिकित्सा एवं त्वचा', 7),
  ('hydration-essentials', 'Hydration & Essentials', 'हाइड्रेशन एवं आवश्यक वस्तुएँ', 8)
ON CONFLICT (slug) DO NOTHING;

-- 7. Bilingual CMS Content Sections (Home hero, announcement, FAQs, Legal pages)
INSERT INTO public.malhar_content_sections (page_slug, section_key, title_en, title_hi, body_en, body_hi, payload, status, published_at) VALUES
  ('home', 'hero', 'Thoughtful dispensing for the neighbourhood.', 'मोहल्ले के लिए विश्वसनीय औषधि सेवा।',
   'Malhar Medicals is built around the quiet essentials of a dependable local chemist: valid prescriptions checked with patience, clear MRP visibility, careful storage, and straight answers at the counter.',
   'मल्हार मेडिकल्स एक भरोसेमंद स्थानीय फार्मेसी के सिद्धांतों पर आधारित है — धैर्यपूर्वक प्रिस्क्रिप्शन जांच, स्पष्ट एमआरपी जानकारी, सुरक्षित भंडारण और सटीक मार्गदर्शन।',
   '{"media_type":"placeholder","media_url":"","eyebrow_en":"Independent Neighbourhood Pharmacy","eyebrow_hi":"स्वतंत्र स्थानीय फार्मेसी"}'::jsonb,
   'published', timezone('utc', now())),
  ('home', 'announcement', '', '', '', '', '{"active":false,"tone":"info"}'::jsonb, 'draft', NULL),
  ('legal', 'privacy', 'Privacy Policy', 'गोपनीयता नीति',
   'This website collects only the minimal voluntary information you submit through the stock availability enquiry form (name, optional phone number, and message). We do not request or store prescriptions, diagnoses, or sensitive medical records through this web portal. Enquiry records are retained solely to respond to your store availability question.',
   'यह वेबसाइट केवल स्टॉक उपलब्धता पूछताछ फ़ॉर्म के माध्यम से स्वेच्छा से दी गई न्यूनतम जानकारी (नाम, वैकल्पिक फ़ोन नंबर और संदेश) एकत्र करती है। हम इस पोर्टल पर प्रिस्क्रिप्शन या संवेदनशील चिकित्सा रिकॉर्ड एकत्र नहीं करते हैं।',
   '{}'::jsonb, 'published', timezone('utc', now())),
  ('legal', 'terms', 'Terms of Use', 'उपयोग की शर्तें',
   'This website provides general store information and illustrative or live stock visibility for informational purposes only. It is not an unauthorized online medicine-selling platform and does not offer automated medical advice, diagnosis, or dosage recommendations. Schedule H, H1, and X medicines are dispensed strictly at the pharmacy counter against a valid prescription from a Registered Medical Practitioner.',
   'यह वेबसाइट केवल सामान्य स्टोर जानकारी और स्टॉक की उपलब्धता देखने के लिए है। यह कोई ऑनलाइन दवा बिक्री मंच नहीं है और न ही चिकित्सा सलाह प्रदान करती है। शेड्यूल H, H1 और X दवाइयाँ केवल वैध प्रिस्क्रिप्शन के आधार पर काउंटर पर दी जाती हैं।',
   '{}'::jsonb, 'published', timezone('utc', now())),
  ('legal', 'cookies', 'Cookie Preferences', 'कुकी प्राथमिकताएँ',
   'Essential storage is used to remember your language preference (English/Hindi), cookie consent choice, and secure administrator session when signed into /admin. Optional analytics cookies remain off by default.',
   'आवश्यक स्टोरेज का उपयोग केवल भाषा चयन (अंग्रेज़ी/हिन्दी), कुकी सहमति और सुरक्षित एडमिन सत्र बनाए रखने के लिए किया जाता है। वैकल्पिक एनालिटिक्स कुकीज़ डिफ़ॉल्ट रूप से बंद रहती हैं।',
   '{}'::jsonb, 'published', timezone('utc', now()))
ON CONFLICT (page_slug, section_key) DO NOTHING;

-- 8. Illustrative Sample Inventory (marked is_illustrative = true — NEVER presented as live stock until owner updates)
WITH cats AS (SELECT id, slug FROM public.malhar_medicine_categories),
inserted AS (
  INSERT INTO public.malhar_medicines (
    sku, name, brand_name, generic_name, salt_composition, manufacturer, category_id,
    dosage_form, strength, pack_size, mrp, min_stock_threshold, prescription_class,
    storage_requirements, shelf_code, is_public, is_featured, is_illustrative, source_system
  )
  SELECT
    v.sku, v.name, v.brand, v.generic_name, v.salt, v.mfr, c.id,
    v.form, v.strength, v.pack, v.mrp, v.thresh, v.rx_class,
    v.storage, v.shelf, true, v.featured, true, 'manual'
  FROM (VALUES
    ('MLR-MED-001', 'Paracetamol 500 mg', 'Sample Generic Label', 'Paracetamol', 'Paracetamol IP 500 mg', 'Sample Pharma A', 'pain-fever', 'Tablet', '500 mg', 'Strip of 15 tablets', 18.00, 10, 'OTC', 'Store below 30°C in a dry place.', 'A-01', true),
    ('MLR-MED-002', 'Paracetamol 650 mg', 'Sample Brand A', 'Paracetamol', 'Paracetamol IP 650 mg', 'Sample Pharma B', 'pain-fever', 'Tablet', '650 mg', 'Strip of 15 tablets', 34.00, 10, 'OTC', 'Keep away from moisture and direct sunlight.', 'A-02', true),
    ('MLR-MED-003', 'Cetirizine 10 mg', 'Sample Brand B', 'Cetirizine', 'Cetirizine Hydrochloride IP 10 mg', 'Sample Pharma C', 'cold-allergy', 'Tablet', '10 mg', 'Strip of 10 tablets', 22.00, 8, 'OTC', 'Store in a cool, dry place below 25°C.', 'B-04', true),
    ('MLR-MED-004', 'Levocetirizine 5 mg', 'Sample Generic Label', 'Levocetirizine', 'Levocetirizine Dihydrochloride 5 mg', 'Sample Pharma A', 'cold-allergy', 'Tablet', '5 mg', 'Strip of 10 tablets', 46.00, 8, 'Schedule_H', 'Schedule H — Valid prescription required.', 'B-05', false),
    ('MLR-MED-005', 'Pantoprazole 40 mg', 'Sample Brand C', 'Pantoprazole', 'Pantoprazole Sodium Gastro-resistant 40 mg', 'Sample Pharma D', 'digestive', 'Tablet', '40 mg', 'Strip of 15 tablets', 145.00, 8, 'Schedule_H', 'Protect from heat and humidity.', 'C-02', true),
    ('MLR-MED-006', 'Oral Rehydration Salts (WHO)', 'Sample Wellness Line', 'ORS', 'Sodium Chloride, Potassium Chloride, Sodium Citrate, Dextrose', 'Sample Wellness', 'hydration-essentials', 'Sachet', '21.8 g', '21.8 g sachet', 24.00, 15, 'OTC', 'Use reconstituted solution within 24 hours.', 'H-01', true),
    ('MLR-MED-007', 'Cholecalciferol (Vit D3) 60,000 IU', 'Sample Nutrition Line', 'Cholecalciferol', 'Cholecalciferol Granules 60,000 IU', 'Sample Nutrition', 'vitamins-minerals', 'Sachet', '60,000 IU', '1 g sachet', 38.00, 10, 'OTC', 'Store below 25°C, away from light.', 'V-03', true),
    ('MLR-MED-008', 'Metformin SR 500 mg', 'Sample Rx Brand', 'Metformin', 'Metformin Hydrochloride Prolonged Release 500 mg', 'Sample Pharma E', 'diabetes-care', 'Tablet', '500 mg', 'Strip of 20 tablets', 68.00, 10, 'Schedule_H', 'Schedule H — Valid prescription required.', 'D-01', false),
    ('MLR-MED-009', 'Amlodipine 5 mg', 'Sample Rx Brand', 'Amlodipine', 'Amlodipine Besilate IP 5 mg', 'Sample Pharma E', 'chronic-care', 'Tablet', '5 mg', 'Strip of 15 tablets', 52.00, 10, 'Schedule_H', 'Schedule H — Valid prescription required.', 'CR-04', false),
    ('MLR-MED-010', 'Telmisartan 40 mg', 'Sample Rx Label', 'Telmisartan', 'Telmisartan IP 40 mg', 'Sample Pharma D', 'chronic-care', 'Tablet', '40 mg', 'Strip of 15 tablets', 128.00, 8, 'Schedule_H', 'Keep inside original blister foil until use.', 'CR-07', false),
    ('MLR-MED-011', 'Atorvastatin 10 mg', 'Sample Rx Brand', 'Atorvastatin', 'Atorvastatin Calcium IP 10 mg', 'Sample Pharma B', 'chronic-care', 'Tablet', '10 mg', 'Strip of 15 tablets', 96.00, 8, 'Schedule_H', 'Store below 30°C. Valid prescription required.', 'CR-09', false),
    ('MLR-MED-012', 'Povidone-Iodine Ointment 5%', 'Sample First Aid', 'Povidone-Iodine', 'Povidone-Iodine IP 5% w/w', 'Sample Care Co.', 'first-aid-skin', 'Cream', '5% w/w', '20 g tube', 72.00, 6, 'OTC', 'For external use only. Close cap tightly.', 'F-02', false),
    ('MLR-MED-013', 'Vitamin B-Complex + C', 'Sample Nutrition Line', 'Vitamin B-Complex', 'Thiamine, Riboflavin, Niacinamide, Pyridoxine, Ascorbic Acid', 'Sample Nutrition', 'vitamins-minerals', 'Tablet', 'Standard', 'Strip of 20 tablets', 58.00, 10, 'OTC', 'Store in a cool, dry place.', 'V-01', false),
    ('MLR-MED-014', 'Digital Clinical Thermometer', 'Sample Care Device', 'Thermometer', 'Oral / Underarm flexible-tip digital thermometer', 'Sample MedTech', 'first-aid-skin', 'Device', 'Standard', '1 unit with case', 220.00, 4, 'OTC', 'Clean probe tip after use.', 'F-11', false),
    ('MLR-MED-015', 'Antacid Oral Suspension', 'Sample Digestive Care', 'Magaldrate + Simethicone', 'Magaldrate + Simethicone Mint Flavour', 'Sample Care Co.', 'digestive', 'Syrup', '170 ml', '170 ml bottle', 132.00, 6, 'OTC', 'Shake well before use. Do not freeze.', 'C-08', false),
    ('MLR-MED-016', 'Glucose Test Strips', 'Sample Diagnostics', 'Test Strips', 'Single-use blood glucose diagnostic strips', 'Sample MedTech', 'diabetes-care', 'Strip', '25s', 'Box of 25 strips', 625.00, 4, 'OTC', 'Keep vial tightly capped.', 'D-06', false)
  ) AS v(sku, name, brand, generic_name, salt, mfr, cat_slug, form, strength, pack, mrp, thresh, rx_class, storage, shelf, featured)
  JOIN cats c ON c.slug = v.cat_slug
  ON CONFLICT (sku) DO NOTHING
  RETURNING id, sku, mrp
)
INSERT INTO public.malhar_medicine_batches (medicine_id, batch_number, mfg_date, expiry_date, mrp, quantity, supplier_name)
SELECT
  i.id,
  'SAMPLE-' || right(i.sku, 3),
  (CURRENT_DATE - INTERVAL '90 days')::date,
  CASE
    WHEN i.sku IN ('MLR-MED-004', 'MLR-MED-010') THEN (CURRENT_DATE + INTERVAL '45 days')::date
    WHEN i.sku = 'MLR-MED-014' THEN (CURRENT_DATE + INTERVAL '180 days')::date
    ELSE (CURRENT_DATE + INTERVAL '420 days')::date
  END,
  i.mrp,
  CASE
    WHEN i.sku = 'MLR-MED-016' THEN 0
    WHEN i.sku IN ('MLR-MED-004', 'MLR-MED-010', 'MLR-MED-014') THEN 3
    ELSE 24
  END,
  'Illustrative Sample Batch'
FROM inserted i
ON CONFLICT (medicine_id, batch_number) DO NOTHING;
