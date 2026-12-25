/**
 * Reusable tokenized & relevance-scored search service for farmer schemes.
 */

export function normalizeQuery(query = '') {
  return String(query).trim().toLowerCase().replace(/\s+/g, ' ');
}

export function getSchemeSearchScore(scheme, normalizedQuery) {
  if (!normalizedQuery) return 1;

  const tokens = normalizedQuery.split(' ').filter(Boolean);
  if (tokens.length === 0) return 1;

  const shortTitle = (scheme.shortTitle || '').toLowerCase();
  const title = (scheme.title || '').toLowerCase();
  const tags = (scheme.tags || []).join(' ').toLowerCase();
  const category = (scheme.category || '').toLowerCase();
  const benefitType = (scheme.benefitType || '').toLowerCase();
  const summary = (scheme.summary || '').toLowerCase();
  const ministry = (scheme.ministry || '').toLowerCase();
  const states = (scheme.states || []).join(' ').toLowerCase();
  const benefits = (scheme.benefits || []).join(' ').toLowerCase();

  const fullText = [
    shortTitle,
    title,
    tags,
    category,
    benefitType,
    summary,
    ministry,
    states,
    benefits,
  ].join(' ');

  // Every token must match somewhere in the scheme record
  for (const token of tokens) {
    if (!fullText.includes(token)) return 0;
  }

  let score = 0;
  if (shortTitle === normalizedQuery) score += 20;
  else if (shortTitle.includes(normalizedQuery)) score += 12;

  if (title.includes(normalizedQuery)) score += 10;

  for (const token of tokens) {
    if (shortTitle.includes(token)) score += 6;
    if (title.includes(token)) score += 5;
    if (tags.includes(token)) score += 4;
    if (category.includes(token) || benefitType.includes(token)) score += 3;
    if (states.includes(token)) score += 2;
    if (summary.includes(token) || ministry.includes(token) || benefits.includes(token)) {
      score += 1;
    }
  }

  return score;
}

export function searchSchemes(schemes, query = '') {
  const normalized = normalizeQuery(query);
  if (!normalized) return schemes;

  return schemes
    .map((scheme) => ({ scheme, score: getSchemeSearchScore(scheme, normalized) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.scheme.title.localeCompare(b.scheme.title))
    .map((entry) => entry.scheme);
}
