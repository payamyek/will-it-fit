/**
 * Design tokens — V1 "Route Ledger" (light).
 *
 * Single source of truth for color, type scale, and spacing. Don't hardcode
 * a hex, font size, or spacer value in a component — reference these tokens.
 *
 * Values from docs/design/TOKENS.md and docs/design/HANDOFF.md.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  // Route Ledger palette
  paper: '#F5F1EA',
  panel: '#FFFFFF',
  panelAlt: '#EFE9DF',
  ink: '#1B1916',
  ink2: '#5E5750',
  muted: '#79726A',
  faint: '#A39B91',
  placeholder: '#CFC7BC',
  disabledFill: '#E3DCD1',
  terracotta: '#C05A38',
  terracottaDark: '#8F3F26',
  terracottaTint: '#F7EDE7',
  rule: 'rgba(27,25,22,.10)',
  ruleFaint: 'rgba(27,25,22,.07)',
  fits: '#2F6B4F',
  tight: '#B07A1E',
  wontFit: '#A32E1E',

  // Legacy aliases — consumed only by the default Expo boilerplate
  // (app-tabs, index/explore screens, hint-row, web-badge, collapsible),
  // which the app-shell rebuild replaces. Remove alongside that work.
  get text() {
    return this.ink;
  },
  get background() {
    return this.paper;
  },
  get backgroundElement() {
    return this.panel;
  },
  get backgroundSelected() {
    return this.panelAlt;
  },
  get textSecondary() {
    return this.muted;
  },
} as const;

export type ThemeColor = keyof typeof Colors;

/** System fonts — used only by boilerplate not yet re-skinned. New V1 work uses FontFamily below. */
export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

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
  verdictWord: { fontFamily: FontFamily.grotesk700, fontSize: 52, lineHeight: 49, letterSpacing: -1.82 },
  display: { fontFamily: FontFamily.grotesk500, fontSize: 40, lineHeight: 41, letterSpacing: -1.4 },
  screenTitle: { fontFamily: FontFamily.grotesk500, fontSize: 28, lineHeight: 30, letterSpacing: -0.63 },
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
  // V1 Route Ledger vertical rhythm (TOKENS.md) — use these for new work.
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

  // Legacy aliases — consumed only by the default Expo boilerplate (see
  // Colors above). Remove alongside that work.
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

/** Squared throughout, including buttons. */
export const Radius = 4;

export const ScreenPadding = 24;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
