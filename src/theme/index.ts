import { useSyncExternalStore } from 'react';

import { colors, fonts, radius, TAP } from './colors';

export type Palette = Record<keyof (typeof colors)['dark'], string>;
export type Scheme = 'dark' | 'light';

// Dark is the default. The choice is kept while the app is open; saving it
// between launches comes with the real account settings.
let scheme: Scheme = 'dark';
const listeners = new Set<() => void>();

export function setScheme(next: Scheme) {
  scheme = next;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useScheme(): Scheme {
  return useSyncExternalStore(
    subscribe,
    () => scheme,
    () => scheme,
  );
}

export function useTheme() {
  const s = useScheme();
  return { c: colors[s] as Palette, scheme: s, fonts, radius };
}

export { colors, fonts, radius, TAP };
