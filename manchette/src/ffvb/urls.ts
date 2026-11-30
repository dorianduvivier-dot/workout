import { RESU_BASE } from './parse';
import type { PouleRef } from './types';

function qs(params: Record<string, string | undefined>): string {
  return Object.entries(params)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}=${encodeURIComponent(v as string).replace(/%2F/g, '/')}`)
    .join('&');
}

export function entityHomeUrl(codent: string, saison: string): string {
  return `${RESU_BASE}vbspo_home.php?${qs({ saison, codent })}`;
}

// `calend=COMPLET`: without it, national and pro poules only list the
// recent rounds instead of the whole season.
export function pouleUrl(ref: PouleRef): string {
  if (!ref.poule && ref.division) {
    return `${RESU_BASE}vbspo_calendrier.php?${qs({
      saison: ref.saison,
      codent: ref.codent,
      division: ref.division,
      tour: ref.tour ?? '',
      calend: 'COMPLET',
    })}`;
  }
  return `${RESU_BASE}vbspo_calendrier.php?${qs({
    saison: ref.saison,
    codent: ref.codent,
    poule: ref.poule,
    calend: 'COMPLET',
  })}`;
}

export type WeekStep = 'PRE' | 'SUI';

export function weekUrl(codent: string, saison: string, weekRef?: string, step?: WeekStep): string {
  return `${RESU_BASE}planning_volley.php?${qs({
    saison,
    aff_semaine: step && weekRef ? step : '',
    aff_tri: 'MATCH',
    sel_entites: codent,
    date_jour: step && weekRef ? weekRef : undefined,
  })}`;
}

export function clubUrl(club: string, weekRef?: string, step?: WeekStep): string {
  return `${RESU_BASE}planning_club.php?${qs({
    aff_semaine: step && weekRef ? step : '',
    date_jour: step && weekRef ? weekRef : undefined,
    cnclub: club,
    saison: '',
  })}`;
}

export function refKey(ref: PouleRef): string {
  return [ref.saison, ref.codent, ref.poule, ref.division ?? '', ref.tour ?? ''].join('|');
}
