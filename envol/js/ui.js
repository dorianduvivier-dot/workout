// Socle d'interface : routes, actions, feuilles, messages.
import { S, save } from './store.js';
import { ico } from './art.js';

export const $ = (q, r = document) => r.querySelector(q);
export const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const routes = {}, acts = {};
export const route = (name, view) => { routes[name] = view; };
export const act = (map) => Object.assign(acts, map);
export const go = h => { if (location.hash === h) render(); else location.hash = h; };
export const back = () => { if (history.length > 1) history.back(); else go('#/'); };
// Change de page sans empiler : le retour ramène à la liste, pas à la fiche d'avant.
export const remplacer = h => { pile.pop(); history.replaceState(null, '', h); render(); };
export const parts = () => location.hash.replace(/^#\/?/, '').split('/');

export function theme() {
  const t = S.opt.theme, dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}
// La barre d'état du téléphone prend la couleur du haut de l'écran.
export const barre = c => { $('meta[name=theme-color]').content = c || getComputedStyle(document.body).backgroundColor; };

// Quand on tape un nombre puis qu'on touche un bouton, le champ se valide juste avant l'appui :
// on attend la fin du geste pour redessiner, sinon le bouton disparaît sous le doigt.
let hold = false, down = false; const queued = new Set();
addEventListener('pointerdown', () => { down = true; }, true);
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { down = false; if (hold) setTimeout(flush, 60); }, true);
function flush() { if (down) return; hold = false; const q = [...queued]; queued.clear(); q.forEach(f => f()); }

// Après un redessin, le bouton qui avait le focus (clavier, lecteur d'écran) le retrouve.
const sel = el => !el || el === document.body || el.tagName === 'INPUT' ? null : el.id ? '#' + el.id : el.dataset?.a ? '[data-a="' + el.dataset.a + '"]' + ['v', 'd', 'id', 'ex', 'i', 'k'].filter(k => el.dataset[k] !== undefined).map(k => `[data-${k}="${CSS.escape(el.dataset[k])}"]`).join('') : null;
const refocus = (q, r) => { if (q) $(q, r)?.focus({ preventScroll: true }); };

// Revenir en arrière ramène là où on était dans la page ; avancer repart du haut.
history.scrollRestoration = 'manual';
const pile = [], pos = {};
addEventListener('scroll', () => { if (pile.length) pos[pile[pile.length - 1]] = scrollY; }, { passive: true });

let last = '';
export function render() {
  if (hold) { queued.add(render); return; }
  const [name = '', ...args] = parts(), app = $('#app');
  const key = !S.ready ? 'bienvenue' : routes[name] ? name : '';
  const v = routes[key](...args), same = last === location.hash + key;
  const q = same && sel(document.activeElement);
  app.className = v.full ? 'full' : '';
  app.innerHTML = v.html + (v.full ? '' : tabs(v.tab));
  if (!same) {
    const h = location.hash || '#/', retour = pile.length > 1 && pile[pile.length - 2] === h, y = retour ? pos[h] || 0 : 0;
    if (retour) pile.pop(); else if (pile[pile.length - 1] !== h) pile.push(h);
    scrollTo(0, y);
  } else refocus(q, app);
  last = location.hash + key;
  barre(v.bar);
  v.after?.(app);
}
function tabs(on) {
  return `<div class="tabs"><nav aria-label="Navigation">${[['', 'jour', 'Aujourd’hui'], ['planning', 'plan', 'Planning'], ['exos', 'exos', 'Exercices'], ['charges', 'charges', 'Charges'], ['objectifs', 'but', 'Objectifs']]
    .map(([h, i, t]) => `<a href="#/${h}" ${on === h ? 'aria-current="page"' : ''}>${ico(i)}${t}</a>`).join('')}</nav></div>`;
}

// Enregistre puis redessine l'écran (et la feuille ouverte, si elle sait se redessiner).
export function commit() {
  if (!save()) toast('Stockage du téléphone plein : fais une sauvegarde dans les réglages.');
  render(); if (sheetView) fill();
}

/* Feuille du bas */
let sheetView = null;
const dlg = $('#sheet');
export function sheet(title, view, after) {
  sheetView = { title, view, after }; fill();
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
function fill() {
  if (hold) { queued.add(fill); return; }
  if (!sheetView) return;
  const { title, view, after } = sheetView, y = dlg.scrollTop, q = sel(document.activeElement);
  dlg.innerHTML = `<div class="sheet"><header><h2>${typeof title === 'function' ? title() : title}</h2><button class="ib" data-a="close" aria-label="Fermer">${ico('x')}</button></header>${view()}</div>`;
  dlg.scrollTop = y; if (dlg.open) refocus(q, dlg); after?.(dlg);
}
export const refill = () => sheetView && fill();
export const close = () => dlg.close();
dlg.addEventListener('close', () => { sheetView = null; dlg.innerHTML = ''; });
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
act({ close: () => dlg.close(), back });

/* Message */
let tt;
export function toast(msg, label, fn) {
  const t = $('#toast'); clearTimeout(tt);
  t.innerHTML = `<span>${esc(msg)}</span>`;
  if (label) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { t.classList.remove('on'); fn(); }; t.append(b); }
  t.classList.add('on'); tt = setTimeout(() => t.classList.remove('on'), label ? 6000 : 3200);
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  const fn = acts[el.dataset.a]; if (fn) { if (el.tagName !== 'INPUT') e.preventDefault(); fn(el.dataset, el, e); }
});
document.addEventListener('change', e => { const el = e.target.closest('[data-c]'); if (!el) return; if (el.matches('.step input')) { hold = true; setTimeout(flush, 60); } acts[el.dataset.c]?.(el.dataset, el, e); });
document.addEventListener('input', e => { const el = e.target.closest('[data-i]'); if (el) acts[el.dataset.i]?.(el.dataset, el, e); });
document.addEventListener('focusin', e => { if (e.target.matches('.step input')) setTimeout(() => e.target.select?.(), 0); });

/* Petits morceaux communs */
export const head = (title, right = '', bk = false) => `<div class="top"><div class="row">${bk ? `<button class="ib back" data-a="back" aria-label="Retour">${ico('g')}</button>` : ''}<h1>${title}</h1></div>${right}</div>`;
export const gear = `<a class="ib" href="#/reglages" aria-label="Réglages">${ico('regl')}</a>`;
export const seg = (a, cur, opts, extra = '') => `<div class="seg" role="group">${opts.map(([v, t]) => `<button data-a="${a}" data-v="${v}" ${extra} aria-pressed="${String(v) === String(cur)}">${t}</button>`).join('')}</div>`;
export const stepper = (a, id, val, label, mode = 'decimal') => `<div><div class="step"><button data-a="${a}" data-d="-1" aria-label="Moins">${ico('moins')}</button><input id="${id}" data-c="${a}" inputmode="${mode}" value="${val}" aria-label="${label}" autocomplete="off"><button data-a="${a}" data-d="1" aria-label="Plus">${ico('plus')}</button></div><p class="sm fl">${label}</p></div>`;
