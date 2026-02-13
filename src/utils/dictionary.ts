// src/utils/dictionary.ts

export const STORAGE_KEY = 'dictionaryUrl';
const HARDCODED_DEFAULT_URL = 'https://myordbok.com/definition?q=grit';

// Utility to safely retrieve the current URL from storage or use the default.
export const getInitialUrl = (): string => {
  if (typeof window === 'undefined' || !window.localStorage) {
    return getSearchBaseUrl(HARDCODED_DEFAULT_URL);
  }
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored || getSearchBaseUrl(HARDCODED_DEFAULT_URL);
};

/**
 * Extracts the functional search base URL from a full example URL.
 * (e.g., removes 'grit' and keeps the trailing / or ?q=)
 */
export const getSearchBaseUrl = (fullUrl: string): string => {
  if (!fullUrl) return '';

  // Use a temporary variable to hold the URL for trimming logic
  let url = decodeURIComponent(fullUrl.trim());

  // 1. Check for QUERY parameter structure (...?q=word)
  const lastQueryIndex = Math.max(url.lastIndexOf('?'), url.lastIndexOf('&'));
  const lastEqualsIndex = url.lastIndexOf('=');

  if (lastEqualsIndex > lastQueryIndex) {
    // Returns "https://myordbok.com/definition?q="
    return url.substring(0, lastEqualsIndex + 1);
  }

  // 2. Otherwise, treat it as a PATH parameter structure (.../word)
  const lastSlashIndex = url.lastIndexOf('/');

  if (lastSlashIndex > -1) {
    // Returns "https://dictionary.cambridge.org/dictionary/english/"
    return url.substring(0, lastSlashIndex + 1);
  }

  return url;
};

// ... (You can keep getWebsiteOrigin here too if you still use it)