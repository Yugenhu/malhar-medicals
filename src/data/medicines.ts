/**
 * ILLUSTRATIVE SAMPLE MEDICINE INVENTORY (FRONTEND ONLY)
 * -------------------------------------------------------------------------
 * IMPORTANT: All prices (MRP), stock levels, and sample brand names below
 * are purely illustrative examples created for Phase 1 UI demonstration.
 * They do NOT reflect live store stock, real-time pricing, or medical advice.
 *
 * Always confirm actual availability, batch MRP, and dosage with a
 * Registered Pharmacist and prescribing doctor.
 */

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export type MedicineCategory =
  | 'Pain & Fever'
  | 'Cold & Allergy'
  | 'Digestive'
  | 'Vitamins & Minerals'
  | 'Chronic Care'
  | 'Diabetes Care'
  | 'First Aid & Skin'
  | 'Hydration & Essentials';

export interface MedicineItem {
  id: string;
  name: string;
  composition: string;
  brand: string;
  category: MedicineCategory;
  packSize: string;
  form: 'Tablet' | 'Capsule' | 'Syrup' | 'Sachet' | 'Cream' | 'Drops' | 'Gel' | 'Strip' | 'Device';
  mrpInr: number; // Illustrative sample MRP in INR
  stockStatus: StockStatus;
  prescriptionRequired: boolean;
  storageNote: string;
  shelfCode: string;
  featured?: boolean;
}

export const MEDICINE_CATEGORIES: MedicineCategory[] = [
  'Pain & Fever',
  'Cold & Allergy',
  'Digestive',
  'Vitamins & Minerals',
  'Chronic Care',
  'Diabetes Care',
  'First Aid & Skin',
  'Hydration & Essentials',
];

export const SAMPLE_MEDICINES: MedicineItem[] = [
  {
    id: 'med-01',
    name: 'Paracetamol 500 mg',
    composition: 'Paracetamol IP 500 mg',
    brand: 'Sample Generic Label',
    category: 'Pain & Fever',
    packSize: 'Strip of 15 tablets',
    form: 'Tablet',
    mrpInr: 18,
    stockStatus: 'in_stock',
    prescriptionRequired: false,
    storageNote: 'Store below 30°C in a dry place.',
    shelfCode: 'A-01',
    featured: true,
  },
  {
    id: 'med-02',
    name: 'Paracetamol 650 mg',
    composition: 'Paracetamol IP 650 mg',
    brand: 'Sample Brand A',
    category: 'Pain & Fever',
    packSize: 'Strip of 15 tablets',
    form: 'Tablet',
    mrpInr: 34,
    stockStatus: 'in_stock',
    prescriptionRequired: false,
    storageNote: 'Keep away from moisture and direct sunlight.',
    shelfCode: 'A-02',
    featured: true,
  },
  {
    id: 'med-03',
    name: 'Cetirizine 10 mg',
    composition: 'Cetirizine Hydrochloride IP 10 mg',
    brand: 'Sample Brand B',
    category: 'Cold & Allergy',
    packSize: 'Strip of 10 tablets',
    form: 'Tablet',
    mrpInr: 22,
    stockStatus: 'in_stock',
    prescriptionRequired: false,
    storageNote: 'Store in a cool, dry place below 25°C.',
    shelfCode: 'B-04',
    featured: true,
  },
  {
    id: 'med-04',
    name: 'Levocetirizine 5 mg',
    composition: 'Levocetirizine Dihydrochloride 5 mg',
    brand: 'Sample Generic Label',
    category: 'Cold & Allergy',
    packSize: 'Strip of 10 tablets',
    form: 'Tablet',
    mrpInr: 46,
    stockStatus: 'low_stock',
    prescriptionRequired: true,
    storageNote: 'Dispense only against valid advice/prescription.',
    shelfCode: 'B-05',
  },
  {
    id: 'med-05',
    name: 'Pantoprazole 40 mg',
    composition: 'Pantoprazole Sodium Gastro-resistant 40 mg',
    brand: 'Sample Brand C',
    category: 'Digestive',
    packSize: 'Strip of 15 tablets',
    form: 'Tablet',
    mrpInr: 145,
    stockStatus: 'in_stock',
    prescriptionRequired: true,
    storageNote: 'Protect from heat and humidity.',
    shelfCode: 'C-02',
    featured: true,
  },
  {
    id: 'med-06',
    name: 'Oral Rehydration Salts (WHO)',
    composition: 'Sodium Chloride, Potassium Chloride, Sodium Citrate, Dextrose',
    brand: 'Sample Wellness Line',
    category: 'Hydration & Essentials',
    packSize: '21.8 g sachet',
    form: 'Sachet',
    mrpInr: 24,
    stockStatus: 'in_stock',
    prescriptionRequired: false,
    storageNote: 'Reconstituted solution should be used within 24 hours.',
    shelfCode: 'H-01',
    featured: true,
  },
  {
    id: 'med-07',
    name: 'Cholecalciferol (Vit D3) 60,000 IU',
    composition: 'Cholecalciferol Granules 60,000 IU',
    brand: 'Sample Nutrition Line',
    category: 'Vitamins & Minerals',
    packSize: '1 g sachet',
    form: 'Sachet',
    mrpInr: 38,
    stockStatus: 'in_stock',
    prescriptionRequired: false,
    storageNote: 'Store below 25°C, away from light.',
    shelfCode: 'V-03',
    featured: true,
  },
  {
    id: 'med-08',
    name: 'Metformin SR 500 mg',
    composition: 'Metformin Hydrochloride Prolonged Release 500 mg',
    brand: 'Sample Rx Brand',
    category: 'Diabetes Care',
    packSize: 'Strip of 20 tablets',
    form: 'Tablet',
    mrpInr: 68,
    stockStatus: 'in_stock',
    prescriptionRequired: true,
    storageNote: 'Schedule H — Valid prescription required.',
    shelfCode: 'D-01',
  },
  {
    id: 'med-09',
    name: 'Amlodipine 5 mg',
    composition: 'Amlodipine Besilate IP 5 mg',
    brand: 'Sample Rx Brand',
    category: 'Chronic Care',
    packSize: 'Strip of 15 tablets',
    form: 'Tablet',
    mrpInr: 52,
    stockStatus: 'in_stock',
    prescriptionRequired: true,
    storageNote: 'Schedule H — Valid prescription required.',
    shelfCode: 'CR-04',
  },
  {
    id: 'med-10',
    name: 'Telmisartan 40 mg',
    composition: 'Telmisartan IP 40 mg',
    brand: 'Sample Rx Label',
    category: 'Chronic Care',
    packSize: 'Strip of 15 tablets',
    form: 'Tablet',
    mrpInr: 128,
    stockStatus: 'low_stock',
    prescriptionRequired: true,
    storageNote: 'Keep inside original blister foil until use.',
    shelfCode: 'CR-07',
  },
  {
    id: 'med-11',
    name: 'Atorvastatin 10 mg',
    composition: 'Atorvastatin Calcium IP 10 mg',
    brand: 'Sample Rx Brand',
    category: 'Chronic Care',
    packSize: 'Strip of 15 tablets',
    form: 'Tablet',
    mrpInr: 96,
    stockStatus: 'in_stock',
    prescriptionRequired: true,
    storageNote: 'Store below 30°C. Valid prescription required.',
    shelfCode: 'CR-09',
  },
  {
    id: 'med-12',
    name: 'Povidone-Iodine Ointment 5%',
    composition: 'Povidone-Iodine IP 5% w/w',
    brand: 'Sample First Aid',
    category: 'First Aid & Skin',
    packSize: '20 g tube',
    form: 'Cream',
    mrpInr: 72,
    stockStatus: 'in_stock',
    prescriptionRequired: false,
    storageNote: 'For external use only. Close cap tightly.',
    shelfCode: 'F-02',
  },
  {
    id: 'med-13',
    name: 'Vitamin B-Complex + Vitamin C',
    composition: 'Thiamine, Riboflavin, Niacinamide, Pyridoxine, Ascorbic Acid',
    brand: 'Sample Nutrition Line',
    category: 'Vitamins & Minerals',
    packSize: 'Strip of 20 tablets',
    form: 'Tablet',
    mrpInr: 58,
    stockStatus: 'in_stock',
    prescriptionRequired: false,
    storageNote: 'Store in a cool, dry place.',
    shelfCode: 'V-01',
  },
  {
    id: 'med-14',
    name: 'Digital Clinical Thermometer',
    composition: 'Oral / Underarm flexible-tip thermometer',
    brand: 'Sample Care Device',
    category: 'First Aid & Skin',
    packSize: '1 unit with case',
    form: 'Device',
    mrpInr: 220,
    stockStatus: 'low_stock',
    prescriptionRequired: false,
    storageNote: 'Clean probe tip with antiseptic wipe after use.',
    shelfCode: 'F-11',
  },
  {
    id: 'med-15',
    name: 'Antacid Oral Suspension',
    composition: 'Magaldrate + Simethicone Mint Flavour',
    brand: 'Sample Digestive Care',
    category: 'Digestive',
    packSize: '170 ml bottle',
    form: 'Syrup',
    mrpInr: 132,
    stockStatus: 'in_stock',
    prescriptionRequired: false,
    storageNote: 'Shake well before use. Do not freeze.',
    shelfCode: 'C-08',
  },
  {
    id: 'med-16',
    name: 'Glucose Test Strips (Compatible)',
    composition: 'Single-use blood glucose diagnostic strips',
    brand: 'Sample Diagnostics',
    category: 'Diabetes Care',
    packSize: 'Box of 25 strips',
    form: 'Strip',
    mrpInr: 625,
    stockStatus: 'out_of_stock',
    prescriptionRequired: false,
    storageNote: 'Keep vial tightly capped. Check meter compatibility.',
    shelfCode: 'D-06',
  },
  {
    id: 'med-17',
    name: 'Saline Nasal Spray 0.65%',
    composition: 'Sodium Chloride Isotonic Solution 0.65% w/v',
    brand: 'Sample Care Line',
    category: 'Cold & Allergy',
    packSize: '15 ml bottle',
    form: 'Drops',
    mrpInr: 64,
    stockStatus: 'in_stock',
    prescriptionRequired: false,
    storageNote: 'Store at room temperature. Discard per pack note after opening.',
    shelfCode: 'B-09',
  },
  {
    id: 'med-18',
    name: 'Diclofenac Topical Gel',
    composition: 'Diclofenac Diethylamine + Linseed Oil + Menthol',
    brand: 'Sample Relief Line',
    category: 'Pain & Fever',
    packSize: '30 g tube',
    form: 'Gel',
    mrpInr: 118,
    stockStatus: 'in_stock',
    prescriptionRequired: false,
    storageNote: 'External use only. Avoid broken skin.',
    shelfCode: 'A-10',
  },
  {
    id: 'med-19',
    name: 'Probiotic Sachet',
    composition: 'Lactic acid bacteria blend (illustrative)',
    brand: 'Sample Digestive Care',
    category: 'Digestive',
    packSize: 'Pack of 10 sachets',
    form: 'Sachet',
    mrpInr: 195,
    stockStatus: 'out_of_stock',
    prescriptionRequired: false,
    storageNote: 'Store in a cool, dry place below 25°C.',
    shelfCode: 'C-12',
  },
  {
    id: 'med-20',
    name: 'Folic Acid 5 mg',
    composition: 'Folic Acid IP 5 mg',
    brand: 'Sample Generic Label',
    category: 'Vitamins & Minerals',
    packSize: 'Strip of 45 tablets',
    form: 'Tablet',
    mrpInr: 74,
    stockStatus: 'in_stock',
    prescriptionRequired: false,
    storageNote: 'Protect from light and moisture.',
    shelfCode: 'V-06',
  },
];

export const STOCK_STATUS_META: Record<
  StockStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  in_stock: {
    label: 'In Stock',
    dotClass: 'bg-emerald-deep',
    badgeClass: 'bg-emerald-mist text-emerald-ink border-emerald-deep/20',
  },
  low_stock: {
    label: 'Low Stock',
    dotClass: 'bg-brass',
    badgeClass: 'bg-brass-soft text-brass-deep border-brass-line',
  },
  out_of_stock: {
    label: 'Out of Stock',
    dotClass: 'bg-charcoal-muted',
    badgeClass: 'bg-stone-soft text-charcoal-soft border-stone-line',
  },
};

export function formatInr(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}
