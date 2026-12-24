import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '../constants';
import { getLocalSchemes, readStorageJSON, writeStorageJSON } from '../services';

export const MAX_COMPARE = 4;

export const SchemesContext = createContext(null);

export function SchemesProvider({ children }) {
  const schemes = useMemo(() => getLocalSchemes(), []);
  const validSchemeIds = useMemo(() => new Set(schemes.map((s) => s.id)), [schemes]);
  const [savedIds, setSavedIds] = useState([]);
  const [compareIds, setCompareIds] = useState([]);
  const [guideProgress, setGuideProgress] = useState({});
  const [hydrated, setHydrated] = useState(false);

  const normalizeIds = useCallback(
    (raw) => {
      if (!Array.isArray(raw)) return [];
      return [...new Set(raw.filter((id) => typeof id === 'string' && validSchemeIds.has(id)))];
    },
    [validSchemeIds]
  );

  useEffect(() => {
    let mounted = true;
    Promise.all([
      readStorageJSON(STORAGE_KEYS.SAVED_IDS, []),
      readStorageJSON(STORAGE_KEYS.COMPARE_IDS, []),
      readStorageJSON(STORAGE_KEYS.GUIDE_PROGRESS, {}),
    ]).then(([saved, compare, progress]) => {
      if (mounted) {
        setSavedIds(normalizeIds(saved));
        setCompareIds(normalizeIds(compare).slice(0, MAX_COMPARE));
        setGuideProgress(progress && typeof progress === 'object' ? progress : {});
        setHydrated(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, [normalizeIds]);

  useEffect(() => {
    if (hydrated) writeStorageJSON(STORAGE_KEYS.SAVED_IDS, savedIds);
  }, [savedIds, hydrated]);

  useEffect(() => {
    if (hydrated) writeStorageJSON(STORAGE_KEYS.COMPARE_IDS, compareIds);
  }, [compareIds, hydrated]);

  useEffect(() => {
    if (hydrated) writeStorageJSON(STORAGE_KEYS.GUIDE_PROGRESS, guideProgress);
  }, [guideProgress, hydrated]);

  const saveScheme = useCallback((schemeId) => {
    if (!validSchemeIds.has(schemeId)) return;
    setSavedIds((prev) => (prev.includes(schemeId) ? prev : [schemeId, ...prev]));
  }, [validSchemeIds]);

  const removeSaved = useCallback((schemeId) => {
    setSavedIds((prev) => prev.filter((id) => id !== schemeId));
  }, []);

  const clearSaved = useCallback(() => {
    setSavedIds([]);
  }, []);

  const reloadSavedFromStorage = useCallback(async () => {
    const stored = await readStorageJSON(STORAGE_KEYS.SAVED_IDS, []);
    setSavedIds(normalizeIds(stored));
  }, [normalizeIds]);

  const toggleSaved = useCallback((schemeId) => {
    setSavedIds((prev) => {
      if (prev.includes(schemeId)) return prev.filter((id) => id !== schemeId);
      return validSchemeIds.has(schemeId) ? [schemeId, ...prev] : prev;
    });
  }, [validSchemeIds]);

  const isSaved = useCallback((schemeId) => savedIds.includes(schemeId), [savedIds]);

  const toggleCompare = useCallback((schemeId) => {
    let status = 'added';
    setCompareIds((prev) => {
      if (prev.includes(schemeId)) {
        status = 'removed';
        return prev.filter((id) => id !== schemeId);
      }
      if (prev.length >= MAX_COMPARE) {
        status = 'full';
        return prev;
      }
      return [...prev, schemeId];
    });
    return status;
  }, []);

  const removeCompare = useCallback((schemeId) => {
    setCompareIds((prev) => prev.filter((id) => id !== schemeId));
  }, []);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
  }, []);

  const setDocumentStatus = useCallback((schemeId, docId, status) => {
    setGuideProgress((prev) => {
      const current = prev[schemeId] || {
        checkedDocumentIds: [],
        documentStatuses: {},
        completedSteps: [],
        note: '',
      };
      const nextStatuses = {
        ...(current.documentStatuses || {}),
        [docId]: status,
      };
      const prevChecked = Array.isArray(current.checkedDocumentIds)
        ? current.checkedDocumentIds
        : [];
      const checkedDocumentIds =
        status === 'prepared'
          ? [...new Set([...prevChecked, docId])]
          : prevChecked.filter((id) => id !== docId);

      return {
        ...prev,
        [schemeId]: {
          ...current,
          documentStatuses: nextStatuses,
          checkedDocumentIds,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  }, []);

  const toggleDocumentCheck = useCallback(
    (schemeId, docId) => {
      setGuideProgress((prev) => {
        const current = prev[schemeId] || {
          checkedDocumentIds: [],
          documentStatuses: {},
          completedSteps: [],
          note: '',
        };
        const currentStatus =
          current.documentStatuses?.[docId] ||
          (current.checkedDocumentIds?.includes(docId) ? 'prepared' : 'pending');
        const nextStatus = currentStatus === 'prepared' ? 'pending' : 'prepared';
        const nextStatuses = {
          ...(current.documentStatuses || {}),
          [docId]: nextStatus,
        };
        const prevChecked = Array.isArray(current.checkedDocumentIds)
          ? current.checkedDocumentIds
          : [];
        const checkedDocumentIds =
          nextStatus === 'prepared'
            ? [...new Set([...prevChecked, docId])]
            : prevChecked.filter((id) => id !== docId);

        return {
          ...prev,
          [schemeId]: {
            ...current,
            documentStatuses: nextStatuses,
            checkedDocumentIds,
            updatedAt: new Date().toISOString(),
          },
        };
      });
    },
    []
  );

  const toggleStepComplete = useCallback((schemeId, stepNumber) => {
    setGuideProgress((prev) => {
      const current = prev[schemeId] || { checkedDocumentIds: [], completedSteps: [], note: '' };
      const exists = current.completedSteps.includes(stepNumber);
      const completedSteps = exists
        ? current.completedSteps.filter((n) => n !== stepNumber)
        : [...current.completedSteps, stepNumber];
      return {
        ...prev,
        [schemeId]: {
          ...current,
          completedSteps,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  }, []);

  const setGuideNote = useCallback((schemeId, note) => {
    setGuideProgress((prev) => {
      const current = prev[schemeId] || { checkedDocumentIds: [], completedSteps: [], note: '' };
      return {
        ...prev,
        [schemeId]: {
          ...current,
          note,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  }, []);

  const resetGuideProgress = useCallback((schemeId) => {
    setGuideProgress((prev) => {
      const next = { ...prev };
      delete next[schemeId];
      return next;
    });
  }, []);

  const resetSchemesState = useCallback(() => {
    setSavedIds([]);
    setCompareIds([]);
    setGuideProgress({});
  }, []);

  const value = useMemo(
    () => ({
      schemes,
      savedIds,
      compareIds,
      guideProgress,
      maxCompare: MAX_COMPARE,
      toggleSaved,
      saveScheme,
      removeSaved,
      clearSaved,
      reloadSavedFromStorage,
      isSaved,
      toggleCompare,
      removeCompare,
      clearCompare,
      toggleDocumentCheck,
      setDocumentStatus,
      toggleStepComplete,
      setGuideNote,
      resetGuideProgress,
      resetSchemesState,
      hydrated,
    }),
    [
      schemes,
      savedIds,
      compareIds,
      guideProgress,
      toggleSaved,
      saveScheme,
      removeSaved,
      clearSaved,
      reloadSavedFromStorage,
      isSaved,
      toggleCompare,
      removeCompare,
      clearCompare,
      toggleDocumentCheck,
      setDocumentStatus,
      toggleStepComplete,
      setGuideNote,
      resetGuideProgress,
      resetSchemesState,
      hydrated,
    ]
  );

  return <SchemesContext.Provider value={value}>{children}</SchemesContext.Provider>;
}
