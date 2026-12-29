import { createContext, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS } from '../data/translations';

const LanguageContext = createContext(null);
const LANG_STORAGE_KEY = 'sva_agro_lang_v1';

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'ta' ? 'ta' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage errors
    }
  }, [language]);

  const setLanguage = (nextLang) => {
    setLanguageState(nextLang === 'ta' ? 'ta' : 'en');
  };

  const toggleLanguage = () => {
    setLanguageState((prev) => (prev === 'en' ? 'ta' : 'en'));
  };

  const t = (path) => {
    const keys = path.split('.');
    let current = TRANSLATIONS[language];
    for (const k of keys) {
      if (current && Object.prototype.hasOwnProperty.call(current, k)) {
        current = current[k];
      } else {
        current = undefined;
        break;
      }
    }
    if (current !== undefined) return current;

    let fallback = TRANSLATIONS.en;
    for (const k of keys) {
      if (fallback && Object.prototype.hasOwnProperty.call(fallback, k)) {
        fallback = fallback[k];
      } else {
        return path;
      }
    }
    return fallback;
  };

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, toggleLanguage, t }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
