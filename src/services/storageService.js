import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants';

/**
 * Local AsyncStorage JSON persistence helpers.
 * Safe wrappers that never throw on parse/storage errors.
 */
export async function readStorageJSON(key, fallback = null) {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null || raw === undefined || raw === '') return fallback;
    return JSON.parse(raw);
  } catch (error) {
    console.warn(`[storage] Failed reading ${key}:`, error);
    return fallback;
  }
}

export async function writeStorageJSON(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`[storage] Failed writing ${key}:`, error);
    return false;
  }
}

export async function removeStorageKey(key) {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    console.warn(`[storage] Failed removing ${key}:`, error);
    return false;
  }
}

export async function removeStorageKeys(keys) {
  if (!Array.isArray(keys) || keys.length === 0) return true;
  try {
    await AsyncStorage.multiRemove(keys);
    return true;
  } catch (error) {
    console.warn('[storage] Failed clearing keys:', error);
    return false;
  }
}

export async function hasStorageKey(key) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw !== null;
  } catch {
    return false;
  }
}

export async function clearAppStorage() {
  return removeStorageKeys(Object.values(STORAGE_KEYS));
}
