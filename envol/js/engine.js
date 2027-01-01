// Le moteur : RM théorique, objectifs de chaque semaine, adaptation, analyse du planning, points.
// Fonctions pures : elles reçoivent l'état « s » et ne modifient que ce qui est documenté.
import { EX, SEANCES, NIVEAUX, MUSCU, RANGS, BADGES } from './data.js';
import { add, diff, monday } from './dates.js';

/* ---------- RM théorique (formule d'Epley) ---------- */
export const rm = (total, n) => n <= 1 ? total : total * (1 + n / 30);
export const inv = (e1, n) => n <= 1 ? e1 : e1 / (1 + n / 30);
const poids = s => s.profile.bw || 75;
const lest = (s, ex) => ex.bw ? poids(s) : 0;
// e1 est toujours la charge totale (poids du corps compris pour tractions et dips).
export const e1Of = (s, ex, kg, reps, rir = 0) => rm(kg + lest(s, ex), reps + rir);
const snap = (x, step, mode = 'round') => Math[mode](x / step + (mode === 'floor' ? 1e-6 : 0)) * step;
export const chargeFor = (s, ex, e1, n, mode = 'floor') => Math.max(ex.bw ? 0 : ex.step, snap(inv(e1, n) - lest(s, ex), ex.step, mode));
export const rmShown = (s, ex, e1) => Math.max(0, e1 - lest(s, ex));

/* ---------- Semaines du programme ---------- */
export function weekInfo(s, dateKey) {
  const w = Math.floor(diff(s.start, monday(dateKey)) / 7);
  const pre = w < 0;
  const abs = Math.max(0, w);
  const n = abs % 12 + 1;
  const b = Math.floor((n - 1) / 4), p = (n - 1) % 4;
  return { abs: w, pre, n, cycle: Math.floor(abs / 12) + 1, bloc: b, pos: p, deload: p === 3 && n !== 12, test: n === 12, monday: monday(dateKey) };
}
// Date du lundi de la semaine n du cycle en cours.
export const mondayOf = (s, n, dateKey) => add(s.start, ((weekInfo(s, dateKey).cycle - 1) * 12 + n - 1) * 7);

/* ---------- Référence d'un exercice ---------- */
export const hist = (s, id) => s.lifts[id] || [];
export function refOf(s, id) {
  const ex = EX[id], h = hist(s, id);
  if (h.length) { const l = h[h.length - 1]; return { e1: l.e1, date: l.d, est: false }; }
  let total;
  if (ex.coef) total = poids(s) * ex.coef[{ deb: 0, inter: 1, conf: 2 }[s.profile.level]];
  else total = refOf(s, ex.from[0]).e1 / (hist(s, ex.from[0]).length ? 1 : 0.9) * ex.from[1];
  return { e1: total * 0.9, date: null, est: true };   // départ volontairement prudent
}

/* ---------- Rythme de progression ---------- */
export const goalFor = (s, id) => s.goals.find(g => g.type === 'charge' && g.ex === id && !g.done);
export const baseRate = s => NIVEAUX[s.profile.level].rate;
// Un objectif perso accélère ou ralentit la montée en charge, sans dépasser 1,6 fois le rythme normal.
export function rateFor(s, id, dateKey) {
  const base = baseRate(s), g = goalFor(s, id), r = refOf(s, id);
  if (!g || r.est) return base;
  const weeks = diff(dateKey, g.by) / 7;
  if (weeks <= 0) return base;
  const need = Math.pow(e1Of(s, EX[id], g.kg, g.reps) / r.e1, 1 / weeks) - 1;
  return Math.min(base * 1.6, Math.max(base * 0.5, need));
}
export function verdict(s, id, kg, reps, by, dateKey) {
  const r = refOf(s, id), weeks = Math.max(0.5, diff(dateKey, by) / 7), base = baseRate(s);
  const need = Math.pow(e1Of(s, EX[id], kg, reps) / r.e1, 1 / weeks) - 1;
  const possible = chargeFor(s, EX[id], r.e1 * Math.pow(1 + base * 1.3, weeks), reps);
  if (need <= 0.0002) return { k: 'fait', txt: 'Tu y es déjà d’après tes données : vise plus haut.' , possible };
  if (need <= base * 1.1) return { k: 'ok', txt: 'Réaliste à ton rythme.', possible };
  if (need <= base * 1.6) return { k: 'dur', txt: 'Ambitieux, mais jouable si tu ne rates pas de séance.', possible };
  return { k: 'non', txt: `Trop rapide pour cette date. À ton rythme, vise plutôt ${fmt(possible)} kg × ${reps}.`, possible };
}

/* ---------- Prescription d'une semaine ---------- */
const RIR = [[3, 2, 1], [2, 2, 1], [2, 1, 1]];   // répétitions à garder en réserve, par bloc puis par semaine
export function presc(slot, ex, w) {
  const b = w.bloc;
  if (slot.doux) { const p = presc({ ...slot, doux: false }, ex, w); return { ...p, rir: Math.max(2, p.rir) }; }
  if (ex.kind === 'plyo') {
    const [sets, reps] = slot.plyo[b];
    if (w.deload || w.test) return { sets: Math.max(2, sets - 1), reps, rest: slot.rest };
    return { sets, reps, rest: slot.rest };
  }
  // L'isolation se pousse plus près de l'échec : moins risqué que sur un gros mouvement, et ça compte pour le muscle.
  const [lo, hi] = ex.range, base = slot.sets[b], iso = hi > 8 ? 1 : 0;
  if (w.test) return { sets: slot.main ? 3 : 2, reps: Math.round((lo + hi) / 2), rir: 1 - iso, rest: slot.rest, test: !!slot.main };
  if (w.deload) return { sets: Math.max(2, Math.round(base * 0.6)), reps: hi, rir: 4, rest: slot.rest };
  return { sets: base, reps: [hi, Math.round((lo + hi) / 2), lo][w.pos], rir: RIR[b][w.pos] - iso, rest: slot.rest };
}

// Charge et répétitions visées pour un exercice, une semaine donnée. ahead : semaines d'avance sur aujourd'hui.
export function target(s, id, pr, w, dateKey, ahead = 0) {
  const ex = EX[id], r = refOf(s, id), lo = ex.range[0], hi = ex.range[1];
  const since = r.date ? Math.max(0, Math.floor(diff(monday(r.date), monday(dateKey)) / 7)) : 0;
  const e = r.e1 * Math.pow(1 + rateFor(s, id, dateKey), Math.min(2, since) + ahead);
  const repsAt = kg => 30 * (e / (kg + lest(s, ex)) - 1) - pr.rir;
  let kg = Math.max(ex.bw ? 0 : ex.step, snap(inv(e, pr.reps + pr.rir) - lest(s, ex), ex.step));
  if (repsAt(kg) < lo - 0.3 && kg > (ex.bw ? 0 : ex.step)) kg -= ex.step;
  let reps = pr.reps;
  if (!w.deload) reps = Math.max(ex.bw ? 1 : lo, Math.min(hi, Math.round(repsAt(kg) - 0.15)));
  return { kg, reps, rir: pr.rir, est: r.est, e };
}

// Exercice d'un emplacement : choix perso d'abord, sinon celui du programme.
export const slotEx = (s, slot, w) => s.swaps[slot.id] && EX[s.swaps[slot.id]] ? s.swaps[slot.id] : Array.isArray(slot.ex) ? slot.ex[w.bloc] : slot.ex;

// today : permet d'afficher une séance future avec la progression prévue d'ici là.
export function buildSession(s, type, dateKey, today = dateKey) {
  const w = weekInfo(s, dateKey), ahead = Math.max(0, diff(monday(today), monday(dateKey)) / 7);
  const items = SEANCES[type].slots.map(slot => {
    const id = slotEx(s, slot, w), ex = EX[id], pr = presc(slot, ex, w);
    return { slot: slot.id, ex: id, ss: slot.ss || null, main: !!slot.main, ...pr, ...(ex.kind === 'load' ? target(s, id, pr, w, ahead ? today : dateKey, ahead) : {}) };
  });
  return { type, week: w, items, minutes: minutes(items), why: SEANCES[type].why, warm: SEANCES[type].warm };
}

// Ordre des séries : les supersets s'alternent, le repos vient après la paire.
export function order(items) {
  const out = [];
  for (let i = 0; i < items.length; i++) {
    const a = items[i], b = items[i + 1];
    if (a.ss && b && b.ss === a.ss) {
      for (let k = 0; k < Math.max(a.sets, b.sets); k++) {
        if (k < a.sets) out.push({ i, k, rest: k < b.sets ? 15 : a.rest });
        if (k < b.sets) out.push({ i: i + 1, k, rest: b.rest });
      }
      i++;
    } else for (let k = 0; k < a.sets; k++) out.push({ i, k, rest: a.rest });
  }
  return out;
}
export function minutes(items) {
  const work = it => it.kg === undefined ? 20 : 42;
  const t = order(items).reduce((a, o) => a + work(items[o.i]) + o.rest, 0) + items.length * 60 + 480;
  return Math.round(t / 300) * 5;
}
export const sauts = items => items.filter(i => EX[i.ex].kind === 'plyo').reduce((a, i) => a + i.sets * i.reps, 0);

// Échauffement chargé avant le premier mouvement lourd.
export function ramp(kg, ex) {
  if (ex.bw || kg < ex.step * 6) return [];
  return [[0.5, 8], [0.7, 4], [0.85, 2]].map(([p, n]) => ({ kg: Math.max(ex.step, snap(kg * p, ex.step)), reps: n }));
}

/* ---------- Adaptation après une séance ---------- */
// Ressenti : 2 = facile, 1 = comme prévu, 0 = à fond.
export const rirOf = (feel, rir) => feel === 2 ? rir + 2 : feel === 0 ? 0 : rir;
export function addLift(s, id, entry) {
  const h = s.lifts[id] = [...hist(s, id).filter(x => !(x.d === entry.d && x.src === entry.src)), entry];
  h.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
}
export function addManual(s, id, kg, reps, d) {
  const raw = e1Of(s, EX[id], kg, reps);
  addLift(s, id, { d, kg, reps, rir: 0, raw, e1: raw, src: 'max' });
  return raw;
}
// it : l'exercice tel que prévu (kg, reps, rir, e). Renvoie { record, avant, apres, best } et met à jour s.lifts.
export function learn(s, it, sets, d, deload) {
  const id = it.ex, ex = EX[id];
  let best = null, perf = 0, somme = 0;
  for (const x of sets) {
    const r = rirOf(x.feel, it.rir);
    let raw = e1Of(s, ex, x.kg, x.reps, r);
    // Objectif tenu comme prévu : la progression planifiée est acquise, même si l'arrondi des disques la masque.
    if (it.e && !it.est && x.feel >= 1 && x.kg >= it.kg && x.reps >= it.reps) raw = Math.max(raw, it.e);
    perf = Math.max(perf, e1Of(s, ex, x.kg, x.reps)); somme += raw;
    if (!best || raw > best.raw) best = { kg: x.kg, reps: x.reps, rir: r, raw };
  }
  if (!best) return null;
  const prev = refOf(s, id), top = Math.max(0, ...hist(s, id).map(x => e1Of(s, ex, x.kg, x.reps)));
  const record = top > 0 && perf > top * 1.002;
  if (deload && !prev.est && best.raw <= it.e) return { record, avant: prev.e1, apres: prev.e1, best };
  // La moyenne des séries compte double face à la meilleure : une seule série facile ne fait pas bondir la charge.
  const vu = (best.raw + 2 * somme / sets.length) / 3;
  const e1 = prev.est ? best.raw : Math.min(prev.e1 * 1.05, Math.max(prev.e1 * 0.97, vu));
  addLift(s, id, { d, ...best, e1, src: 'seance' });
  return { record, avant: prev.est ? null : prev.e1, apres: e1, best };
}

/* ---------- Trajectoire et paliers ---------- */
// Première donnée réelle du cycle (ou la dernière d'avant) : point de départ des objectifs.
export function baseline(s, id, dateKey) {
  const h = hist(s, id); if (!h.length) return null;
  const w = weekInfo(s, dateKey), start = add(s.start, (w.cycle - 1) * 84);
  const before = h.filter(x => x.d <= start), first = before.length ? before[before.length - 1] : h[0];
  const d = first.d > start ? first.d : start;
  return { e1: first.e1, d, n: Math.max(0, diff(start, monday(d)) / 7) };
}
// Charge × répétitions max que représente une RM, en restant dans la fourchette de l'exercice.
export function perfAt(s, ex, e) {
  const [lo, hi] = ex.range;
  let kg = chargeFor(s, ex, e, hi, 'round');
  let reps = Math.floor(30 * (e / (kg + lest(s, ex)) - 1) + 0.05);
  if (reps < lo && kg > ex.step) { kg -= ex.step; reps = Math.floor(30 * (e / (kg + lest(s, ex)) - 1) + 0.05); }
  return { kg, reps: Math.max(ex.bw ? 1 : lo, Math.min(hi, reps)) };
}
export function paliers(s, id, dateKey) {
  const b = baseline(s, id, dateKey), ex = EX[id], rate = baseRate(s), now = refOf(s, id);
  const e0 = b ? b.e1 : now.e1, n0 = b ? b.n : 0, start = perfAt(s, ex, e0);
  let last = { ...start, e: e1Of(s, ex, start.kg, start.reps) };
  const steps = [4, 8, 12].map(n => {
    let t = perfAt(s, ex, e0 * Math.pow(1 + rate, Math.max(1, n - n0)));
    // Un palier doit toujours demander plus que le précédent.
    if (e1Of(s, ex, t.kg, t.reps) <= last.e + 1e-6) t = last.reps < ex.range[1] ? { kg: last.kg, reps: last.reps + 1 } : { kg: last.kg + ex.step, reps: ex.range[0] };
    while (e1Of(s, ex, t.kg, t.reps) <= last.e + 1e-6) t.reps++;
    last = { ...t, e: e1Of(s, ex, t.kg, t.reps) };
    return { n, ...t, ok: !now.est && now.e1 >= last.e * 0.999 };
  });
  return { start, steps, now: perfAt(s, ex, now.e1), est: now.est };
}
// Les 12 semaines d'un exercice : ce qui a été fait, ce qui est visé.
export function roadmap(s, slot, id, dateKey) {
  const cur = weekInfo(s, dateKey);
  return Array.from({ length: 12 }, (_, i) => {
    const n = i + 1, mon = mondayOf(s, n, dateKey), w = weekInfo(s, mon), ahead = Math.max(0, n - cur.n);
    const pr = presc(slot, EX[id], w), t = target(s, id, pr, w, dateKey, cur.pre ? i : ahead);
    let real = null;
    for (const l of s.logs) if (l.items && monday(l.date) === mon) for (const it of l.items) if (it.ex === id) for (const x of it.sets)
      if (!real || e1Of(s, EX[id], x.kg, x.reps) > e1Of(s, EX[id], real.kg, real.reps)) real = { kg: x.kg, reps: x.reps };
    return { n, mon, sets: pr.sets, kg: t.kg, reps: t.reps, deload: w.deload, test: w.test, now: !cur.pre && n === cur.n, past: !cur.pre && n < cur.n, real };
  });
}

/* ---------- Détente ---------- */
// k : 'sec' (sur place) ou 'elan' ; chaque type a sa propre courbe.
export const jumps = (s, k = s.jump.kind) => s.jump.log.filter(x => x.k === k);
export const jumpNow = (s, k) => jumps(s, k).at(-1)?.cm ?? null;
export const jumpBest = (s, k) => jumps(s, k).length ? Math.max(...jumps(s, k).map(x => x.cm)) : null;
export function jumpPaliers(s, dateKey) {
  const l = jumps(s); if (!l.length) return null;
  const start = add(s.start, (weekInfo(s, dateKey).cycle - 1) * 84);
  const before = l.filter(x => x.d <= start), from = (before.length ? before[before.length - 1] : l[0]).cm, best = Math.max(...l.filter(x => x.d >= start).map(x => x.cm), from);
  return { from, best, steps: [[4, 0.025], [8, 0.055], [12, 0.08]].map(([n, p]) => { const cm = Math.round(from * (1 + p)); return { n, cm, ok: best >= cm && cm > from }; }) };
}

/* ---------- Planning ---------- */
export const planFor = (s, mon) => s.weeks[mon] || s.plan;
const RANK = { matin: 0, aprem: 1, soir: 2 };
export const sortActs = a => a.slice().sort((x, y) => x.day - y.day || RANK[x.moment] - RANK[y.moment]);
export const isDone = (s, mon, act) => s.logs.some(l => l.slot === act.id && monday(l.date) === mon);

const isVolley = a => a.type === 'volley' || a.type === 'match';
// Écart en demi-journées entre la fin de a et le prochain b (semaine qui boucle).
const gap = (a, b) => ((b.day - a.day) * 3 + RANK[b.moment] - RANK[a.moment] + 21) % 21;
const HEURE = { matin: 10, aprem: 15, soir: 20 };
const heures = (a, b) => ((b.day - a.day) * 24 + HEURE[b.moment] - HEURE[a.moment] + 168) % 168;
export function analyse(plan) {
  const out = []; let cost = 0;
  const legs = plan.filter(a => a.type === 'legs'), vol = plan.filter(isVolley), mus = plan.filter(a => MUSCU.includes(a.type));
  const quoi = v => v.type === 'match' ? 'un match' : 'le volley';
  for (const l of legs) for (const v of vol) {
    const k = v.type === 'match' ? 1.5 : 1;
    if (v.day === l.day) { cost += 100 * k; out.push({ k: 'non', txt: `Jambes et ${v.type === 'match' ? 'match' : 'volley'} le même jour : tu sauteras moins haut et les genoux encaissent double.` }); }
    else if (gap(l, v) <= 4) { cost += 60 * k; out.push({ k: 'dur', txt: `Jambes la veille d’${v.type === 'match' ? 'un match' : 'un volley'} : les courbatures arrivent pile pour ${quoi(v)}.` }); }
    else if (gap(l, v) <= 6) cost += 8 * k;
  }
  const haut = mus.filter(a => a.type !== 'legs');
  for (const x of haut) for (const y of haut) if (x !== y && x.day !== y.day && gap(x, y) <= 4) { cost += 25; out.push({ k: 'dur', txt: 'Deux séances du haut du corps deux jours de suite : laisse 48 h entre les deux pour pousser aussi fort la deuxième fois.' }); }
  for (const p of haut) for (const v of vol) if (v.type === 'match' && gap(p, v) <= 4) { cost += 12; out.push({ k: 'info', txt: 'Haut du corps la veille d’un match : tes épaules seront un peu lourdes au service et au smash.' }); }
  const days = {}; for (const m of mus) days[m.day] = (days[m.day] || 0) + 1;
  for (const d in days) if (days[d] > 1) { cost += 40; out.push({ k: 'dur', txt: 'Deux séances de muscu le même jour : la seconde sera bâclée.' }); }
  const used = new Set(plan.map(a => a.day)).size;
  if (used === 7) { cost += 15; out.push({ k: 'dur', txt: 'Aucun jour de repos complet : garde-en au moins un, c’est là que le muscle se construit.' }); }
  if (legs.length && vol.length && !out.some(o => o.k === 'non' || o.k === 'dur')) {
    const h = Math.min(...legs.flatMap(l => vol.map(v => heures(l, v))));
    out.unshift({ k: 'ok', txt: `Jambes bien placées : environ ${h} h de récupération avant le prochain volley.` });
  }
  const seen = new Set();
  return { cost, notes: out.filter(o => !seen.has(o.txt) && seen.add(o.txt)) };
}
// Garde les créneaux de muscu et cherche le meilleur ordre Haut A / Haut B / Jambes.
export function optimise(plan) {
  const mus = plan.filter(a => MUSCU.includes(a.type));
  if (mus.length < 2) return null;
  const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [x, ...r]));
  let best = { cost: analyse(plan).cost, plan: null };
  for (const p of perms(mus.map(a => a.type))) {
    const cand = plan.map(a => { const i = mus.indexOf(a); return i < 0 ? a : { ...a, type: p[i] }; });
    const c = analyse(cand).cost;
    if (c < best.cost - 1) best = { cost: c, plan: cand };
  }
  return best.plan;
}

/* ---------- Volume, points, badges ---------- */
export function volume(s, dateKey) {
  const v = {};
  for (const t of MUSCU) for (const it of buildSession(s, t, dateKey).items) {
    const ex = EX[it.ex]; if (ex.kind !== 'load') continue;
    for (const m of ex.mus) v[m] = (v[m] || 0) + it.sets;
    for (const m of ex.sec) v[m] = (v[m] || 0) + it.sets / 2;
  }
  return v;
}
export const tonnage = (s, items) => items.reduce((a, it) => a + (EX[it.ex].kind === 'load' ? it.sets.reduce((b, x) => b + (x.kg + lest(s, EX[it.ex])) * x.reps * (/par (haltère|côté)/.test(EX[it.ex].unit || '') ? 2 : 1), 0) : 0), 0);

export function weekStats(s, mon) {
  const plan = planFor(s, mon), done = plan.filter(a => isDone(s, mon, a));
  return { plan, done: done.length, total: plan.length, full: plan.length > 0 && done.length === plan.length, muscu: new Set(s.logs.filter(l => MUSCU.includes(l.type) && monday(l.date) === mon).map(l => l.type)).size === 3 };
}
// Semaines d'affilée avec les trois séances (la semaine en cours ne casse rien).
export function streak(s, today) {
  let n = 0, mon = monday(today);
  if (weekStats(s, mon).muscu) n++;
  for (mon = add(mon, -7); weekStats(s, mon).muscu; mon = add(mon, -7)) n++;
  return n;
}
export function points(s) {
  let p = 0; const weeks = new Set();
  for (const l of s.logs) { p += l.pts || 0; weeks.add(monday(l.date)); }
  for (const m of weeks) if (weekStats(s, m).full) p += 100;
  return p + s.goals.filter(g => g.done).length * 150 + s.jump.log.length * 20;
}
export function rang(p) {
  let i = 0; while (i + 1 < RANGS.length && p >= RANGS[i + 1][0]) i++;
  const next = RANGS[i + 1];
  return { i, name: RANGS[i][1], next: next ? next[1] : null, left: next ? next[0] - p : 0, pct: next ? (p - RANGS[i][0]) / (next[0] - RANGS[i][0]) : 1 };
}
export function badges(s, today) {
  const ms = s.logs.filter(l => MUSCU.includes(l.type)), j = s.jump.log, gain = Math.max(0, ...['sec', 'elan'].filter(k => jumps(s, k).length).map(k => jumpBest(s, k) - jumps(s, k)[0].cm));
  const ok = {
    first: ms.length > 0, ten: ms.length >= 10, pr1: ms.some(l => (l.prs || []).length),
    week: [...new Set(s.logs.map(l => monday(l.date)))].some(m => weekStats(s, m).full),
    streak4: streak(s, today) >= 4, ton10: ms.some(l => l.ton >= 10000),
    jump1: j.length > 0, jump3: gain >= 3, jump6: gain >= 6,
    dcbw: hist(s, 'dc').some(x => x.e1 >= poids(s)) && !!s.profile.bw,
    goal: s.goals.some(g => g.done), cycle: ms.some(l => l.week >= 12),
  };
  return BADGES.filter(b => ok[b.id]).map(b => b.id);
}

export const fmt = n => String(Math.round(n * 100) / 100).replace('.', ',');
export const num = t => { const n = parseFloat(String(t).replace(',', '.').replace(/[^\d.-]/g, '')); return Number.isFinite(n) ? n : null; };
