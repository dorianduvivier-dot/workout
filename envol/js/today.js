// Écran « Aujourd'hui » et aperçu d'une séance.
import { S } from './store.js';
import { EX, TYPES, MUSCU, MOMENTS, JOURS, BLOCS } from './data.js';
import { key, add, monday, dow, long } from './dates.js';
import * as M from './engine.js';
import { ball, net, ico, body } from './art.js';
import { route, act, go, esc, gear, head, sheet, commit, toast } from './ui.js';
import { startLive } from './live.js';
import { vignette } from './exos.js';

const { fmt } = M;
export const actName = a => esc(a.type === 'autre' && a.label ? a.label : TYPES[a.type].name);

// « 4 × 7 à 62,5 kg »
export const dose = it => it.kg === undefined ? `${it.sets} × ${it.reps}` : `${it.sets} × ${it.reps}`;
export function itemRow(it, next) {
  const ex = EX[it.ex], bridge = it.ss ? '<span class="ssl" title="Superset"></span>' : '';
  return `<li><button class="item" data-a="mvt" data-ex="${it.ex}">${bridge}${vignette(it.ex)}<span class="grow"><h3>${ex.name}</h3><span class="sm dim">${ex.eq}${it.ss && next?.ss === it.ss ? ', en superset avec le suivant' : ''}</span></span>
  <span class="n">${it.kg === undefined ? dose(it) : `${ex.bw && !it.kg ? 'Poids du corps' : fmt(it.kg) + ' kg'}`}<small>${it.kg === undefined ? 'à fond, sans fatigue' : `${ex.aide && it.kg ? 'd’aide, ' : ''}${dose(it)}${it.est ? ', à caler' : ''}`}</small></span></button></li>`;
}
export const itemList = items => `<ul class="list">${items.map((it, i) => itemRow(it, items[i + 1])).join('')}</ul>`;

function weekLabel(w) { return w.pre ? 'Calibrage avant le départ' : w.deload ? `Semaine ${w.n}, allégée` : w.test ? 'Semaine 12, tests' : `Semaine ${w.n} sur 12`; }

// Prochaine activité de muscu à partir de demain.
function nextMuscu(today) {
  for (let i = 1; i < 15; i++) {
    const d = add(today, i), mon = monday(d), a = M.planFor(S, mon).find(x => x.day === dow(d) && MUSCU.includes(x.type) && !M.isDone(S, mon, x));
    if (a) return { a, d, i };
  }
  return null;
}

route('', () => {
  const t = key(), mon = monday(t), w = M.weekInfo(S, t), st = M.weekStats(S, mon);
  const mine = M.sortActs(st.plan).filter(a => a.day === dow(t)), todo = mine.filter(a => !M.isDone(S, mon, a));
  const rank = a => MUSCU.includes(a.type) ? 0 : 1, cur = todo.slice().sort((a, b) => rank(a) - rank(b))[0];
  const nx = nextMuscu(t), others = todo.filter(a => a !== cur);
  let title, meta, cta = '', show = null, when = '';
  if (S.live) {
    title = TYPES[S.live.type].name; meta = 'Ta séance est en cours.'; cta = `<a class="btn y" href="#/live">${ico('play', 's')}Reprendre la séance</a>`;
  } else if (cur && MUSCU.includes(cur.type)) {
    show = M.buildSession(S, cur.type, t); title = TYPES[cur.type].name;
    meta = `${TYPES[cur.type].sub}. ${MOMENTS[cur.moment]}, environ ${show.minutes} min.`;
    cta = `<button class="btn y" data-a="start" data-type="${cur.type}" data-slot="${cur.id}">${ico('play', 's')}Lancer la séance</button>`;
  } else if (cur) {
    title = actName(cur); meta = cur.type === 'match' ? 'Jour de match. Bois, mange, joue.' : cur.type === 'volley' ? `Entraînement, ${MOMENTS[cur.moment].toLowerCase()}. Pas de muscu, garde tes jambes.` : MOMENTS[cur.moment];
    cta = `<button class="btn y" data-a="fait" data-id="${cur.id}" data-d="${t}">${ico('ok', 's')}C’est fait</button>`;
  } else {
    title = mine.length ? 'Bien joué' : 'Repos';
    meta = mine.length ? 'Tout est fait pour aujourd’hui.' : 'C’est aujourd’hui que le muscle se construit.';
  }
  if (!show && nx) { show = M.buildSession(S, nx.a.type, nx.d, t); when = `${nx.i === 1 ? 'Demain' : JOURS[nx.a.day]} ${MOMENTS[nx.a.moment].toLowerCase()}`; }
  const jp = M.jumpPaliers(S, t), pts = M.points(S), r = M.rang(pts), up = st.total ? st.done / st.total : 0;
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = add(mon, i), as = M.sortActs(st.plan).filter(a => a.day === i);
    return `<button class="day ${d === t ? 'now' : ''}" data-a="jour" aria-label="${long(d)} : ${as.map(actName).join(', ') || 'repos'}">${JOURS[i].slice(0, 3)}<b class="n">${+d.slice(8)}</b><span class="dots">${as.map(a => { const ok = M.isDone(S, mon, a); return `<span class="dot t-${a.type} ${ok ? '' : 'todo'}">${ok ? ico('ok') : ''}</span>`; }).join('')}</span></button>`;
  }).join('');
  return {
    tab: '', bar: '#1B3FD6',
    html: `<div class="hero" style="--up:${up.toFixed(2)}"><div class="row"><span class="grow"><strong>${long(t)}</strong><br><span class="sm">${weekLabel(w)}</span></span>${gear}</div>
      <h1>${title}</h1><p class="meta">${meta}</p>${cta || '<div style="height:92px"></div>'}${ball()}${net()}</div>
    <section><div class="between"><h2>Ta semaine</h2><span class="sm dim">${st.done} sur ${st.total}${st.done ? '' : ', fais décoller le ballon'}</span></div><div class="days">${week}</div>
      ${others.length ? `<p class="sm dim" style="margin-top:10px">Aussi aujourd’hui : ${others.map(actName).join(', ')}.</p>` : ''}</section>
    ${show ? `<section><h2>${when ? `${when} : ${TYPES[show.type].name}` : 'Au programme'}</h2>${itemList(show.items)}
      <p class="sm dim" style="margin-top:10px">${show.why}</p>${when && !S.live ? `<div style="margin-top:12px"><button class="btn soft sml" data-a="start" data-type="${show.type}" data-slot="${nx.a.id}" data-early="1">Faire cette séance maintenant</button></div>` : ''}</section>` : ''}
    <section><h2>${S.jump.kind === 'sec' ? 'Ta détente sèche' : 'Ta détente avec élan'}</h2>${jp ? `<div class="between"><span class="n" style="font-size:44px;line-height:1">${fmt(M.jumpNow(S))} cm</span><span class="sm dim">départ ${fmt(jp.from)} cm, cap ${jp.steps[2].cm} cm</span></div><div class="bar" style="margin-top:10px"><i style="width:${Math.max(3, Math.min(100, (jp.best - jp.from) / (jp.steps[2].cm - jp.from) * 100))}%"></i></div>` : `<p class="dim">Mesure ta détente une fois pour suivre tes progrès.</p>`}
      <div style="margin-top:12px"><button class="btn soft sml" data-a="mesure">${jp ? 'Nouvelle mesure' : 'Mesurer ma détente'}</button></div></section>
    <section><div class="between"><h2>${r.name}</h2><span class="sm dim">${pts} points</span></div><div class="bar"><i style="width:${Math.round(r.pct * 100)}%"></i></div>${r.next ? `<p class="sm dim" style="margin-top:8px">Encore ${r.left} points pour passer « ${r.next} ».</p>` : ''}</section>`,
  };
});

export function markDone(a, d) {
  S.logs.push({ id: 'v' + Date.now().toString(36), slot: a.id, type: a.type, date: d, week: M.weekInfo(S, d).n, pts: 40 });
}
act({
  jour: () => go('#/planning'),
  fait: ({ id, d }) => {
    const a = M.planFor(S, monday(d)).find(x => x.id === id); markDone(a, d); commit();
    toast(`${TYPES[a.type].name} validé, +40 points`, 'Annuler', () => { S.logs.pop(); commit(); });
  },
  start: ({ type, slot }) => startLive(type, slot),
  exo: ({ ex }) => go('#/exo/' + ex),
});

// Aperçu d'une séance : #/seance/fullA/2027-01-04/a1
route('seance', (type, d, slot) => {
  type = TYPES[type]?.ancien || type;
  const b = M.buildSession(S, type, d, key()), w = b.week, T = TYPES[type], sauts = M.sauts(b.items), mus = new Set(), sec = new Set();
  for (const it of b.items) { EX[it.ex].mus.forEach(m => mus.add(m)); EX[it.ex].sec.forEach(m => sec.add(m)); }
  const fait = S.logs.find(l => l.slot === slot && monday(l.date) === monday(d));
  return {
    tab: 'planning',
    html: `${head(T.name, '', true)}<section style="padding-top:4px"><p class="dim">${long(d)}. ${weekLabel(w)}, bloc ${BLOCS[w.bloc].name.toLowerCase()}. Environ ${b.minutes} min${sauts ? `, ${sauts} sauts` : ''}.</p>
      <div style="margin:16px 0">${fait ? `<p class="note ok">${ico('ok')}<span>Séance faite cette semaine.</span></p>` : `<button class="btn w" data-a="start" data-type="${type}" data-slot="${slot || ''}">${ico('play', 's')}Lancer la séance</button>`}</div></section>
    <section style="padding-top:8px">${itemList(b.items)}</section>
    <section><h2>Muscles travaillés</h2>${body([...mus], [...sec])}</section>
    <section><h2>Pourquoi cette séance ce jour-là</h2><p>${b.why}</p></section>
    <section><h2>Échauffement</h2><ul class="cues">${b.warm.map(x => `<li>${ico('ok')}<span>${x}</span></li>`).join('')}</ul></section>`,
  };
});
