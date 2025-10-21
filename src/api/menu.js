// api/menu.js
import useSWR, { mutate } from 'swr';
import { useMemo } from 'react';

/**
 * JS implementation with:
 * - Default CLOSED drawer on first load (per-tab via sessionStorage flag)
 * - Persistent UI state in localStorage
 * - SWR-based getters + mutators (no TS types)
 */

// ------------------------------
// Local state + persistence
// ------------------------------
const STORAGE_KEY = 'menu.master.v1';
const BOOT_FLAG = 'drawer-init-closed'; // per-tab/session "first load" guard

const initialState = {
  isDashboardDrawerOpened: false, // default CLOSED
  isComponentDrawerOpened: true
};

function safeParse(json) {
  try {
    return json ? JSON.parse(json) : null;
  } catch {
    return null;
  }
}

function readMaster() {
  if (typeof window === 'undefined') return initialState;

  const stored = safeParse(localStorage.getItem(STORAGE_KEY));
  let state = { ...initialState, ...(stored || {}) };

  // Force CLOSED exactly once per tab/session so the app always loads closed
  try {
    if (!sessionStorage.getItem(BOOT_FLAG)) {
      state.isDashboardDrawerOpened = false;
      sessionStorage.setItem(BOOT_FLAG, '1');
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // ignore storage errors (private mode, quota, etc.)
  }

  return state;
}

function writeMaster(next) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

// ------------------------------
// Endpoints
// ------------------------------
export const endpoints = {
  key: 'api/menu',
  master: 'master',
  dashboard: '/dashboard' // server URL
};

// ------------------------------
// Generic fetcher (self-contained)
// If your app already has one (e.g., from utils/axios), feel free to replace.
// ------------------------------
const fetcher = async (url) => {
  const res = await fetch(url, { credentials: 'include' });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Fetch error ${res.status} ${res.statusText} for ${url}: ${text}`);
  }
  try {
    return await res.json();
  } catch {
    return null;
  }
};

// ------------------------------
// Menu (server)
// ------------------------------
export function useGetMenu() {
  const { data, isLoading, error, isValidating } = useSWR(
    endpoints.key + endpoints.dashboard,
    fetcher,
    {
      revalidateIfStale: false,
      revalidateOnFocus: false,
      revalidateOnReconnect: false
    }
  );

  const memoizedValue = useMemo(
    () => ({
      menu: data?.dashboard,
      menuLoading: isLoading,
      menuError: error,
      menuValidating: isValidating,
      menuEmpty: !isLoading && !(data?.dashboard && data.dashboard.length)
    }),
    [data, error, isLoading, isValidating]
  );

  return memoizedValue;
}

// ------------------------------
// Menu Master (client-side UI state)
// ------------------------------
export function useGetMenuMaster() {
  // Use a synchronous fetcher that reads from localStorage (with first-load override)
  const { data, isLoading } = useSWR(
    endpoints.key + endpoints.master,
    () => readMaster(),
    {
      revalidateIfStale: false,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      // Prevent flicker by rendering immediately with a known value
      fallbackData: initialState
    }
  );

  const memoizedValue = useMemo(
    () => ({
      menuMaster: data,
      menuMasterLoading: isLoading
    }),
    [data, isLoading]
  );

  return memoizedValue;
}

// ------------------------------
// Mutators (persist + update SWR cache)
// ------------------------------
export function handlerComponentDrawer(isComponentDrawerOpened) {
  mutate(
    endpoints.key + endpoints.master,
    (currentMenuMaster) => {
      const next = {
        ...(currentMenuMaster || initialState),
        isComponentDrawerOpened
      };
      writeMaster(next);
      return next;
    },
    false
  );
}

export function handlerDrawerOpen(isDashboardDrawerOpened) {
  mutate(
    endpoints.key + endpoints.master,
    (currentMenuMaster) => {
      const next = {
        ...(currentMenuMaster || initialState),
        isDashboardDrawerOpened
      };
      writeMaster(next);
      return next;
    },
    false
  );
}

// Optional: hard-reset to CLOSED anywhere in your app
export function resetDrawerClosed() {
  handlerDrawerOpen(false);
}
