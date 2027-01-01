// L'état de l'appli, gardé sur le téléphone (localStorage).
import { SEMAINE_TYPE, TYPES } from './data.js';
import { key, add, monday, dow } from './dates.js';

const KEY = 'envol-v1';

export function fresh(today = key()) {
  return {
    v: 1, prog: 2, ready: false,
    // En fin de semaine on démarre lundi prochain ; la séance du dimanche sert de calibrage.
    start: dow(today) <= 2 ? monday(today) : add(monday(today), 7),
    profile: { level: 'inter', bw: null },
    plan: SEMAINE_TYPE.map(a => ({ ...a })),
    weeks: {},            // semaines modifiées une seule fois : { '2027-01-04': [activités] }
    swaps: {},            // exercice choisi à la place de celui du programme : { p2: 'chestp' }
    lifts: {},            // { dc: [{ d, kg, reps, rir, raw, e1, src }] }
    goals: [],            // { id, type: 'charge' | 'detente' | 'libre', … }
    jump: { reach: null, net: 243, kind: 'sec', log: [] },
    logs: [],             // séances faites
    live: null,           // séance en cours
    badges: {},
    opt: { theme: 'auto', sound: true, vibrate: true },
  };
}

export function hydrate(raw) {
  const base = fresh(), s = { ...base, ...raw };
  s.profile = { ...base.profile, ...raw.profile };
  s.jump = { ...base.jump, ...raw.jump };
  s.opt = { ...base.opt, ...raw.opt };
  // Programme 2 : trois full body à la place de Haut A, Haut B et Jambes. Les jours choisis, les charges et l'historique restent.
  if ((raw.prog || 1) < 2) {
    const neuf = l => l.map(a => TYPES[a.type]?.ancien ? { ...a, type: TYPES[a.type].ancien } : a);
    s.plan = neuf(s.plan); s.weeks = Object.fromEntries(Object.entries(s.weeks).map(([k, l]) => [k, neuf(l)]));
    s.swaps = {}; s.prog = 2;   // les remplacements visaient des emplacements qui n'existent plus
  }
  return s;
}

export let S = load();
function load() {
  try { const raw = localStorage.getItem(KEY); return raw ? hydrate(JSON.parse(raw)) : fresh(); } catch { return fresh(); }
}
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { return false; }
}
export function replace(next) { S = next; save(); }
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
