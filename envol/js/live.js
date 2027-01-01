// La séance en cours : une série à la fois, minuteur de repos, charge ajustée au ressenti, bilan.
import { S, save, uid } from './store.js';
import { EX, TYPES, MUSCU, BADGES } from './data.js';
import { key, monday } from './dates.js';
import * as M from './engine.js';
import { ball, ico } from './art.js';
import { route, act, go, sheet, close, seg, stepper, render, toast, $, barre } from './ui.js';
import { checkGoals } from './goals.js';
import { fiche, scene, animer, relancer, vignette } from './exos.js';

const { fmt, num } = M;
const load = it => EX[it.ex].kind === 'load';

export function startLive(type, slot) {
  if (S.live) { go('#/live'); return; }
  const today = key(), b = M.buildSession(S, type, today);
  S.live = {
    id: uid(), type, slot: slot || M.planFor(S, monday(today)).find(a => a.type === type)?.id || 'libre-' + type, date: today, t0: Date.now(),
    week: { n: b.week.n, deload: b.week.deload, test: b.week.test }, warm: b.warm, warmOk: [],
    items: b.items.map(it => ({ ...it, done: [], skip: false })), phase: 'warm', cur: null, rest: null, hint: null,
  };
  save(); unlockAudio(); go('#/live');
}

/* ---------- Enchaînement ---------- */
const L = () => S.live;
const steps = () => M.order(L().items);
const isOpen = o => { const it = L().items[o.i]; return !it.skip && it.done.length <= o.k; };
function nextStep() {
  const all = steps(), c = L().cur, at = c ? all.findIndex(o => o.i === c.i && o.k === c.k) : -1;
  return all.slice(at + 1).find(isOpen) || all.find(isOpen) || null;
}
function enter(o) {
  const l = L();
  if (!o) { l.phase = 'fin'; l.cur = null; return; }
  const it = l.items[o.i], prev = it.done[it.done.length - 1];
  l.cur = { i: o.i, k: it.done.length }; l.phase = 'work'; l.hint = null;
  l.draft = { kg: it.kg ?? 0, reps: it.reps, feel: it.test && it.done.length === it.sets - 1 ? 0 : 1 };
  if (load(it) && prev) {
    const ex = EX[it.ex]; l.draft.kg = prev.kg;
    if (!l.week.deload && prev.feel === 2 && prev.reps >= it.reps) { l.draft.kg = M.cran(ex, prev.kg); if (l.draft.kg !== prev.kg) l.hint = `C’était facile : on passe à ${M.kgTxt(ex, l.draft.kg)}.`; }
    else if (prev.feel === 0 && prev.reps < it.reps - 1 && (ex.aide || prev.kg > ex.step)) { l.draft.kg = M.cran(ex, prev.kg, -1); l.hint = `On passe à ${M.kgTxt(ex, l.draft.kg)} pour garder de belles répétitions.`; }
  }
}
function lastTime(id) {
  for (let i = S.logs.length - 1; i >= 0; i--) { const f = S.logs[i].items?.find(x => x.ex === id && x.sets.length); if (f) return f.sets; }
  return null;
}
const serie = x => `${fmt(x.kg)} × ${x.reps}`;

/* ---------- Son, vibration, écran allumé ---------- */
let ac, lock;
function unlockAudio() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { /* pas de son */ } }
function beep() {
  if (S.opt.vibrate) navigator.vibrate?.([180, 90, 180]);
  if (!S.opt.sound || !ac) return;
  [[0, 660], [0.18, 880], [0.36, 1100]].forEach(([t, f]) => {
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(0.0001, ac.currentTime + t); g.gain.exponentialRampToValueAtTime(0.35, ac.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + t + 0.16);
    o.start(ac.currentTime + t); o.stop(ac.currentTime + t + 0.18);
  });
}
async function awake() { try { if (S.live && document.visibilityState === 'visible' && (!lock || lock.released)) lock = await navigator.wakeLock?.request('screen'); } catch { /* non géré */ } }
document.addEventListener('visibilitychange', () => { if (S.live && location.hash === '#/live') { awake(); tick(); } });

const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
let timer;
function tick() {
  const l = L(); if (!l || l.phase !== 'rest') return;
  const left = Math.ceil((l.rest.end - Date.now()) / 1000);
  if (left <= 0) { beep(); enter(l.rest.next); save(); render(); return; }
  const c = $('#count'); if (c) c.textContent = mmss(left);
}

/* ---------- Écrans ---------- */
const vanes = () => `<div class="vanes" aria-hidden="true">${L().items.map((it, i) => Array.from({ length: it.sets }, (_, k) => `<i class="${i && !k ? 'sep' : ''} ${k < it.done.length || it.skip ? 'on' : L().cur && L().cur.i === i && L().cur.k === k ? 'cur' : ''}"></i>`).join('')).join('')}</div>`;
function top(mid) { return `<div class="head"><button class="ib" data-a="lquit" aria-label="Quitter">${ico('x')}</button><span class="mid">${mid}</span><button class="ib" data-a="llist" aria-label="Toute la séance">${ico('liste')}</button></div>${vanes()}`; }
function what(o) {
  const it = L().items[o.i], ex = EX[it.ex], n = `Série ${it.done.length + 1} sur ${it.sets}`;
  return load(it) ? `${n}, ${M.kgTxt(ex, it.done.length ? it.done[it.done.length - 1].kg : it.kg)} × ${it.reps}` : `${n}, ${it.reps} répétitions`;
}

route('live', () => {
  const l = L(); clearInterval(timer);
  if (!l) { setTimeout(() => go('#/')); return { full: true, html: '' }; }
  awake();
  if (l.phase === 'warm') {
    const main = l.items.find(load), up = main ? M.ramp(main.kg, EX[main.ex]) : [];
    const todo = [...l.warm, ...up.map((r, i) => `${EX[main.ex].name} : ${fmt(r.kg)} kg × ${r.reps}${i === 0 ? ' (montée en charge, à faire juste avant ta première série lourde)' : ''}`)];
    return { full: true, bar: '#1B3FD6', html: `<div class="live">${top('Échauffement')}<h1>Chauffe-toi 8 minutes</h1><p class="dim">Coche au fur et à mesure.</p>
      <ul class="ticks" style="margin-top:12px">${todo.map((t, i) => `<li><button data-a="lwarm" data-i="${i}" aria-pressed="${l.warmOk.includes(i)}"><span class="tk">${ico('ok', 's')}</span><span>${t}</span></button></li>`).join('')}</ul>
      <div class="foot"><button class="btn y xl" data-a="lgo">C’est parti</button></div></div>` };
  }
  if (l.phase === 'rest') {
    timer = setInterval(tick, 250);
    const o = l.rest.next, it = l.items[o.i], ex = EX[it.ex], same = o.i === l.rest.from;
    return { full: true, bar: '#FFD60A', html: `<div class="live pause">${top('Récupération')}<div class="count n" id="count" role="timer">${mmss(Math.max(0, Math.ceil((l.rest.end - Date.now()) / 1000)))}</div>
      <div class="row" style="justify-content:center;margin-bottom:auto"><button class="btn soft" data-a="lrest" data-d="-15">−15 s</button><button class="btn soft" data-a="lrest" data-d="15">+15 s</button></div>
      <div class="foot"><div class="box"><p class="sm">${same ? 'Ensuite' : l.rest.len <= 15 ? 'Superset : change de poste' : 'Prochain exercice'}</p><h2 style="margin:2px 0">${ex.name}</h2><p>${what(o)}</p></div>
      <button class="btn y xl" data-a="lskiprest">Je suis en place</button></div></div>` };
  }
  if (l.phase === 'fin') return bilan(l);

  const it = l.items[l.cur.i], ex = EX[it.ex], d = l.draft, prev = lastTime(it.ex), test = it.test && l.cur.k === it.sets - 1;
  return { full: true, bar: '#1B3FD6', html: `<div class="live">${top(`Série ${l.cur.k + 1} sur ${it.sets}${it.ss ? ', superset' : ''}`)}
    <h1>${ex.name}</h1><p class="dim">${ex.eq}${load(it) ? `. Repos ${mmss(it.rest)}` : ''}</p>
    <div class="goal n">${load(it) ? `${ex.bw && !d.kg ? '' : `${fmt(d.kg)}<small>kg${ex.aide ? ' d’aide' : ''} ×</small>`}${test ? 'max' : it.reps}${ex.bw && !d.kg ? '<small>répétitions</small>' : ''}` : `${it.reps}<small>${ex.id !== 'pogo' && ex.id !== 'corde' ? 'sauts' : 'répétitions'}</small>`}</div>
    <p>${load(it) ? test ? 'Série test : autant de répétitions propres que possible. Fais-toi assurer.' : it.est && !it.done.length ? `Première fois : trouve ${ex.aide ? 'l’aide' : 'la charge'} qui te laisse ${it.rir || 'zéro'} répétition${it.rir > 1 ? 's' : ''} en réserve.` : it.doux && it.rir ? `Jambes légères avant le volley : garde ${it.rir} répétition${it.rir > 1 ? 's' : ''} en réserve.` : it.rir ? `Arrête-toi avec ${it.rir} répétition${it.rir > 1 ? 's' : ''} en réserve.` : 'Va jusqu’à la dernière répétition propre.' : 'Chaque répétition à pleine vitesse.'}</p>${load(it) ? '' : `<ul class="cues" style="margin-top:10px;--good:currentColor">${ex.cues.map(c => `<li>${ico('ok')}<span>${c}</span></li>`).join('')}</ul>`}
    ${l.hint ? `<p class="hint" style="margin-top:10px">${ico('haut', 's')}<span>${l.hint}</span></p>` : prev && load(it) ? `<p class="dim sm" style="margin-top:8px">Dernière fois : ${prev.map(serie).join(', ')}</p>` : ''}
    <div class="wrapr" style="margin-top:14px"><button class="chip" data-a="ltech">${ico('info', 's')}Technique</button><button class="chip" data-a="lswap">${ico('swap', 's')}Remplacer</button></div>
    <div class="place"><button data-a="ltech" aria-label="Voir le mouvement en grand">${scene(it.ex, true)}</button></div>
    <div class="foot">${load(it) ? `<div class="box"><div class="two kr">${stepper('lkg', 'lkg', fmt(d.kg), ex.unit ? `kg ${ex.unit}` : 'kg')}${stepper('lreps', 'lreps', d.reps, 'répétitions', 'numeric')}</div>
      <div style="margin-top:12px">${seg('lfeel', d.feel, [[2, 'Facile'], [1, 'Comme prévu'], [0, 'À fond']])}</div></div>` : ''}
    <button class="btn y xl" data-a="lok">${ico('ok')}Série validée</button></div></div>`, after: () => animer(true) };
});

function totals(l) {
  const items = l.items.map(it => ({ ex: it.ex, sets: it.done })).filter(x => x.sets.length);
  return { items, ton: Math.round(M.tonnage(S, items)), n: items.reduce((a, x) => a + x.sets.length, 0), min: Math.max(1, Math.round(((l.tEnd || Date.now()) - l.t0) / 60000)) };
}
function bilan(l) {
  if (!l.out) finish(l);
  const t = totals(l), o = l.out;
  return { full: true, bar: '#1B3FD6', html: `<div class="live fin">${ball()}<h1>${o.prs.length ? 'Record battu' : 'Séance pliée'}</h1><p class="dim">${TYPES[l.type].name}, semaine ${l.week.n}. +${o.pts} points.</p>
    <div class="kpi"><div><b class="n">${t.min} min</b>durée</div><div><b class="n">${t.n}</b>séries</div><div><b class="n">${t.ton >= 1000 ? fmt(Math.round(t.ton / 100) / 10) + ' t' : t.ton + ' kg'}</b>soulevés</div></div>
    ${o.badges.length ? `<div class="box" style="margin-bottom:12px"><p class="sm">Badge débloqué</p><h2 style="margin:0">${o.badges.map(b => BADGES.find(x => x.id === b).name).join(', ')}</h2></div>` : ''}
    ${o.goals.length ? `<div class="box" style="margin-bottom:12px"><p class="sm">Objectif atteint</p><h2 style="margin:0">${o.goals.join(', ')}</h2></div>` : ''}
    ${o.moves.length ? `<div class="box" style="text-align:start"><h3>Tes RM théoriques</h3><ul class="ticks">${o.moves.map(m => `<li class="row" style="min-height:46px"><span class="grow">${EX[m.ex].name}</span>${m.record ? '<span class="tag y">Record</span>' : ''}<b class="n" style="font-size:20px">${fmt(Math.round(m.to))} kg</b><span class="sm" style="width:54px;text-align:end">${!m.from ? 'calé' : Math.abs(m.to - m.from) < 0.05 ? 'stable' : (m.to > m.from ? '+' : '−') + fmt(Math.round(Math.abs(m.to - m.from) * 10) / 10)}</span></li>`).join('')}</ul></div><p class="sm dim" style="margin-top:12px">Les charges de la semaine prochaine sont déjà recalculées.</p>` : ''}
    <div class="foot"><button class="btn y xl" data-a="lend">Terminer</button></div></div>` };
}
function finish(l) {
  l.tEnd = Date.now();
  const t = totals(l), moves = [], prs = [], before = new Set(M.badges(S, key()));
  for (const it of l.items) {
    if (!load(it) || !it.done.length) continue;
    const r = M.learn(S, it, it.done, l.date, l.week.deload); if (!r) continue;
    if (r.record) prs.push(it.ex);
    moves.push({ ex: it.ex, main: it.main, from: r.avant && M.rmShown(S, EX[it.ex], r.avant), to: M.rmShown(S, EX[it.ex], r.apres), record: r.record });
  }
  const pts = t.n ? t.n * 10 + 50 + prs.length * 60 : 0;
  if (t.n) S.logs.push({ id: l.id, slot: l.slot, type: l.type, date: l.date, week: l.week.n, min: t.min, items: t.items, prs, ton: t.ton, pts });
  const goals = checkGoals(), now = M.badges(S, key());
  l.out = { moves, prs, pts, goals, badges: now.filter(b => !before.has(b)) };
  for (const b of l.out.badges) S.badges[b] = key();
  save();
}

/* ---------- Actions ---------- */
const redo = () => { save(); render(); };
function changeDraft(f, step, min) {
  return ({ d }, el) => {
    const l = L(); if (!l?.draft) return;
    const v = el.tagName === 'INPUT' ? num(el.value) : Math.round(((l.draft[f]) + d * step()) * 100) / 100;
    l.draft[f] = Math.max(min, Math.min(999, v ?? l.draft[f])); redo();
  };
}
const curEx = () => EX[L().items[L().cur.i].ex];
act({
  lwarm: ({ i }) => { const w = L().warmOk; i = +i; w.includes(i) ? w.splice(w.indexOf(i), 1) : w.push(i); redo(); },
  lgo: () => { unlockAudio(); enter(nextStep()); redo(); },
  lkg: changeDraft('kg', () => curEx().step, 0),
  lreps: changeDraft('reps', () => 1, 0),
  lfeel: ({ v }) => { L().draft.feel = +v; redo(); },
  lok: () => {
    unlockAudio();
    const l = L(), c = l.cur, it = l.items[c.i], rest = steps().find(o => o.i === c.i && o.k === c.k)?.rest ?? it.rest;
    it.done.push(load(it) ? { kg: l.draft.kg, reps: Math.round(l.draft.reps), feel: l.draft.feel } : { reps: it.reps });
    const nx = nextStep();
    if (!nx) enter(null);
    else { l.phase = 'rest'; l.rest = { end: Date.now() + rest * 1000, len: rest, next: nx, from: c.i }; l.cur = c; }
    navigator.vibrate?.(30); redo();
  },
  lrest: ({ d }) => { L().rest.end += d * 1000; save(); tick(); },
  lskiprest: () => { enter(L().rest.next); redo(); },
  ltech: () => { const ex = curEx(); relancer(ex.id); sheet(ex.name, () => fiche(ex), () => animer()); },
  lswap: () => {
    const it = L().items[L().cur.i], ids = [...new Set([...(EX[it.ex].alt || []), ...Object.keys(EX).filter(k => EX[k].alt?.includes(it.ex))])].filter(k => !EX[k].hors);
    sheet('Remplacer par', () => `<p class="dim" style="margin-bottom:8px">La charge est recalculée pour l’exercice choisi.</p><ul class="list">${ids.map(id => `<li><button class="item" data-a="ldoswap" data-ex="${id}">${vignette(id)}<span class="grow"><h3>${EX[id].name}</h3><span class="sm dim">${EX[id].eq}</span></span>${ico('d')}</button></li>`).join('')}</ul>
      <button class="switch" data-a="lkeep" role="switch" aria-checked="false"><span>Garder ce choix pour les prochaines séances</span><span class="sw"></span></button>`);
  },
  lkeep: (_, el) => el.setAttribute('aria-checked', String(el.getAttribute('aria-checked') !== 'true')),
  ldoswap: ({ ex: id }) => {
    const l = L(), it = l.items[l.cur.i], keep = $('[data-a=lkeep]')?.getAttribute('aria-checked') === 'true';
    if (keep) M.remplacer(S, it.ex, id, M.weekInfo(S, l.date));
    swapItem(l, l.cur.i, id); close(); enter(nextOpenFrom(id)); redo(); toast(`${EX[id].name}, c’est noté`);
  },
  llist: () => sheet('Ta séance', () => `<ul class="list">${L().items.map((it, i) => `<li><button class="item" data-a="ljump" data-i="${i}" ${it.done.length >= it.sets ? 'disabled' : ''}><span class="dot t-${L().type} ${it.done.length >= it.sets || it.skip ? '' : 'todo'}">${it.done.length >= it.sets ? ico('ok') : ''}</span><span class="grow"><h3>${EX[it.ex].name}</h3><span class="sm dim">${it.skip ? 'Passé' : it.done.length ? it.done.map(x => x.kg === undefined ? x.reps : serie(x)).join(', ') : 'À faire'}</span></span><span class="n">${it.done.length}/${it.sets}</span></button></li>`).join('')}</ul>
    <div class="wrapr" style="margin-top:10px">${L().cur && L().phase === 'work' ? `<button class="btn soft sml" data-a="lskip">Passer cet exercice</button>` : ''}${L().items.some(i => i.done.length) ? '<button class="btn soft sml" data-a="lundo">Annuler la dernière série</button>' : ''}<button class="btn soft sml" data-a="lstop">Terminer maintenant</button></div>`),
  ljump: ({ i }) => { const it = L().items[+i]; it.skip = false; close(); enter({ i: +i, k: it.done.length }); redo(); },
  lskip: () => { L().items[L().cur.i].skip = true; close(); enter(nextStep()); redo(); },
  lundo: () => {
    const l = L(), c = l.cur && l.phase === 'rest' ? l.cur.i : [...l.items.keys()].reverse().find(i => l.items[i].done.length);
    const i = l.items[c]?.done.length ? c : [...l.items.keys()].reverse().find(k => l.items[k].done.length);
    l.items[i].done.pop(); close(); enter({ i, k: l.items[i].done.length }); redo();
  },
  lstop: () => { close(); if (L().items.some(i => i.done.length)) { enter(null); redo(); } else { S.live = null; save(); go('#/'); } },
  lquit: () => {
    if (L().phase === 'fin') { S.live = null; save(); go('#/'); return; }
    sheet('Quitter la séance ?', () => `<p class="dim">Tes séries sont gardées : tu peux reprendre là où tu en es.</p><div style="display:grid;gap:10px;margin-top:16px"><button class="btn w" data-a="lpause">Mettre en pause</button>${L().items.some(i => i.done.length) ? '<button class="btn soft w" data-a="lstop">Terminer et enregistrer</button>' : ''}<button class="btn line bad w" data-a="lkill">Abandonner sans enregistrer</button></div>`);
  },
  lpause: () => { close(); go('#/'); },
  lkill: () => { S.live = null; save(); close(); go('#/'); },
  lend: () => { S.live = null; save(); lock?.release?.().catch(() => {}); go('#/'); },
});
function nextOpenFrom(id) { const i = L().items.findIndex(it => it.ex === id && it.done.length < it.sets); return { i, k: L().items[i].done.length }; }
// Remplace l'exercice i ; les séries déjà faites restent dans la séance sous l'ancien nom.
function swapItem(l, i, id) {
  const it = l.items[i], w = M.weekInfo(S, l.date), ex = EX[id], left = it.sets - it.done.length;
  const base = { slot: it.slot, ex: id, ss: it.ss, main: it.main, doux: it.doux, rest: it.rest, sets: left, done: [], skip: false };
  const neu = ex.kind === 'plyo' ? { ...base, reps: it.reps } : { ...base, rir: it.rir, test: it.test, ...M.target(S, id, { reps: Math.min(ex.range[1], Math.max(ex.range[0], it.reps)), rir: it.rir }, w, l.date) };
  if (it.done.length) { it.sets = it.done.length; it.ss = null; l.items.splice(i + 1, 0, neu); } else l.items[i] = neu;
}
