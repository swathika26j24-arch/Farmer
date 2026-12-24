import { SCHEMES } from '../data';

/**
 * Offline-first scheme catalog loader.
 * Ready to merge remote API data later via apiRequest().
 */
export function getLocalSchemes() {
  return SCHEMES;
}

export function getSchemeById(schemes, id) {
  return schemes.find((item) => item.id === id) || null;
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
  const normalizedQuery = query.trim().toLowerCase();

  return schemes.filter((scheme) => {
    if (category !== 'all' && scheme.category !== category) return false;
    if (level !== 'all' && scheme.level !== level) return false;
    if (benefitType !== 'all' && scheme.benefitType !== benefitType) return false;
    if (
      state &&
      state !== 'All India' &&
      !scheme.states.includes('All India') &&
      !scheme.states.includes(state)
    ) {
      return false;
    }

    if (!normalizedQuery) return true;
    const haystack = [
      scheme.title,
      scheme.shortTitle,
      scheme.summary,
      scheme.ministry,
      scheme.category,
      scheme.benefitType,
      scheme.amountHighlight,
      ...(scheme.states || []),
      ...(scheme.tags || []),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function countActiveFilters({
  query = '',
  category = 'all',
  level = 'all',
  state = 'All India',
  benefitType = 'all',
} = {}) {
  let count = 0;
  if (query.trim().length > 0) count += 1;
  if (category !== 'all') count += 1;
  if (level !== 'all') count += 1;
  if (state !== 'All India') count += 1;
  if (benefitType !== 'all') count += 1;
  return count;
}
