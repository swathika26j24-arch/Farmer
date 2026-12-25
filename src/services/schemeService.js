import { STORAGE_KEYS } from '../constants';
import { SCHEMES, SCHEMES_DATASET_META } from '../data';
import { filterByCriteria } from './filterService';
import { searchSchemes } from './searchService';
import { readStorageJSON, removeStorageKey, writeStorageJSON } from './storageService';

export const DATA_SOURCE = {
  BUNDLED: 'bundled',
  CACHED: 'cached',
};

/**
 * Offline-first scheme data catalog service.
 * Clearly distinguishes bundled seed data from AsyncStorage-cached snapshots.
 */
export function getLocalSchemes() {
  return SCHEMES;
}

export function getDatasetMeta() {
  return SCHEMES_DATASET_META;
}

export function getSchemeById(schemes, id) {
  if (!id || !Array.isArray(schemes)) return null;
  return schemes.find((item) => item.id === id) || null;
}

export function getSchemesByIds(schemes, ids = []) {
  if (!Array.isArray(schemes) || !Array.isArray(ids)) return [];
  return ids.map((id) => schemes.find((s) => s.id === id)).filter(Boolean);
}

export function filterSchemes(
  schemes,
  {
    query = '',
    category = 'all',
    level = 'all',
    state = 'All India',
    benefitType = 'all',
  } = {}
) {
  const byCriteria = filterByCriteria(schemes, { category, level, state, benefitType });
  return searchSchemes(byCriteria, query);
}

export async function cacheSchemesSnapshot(schemes = SCHEMES, meta = SCHEMES_DATASET_META) {
  const cachedAt = new Date().toISOString();
  const payload = {
    schemes,
    meta,
    cachedAt,
    version: meta?.version || '1.0.0',
  };
  const ok = await writeStorageJSON(STORAGE_KEYS.SCHEMES_CACHE, payload);
  return ok ? payload : null;
}

export async function loadOfflineSchemesCatalog() {
  const cached = await readStorageJSON(STORAGE_KEYS.SCHEMES_CACHE, null);
  const validCache =
    cached &&
    Array.isArray(cached.schemes) &&
    cached.schemes.length > 0 &&
    cached.version === SCHEMES_DATASET_META.version;

  if (validCache) {
    return {
      schemes: cached.schemes,
      meta: cached.meta || SCHEMES_DATASET_META,
      source: DATA_SOURCE.CACHED,
      cachedAt: cached.cachedAt || null,
      verificationDate: cached.meta?.lastReviewed || SCHEMES_DATASET_META.lastReviewed,
    };
  }

  // Fallback to bundled dataset & seed local offline cache
  const snapshot = await cacheSchemesSnapshot(SCHEMES, SCHEMES_DATASET_META);
  return {
    schemes: SCHEMES,
    meta: SCHEMES_DATASET_META,
    source: DATA_SOURCE.BUNDLED,
    cachedAt: snapshot?.cachedAt || null,
    verificationDate: SCHEMES_DATASET_META.lastReviewed,
  };
}

export async function clearSchemesCache() {
  return removeStorageKey(STORAGE_KEYS.SCHEMES_CACHE);
}
