/**
 * Design tokens — "Aperture" (dark).
 *
 * Single source of truth for color, type scale, and spacing. Don't hardcode
 * a hex, font size, or spacer value in a component — reference these tokens.
 *
 * Values from docs/design/TOKENS.md and docs/design/HANDOFF.md, matched
 * against the design of record, docs/design/prototype/Will It Fit FINAL.dc.html.
 */

import '@/global.css';

export const Colors = {
  // Aperture palette
  ground: '#0C0B0A',
  tabBar: '#0A0908',
  grid: 'rgba(242,237,228,.035)',
  ivory: '#F2EDE4',
  muted: '#8A8177',
  faint: '#5C554E',
  terracotta: '#E0714C',
  terracottaTint: 'rgba(224,113,76,.10)',
  terracottaTintStrong: 'rgba(224,113,76,.20)',
  wall: 'rgba(242,237,228,.40)',
  rule: 'rgba(242,237,228,.08)',
  ruleStrong: 'rgba(242,237,228,.18)',
  // Subtle field/panel fills — the prototype inlines these rgba values
  // directly everywhere rather than naming them, but centralizing here keeps
  // the "never hardcode a hex" rule intact.
  surface: 'rgba(242,237,228,.03)',
  disabledFill: 'rgba(242,237,228,.06)',
  fits: '#5FA97F',
  tight: '#E0A94C',
  wontFit: '#F0604A',
} as const;

export type ThemeColor = keyof typeof Colors;

/**
 * Space Grotesk (prose/UI) + Space Mono (every measurement, unit, and
 * eyebrow) — loaded via expo-font in the root layout. The rule is absolute:
 * if it's a measurement, it's mono.
 */
export const FontFamily = {
  grotesk400: 'SpaceGrotesk_400Regular',
  grotesk500: 'SpaceGrotesk_500Medium',
  grotesk700: 'SpaceGrotesk_700Bold',
  mono400: 'SpaceMono_400Regular',
  mono700: 'SpaceMono_700Bold',
} as const;

/** Named type-scale roles. Sizes are representative points within HANDOFF.md's specified ranges. */
export const Typography = {
  verdictWord: { fontFamily: FontFamily.grotesk700, fontSize: 34, lineHeight: 34, letterSpacing: -1.02 },
  display: { fontFamily: FontFamily.grotesk500, fontSize: 34, lineHeight: 36, letterSpacing: -1.02 },
  screenTitle: { fontFamily: FontFamily.grotesk500, fontSize: 27, lineHeight: 30, letterSpacing: -0.54 },
  sectionHeading: { fontFamily: FontFamily.grotesk500, fontSize: 26, lineHeight: 29, letterSpacing: -0.52 },
  rowTitle: { fontFamily: FontFamily.grotesk500, fontSize: 15, lineHeight: 19 },
  body: { fontFamily: FontFamily.grotesk400, fontSize: 15, lineHeight: 23 },
  caption: { fontFamily: FontFamily.grotesk400, fontSize: 12, lineHeight: 17 },
  eyebrow: {
    fontFamily: FontFamily.mono700,
    fontSize: 10,
    letterSpacing: 2.0,
    textTransform: 'uppercase',
  },
  /** The tilt-dial's live angle readout on the aperture screen. */
  dialReadout: { fontFamily: FontFamily.mono700, fontSize: 44, letterSpacing: -1.32 },
  largeMeasurement: { fontFamily: FontFamily.mono700, fontSize: 22 },
  inlineMeasurement: { fontFamily: FontFamily.mono400, fontSize: 12, lineHeight: 17 },
  buttonLabel: { fontFamily: FontFamily.grotesk500, fontSize: 16 },
  statusPill: {
    fontFamily: FontFamily.mono700,
    fontSize: 9.5,
    letterSpacing: 0.86,
    textTransform: 'uppercase',
  },
} as const;

export const Spacing = {
  // Aperture vertical rhythm (TOKENS.md)
  s4: 4,
  s5: 5,
  s6: 6,
  s7: 7,
  s8: 8,
  s10: 10,
  s12: 12,
  s14: 14,
  s16: 16,
  s18: 18,
  s20: 20,
  s22: 22,
  s24: 24,
  s26: 26,
  s28: 28,
  s30: 30,
} as const;

/** Squared throughout, including buttons. */
export const Radius = 0;

export const ScreenPadding = 24;
/** The onboarding screen alone uses the wider Aperture "cover" padding. */
export const CoverScreenPadding = 26;

/** Blueprint grid cell size — see components/ui/blueprint-grid.tsx. */
export const GridSize = 26;
