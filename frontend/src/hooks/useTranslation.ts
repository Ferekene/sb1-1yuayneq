import { useState } from 'react';
import enTranslations from '../locales/en.json';
import trTranslations from '../locales/tr.json';
import frTranslations from '../locales/fr.json';

const translations: Record<string, Record<string, string>> = {
  en: enTranslations,
  tr: trTranslations,
  fr: frTranslations,
};

export const useTranslation = () => {
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang') || params.get('language') || 'en';

  const [language, setLanguageState] = useState<string>(
    ['en', 'tr', 'fr'].includes(urlLang) ? urlLang : 'en'
  );

  const t = (key: string): string => {
    return translations[language]?.[key] || key;
  };

  const setLanguage = (lang: string) => {
    if (['en', 'tr', 'fr'].includes(lang)) {
      setLanguageState(lang);
    }
  };

  return { t, language, setLanguage };
};
