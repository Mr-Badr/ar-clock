'use client';

/**
 * "عداداتي" — countdowns saved on THIS device only (localStorage). No account,
 * no server, nothing leaves the browser. useSyncExternalStore keeps every
 * mounted list in sync (same tab + other tabs via the `storage` event) and
 * renders the empty server snapshot during hydration, so SSR HTML never
 * depends on the visitor's storage.
 */

import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'miqatona:countdowns:v1';
const MAX_SAVED = 30;
const EMPTY = Object.freeze([]);
const listeners = new Set();
let cachedRaw = null;
let cachedList = EMPTY;

function readRaw() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

function getSnapshot() {
  const raw = readRaw();
  if (raw === cachedRaw) return cachedList;
  cachedRaw = raw;
  try {
    const parsed = raw ? JSON.parse(raw) : [];
    cachedList = Array.isArray(parsed)
      ? parsed.filter((item) => item && typeof item.code === 'string' && typeof item.title === 'string')
      : EMPTY;
  } catch {
    cachedList = EMPTY;
  }
  return cachedList;
}

function getServerSnapshot() {
  return EMPTY;
}

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener) {
  listeners.add(listener);
  const onStorage = (event) => {
    if (event.key === STORAGE_KEY) listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function write(list) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX_SAVED)));
  } catch {
    // storage full or blocked (private mode) — the share link still works
  }
  emit();
}

/** Saved countdowns, newest first. */
export function useSavedCountdowns() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * @param {{ code: string, title: string, targetMs: number, theme?: string,
 *           template?: string, yearly?: boolean }} entry
 */
export function saveCountdown(entry) {
  const current = getSnapshot();
  const next = [
    { ...entry, savedAt: Date.now() },
    ...current.filter((item) => item.code !== entry.code),
  ];
  write(next);
}

export function removeSavedCountdown(code) {
  write(getSnapshot().filter((item) => item.code !== code));
}

export function isCountdownSaved(list, code) {
  return list.some((item) => item.code === code);
}
