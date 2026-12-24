import AsyncStorage from '@react-native-async-storage/async-storage';

export async function readStorageJSON(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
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

export async function removeStorageKeys(keys) {
  try {
    await AsyncStorage.multiRemove(keys);
    return true;
  } catch (error) {
    console.warn('[storage] Failed clearing keys:', error);
    return false;
  }
}
