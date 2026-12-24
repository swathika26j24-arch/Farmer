import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '../constants';
import { readStorageJSON, writeStorageJSON } from '../services';

const MAX_HISTORY_ITEMS = 100;

export const HistoryContext = createContext(null);

export function HistoryProvider({ children }) {
  const [entries, setEntries] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    readStorageJSON(STORAGE_KEYS.HISTORY, []).then((saved) => {
      if (mounted) {
        setEntries(Array.isArray(saved) ? saved : []);
        setHydrated(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (hydrated) {
      writeStorageJSON(STORAGE_KEYS.HISTORY, entries);
    }
  }, [entries, hydrated]);

  const addHistoryEntry = useCallback(({ type, schemeIds = [], summary = '', details = '' }) => {
    const newEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type,
      schemeIds,
      summary,
      details,
      timestamp: new Date().toISOString(),
    };

    setEntries((prev) => {
      // Collapse consecutive duplicate view or guide progress records for the same scheme
      if (
        (type === 'view' || type === 'guide') &&
        prev.length > 0 &&
        prev[0].type === type &&
        prev[0].schemeIds?.[0] === schemeIds[0]
      ) {
        return [newEntry, ...prev.slice(1)].slice(0, MAX_HISTORY_ITEMS);
      }
      return [newEntry, ...prev].slice(0, MAX_HISTORY_ITEMS);
    });
  }, []);

  const removeHistoryEntry = useCallback((entryId) => {
    setEntries((prev) => prev.filter((item) => item.id !== entryId));
  }, []);

  const restoreHistoryEntry = useCallback((entry) => {
    if (!entry?.id) return;
    setEntries((prev) => {
      if (prev.some((item) => item.id === entry.id)) return prev;
      return [entry, ...prev]
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, MAX_HISTORY_ITEMS);
    });
  }, []);

  const clearHistoryByType = useCallback((type) => {
    setEntries((prev) => prev.filter((item) => item.type !== type));
  }, []);

  const clearHistory = useCallback(() => {
    setEntries([]);
  }, []);

  const value = useMemo(
    () => ({
      entries,
      addHistoryEntry,
      removeHistoryEntry,
      restoreHistoryEntry,
      clearHistoryByType,
      clearHistory,
      hydrated,
    }),
    [
      entries,
      addHistoryEntry,
      removeHistoryEntry,
      restoreHistoryEntry,
      clearHistoryByType,
      clearHistory,
      hydrated,
    ]
  );

  return <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>;
}
