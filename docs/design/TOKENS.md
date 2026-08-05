# Design Tokens — "Aperture" (dark)

**This is the shipping direction**, as drawn in
[`prototype/Will It Fit FINAL.dc.html`](./prototype/Will%20It%20Fit%20FINAL.dc.html).
Put these in `src/constants/theme.ts` as the single source of truth. Never
hardcode a hex in a component.

Full design detail — screen-by-screen breakdowns, interaction specs, copy notes —
lives in [`HANDOFF.md`](./HANDOFF.md).

---

## Colour

| Token | Value | Use |
|---|---|---|
| `ground` | `#0C0B0A` | Screen background |
| `grid` | `rgba(242,237,228,.035)` | 26×26px hairline blueprint grid |
| `ivory` | `#F2EDE4` | Primary text, primary button fill, dial handle |
| `muted` | `#8A8177` | Body copy |
| `faint` | `#5C554E` | Labels, captions |
| `terracotta` | `#E0714C` | Signal, CTA fill, drawn item outline |
| `terracottaTint` | `rgba(224,113,76,.10)` – `.20` | Selected plan, radial glows |
| `wall` | `rgba(242,237,228,.40)` – `.42` | Drawn architecture |
| `rule` | `rgba(242,237,228,.08)` – `.18` | Separators, secondary borders |
| `fits` | `#5FA97F` | Status — FITS |
| `tight` | `#E0A94C` | Status — TIGHT |
| `wontFit` | `#F0604A` | Status — WON'T FIT |

### Blueprint grid

The prototype uses two stacked CSS linear-gradients at 26px. **React Native has no
`background-image`.** Reimplement as either a tiled `expo-image` asset or a
`react-native-svg` `<Pattern>` — do not try to port the CSS.

```css
/* prototype reference only */
background-image:
  linear-gradient(rgba(242,237,228,.035) 1px, transparent 1px),
  linear-gradient(90deg, rgba(242,237,228,.035) 1px, transparent 1px);
background-size: 26px 26px;
```

---

## Typography

Two families, both Google Fonts, loaded via `expo-font`:

- **Space Grotesk** — all prose and UI labels. Weights 400 / 500 / 700.
- **Space Mono** — every number, unit, code-like label and eyebrow. Weights 400 / 700.

> **The rule is absolute: if it is a measurement, it is Space Mono.**
> This is what makes the app read as an instrument rather than a form.

| Role | Spec |
|---|---|
| Verdict word | Grotesk 700, 34px, tracking −.03em |
| Display / cover | Grotesk 500, 40px, line-height 1.02, tracking −.035em |
| Screen title | Grotesk 500, 26–30px, line-height 1.05–1.1, tracking −.02 to −.025em |
| Section heading | Grotesk 500, 25–27px, tracking −.02em |
| Row title | Grotesk 500, 14–15px, line-height 1.25 |
| Body | Grotesk 400, 13–16px, line-height 1.5–1.55 |
| Caption | Grotesk 400, 11–12.5px, line-height 1.4–1.5 |
| Eyebrow | Mono 700, 9–10px, tracking .14–.26em, uppercase |
| Dial angle readout | Mono 700, 44px, tracking −.03em |
| Large measurement | Mono 700, 19–26px |
| Inline measurement | Mono 400, 11–12.5px, line-height 1.4–1.5 |
| Status pill | Mono 700, 9–9.5px, tracking .08–.1em, uppercase |

RN has no `text-wrap: pretty` — ignore that prototype property.

---

## Geometry, spacing, motion

| Token | Value |
|---|---|
| Radius | **0.** Squared throughout, including buttons. |
| Screen padding | 24px horizontal; 26px on the cover |
| Vertical rhythm | Explicit spacers: 4, 5, 6, 7, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30px |
| Button | 17–18px vertical padding, centred, Grotesk 500 16px |
| Row separator | 1px, `rgba(242,237,228,.08–.18)`, inset to content |
| Shadow | Dial slab only: `0 8px 24px rgba(0,0,0,.5)` |
| Dial rotation | `.28s cubic-bezier(.32,.72,0,1)` — use Reanimated `withTiming` + `Easing.bezier(.32,.72,0,1)` |
| Opening resize | `.3s ease` on width and offset |
| Fake compute delay | 1500ms |

Prototype device frame is 402 × 874 (iPhone). **Do not hardcode it** — use
`useWindowDimensions` and `react-native-safe-area-context`.

---

## Drawing scales

All diagrams are drawn at a fixed px-per-inch so checkpoints are visually
comparable to each other:

| Diagram | Scale |
|---|---|
| Doorway aperture | 4.4 px/in |
| Elevator plan | 2.2 px/in |
| Corner plan | 2.2 px/in |
| Route gutter segments | 2.0 px/in (`width = opening × 2.0`) |

---

## Assets

**None.** No images, no icon font, no SVG illustration files. Every diagram in the
prototype is composed from positioned `div`s with borders and transforms.

In React Native, rebuild these with `react-native-svg` or absolutely-positioned
`View`s with `transform`. Space Grotesk + Space Mono are the only external
dependency.

---

## "Route Ledger" (light) — retired, historical record only

The abandoned light direction. Its prototype has been deleted and
`Will It Fit FINAL.dc.html` now covers the whole flow in Aperture. **Do not use
these values.** Kept only so old screenshots and comments can be decoded.

| Token | Value | Use |
|---|---|---|
| Paper | `#F5F1EA` | Screen background |
| Panel | `#FFFFFF` | Cards, inputs, keypad keys |
| Panel alt | `#EFE9DF` | Inset notes, tab bar, selected item |
| Ink | `#1B1916` | Primary text, primary button fill |
| Ink 2 | `#5E5750` | Body copy on paper |
| Muted | `#79726A` | Secondary text, mono readouts |
| Faint | `#A39B91` | Labels, captions, inactive tabs |
| Placeholder | `#CFC7BC` | Empty field values |
| Disabled fill | `#E3DCD1` | Inactive primary button |
| Terracotta | `#C05A38` | Signal, eyebrows, active underline, focus ring |
| Terracotta dark | `#8F3F26` | Terracotta text on tinted background |
| Terracotta tint | `#F7EDE7` | Paywall / upsell card |
| Rule | `rgba(27,25,22,.10)` | Card borders |
| Rule faint | `rgba(27,25,22,.07)` | Row separators |
| FITS | `#2F6B4F` | — |
| TIGHT | `#B07A1E` | — |
| WON'T FIT | `#A32E1E` | — |

V1 uses 4px radii everywhere (3px on small status pills, 9px circles for timeline
dots). Aperture squares all of it.
