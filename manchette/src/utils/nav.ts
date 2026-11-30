import { router } from 'expo-router';

import type { PouleRef } from '@/ffvb/types';

type Params = Record<string, string | undefined>;

export function refParams(ref: PouleRef): Params {
  return {
    saison: ref.saison,
    codent: ref.codent,
    poule: ref.poule || undefined,
    division: ref.division,
    tour: ref.tour,
  };
}

export function refFromParams(p: Params): PouleRef {
  return {
    saison: p.saison ?? '',
    codent: p.codent ?? '',
    poule: p.poule ?? '',
    division: p.division || undefined,
    tour: p.tour || undefined,
  };
}

function clean(p: Params): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(p)) if (v) out[k] = v;
  return out;
}

export type PouleTab = 'classement' | 'matchs';
export type TeamTab = 'apercu' | 'calendrier' | 'classement';

export function openPoule(ref: PouleRef, opts: { label?: string; group?: string; tab?: PouleTab } = {}) {
  router.push({ pathname: '/poule', params: clean({ ...refParams(ref), ...opts }) });
}

export function openTeam(
  ref: PouleRef,
  team: string,
  opts: { group?: string; competition?: string; club?: string; tab?: TeamTab } = {},
) {
  router.push({ pathname: '/equipe', params: clean({ ...refParams(ref), team, ...opts }) });
}

export function openEntity(code: string) {
  router.push({ pathname: '/entite/[code]', params: { code } });
}

export function openWeek(codent: string) {
  router.push({ pathname: '/semaine', params: { codent } });
}

export function openClub(club: string, name?: string) {
  router.push({ pathname: '/club', params: clean({ club, name }) });
}
