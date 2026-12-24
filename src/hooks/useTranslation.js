import { useMemo } from 'react';
import { getTranslations } from '../i18n';
import { useSettings } from './useSettings';

export function useTranslation() {
  const { settings, updateSettings } = useSettings();
  const language = settings.language === 'ta' ? 'ta' : 'en';

  const t = useMemo(() => getTranslations(language), [language]);

  const setLanguage = (nextLang) => {
    if (nextLang === 'en' || nextLang === 'ta') {
      updateSettings({ language: nextLang });
    }
  };

  return { t, language, setLanguage };
}
