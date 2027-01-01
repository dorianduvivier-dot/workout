// « Mes charges » : RM théorique de chaque exercice, saisie manuelle, trajectoire sur 12 semaines.
import { S } from './store.js';
import { EX, TYPES, MUSCU, SEANCES } from './data.js';
import { key, add, short, med, diff } from './dates.js';
import * as M from './engine.js';
import { ico } from './art.js';
import { chart } from './chart.js';
import { route, act, go, gear, head, seg, stepper, commit, toast, $, sheet, close } from './ui.js';
import { slotOf, vueMvt, onglets } from './exos.js';
import { checkGoals, goalSheet } from './goals.js';

const { fmt, num } = M;
let tab = null, draft = null;
const r1 = x => Math.round(x * 10) / 10;

route('charges', () => {
  const t = key(), w = M.weekInfo(S, t);
  tab = tab || MUSCU[0];
  const ids = SEANCES[tab].slots.map(sl => M.slotEx(S, sl, w)).filter(id => EX[id].kind === 'load');
  const extra = Object.keys(S.lifts).filter(id => S.lifts[id].length && !MUSCU.some(k => SEANCES[k].slots.some(sl => M.slotEx(S, sl, w) === id)) && SEANCES[tab].slots.some(sl => sl === slotOf(id)));
  const row = id => {
    const ex = EX[id], r = M.refOf(S, id), b = M.baseline(S, id, t), p = M.perfAt(S, ex, r.e1), g = b ? r1(r.e1 - b.e1) : 0;
    return `<li><button class="item" data-a="exo" data-ex="${id}"><span class="grow"><h3>${ex.name}</h3><span class="sm dim">${r.est ? 'Estimation, entre ta vraie charge' : `${M.kgTxt(ex, p.kg)} × ${p.reps} au max`}</span></span><span class="n ${r.est ? 'dim' : ''}">${r.est ? '≈ ' : ''}${fmt(Math.round(M.rmShown(S, ex, r.e1)))} kg<small>${g >= 0.5 ? `RM, +${fmt(g)} ce cycle` : 'RM théorique'}</small></span></button></li>`;
  };
  return {
    tab: 'charges',
    html: `${head('Mes charges', gear)}<section style="padding-top:6px">${seg('ctab', tab, MUSCU.map(k => [k, TYPES[k].court]))}
      <ul class="list" style="margin-top:8px">${ids.map(row).join('')}</ul>${extra.length ? `<h2 style="margin-top:22px">Tes autres exercices</h2><ul class="list">${extra.map(row).join('')}</ul>` : ''}</section>
      <section><div class="panel"><h3>Tu as progressé ?</h3><p class="sm dim" style="margin-top:4px">Touche un exercice et entre ta nouvelle perf, par exemple 60 kg × 8. La RM théorique, les charges des séances et les paliers se recalculent aussitôt.</p></div></section>`,
  };
});

route('exo', id => {
  const ex = EX[id]; if (!ex) return { tab: 'charges', html: head('Exercice inconnu', '', true) };
  if (ex.kind === 'plyo') return vueMvt(id);
  const sl = slotOf(id);
  const t = key(), r = M.refOf(S, id), h = M.hist(S, id), now = M.perfAt(S, ex, r.e1);
  if (!draft || draft.id !== id) draft = { id, kg: now.kg, reps: Math.min(8, now.reps) };
  const pr = M.rmShown(S, ex, M.e1Of(S, ex, draft.kg, draft.reps)), cur = M.rmShown(S, ex, r.e1), dlt = r1(pr - cur);
  const reps = [1, 3, 5, 6, 8, 10], g = M.goalFor(S, id), road = sl ? M.roadmap(S, sl, id, t) : [];
  const mode = road.length && !road[0].mon ? [] : road;
  return {
    tab: 'charges',
    html: `${head(ex.name, '', true)}<section style="padding-top:4px">${onglets(id, 'exo')}<p class="dim" style="margin-top:14px">${ex.eq}${ex.aide ? ', tu notes l’aide' : ex.unit ? `, charge ${ex.unit}` : ''}</p>
      <div class="rmb" style="margin:20px 0 16px"><span class="n">${r.est ? '≈' : ''}${fmt(r1(cur))}</span><span style="padding-bottom:2px"><strong>${ex.aide ? 'kg soulevés, RM théorique' : 'kg, RM théorique'}</strong><br><span class="sm dim">${r.est ? 'estimation de départ, à remplacer' : `d’après ${M.kgTxt(ex, h[h.length - 1].kg)} × ${h[h.length - 1].reps}${h[h.length - 1].rir ? ` avec ${h[h.length - 1].rir} en réserve` : ''}, le ${med(r.date)}`}</span></span></div>
      ${ex.aide ? `<p class="sm dim" style="margin:-4px 0 14px">${M.rmShown(S, ex, r.e1) >= (S.profile.bw || 75) ? 'Ta RM dépasse ton poids : tu peux faire au moins une répétition sans aucune aide.' : `C’est ton poids moins l’aide de la machine. Quand ce chiffre atteindra ${fmt(S.profile.bw || 75)} kg, tu feras ta première répétition sans aide.`} Ci-dessous, l’aide à régler en kg.</p>` : ''}
      <div class="tbl" aria-label="${ex.aide ? 'Aide à régler' : 'Charge maximale'} selon les répétitions">${reps.map(n => `<div><b class="n">${fmt(M.chargeFor(S, ex, r.e1, n))}</b>× ${n}</div>`).join('')}</div></section>
    <section><div class="panel"><h2>Nouvelle perf</h2><p class="sm dim" style="margin:-6px 0 12px">Le maximum de répétitions propres que tu arrives à faire avec cette charge.</p>
      <div class="two kr">${stepper('ckg', 'ckg', fmt(draft.kg), ex.unit ? `kg ${ex.unit}` : 'kg')}${stepper('creps', 'creps', draft.reps, 'répétitions max', 'numeric')}</div>
      <p style="text-align:center;margin:14px 0">RM théorique <strong>${fmt(r1(pr))} kg</strong>${!r.est && dlt ? ` (${dlt > 0 ? '+' : '−'}${fmt(Math.abs(dlt))})` : ''}</p>
      <button class="btn w" data-a="csave" data-ex="${id}">Enregistrer cette perf</button></div></section>
    ${h.length ? `<section><h2>Évolution</h2><svg class="chart" role="img" aria-label="RM théorique au fil du temps"></svg></section>` : ''}
    ${mode.length ? `<section><h2>Objectifs semaine par semaine</h2><ul class="road">${mode.map(x => `<li class="${x.now ? 'now' : x.past ? x.real ? 'past' : 'miss' : ''}">S${x.n}${x.deload ? ', allégée' : x.test ? ', tests' : ''}<b class="n">${x.past ? x.real ? `${fmt(x.real.kg)} × ${x.real.reps}` : 'Pas fait' : `${fmt(x.kg)} × ${x.reps}`}</b>${x.past ? 'fait' : `${x.sets} séries`}</li>`).join('')}</ul>
      <p class="sm dim" style="margin-top:10px">${ex.aide ? 'Chaque case donne l’aide en kg × les répétitions : moins il y a d’aide, plus tu es fort.' : 'Chaque case donne la charge en kg × les répétitions de tes séries de travail.'} Tu gardes presque toujours quelques répétitions en réserve, donc c’est normalement un peu sous ton max.</p></section>` : ''}
    <section><h2>Ton objectif</h2>${g ? `<button class="panel item" data-a="gopen" data-id="${g.id}"><span class="grow"><h3>${M.kgTxt(ex, g.kg)} × ${g.reps}</h3><span class="sm dim">pour le ${med(g.by)}</span></span>${ico('d')}</button>` : `<button class="btn soft w" data-a="cgoal" data-ex="${id}">${ico('but', 's')}Me fixer un objectif</button>`}</section>
    ${h.length ? `<section><h2>Historique</h2><ul class="list">${h.slice().reverse().slice(0, 20).map(x => `<li class="row" style="min-height:54px"><span class="grow">${short(x.d)}<br><span class="sm dim">${x.src === 'max' ? 'perf saisie' : 'en séance'}</span></span><b class="n" style="font-size:19px">${M.kgTxt(ex, x.kg)} × ${x.reps}</b><button class="ib dim" data-a="cdel" data-ex="${id}" data-d="${x.d}" data-src="${x.src}" aria-label="Supprimer la perf du ${short(x.d)}">${ico('bin', 's')}</button></li>`).join('')}</ul></section>` : ''}`,
    after: app => {
      const svg = app.querySelector('.chart'); if (!svg) return;
      const real = h.map(x => ({ d: x.d, v: M.rmShown(S, ex, x.e1) })), rate = M.rateFor(S, id, t), w = M.weekInfo(S, t), end = add(M.mondayOf(S, 12, t), 6), lastD = h[h.length - 1].d;
      const wk = Math.max(0, diff(lastD, end) / 7), plan = wk > 0.5 ? [real[real.length - 1], { d: end, v: M.rmShown(S, ex, r.e1 * Math.pow(1 + rate, Math.min(wk, 12 - (w.pre ? 0 : w.n - 1)))) }] : [];
      chart(svg, real, plan);
    },
  };
});

const change = (f, step, min) => ({ d }, el) => {
  const v = el.tagName === 'INPUT' ? num(el.value) : Math.round((draft[f] + d * step()) * 100) / 100;
  draft[f] = Math.max(min, Math.min(f === 'reps' ? 30 : 999, v ?? draft[f])); commit();
};
act({
  ctab: ({ v }) => { tab = v; commit(); },
  ckg: change('kg', () => EX[draft.id].step, 0),
  creps: (ds, el) => { change('reps', () => 1, 1)(ds, el); draft.reps = Math.round(draft.reps); },
  csave: ({ ex: id }) => {
    const d = key(), old = JSON.stringify(S.lifts[id] || []), e = EX[id];
    M.addManual(S, id, draft.kg, draft.reps, d);
    const done = checkGoals(); commit();
    toast(done.length ? `Objectif atteint : ${done[0]}` : `${M.kgTxt(e, draft.kg)} × ${draft.reps} enregistré`, 'Annuler', () => { S.lifts[id] = JSON.parse(old); commit(); });
  },
  cdel: ({ ex: id, d, src }) => {
    const old = S.lifts[id]; S.lifts[id] = old.filter(x => !(x.d === d && x.src === src)); commit();
    toast('Perf supprimée', 'Annuler', () => { S.lifts[id] = old; commit(); });
  },
  cgoal: ({ ex: id }) => goalSheet({ type: 'charge', ex: id }),
});
