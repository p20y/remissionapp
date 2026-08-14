import type { TextStyle } from 'react-native';

/**
 * Color tokens, transcribed 1:1 from the CSS custom properties in
 * design/mockups.html (`.scr` for light, `.ph.dark .scr` for dark).
 * Keep these two objects in sync — see the key-set parity test in
 * src/theme/__tests__/tokens.test.ts.
 */
export interface ColorTokens {
  bg: string;
  card: string;
  ink: string;
  sub: string;
  line: string;
  primary: string;
  primarySoft: string;
  good: string;
  goodSoft: string;
  maybe: string;
  maybeSoft: string;
  flare: string;
  flareSoft: string;
  sky: string;
  skySoft: string;
}

export const light: ColorTokens = {
  bg: '#F7FAF9',
  card: '#FFFFFF',
  ink: '#263640',
  sub: '#6B7E8A',
  line: '#E3EAE7',
  primary: '#56706E',
  primarySoft: '#E3EFEE',
  good: '#7FA99B',
  goodSoft: '#E7F1EC',
  maybe: '#96762E',
  maybeSoft: '#F6EBD3',
  flare: '#A85D60',
  flareSoft: '#F3E4E4',
  sky: '#AED4D6',
  skySoft: '#EAF5F5',
};

export const dark: ColorTokens = {
  bg: '#17211F',
  card: '#212F2D',
  ink: '#E8EFED',
  sub: '#93A8A4',
  line: '#2E3E3B',
  primary: '#8FB0AE',
  primarySoft: '#2A3D3C',
  good: '#9BC4B6',
  goodSoft: '#253A32',
  maybe: '#D3B36A',
  maybeSoft: '#3A331F',
  flare: '#C97B7E',
  flareSoft: '#3A2426',
  // design/mockups-v2-teen.html (the source for `sky`) never defines a dark
  // variant. These two values are derived to sit in the same dark palette
  // family as the rest of `dark` above, not transcribed from a mockup.
  sky: '#9FC6C8',
  skySoft: '#243A3C',
};

/** Severity-only accessor so feature code can write `theme.severity.maybe` instead of a raw color name. */
export interface SeverityTokens {
  good: string;
  maybe: string;
  flare: string;
}

export function severityFor(colors: ColorTokens): SeverityTokens {
  return { good: colors.good, maybe: colors.maybe, flare: colors.flare };
}

export function severitySoftFor(colors: ColorTokens): SeverityTokens {
  return { good: colors.goodSoft, maybe: colors.maybeSoft, flare: colors.flareSoft };
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const radii = {
  card: 16, // matches `.card{border-radius:16px}` in design/mockups.html
  control: 12,
  pill: 999,
} as const;

export type TypeScaleKey = 'h1' | 'body' | 'sub' | 'label' | 'footnote';

/** Mirrors the mockups' type scale (h1a / sub / lbl / foot-note). */
export const type: Record<TypeScaleKey, TextStyle> = {
  h1: { fontSize: 22, fontWeight: '700' },
  body: { fontSize: 15, fontWeight: '400' },
  sub: { fontSize: 13.5, fontWeight: '400' },
  label: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.1, // CSS `.lbl` uses letter-spacing: .1em at 11px
  },
  footnote: { fontSize: 10, fontStyle: 'italic' },
};
