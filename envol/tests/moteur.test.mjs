// node --test envol/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { EX, SEANCES, MUSCU, TYPES } from '../js/data.js';
import { add } from '../js/dates.js';
import { fresh, hydrate } from '../js/store.js';
import * as M from '../js/engine.js';
import { squelette, entre, image, LONG } from '../js/corps.js';
import { GESTES, instant, arret } from '../js/gestes.js';

const LUNDI = '2027-01-04';
const etat = (level = 'inter') => { const s = fresh(LUNDI); s.profile = { level, bw: 75 }; return s; };

test('RM théorique : 50 kg × 8 puis 60 kg × 8', () => {
  const s = etat();
  M.addManual(s, 'dc', 50, 8, LUNDI);
  assert.ok(Math.abs(M.refOf(s, 'dc').e1 - 63.33) < 0.01);
  assert.equal(M.chargeFor(s, EX.dc, M.refOf(s, 'dc').e1, 8), 50);
  M.addManual(s, 'dc', 60, 8, add(LUNDI, 21));
  assert.ok(Math.abs(M.refOf(s, 'dc').e1 - 76) < 0.01);
  assert.equal(M.rm(100, 1), 100);
});

test('démarrage : en début de semaine on part tout de suite, sinon lundi prochain', () => {
  assert.equal(fresh('2027-01-01').start, '2027-01-04');
  assert.equal(fresh('2027-01-05').start, '2027-01-04');
});

test('semaines : blocs, allègement, test, cycle suivant', () => {
  const s = etat();
  const w = n => M.weekInfo(s, add(LUNDI, (n - 1) * 7));
  assert.deepEqual([4, 8].map(n => w(n).deload), [true, true]);
  assert.equal(w(12).test, true); assert.equal(w(12).deload, false);
  assert.equal(w(13).n, 1); assert.equal(w(13).cycle, 2);
  assert.equal(M.weekInfo(s, '2027-01-01').pre, true);
});

test('chaque séance, chaque semaine, chaque niveau : objectifs cohérents', () => {
  for (const level of ['deb', 'inter', 'conf']) for (const known of [false, true]) {
    const s = etat(level);
    if (known) { M.addManual(s, 'dc', 60, 8, LUNDI); M.addManual(s, 'sq', 80, 8, LUNDI); M.addManual(s, 'tbas', 55, 8, LUNDI); M.addManual(s, 'presse', 140, 8, LUNDI); }
    for (let n = 0; n < 12; n++) for (const t of MUSCU) {
      const d = add(LUNDI, n * 7), b = M.buildSession(s, t, d);
      assert.ok(b.minutes >= 40 && b.minutes <= 80, `${t} S${n + 1} : ${b.minutes} min`);
      for (const it of b.items) {
        const ex = EX[it.ex];
        if (ex.kind === 'plyo') { assert.ok(it.sets > 0 && it.reps > 0); continue; }
        assert.ok(it.kg >= (ex.bw ? 0 : ex.step) && (!ex.aide || it.kg < 75), `${it.ex} ${it.kg}`);
        assert.ok(Math.abs(it.kg / ex.step - Math.round(it.kg / ex.step)) < 1e-6);
        assert.ok(it.reps >= ex.range[0] && it.reps <= ex.range[1], `${it.ex} ${it.reps}`);
      }
      assert.equal(M.order(b.items).length, b.items.reduce((a, i) => a + i.sets, 0));
    }
  }
});

test('moins de sauts en semaine allégée et en semaine de test', () => {
  const s = etat(), n = k => MUSCU.reduce((a, t) => a + M.sauts(M.buildSession(s, t, add(LUNDI, (k - 1) * 7)).items), 0);
  assert.ok(n(4) < n(3) && n(8) < n(7) && n(12) < n(11)); assert.ok(n(1) < n(5) && n(5) < n(9));
});

test('mouvements principaux en 6 à 8 répétitions', () => {
  for (const t of MUSCU) for (const sl of SEANCES[t].slots) if (sl.main) assert.deepEqual(EX[sl.ex].range, [6, 8]);
});

test('le programme monte quand tu réussis, s’ajuste quand c’est dur', () => {
  const s = etat(); M.addManual(s, 'dc', 60, 8, LUNDI);
  const debut = M.refOf(s, 'dc').e1;
  for (let n = 0; n < 11; n++) {
    const d = add(LUNDI, n * 7), b = M.buildSession(s, 'fullA', d), it = b.items.find(i => i.ex === 'dc');
    M.learn(s, it, Array.from({ length: it.sets }, () => ({ kg: it.kg, reps: it.reps, feel: 1 })), d, b.week.deload);
  }
  const fin = M.refOf(s, 'dc').e1;
  assert.ok(fin > debut * 1.02 && fin < debut * 1.15, `${debut} -> ${fin}`);
  const r = M.learn(s, { ex: 'dc', kg: 65, reps: 7, rir: 1, e: 80 }, [{ kg: 40, reps: 6, feel: 0 }], add(LUNDI, 84), false);
  assert.ok(r.apres >= fin * 0.969 && !r.record);
});

test('une seule série facile sur quatre ne fait pas bondir la charge', () => {
  const s = etat(); M.addManual(s, 'dc', 60, 8, LUNDI);
  const it = { ex: 'dc', kg: 60, reps: 6, rir: 2, e: 76.5 }, un = JSON.parse(JSON.stringify(s)), tout = JSON.parse(JSON.stringify(s));
  const serie = feel => ({ kg: 60, reps: 6, feel });
  const a = M.learn(un, it, [2, 1, 1, 1].map(serie), add(LUNDI, 7), false).apres, b = M.learn(tout, it, [2, 2, 2, 2].map(serie), add(LUNDI, 7), false).apres;
  assert.ok(a > 76 && a < 76 * 1.035, String(a)); assert.ok(b > a);
});

test('une séance allégée ne fait jamais baisser la référence', () => {
  const s = etat(); M.addManual(s, 'dc', 60, 8, LUNDI); const avant = M.refOf(s, 'dc').e1;
  M.learn(s, { ex: 'dc', kg: 52.5, reps: 8, rir: 4, e: 77 }, [{ kg: 52.5, reps: 8, feel: 1 }], add(LUNDI, 21), true);
  assert.equal(M.refOf(s, 'dc').e1, avant);
});

test('première séance sans donnée : on apprend directement la vraie charge', () => {
  const s = etat(); assert.equal(M.refOf(s, 'hack').est, true);
  M.learn(s, { ex: 'hack', kg: 80, reps: 8, rir: 3, est: true, e: 110 }, [{ kg: 120, reps: 8, feel: 1 }], LUNDI, false);
  assert.ok(Math.abs(M.refOf(s, 'hack').e1 - M.rm(120, 11)) < 1e-9);
});

test('paliers : chaque étape demande plus que la précédente', () => {
  for (const level of ['deb', 'inter', 'conf']) for (const [id, kg] of [['dc', 50], ['epm', 35], ['tir', 60], ['sq', 100], ['rowm', 50], ['trac', 5], ['traca', 30], ['dipa', 25]]) {
    const s = etat(level); M.addManual(s, id, kg, 8, LUNDI);
    const p = M.paliers(s, id, LUNDI), e = x => M.e1Of(s, EX[id], x.kg, x.reps);
    assert.deepEqual(p.start, { kg, reps: 8 });
    const l = [p.start, ...p.steps].map(e);
    for (let i = 1; i < 4; i++) assert.ok(l[i] > l[i - 1], `${level} ${id} ${JSON.stringify(p)}`);
    assert.ok(l[3] < l[0] * 1.25, `${level} ${id} trop ambitieux ${JSON.stringify(p)}`);
    assert.ok(p.steps.every(x => !x.ok));
  }
});

test('record : battre vraiment une perf, pas une estimation', () => {
  const s = etat(); M.addManual(s, 'dc', 60, 8, LUNDI);
  const it = { ex: 'dc', kg: 60, reps: 6, rir: 2, e: 77 };
  assert.equal(M.learn(s, it, [{ kg: 60, reps: 6, feel: 1 }], add(LUNDI, 7), false).record, false);
  assert.equal(M.learn(s, it, [{ kg: 62.5, reps: 8, feel: 0 }], add(LUNDI, 14), false).record, true);
});

test('objectif perso : verdict et rythme adapté', () => {
  const s = etat(); M.addManual(s, 'dc', 50, 8, LUNDI);
  assert.equal(M.verdict(s, 'dc', 52.5, 8, add(LUNDI, 84), LUNDI).k, 'ok');
  assert.equal(M.verdict(s, 'dc', 70, 8, add(LUNDI, 21), LUNDI).k, 'non');
  s.goals.push({ id: 'g', type: 'charge', ex: 'dc', kg: 55, reps: 8, by: add(LUNDI, 70) });
  assert.ok(M.rateFor(s, 'dc', LUNDI) > M.baseRate(s));
});

test('planning : la semaine type est saine, jambes lourdes la veille du volley non', () => {
  const s = etat(), an = M.analyse(s.plan);
  assert.equal(an.notes[0].k, 'ok'); assert.match(an.notes[0].txt, /58\sh/);
  assert.match(an.notes[1].txt, /34\sh entre dimanche et lundi/); assert.ok(an.notes.every(n => n.k === 'ok' || n.k === 'info'));
  assert.equal(M.optimise(s.plan), null);
  const avec = (...ts) => s.plan.map(a => { const i = ['a1', 'a3', 'a5'].indexOf(a.id); return i < 0 ? a : { ...a, type: ts[i] }; });
  const mauvais = avec('fullC', 'fullB', 'fullA');
  assert.ok(M.analyse(mauvais).notes.some(n => n.k === 'dur'));
  // Lourd le dimanche, léger entre les deux volleys : l'appli retrouve cet ordre toute seule.
  for (const p of [mauvais, avec('fullB', 'fullA', 'fullC'), avec('fullA', 'fullC', 'fullB')]) assert.deepEqual(M.optimise(p).filter(a => MUSCU.includes(a.type)).map(a => [a.day, a.type]), [[0, 'fullA'], [2, 'fullB'], [6, 'fullC']]);
});

test('full body : tout le corps à chaque séance, assez de séries sur la semaine', () => {
  const s = etat();
  for (const n of [0, 4, 8]) {
    const d = add(LUNDI, n * 7), v = M.volume(s, d);
    for (const m of ['chest', 'lats', 'delts', 'triceps', 'biceps']) assert.ok(v[m] >= 10, `${m} : ${v[m]}`);
    for (const [m, x] of [['quads', 9], ['hamstrings', 6], ['calves', 7], ['abs', 6]]) assert.ok(v[m] >= x, `${m} : ${v[m]}`);
    for (const t of MUSCU) for (const m of ['chest', 'lats', 'delts', 'triceps', 'biceps', 'quads', 'hamstrings', 'calves'])
      assert.ok(M.buildSession(s, t, d).items.some(i => [...EX[i.ex].mus, ...EX[i.ex].sec].includes(m)), `${m} absent de ${t}`);
  }
});

test('le programme suit la liste demandée : 17 exercices, sans soulevé de terre', () => {
  const liste = ['dc', 'inch', 'lat', 'mils', 'tbas', 'rowm', 'crunchm', 'lext', 'lcurl', 'presse', 'traca', 'dipa', 'sq', 'tbarre', 'mol', 'curlh', 'mart'];
  const slots = MUSCU.flatMap(t => SEANCES[t].slots), prog = new Set(slots.map(x => x.ex));
  for (const id of liste) assert.ok(prog.has(id), id);
  assert.deepEqual([...prog].filter(id => EX[id].kind === 'load' && !liste.includes(id)), ['trip']);
  assert.equal(new Set(slots.map(x => x.id)).size, slots.length);
  for (const e of Object.values(EX)) { assert.ok((e.alt || []).every(a => EX[a] && !EX[a].hors), e.id); if (prog.has(e.id)) assert.ok(!e.hors && e.alt.length, e.id); }
});

test('une seule séance de sauts par jour, en premier, et les jambes de la veille du volley gardent de la réserve', () => {
  for (const t of MUSCU) { const k = SEANCES[t].slots.map(x => EX[x.ex].kind); assert.equal(k[0], 'plyo'); assert.equal(k.filter(x => x === 'plyo').length, 1); }
  const s = etat(), jambes = ['quads', 'hamstrings', 'calves'], series = t => M.buildSession(s, t, LUNDI).items.filter(i => i.kg !== undefined && jambes.includes(EX[i.ex].mus[0])).reduce((a, i) => a + i.sets, 0);
  assert.ok(series('fullB') < series('fullA') && series('fullA') < series('fullC'));
  for (let n = 0; n < 12; n++) for (const t of ['fullA', 'fullB']) for (const i of M.buildSession(s, t, add(LUNDI, n * 7)).items) if (i.kg !== undefined && jambes.includes(EX[i.ex].mus[0])) assert.ok(i.rir >= 2, `${t} S${n + 1} ${i.ex}`);
});

test('machines assistées : moins d’aide, c’est un progrès', () => {
  const s = etat(), ex = EX.traca; M.addManual(s, 'traca', 30, 8, LUNDI);
  assert.ok(Math.abs(M.refOf(s, 'traca').e1 - 57) < 0.01);               // (75 - 30) × (1 + 8/30)
  assert.equal(M.chargeFor(s, ex, 57, 8), 30); assert.ok(M.chargeFor(s, ex, 57, 3) < 30 && M.chargeFor(s, ex, 57, 12) > 30);
  assert.equal(M.cran(ex, 30), 25); assert.equal(M.cran(ex, 30, -1), 35); assert.equal(M.cran(ex, 0), 0); assert.equal(M.kgTxt(ex, 0), 'poids du corps');
  // Douze semaines réussies : l'aide descend, jamais en dessous de zéro.
  const aides = [];
  for (let n = 0; n < 12; n++) { const d = add(LUNDI, n * 7 + 2), b = M.buildSession(s, 'fullB', d), it = b.items.find(i => i.ex === 'traca'); aides.push(it.kg); M.learn(s, it, Array.from({ length: it.sets }, () => ({ kg: it.kg, reps: it.reps, feel: 1 })), d, b.week.deload); }
  assert.ok(aides[10] < aides[0], aides.join()); assert.ok(aides.every(x => x >= 0));
  const r = M.learn(s, { ex: 'traca', kg: 25, reps: 7, rir: 1, e: 60 }, [{ kg: 0, reps: 8, feel: 0 }], add(LUNDI, 90), false);
  assert.equal(r.record, true);
  // Très fort ou très léger : la prescription reste réglable sur la machine.
  for (const [kg, reps] of [[0, 20], [60, 6]]) { const z = etat(); M.addManual(z, 'dipa', kg, reps, LUNDI); const it = M.buildSession(z, 'fullC', add(LUNDI, 7)).items.find(i => i.ex === 'dipa'); assert.ok(it.kg >= 0 && it.kg <= 64 && it.reps >= 6 && it.reps <= 8, JSON.stringify(it)); }
  assert.ok(M.tonnage(s, [{ ex: 'traca', sets: [{ kg: 30, reps: 10 }] }]) === 450);
});

test('estimation : un gros mouvement connu sert à estimer ses voisins', () => {
  const s = etat(), avant = M.refOf(s, 'traca').e1; M.addManual(s, 'tbas', 90, 8, LUNDI);
  assert.ok(M.refOf(s, 'traca').e1 > avant * 1.2 && M.refOf(s, 'traca').est);
  const c = M.refOf(s, 'curlh').e1; M.addManual(s, 'mart', 30, 10, LUNDI); assert.equal(M.refOf(s, 'curlh').e1, c);   // un petit exercice n'estime pas les autres
});

test('remplacer un exercice vaut pour toutes les séances où il est prévu', () => {
  const s = etat(), w = M.weekInfo(s, LUNDI), ids = t => M.buildSession(s, t, LUNDI).items.map(i => i.ex);
  M.remplacer(s, 'lat', 'latp', w);
  for (const t of ['fullA', 'fullC']) assert.ok(ids(t).includes('latp') && !ids(t).includes('lat'));
  M.remplacer(s, 'latp', 'lat', w); assert.deepEqual(s.swaps, {});
});

test('ancien programme : jours, charges et historique conservés', () => {
  const vieux = { v: 1, ready: true, start: LUNDI, profile: { level: 'conf', bw: 80 }, swaps: { a1: 'chestp' }, lifts: { dc: [{ d: LUNDI, kg: 80, reps: 8, rir: 0, raw: 101, e1: 101, src: 'max' }] },
    plan: [{ id: 'a1', type: 'hautA', day: 1, moment: 'matin' }, { id: 'a2', type: 'volley', day: 3, moment: 'soir' }, { id: 'a5', type: 'legs', day: 5, moment: 'matin' }], weeks: { [LUNDI]: [{ id: 'a3', type: 'hautB', day: 4, moment: 'soir' }] },
    logs: [['hautA', 0], ['hautB', 2], ['legs', 6]].map(([type, j]) => ({ id: type, slot: type, type, date: add(LUNDI, j), week: 1, pts: 100 })) };
  const s = hydrate(JSON.parse(JSON.stringify(vieux)));
  assert.deepEqual(s.plan.map(a => [a.type, a.day, a.moment]), [['fullA', 1, 'matin'], ['volley', 3, 'soir'], ['fullC', 5, 'matin']]);
  assert.equal(s.weeks[LUNDI][0].type, 'fullB'); assert.deepEqual(s.swaps, {}); assert.deepEqual(s.lifts, vieux.lifts); assert.deepEqual(s.logs, vieux.logs);
  assert.ok(s.logs.every(l => TYPES[l.type].name)); assert.equal(M.weekStats(s, LUNDI).muscu, true); assert.ok(M.badges(s, LUNDI).includes('first'));
  s.swaps = { fa2: 'chestp' }; assert.deepEqual(hydrate(JSON.parse(JSON.stringify(s))).swaps, { fa2: 'chestp' });   // converti une seule fois
});

test('détente sèche et avec élan : deux suivis séparés', () => {
  const s = etat(); s.jump.log = [{ d: LUNDI, cm: 50, k: 'sec' }, { d: LUNDI, cm: 62, k: 'elan' }, { d: add(LUNDI, 28), cm: 53, k: 'sec' }];
  assert.equal(M.jumpNow(s), 53); assert.equal(M.jumpNow(s, 'elan'), 62); assert.equal(M.jumpPaliers(s, add(LUNDI, 28)).from, 50);
  assert.ok(M.badges(s, LUNDI).includes('jump3'));
});

test('tractions : le poids du corps compte', () => {
  const s = etat(); M.addManual(s, 'trac', 0, 8, LUNDI);
  assert.ok(Math.abs(M.refOf(s, 'trac').e1 - 95) < 0.01);
  assert.equal(M.chargeFor(s, EX.trac, 95, 8), 0);
});

/* ---------- Le mannequin ---------- */
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

test('mouvements : chaque exercice a ses positions et ses conseils', () => {
  assert.deepEqual(Object.keys(GESTES).sort(), Object.keys(EX).sort());
  for (const [id, g] of Object.entries(GESTES)) {
    for (const k of ['i', 'a', 'b', 's']) assert.ok(g[k]?.length > 15, `${id} : texte ${k}`);
    assert.equal(g.t.length, g.p.length, id); assert.ok(g.p[g.ab[0]] && g.p[g.ab[1]], id);
  }
});

test('mannequin : membres de longueur fixe et points atteints, du début à la fin', () => {
  for (const [id, g] of Object.entries(GESTES)) for (let i = 0; i < g.p.length; i++) for (const u of [0, 0.25, 0.5, 0.75]) {
    const vers = (i + 1) % g.p.length; if (g.saut && vers === 0 && u) continue;
    const J = squelette(entre(g.p[i], g.p[vers], u));
    for (const c of ['d', 'g']) {
      const m = J[c], ok = (a, b, l, n) => assert.ok(Math.abs(dist(a, b) - l) < 0.001, `${id} ${i}+${u} ${n} : ${dist(a, b).toFixed(3)}`);
      ok(m.S, m.E, LONG.bras, 'bras'); ok(m.E, m.M, LONG.avant, 'avant-bras'); ok(m.h, m.K, LONG.cuisse, 'cuisse'); ok(m.K, m.c, LONG.tibia, 'tibia');
      assert.ok(m.orteil[1] > -0.03 && m.talon[1] > -0.03 && m.K[1] > 0, `${id} ${i}+${u} : pied ou genou sous le sol`);
    }
    if (!u) assert.ok(J.manque < 0.015, `${id} position ${i} : cible trop loin de ${(J.manque * 100).toFixed(1)} cm`);
  }
});

test('mannequin : aucun membre ne saute d’une position à l’autre', () => {
  for (const [id, g] of Object.entries(GESTES)) for (let i = 0; i < g.p.length; i++) {
    const v = (i + 1) % g.p.length, paires = [[squelette(g.p[i]), squelette(entre(g.p[i], g.p[v], 0))], [squelette(g.p[v]), squelette(entre(g.p[i], g.p[v], 1))]];
    for (const [A, B] of paires) for (const c of ['d', 'g']) for (const k of ['E', 'M', 'K', 'c', 'orteil']) assert.ok(dist(A[c][k], B[c][k]) < 0.005, `${id} ${i} ${c}.${k} : ${dist(A[c][k], B[c][k]).toFixed(3)}`);
  }
});

test('mannequin : les deux positions sont vraiment différentes, et le dessin est valide', () => {
  for (const [id, g] of Object.entries(GESTES)) {
    const [A, B] = g.ab.map(k => squelette(g.p[k])), bouge = Math.max(...['d', 'g'].flatMap(c => ['M', 'K', 'c', 'S', 'orteil'].map(k => dist(A[c][k], B[c][k]))));
    assert.ok(bouge > 0.08, `${id} : ${bouge}`);
    for (const yaw of [g.v, g.v + 90, g.v + 180, g.v + 270]) { const r = image(g, g.p[g.ab[0]], yaw, { mus: EX[id].mus, sec: EX[id].sec }); assert.ok(!/NaN|undefined|Infinity/.test(r.svg), id); assert.ok(r.svg.length < 30000, `${id} : ${r.svg.length}`); }
  }
});

test('mannequin : les arrêts tombent sur la bonne position', () => {
  for (const [id, g] of Object.entries(GESTES)) for (const q of [0, 1]) {
    const { de, vers, u } = instant(g, arret(g, q) + 1e-6), pres = u < 0.01 ? de : u > 0.99 ? vers : -1;
    assert.equal(pres, g.ab[q], `${id} ${q}`);
  }
});
