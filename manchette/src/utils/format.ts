// French date formatting without relying on Intl (not guaranteed on every
// JavaScript engine React Native may run on).

const DAYS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
const DAYS_LONG = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const MONTHS_LONG = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];

export function parseIso(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  return new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
}

function dayDiff(d: Date, now: Date): number {
  const a = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const b = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.round((a - b) / 86400000);
}

/** "Aujourd'hui", "Demain", "Hier" or "sam. 6 déc." */
export function dayLabel(iso: string, now = new Date()): string {
  const d = parseIso(iso);
  if (!d) return 'Date à venir';
  const diff = dayDiff(d, now);
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return 'Demain';
  if (diff === -1) return 'Hier';
  const sameYear = d.getFullYear() === now.getFullYear() || Math.abs(diff) < 120;
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}${sameYear ? '' : ` ${d.getFullYear()}`}`;
}

/** "samedi 6 décembre 2026" */
export function longDate(iso: string): string {
  const d = parseIso(iso);
  if (!d) return 'Date à venir';
  return `${DAYS_LONG[d.getDay()]} ${d.getDate()} ${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`;
}

/** "6 déc." */
export function shortDate(iso: string): string {
  const d = parseIso(iso);
  if (!d) return '';
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function timeLabel(time: string): string {
  return time ? time.replace(':', 'h') : '';
}

export function ordinal(n: number): string {
  return n === 1 ? '1er' : `${n}e`;
}

export function updatedLabel(at: number | undefined, now = Date.now()): string {
  if (!at) return '';
  const min = Math.floor((now - at) / 60000);
  if (min < 1) return "Mis à jour à l'instant";
  if (min < 60) return `Mis à jour il y a ${min} min`;
  const d = new Date(at);
  const hh = `${d.getHours()}`.padStart(2, '0');
  const mm = `${d.getMinutes()}`.padStart(2, '0');
  const today = dayDiff(d, new Date(now)) === 0;
  return today ? `Mis à jour à ${hh}h${mm}` : `Mis à jour le ${d.getDate()} ${MONTHS[d.getMonth()]} à ${hh}h${mm}`;
}

const ACCENTS: Record<string, string> = {
  à: 'a', â: 'a', ä: 'a', á: 'a', ã: 'a', å: 'a', ç: 'c', é: 'e', è: 'e', ê: 'e', ë: 'e',
  î: 'i', ï: 'i', í: 'i', ì: 'i', ô: 'o', ö: 'o', ó: 'o', ò: 'o', õ: 'o', ù: 'u', û: 'u',
  ü: 'u', ú: 'u', ÿ: 'y', ñ: 'n', œ: 'oe', æ: 'ae',
};

/** Lowercase, without accents or punctuation, for search. */
export function searchable(s: string): string {
  return s
    .toLowerCase()
    .replace(/[àâäáãåçéèêëîïíìôöóòõùûüúÿñœæ]/g, (c) => ACCENTS[c] ?? c)
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function matchesQuery(haystack: string, query: string): boolean {
  const words = searchable(query).split(' ').filter(Boolean);
  if (words.length === 0) return false;
  const h = ` ${searchable(haystack)} `;
  return words.every((w) => h.includes(` ${w}`) || h.includes(w));
}
