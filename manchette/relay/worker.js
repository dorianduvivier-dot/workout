// Relais Cloudflare (gratuit) pour la version web de Manchette.
//
// Un navigateur n'a pas le droit de lire directement les pages du site de la
// FFVB (pas d'en-tête CORS). Ce relais les lit à sa place et les renvoie à la
// version web publiée sur GitHub Pages. Il n'accepte que l'espace résultats
// public de la FFVB, et garde chaque page 2 minutes en cache pour ne pas
// solliciter le site de la fédération plus que nécessaire.
//
// Utilisation : GET https://<relais>/?url=<adresse encodée d'une page FFVB>

const ALLOWED_HOSTS = new Set(['www.ffvbbeach.org', 'ffvbbeach.org']);
const ALLOWED_PATH = '/ffvbapp/resu/';
const ALLOWED_ORIGINS = new Set([
  'https://dorianduvivier-dot.github.io',
  'http://localhost:8081',
  'http://localhost:8787',
]);
const CACHE_SECONDS = 120;

function corsHeaders(request) {
  const origin = request.headers.get('Origin') ?? '';
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.has(origin) ? origin : 'https://dorianduvivier-dot.github.io',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    Vary: 'Origin',
  };
}

export default {
  async fetch(request) {
    const cors = corsHeaders(request);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'GET') return new Response('Méthode non autorisée', { status: 405, headers: cors });

    const raw = new URL(request.url).searchParams.get('url');
    let target;
    try {
      target = new URL(raw ?? '');
    } catch {
      return new Response('Paramètre url manquant ou invalide', { status: 400, headers: cors });
    }
    if (target.protocol !== 'https:' || !ALLOWED_HOSTS.has(target.hostname) || !target.pathname.startsWith(ALLOWED_PATH)) {
      return new Response('Seul l’espace résultats de la FFVB est autorisé', { status: 403, headers: cors });
    }

    let upstream;
    try {
      upstream = await fetch(target.toString(), {
        headers: { 'User-Agent': 'Manchette (appli de résultats de volley)' },
        cf: { cacheTtl: CACHE_SECONDS, cacheEverything: true },
      });
    } catch {
      return new Response('Le site de la FFVB ne répond pas', { status: 502, headers: cors });
    }
    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        ...cors,
        'Content-Type': upstream.headers.get('Content-Type') ?? 'text/html',
        'Cache-Control': `public, max-age=${CACHE_SECONDS}`,
      },
    });
  },
};
