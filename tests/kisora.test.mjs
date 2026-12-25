import test from 'node:test';
import assert from 'node:assert/strict';

import { SCHEMES, SCHEMES_DATASET_META } from '../src/data/schemes.js';
import { FAQS, GLOSSARY } from '../src/data/faqs.js';
import { NON_GOV_DISCLAIMER, OFFICIAL_RESOURCES, PRIVACY_POINTS, QUICK_HELP_GUIDES } from '../src/data/resources.js';
import {
  BENEFIT_TYPES,
  FARMER_CATEGORIES,
  INDIAN_STATES,
  IRRIGATION_TYPES,
  LANGUAGE_OPTIONS,
  SCHEME_CATEGORIES,
  SCHEME_LEVELS,
  THEME_OPTIONS,
} from '../src/data/options.js';
import { STORAGE_KEYS } from '../src/constants/storageKeys.js';
import { ROUTES } from '../src/constants/routes.js';
import { getTranslations, SUPPORTED_LANGUAGES, translateKey } from '../src/i18n/index.js';
import { getSchemeSearchScore, normalizeQuery, searchSchemes } from '../src/services/searchService.js';
import {
  countActiveFilters,
  DEFAULT_FILTERS,
  filterByCriteria,
  getCategoryCounts,
  matchesFilters,
  sortSchemes,
} from '../src/services/filterService.js';
import {
  ELIGIBILITY_DISCLAIMER,
  evaluateAllSchemes,
  evaluateEligibility,
  getEligibilityMeta,
} from '../src/services/eligibilityEngine.js';
import {
  DOC_STATUS,
  getDocumentChecklistStats,
  getDocumentStatus,
} from '../src/utils/checklist.js';
import {
  formatCurrencyINR,
  formatDate,
  formatLandSize,
  formatRelativeTime,
} from '../src/utils/formatters.js';

// =============================================================================
// 1. Dataset Integrity & Sample Labeling
// =============================================================================
test('schemes dataset has 10 unique sample-labeled schemes with complete fields', () => {
  assert.equal(SCHEMES_DATASET_META.isSampleData, true);
  assert.equal(SCHEMES_DATASET_META.dataLabel, 'SAMPLE DATA');
  assert.match(SCHEMES_DATASET_META.lastReviewed, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(SCHEMES.length, 10);

  const ids = new Set();
  for (const s of SCHEMES) {
    assert.ok(s.id && !ids.has(s.id), `Duplicate or missing scheme id: ${s.id}`);
    ids.add(s.id);
    assert.ok(s.title && s.shortTitle && s.summary, `Missing text fields on ${s.id}`);
    assert.ok(s.benefitType, `Missing benefitType on ${s.id}`);
    assert.ok(Array.isArray(s.benefits) && s.benefits.length >= 2, `Missing benefits on ${s.id}`);
    assert.ok(Array.isArray(s.requiredDocuments) && s.requiredDocuments.length >= 2, `Missing docs on ${s.id}`);
    assert.ok(Array.isArray(s.applicationSteps) && s.applicationSteps.length >= 2, `Missing steps on ${s.id}`);
    assert.match(s.officialUrl, /^https:\/\/.+\.(gov|nic)\.in(\/|$)/, `Non-official URL on ${s.id}: ${s.officialUrl}`);
    assert.equal(s.isSampleData, true, `Missing isSampleData on ${s.id}`);
    assert.equal(s.dataLabel, 'SAMPLE DATA', `Missing dataLabel on ${s.id}`);
    assert.match(s.verificationDate, /^\d{4}-\d{2}-\d{2}$/, `Bad verificationDate on ${s.id}`);
  }
});

test('official resources, FAQs, privacy points, and disclaimer are populated', () => {
  assert.ok(NON_GOV_DISCLAIMER.toLowerCase().includes('not affiliated'));
  assert.ok(OFFICIAL_RESOURCES.length >= 8);
  for (const res of OFFICIAL_RESOURCES) {
    assert.ok(res.url || res.phone, `Resource ${res.id} needs url or phone`);
    if (res.url) {
      assert.match(res.url, /^https:\/\/.+\.(gov|nic)\.in(\/|$)/, `Non-official resource URL: ${res.url}`);
    }
  }
  assert.ok(PRIVACY_POINTS.length >= 4);
  assert.ok(QUICK_HELP_GUIDES.length === 4);
  assert.ok(FAQS.length >= 5);
  assert.ok(GLOSSARY.length >= 4);
});

test('storage keys and routes are unique', () => {
  const storageVals = Object.values(STORAGE_KEYS);
  assert.equal(storageVals.length, new Set(storageVals).size);
  assert.ok(storageVals.every((k) => k.startsWith('@kisora/v1/')));

  const routeVals = Object.values(ROUTES);
  assert.equal(routeVals.length, new Set(routeVals).size);
});

test('filter & profile options are complete', () => {
  assert.ok(SCHEME_CATEGORIES.length >= 6);
  assert.ok(SCHEME_LEVELS.length === 3);
  assert.ok(BENEFIT_TYPES.length >= 6);
  assert.ok(INDIAN_STATES.includes('All India') && INDIAN_STATES.includes('Tamil Nadu'));
  assert.ok(FARMER_CATEGORIES.length >= 4);
  assert.ok(IRRIGATION_TYPES.length >= 3);
  assert.ok(LANGUAGE_OPTIONS.some((l) => l.id === 'en') && LANGUAGE_OPTIONS.some((l) => l.id === 'ta'));
  assert.ok(THEME_OPTIONS.length === 3);
});

// =============================================================================
// 2. Search Service
// =============================================================================
test('searchService normalizes, matches, ranks, and handles empty/no-match queries', () => {
  assert.equal(normalizeQuery('  PM   KISAN  '), 'pm kisan');
  assert.equal(searchSchemes(SCHEMES, '').length, SCHEMES.length);
  assert.equal(searchSchemes(SCHEMES, '   ').length, SCHEMES.length);

  const solar = searchSchemes(SCHEMES, 'solar pump');
  assert.equal(solar[0].id, 'pm-kusum');

  const mnre = searchSchemes(SCHEMES, 'mnre');
  assert.ok(mnre.some((s) => s.id === 'pm-kusum'));

  const exactShort = searchSchemes(SCHEMES, 'pmfby');
  assert.equal(exactShort[0].id, 'pmfby');
  assert.ok(getSchemeSearchScore(exactShort[0], 'pmfby') >= 20);

  assert.equal(searchSchemes(SCHEMES, 'zzzznotarealscheme').length, 0);
});

// =============================================================================
// 3. Filter & Sort Service
// =============================================================================
test('filterService filters by category, state, benefitType, coverage, and combined rules', () => {
  assert.equal(countActiveFilters(DEFAULT_FILTERS), 0);
  assert.equal(
    countActiveFilters({ query: 'kisan', category: 'subsidy', level: 'central', state: 'Tamil Nadu', benefitType: 'cash_transfer' }),
    5
  );

  const byCat = filterByCriteria(SCHEMES, { category: 'equipment' });
  assert.ok(byCat.length >= 2 && byCat.every((s) => s.category === 'equipment'));

  const byLevel = filterByCriteria(SCHEMES, { level: 'state' });
  assert.equal(byLevel.length, 1);
  assert.equal(byLevel[0].id, 'tn-kalaignar-agri');

  const byTN = filterByCriteria(SCHEMES, { state: 'Tamil Nadu' });
  assert.equal(byTN.length, SCHEMES.length);

  const byMH = filterByCriteria(SCHEMES, { state: 'Maharashtra' });
  assert.ok(!byMH.some((s) => s.id === 'tn-kalaignar-agri'));

  const byBenefit = filterByCriteria(SCHEMES, { benefitType: 'cash_transfer' });
  assert.equal(byBenefit.length, 1);
  assert.equal(byBenefit[0].id, 'pm-kisan');

  const combined = filterByCriteria(SCHEMES, { category: 'subsidy', level: 'state', state: 'Tamil Nadu' });
  assert.equal(combined.length, 1);
  assert.equal(combined[0].id, 'tn-kalaignar-agri');

  assert.equal(matchesFilters(SCHEMES[0], { category: 'insurance' }), false);

  const counts = getCategoryCounts(SCHEMES, SCHEME_CATEGORIES);
  assert.equal(counts.find((c) => c.id === 'all').count, SCHEMES.length);
  const sumCats = counts.filter((c) => c.id !== 'all').reduce((acc, c) => acc + c.count, 0);
  assert.equal(sumCats, SCHEMES.length);

  const sortedAlpha = sortSchemes(SCHEMES, 'title');
  assert.ok(sortedAlpha[0].title.localeCompare(sortedAlpha[1].title) <= 0);

  const sortedMatch = sortSchemes(SCHEMES, 'match', { 'e-nam': 'eligible', 'pm-kisan': 'not_eligible' });
  assert.equal(sortedMatch[0].id, 'e-nam');
});

// =============================================================================
// 4. Eligibility Engine (Potential Eligibility Only)
// =============================================================================
test('eligibilityEngine evaluates scheme-specific rules and includes non-guarantee disclaimer', () => {
  assert.match(ELIGIBILITY_DISCLAIMER.toLowerCase(), /does not guarantee|do not guarantee/);
  assert.equal(getEligibilityMeta('eligible').label, 'Potentially Eligible');

  const pmKisan = SCHEMES.find((s) => s.id === 'pm-kisan');
  const eligibleProfile = {
    state: 'Tamil Nadu',
    landAcres: '3',
    farmerCategory: 'small',
    annualIncome: '180000',
    primaryCrops: ['Paddy / Rice'],
    irrigationType: 'borewell',
  };
  const passRes = evaluateEligibility(pmKisan, eligibleProfile);
  assert.equal(passRes.status, 'eligible');
  assert.equal(passRes.score, 100);
  assert.equal(passRes.disclaimer, ELIGIBILITY_DISCLAIMER);

  const failIncome = evaluateEligibility(pmKisan, { ...eligibleProfile, annualIncome: '2500000' });
  assert.equal(failIncome.status, 'not_eligible');

  const missingInfo = evaluateEligibility(pmKisan, { state: 'Tamil Nadu', farmerCategory: 'small' });
  assert.equal(missingInfo.status, 'partial');
  assert.ok(missingInfo.missingFields.includes('Land size'));
  assert.ok(missingInfo.missingFields.includes('Annual income'));

  const tnScheme = SCHEMES.find((s) => s.id === 'tn-kalaignar-agri');
  assert.equal(evaluateEligibility(tnScheme, { state: 'Maharashtra', farmerCategory: 'small' }).status, 'not_eligible');
  assert.equal(evaluateEligibility(tnScheme, { state: 'Tamil Nadu', farmerCategory: 'small' }).status, 'eligible');

  const allEval = evaluateAllSchemes(SCHEMES, eligibleProfile);
  assert.equal(allEval.length, SCHEMES.length);
  assert.equal(allEval[0].result.status, 'eligible');
});

// =============================================================================
// 5. Document Checklist (Prepared / Pending / N/A)
// =============================================================================
test('checklist tracks prepared, pending, N/A, and legacy checkedDocumentIds accurately', () => {
  const scheme = SCHEMES.find((s) => s.id === 'pm-kisan');
  assert.equal(getDocumentStatus({}, 'aadhaar'), DOC_STATUS.PENDING);
  assert.equal(getDocumentStatus({ checkedDocumentIds: ['aadhaar'] }, 'aadhaar'), DOC_STATUS.PREPARED);
  assert.equal(
    getDocumentStatus({ documentStatuses: { aadhaar: DOC_STATUS.NOT_APPLICABLE } }, 'aadhaar'),
    DOC_STATUS.NOT_APPLICABLE
  );

  // 4 docs + 4 steps = 8 total. Mark 1 doc N/A, 3 docs prepared, 4 steps done => 7/7 = 100%
  const progress = {
    documentStatuses: {
      aadhaar: DOC_STATUS.PREPARED,
      'land-record': DOC_STATUS.PREPARED,
      'bank-passbook': DOC_STATUS.PREPARED,
      mobile: DOC_STATUS.NOT_APPLICABLE,
    },
    completedSteps: [1, 2, 3, 4],
  };
  const stats = getDocumentChecklistStats(scheme, progress);
  assert.equal(stats.prepared, 3);
  assert.equal(stats.pending, 0);
  assert.equal(stats.notApplicable, 1);
  assert.equal(stats.applicableDocs, 3);
  assert.equal(stats.pct, 100);
});

// =============================================================================
// 6. English & Tamil i18n Dictionaries
// =============================================================================
test('English and Tamil dictionaries have exact key parity and translateKey fallback', () => {
  assert.deepEqual(SUPPORTED_LANGUAGES, ['en', 'ta']);
  const en = getTranslations('en');
  const ta = getTranslations('ta');

  function flatten(obj, prefix = '') {
    return Object.entries(obj).flatMap(([k, v]) => {
      const full = prefix ? `${prefix}.${k}` : k;
      if (v && typeof v === 'object' && !Array.isArray(v)) return flatten(v, full);
      return [full];
    });
  }

  assert.deepEqual(flatten(en).sort(), flatten(ta).sort());
  assert.equal(translateKey('ta', 'tabs.schemes'), 'திட்டங்கள்');
  assert.equal(translateKey('en', 'headers.about'), 'About & Privacy');
  assert.equal(translateKey('en', 'does.not.exist', 'fallback'), 'fallback');
});

// =============================================================================
// 7. Formatters & Helpers
// =============================================================================
test('formatters handle valid and edge-case inputs cleanly', () => {
  assert.equal(formatLandSize(3.5), '3.5 acres');
  assert.equal(formatLandSize(1), '1 acre');
  assert.equal(formatLandSize(''), 'Not set');
  assert.equal(formatCurrencyINR(6000), '₹6,000');
  assert.equal(formatDate(null), 'Ongoing');
  assert.ok(formatDate('2026-12-24').includes('2026'));
  assert.equal(formatRelativeTime(new Date().toISOString()), 'Just now');
  assert.equal(formatRelativeTime(null), '');
});

// =============================================================================
// 8. URL & Phone Security Validation (mirrors src/utils/urlSecurity.js rules)
// =============================================================================
test('security validator allows only HTTPS .gov.in/.nic.in URLs and safe phone numbers', () => {
  const OFFICIAL_DOMAIN_PATTERN = /\.(gov|nic)\.in$/i;
  const SAFE_PHONE_PATTERN = /^[0-9+][0-9\s-]{4,18}$/;
  const isOfficial = (raw) => {
    try {
      const u = new URL(raw.trim());
      return u.protocol === 'https:' && OFFICIAL_DOMAIN_PATTERN.test(u.hostname);
    } catch {
      return false;
    }
  };

  assert.equal(isOfficial('https://pmkisan.gov.in'), true);
  assert.equal(isOfficial('https://findmycsc.nic.in'), true);
  assert.equal(isOfficial('http://pmkisan.gov.in'), false);
  assert.equal(isOfficial('javascript:alert(1)'), false);
  assert.equal(isOfficial('https://example.com'), false);
  assert.equal(isOfficial('https://pmkisan.gov.in.evil.com'), false);

  for (const s of SCHEMES) assert.equal(isOfficial(s.officialUrl), true, s.officialUrl);
  for (const r of OFFICIAL_RESOURCES) {
    if (r.url) assert.equal(isOfficial(r.url), true, r.url);
    if (r.phone) assert.equal(SAFE_PHONE_PATTERN.test(r.phone), true, r.phone);
  }
  assert.equal(SAFE_PHONE_PATTERN.test('abc;rm -rf'), false);
});
