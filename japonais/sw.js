// Hanasō : fonctionne hors connexion. Réseau d'abord (pour recevoir les mises à jour), cache en secours.
const VERSION = 'hanaso-v1';
const SHELL = [
  './', 'index.html', 'css/app.css', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'js/main.js', 'js/ui.js', 'js/jp.js', 'js/audio.js', 'js/store.js', 'js/course.js', 'js/exercises.js', 'js/player.js', 'js/display.js',
  'data/a1.js', 'data/a2.js', 'data/b1.js', 'data/b2.js', 'data/sons.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('hanaso-') && k !== VERSION && k !== VERSION + '-fonts').map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !isFont) return;
  if (isFont) {
    // polices : cache d'abord (elles ne changent pas)
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone();
      caches.open(VERSION + '-fonts').then(c => c.put(req, copy));
      return res;
    })));
    return;
  }
  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : undefined)))
  );
});
