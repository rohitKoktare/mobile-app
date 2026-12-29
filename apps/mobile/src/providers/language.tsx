import 'expo-sqlite/localStorage/install';

import { countOf, getText, type Language, type TextKey } from '@shop/shared';
import { createContext, use, useState, type PropsWithChildren } from 'react';

type LanguageValue = {
  language: Language;
  toggle: () => void;
  t: (key: TextKey) => string;
  count: (n: number, what: Parameters<typeof countOf>[2]) => string;
};

const LanguageContext = createContext<LanguageValue | null>(null);
const saved = 'language';

export function LanguageProvider({ children }: PropsWithChildren) {
  const [language, setLanguage] = useState<Language>(() => (localStorage.getItem(saved) === 'mr' ? 'mr' : 'en'));

  const toggle = () => {
    const next = language === 'en' ? 'mr' : 'en';
    localStorage.setItem(saved, next);
    setLanguage(next);
  };

  return (
    <LanguageContext
      value={{
        language,
        toggle,
        t: (key) => getText(language, key),
        count: (n, what) => countOf(language, n, what),
      }}>
      {children}
    </LanguageContext>
  );
}

export function useLanguage(): LanguageValue {
  const value = use(LanguageContext);
  if (!value) throw new Error('useLanguage needs LanguageProvider');
  return value;
}
