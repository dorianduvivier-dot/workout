// Envol : fonctionne hors connexion. Réseau d'abord (pour recevoir les mises à jour), cache en secours.
const VERSION = 'envol-v2';
const SHELL = [
  './', 'index.html', 'css/app.css', 'fonts/archivo.woff2', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  ...['main', 'ui', 'data', 'dates', 'engine', 'store', 'art', 'chart', 'corps', 'gestes', 'exos', 'today', 'live', 'planning', 'charges', 'goals', 'settings'].map(f => `js/${f}.js`),
];

self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('envol-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // En salle, le réseau est souvent mauvais : au bout de 2,5 s, on sert la copie du téléphone.
  const cached = () => caches.open(VERSION).then(c => c.match(req, { ignoreSearch: true })).then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : undefined));
  const net = fetch(req, { cache: 'no-cache' }).then(res => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return res; });
  const late = new Promise(ok => setTimeout(ok, 2500)).then(cached).then(r => r || net);
  e.respondWith(Promise.race([net, late]).catch(() => cached().then(r => r || Response.error())));
});
