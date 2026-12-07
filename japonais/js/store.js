// État de l'appli, sauvegardé sur le téléphone (localStorage) : réglages, progression,
// répétition espacée, série de jours, statistiques, succès.

const KEY = 'hanaso-v1';
const DAY = 86400000;

export function dayKey(d = new Date()) {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
}
export function addDays(key, n) {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + n));
}
export function daysBetween(a, b) {
  const [y1, m1, d1] = a.split('-').map(Number), [y2, m2, d2] = b.split('-').map(Number);
  return Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / DAY);
}

function fresh() {
  return {
    v: 1,
    created: Date.now(),
    onboarded: false,
    name: '',
    settings: {
      script: 'both', voice: null, rate: 0.95, slowRate: 0.6, autoplay: true, sfx: true,
      speaking: true, speechMode: 'auto', unlockAll: false, theme: 'auto', translations: true,
    },
    goal: { level: 'A2', months: 6, start: dayKey(), dailyXp: 40, pron: 80 },
    done: {},     // activités terminées  { 'A1-1-1:v': { at, acc } }
    tests: {},    // bilans d'unité et examens  { 'A1-1:test': { best, at, passed } }
    items: {},    // répétition espacée  { id: { b, due, n, ok, ko, at } }
    days: {},     // { '2026-12-07': { xp, ms, acts } }
    speech: [],   // derniers scores de prononciation (0..1)
    selfSpeech: 0,
    stats: { answers: 0, correct: 0, listenOk: 0, speakOk: 0, speakN: 0, reviews: 0, perfect: 0, early: 0, late: 0 },
    badges: {},
    speakOffUntil: 0,
    last: null,   // dernière activité lancée
  };
}

export let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const s = JSON.parse(raw);
    const base = fresh();
    return {
      ...base, ...s,
      settings: { ...base.settings, ...(s.settings || {}) },
      goal: { ...base.goal, ...(s.goal || {}) },
      stats: { ...base.stats, ...(s.stats || {}) },
    };
  } catch (e) {
    return fresh();
  }
}

let saveTimer = null;
export function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 150);
}
export function saveNow() {
  clearTimeout(saveTimer);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* stockage plein */ }
}
export function replaceState(s) {
  const base = fresh();
  state = { ...base, ...s, settings: { ...base.settings, ...(s.settings || {}) }, goal: { ...base.goal, ...(s.goal || {}) }, stats: { ...base.stats, ...(s.stats || {}) } };
  saveNow();
}
export function resetState() { state = fresh(); saveNow(); }

// ---------- Journée, XP, série ----------
export function today() {
  const k = dayKey();
  return state.days[k] || (state.days[k] = { xp: 0, ms: 0, acts: 0 });
}
export function addXp(n) { today().xp += n; save(); }
export function addTime(ms) { today().ms += Math.min(ms, 30 * 60000); save(); }

export function streak() {
  let k = dayKey();
  let n = 0;
  if (!(state.days[k]?.acts > 0)) k = addDays(k, -1); // aujourd'hui pas encore fait : la série tient encore
  while (state.days[k]?.acts > 0) { n++; k = addDays(k, -1); }
  return n;
}
export function bestStreak() {
  const keys = Object.keys(state.days).filter(k => state.days[k].acts > 0).sort();
  let best = 0, cur = 0, prev = null;
  for (const k of keys) {
    cur = prev && daysBetween(prev, k) === 1 ? cur + 1 : 1;
    best = Math.max(best, cur); prev = k;
  }
  return best;
}
export function doneToday() { return (state.days[dayKey()]?.acts || 0) > 0; }

// ---------- Activités ----------
export function isDone(key) { return !!state.done[key]; }
export function markDone(key, acc) {
  const prev = state.done[key];
  state.done[key] = { at: Date.now(), acc: Math.max(acc, prev?.acc || 0), n: (prev?.n || 0) + 1 };
  const t = today(); t.acts++;
  const hr = new Date().getHours();
  if (hr < 8) state.stats.early++;
  if (hr >= 22) state.stats.late++;
  save();
}
export function markTest(key, score, passMark = 0.7) {
  const prev = state.tests[key];
  state.tests[key] = { at: Date.now(), best: Math.max(score, prev?.best || 0), passed: (prev?.passed || score >= passMark) };
  today().acts++;
  save();
  return state.tests[key];
}

// ---------- Répétition espacée (boîtes de Leitner) ----------
const INTERVALS = [0, 1, 3, 7, 14, 30, 75, 180]; // jours, par boîte

export function introduce(id) {
  if (state.items[id]) return;
  state.items[id] = { b: 1, due: Date.now() + DAY * 0.8, n: 0, ok: 0, ko: 0, at: Date.now() };
  save();
}
export function answerItem(id, correct, { fromReview = false } = {}) {
  const it = state.items[id] || (state.items[id] = { b: 1, due: Date.now() + DAY * 0.8, n: 0, ok: 0, ko: 0, at: Date.now() });
  it.n++;
  if (correct) {
    it.ok++;
    // en leçon, on ne fait pas monter la boîte (c'est la première rencontre) ; en révision oui, si l'élément était dû
    if (fromReview && it.due <= Date.now() + DAY * 0.5) {
      it.b = Math.min(it.b + 1, INTERVALS.length - 1);
      const fuzz = 1 + (Math.random() * 0.2 - 0.1);
      it.due = Date.now() + INTERVALS[it.b] * DAY * fuzz;
    }
  } else {
    it.ko++;
    it.b = 1;
    it.due = Date.now() + (fromReview ? 10 * 60000 : DAY * 0.5);
  }
  save();
}
export function dueItems(now = Date.now()) {
  return Object.entries(state.items).filter(([, v]) => v.due <= now).sort((a, b) => a[1].due - b[1].due).map(([k]) => k);
}
export function strength(id) {
  const it = state.items[id];
  if (!it) return 0;
  return Math.max(1, Math.min(5, Math.ceil((it.b / (INTERVALS.length - 1)) * 5)));
}
export function knownCount(minBox = 1) { return Object.values(state.items).filter(v => v.b >= minBox).length; }

// ---------- Prononciation ----------
export function addSpeech(score) {
  state.speech.push(Math.round(score * 100) / 100);
  if (state.speech.length > 40) state.speech.shift();
  state.stats.speakN++;
  if (score >= 0.6) state.stats.speakOk++;
  save();
}
export function pronAverage() {
  const s = state.speech;
  if (!s.length) return null;
  return s.reduce((a, b) => a + b, 0) / s.length;
}

export function speakingAllowed() {
  return state.settings.speaking && Date.now() > (state.speakOffUntil || 0);
}

export function exportJson() { return JSON.stringify(state, null, 1); }
