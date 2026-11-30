import { useSyncExternalStore } from 'react';
import { useColorScheme } from 'react-native';

import { colors, fonts, radius, TAP } from './colors';

export type Palette = Record<keyof (typeof colors)['dark'], string>;
export type Scheme = 'dark' | 'light';
/** What the person picked in Account › Appearance. */
export type SchemePref = Scheme | 'system';

// Dark is the default. The choice is kept while the app is open; saving it
// between launches comes with the real account settings.
let pref: SchemePref = 'dark';
const listeners = new Set<() => void>();

export function setScheme(next: SchemePref) {
  pref = next;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useSchemePref(): SchemePref {
  return useSyncExternalStore(
    subscribe,
    () => pref,
    () => pref,
  );
}

export function useScheme(): Scheme {
  const p = useSchemePref();
  const phone = useColorScheme();
  if (p === 'system') return phone === 'light' ? 'light' : 'dark';
  return p;
}

export function useTheme() {
  const s = useScheme();
  return { c: colors[s] as Palette, scheme: s, fonts, radius };
}

export { colors, fonts, radius, TAP };
