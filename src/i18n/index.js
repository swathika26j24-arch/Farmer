import { en } from './en';
import { ta } from './ta';

export const TRANSLATIONS = {
  en,
  ta,
};

export function getTranslations(language = 'en') {
  return TRANSLATIONS[language] || en;
}
