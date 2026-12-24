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

  const addHistoryEntry = useCallback(({ type, schemeIds = [], summary = '' }) => {
    const newEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type,
      schemeIds,
      summary,
      timestamp: new Date().toISOString(),
    };

    setEntries((prev) => {
      // Avoid back-to-back duplicate view entries for the same scheme
      if (
        type === 'view' &&
        prev.length > 0 &&
        prev[0].type === 'view' &&
        prev[0].schemeIds?.[0] === schemeIds[0]
      ) {
        return [newEntry, ...prev.slice(1)].slice(0, MAX_HISTORY_ITEMS);
      }
      return [newEntry, ...prev].slice(0, MAX_HISTORY_ITEMS);
    });
  }, []);

  const clearHistory = useCallback(() => {
    setEntries([]);
  }, []);

  const value = useMemo(
    () => ({
      entries,
      addHistoryEntry,
      clearHistory,
      hydrated,
    }),
    [entries, addHistoryEntry, clearHistory, hydrated]
  );

  return <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>;
}
