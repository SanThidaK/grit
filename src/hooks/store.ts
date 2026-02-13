import { useState, useEffect, useCallback } from 'react';

export type User = {
  app_name: string;
  username: string;
  uuid: string;
  referral_code?: string;
};

const STORAGE_KEY = 'grit:user';

const isBrowser = () => typeof window !== 'undefined' && !!window.localStorage;

export function setUser(user: Partial<User> | null): void {
  if (!isBrowser()) return;
  try {
    if (user === null) {
      setStoredUser(null);
      return;
    }
    const current = getStoredUser() || ({} as User);
    const merged: User = { ...current, ...user };
    setStoredUser(merged);
  } catch {
    // ignore errors
  }
}

export function getStoredUser(): User | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user: User | null): void {
  if (!isBrowser()) return;
  try {
    if (user === null) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    // notify same-tab listeners
    window.dispatchEvent(new Event(`${STORAGE_KEY}:changed`));
  } catch {
    // ignore serialization errors
  }
}

export function clearStoredUser(): void {
  setStoredUser(null);
}

/**
 * React hook to read/write the current user persisted to localStorage.
 * Safe for Next.js SSR (reads from storage only on client).
 *
 * Usage:
 * const { user, setUser, clearUser } = useUserStore();
 */
export default function useUserStore() {
  const [stateUser, setStateUser] = useState<User | null>(() => getStoredUser());

  useEffect(() => {
    if (!isBrowser()) return;

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setStateUser(e.newValue ? (JSON.parse(e.newValue) as User) : null);
      }
    };

    const onCustom = () => setStateUser(getStoredUser());

    window.addEventListener('storage', onStorage);
    window.addEventListener(`${STORAGE_KEY}:changed`, onCustom);

    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(`${STORAGE_KEY}:changed`, onCustom);
    };
  }, []);

  const setUser = useCallback((u: User | null) => {
    setStoredUser(u);
    setStateUser(u);
  }, []);

  const clearUser = useCallback(() => {
    clearStoredUser();
    setStateUser(null);
  }, []);

  return { user: stateUser, setUser, clearUser };
}