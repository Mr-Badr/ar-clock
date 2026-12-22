"use client";

import { useSyncExternalStore } from 'react';

// Current time rounded to `stepMs`, client-only. Server snapshot is null, so server HTML and
// the first client render match (no hydration mismatch) and "now" appears right after hydration.
const stores = new Map();

function getStore(stepMs) {
  if (!stores.has(stepMs)) {
    stores.set(stepMs, {
      subscribe(callback) {
        const id = setInterval(callback, Math.min(stepMs, 30000));
        return () => clearInterval(id);
      },
      getSnapshot: () => Math.floor(Date.now() / stepMs) * stepMs,
    });
  }
  return stores.get(stepMs);
}

const getServerSnapshot = () => null;

export function useNow(stepMs = 60000) {
  const store = getStore(stepMs);
  return useSyncExternalStore(store.subscribe, store.getSnapshot, getServerSnapshot);
}

export function useNowMinute() {
  return useNow(60000);
}
