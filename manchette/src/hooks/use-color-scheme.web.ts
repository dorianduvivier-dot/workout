import { useSyncExternalStore } from 'react';

// The web version is pre-rendered in light mode; the browser's preference is
// applied right after loading (useSyncExternalStore handles the hand-over).
const query =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

function subscribe(onChange: () => void) {
  query?.addEventListener('change', onChange);
  return () => query?.removeEventListener('change', onChange);
}

export function useColorScheme(): 'light' | 'dark' {
  return useSyncExternalStore(
    subscribe,
    () => (query?.matches ? 'dark' : 'light'),
    () => 'light',
  );
}
