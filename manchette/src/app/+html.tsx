import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

// HTML shell of the web version (published on GitHub Pages). These tags let
// iPhone users add it to their home screen and open it full screen.
const BASE = '/workout/volley';

export default function Root({ children }: PropsWithChildren) {
  // Expo's own tags (app scripts, styles) must be passed through.
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } = useServerDocumentContext();
  return (
    <html lang="fr" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="description" content="Résultats, classements et calendriers du volley-ball français. Suivez vos équipes." />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Manchette" />
        <meta name="theme-color" content="#F2F4F8" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#0B0F17" media="(prefers-color-scheme: dark)" />
        <link rel="manifest" href={`${BASE}/manifest.webmanifest`} />
        <link rel="apple-touch-icon" href={`${BASE}/apple-touch-icon.png`} />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: background }} />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}

const background = `
body { background-color: #F2F4F8; }
@media (prefers-color-scheme: dark) { body { background-color: #0B0F17; } }
`;
