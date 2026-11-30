// Approved app colors (mockups green-lit Nov 30, 2026). Dark is the default.
// Never put the logo on anything but black (#090909).
export const colors = {
  dark: {
    background: '#090909',
    card: '#161616',
    card2: '#1F1F1F',
    line: '#2E2E2E',
    text: '#FBF5EC',
    muted: '#C9D6D4',
    accent: '#2EB8C4',
    button: '#E2BE6E',
    buttonText: '#090909',
    highlight: '#E2BE6E',
    chip: '#0A3F44',
    chipText: '#E2BE6E',
    ok: '#2EB8C4',
    warn: '#E2BE6E',
    bad: '#E9806F',
  },
  light: {
    background: '#FBF5EC',
    card: '#FFFDF8',
    card2: '#F2E5D0',
    line: '#D3CBB8',
    text: '#090909',
    muted: '#46504D',
    accent: '#0B6E78',
    button: '#0B6E78',
    buttonText: '#FFFFFF',
    highlight: '#0B6E78',
    chip: '#DCEBEA',
    chipText: '#0A3F44',
    ok: '#0B6E78',
    warn: '#8A6416',
    bad: '#B0302A',
  },
} as const;

/** Black behind the official logo, the same in both themes. */
export const LOGO_BLACK = '#090909';

export const fonts = {
  heading: 'PlayfairDisplay_700Bold',
  headingHeavy: 'PlayfairDisplay_800ExtraBold',
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  label: 'Cinzel_700Bold',
  /** Dancing Script, only for the deck's "Made to be shared." line. */
  script: 'DancingScript_700Bold',
} as const;

export const radius = { sm: 12, md: 14, lg: 16, xl: 20 } as const;

/** Smallest tap target, in points. */
export const TAP = 44;
