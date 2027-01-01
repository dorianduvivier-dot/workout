// Objectifs : détente, paliers des mouvements principaux, objectifs perso, badges, historique.
import { S, uid } from './store.js';
import { EX, TYPES, MUSCU, SEANCES, BADGES, MOMENTS } from './data.js';
import { key, add, short, med, diff } from './dates.js';
import * as M from './engine.js';
import { ico, ball } from './art.js';
import { route, act, go, esc, gear, head, seg, stepper, sheet, close, commit, toast, refill, $ } from './ui.js';

const { fmt, num } = M;
const DET = { sec: 'Détente sèche', elan: 'Détente avec élan' };
const kinds = extra => seg('jkind', S.jump.kind, [['sec', 'Sèche'], ['elan', 'Avec élan']], extra);

// Valide automatiquement les objectifs atteints ; renvoie leurs noms.
export function checkGoals() {
  const out = [];
  for (const g of S.goals) {
    if (g.done) continue;
    if (g.type === 'charge' && M.hist(S, g.ex).some(x => x.d >= g.from && M.aussiDur(EX[g.ex], x.kg, g.kg) && x.reps >= g.reps)) { g.done = key(); out.push(goalName(g)); }
    if (g.type === 'detente' && M.jumps(S, g.k).some(x => x.d >= g.from && x.cm >= g.cm)) { g.done = key(); out.push(goalName(g)); }
  }
  return out;
}
export const goalName = g => g.type === 'charge' ? `${EX[g.ex].name} ${M.kgTxt(EX[g.ex], g.kg)} × ${g.reps}` : g.type === 'detente' ? `${DET[g.k]} ${fmt(g.cm)} cm` : g.txt;

/* ---------- Filet à l'échelle ---------- */
function netView() {
  const j = S.jump, now = M.jumpNow(S), net = j.net, reach = j.reach;
  const touch = reach && now ? reach + now : null, lo = Math.min(net - 45, 205), hi = Math.max(net + 75, touch ? touch + 42 : 0), H = 250, y = v => 14 + (hi - v) / (hi - lo) * (H - 20);
  let mesh = ''; for (let x = 0; x <= 360; x += 18) mesh += `M${x} ${y(net)}V${y(net - 100)}`; for (let c = 10; c < 100; c += 10) mesh += `M0 ${y(net - c)}H360`;
  const scale = []; for (let c = Math.ceil(lo / 20) * 20; c <= hi; c += 20) scale.push(c);
  return `<svg viewBox="0 0 360 ${H}" role="img" aria-label="${touch ? `Tu touches à ${fmt(touch / 100)} m, filet à ${fmt(net / 100)} m` : `Filet à ${fmt(net / 100)} m`}"><defs><clipPath id="nv"><rect width="360" height="${H}"/></clipPath></defs><g clip-path="url(#nv)">
    <path d="${mesh}" stroke="#fff" stroke-opacity=".4" stroke-width="1.4"/><rect y="${y(net)}" width="360" height="${Math.max(7, y(net - 7) - y(net))}" fill="#fff"/><text x="12" y="${y(net) - 8}">Filet, ${fmt(net / 100)} m</text>
    ${Array.from({ length: 8 }, (_, i) => `<rect x="334" y="${y(net + 10 * (i + 1))}" width="6" height="${y(0) - y(10)}" fill="${i % 2 ? '#fff' : '#E5392B'}"/>`).join('')}
    ${touch ? `<svg x="150" y="${y(touch) - 66}" width="66" height="66" viewBox="0 0 100 100" overflow="visible">${ball().replace('class="ball "', 'width="100" height="100"')}</svg>
      <line x1="150" x2="326" y1="${y(touch)}" y2="${y(touch)}" stroke="#FFD60A" stroke-width="4"/><text x="226" y="${y(touch) - 30}" style="font-size:29px;font-weight:800;font-stretch:72%;fill:#FFD60A">${fmt(touch / 100)} m</text><text x="226" y="${y(touch) - 11}">ta touche</text>` : ''}</g></svg>`;
}

const ladder = (start, steps) => { const nx = steps.findIndex(s => !s.ok); return `<div class="ladder"><div class="ok">Départ<b class="n">${start}</b></div>${steps.map((s, i) => `<div class="${s.ok ? 'ok' : i === nx ? 'next' : ''}">${s.lab}<b class="n">${s.txt}</b></div>`).join('')}</div>`; };

// Étapes intermédiaires d'un objectif de charge perso : un tiers, deux tiers, arrivée.
function etapes(g) {
  const ex = EX[g.ex], a = g.e0, b = M.e1Of(S, ex, g.kg, g.reps), days = diff(g.from, g.by), now = Math.max(...M.hist(S, g.ex).map(x => x.e1), 0);
  return [1 / 3, 2 / 3, 1].map(f => { const e = a * Math.pow(b / a, f), p = f === 1 ? g : M.perfAt(S, ex, e); return { lab: short(add(g.from, Math.round(days * f))), txt: `${fmt(p.kg)} × ${p.reps}`, ok: f === 1 ? !!g.done : now >= e * 0.999 }; });
}

route('objectifs', () => {
  const t = key(), w = M.weekInfo(S, t), jp = M.jumpPaliers(S, t), got = new Set(M.badges(S, t)), now = M.jumpNow(S), r = M.rang(M.points(S));
  const mains = [...new Set(MUSCU.flatMap(k => SEANCES[k].slots.filter(s => s.main).map(s => M.slotEx(S, s, w))))];
  const open = S.goals.filter(g => !g.done), done = S.goals.filter(g => g.done), st = M.streak(S, t);
  const logs = S.logs.slice().sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 15);
  return {
    tab: 'objectifs',
    html: `${head('Objectifs', gear)}
    <div class="jump"><div class="between"><h2>${DET[S.jump.kind]}</h2>${now ? `<strong class="n" style="font-size:25px">${fmt(now)} cm</strong>` : ''}</div><div class="onblue">${kinds()}</div>${netView()}
      ${jp ? `<div style="--field2:#ffffff3d;--dim:#D6DFFF;--ink:#fff;--good:#fff">${ladder(`${fmt(jp.from)} cm`, jp.steps.map(s => ({ ...s, lab: `Semaine ${s.n}`, txt: `${s.cm} cm` })))}</div>` : '<p>Mesure ta hauteur de touche : tu verras ta main par rapport au filet, et tes paliers à 4, 8 et 12 semaines.</p>'}
      <button class="btn y w" style="margin-top:16px" data-a="mesure">${jp ? 'Nouvelle mesure' : 'Mesurer ma détente'}</button></div>
    <section><div class="between"><h2>Tes objectifs</h2></div>${open.length ? open.map(g => {
      const left = diff(t, g.by);
      return `<button class="panel" style="display:block;width:100%;margin-bottom:10px" data-a="gopen" data-id="${g.id}"><span class="between"><h3>${esc(goalName(g))}</h3><span class="sm dim" style="white-space:nowrap">${left >= 0 ? `${left} j` : 'date passée'}</span></span>${g.type === 'charge' ? ladder(`${fmt(g.p0.kg)} × ${g.p0.reps}`, etapes(g)) : g.type === 'detente' && M.jumpNow(S, g.k) ? `<div class="bar" style="margin-top:10px"><i style="width:${Math.max(3, Math.min(100, (M.jumpNow(S, g.k) - g.cm0) / Math.max(1, g.cm - g.cm0) * 100))}%"></i></div>` : ''}</button>`;
    }).join('') : '<p class="dim" style="margin-bottom:12px">Une charge, une hauteur, une habitude : fixe-toi un cap et l’appli adapte les charges pour y arriver.</p>'}
      <button class="btn w" data-a="gnew">${ico('plus', 's')}Me fixer un objectif</button>
      ${done.length ? `<ul class="list" style="margin-top:12px">${done.map(g => `<li class="row" style="min-height:48px">${ico('ok', 's')}<span class="grow">${esc(goalName(g))}</span><span class="sm dim">${short(g.done)}</span></li>`).join('')}</ul>` : ''}</section>
    <section><h2>Paliers du cycle</h2><p class="dim" style="margin-bottom:4px">Ce que tu devrais réussir au maximum à la fin de chaque bloc.</p>
      ${mains.map(id => { const p = M.paliers(S, id, t); return `<button style="display:block;width:100%;padding:14px 0;border-bottom:1px solid var(--line)" data-a="exo" data-ex="${id}"><span class="between"><h3>${EX[id].name}${EX[id].aide ? '<br><span class="sm dim" style="font-weight:400">en kg d’aide, à faire baisser</span>' : ''}</h3><span class="sm dim" style="white-space:nowrap">${p.est ? 'départ estimé' : `aujourd’hui ${fmt(p.now.kg)} × ${p.now.reps}`}</span></span>${ladder(`${fmt(p.start.kg)} × ${p.start.reps}`, p.steps.map(s => ({ ...s, lab: `Semaine ${s.n}`, txt: `${fmt(s.kg)} × ${s.reps}` })))}</button>`; }).join('')}</section>
    <section><div class="between"><h2>Badges</h2><span class="sm dim">${got.size} sur ${BADGES.length}</span></div><ul class="bdg">${BADGES.map(b => `<li class="${got.has(b.id) ? 'on' : ''}">${ball()}<b>${b.name}</b>${b.txt}</li>`).join('')}</ul>
      <p class="dim" style="margin-top:12px">${st ? `${st} semaine${st > 1 ? 's' : ''} d’affilée avec tes trois séances. ` : ''}Niveau « ${r.name} »${r.next ? `, prochain : « ${r.next} »` : ''}.</p></section>
    ${logs.length ? `<section><h2>Dernières activités</h2><ul class="list">${logs.map(l => `<li><button class="item" data-a="hlog" data-id="${l.id}"><span class="dot t-${l.type}">${ico('ok')}</span><span class="grow"><h3>${TYPES[l.type].name}</h3><span class="sm dim">${short(l.date)}${l.min ? `, ${l.min} min` : ''}</span></span>${l.prs?.length ? `<span class="tag y">${l.prs.length} record${l.prs.length > 1 ? 's' : ''}</span>` : ''}${ico('d', 's')}</button></li>`).join('')}</ul></section>` : ''}`,
  };
});

/* ---------- Mesure de détente ---------- */
let mz = null;
function jumpSheet() {
  mz = { reach: S.jump.reach ?? 225, touch: Math.round((S.jump.reach ?? 225) + (M.jumpNow(S) ?? 50)) };
  sheet('Mesurer ta détente', () => {
    const sec = S.jump.kind === 'sec', log = M.jumps(S);
    const cm = Math.round((mz.touch - mz.reach) * 10) / 10;
    return `${kinds()}<ol class="cues" style="margin-top:10px"><li><b>1</b><span>Debout contre un mur, pieds à plat, lève le bras au plus haut : c’est ton allonge.</span></li><li><b>2</b><span>${sec ? 'Sans aucun pas d’élan : flexion rapide, lance les bras, touche le plus haut possible.' : 'Prends ton élan de smash et touche le plus haut possible.'} Un peu de magnésie aide à voir la marque.</span></li><li><b>3</b><span>Garde le meilleur de 3 essais, toujours au même moment : juste après l’échauffement du full body C.</span></li></ol>
      <div class="two" style="margin-top:14px">${stepper('mreach', 'mreach', fmt(mz.reach), 'allonge, en cm')}${stepper('mtouch', 'mtouch', fmt(mz.touch), 'touche, en cm')}</div>
      <p style="text-align:center;margin:18px 0 6px">Détente<br><strong class="n" style="font-size:54px;line-height:1">${cm > 0 ? fmt(cm) : '–'} cm</strong></p>
      <label class="f">Hauteur de ton filet</label>${seg('mnet', S.jump.net, [[224, '2,24 m'], [235, '2,35 m'], [243, '2,43 m']])}
      <button class="btn w" style="margin-top:18px" data-a="msave" ${cm > 0 && cm < 150 ? '' : 'disabled'}>Enregistrer</button>
      ${log.length ? `<h3 style="margin-top:22px">Mesures</h3><ul class="list">${log.slice().reverse().map(x => `<li class="row" style="min-height:50px"><span class="grow">${short(x.d)}</span><b class="n" style="font-size:19px">${fmt(x.cm)} cm</b><button class="ib dim" data-a="mdel" data-d="${x.d}" aria-label="Supprimer la mesure du ${short(x.d)}">${ico('bin', 's')}</button></li>`).join('')}</ul>` : ''}`;
  });
}
const mstep = f => ({ d }, el) => { const v = el.tagName === 'INPUT' ? num(el.value) : mz[f] + +d; mz[f] = Math.max(100, Math.min(420, v ?? mz[f])); refill(); };

/* ---------- Objectif perso ---------- */
let gz = null;
export function goalSheet(init = {}) {
  const t = key(), def = init.ex || 'dc', p = M.paliers(S, def, t).steps[2], w = M.weekInfo(S, t);
  const fins = [4, 8, 12].filter(n => w.pre || n >= w.n).map(n => [add(M.mondayOf(S, n, t), 6), `Fin S${n}`]);
  gz = { type: 'charge', ex: def, kg: p.kg, reps: p.reps, cm: (M.jumpNow(S) ?? 50) + 4, txt: '', by: fins[fins.length - 1][0], ...init };
  sheet('Nouvel objectif', () => {
    const v = gz.type === 'charge' ? M.verdict(S, gz.ex, gz.kg, gz.reps, gz.by, t) : null, r = gz.type === 'charge' && M.refOf(S, gz.ex);
    const opts = MUSCU.map(k => `<optgroup label="${TYPES[k].name}">${[...new Set(SEANCES[k].slots.flatMap(s => Array.isArray(s.ex) ? [] : [s.ex, ...(EX[s.ex].alt || [])]))].filter(id => EX[id].kind === 'load' && !EX[id].hors).map(id => `<option value="${id}" ${id === gz.ex ? 'selected' : ''}>${EX[id].name}</option>`).join('')}</optgroup>`).join('');
    return `${seg('gtype', gz.type, [['charge', 'Charge'], ['detente', 'Détente'], ['libre', 'Libre']])}
      ${gz.type === 'charge' ? `<label class="f" for="gex">Exercice</label><select class="in" id="gex" data-c="gex">${opts}</select><div class="two kr" style="margin-top:16px">${stepper('gkg', 'gkg', fmt(gz.kg), EX[gz.ex].unit ? `kg ${EX[gz.ex].unit}` : 'kg')}${stepper('greps', 'greps', gz.reps, 'répétitions', 'numeric')}</div>` : ''}
      ${gz.type === 'detente' ? `<div style="max-width:220px;margin:18px auto 0">${stepper('gcm', 'gcm', fmt(gz.cm), `cm, ${DET[S.jump.kind].toLowerCase()}`)}</div>` : ''}
      ${gz.type === 'libre' ? `<label class="f" for="gtxt">Ton objectif</label><input class="in" id="gtxt" data-i="gtxt" maxlength="60" value="${esc(gz.txt)}" placeholder="10 tractions d’affilée, dormir 8 h…">` : ''}
      <label class="f" for="gby">Pour quand</label><div class="wrapr">${fins.map(([d, l]) => `<button class="chip" data-a="gfin" data-v="${d}" aria-pressed="${gz.by === d}">${l}</button>`).join('')}</div><input class="in" id="gby" type="date" style="margin-top:8px" data-c="gby" min="${t}" value="${gz.by}">
      ${v ? `<p class="note ${v.k === 'non' ? 'non' : v.k === 'dur' ? 'dur' : 'ok'}" style="margin-top:10px">${ico(v.k === 'non' || v.k === 'dur' ? 'alerte' : 'ok', 's')}<span>${v.txt}${r.est ? ' C’est une estimation tant que tu n’as pas entré ta vraie charge.' : ''}</span></p>` : ''}
      <button class="btn w" style="margin-top:14px" id="gsave" data-a="gsave" ${gz.type === 'libre' && !gz.txt.trim() ? 'disabled' : ''}>Enregistrer l’objectif</button>`;
  });
}
const gstep = (f, step, min, max) => ({ d }, el) => { const v = el.tagName === 'INPUT' ? num(el.value) : Math.round((gz[f] + d * step()) * 100) / 100; gz[f] = Math.max(min, Math.min(max, v ?? gz[f])); refill(); };

act({
  mesure: jumpSheet, mreach: mstep('reach'), mtouch: mstep('touch'),
  mnet: ({ v }) => { S.jump.net = +v; commit(); },
  msave: () => {
    const cm = Math.round((mz.touch - mz.reach) * 10) / 10, d = key(), best = M.jumpBest(S), old = JSON.stringify(S.jump);
    S.jump.reach = mz.reach; S.jump.log = [...S.jump.log.filter(x => x.d !== d || x.k !== S.jump.kind), { d, cm, k: S.jump.kind }].sort((a, b) => a.d < b.d ? -1 : 1);
    const done = checkGoals(); close(); commit();
    toast(done.length ? `Objectif atteint : ${done[0]}` : best && cm > best ? `Record : +${fmt(Math.round((cm - best) * 10) / 10)} cm` : `${fmt(cm)} cm enregistrés`, 'Annuler', () => { S.jump = JSON.parse(old); commit(); });
  },
  mdel: ({ d }) => { S.jump.log = S.jump.log.filter(x => x.d !== d || x.k !== S.jump.kind); commit(); },
  jkind: ({ v }) => { S.jump.kind = v; if (mz) mz.touch = Math.round(mz.reach + (M.jumpNow(S) ?? (v === 'sec' ? 50 : 60))); commit(); },
  gnew: () => goalSheet(),
  gtype: ({ v }) => { gz.type = v; refill(); },
  gex: (_, el) => { const p = M.paliers(S, el.value, key()).steps[2]; Object.assign(gz, { ex: el.value, kg: p.kg, reps: p.reps }); refill(); },
  gkg: gstep('kg', () => EX[gz.ex].step, 0, 999), greps: gstep('reps', () => 1, 1, 30), gcm: gstep('cm', () => 1, 10, 150),
  gtxt: (_, el) => { gz.txt = el.value; $('#gsave').disabled = !el.value.trim(); },
  gfin: ({ v }) => { gz.by = v; refill(); },
  gby: (_, el) => { if (el.value) gz.by = el.value; refill(); },
  gsave: () => {
    const g = { id: uid(), type: gz.type, by: gz.by, from: key(), done: null };
    if (g.type === 'charge') {
      const r = M.refOf(S, gz.ex);
      Object.assign(g, { ex: gz.ex, kg: gz.kg, reps: Math.round(gz.reps), e0: r.e1, p0: M.perfAt(S, EX[gz.ex], r.e1) });
      S.goals = S.goals.filter(x => !(x.type === 'charge' && x.ex === g.ex && !x.done));
    } else if (g.type === 'detente') { Object.assign(g, { k: S.jump.kind, cm: gz.cm, cm0: M.jumpNow(S) ?? gz.cm - 5 }); S.goals = S.goals.filter(x => !(x.type === 'detente' && x.k === g.k && !x.done)); } else g.txt = gz.txt.trim();
    S.goals.push(g); close(); commit(); toast('Objectif enregistré');
  },
  gopen: ({ id }) => {
    const g = S.goals.find(x => x.id === id); if (!g) return;
    const v = g.type === 'charge' && !M.refOf(S, g.ex).est ? M.verdict(S, g.ex, g.kg, g.reps, g.by, key()) : null;
    sheet(esc(goalName(g)), () => `<p class="dim">Pour le ${med(g.by)}.</p>${v ? `<p class="note ${v.k === 'non' ? 'non' : v.k === 'dur' ? 'dur' : 'ok'}">${ico(v.k === 'non' || v.k === 'dur' ? 'alerte' : 'ok', 's')}<span>${v.txt}</span></p>` : ''}
      <div style="display:grid;gap:10px;margin-top:16px"><button class="btn w" data-a="gdone" data-id="${id}">C’est atteint</button>${g.type === 'charge' ? `<button class="btn soft w" data-a="gedit" data-id="${id}">Modifier</button>` : ''}<button class="btn line bad w" data-a="gdel" data-id="${id}">Supprimer</button></div>`);
  },
  gedit: ({ id }) => { const g = S.goals.find(x => x.id === id); goalSheet({ type: 'charge', ex: g.ex, kg: g.kg, reps: g.reps, by: g.by }); },
  gdone: ({ id }) => { const g = S.goals.find(x => x.id === id); g.done = key(); close(); commit(); toast('Objectif atteint, +150 points', 'Annuler', () => { g.done = null; commit(); }); },
  gdel: ({ id }) => { const old = S.goals; S.goals = old.filter(x => x.id !== id); close(); commit(); toast('Objectif supprimé', 'Annuler', () => { S.goals = old; commit(); }); },
  hlog: ({ id }) => {
    const l = S.logs.find(x => x.id === id);
    sheet(TYPES[l.type].name, () => `<p class="dim">${med(l.date)}, semaine ${l.week}${l.min ? `, ${l.min} min` : ''}${l.ton ? `, ${fmt(Math.round(l.ton / 100) / 10)} t soulevées` : ''}.</p>
      ${l.items ? `<ul class="list" style="margin-top:8px">${l.items.map(it => `<li style="padding:10px 0"><h3>${EX[it.ex].name}</h3><span class="dim">${it.sets.map(x => x.kg === undefined ? `${x.reps}` : `${fmt(x.kg)} × ${x.reps}`).join(', ')}</span></li>`).join('')}</ul>` : ''}
      <button class="btn line bad w" style="margin-top:16px" data-a="hdel" data-id="${id}">Supprimer de l’historique</button>`);
  },
  hdel: ({ id }) => {
    const l = S.logs.find(x => x.id === id), old = JSON.stringify([S.logs, S.lifts]);
    S.logs = S.logs.filter(x => x.id !== id);
    for (const it of l.items || []) if (S.lifts[it.ex]) S.lifts[it.ex] = S.lifts[it.ex].filter(x => !(x.src === 'seance' && x.d === l.date));
    close(); commit(); toast('Séance supprimée', 'Annuler', () => { [S.logs, S.lifts] = JSON.parse(old); commit(); });
  },
});
