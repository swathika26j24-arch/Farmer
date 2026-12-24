/**
 * Pure scheme-specific eligibility rule evaluator.
 * Produces POTENTIAL eligibility estimates only — never guarantees government approval.
 */

export const ELIGIBILITY_DISCLAIMER =
  'Estimate only: results show potential eligibility based on sample scheme rules and do not guarantee government approval, enrollment, or payment. Final verification is done solely by the official implementing agency.';

export const ELIGIBILITY_STATUS_META = {
  eligible: {
    label: 'Potentially Eligible',
    shortLabel: 'Potential Match',
    tone: 'success',
  },
  partial: {
    label: 'More Info Needed',
    shortLabel: 'Check Details',
    tone: 'warning',
  },
  not_eligible: {
    label: 'Likely Outside Criteria',
    shortLabel: 'Low Match',
    tone: 'error',
  },
};

export function getEligibilityMeta(status) {
  return ELIGIBILITY_STATUS_META[status] || ELIGIBILITY_STATUS_META.partial;
}

export function evaluateEligibility(scheme, profile = {}) {
  const rules = scheme.eligibilityRules || {};
  const checks = [];
  const reasons = [];
  const missingFields = [];
  let checksTotal = 0;
  let checksPassed = 0;
  let hardFail = false;

  const pushCheck = (rule, label, status, detail) => {
    checks.push({ rule, label, status, detail });
    if (status === 'pass' || status === 'info') {
      reasons.push({ ok: true, text: detail });
    } else {
      reasons.push({ ok: false, text: detail });
    }
  };

  // 1. State coverage rule
  if (rules.states && !rules.states.includes('All India')) {
    checksTotal += 1;
    if (!profile.state) {
      missingFields.push('State');
      pushCheck('state', 'State coverage', 'missing', `Confirm residence in ${rules.states.join(', ')}`);
    } else if (rules.states.includes(profile.state)) {
      checksPassed += 1;
      pushCheck('state', 'State coverage', 'pass', `Available in ${profile.state}`);
    } else {
      hardFail = true;
      pushCheck('state', 'State coverage', 'fail', `Scheme is limited to ${rules.states.join(', ')}`);
    }
  } else {
    pushCheck('state', 'State coverage', 'info', 'Open across All India');
  }

  // 2. Landholding rules
  const rawLand = profile.landAcres;
  const land =
    rawLand !== '' && rawLand !== null && rawLand !== undefined ? Number(rawLand) : null;

  if (rules.minLandAcres !== undefined) {
    checksTotal += 1;
    if (land === null || Number.isNaN(land)) {
      missingFields.push('Land size');
      pushCheck(
        'minLandAcres',
        'Minimum land size',
        'missing',
        `Enter land size (typical minimum: ${rules.minLandAcres} acre)`
      );
    } else if (land >= rules.minLandAcres) {
      checksPassed += 1;
      pushCheck(
        'minLandAcres',
        'Minimum land size',
        'pass',
        `${land} acres meets minimum ${rules.minLandAcres} acre guideline`
      );
    } else {
      hardFail = true;
      pushCheck(
        'minLandAcres',
        'Minimum land size',
        'fail',
        `Requires at least ${rules.minLandAcres} acre (you entered ${land})`
      );
    }
  }

  if (rules.maxLandAcres !== undefined) {
    checksTotal += 1;
    if (land === null || Number.isNaN(land)) {
      missingFields.push('Land size');
      pushCheck(
        'maxLandAcres',
        'Maximum land size',
        'missing',
        `Enter land size (typical cap: ${rules.maxLandAcres} acres)`
      );
    } else if (land <= rules.maxLandAcres) {
      checksPassed += 1;
      pushCheck(
        'maxLandAcres',
        'Maximum land size',
        'pass',
        `${land} acres is within ${rules.maxLandAcres} acre guideline`
      );
    } else {
      hardFail = true;
      pushCheck(
        'maxLandAcres',
        'Maximum land size',
        'fail',
        `Exceeds ${rules.maxLandAcres} acre guideline (you entered ${land})`
      );
    }
  }

  // 3. Farmer category rule
  if (rules.categories && rules.categories.length > 0) {
    checksTotal += 1;
    if (!profile.farmerCategory) {
      missingFields.push('Farmer category');
      pushCheck('categories', 'Farmer category', 'missing', 'Select your farmer category');
    } else if (rules.categories.includes(profile.farmerCategory)) {
      checksPassed += 1;
      pushCheck(
        'categories',
        'Farmer category',
        'pass',
        `Category (${profile.farmerCategory.replace('_', ' ')}) fits targeted group`
      );
    } else {
      hardFail = true;
      pushCheck(
        'categories',
        'Farmer category',
        'fail',
        `Targeted categories: ${rules.categories.map((c) => c.replace('_', ' ')).join(', ')}`
      );
    }
  }

  // 4. Primary crop rule (soft suitability check)
  if (rules.crops && rules.crops.length > 0) {
    checksTotal += 1;
    const selectedCrops = Array.isArray(profile.primaryCrops) ? profile.primaryCrops : [];
    if (selectedCrops.length === 0) {
      missingFields.push('Primary crops');
      pushCheck(
        'crops',
        'Crop suitability',
        'missing',
        `Select crops (typically suits ${rules.crops.slice(0, 3).join(', ')})`
      );
    } else {
      const overlap = selectedCrops.filter((crop) => rules.crops.includes(crop));
      if (overlap.length > 0) {
        checksPassed += 1;
        pushCheck('crops', 'Crop suitability', 'pass', `Matches crop(s): ${overlap.join(', ')}`);
      } else {
        pushCheck(
          'crops',
          'Crop suitability',
          'fail',
          `Best suited for ${rules.crops.slice(0, 3).join(', ')} — verify locally`
        );
      }
    }
  }

  // 5. Irrigation type rule (soft check)
  if (rules.irrigationTypes && rules.irrigationTypes.length > 0) {
    checksTotal += 1;
    if (!profile.irrigationType) {
      missingFields.push('Irrigation type');
      pushCheck('irrigation', 'Irrigation source', 'missing', 'Select your irrigation source');
    } else if (rules.irrigationTypes.includes(profile.irrigationType)) {
      checksPassed += 1;
      pushCheck(
        'irrigation',
        'Irrigation source',
        'pass',
        `Irrigation setup (${profile.irrigationType}) fits typical guidelines`
      );
    } else {
      pushCheck(
        'irrigation',
        'Irrigation source',
        'fail',
        `Typically targets: ${rules.irrigationTypes.join(', ')}`
      );
    }
  }

  // 6. Income ceiling rule
  const rawIncome = profile.annualIncome;
  const income =
    rawIncome !== '' && rawIncome !== null && rawIncome !== undefined ? Number(rawIncome) : null;
  if (rules.incomeMax !== undefined) {
    checksTotal += 1;
    if (income === null || Number.isNaN(income)) {
      missingFields.push('Annual income');
      pushCheck(
        'incomeMax',
        'Income guideline',
        'missing',
        `Enter annual income to check against ₹${rules.incomeMax.toLocaleString('en-IN')} guideline`
      );
    } else if (income <= rules.incomeMax) {
      checksPassed += 1;
      pushCheck(
        'incomeMax',
        'Income guideline',
        'pass',
        `Within ₹${rules.incomeMax.toLocaleString('en-IN')} guideline threshold`
      );
    } else {
      hardFail = true;
      pushCheck(
        'incomeMax',
        'Income guideline',
        'fail',
        `May exceed ₹${rules.incomeMax.toLocaleString('en-IN')} sample threshold`
      );
    }
  }

  const score = checksTotal === 0 ? 100 : Math.round((checksPassed / checksTotal) * 100);

  let status = 'eligible';
  if (hardFail) {
    status = 'not_eligible';
  } else if (missingFields.length > 0 || checksPassed < checksTotal) {
    status = 'partial';
  }

  const meta = getEligibilityMeta(status);

  return {
    schemeId: scheme.id,
    status,
    potentialLabel: meta.label,
    score,
    checksTotal,
    checksPassed,
    checks,
    reasons,
    missingFields: [...new Set(missingFields)],
    disclaimer: ELIGIBILITY_DISCLAIMER,
  };
}

export function evaluateAllSchemes(schemes, profile) {
  const rank = { eligible: 0, partial: 1, not_eligible: 2 };
  return schemes
    .map((scheme) => ({
      scheme,
      result: evaluateEligibility(scheme, profile),
    }))
    .sort((a, b) => {
      const diff = rank[a.result.status] - rank[b.result.status];
      return diff !== 0 ? diff : b.result.score - a.result.score;
    });
}
