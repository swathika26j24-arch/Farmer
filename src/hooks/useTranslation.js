import { useCallback, useMemo } from 'react';
import { getTranslations, SUPPORTED_LANGUAGES, translateKey } from '../i18n';
import { useSettings } from './useSettings';

export function useTranslation() {
  const { settings, updateSettings } = useSettings();
  const language = SUPPORTED_LANGUAGES.includes(settings.language) ? settings.language : 'en';

  const t = useMemo(() => getTranslations(language), [language]);

  const setLanguage = useCallback(
    (nextLang) => {
      if (SUPPORTED_LANGUAGES.includes(nextLang)) {
        updateSettings({ language: nextLang });
      }
    },
    [updateSettings]
  );

  const tr = useCallback(
    (keyPath, fallback = '') => translateKey(language, keyPath, fallback),
    [language]
  );

  return { t, tr, language, setLanguage, supportedLanguages: SUPPORTED_LANGUAGES };
}
