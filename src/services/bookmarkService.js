import { STORAGE_KEYS } from '../constants';
import { getSchemesByIds } from './schemeService';
import { readStorageJSON, writeStorageJSON } from './storageService';

/**
 * Reusable bookmark ID & AsyncStorage service for Saved Schemes.
 */
export function normalizeBookmarkIds(rawIds, validIdSet) {
  if (!Array.isArray(rawIds)) return [];
  return [
    ...new Set(
      rawIds.filter(
        (id) => typeof id === 'string' && (!validIdSet || validIdSet.has(id))
      )
    ),
  ];
}

export function addBookmarkId(currentIds, schemeId, validIdSet) {
  if (validIdSet && !validIdSet.has(schemeId)) return currentIds;
  return currentIds.includes(schemeId) ? currentIds : [schemeId, ...currentIds];
}

export function removeBookmarkId(currentIds, schemeId) {
  return currentIds.filter((id) => id !== schemeId);
}

export function toggleBookmarkId(currentIds, schemeId, validIdSet) {
  if (currentIds.includes(schemeId)) {
    return removeBookmarkId(currentIds, schemeId);
  }
  return addBookmarkId(currentIds, schemeId, validIdSet);
}

export function resolveBookmarkedSchemes(schemes, bookmarkIds) {
  return getSchemesByIds(schemes, bookmarkIds);
}

export async function loadBookmarks(validIdSet) {
  const saved = await readStorageJSON(STORAGE_KEYS.SAVED_IDS, []);
  return normalizeBookmarkIds(saved, validIdSet);
}

export async function saveBookmarks(ids) {
  return writeStorageJSON(STORAGE_KEYS.SAVED_IDS, ids);
}
