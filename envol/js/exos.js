// « Exercices » : la bibliothèque des mouvements, à feuilleter même hors séance, et la fiche de chacun.
import { S } from './store.js';
import { EX, MUSCU, SEANCES } from './data.js';
import { key } from './dates.js';
import * as M from './engine.js';
import { ico, body } from './art.js';
import { route, act, go, gear, head, seg, commit, toast, remplacer } from './ui.js';
import { image, entre } from './corps.js';
import { GESTES, cycle, instant, arret } from './gestes.js';

/* ---------- Images ---------- */
const opts = (id, u, q) => ({ mus: EX[id].mus, sec: EX[id].sec, u, q });
const cadres = new Map();
// Cadre commun à toutes les positions : le mannequin ne change pas de taille pendant le mouvement.
function cadre(id, yaw) {
  const k = id + Math.round(yaw); if (cadres.has(k)) return cadres.get(k);
  const g = GESTES[id], c = [1e9, 1e9, -1e9, -1e9];
  g.p.forEach((p, i) => image(g, p, yaw, opts(id, 0, i / g.p.length)).cadre.forEach((v, j) => { c[j] = (j < 2 ? Math.min : Math.max)(c[j], v); }));
  const v = [c[0] - 5, c[1] - 5, c[2] - c[0] + 10, c[3] - c[1] + 12].map(x => Math.round(x * 10) / 10).join(' ');
  if (cadres.size > 400) cadres.clear();
  cadres.set(k, v); return v;
}
const vues = new Map();
// Image fixe : q = 0 position étirée, 1 position contractée.
export function pose(id, q = 1) {
  const k = id + q; if (vues.has(k)) return vues.get(k);
  const g = GESTES[id], i = g.ab[q], svg = `<svg class="mv" viewBox="${cadre(id, g.v)}" aria-hidden="true">${image(g, g.p[i], g.v, opts(id, q, i / g.p.length)).svg}</svg>`;
  vues.set(k, svg); return svg;
}
export const vignette = id => `<span class="th">${pose(id)}</span>`;

/* ---------- Mannequin animé ---------- */
const calme = matchMedia('(prefers-reduced-motion: reduce)'), etats = new Map();
const etat = id => { if (!etats.has(id)) etats.set(id, { t: arret(GESTES[id], 0), yaw: GESTES[id].v, play: !calme.matches, fin: 0, fixe: calme.matches ? 0 : null }); return etats.get(id); };
function trame(id) {
  const g = GESTES[id], e = etat(id), { de, vers, u } = instant(g, e.t), A = g.p[de], B = g.p[vers];
  // Un enchaînement qui recommence (caisse, élan) repart sans « voyager » vers le début.
  const coupe = g.saut && vers === 0, P = coupe ? A : entre(A, B, u), [a, b] = g.ab;
  const force = g.charge ? (de === a ? u : 1 - u) : Math.min(1, Math.abs(P.b[1] - g.p[a].b[1]) / Math.abs(g.p[b].b[1] - g.p[a].b[1]));
  const q = (de + u) / g.p.length;
  const mot = !e.play && e.fixe !== null ? g.noms[e.fixe] : !g.charge ? '' : de === a ? (u ? 'Contracte' : 'Étire') : u ? 'Freine' : 'Tiens';
  return { cle: [de, u.toFixed(3), e.yaw.toFixed(1)].join(), mot, svg: () => image(g, P, e.yaw, opts(id, force, q)).svg };
}
export function scene(id, mini = false) {
  const t = trame(id), e = etat(id);
  return `<div class="scene ${mini ? 'mini' : ''}" data-scene="${id}" ${mini ? '' : 'tabindex="0" role="img"'} aria-label="${EX[id].name} : mannequin en mouvement">
    <svg class="mv" viewBox="${cadre(id, e.yaw)}" aria-hidden="true">${t.svg()}</svg>${mini ? '' : `<span class="mot" ${t.mot ? '' : 'hidden'}>${t.mot}</span>
    <button class="ib jouer" data-a="mjouer" data-ex="${id}" aria-label="${e.play ? 'Mettre en pause' : 'Lancer le mouvement'}">${ico(e.play ? 'pause' : 'play')}</button>
    <button class="ib tourner" data-a="mtour" data-ex="${id}" aria-label="Tourner le mannequin">${ico('tour')}</button>`}</div>`;
}
const duo = id => { const g = GESTES[id], e = etat(id); return `<div class="duo">${[0, 1].map(q => `<button data-a="mpose" data-ex="${id}" data-v="${q}" aria-pressed="${!e.play && e.fixe === q}"><span class="im">${pose(id, q)}</span><strong>${g.noms[q]}</strong><span class="sm dim">${q ? g.b : g.a}</span></button>`).join('')}</div>`; };

let boucle = 0, avant = 0;
function dessiner(el, force) {
  const id = el.dataset.scene, r = el.getBoundingClientRect();
  if (!force && (r.bottom < 0 || r.top > innerHeight || !r.height)) return;
  const t = trame(id); if (el.cle === t.cle + t.mot && !force) return; el.cle = t.cle + t.mot;
  const svg = el.firstElementChild; svg.innerHTML = t.svg();
  const c = cadre(id, etat(id).yaw); if (el.cadre !== c) { svg.setAttribute('viewBox', c); el.cadre = c; }
  const m = el.querySelector('.mot'); if (m && m.textContent !== t.mot) { m.textContent = t.mot; m.hidden = !t.mot; }
}
function pas(now) {
  const els = [...document.querySelectorAll('.scene')]; if (!els.length) { boucle = 0; return; }
  const dt = Math.min(0.1, (now - avant) / 1000); avant = now; let vivant = false;
  for (const id of new Set(els.map(e => e.dataset.scene))) {
    const e = etat(id);
    if (e.cible !== undefined) { const d = e.cible - e.yaw; e.yaw += d * Math.min(1, dt * 9); if (Math.abs(d) < 0.5) { e.yaw = e.cible; delete e.cible; } vivant = true; }
    if (!e.play) continue;
    e.t += dt; vivant = true;
    // En séance, quelques répétitions suffisent : ensuite le mannequin s'arrête pour ne pas distraire ni vider la batterie.
    if (e.fin && e.t >= e.fin) { e.play = false; e.fin = 0; e.t = arret(GESTES[id], 1); }
  }
  els.forEach(el => dessiner(el));
  boucle = vivant ? requestAnimationFrame(pas) : 0;
}
// À appeler une fois la page affichée.
export function animer(courte) {
  for (const el of document.querySelectorAll('.scene')) {
    const e = etat(el.dataset.scene);
    if (courte && !e.montre) { e.montre = true; e.t = arret(GESTES[el.dataset.scene], 0); e.play = !calme.matches; e.fin = e.t + 3 * cycle(GESTES[el.dataset.scene]); }
  }
  if (!boucle) { avant = performance.now(); boucle = requestAnimationFrame(pas); }
}
export const relancer = id => { const e = etat(id); e.fin = 0; e.fixe = null; if (!calme.matches) e.play = true; };
const maj = id => { // met à jour les boutons sans redessiner la page
  const e = etat(id);
  for (const b of document.querySelectorAll('[data-a=mjouer]')) { b.innerHTML = ico(e.play ? 'pause' : 'play'); b.setAttribute('aria-label', e.play ? 'Mettre en pause' : 'Lancer le mouvement'); }
  for (const b of document.querySelectorAll('[data-a=mpose]')) b.setAttribute('aria-pressed', String(!e.play && e.fixe === +b.dataset.v));
  animer();
};
// On tourne le mannequin en glissant le doigt sur le côté ; vers le haut ou le bas, la page défile.
let tire = null;
addEventListener('pointerdown', ev => { const el = ev.target.closest?.('.scene:not(.mini)'); if (el && !ev.target.closest('button')) { const e = etat(el.dataset.scene); delete e.cible; tire = { el, e, x: ev.clientX, yaw: e.yaw }; } });
addEventListener('pointermove', ev => { if (tire) { tire.e.yaw = tire.yaw - (ev.clientX - tire.x) * 0.6; if (tire.el.isConnected) dessiner(tire.el, true); } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { tire = null; });
addEventListener('keydown', ev => { const el = ev.target.closest?.('.scene'), d = { ArrowLeft: 15, ArrowRight: -15 }[ev.key]; if (el && d) { ev.preventDefault(); const e = etat(el.dataset.scene); e.cible = (e.cible ?? e.yaw) + d; animer(); } });
act({
  mjouer: ({ ex }) => { const e = etat(ex); e.play = !e.play; e.fin = 0; e.fixe = null; maj(ex); },
  mtour: ({ ex }) => { const e = etat(ex); e.cible = (e.cible ?? e.yaw) + 60; animer(); },
  mpose: ({ ex, v }) => { const e = etat(ex); e.play = false; e.fin = 0; e.fixe = +v; e.t = arret(GESTES[ex], +v); maj(ex); for (const el of document.querySelectorAll('.scene')) dessiner(el, true); },
});

/* ---------- La fiche ---------- */
const GAINAGE = ['sq', 'hack', 'presse', 'rdl', 'rdlh', 'rowb', 'mil', 'bulg'];
const rythme = ex => ex.kind === 'plyo' ? 'Chaque saut à fond, puis repos complet entre les séries. Dès que tu sautes moins haut ou que tu fais du bruit en retombant, c’est fini pour aujourd’hui.'
  : GAINAGE.includes(ex.id) ? 'Inspire et gaine le ventre avant de descendre, 2 à 3 secondes de descente. Remonte franchement et souffle une fois le plus dur passé.'
    : 'Une seconde pour forcer, une courte pause, puis 2 à 3 secondes pour revenir. Souffle en forçant, inspire en revenant.';
export const fiche = (ex, eq = true) => { const g = GESTES[ex.id]; return `${scene(ex.id)}${duo(ex.id)}
  <h2 class="ft">Installe-toi</h2><p>${eq ? `<span class="dim">${ex.eq}.</span> ` : ''}${g.i}</p>
  <h2 class="ft">Exécute</h2><ul class="cues">${ex.cues.map(c => `<li>${ico('ok')}<span>${c}</span></li>`).join('')}<li class="no">${ico('x')}<span><strong>À éviter.</strong> ${ex.avoid}</span></li></ul>
  <h2 class="ft">${ex.kind === 'plyo' ? 'Rythme' : 'Rythme et souffle'}</h2><p>${rythme(ex)}</p>
  <h2 class="ft">Ce que tu dois sentir</h2><p>${g.s}</p>`; };
const video = ex => `<a class="link" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(ex.name + ' technique exécution')}">${ico('video', 's')}Voir une vraie personne le faire</a>`;

// L'emplacement d'un exercice dans les séances, ou celui qu'il peut remplacer.
export function slotOf(id) {
  const w = M.weekInfo(S, key());
  const tous = MUSCU.flatMap(t => SEANCES[t].slots), fort = l => l.sort((a, b) => !!a.doux - !!b.doux || (b.sets?.[0] || 0) - (a.sets?.[0] || 0))[0];
  // Présent dans plusieurs séances : on prend la plus chargée.
  return fort(tous.filter(sl => M.slotEx(S, sl, w) === id)) || fort(tous.filter(sl => Array.isArray(sl.ex) ? sl.ex.includes(id) : sl.ex === id)) || fort(tous.filter(sl => !Array.isArray(sl.ex) && (EX[sl.ex].alt || []).includes(id))) || null;
}
const auProgramme = id => { const w = M.weekInfo(S, key()); return MUSCU.some(t => SEANCES[t].slots.some(sl => M.slotEx(S, sl, w) === id)); };

/* ---------- La bibliothèque ---------- */
const GROUPES = { pecs: 'Pecs', dos: 'Dos', epaules: 'Épaules', bras: 'Bras', jambes: 'Jambes', abdos: 'Abdos', sauts: 'Sauts' };
const OU = { chest: 'pecs', lats: 'dos', traps: 'dos', delts: 'epaules', rear: 'epaules', cuff: 'epaules', triceps: 'bras', biceps: 'bras', abs: 'abdos' };
export const groupe = id => EX[id].kind === 'plyo' ? 'sauts' : OU[EX[id].mus[0]] || 'jambes';
const duGroupe = g => Object.keys(EX).filter(id => groupe(id) === g && !EX[id].hors).sort((a, b) => auProgramme(b) - auProgramme(a));
let grp = 'pecs', suite = [];

const ligne = id => `<li><button class="item" data-a="mvt" data-ex="${id}">${vignette(id)}<span class="grow"><h3>${EX[id].name}</h3><span class="sm dim">${EX[id].eq}</span>${auProgramme(id) ? '<br><span class="tag">Dans ton programme</span>' : ''}</span>${ico('d')}</button></li>`;
route('exos', () => ({
  tab: 'exos',
  html: `${head('Exercices', gear)}<section style="padding-top:6px"><p class="dim">Touche un exercice pour voir la posture et le mouvement. Le mannequin tourne quand tu glisses le doigt dessus.</p>
    <div class="wrapr" role="group" aria-label="Muscles" style="margin:14px 0 6px">${Object.entries(GROUPES).map(([k, n]) => `<button class="chip" data-a="egrp" data-v="${k}" aria-pressed="${k === grp}">${n}</button>`).join('')}</div>
    <ul class="list">${duGroupe(grp).map(ligne).join('')}</ul></section>`,
}));

export const onglets = (id, v) => EX[id].kind === 'plyo' ? '' : seg('efiche', v, [['mvt', 'Mouvement'], ['exo', 'Mes charges']], `data-ex="${id}"`);
export const vueMvt = id => {
  const ex = EX[id]; if (!ex) return { tab: 'exos', html: head('Exercice inconnu', '', true) };
  const sl = slotOf(id), mien = sl && !ex.hors && !Array.isArray(sl.ex) && M.slotEx(S, sl, M.weekInfo(S, key()));
  const alts = [...new Set([...(ex.alt || []), ...Object.keys(EX).filter(k => EX[k].alt?.includes(id))])].filter(k => !EX[k].hors);
  const l = suite.includes(id) ? suite : duGroupe(groupe(id)), i = l.indexOf(id), pr = l[i - 1], sv = l[i + 1];
  const pas = (x, t) => x ? `<button data-a="esuite" data-ex="${x}" class="${t}"><span class="sm dim">${t === 'av' ? 'Précédent' : 'Suivant'}</span><strong>${EX[x].name}</strong></button>` : '<span></span>';
  return {
    tab: 'exos',
    html: `${head(ex.name, '', true)}<section style="padding-top:4px">${onglets(id, 'mvt')}<div style="margin-top:14px">${fiche(ex)}</div></section>
      <section><h2>Muscles travaillés</h2>${body(ex.mus, ex.sec)}<div style="margin-top:10px">${video(ex)}</div></section>
      ${alts.length ? `<section><h2>Variantes</h2>${mien && mien !== id ? `<p class="dim" style="margin-bottom:12px">Ton programme prévoit ${EX[mien].name.toLowerCase()}.</p><button class="btn soft w" data-a="cuse" data-de="${mien}" data-ex="${id}">Utiliser celui-ci à la place</button>` : '<p class="dim">Si la machine est prise ou si le mouvement te gêne.</p>'}<ul class="list" style="margin-top:6px">${alts.map(ligne).join('')}</ul></section>` : ''}
      <section><nav class="suite" aria-label="Autres exercices">${pas(pr, 'av')}${pas(sv, 'ap')}</nav></section>`,
    after: () => animer(),
  };
};
route('mvt', vueMvt);

act({
  egrp: ({ v }) => { grp = v; commit(); },
  // On retient la liste d'où l'on vient (séance, groupe) pour passer d'un exercice au suivant.
  mvt: ({ ex }, el) => { const l = [...(el.closest('ul')?.querySelectorAll('[data-a=mvt]') || [])].map(x => x.dataset.ex); if (!el.closest('section')?.querySelector('[data-a=cuse]') && l.length > 1) suite = l; relancer(ex); go('#/mvt/' + ex); },
  esuite: ({ ex }) => { relancer(ex); remplacer('#/mvt/' + ex); },
  efiche: ({ v, ex }) => remplacer(`#/${v}/${ex}`),
  cuse: ({ de, ex: id }) => {
    const old = { ...S.swaps }; M.remplacer(S, de, id, M.weekInfo(S, key()));
    commit(); toast(`C’est noté : ${EX[id].name}`, 'Annuler', () => { S.swaps = old; commit(); });
  },
});
