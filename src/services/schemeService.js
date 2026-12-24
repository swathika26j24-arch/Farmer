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

export function filterSchemes(schemes, { query = '', category = 'all', level = 'all', state = 'All India' } = {}) {
  const normalizedQuery = query.trim().toLowerCase();

  return schemes.filter((scheme) => {
    if (category !== 'all' && scheme.category !== category) return false;
    if (level !== 'all' && scheme.level !== level) return false;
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
      scheme.category,
      scheme.amountHighlight,
      ...(scheme.tags || []),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}
