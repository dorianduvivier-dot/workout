import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { normalizeTeam } from '@/ffvb/team';
import type { PouleRef } from '@/ffvb/types';
import { refKey } from '@/ffvb/urls';

export interface FollowedTeam {
  id: string;
  team: string;
  /** The page holding the team's standings and matches. */
  ref: PouleRef;
  /** Poule code of the team's group, inside multi-group pages. */
  group?: string;
  /** Competition name as shown in the app. */
  competition: string;
  club?: string;
  addedAt: number;
}

const KEY = 'followed-teams';
let teams: FollowedTeam[] = [];
let loaded = false;
const listeners = new Set<() => void>();

export function teamId(ref: PouleRef, team: string): string {
  return `${refKey(ref)}#${normalizeTeam(team)}`;
}

function emit() {
  listeners.forEach((l) => l());
}

function save() {
  AsyncStorage.setItem(KEY, JSON.stringify(teams)).catch(() => {});
}

export async function loadFollows() {
  if (loaded) return;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) teams = JSON.parse(raw);
  } catch {
    teams = [];
  }
  loaded = true;
  emit();
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

const snapshot = () => teams;
const loadedSnapshot = () => loaded;

export function useFollows(): FollowedTeam[] {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

export function useFollowsLoaded(): boolean {
  return useSyncExternalStore(subscribe, loadedSnapshot, loadedSnapshot);
}

export function isFollowed(id: string): boolean {
  return teams.some((t) => t.id === id);
}

export function follow(t: Omit<FollowedTeam, 'id' | 'addedAt'>) {
  const id = teamId(t.ref, t.team);
  if (isFollowed(id)) return;
  teams = [...teams, { ...t, id, addedAt: Date.now() }];
  emit();
  save();
}

export function unfollow(id: string) {
  teams = teams.filter((t) => t.id !== id);
  emit();
  save();
}

export function moveFollow(id: string, delta: -1 | 1) {
  const i = teams.findIndex((t) => t.id === id);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= teams.length) return;
  const next = [...teams];
  [next[i], next[j]] = [next[j], next[i]];
  teams = next;
  emit();
  save();
}
