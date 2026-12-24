export const DOC_STATUS = {
  PREPARED: 'prepared',
  PENDING: 'pending',
  NOT_APPLICABLE: 'not_applicable',
};

export const DOC_STATUS_OPTIONS = [
  { id: DOC_STATUS.PREPARED, label: 'Prepared', shortLabel: 'Prepared', tone: 'success' },
  { id: DOC_STATUS.PENDING, label: 'Pending', shortLabel: 'Pending', tone: 'warning' },
  { id: DOC_STATUS.NOT_APPLICABLE, label: 'Not Applicable', shortLabel: 'N/A', tone: 'neutral' },
];

/**
 * Resolves a document's checklist status with backwards compatibility
 * for older entries that only tracked `checkedDocumentIds`.
 */
export function getDocumentStatus(progress, docId) {
  const explicit = progress?.documentStatuses?.[docId];
  if (
    explicit === DOC_STATUS.PREPARED ||
    explicit === DOC_STATUS.PENDING ||
    explicit === DOC_STATUS.NOT_APPLICABLE
  ) {
    return explicit;
  }
  if (Array.isArray(progress?.checkedDocumentIds) && progress.checkedDocumentIds.includes(docId)) {
    return DOC_STATUS.PREPARED;
  }
  return DOC_STATUS.PENDING;
}

/**
 * Computes document + overall scheme readiness stats.
 * `not_applicable` documents are excluded from the applicable denominator.
 */
export function getDocumentChecklistStats(scheme, progress) {
  const docs = scheme?.requiredDocuments || [];
  let prepared = 0;
  let pending = 0;
  let notApplicable = 0;

  for (const doc of docs) {
    const status = getDocumentStatus(progress, doc.id);
    if (status === DOC_STATUS.PREPARED) prepared += 1;
    else if (status === DOC_STATUS.NOT_APPLICABLE) notApplicable += 1;
    else pending += 1;
  }

  const applicableDocs = Math.max(0, docs.length - notApplicable);
  const stepsTotal = scheme?.applicationSteps?.length || 0;
  const stepsDone = Array.isArray(progress?.completedSteps) ? progress.completedSteps.length : 0;

  const totalApplicable = applicableDocs + stepsTotal;
  const totalDone = prepared + stepsDone;
  const pct = totalApplicable === 0 ? 100 : Math.round((totalDone / totalApplicable) * 100);

  return {
    prepared,
    pending,
    notApplicable,
    applicableDocs,
    totalDocs: docs.length,
    stepsDone,
    stepsTotal,
    totalDone,
    totalApplicable,
    pct,
  };
}
