export const CONSENT_KEY = "gastrocosmic-cookie-preferences";
export const CONSENT_VERSION = "2026-11-26";
export const CONSENT_DAYS = 180;
export const CONSENT_MAX_AGE = CONSENT_DAYS * 24 * 60 * 60 * 1000;
export const GA_COOKIE_MAX_AGE = CONSENT_MAX_AGE / 1000;

export function decodePreference(value, now = Date.now()) {
  try {
    const preference = JSON.parse(value);
    if (preference?.version !== CONSENT_VERSION || typeof preference.analytics !== "boolean"
      || typeof preference.decidedAt !== "string") return null;
    const timestamp = Date.parse(preference.decidedAt);
    return timestamp <= now && now - timestamp < CONSENT_MAX_AGE ? preference : null;
  } catch {
    return null;
  }
}

export function readPreference() {
  try {
    const saved = window.localStorage.getItem(CONSENT_KEY);
    const preference = decodePreference(saved);
    if (saved !== null && !preference) window.localStorage.removeItem(CONSENT_KEY);
    return preference;
  } catch {
    return undefined;
  }
}

export function savePreference(analytics) {
  const preference = { version: CONSENT_VERSION, analytics, decidedAt: new Date().toISOString() };
  try {
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify(preference));
  } catch {
    // Browsers can block storage; the choice still applies to the current page.
  }
  return preference;
}
