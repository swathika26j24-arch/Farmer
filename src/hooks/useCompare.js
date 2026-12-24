import { useMemo } from 'react';
import { useSchemes } from './useSchemes';

export function useCompare() {
  const { schemes, compareIds, maxCompare, toggleCompare, removeCompare, clearCompare } = useSchemes();

  const compareSchemes = useMemo(
    () => compareIds.map((id) => schemes.find((s) => s.id === id)).filter(Boolean),
    [schemes, compareIds]
  );

  return {
    compareSchemes,
    compareIds,
    maxCompare,
    toggleCompare,
    removeCompare,
    clearCompare,
  };
}
