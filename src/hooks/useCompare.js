import { useMemo } from 'react';
import { resolveComparisonSchemes } from '../services';
import { useSchemes } from './useSchemes';

export function useCompare() {
  const { schemes, compareIds, maxCompare, toggleCompare, removeCompare, clearCompare } = useSchemes();

  const compareSchemes = useMemo(
    () => resolveComparisonSchemes(schemes, compareIds, maxCompare),
    [schemes, compareIds, maxCompare]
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
