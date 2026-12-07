"use client";

import { useSyncExternalStore } from "react";

/** Small store kept in localStorage, or in sessionStorage when it should go away with the tab */
export function createStore<T>(key: string, initial: T, keep: "local" | "session" = "local") {
  const box = () => (keep === "session" ? sessionStorage : localStorage);
  let state = initial;
  let loaded = false;
  let persisted: string | null | undefined;
  const listeners = new Set<() => void>();

  const load = (refresh = false) => {
    if ((loaded && !refresh) || typeof window === "undefined") return;
    try {
      const raw = box().getItem(key);
      if (loaded && raw === persisted) return;
      persisted = raw;
      const saved: unknown = raw ? JSON.parse(raw) : initial;
      // whatever else got under this key, a list stays a list
      state = Array.isArray(saved) === Array.isArray(initial) && (saved !== null || initial === null) ? (saved as T) : initial;
    } catch {
      if (!loaded) state = initial;
    }
    loaded = true;
  };

  const get = () => {
    load();
    return state;
  };

  const latest = () => {
    load(true);
    return state;
  };

  const set = (next: T) => {
    load();
    state = next;
    let kept = true;
    try {
      const raw = JSON.stringify(next);
      box().setItem(key, raw);
      persisted = raw;
    } catch {
      /* private mode or no room left: it lives in memory until the page is closed */
      kept = false;
    }
    listeners.forEach((l) => l());
    return kept;
  };

  const subscribe = (l: () => void) => {
    const onStorage = (e: StorageEvent) => {
      if (keep === "session" || e.key !== key) return;
      loaded = false;
      l();
    };
    listeners.add(l);
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", onStorage);
    };
  };

  const use = () => useSyncExternalStore(subscribe, get, () => initial);

  return { get, latest, set, use };
}
