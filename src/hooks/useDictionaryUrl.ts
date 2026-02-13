"use client";

import { useState, useEffect } from 'react';
import { STORAGE_KEY, getInitialUrl } from '@/utils/dictionary';

// Event name for our custom communication channel
const DICTIONARY_CHANGE_EVENT = 'dictionaryUrlChange';

// --- Global Dispatcher Function ---
const dispatchChange = (newUrl: string) => {
  if (typeof window !== 'undefined') {
    // 1. Save to localStorage
    window.localStorage.setItem(STORAGE_KEY, newUrl);

    // 2. Dispatch a custom event to notify all components in THIS window
    window.dispatchEvent(new CustomEvent(DICTIONARY_CHANGE_EVENT, { detail: newUrl }));
  }
};

/**
 * Custom hook to manage the dictionary URL state globally via localStorage
 * and custom events for cross-component reactivity.
 * @returns [currentUrl, setUrl]
 */
export const useDictionaryUrl = () => {
  // State is initialized by reading from localStorage/default
  const [url, setUrl] = useState<string>(getInitialUrl);

  // Effect to subscribe to changes
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // 1. Handler for custom events (triggered by other components in this window)
    const handleCustomChange = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      setUrl(detail);
    };

    // 2. Handler for native StorageEvent (triggered by other browser tabs/windows)
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue !== null) {
        setUrl(event.newValue);
      }
    };

    window.addEventListener(DICTIONARY_CHANGE_EVENT, handleCustomChange as EventListener);
    window.addEventListener('storage', handleStorageChange);

    // Cleanup function
    return () => {
      window.removeEventListener(DICTIONARY_CHANGE_EVENT, handleCustomChange as EventListener);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []); // Runs once on mount

  // Combined setter function that updates state and dispatches the change globally
  const updateUrl = (newUrl: string) => {
    setUrl(newUrl); // Update local state immediately
    dispatchChange(newUrl); // Update storage and notify others
  };

  return [url, updateUrl] as const;
}