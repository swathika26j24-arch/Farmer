/**
 * Reusable multi-criteria filter and sorting helpers for farmer schemes.
 */

export const DEFAULT_FILTERS = {
  query: '',
  category: 'all',
  level: 'all',
  state: 'All India',
  benefitType: 'all',
};

export function matchesFilters(
  scheme,
  {
    category = 'all',
    level = 'all',
    state = 'All India',
    benefitType = 'all',
  } = {}
) {
  if (category !== 'all' && scheme.category !== category) return false;
  if (level !== 'all' && scheme.level !== level) return false;
  if (benefitType !== 'all' && scheme.benefitType !== benefitType) return false;

  if (
    state &&
    state !== 'All India' &&
    Array.isArray(scheme.states) &&
    !scheme.states.includes('All India') &&
    !scheme.states.includes(state)
  ) {
    return false;
  }

  return true;
}

export function filterByCriteria(schemes, criteria = {}) {
  return schemes.filter((scheme) => matchesFilters(scheme, criteria));
}

export function countActiveFilters({
  query = '',
  category = 'all',
  level = 'all',
  state = 'All India',
  benefitType = 'all',
} = {}) {
  let count = 0;
  if (String(query).trim().length > 0) count += 1;
  if (category !== 'all') count += 1;
  if (level !== 'all') count += 1;
  if (state !== 'All India') count += 1;
  if (benefitType !== 'all') count += 1;
  return count;
}

export function getCategoryCounts(schemes, categories = []) {
  const counts = {};
  for (const scheme of schemes) {
    counts[scheme.category] = (counts[scheme.category] || 0) + 1;
  }
  return categories.map((cat) => ({
    ...cat,
    count: cat.id === 'all' ? schemes.length : counts[cat.id] || 0,
  }));
}

export function sortSchemes(schemes, sortBy = 'match', eligibilityStatusById = {}) {
  const rank = { eligible: 0, partial: 1, not_eligible: 2 };
  return [...schemes].sort((a, b) => {
    if (sortBy === 'title') {
      return a.title.localeCompare(b.title);
    }
    if (sortBy === 'recent') {
      const da = a.verificationDate || a.lastUpdated || '';
      const db = b.verificationDate || b.lastUpdated || '';
      return db.localeCompare(da);
    }
    const ra = rank[eligibilityStatusById[a.id]] ?? 1;
    const rb = rank[eligibilityStatusById[b.id]] ?? 1;
    return ra !== rb ? ra - rb : a.title.localeCompare(b.title);
  });
}
