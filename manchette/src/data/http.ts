import { Platform } from 'react-native';

import { decodeHtmlBytes } from '@/ffvb/encoding';

// In a browser the FFVB site cannot be read directly (no CORS headers), so
// web previews go through a local proxy. The iOS app reads the site directly.
const WEB_PROXY = process.env.EXPO_PUBLIC_FFVB_PROXY;

export class FetchError extends Error {
  constructor(
    message: string,
    readonly offline = false,
  ) {
    super(message);
  }
}

export function fetchHtml(url: string, timeoutMs = 25000): Promise<string> {
  const target = Platform.OS === 'web' && WEB_PROXY ? WEB_PROXY + encodeURIComponent(url) : url;
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', target);
    // Raw bytes: the site is encoded in windows-1252.
    xhr.responseType = 'arraybuffer';
    xhr.timeout = timeoutMs;
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300 && xhr.response) {
        try {
          resolve(decodeHtmlBytes(new Uint8Array(xhr.response as ArrayBuffer)));
        } catch (e) {
          reject(new FetchError(`Lecture impossible : ${String(e)}`));
        }
      } else {
        reject(new FetchError(`Le site de la FFVB a répondu ${xhr.status}.`));
      }
    };
    xhr.onerror = () => reject(new FetchError('Pas de connexion au site de la FFVB.', true));
    xhr.ontimeout = () => reject(new FetchError('Le site de la FFVB met trop de temps à répondre.', true));
    xhr.send();
  });
}

/** Runs `tasks` with at most `limit` in flight. */
export async function pool<T>(items: T[], limit: number, run: (item: T, index: number) => Promise<void>) {
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      await run(items[i], i);
    }
  });
  await Promise.all(workers);
}
