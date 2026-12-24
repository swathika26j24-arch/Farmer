import { APP_CONFIG } from '../constants';

/**
 * Lightweight fetch wrapper for Kisora API requests.
 */
export async function apiRequest(endpoint, options = {}) {
  if (!APP_CONFIG.apiBaseUrl) {
    throw new Error('API base URL is not configured (EXPO_PUBLIC_API_URL).');
  }

  const url = `${APP_CONFIG.apiBaseUrl}${endpoint}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json();
}
