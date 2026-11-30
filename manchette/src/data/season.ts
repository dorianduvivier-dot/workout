import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { parseSeason, RESU_BASE, seasonFor } from '@/ffvb/parse';

import { fetchHtml } from './http';

// The season is read from the FFVB site (it switches when the federation
// opens the new season, not on a fixed date). Until then, and offline, the
// last known value or a date-based guess is used.
const KEY = 'season';
let season = seasonFor();
const listeners = new Set<() => void>();

function set(next: string) {
  if (next === season) return;
  season = next;
  listeners.forEach((l) => l());
}

export function currentSeason(): string {
  return season;
}

export function useSeason(): string {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => season,
    () => season,
  );
}

/** Loads the last known season from the phone (fast, no network). */
export async function loadSeason() {
  try {
    const saved = await AsyncStorage.getItem(KEY);
    if (saved && /^\d{4}\/\d{4}$/.test(saved)) set(saved);
  } catch {
    // keep the guess
  }
}

/** Asks the site which season it currently publishes (a ~6 KB page). */
export async function detectSeason() {
  try {
    const found = parseSeason(await fetchHtml(`${RESU_BASE}planning_club.php`));
    if (found) {
      set(found);
      await AsyncStorage.setItem(KEY, found);
    }
  } catch {
    // offline: keep the current value
  }
}
