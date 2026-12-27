/**
 * CENTRAL STORE CONFIGURATION (FALLBACK & LOCAL MEDIA DEFAULTS)
 * Real database records loaded from Supabase always take precedence.
 */

export type VerificationStatus = 'verified' | 'placeholder';

export interface GalleryPlate {
  id: string;
  plateNumber: string;
  title: string;
  title_hi: string;
  caption: string;
  caption_hi: string;
  aspect: 'portrait' | 'landscape' | 'wide';
  variant: 'interior' | 'storefront' | 'shelving' | 'counter';
  src: string;
}

export interface BusinessDay {
  days: string;
  days_hi: string;
  open: string;
  close: string;
  display: string;
  note?: string;
}

export const storeConfig = {
  brand: {
    name: 'Malhar Medicals',
    name_hi: 'मल्हार मेडिकल्स',
    tagline: 'Your Trusted Neighbourhood Pharmacy',
    tagline_hi: 'आपकी भरोसेमंद स्थानीय फार्मेसी',
    subTagline: 'Everyday prescriptions, careful storage, and honest counter guidance for families in our neighbourhood.',
    establishedLabel: 'Est. 2018 · Illustrative Preview',
  },

  contact: {
    addressLine1: 'Shop No. 12, Shree Wellness Complex',
    addressLine2: 'Anand Nagar',
    locality: 'Lucknow, Uttar Pradesh',
    cityStatePin: '226000 — illustrative only',
    phoneDisplay: '+91 00000 00000',
    emailDisplay: 'contact@malhar-medicals.example',
  },

  hours: {
    timezone: 'IST (UTC+5:30)',
    schedule: [
      { days: 'Monday – Saturday', days_hi: 'सोमवार – शनिवार', open: '08:30', close: '22:00', display: '8:30 AM – 10:00 PM' },
      { days: 'Sunday', days_hi: 'रविवार', open: '09:30', close: '20:30', display: '9:30 AM – 8:30 PM' },
      { days: 'Public Holidays', days_hi: 'सार्वजनिक अवकाश', open: '10:00', close: '14:00', display: 'Limited operating hours' },
    ] as BusinessDay[],
  },

  pharmacist: {
    photoSrc: '/images/pharmacist-portrait.webp',
  },

  milestones: [
    {
      index: '01',
      period: '2018 · Illustrative',
      period_hi: '2018 · उदाहरणात्मक',
      title: 'Opening the neighbourhood counter',
      title_hi: 'स्थानीय काउंटर की शुरुआत',
      description: 'Established as an illustrative profile of an independent chemist focused on careful dispensing and personal accountability.',
      description_hi: 'सटीक दवा वितरण और व्यक्तिगत उत्तरदायित्व पर केंद्रित एक स्वतंत्र फार्मेसी का उदाहरणात्मक परिचय।',
    },
    {
      index: '02',
      period: '2021 · Illustrative',
      period_hi: '2021 · उदाहरणात्मक',
      title: 'Dedicated cold-chain refrigeration',
      title_hi: 'समर्पित कोल्ड-चेन स्टोरेज',
      description: 'Structured chilled storage bays for temperature-sensitive formulations such as insulins and biologicals.',
      description_hi: 'इंसुलिन और तापमान-संवेदनशील दवाओं के लिए अलग प्रशीतित भंडारण व्यवस्था।',
    },
    {
      index: '03',
      period: 'Today',
      period_hi: 'आज',
      title: 'Clear digital visibility, counter-first care',
      title_hi: 'डिजिटल स्पष्टता और काउंटर-आधारित सेवा',
      description: 'Publishing clear hours, searchable catalogue availability, and transparent compliance registers — while keeping dispensing strictly personal.',
      description_hi: 'स्पष्ट समय, खोजने योग्य दवा सूची और पारदर्शी लाइसेंस जानकारी ऑनलाइन उपलब्ध है, जबकि दवा वितरण पूरी तरह काउंटर पर ही किया जाता है।',
    },
  ],

  services: [
    {
      code: '§ 01',
      title: 'Prescription Dispensing',
      title_hi: 'प्रिस्क्रिप्शन औषधि वितरण',
      summary: 'Careful verification of valid prescriptions, strengths, and batch expiry before handing over medicines.',
      summary_hi: 'दवा देने से पहले वैध प्रिस्क्रिप्शन, स्ट्रेंथ और बैच एक्सपायरी की सावधानीपूर्वक जाँच।',
      detail: 'Schedule H, H1, and X medicines are dispensed strictly against a valid prescription from a Registered Medical Practitioner.',
      detail_hi: 'शेड्यूल H, H1 और X दवाइयाँ केवल पंजीकृत चिकित्सक के वैध प्रिस्क्रिप्शन पर ही दी जाती हैं।',
    },
    {
      code: '§ 02',
      title: 'Cold-Chain Storage',
      title_hi: 'कोल्ड-चेन स्टोरेज',
      summary: 'Temperature-controlled medical refrigeration for insulins, vaccines, and sensitive formulations.',
      summary_hi: 'इंसुलिन, टीकों और संवेदनशील दवाओं के लिए नियंत्रित तापमान वाला मेडिकल रेफ्रिजरेटर।',
      detail: 'Ask at the counter about insulated carrying options when transporting temperature-sensitive medicines home.',
      detail_hi: 'तापमान-संवेदनशील दवाइयाँ घर ले जाते समय इंसुलेटेड पैकिंग के बारे में काउंटर पर पूछें।',
    },
    {
      code: '§ 03',
      title: 'Generic & Salt Guidance',
      title_hi: 'जेनेरिक एवं साल्ट जानकारी',
      summary: 'Transparent conversations on salt compositions and available options when appropriate.',
      summary_hi: 'समान साल्ट संयोजन और उपलब्ध विकल्पों पर स्पष्ट एवं पारदर्शी जानकारी।',
      detail: 'Always consult your prescribing doctor before switching brands for ongoing or chronic medications.',
      detail_hi: 'नियमित दवाओं का ब्रांड बदलने से पहले हमेशा अपने चिकित्सक से परामर्श लें।',
    },
    {
      code: '§ 04',
      title: 'Chronic Refill Coordination',
      title_hi: 'मासिक रिफिल समन्वय',
      summary: 'Organised monthly prescription reminders so families stay prepared without rushing.',
      summary_hi: 'मासिक प्रिस्क्रिप्शन हेतु व्यवस्थित रिफिल समन्वय ताकि आवश्यक दवाएँ समय पर उपलब्ध रहें।',
      detail: 'Check availability ahead of your refill date using our stock catalogue or enquiry form.',
      detail_hi: 'रिफिल तिथि से पहले स्टॉक सूची या पूछताछ फ़ॉर्म से उपलब्धता की जाँच करें।',
    },
    {
      code: '§ 05',
      title: 'OTC, First Aid & Hygiene',
      title_hi: 'ओटीसी, प्राथमिक चिकित्सा एवं स्वच्छता',
      summary: 'Everyday wound care, dressings, oral rehydration, thermometers, and home health essentials.',
      summary_hi: 'दैनिक प्राथमिक चिकित्सा, ड्रेसिंग, ओआरएस, थर्मामीटर और घरेलू स्वास्थ्य आवश्यक वस्तुएँ।',
      detail: 'Practical storage notes and clear guidance on when to consult a qualified physician.',
      detail_hi: 'सही भंडारण निर्देश और आवश्यकता पड़ने पर चिकित्सक से परामर्श करने का स्पष्ट मार्गदर्शन।',
    },
    {
      code: '§ 06',
      title: 'Senior-Citizen Counter Help',
      title_hi: 'वरिष्ठ नागरिक सहायता',
      summary: 'Unhurried assistance, clear large-print pack labels, and patient prescription walkthroughs.',
      summary_hi: 'धैर्यपूर्वक सहायता, स्पष्ट अक्षरों में लेबलिंग और प्रिस्क्रिप्शन की सरल समझ।',
      detail: 'Designed for families who value a calm, respectful neighbourhood pharmacy experience.',
      detail_hi: 'उन परिवारों के लिए जो शांत और सम्मानजनक स्थानीय फार्मेसी सेवा चाहते हैं।',
    },
  ],

  gallery: [
    {
      id: 'hero-interior',
      plateNumber: '01',
      title: 'Main Dispensing Interior',
      title_hi: 'मुख्य डिस्पेंसिंग काउंटर',
      caption: 'Sunlit teak shelving, marble counter surface, and calm organisation for focused prescription verification.',
      caption_hi: 'प्राकृतिक रोशनी, व्यवस्थित टीक अलमारियाँ और स्पष्ट दवा वितरण काउंटर।',
      aspect: 'landscape',
      variant: 'interior',
      src: '/images/hero-interior.webp',
    },
    {
      id: 'storefront',
      plateNumber: '02',
      title: 'Neighbourhood Storefront',
      title_hi: 'मोहल्ले का प्रवेश द्वार',
      caption: 'An inviting street-level entrance framed in warm teak wood and deep teal trim.',
      caption_hi: 'साफ़ और स्वागतपूर्ण सड़क-स्तरीय प्रवेश द्वार।',
      aspect: 'landscape',
      variant: 'storefront',
      src: '/images/storefront-exterior.webp',
    },
    {
      id: 'shelving',
      plateNumber: '03',
      title: 'Organised Medicine Bays',
      title_hi: 'व्यवस्थित दवा अलमारियाँ',
      caption: 'Clean alphabetical shelving separated by category, storage class, and routine expiry checks.',
      caption_hi: 'श्रेणी, भंडारण मानक और नियमित एक्सपायरी जाँच के अनुसार व्यवस्थित शेल्फ़।',
      aspect: 'portrait',
      variant: 'shelving',
      src: '/images/shelving-detail.webp',
    },
    {
      id: 'consultation',
      plateNumber: '04',
      title: 'Counter Care & Handover',
      title_hi: 'काउंटर पर मार्गदर्शन',
      caption: 'Respectful, unhurried handover of neatly packed prescriptions with clear storage notes.',
      caption_hi: 'साफ़ पैकिंग और स्पष्ट निर्देशों के साथ विनम्र काउंटर सेवा।',
      aspect: 'landscape',
      variant: 'counter',
      src: '/images/consultation-care.webp',
    },
    {
      id: 'cold-chain',
      plateNumber: '05',
      title: 'Cold-Chain Storage Unit',
      title_hi: 'कोल्ड-चेन स्टोरेज यूनिट',
      caption: 'Dedicated temperature-controlled refrigeration keeping biologicals and insulins properly stored.',
      caption_hi: 'इंसुलिन और संवेदनशील दवाओं हेतु तापमान-नियंत्रित रेफ्रिजरेशन यूनिट।',
      aspect: 'landscape',
      variant: 'interior',
      src: '/images/cold-chain-storage.webp',
    },
  ] as GalleryPlate[],
};

/** Compute indicative Open/Closed state strictly in Asia/Kolkata (IST) timezone */
export function getIndicativeOpenStatus(
  schedule?: Array<{ days: string; open: string; close: string; display: string }>
): { isOpen: boolean } {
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

    const list = schedule?.length ? schedule : storeConfig.hours.schedule;
    const isSunday = weekday === 'Sun';
    const rule = isSunday ? list[1] ?? list[0] : list[0];
    const [oH, oM] = rule.open.split(':').map(Number);
    const [cH, cM] = rule.close.split(':').map(Number);
    return { isOpen: totalMins >= oH * 60 + oM && totalMins < cH * 60 + cM };
  } catch {
    return { isOpen: false };
  }
}
