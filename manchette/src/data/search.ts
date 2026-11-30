import AsyncStorage from '@react-native-async-storage/async-storage';

import { niceTitle } from '@/ffvb/labels';
import { parseEntityHome, parsePoulePage } from '@/ffvb/parse';
import { normalizeTeam } from '@/ffvb/team';
import type { PouleRef } from '@/ffvb/types';
import { entityHomeUrl, pouleUrl } from '@/ffvb/urls';

import { currentSeason } from './api';
import { fetchHtml, pool } from './http';

export interface IndexedTeam {
  team: string;
  club?: string;
  ref: PouleRef;
  group?: string;
  competition: string;
  rank?: number;
  points?: number;
}

export interface TeamIndex {
  codent: string;
  at: number;
  poules: number;
  failed: number;
  teams: IndexedTeam[];
}

const MAX_AGE = 12 * 60 * 60 * 1000;
const memory = new Map<string, TeamIndex>();

function storageKey(codent: string, saison: string) {
  return `team-index:${saison}:${codent}`;
}

export async function cachedTeamIndex(codent: string): Promise<TeamIndex | null> {
  const saison = currentSeason();
  const key = storageKey(codent, saison);
  const mem = memory.get(key);
  if (mem && Date.now() - mem.at < MAX_AGE) return mem;
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return null;
    const idx = JSON.parse(raw) as TeamIndex;
    if (Date.now() - idx.at > MAX_AGE) return null;
    memory.set(key, idx);
    return idx;
  } catch {
    return null;
  }
}

/**
 * Lists every team of an entity (ligue, comité or national competitions)
 * by reading each of its poules. Kept for 12 hours.
 */
export async function buildTeamIndex(
  codent: string,
  onProgress: (done: number, total: number) => void,
  isCancelled: () => boolean = () => false,
): Promise<TeamIndex> {
  const saison = currentSeason();
  const home = parseEntityHome(await fetchHtml(entityHomeUrl(codent, saison)));
  const items = home.groups.flatMap((g) => g.items.map((item) => ({ menu: g.name, item })));
  const teams: IndexedTeam[] = [];
  const seen = new Set<string>();
  let done = 0;
  let failed = 0;
  onProgress(0, items.length);
  await pool(items, 4, async ({ menu, item }) => {
    if (isCancelled()) return;
    try {
      const page = parsePoulePage(await fetchHtml(pouleUrl(item.ref)), saison);
      for (const g of page.groups) {
        const label = item.ref.poule
          ? niceTitle(item.label)
          : `${niceTitle(g.name ?? menu)} · ${item.label}`;
        const names = g.standings.length
          ? g.standings.map((s) => ({ team: s.team, club: s.club, rank: s.rank, points: s.points }))
          : Array.from(
              new Set(g.rounds.flatMap((r) => r.matches.flatMap((m) => [m.home, m.away]))),
            ).map((team) => ({ team, club: undefined, rank: undefined, points: undefined }));
        for (const n of names) {
          if (!n.team) continue;
          const id = `${pouleUrl(item.ref)}#${g.poule ?? ''}#${normalizeTeam(n.team)}`;
          if (seen.has(id)) continue;
          seen.add(id);
          teams.push({ ...n, ref: item.ref, group: g.poule, competition: label });
        }
      }
    } catch {
      failed++;
    }
    done++;
    if (!isCancelled()) onProgress(done, items.length);
  });
  const index: TeamIndex = { codent, at: Date.now(), poules: items.length, failed, teams };
  if (!isCancelled() && failed < items.length) {
    const key = storageKey(codent, saison);
    memory.set(key, index);
    AsyncStorage.setItem(key, JSON.stringify(index)).catch(() => {});
  }
  return index;
}

const SCOPE_KEY = 'search-scope';

export async function loadScope(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(SCOPE_KEY);
  } catch {
    return null;
  }
}

export function saveScope(codent: string | null) {
  if (codent) AsyncStorage.setItem(SCOPE_KEY, codent).catch(() => {});
  else AsyncStorage.removeItem(SCOPE_KEY).catch(() => {});
}
