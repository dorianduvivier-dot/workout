// Planning interactif : glisser-déposer, semaine type ou semaine précise, conseils de placement.
import { S } from './store.js';
import { TYPES, MUSCU, MOMENTS, JOURS, MUSCLES, BLOCS, SEMAINE_TYPE } from './data.js';
import { key, add, monday, dow, short } from './dates.js';
import * as M from './engine.js';
import { ico } from './art.js';
import { route, act, go, esc, gear, head, seg, sheet, close, commit, render, toast, refill } from './ui.js';
import { actName, markDone } from './today.js';

let mode = 'sem', mon = null;
const plan = () => mode === 'type' ? S.plan : M.planFor(S, mon);
// Première modification d'une semaine précise : elle prend sa propre copie.
function edit(fn) {
  const before = JSON.stringify([S.plan, S.weeks]);
  if (mode === 'sem' && !S.weeks[mon]) S.weeks[mon] = S.plan.map(a => ({ ...a }));
  const p = mode === 'type' ? S.plan : S.weeks[mon], out = fn(p);
  if (out) { if (mode === 'type') S.plan = out; else S.weeks[mon] = out; }
  commit();
  return () => { [S.plan, S.weeks] = JSON.parse(before); commit(); };
}
function move(id, day) {
  const a = plan().find(x => x.id === id); if (!a || a.day === day) return;
  let txt = `${TYPES[a.type].name} déplacé à ${JOURS[day].toLowerCase()}`;
  const undo = edit(p => {
    const me = p.find(x => x.id === id), other = MUSCU.includes(me.type) && p.find(x => x.id !== id && x.day === day && MUSCU.includes(x.type));
    if (other) { [other.day, me.day] = [me.day, day]; [other.moment, me.moment] = [me.moment, other.moment]; txt = `${TYPES[me.type].name} et ${TYPES[other.type].name} échangés`; } else me.day = day;
  });
  toast(txt, 'Annuler', undo);
}

route('planning', () => {
  const t = key(), cur = monday(t); mon = mon || cur;
  const p = M.sortActs(plan()), w = M.weekInfo(S, mon), an = M.analyse(p), best = M.optimise(p), isType = mode === 'type';
  const ic = { ok: 'ok', info: 'info', dur: 'alerte', non: 'alerte' };
  const rows = JOURS.map((j, i) => {
    const d = add(mon, i), as = p.filter(a => a.day === i);
    return `<li data-day="${i}" class="${!isType && d === t ? 'now' : ''}"><div class="dl">${j.slice(0, 3)}${isType ? '' : `<b class="n">${+d.slice(8)}</b>`}</div><div class="acts">${as.map(a => `<div class="act t-${a.type}" data-id="${a.id}"><button class="main" data-a="pact" data-id="${a.id}"><span class="grow"><strong class="big">${actName(a)}</strong><span class="sm">${MOMENTS[a.moment]}${MUSCU.includes(a.type) ? `, ${M.buildSession(S, a.type, isType ? t : d).minutes} min` : ''}</span></span>${!isType && M.isDone(S, mon, a) ? ico('ok') : ''}</button><span class="grip" data-grip="${a.id}" aria-hidden="true">${ico('grip')}</span></div>`).join('')
      || `<button class="rest" data-a="padd" data-day="${i}" aria-label="Ajouter une activité ${j.toLowerCase()}"><span>Repos</span>${ico('plus')}</button>`}</div></li>`;
  }).join('');
  const vol = Object.entries(M.volume(S, mon)).filter(([m]) => m !== 'forearms' && m !== 'lowerback' && m !== 'cuff').sort((a, b) => b[1] - a[1]), max = Math.max(...vol.map(v => v[1]));
  return {
    tab: 'planning',
    html: `${head('Planning', gear)}<section style="padding-top:6px">${seg('pmode', mode, [['sem', 'Cette semaine'], ['type', 'Semaine type']])}
      ${isType ? '<p class="dim sm" style="padding:14px 0 8px">Ce que tu changes ici s’applique à toutes les semaines.</p>' : `<div class="wk"><button class="ib" data-a="pwk" data-d="-7" aria-label="Semaine précédente">${ico('g')}</button><div><strong>${short(mon)} au ${short(add(mon, 6))}</strong><br><span class="sm dim">${w.pre ? 'Avant le départ' : `Semaine ${w.n} sur 12, ${w.deload ? 'allégée' : w.test ? 'tests' : BLOCS[w.bloc].name.toLowerCase()}`}</span></div><button class="ib" data-a="pwk" data-d="7" aria-label="Semaine suivante">${ico('d')}</button></div>`}
      <ul class="plan">${rows}</ul>
      <p class="sm dim" style="margin-top:6px">Glisse une activité par sa poignée, ou touche-la pour la régler.</p>
      <div class="wrapr" style="margin-top:12px"><button class="btn soft sml" data-a="padd">${ico('plus', 's')}Ajouter</button>${!isType && S.weeks[mon] ? '<button class="btn soft sml" data-a="preset">Revenir à la semaine type</button>' : ''}${isType && JSON.stringify(M.sortActs(S.plan)) !== JSON.stringify(M.sortActs(SEMAINE_TYPE)) ? '<button class="btn soft sml" data-a="porig">Planning d’origine</button>' : ''}</div></section>
    <section><h2>L’avis du coach</h2><div class="panel">${an.notes.length ? an.notes.map(n => `<p class="note ${n.k}">${ico(ic[n.k], 's')}<span>${n.txt}</span></p>`).join('') : '<p>Rien à signaler sur cette semaine.</p>'}
      ${best ? `<button class="btn w" style="margin-top:8px" data-a="popt">Réorganiser les séances</button>` : ''}</div></section>
    <section><div class="between"><h2>Séries par muscle</h2><span class="sm dim">sur la semaine</span></div><div class="vol">${vol.map(([m, v]) => `<span>${MUSCLES[m]}</span><div class="bar"><i style="width:${v / max * 100}%"></i></div><span class="n">${M.fmt(v)}</span>`).join('')}</div>
      <p class="sm dim" style="margin-top:12px">Un muscle qui aide compte pour une demi-série. Le volley ajoute du travail de jambes qui n’est pas compté ici.</p></section>`,
    after: app => dragInit(app),
  };
});

/* Fiche d'une activité */
function actSheet(id) {
  const get = () => plan().find(a => a.id === id);
  sheet(() => actName(get()), () => {
    const a = get(), d = add(mon, a.day), m = MUSCU.includes(a.type), done = mode === 'sem' && M.isDone(S, mon, a), an = M.analyse(plan()).notes.filter(n => n.k === 'dur' || n.k === 'non');
    return `${a.type === 'autre' ? `<label class="f" for="plabel">Nom</label><input class="in" id="plabel" data-c="plabel" data-id="${id}" maxlength="24" value="${esc(a.label || '')}" placeholder="Course, natation, étirements…">` : `<p class="dim">${TYPES[a.type].sub}</p>`}
      <label class="f">Jour</label><div class="seg">${JOURS.map((j, i) => `<button data-a="pday" data-id="${id}" data-v="${i}" aria-pressed="${a.day === i}" aria-label="${j}">${j.slice(0, 2)}</button>`).join('')}</div>
      <label class="f">Moment</label>${seg('pmom', a.moment, Object.entries(MOMENTS), `data-id="${id}"`)}
      ${an.length ? `<div style="margin-top:12px">${an.map(n => `<p class="note ${n.k}">${ico('alerte', 's')}<span>${n.txt}</span></p>`).join('')}</div>` : ''}
      <div style="display:grid;gap:10px;margin-top:20px">${m ? `<button class="btn w" data-a="pvoir" data-type="${a.type}" data-d="${mode === 'type' ? key() : d}" data-id="${id}">Voir la séance</button>` : mode === 'sem' ? `<button class="btn w ${done ? 'soft' : ''}" data-a="pdone" data-id="${id}">${done ? 'Marquer comme non fait' : 'Marquer comme fait'}</button>` : ''}
      <button class="btn line bad w" data-a="pdel" data-id="${id}">Retirer du planning</button></div>`;
  });
}
act({
  pmode: ({ v }) => { mode = v; if (v === 'type') mon = monday(key()); render(); },
  pwk: ({ d }) => { mon = add(mon, +d); render(); },
  pact: ({ id }) => actSheet(id),
  pday: ({ id, v }) => move(id, +v),
  pmom: ({ id, v }) => edit(p => { p.find(a => a.id === id).moment = v; }),
  plabel: ({ id }, el) => edit(p => { p.find(a => a.id === id).label = el.value.trim(); }),
  pvoir: ({ type, d, id }) => { close(); go(`#/seance/${type}/${d}/${id}`); },
  pdone: ({ id }) => {
    const a = plan().find(x => x.id === id), i = S.logs.findIndex(l => l.slot === id && monday(l.date) === mon);
    if (i >= 0) S.logs.splice(i, 1); else markDone(a, add(mon, a.day)); commit();
  },
  pdel: ({ id }) => { const a = plan().find(x => x.id === id); close(); toast(`${actName(a)} retiré`, 'Annuler', edit(p => p.filter(x => x.id !== id))); },
  padd: ({ day }) => sheet('Ajouter', () => `<ul class="list">${Object.entries(TYPES).filter(([, T]) => !T.ancien).map(([k, T]) => `<li><button class="item" data-a="pnew" data-type="${k}" data-day="${day ?? 5}"><span class="dot t-${k}"></span><span class="grow"><h3>${T.long}</h3><span class="sm dim">${T.sub}</span></span>${ico('plus')}</button></li>`).join('')}</ul>`),
  pnew: ({ type, day }) => { const id = 'x' + Date.now().toString(36); edit(p => [...p, { id, type, day: +day, moment: type === 'match' ? 'aprem' : 'soir' }]); actSheet(id); },
  popt: () => { const b = M.optimise(plan()); toast('Séances réorganisées', 'Annuler', edit(() => b)); },
  preset: () => { const old = S.weeks[mon]; delete S.weeks[mon]; commit(); const m = mon; toast('Retour à la semaine type', 'Annuler', () => { S.weeks[m] = old; commit(); }); },
  porig: () => toast('Planning d’origine rétabli', 'Annuler', edit(() => SEMAINE_TYPE.map(a => ({ ...a })))),
});

/* Glisser-déposer au doigt comme à la souris */
function dragInit(app) {
  const ul = app.querySelector('.plan');
  ul.addEventListener('pointerdown', e => {
    const g = e.target.closest('[data-grip]'); if (!g) return;
    e.preventDefault();
    const card = g.closest('.act'), r = card.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top, ghost = card.cloneNode(true);
    ghost.className += ' drag'; ghost.style.width = r.width + 'px'; document.body.append(ghost); card.classList.add('ghost');
    navigator.vibrate?.(15); g.setPointerCapture(e.pointerId);
    let over = null;
    const pos = ev => {
      ghost.style.left = ev.clientX - dx + 'px'; ghost.style.top = ev.clientY - dy + 'px';
      const li = [...ul.children].find(x => { const b = x.getBoundingClientRect(); return ev.clientY >= b.top && ev.clientY < b.bottom; }) || null;
      if (li !== over) { over?.classList.remove('over'); li?.classList.add('over'); over = li; }
      if (ev.clientY < 90) scrollBy(0, -8); else if (ev.clientY > innerHeight - 110) scrollBy(0, 8);
    };
    const end = ev => {
      g.removeEventListener('pointermove', pos); g.removeEventListener('pointerup', end); g.removeEventListener('pointercancel', end);
      ghost.remove(); card.classList.remove('ghost'); over?.classList.remove('over');
      if (ev.type === 'pointerup' && over) move(g.dataset.grip, +over.dataset.day);
    };
    pos(e); g.addEventListener('pointermove', pos); g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
  });
}
