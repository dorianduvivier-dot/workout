import { parseEntityHome, parsePlanning, parsePoulePage } from '@/ffvb/parse';
import type { EntityHome, PlanningPage, PoulePage, PouleRef } from '@/ffvb/types';
import { type WeekStep, clubUrl, entityHomeUrl, pouleUrl, weekUrl } from '@/ffvb/urls';

import { fetchHtml } from './http';
import { currentSeason } from './season';
import type { Resource } from './store';

export { currentSeason };

export function entityHomeResource(codent: string, saison = currentSeason()): Resource<EntityHome> {
  const url = entityHomeUrl(codent, saison);
  return {
    key: url,
    persist: true,
    // The list of competitions rarely changes.
    maxAge: 6 * 60 * 60 * 1000,
    load: async () => parseEntityHome(await fetchHtml(url)),
  };
}

export function pouleResource(ref: PouleRef): Resource<PoulePage> {
  const url = pouleUrl(ref);
  return {
    key: url,
    persist: true,
    load: async () => parsePoulePage(await fetchHtml(url), ref.saison),
  };
}

export function weekResource(codent: string, weekRef?: string, step?: WeekStep): Resource<PlanningPage> {
  const url = weekUrl(codent, currentSeason(), weekRef, step);
  return {
    key: url,
    persist: !step,
    load: async () => parsePlanning(await fetchHtml(url)),
  };
}

export function clubResource(club: string, weekRef?: string, step?: WeekStep): Resource<PlanningPage> {
  const url = clubUrl(club, weekRef, step);
  return {
    key: url,
    persist: !step,
    load: async () => parsePlanning(await fetchHtml(url)),
  };
}
