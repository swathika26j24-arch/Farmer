import { Alert, Linking } from 'react-native';

const OFFICIAL_DOMAIN_PATTERN = /\.(gov|nic)\.in$/i;
const SAFE_PHONE_PATTERN = /^[0-9+][0-9\s-]{4,18}$/;

/**
 * Validates that a URL uses HTTPS and belongs to an official Indian government
 * domain (`.gov.in` or `.nic.in`). Rejects `http:`, `javascript:`, `file:`, etc.
 */
export function isOfficialGovUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (!parsed.hostname || !OFFICIAL_DOMAIN_PATTERN.test(parsed.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

export function isSafePhoneNumber(rawPhone) {
  if (typeof rawPhone !== 'string') return false;
  return SAFE_PHONE_PATTERN.test(rawPhone.trim());
}

/**
 * Safely opens an official `.gov.in` / `.nic.in` HTTPS URL after strict validation.
 */
export async function openOfficialUrl(rawUrl, alertImpl = Alert) {
  if (!isOfficialGovUrl(rawUrl)) {
    alertImpl?.alert?.(
      'Blocked unverified link',
      'For your safety, Kisora only opens verified HTTPS government portals (.gov.in / .nic.in).'
    );
    return false;
  }

  try {
    const supported = await Linking.canOpenURL(rawUrl.trim());
    if (!supported) {
      alertImpl?.alert?.('Official Portal URL', rawUrl.trim());
      return false;
    }
    await Linking.openURL(rawUrl.trim());
    return true;
  } catch {
    alertImpl?.alert?.('Unable to open link', 'Please try again when connected to the internet.');
    return false;
  }
}

/**
 * Safely dials a validated public helpline number.
 */
export async function openSafePhoneDialer(rawPhone, alertImpl = Alert) {
  if (!isSafePhoneNumber(rawPhone)) {
    alertImpl?.alert?.('Invalid helpline number', 'Could not verify this phone number.');
    return false;
  }

  const normalized = rawPhone.replace(/[^0-9+]/g, '');
  const telUrl = `tel:${normalized}`;

  try {
    const supported = await Linking.canOpenURL(telUrl);
    if (!supported) {
      alertImpl?.alert?.('Helpline Number', rawPhone.trim());
      return false;
    }
    await Linking.openURL(telUrl);
    return true;
  } catch {
    alertImpl?.alert?.('Helpline Number', rawPhone.trim());
    return false;
  }
}
