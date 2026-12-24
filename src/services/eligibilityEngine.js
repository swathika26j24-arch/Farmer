/**
 * Pure rule evaluator matching a FarmerProfile against a scheme's eligibilityRules.
 * Returns { status: 'eligible' | 'partial' | 'not_eligible', score, reasons[], missingFields[] }.
 */
export function evaluateEligibility(scheme, profile = {}) {
  const rules = scheme.eligibilityRules || {};
  const reasons = [];
  const missingFields = [];
  let checksTotal = 0;
  let checksPassed = 0;
  let hardFail = false;

  // State rule
  if (rules.states && !rules.states.includes('All India')) {
    checksTotal += 1;
    if (!profile.state) {
      missingFields.push('State');
    } else if (rules.states.includes(profile.state)) {
      checksPassed += 1;
      reasons.push({ ok: true, text: `Available in ${profile.state}` });
    } else {
      hardFail = true;
      reasons.push({ ok: false, text: `Limited to ${rules.states.join(', ')}` });
    }
  } else {
    reasons.push({ ok: true, text: 'Open across All India' });
  }

  // Landholding rules
  const land = profile.landAcres !== '' && profile.landAcres !== undefined ? Number(profile.landAcres) : null;
  if (rules.minLandAcres !== undefined) {
    checksTotal += 1;
    if (land === null || Number.isNaN(land)) {
      missingFields.push('Land size');
    } else if (land >= rules.minLandAcres) {
      checksPassed += 1;
      reasons.push({ ok: true, text: `Meets minimum ${rules.minLandAcres} acre requirement` });
    } else {
      hardFail = true;
      reasons.push({ ok: false, text: `Requires at least ${rules.minLandAcres} acre` });
    }
  }

  if (rules.maxLandAcres !== undefined) {
    checksTotal += 1;
    if (land === null || Number.isNaN(land)) {
      missingFields.push('Land size');
    } else if (land <= rules.maxLandAcres) {
      checksPassed += 1;
      reasons.push({ ok: true, text: `Within ${rules.maxLandAcres} acre limit` });
    } else {
      hardFail = true;
      reasons.push({ ok: false, text: `Exceeds ${rules.maxLandAcres} acre cap` });
    }
  }

  // Farmer category rule
  if (rules.categories && rules.categories.length > 0) {
    checksTotal += 1;
    if (!profile.farmerCategory) {
      missingFields.push('Farmer category');
    } else if (rules.categories.includes(profile.farmerCategory)) {
      checksPassed += 1;
      reasons.push({ ok: true, text: 'Matches eligible farmer category' });
    } else {
      hardFail = true;
      reasons.push({ ok: false, text: 'Outside targeted farmer categories' });
    }
  }

  // Crops rule (optional preference match)
  if (rules.crops && rules.crops.length > 0) {
    checksTotal += 1;
    const selectedCrops = Array.isArray(profile.primaryCrops) ? profile.primaryCrops : [];
    if (selectedCrops.length === 0) {
      missingFields.push('Primary crops');
    } else {
      const overlap = selectedCrops.filter((crop) => rules.crops.includes(crop));
      if (overlap.length > 0) {
        checksPassed += 1;
        reasons.push({ ok: true, text: `Fits crops: ${overlap.join(', ')}` });
      } else {
        reasons.push({ ok: false, text: `Best suited for ${rules.crops.slice(0, 3).join(', ')}` });
      }
    }
  }

  // Irrigation rule
  if (rules.irrigationTypes && rules.irrigationTypes.length > 0) {
    checksTotal += 1;
    if (!profile.irrigationType) {
      missingFields.push('Irrigation type');
    } else if (rules.irrigationTypes.includes(profile.irrigationType)) {
      checksPassed += 1;
      reasons.push({ ok: true, text: 'Irrigation type matches criteria' });
    } else {
      reasons.push({ ok: false, text: 'Different irrigation setup typically targeted' });
    }
  }

  // Income rule
  const income =
    profile.annualIncome !== '' && profile.annualIncome !== undefined ? Number(profile.annualIncome) : null;
  if (rules.incomeMax !== undefined) {
    checksTotal += 1;
    if (income === null || Number.isNaN(income)) {
      missingFields.push('Annual income');
    } else if (income <= rules.incomeMax) {
      checksPassed += 1;
      reasons.push({ ok: true, text: 'Annual income within typical threshold' });
    } else {
      hardFail = true;
      reasons.push({ ok: false, text: 'Annual income may exceed threshold' });
    }
  }

  const score = checksTotal === 0 ? 100 : Math.round((checksPassed / checksTotal) * 100);

  let status = 'eligible';
  if (hardFail) {
    status = 'not_eligible';
  } else if (missingFields.length > 0 || checksPassed < checksTotal) {
    status = 'partial';
  }

  return {
    schemeId: scheme.id,
    status,
    score,
    reasons,
    missingFields: [...new Set(missingFields)],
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
