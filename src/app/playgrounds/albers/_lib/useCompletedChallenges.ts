"use client";

import { useCallback, useSyncExternalStore } from "react";

const KEY = "albers:completed";
const EMPTY: string[] = [];

// The native `storage` event only fires in other tabs, so writes here also
// notify our own listeners.
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

// getSnapshot must return a stable reference, so cache against the raw string.
let cache: { raw: string | null; value: string[] } = {
  raw: null,
  value: EMPTY,
};

function read(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function getSnapshot(): string[] {
  const raw = read();
  if (raw !== cache.raw) {
    let value = EMPTY;
    try {
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed))
        value = parsed.filter((x) => typeof x === "string");
    } catch {
      // Corrupt entry: treat as nothing completed.
    }
    cache = { raw, value };
  }
  return cache.value;
}

/** Remembers which challenges this browser has revealed. Best-effort only. */
export function useCompletedChallenges() {
  const completed = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);

  const markCompleted = useCallback((id: string) => {
    const current = getSnapshot();
    if (current.includes(id)) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify([...current, id]));
    } catch {
      // Storage blocked: progress just won't persist.
    }
    listeners.forEach((l) => l());
  }, []);

  return { completed, markCompleted };
}
