import { useMemo } from 'react';
import { useSchemes } from './useSchemes';

export function useSavedSchemes() {
  const { schemes, savedIds, toggleSaved, isSaved } = useSchemes();

  const savedSchemes = useMemo(
    () => savedIds.map((id) => schemes.find((s) => s.id === id)).filter(Boolean),
    [schemes, savedIds]
  );

  return { savedSchemes, savedIds, toggleSaved, isSaved };
}
