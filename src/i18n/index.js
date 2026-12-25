import { en } from './en.js';
import { ta } from './ta.js';

export const TRANSLATIONS = {
  en,
  ta,
};

export const SUPPORTED_LANGUAGES = ['en', 'ta'];

export function getTranslations(language = 'en') {
  return TRANSLATIONS[language] || en;
}

export function translateKey(language, path, fallback = '') {
  const dict = getTranslations(language);
  const parts = String(path).split('.');
  let current = dict;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = current[part];
    } else {
      return fallback;
    }
  }
  return typeof current === 'string' ? current : fallback;
}
