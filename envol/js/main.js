import './today.js';
import './planning.js';
import './exos.js';
import './charges.js';
import './goals.js';
import './settings.js';
import './live.js';
import { S } from './store.js';
import { render, theme, $ } from './ui.js';
import { key } from './dates.js';

theme();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { theme(); render(); });
addEventListener('hashchange', () => { $('#sheet').open && $('#sheet').close(); render(); });
// Au retour sur l'appli un autre jour, l'écran se met à jour.
let jour = key();
document.addEventListener('visibilitychange', () => { if (!document.hidden && key() !== jour) { jour = key(); render(); } });
if (S.live && !location.hash) location.hash = '#/live';
render();

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
