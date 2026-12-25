import { useMemo } from 'react';
import { resolveBookmarkedSchemes } from '../services';
import { useSchemes } from './useSchemes';

export function useSavedSchemes() {
  const {
    schemes,
    savedIds,
    hydrated,
    toggleSaved,
    saveScheme,
    removeSaved,
    clearSaved,
    reloadSavedFromStorage,
    isSaved,
  } = useSchemes();

  const savedSchemes = useMemo(
    () => resolveBookmarkedSchemes(schemes, savedIds),
    [schemes, savedIds]
  );

  return {
    savedSchemes,
    savedIds,
    hydrated,
    toggleSaved,
    saveScheme,
    removeSaved,
    clearSaved,
    reloadSavedFromStorage,
    isSaved,
  };
}
