import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { translations } from '../i18n/translations.js';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'bn');

  useEffect(() => {
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
  }, [lang]);

  const value = useMemo(() => {
    const t = (key) => {
      const parts = key.split('.');
      let cur = translations[lang];
      for (const p of parts) cur = cur?.[p];
      return cur ?? key;
    };
    const toggle = () => setLang((l) => (l === 'bn' ? 'en' : 'bn'));
    return { lang, setLang, toggle, t, locale: lang === 'bn' ? 'bn-BD' : 'en-US' };
  }, [lang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLang = () => useContext(LanguageContext);
