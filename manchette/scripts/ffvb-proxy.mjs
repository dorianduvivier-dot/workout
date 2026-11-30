// Development helper for the web preview only (the iOS app reads the FFVB
// site directly). Browsers block cross-origin reads of the FFVB pages, so this
// relays them with CORS headers. Only FFVB hosts are relayed.
//
//   node scripts/ffvb-proxy.mjs                 → proxy on http://localhost:8787/?url=
//   node scripts/ffvb-proxy.mjs --static site   → also serves a folder like GitHub Pages
//
// Then start the web app with EXPO_PUBLIC_FFVB_PROXY="http://localhost:8787/?url=".
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const PORT = Number(process.env.PORT ?? 8787);
const ALLOWED = new Set(['www.ffvbbeach.org', 'ffvbbeach.org']);
const staticIdx = process.argv.indexOf('--static');
const STATIC_DIR = staticIdx > 0 ? process.argv[staticIdx + 1] : null;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
};

async function isFile(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

// Same lookup as GitHub Pages: exact file, then ".html", then "index.html".
async function serveStatic(pathname, res) {
  const safe = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '');
  const base = join(STATIC_DIR, safe);
  let file = null;
  for (const candidate of [base, `${base}.html`, join(base, 'index.html')]) {
    if (await isFile(candidate)) {
      file = candidate;
      break;
    }
  }
  if (!file) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Page introuvable');
    return;
  }
  const body = await readFile(file);
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  res.end(body);
}

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
  const target = url.searchParams.get('url');
  if (!target) {
    if (STATIC_DIR) return serveStatic(url.pathname, res).catch(() => res.writeHead(404).end());
    res.writeHead(400).end('missing ?url=');
    return;
  }
  let host;
  try {
    host = new URL(target).host;
  } catch {
    res.writeHead(400).end('bad url');
    return;
  }
  if (!ALLOWED.has(host)) {
    res.writeHead(403).end('host not allowed');
    return;
  }
  try {
    const upstream = await fetch(target, { headers: { 'user-agent': 'Manchette-dev-preview' } });
    const body = Buffer.from(await upstream.arrayBuffer());
    res.writeHead(upstream.status, {
      'access-control-allow-origin': '*',
      'content-type': upstream.headers.get('content-type') ?? 'text/html',
    });
    res.end(body);
  } catch (e) {
    res.writeHead(502, { 'access-control-allow-origin': '*' }).end(String(e));
  }
}).listen(PORT, () => console.log(`FFVB proxy on http://localhost:${PORT}/?url=`));
