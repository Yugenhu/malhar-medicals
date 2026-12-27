import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Locale = 'en' | 'hi';

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (key: string) => string;
}

const MESSAGES: Record<Locale, Record<string, string>> = {
  en: {
    'nav.home': 'Home',
    'nav.about': 'About Store',
    'nav.pharmacist': 'Pharmacist & Licences',
    'nav.stock': 'Medicine Stock',
    'nav.contact': 'Contact',
    'nav.checkStock': 'Check Stock',
    'hero.ctaStock': 'Check Medicine Stock',
    'hero.ctaContact': 'Contact Store',
    'hero.ethics': 'Prescription-first ethics:',
    'hero.ethicsBody': 'Schedule H, H1 & X medicines dispensed strictly against valid prescriptions.',
    'hero.hoursLabel': 'Store hours:',
    'hero.counterTitle': 'Need to confirm availability before stepping out?',
    'hero.counterBody': 'Browse live or sample catalogue listings, or send a quick enquiry to the desk.',
    'section.philosophy': 'Our Philosophy',
    'section.philosophyHeading': 'Healthcare belongs in a calm, human conversation.',
    'section.services': 'Counter Services',
    'section.servicesHeading': 'Everyday pharmacy care,',
    'section.servicesItalic': 'quietly organised.',
    'section.catalogue': 'Medicine Catalogue',
    'section.catalogueHeading': 'Search what you need before you visit.',
    'section.compliance': 'Regulatory Transparency',
    'section.complianceHeading': 'Registered pharmacist & drug licence details in plain sight.',
    'section.complianceCta': 'Open Compliance Register',
    'footer.navigation': 'Navigation',
    'footer.hours': 'Business Hours',
    'footer.visit': 'Visit & Reach',
    'footer.legal': 'Legal',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms of Use',
    'footer.cookies': 'Cookie Preferences',
    'footer.admin': 'Admin Portal',
    'stock.title': 'Browse medicine',
    'stock.titleItalic': 'inventory.',
    'stock.searchPlaceholder': 'Search medicine, salt, brand, or maker...',
    'stock.inStock': 'In Stock',
    'stock.lowStock': 'Low Stock',
    'stock.outOfStock': 'Out of Stock',
    'mobile.call': 'Call',
    'mobile.whatsapp': 'WhatsApp',
    'mobile.directions': 'Directions',
    'mobile.stock': 'Stock',
    'cookie.title': 'Your privacy preferences',
    'cookie.body': 'We use essential storage for language selection, cookie preferences, and secure admin sign-in. Optional analytics stay off unless enabled.',
    'cookie.acceptEssential': 'Essential Only',
    'cookie.acceptAll': 'Accept Preferences',
    'cookie.manage': 'Manage',
  },
  hi: {
    'nav.home': 'होम',
    'nav.about': 'स्टोर के बारे में',
    'nav.pharmacist': 'फार्मासिस्ट एवं लाइसेंस',
    'nav.stock': 'दवा स्टॉक',
    'nav.contact': 'संपर्क',
    'nav.checkStock': 'स्टॉक देखें',
    'hero.ctaStock': 'दवा स्टॉक देखें',
    'hero.ctaContact': 'स्टोर से संपर्क करें',
    'hero.ethics': 'प्रिस्क्रिप्शन नियम:',
    'hero.ethicsBody': 'शेड्यूल H, H1 और X दवाइयाँ केवल वैध डॉक्टर के प्रिस्क्रिप्शन पर ही दी जाती हैं।',
    'hero.hoursLabel': 'स्टोर समय:',
    'hero.counterTitle': 'आने से पहले दवा की उपलब्धता की पुष्टि करना चाहते हैं?',
    'hero.counterBody': 'दवा सूची देखें या सीधे काउंटर पर पूछताछ भेजें।',
    'section.philosophy': 'हमारा दृष्टिकोण',
    'section.philosophyHeading': 'स्वास्थ्य देखभाल एक शांत और भरोसेमंद संवाद से शुरू होती है।',
    'section.services': 'काउंटर सेवाएँ',
    'section.servicesHeading': 'दैनिक फार्मेसी सेवा,',
    'section.servicesItalic': 'व्यवस्थित और स्पष्ट।',
    'section.catalogue': 'दवा सूची',
    'section.catalogueHeading': 'स्टोर आने से पहले अपनी दवा खोजें।',
    'section.compliance': 'नियामक पारदर्शिता',
    'section.complianceHeading': 'पंजीकृत फार्मासिस्ट और ड्रग लाइसेंस विवरण सार्वजनिक रूप से उपलब्ध।',
    'section.complianceCta': 'लाइसेंस रजिस्टर देखें',
    'footer.navigation': 'नेविगेशन',
    'footer.hours': 'खुलने का समय',
    'footer.visit': 'पता एवं संपर्क',
    'footer.legal': 'कानूनी जानकारी',
    'footer.privacy': 'गोपनीयता नीति',
    'footer.terms': 'उपयोग की शर्तें',
    'footer.cookies': 'कुकी प्राथमिकताएँ',
    'footer.admin': 'एडमिन पोर्टल',
    'stock.title': 'दवा स्टॉक',
    'stock.titleItalic': 'देखें।',
    'stock.searchPlaceholder': 'दवा, साल्ट, ब्रांड या निर्माता खोजें...',
    'stock.inStock': 'उपलब्ध',
    'stock.lowStock': 'कम स्टॉक',
    'stock.outOfStock': 'अनुपलब्ध',
    'mobile.call': 'कॉल',
    'mobile.whatsapp': 'व्हाट्सएप',
    'mobile.directions': 'रास्ता',
    'mobile.stock': 'स्टॉक',
    'cookie.title': 'आपकी गोपनीयता प्राथमिकताएँ',
    'cookie.body': 'हम भाषा चयन, कुकी सहमति और सुरक्षित एडमिन सत्र के लिए आवश्यक स्टोरेज का उपयोग करते हैं। वैकल्पिक एनालिटिक्स डिफ़ॉल्ट रूप से बंद रहता है।',
    'cookie.acceptEssential': 'केवल आवश्यक',
    'cookie.acceptAll': 'स्वीकार करें',
    'cookie.manage': 'प्रबंधित करें',
  },
};

const LocaleContext = createContext<LocaleContextValue | undefined>(undefined);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem('malhar-locale');
      return saved === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      localStorage.setItem('malhar-locale', locale);
    } catch {
      // ignore storage quota errors
    }
  }, [locale]);

  const value: LocaleContextValue = {
    locale,
    setLocale: setLocaleState,
    toggleLocale: () => setLocaleState((l) => (l === 'en' ? 'hi' : 'en')),
    t: (key: string) => MESSAGES[locale][key] ?? MESSAGES.en[key] ?? key,
  };

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used inside LocaleProvider');
  return ctx;
}
