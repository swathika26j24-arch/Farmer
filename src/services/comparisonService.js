import { STORAGE_KEYS } from '../constants';
import { getSchemesByIds } from './schemeService';
import { readStorageJSON, writeStorageJSON } from './storageService';

export const MAX_COMPARE_SCHEMES = 4;

/**
 * Reusable comparison selection & AsyncStorage service (up to 4 schemes).
 */
export function normalizeComparisonIds(rawIds, validIdSet, max = MAX_COMPARE_SCHEMES) {
  if (!Array.isArray(rawIds)) return [];
  return [
    ...new Set(
      rawIds.filter(
        (id) => typeof id === 'string' && (!validIdSet || validIdSet.has(id))
      )
    ),
  ].slice(0, max);
}

export function toggleComparisonId(currentIds, schemeId, max = MAX_COMPARE_SCHEMES) {
  if (currentIds.includes(schemeId)) {
    return {
      ids: currentIds.filter((id) => id !== schemeId),
      status: 'removed',
    };
  }
  if (currentIds.length >= max) {
    return {
      ids: currentIds,
      status: 'full',
    };
  }
  return {
    ids: [...currentIds, schemeId],
    status: 'added',
  };
}

export function removeComparisonId(currentIds, schemeId) {
  return currentIds.filter((id) => id !== schemeId);
}

export function resolveComparisonSchemes(schemes, compareIds, max = MAX_COMPARE_SCHEMES) {
  return getSchemesByIds(schemes, compareIds.slice(0, max));
}

export function hasFieldDifferences(values = []) {
  if (values.length <= 1) return false;
  return new Set(values.map((v) => String(v ?? ''))).size > 1;
}

export async function loadComparisonIds(validIdSet) {
  const saved = await readStorageJSON(STORAGE_KEYS.COMPARE_IDS, []);
  return normalizeComparisonIds(saved, validIdSet);
}

export async function saveComparisonIds(ids) {
  return writeStorageJSON(STORAGE_KEYS.COMPARE_IDS, ids);
}
