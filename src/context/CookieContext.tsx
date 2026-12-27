import { createContext, useContext, useState, type ReactNode } from 'react';

export interface CookiePreferences {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  decidedAt: string | null;
}

interface CookieContextValue {
  prefs: CookiePreferences;
  savePrefs: (next: Omit<CookiePreferences, 'essential' | 'decidedAt'>) => void;
  showBanner: boolean;
  openPreferences: () => void;
}

const STORAGE_KEY = 'malhar-cookie-prefs-v1';

const DEFAULT_PREFS: CookiePreferences = {
  essential: true,
  preferences: true,
  analytics: false,
  decidedAt: null,
};

const CookieContext = createContext<CookieContextValue | undefined>(undefined);

export function CookieProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<CookiePreferences>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return { ...DEFAULT_PREFS, ...JSON.parse(raw), essential: true };
    } catch {
      // ignore
    }
    return DEFAULT_PREFS;
  });
  const [forcedOpen, setForcedOpen] = useState(false);

  const savePrefs = (next: Omit<CookiePreferences, 'essential' | 'decidedAt'>) => {
    const updated: CookiePreferences = {
      essential: true,
      preferences: next.preferences,
      analytics: next.analytics,
      decidedAt: new Date().toISOString(),
    };
    setPrefs(updated);
    setForcedOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  return (
    <CookieContext.Provider
      value={{
        prefs,
        savePrefs,
        showBanner: forcedOpen || prefs.decidedAt === null,
        openPreferences: () => setForcedOpen(true),
      }}
    >
      {children}
    </CookieContext.Provider>
  );
}

export function useCookies(): CookieContextValue {
  const ctx = useContext(CookieContext);
  if (!ctx) throw new Error('useCookies must be used inside CookieProvider');
  return ctx;
}
