import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';

/** Data older than this is fetched again from the FFVB site. */
export const MAX_AGE = 10 * 60 * 1000;

export interface Entry<T = unknown> {
  data?: T;
  /** When `data` was fetched. */
  at?: number;
  error?: string;
  offline?: boolean;
  loading: boolean;
}

export interface Resource<T> {
  key: string;
  load: () => Promise<T>;
  /** Keep a copy on the phone so the screen opens instantly next time. */
  persist?: boolean;
  maxAge?: number;
}

const EMPTY: Entry = { loading: false };
const entries = new Map<string, Entry>();
const inflight = new Map<string, Promise<void>>();
const hydrated = new Set<string>();
const listeners = new Set<() => void>();
let version = 0;

function set(key: string, entry: Entry) {
  entries.set(key, entry);
  version++;
  listeners.forEach((l) => l());
}

export function getEntry<T>(key: string): Entry<T> {
  return (entries.get(key) as Entry<T>) ?? (EMPTY as Entry<T>);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getVersion = () => version;

/** Re-renders the caller whenever any cached resource changes. */
export function useStoreVersion(): number {
  return useSyncExternalStore(subscribe, getVersion, getVersion);
}

/** Current entry of one resource; re-renders when it changes. */
export function useEntry<T>(key: string): Entry<T> {
  const read = useCallback(() => getEntry<T>(key), [key]);
  return useSyncExternalStore(subscribe, read, read);
}

/**
 * Entries of several resources. `version` (from useStoreVersion) is passed so
 * the result is recomputed whenever the store changes.
 */
export function readEntries<T>(keys: string[], version: number): Entry<T>[] {
  void version;
  return keys.map((k) => getEntry<T>(k));
}

// ------------------------------------------------------------- persistence

const PREFIX = 'cache:';
const INDEX = 'cache-index';
const MAX_PERSISTED = 80;

async function readPersisted(key: string): Promise<{ data: unknown; at: number } | null> {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

let indexWrite: Promise<void> = Promise.resolve();

function writePersisted(key: string, data: unknown, at: number) {
  indexWrite = indexWrite.then(async () => {
    try {
      await AsyncStorage.setItem(PREFIX + key, JSON.stringify({ data, at }));
      const raw = await AsyncStorage.getItem(INDEX);
      const index: { key: string; at: number }[] = raw ? JSON.parse(raw) : [];
      const next = [{ key, at }, ...index.filter((e) => e.key !== key)];
      const drop = next.slice(MAX_PERSISTED);
      await AsyncStorage.setItem(INDEX, JSON.stringify(next.slice(0, MAX_PERSISTED)));
      if (drop.length) await AsyncStorage.multiRemove(drop.map((e) => PREFIX + e.key));
    } catch {
      // Storage full or unavailable: the app still works from memory.
    }
  });
}

export async function clearCache() {
  const keys = await AsyncStorage.getAllKeys();
  await AsyncStorage.multiRemove(
    keys.filter((k) => k.startsWith(PREFIX) || k === INDEX || k.startsWith('team-index:')),
  );
  entries.clear();
  hydrated.clear();
  version++;
  listeners.forEach((l) => l());
}

// ----------------------------------------------------------------- loading

export function isStale(entry: Entry, maxAge = MAX_AGE): boolean {
  return !entry.at || Date.now() - entry.at > maxAge;
}

/**
 * Makes sure the resource is fresh: loads the saved copy first, then fetches
 * the site when the data is missing, older than `maxAge`, or `force` is set.
 */
export function ensure<T>(res: Resource<T>, force = false): Promise<void> {
  const running = inflight.get(res.key);
  if (running) return running;
  const job = (async () => {
    if (res.persist && !hydrated.has(res.key) && !entries.get(res.key)?.data) {
      hydrated.add(res.key);
      const saved = await readPersisted(res.key);
      if (saved && !entries.get(res.key)?.data) {
        set(res.key, { data: saved.data, at: saved.at, loading: false });
      }
    }
    const current = getEntry<T>(res.key);
    if (!force && !isStale(current, res.maxAge)) return;
    set(res.key, { ...current, loading: true });
    try {
      const data = await res.load();
      const at = Date.now();
      set(res.key, { data, at, loading: false });
      if (res.persist) writePersisted(res.key, data, at);
    } catch (e) {
      const err = e as Error & { offline?: boolean };
      set(res.key, {
        ...getEntry<T>(res.key),
        loading: false,
        error: err?.message || 'Erreur inconnue',
        offline: !!err?.offline,
      });
    }
  })().finally(() => inflight.delete(res.key));
  inflight.set(res.key, job);
  return job;
}

export interface ResourceState<T> extends Entry<T> {
  refresh: () => Promise<void>;
}

/**
 * Subscribes a screen to a resource. Data is refreshed when the screen gets
 * focus, when the app comes back to the foreground, and every minute while
 * visible — each time only if it is older than ten minutes.
 */
export function useResource<T>(res: Resource<T> | null): ResourceState<T> {
  const key = res?.key ?? '';
  const stored = useEntry<T>(key);
  const revalidate = useCallback(() => {
    if (res) void ensure(res);
    // `res` is rebuilt on every render; its key identifies it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    revalidate();
  }, [revalidate]);

  useFocusEffect(
    useCallback(() => {
      revalidate();
      const timer = setInterval(revalidate, 60 * 1000);
      const sub = AppState.addEventListener('change', (s) => {
        if (s === 'active') revalidate();
      });
      return () => {
        clearInterval(timer);
        sub.remove();
      };
    }, [revalidate]),
  );

  const entry = res ? stored : (EMPTY as Entry<T>);
  const refresh = useCallback(async () => {
    if (res) await ensure(res, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return { ...entry, loading: entry.loading || (!!res && !entry.data && !entry.error), refresh };
}

/** Pull-to-refresh state: shows the spinner only while the user's refresh runs. */
export function usePullToRefresh(refresh: () => Promise<unknown>) {
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refresh();
    } finally {
      setRefreshing(false);
    }
  }, [refresh]);
  return { refreshing, onRefresh };
}
