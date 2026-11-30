import type { Match, PouleGroup, PoulePage, Standing } from './types';

export function normalizeTeam(name: string): string {
  return name.toUpperCase().replace(/\s+/g, ' ').trim();
}

export function sameTeam(a: string, b: string): boolean {
  return normalizeTeam(a) === normalizeTeam(b);
}

/** "xxxxx" or "EXEMPT": the team has no opponent that day. */
export function isBye(m: Match): boolean {
  return [m.home, m.away].some((n) => /^(x{3,}|exempt)$/i.test(n.trim()));
}

export function involves(m: Match, team: string): boolean {
  return sameTeam(m.home, team) || sameTeam(m.away, team);
}

export function isHome(m: Match, team: string): boolean {
  return sameTeam(m.home, team);
}

export function opponentOf(m: Match, team: string): string {
  return isHome(m, team) ? m.away : m.home;
}

export type Outcome = 'win' | 'loss' | 'draw';

export function outcomeFor(m: Match, team: string): Outcome | null {
  if (!m.played) return null;
  const home = isHome(m, team);
  if (m.winner === 'home') return home ? 'win' : 'loss';
  if (m.winner === 'away') return home ? 'loss' : 'win';
  return 'draw';
}

/** Score as seen by `team`: "3-1". */
export function scoreFor(m: Match, team: string): string {
  if (!m.played) return '';
  return isHome(m, team) ? `${m.scoreHome}-${m.scoreAway}` : `${m.scoreAway}-${m.scoreHome}`;
}

export function matchTime(m: Match): number {
  if (!m.date) return Number.POSITIVE_INFINITY;
  const [y, mo, d] = m.date.split('-').map((x) => parseInt(x, 10));
  const [h, mi] = (m.time || '12:00').split(':').map((x) => parseInt(x, 10));
  return new Date(y, mo - 1, d, h || 0, mi || 0).getTime();
}

export function byDate(a: Match, b: Match): number {
  return matchTime(a) - matchTime(b) || a.code.localeCompare(b.code);
}

export function allMatches(page: PoulePage): Match[] {
  const out: Match[] = [];
  for (const g of page.groups) for (const r of g.rounds) out.push(...r.matches);
  return out;
}

export function findGroup(page: PoulePage, team: string, poule?: string): PouleGroup | undefined {
  if (poule) {
    const byCode = page.groups.find((g) => g.poule === poule && hasTeam(g, team));
    if (byCode) return byCode;
  }
  return page.groups.find((g) => hasTeam(g, team));
}

function hasTeam(g: PouleGroup, team: string): boolean {
  return (
    g.standings.some((s) => sameTeam(s.team, team)) ||
    g.rounds.some((r) => r.matches.some((m) => involves(m, team)))
  );
}

export function standingOf(g: PouleGroup | undefined, team: string): Standing | undefined {
  return g?.standings.find((s) => sameTeam(s.team, team));
}

export function teamMatches(page: PoulePage, team: string): Match[] {
  return allMatches(page).filter((m) => involves(m, team)).sort(byDate);
}

function startOfToday(now: Date): number {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
}

/** Matches without a result, from today on (undated ones last). */
export function upcoming(matches: Match[], now = new Date()): Match[] {
  const today = startOfToday(now);
  return matches.filter((m) => !m.played && !isBye(m) && matchTime(m) >= today).sort(byDate);
}

/** Past matches without a result yet (e.g. score not entered). */
export function awaitingResult(matches: Match[], now = new Date()): Match[] {
  const today = startOfToday(now);
  return matches.filter((m) => !m.played && !isBye(m) && matchTime(m) < today).sort(byDate);
}

export function results(matches: Match[]): Match[] {
  return matches.filter((m) => m.played).sort((a, b) => byDate(b, a));
}

/** Index of the round to show first: the first one that still has a match to play. */
export function currentRoundIndex(g: PouleGroup, now = new Date()): number {
  const today = startOfToday(now);
  const idx = g.rounds.findIndex((r) => r.matches.some((m) => !m.played && matchTime(m) >= today));
  if (idx >= 0) return idx;
  return Math.max(0, g.rounds.length - 1);
}
