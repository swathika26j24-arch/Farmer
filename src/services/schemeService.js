import { SCHEMES, SCHEMES_DATASET_META } from '../data';
import { filterByCriteria } from './filterService';
import { searchSchemes } from './searchService';

/**
 * Offline-first scheme data catalog service.
 * Composes filterService and searchService for a unified query API.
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
