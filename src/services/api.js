import { APP_CONFIG } from '../constants';

/**
 * Lightweight fetch wrapper for future Kisora API requests.
 * Rejects non-HTTPS endpoints to prevent plaintext transport of user data.
 */
export async function apiRequest(endpoint, options = {}) {
  if (!APP_CONFIG.apiBaseUrl) {
    throw new Error('API base URL is not configured (EXPO_PUBLIC_API_URL).');
  }

  const base = APP_CONFIG.apiBaseUrl.trim();
  if (!base.startsWith('https://')) {
    throw new Error('Insecure API URL blocked. Only HTTPS endpoints are allowed.');
  }

  const url = `${base}${endpoint}`;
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
