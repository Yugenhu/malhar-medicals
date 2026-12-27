/**
 * CENTRAL STORE CONFIGURATION
 * -------------------------------------------------------------------------
 * Edit ONLY this file to personalise the entire website with your real
 * pharmacy details, verified drug licenses, pharmacist registration,
 * contact numbers, business hours, and photographs.
 *
 * Verification Rule:
 * Keep `verification: 'placeholder'` until a field has been physically
 * verified against official documents. Change it to `'verified'` only
 * once the exact real value has been entered.
 */

export type VerificationStatus = 'verified' | 'placeholder';

export interface VerifiableField {
  label: string;
  value: string;
  verification: VerificationStatus;
  hint?: string;
  mono?: boolean;
}

export interface DrugLicenseSlot {
  id: string;
  formCode: string;
  purpose: string;
  licenseNumber: string;
  authority: string;
  validFrom: string;
  validUntil: string;
  verification: VerificationStatus;
  note?: string;
}

export interface GalleryPlate {
  id: string;
  plateNumber: string;
  title: string;
  caption: string;
  aspect: 'portrait' | 'landscape' | 'wide';
  variant: 'interior' | 'storefront' | 'shelving' | 'counter';
  src?: string; // Set to '/images/your-photo.jpg' once real photography is ready
  replaceHint: string;
}

export interface BusinessDay {
  days: string;
  open: string; // 24h HH:MM for live IST open/closed indicator
  close: string; // 24h HH:MM
  display: string;
  closed?: boolean;
  note?: string;
}

export const storeConfig = {
  /** Brand Identity (Editable Template Details) */
  brand: {
    name: 'Malhar Medicals',
    shortName: 'Malhar',
    tagline: 'Independent Neighbourhood Pharmacy',
    subTagline: 'Dispensing care with clarity, patience, and honest guidance.',
    establishedLabel: 'Est. [Year Placeholder]',
    editionNote: 'Phase 1 Frontend Preview — Replace placeholder details in src/config/storeConfig.ts',
    verification: 'placeholder' as VerificationStatus,
  },

  /** Contact & Location */
  contact: {
    addressLine1: '[Shop No. & Building Name — Placeholder]',
    addressLine2: '[Street / Main Road, Near Landmark — Placeholder]',
    locality: '[Locality / Ward — Placeholder]',
    cityStatePin: '[City], [State] — [PIN Code]',
    country: 'India',
    phoneDisplay: '+91 [00000 00000]',
    phoneHref: '', // Enter e.g. '+919876543210' when real number is ready
    whatsappDisplay: '+91 [00000 00000]',
    whatsappDigits: '', // Enter digits only e.g. '919876543210'
    emailDisplay: '[store-email@yourdomain.in]',
    emailHref: '',
    googleMapsUrl: 'https://maps.google.com/?q=India',
    googleMapsEmbedNote: 'Paste your verified Google Maps Place / Embed URL in storeConfig.ts.',
    parkingNote: 'Add doorstep parking, wheelchair ramp, or nearest metro/bus stop note.',
    verification: 'placeholder' as VerificationStatus,
  },

  /** Business Hours (IST — used for indicative status badge) */
  hours: {
    timezone: 'IST (UTC+5:30)',
    summary: 'Open Daily · [Verify exact opening & closing hours]',
    note: 'Hours below are illustrative placeholders. Confirm festive or Sunday timings before visiting.',
    verification: 'placeholder' as VerificationStatus,
    schedule: [
      { days: 'Monday – Saturday', open: '08:30', close: '22:00', display: '8:30 AM – 10:00 PM' },
      { days: 'Sunday', open: '09:30', close: '20:30', display: '9:30 AM – 8:30 PM', note: 'Confirm holiday hours' },
      { days: 'Public Holidays', open: '10:00', close: '14:00', display: 'Limited hours (call ahead)', note: 'Placeholder' },
    ] as BusinessDay[],
  },

  /** Proprietor Profile */
  proprietor: {
    name: '[Proprietor Full Name — Placeholder]',
    role: 'Proprietor & Store Steward',
    bio: 'Replace this note with a brief personal introduction about how the pharmacy started, its neighbourhood roots, and the standards maintained at the dispensing counter every day.',
    photoSrc: '', // Add '/images/proprietor.jpg' when available
    verification: 'placeholder' as VerificationStatus,
  },

  /** Store Story Milestones (No fabricated years or numbers) */
  milestones: [
    {
      index: '01',
      period: '[Founding Year]',
      title: 'Opening the dispensing counter',
      description: 'Document the year the store opened, the locality it first served, and the core idea behind starting an independent neighbourhood chemist.',
    },
    {
      index: '02',
      period: '[Milestone Year]',
      title: 'Expanded cold-chain & chronic care support',
      description: 'Add a factual note on refrigeration upgrades, temperature-sensitive stock handling, or regular family refill support once verified.',
    },
    {
      index: '03',
      period: 'Today',
      title: 'Digital visibility with counter-first care',
      description: 'Using a clear website to publish honest licence information, opening hours, and an enquiry path — while keeping prescription dispensing strictly personal.',
    },
  ],

  /** Services offered by the pharmacy */
  services: [
    {
      code: '§ 01',
      title: 'Prescription Dispensing',
      summary: 'Careful verification of valid medical prescriptions, dosage labels, and batch expiry before handing over medicines.',
      detail: 'Schedule H, H1, and X medicines are dispensed strictly against a valid prescription from a Registered Medical Practitioner.',
    },
    {
      code: '§ 02',
      title: 'Cold-Chain Storage',
      summary: 'Dedicated refrigerated storage for insulins, vaccines, and temperature-sensitive formulations.',
      detail: 'Ask at the counter about insulated carrying options when transporting temperature-sensitive medicines home.',
    },
    {
      code: '§ 03',
      title: 'Generic & Salt-Matched Enquiries',
      summary: 'Transparent discussion on identical salt compositions and manufacturer options when appropriate and approved.',
      detail: 'Always consult your prescribing doctor before switching brands for narrow-therapeutic-index or chronic medications.',
    },
    {
      code: '§ 04',
      title: 'Chronic Care Refill Coordination',
      summary: 'Organised refill requests for regular monthly prescriptions so families do not run short on essentials.',
      detail: 'Share your prescription reference on WhatsApp or in person ahead of your refill date to check stock.',
    },
    {
      code: '§ 05',
      title: 'OTC, First Aid & Hygiene',
      summary: 'Everyday wound care, bandages, oral rehydration, thermometers, diagnostic strips, and seasonal essentials.',
      detail: 'Plain-language guidance on storage, pack usage, and when to seek timely medical consultation.',
    },
    {
      code: '§ 06',
      title: 'Senior-Citizen Counter Assistance',
      summary: 'Clear large-print timing cues written on packs and patient walkthroughs for multi-medicine prescriptions.',
      detail: 'No rushed billing queues — designed for families who value an unhurried, respectful neighbourhood chemist.',
    },
  ],

  /** Registered Pharmacist Credentials — NEVER fabricated */
  pharmacist: {
    photoSrc: '', // Add '/images/pharmacist.jpg' once real portrait is approved
    photoHint: 'Place a recent, clear photograph of the Registered Pharmacist on duty.',
    verificationNote:
      'No license numbers, registration IDs, or qualifications have been fabricated in this preview. Every field below is deliberately marked as a placeholder pending entry from official certificates.',
    fields: [
      {
        label: 'Registered Pharmacist Name',
        value: '[Full Legal Name as on Registration Certificate]',
        verification: 'placeholder',
        hint: 'Must match the State Pharmacy Council certificate exactly.',
      },
      {
        label: 'Qualification',
        value: '[e.g., D.Pharm / B.Pharm / M.Pharm — Pending Entry]',
        verification: 'placeholder',
        hint: 'Enter verified degree/diploma and awarding institution or university.',
      },
      {
        label: 'State Pharmacy Council',
        value: '[State Pharmacy Council Name — Pending Entry]',
        verification: 'placeholder',
        hint: 'Example: Maharashtra / Karnataka / Delhi / Tamil Nadu State Pharmacy Council.',
      },
      {
        label: 'Council Registration Number',
        value: '[REG-NO / PENDING VERIFICATION]',
        verification: 'placeholder',
        mono: true,
        hint: 'Enter exact registration number as printed on the renewal card.',
      },
      {
        label: 'Registration Validity',
        value: '[DD MMM YYYY — DD MMM YYYY]',
        verification: 'placeholder',
        mono: true,
        hint: 'Verify current renewal period before publishing.',
      },
      {
        label: 'Supervising Duty Hours',
        value: '[Shift / Duty Schedule — Pending Entry]',
        verification: 'placeholder',
        hint: 'Specify presence hours at the retail dispensing premises.',
      },
    ] as VerifiableField[],
  },

  /** Drug License Slots (Indian Retail Sale Drug Licenses — Forms 20 / 21 / 20B / 21B) */
  drugLicenses: [
    {
      id: 'form-20',
      formCode: 'Form 20',
      purpose: 'Retail sale of drugs other than specified in Schedules C, C(1), and X',
      licenseNumber: '[PENDING ENTRY — FORM 20 LICENSE NO.]',
      authority: '[State Drugs Control Department / Licensing Authority]',
      validFrom: '[DD MMM YYYY]',
      validUntil: '[DD MMM YYYY]',
      verification: 'placeholder',
      note: 'Update from the original certificate issued under Drugs and Cosmetics Rules.',
    },
    {
      id: 'form-21',
      formCode: 'Form 21',
      purpose: 'Retail sale of biological & special drugs specified in Schedules C & C(1) (excluding X)',
      licenseNumber: '[PENDING ENTRY — FORM 21 LICENSE NO.]',
      authority: '[State Drugs Control Department / Licensing Authority]',
      validFrom: '[DD MMM YYYY]',
      validUntil: '[DD MMM YYYY]',
      verification: 'placeholder',
      note: 'Required for biologicals, vaccines, insulins, and applicable cold-chain products.',
    },
    {
      id: 'form-20b-21b',
      formCode: 'Form 20B / 21B',
      purpose: 'Wholesale license slot (display only if applicable to this premises)',
      licenseNumber: '[NOT ENTERED / MARK N/A IF RETAIL ONLY]',
      authority: '[State Drugs Control Department]',
      validFrom: '[DD MMM YYYY]',
      validUntil: '[DD MMM YYYY]',
      verification: 'placeholder',
      note: 'If the store operates strictly as a retail chemist, replace this card with "Not Applicable".',
    },
  ] as DrugLicenseSlot[],

  /** Business & Tax Registration Fields */
  businessCompliance: [
    {
      label: 'Legal Business Name',
      value: '[Proprietorship / LLP / Firm Legal Name — Pending Entry]',
      verification: 'placeholder',
    },
    {
      label: 'GSTIN (where applicable)',
      value: '[15-CHARACTER GSTIN — PENDING / N/A IF EXEMPT]',
      verification: 'placeholder',
      mono: true,
      hint: 'Verify active GST status with your CA before displaying publicly.',
    },
    {
      label: 'Shop & Establishment / Trade License',
      value: '[Local Municipal Registration No. — Pending Entry]',
      verification: 'placeholder',
      mono: true,
    },
    {
      label: 'Premises Category',
      value: '[Retail Pharmacy / Chemist & Druggist — Pending Confirmation]',
      verification: 'placeholder',
    },
  ] as VerifiableField[],

  /** Editorial Photo Plates (Swap `src` with real photographs later) */
  gallery: [
    {
      id: 'hero-counter',
      plateNumber: 'PLATE 01',
      title: 'The Dispensing Counter',
      caption: 'Calm daylight, uncluttered teak shelving, and an organised prescription desk designed for clear conversations.',
      aspect: 'portrait',
      variant: 'interior',
      src: '',
      replaceHint: 'public/images/hero-pharmacy.jpg (4:5 portrait)',
    },
    {
      id: 'storefront',
      plateNumber: 'PLATE 02',
      title: 'Street-Level Storefront',
      caption: 'An approachable neighbourhood entrance with warm timber framing and clearly legible store hours.',
      aspect: 'landscape',
      variant: 'storefront',
      src: '',
      replaceHint: 'public/images/storefront-exterior.jpg (16:10 landscape)',
    },
    {
      id: 'shelving',
      plateNumber: 'PLATE 03',
      title: 'Organised Medicine Bays',
      caption: 'Alphabetical bay layout with routine expiry checks and temperature-aware storage separation.',
      aspect: 'portrait',
      variant: 'shelving',
      src: '',
      replaceHint: 'public/images/shelving-detail.jpg (4:5 portrait)',
    },
    {
      id: 'consultation',
      plateNumber: 'PLATE 04',
      title: 'Care & Packing Desk',
      caption: 'Neatly packed prescriptions with clear dosage notes and respectful, unhurried handover.',
      aspect: 'landscape',
      variant: 'counter',
      src: '',
      replaceHint: 'public/images/consultation-corner.jpg (16:10 landscape)',
    },
  ] as GalleryPlate[],
};

/** Helper to check whether all compliance fields remain placeholders */
export function getComplianceSummary() {
  const allFields = [
    ...storeConfig.pharmacist.fields.map((f) => f.verification),
    ...storeConfig.drugLicenses.map((l) => l.verification),
    ...storeConfig.businessCompliance.map((f) => f.verification),
  ];
  const verifiedCount = allFields.filter((s) => s === 'verified').length;
  const placeholderCount = allFields.length - verifiedCount;
  return { total: allFields.length, verifiedCount, placeholderCount };
}

/** Build a safe WhatsApp link only when real digits are configured */
export function buildWhatsAppUrl(message: string): string | null {
  const digits = storeConfig.contact.whatsappDigits.replace(/\D/g, '');
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Compute indicative Open/Closed state in IST based on storeConfig.hours */
export function getIndicativeOpenStatus(): { label: string; isOpen: boolean; timeNote: string } {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const weekday = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '10');
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
    const totalMins = (hour === 24 ? 0 : hour) * 60 + minute;

    const isSunday = weekday === 'Sun';
    const rule = isSunday ? storeConfig.hours.schedule[1] : storeConfig.hours.schedule[0];
    const [oH, oM] = rule.open.split(':').map(Number);
    const [cH, cM] = rule.close.split(':').map(Number);
    const openMins = oH * 60 + oM;
    const closeMins = cH * 60 + cM;

    const isOpen = totalMins >= openMins && totalMins < closeMins;
    return {
      label: isOpen ? 'Indicatively Open (Verify Hours)' : 'Indicatively Closed (Verify Hours)',
      isOpen,
      timeNote: `Based on placeholder ${rule.display} IST`,
    };
  } catch {
    return {
      label: 'Confirm Hours Before Visiting',
      isOpen: false,
      timeNote: storeConfig.hours.timezone,
    };
  }
}
