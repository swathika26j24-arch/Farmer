import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '../constants';
import {
  addBookmarkId,
  cacheSchemesSnapshot,
  clearSchemesCache,
  DATA_SOURCE,
  getDatasetMeta,
  getLocalSchemes,
  loadBookmarks,
  loadComparisonIds,
  loadOfflineSchemesCatalog,
  MAX_COMPARE_SCHEMES,
  readStorageJSON,
  removeBookmarkId,
  removeComparisonId,
  saveBookmarks,
  saveComparisonIds,
  toggleBookmarkId,
  toggleComparisonId,
  writeStorageJSON,
} from '../services';

export const MAX_COMPARE = MAX_COMPARE_SCHEMES;

export const SchemesContext = createContext(null);

export function SchemesProvider({ children }) {
  const initialSchemes = useMemo(() => getLocalSchemes(), []);
  const initialMeta = useMemo(() => getDatasetMeta(), []);

  const [schemes, setSchemes] = useState(initialSchemes);
  const [catalogMeta, setCatalogMeta] = useState(initialMeta);
  const [catalogSource, setCatalogSource] = useState(DATA_SOURCE.BUNDLED);
  const [catalogCachedAt, setCatalogCachedAt] = useState(null);

  const validSchemeIds = useMemo(() => new Set(schemes.map((s) => s.id)), [schemes]);
  const [savedIds, setSavedIds] = useState([]);
  const [compareIds, setCompareIds] = useState([]);
  const [guideProgress, setGuideProgress] = useState({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    loadOfflineSchemesCatalog().then((catalog) => {
      if (!mounted) return;
      const validIds = new Set(catalog.schemes.map((s) => s.id));
      setSchemes(catalog.schemes);
      setCatalogMeta(catalog.meta);
      setCatalogSource(catalog.source);
      setCatalogCachedAt(catalog.cachedAt);

      Promise.all([
        loadBookmarks(validIds),
        loadComparisonIds(validIds),
        readStorageJSON(STORAGE_KEYS.GUIDE_PROGRESS, {}),
      ]).then(([saved, compare, progress]) => {
        if (!mounted) return;
        setSavedIds(saved);
        setCompareIds(compare);
        setGuideProgress(progress && typeof progress === 'object' ? progress : {});
        setHydrated(true);
      });
    });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (hydrated) saveBookmarks(savedIds);
  }, [savedIds, hydrated]);

  useEffect(() => {
    if (hydrated) saveComparisonIds(compareIds);
  }, [compareIds, hydrated]);

  useEffect(() => {
    if (hydrated) writeStorageJSON(STORAGE_KEYS.GUIDE_PROGRESS, guideProgress);
  }, [guideProgress, hydrated]);

  const refreshCatalogCache = useCallback(async () => {
    const freshSchemes = getLocalSchemes();
    const freshMeta = getDatasetMeta();
    const snapshot = await cacheSchemesSnapshot(freshSchemes, freshMeta);
    setSchemes(freshSchemes);
    setCatalogMeta(freshMeta);
    if (snapshot) {
      setCatalogSource(DATA_SOURCE.CACHED);
      setCatalogCachedAt(snapshot.cachedAt);
    } else {
      setCatalogSource(DATA_SOURCE.BUNDLED);
      setCatalogCachedAt(null);
    }
    return snapshot;
  }, []);

  const clearCatalogCache = useCallback(async () => {
    await clearSchemesCache();
    setSchemes(getLocalSchemes());
    setCatalogMeta(getDatasetMeta());
    setCatalogSource(DATA_SOURCE.BUNDLED);
    setCatalogCachedAt(null);
  }, []);

  const saveScheme = useCallback(
    (schemeId) => {
      setSavedIds((prev) => addBookmarkId(prev, schemeId, validSchemeIds));
    },
    [validSchemeIds]
  );

  const removeSaved = useCallback((schemeId) => {
    setSavedIds((prev) => removeBookmarkId(prev, schemeId));
  }, []);

  const clearSaved = useCallback(() => {
    setSavedIds([]);
  }, []);

  const reloadSavedFromStorage = useCallback(async () => {
    const stored = await loadBookmarks(validSchemeIds);
    setSavedIds(stored);
  }, [validSchemeIds]);

  const toggleSaved = useCallback(
    (schemeId) => {
      setSavedIds((prev) => toggleBookmarkId(prev, schemeId, validSchemeIds));
    },
    [validSchemeIds]
  );

  const isSaved = useCallback((schemeId) => savedIds.includes(schemeId), [savedIds]);

  const toggleCompare = useCallback((schemeId) => {
    let status = 'added';
    setCompareIds((prev) => {
      const res = toggleComparisonId(prev, schemeId, MAX_COMPARE);
      status = res.status;
      return res.ids;
    });
    return status;
  }, []);

  const removeCompare = useCallback((schemeId) => {
    setCompareIds((prev) => removeComparisonId(prev, schemeId));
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

  const toggleDocumentCheck = useCallback((schemeId, docId) => {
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
  }, []);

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
    setCatalogSource(DATA_SOURCE.BUNDLED);
    setCatalogCachedAt(null);
    setSchemes(getLocalSchemes());
    setCatalogMeta(getDatasetMeta());
  }, []);

  const value = useMemo(
    () => ({
      schemes,
      catalogMeta,
      catalogSource,
      catalogCachedAt,
      savedIds,
      compareIds,
      guideProgress,
      maxCompare: MAX_COMPARE,
      refreshCatalogCache,
      clearCatalogCache,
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
      catalogMeta,
      catalogSource,
      catalogCachedAt,
      savedIds,
      compareIds,
      guideProgress,
      refreshCatalogCache,
      clearCatalogCache,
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
