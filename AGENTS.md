# Will It Fit

A mobile app that answers one question for someone mid-furniture-purchase:
**can this item physically get from the truck to the room?**

Not "does it look good in the room" — can it pass the lobby door, fit the
elevator, pivot the hallway corner, and clear the last doorway.

Expo / React Native, iOS + Android, shared TypeScript geometry core.

---

## ⚠ Read this before writing any Expo code

**Expo has changed.** Read the exact versioned docs at
https://docs.expo.dev/versions/v57.0.0/ before writing any code.

This project is on **Expo SDK 57 / React Native 0.86 / React 19.2 / TypeScript 6**,
with `expo-router` (typed routes) and the React Compiler enabled. Patterns from
older SDKs, and anything you remember about Expo generally, are likely wrong.
Check the versioned docs. Do not guess an API.

---

## Where things live

| Document | Read it when |
|---|---|
| [`docs/PRD.md`](docs/PRD.md) | Any question about scope, pricing, users, risks, or *why*. Product decisions come from here. |
| [`docs/design/HANDOFF.md`](docs/design/HANDOFF.md) | **Before building any screen.** Screen-by-screen specs, interactions, state shape, copy notes. |
| [`docs/design/TOKENS.md`](docs/design/TOKENS.md) | Distilled palette + type scale. Inlined below. |
| `docs/design/prototype/Will It Fit FINAL.dc.html` | **The** visual reference — complete 12-screen flow. Serve the folder and open in a browser. |

@docs/design/TOKENS.md

### The prototype files are **not** production code

`docs/design/prototype/` contains "Design Component" files — a markup template
plus a logic class, rendered by a bundled runtime. **Never port `support.js` or
`ios-frame.jsx`.** They are the prototype's runtime and device bezel. Recreate the
designs in React Native using this codebase's patterns instead.

The one exception is the **geometry maths**, which should be lifted essentially
verbatim into a standalone module. See below.

---

## Visual direction: V2 "Aperture"

We are shipping **Aperture** — the dark blueprint direction. Near-black ground,
hairline grid, squared corners, live tilt dial and to-scale drawings.

`Will It Fit FINAL.dc.html` is the single design of record and covers the **whole
flow in Aperture**: onboarding, home profile, add checkpoint (door / elevator /
corner / stair), item entry (URL + manual), computing, verdict, aperture, why,
history, settings, paywall. There is no longer a second direction to reconcile —
the old V1 "Route Ledger" and 5-screen V2 prototypes have been deleted.

Where `HANDOFF.md` still discusses V1 vs V2, it predates this file: **the FINAL
prototype wins.** Do not invent flows — they are specified in `HANDOFF.md`.

The centrepiece is the **tilt dial** on the aperture screen. It is the interaction
the whole design is built around. Get it right.

---

## The geometry engine

**This is the product.** Everything else is presentation. Per the PRD's #1 next
step, it gets built and unit-tested **standalone in TypeScript, with no UI
dependency**, before screens are built.

Location: `src/core/geometry/`. No React imports in that directory, ever.

### Units — non-negotiable

**All internal maths is in inches.** Conversion to cm happens *only* at format
time (`× 2.54`). **Never store cm.** Never do maths on a converted value.

Formatter: 1 decimal for inches, 0 for cm.

### Types

```ts
type Item = { l: number; d: number; h: number; legs?: number }  // length, depth, height, removable leg height

type Checkpoint =
  | { kind: 'door';   w: number; ht: number }                              // clear width, clear height
  | { kind: 'car';    w: number; dp: number; ceil: number; doorW: number } // elevator
  | { kind: 'corner'; w1: number; w2: number }                             // two corridor widths
  | { kind: 'stair';  w: number; headroom: number }                        // narrowest width, headroom
```

### Minimum cross-section

The binding number for openings is **not** length:

```ts
const minCross = (it: Item) => Math.min(it.d, it.h)
```

### Doorway

```ts
clearance = cp.w - minCross(item)
```

Orientation guidance:

- `item.d <= cp.w` → goes through upright, no tilt needed
- else if `item.h <= cp.w` → must be turned on end; report the tilt angle
- else → **no orientation gets it through**

Tilt angle for a diagonal carry, `hyp = √(d² + h²)`:

```ts
angle = round(acos(min(1, cp.w / hyp)) * 180 / Math.PI)
```

Width presented at an arbitrary tilt `a` (degrees) — this is what the dial reads
out live:

```ts
presented(a) = d * cos(a * Math.PI / 180) + h * sin(a * Math.PI / 180)
```

At `a = 0` this is `d`; at `a = 90` it is `h`. The minimum over the sweep is
`min(d, h)` — which is why `minCross` is binding, and why when `minCross > cp.w`
**no angle works.** The UI must state that plainly rather than letting the user
sweep the dial hunting for an angle that does not exist.

### Elevator car

```ts
const diag = Math.sqrt(cp.w ** 2 + cp.dp ** 2)
const doorClear = cp.doorW - minCross(item)

if (item.l <= diag) {
  clearance = Math.min(diag - item.l, doorClear)    // lays flat on the diagonal
} else {
  clearance = Math.min(cp.ceil - item.l, doorClear) // must be stood upright
}
```

The upright case is distinct guidance — *"will not lay flat, has to be stood
upright in the car"* — and must surface as a sentence, not just a number.

### Corner — ⚠ PLACEHOLDER, DO NOT SHIP

The prototype uses a monotone fudge chosen to produce plausible demo numbers:

```ts
// ⚠ NOT the closed form. Demo only.
clearance = min(w1, w2) - minCross(item) - max(0, item.l - 72) * 0.1
```

Per PRD Risk 1: the tractable case is a **known rectangle through a right-angled
corner of two known corridor widths**, which *does* have a closed-form solution.
(Moser's moving sofa problem concerns an *optimal arbitrary shape* — not our case.)

The real danger: published literature assumes the sofa stays **flat**. Real movers
tilt, and 3D tilt through a corner has no clean published solution.

**Plan:** implement the flat closed form for V1, validate against physically
measured corners, treat full 3D tilt as v1.5. If you touch the corner code,
leave the warning comment in place until the closed form lands.

### Verdict thresholds

```ts
const TIGHT = 2.0  // inches ≈ 5cm

status =
  clearance < 0     ? "WON'T FIT" :
  clearance < TIGHT ? "TIGHT"     :
                      "FITS"
```

`2.0 in` comes from the 5–10cm wiggle room recommended by Barker and Stonehouse
(PRD source [5]) — a confirmed figure. The "4 inches" rule attributed to Wayfair
in PRD v0.2 was **unverified and must not be used.**

Hand measurements carry **±0.6 in** tolerance. **Never ship a bare binary** —
always a confidence band. This is why anything under 2.0 in is called *tight*
rather than *fine*, and the UI says so in those words.

### Route verdict

Evaluate **every** checkpoint. The route verdict is the **worst** checkpoint; the
blocker is that checkpoint. Show the whole route regardless — "it gets four
checkpoints deep and then stops" is more useful, and more trustworthy, than a
single word.

### Regression fixture

Keep this as a permanent test. The prototype uses it, tuned so the story lands:
comfortable start, two tight spots, one hard stop at the last opening.

**Route — "Apartment 4B"**

| # | Name | Kind | Dimensions | Note |
|---|---|---|---|---|
| 1 | Building lobby door | door | w 36, ht 84 | Double door, one leaf held open |
| 2 | Service elevator | car | w 48, dp 52, ceil 90, doorW 36 | Pads on request, 5 min hold |
| 3 | Apartment front door | door | w 34, ht 80 | Hinges removable, buys 1.5 in |
| 4 | Hallway corner | corner | w1 40, w2 36 | Right angle, left turn, low ceiling light |
| 5 | Living room doorway | door | w 30, ht 80 | Cased opening — no door to remove |

**Items**

| Name | Retailer | L × D × H | legs | Route verdict |
|---|---|---|---|---|
| Grove 3-Seat Sofa | Article | 84 × 38 × 33 | 2.5 | **WON'T FIT** — −3.0 at #5 |
| Halden Loveseat | Joybird | 61 × 34 × 29 | 2 | **TIGHT** — +1.0 at #5 |
| Ilsa Armchair | Wayfair | 30 × 28 × 26 | 1.5 | **FITS** — +4.0 at #5 |

Sofa, checkpoint by checkpoint:
`+3.0 FITS · +6.0 FITS (stood upright) · +1.0 TIGHT · +1.8 TIGHT · −3.0 WON'T FIT`

---

## App conventions

- **Source lives in `src/`.** Routes in `src/app/` (expo-router, file-based, typed
  routes on). Shared UI in `src/components/`, hooks in `src/hooks/`, tokens in
  `src/constants/theme.ts`, geometry in `src/core/geometry/`.
- **Filenames are kebab-case** (`themed-text.tsx`), matching what's already there.
- **Derive, never store.** Per-checkpoint evaluations, the worst/blocker, the
  verdict word and colour, the presented width at the current angle, and all
  workaround copy are computed on every render. A stale verdict is worse than a
  slow one.
- **Units are a single `'in' | 'cm'` flag.** Toggling re-renders every number on
  screen at once, including saved data. Manual entry interprets typed values in
  the current unit and converts on submit.
- **Custom keypad, not the OS keyboard.** Appends digits to the focused field;
  `.` inserts a single decimal point (prefixing `0` if empty); `⌫` deletes; cap at
  4 significant digits.
- **Disabled CTAs say what's missing.** "Enter both measurements", not a greyed-out
  generic label.
- **Tap targets ≥ 44px.** All rows, chips and keys.
- **Keep the 1500ms compute beat.** In production the maths is instant, but an
  instant verdict on a high-anxiety question reads as unconsidered.

### Persistence

The **Home Profile** — checkpoints, name, last-updated — must persist locally and
survive reinstall where possible. It is the reason for the $4.99 and the moat
against web calculators (PRD Risk 3). Saved checks (history) likewise.

**Never clear or overwrite stored measurements without explicit user action.**

---

## Copy rules

Tone is **calm and reassuring**. The user is anxious and mid-purchase. Concrete,
specific, quantified — never chirpy, never alarmist.

- **Always name the number.** "Stops 3.0 in short at the living room doorway," not
  "may not fit."
- **Say what a fix is worth.** "Legs and back cushions off. Buys 2.5 in."
- **Admit when a fix isn't enough.** "That still leaves you 0.5 in short, so it is
  not the answer on its own."
- **Offer the way out** — the balcony slider, or a size down.
- Every verdict surface carries **"Guidance, not a guarantee."** Per PRD Risk 8
  this needs real legal review before launch, not a copy-paste.

### Do not use in user-facing copy without verification

All flagged `[UNVERIFIED]` in PRD v0.3:

- The "4 inches of clearance" rule attributed to Wayfair
- The Arhaus non-refundable delivery fee claim
- IKEA Place accuracy figures
- Moving-season percentages
- The 58% of returns and 28% purchase-hesitancy stats used in onboarding copy
  (PRD sources [1] and [2] — secondary sources; verify before shipping)

---

## Commands

```bash
npm start          # expo start
npm run ios        # expo start --ios
npm run android    # expo start --android
npm run web        # expo start --web
npm run lint       # expo lint
```

No test runner is configured yet. **Set one up before writing the geometry
engine** — Jest via `jest-expo`, per
https://docs.expo.dev/develop/unit-testing/. The engine is the product; it does
not ship untested.

---

## Working agreements

- **Don't guess an Expo API.** Check the v57 docs.
- **Don't invent product decisions.** They're in `docs/PRD.md`.
- **Don't invent screens.** They're in `docs/design/HANDOFF.md`.
- **Don't hardcode colours or type sizes.** They're in `src/constants/theme.ts`.
- **Don't ship the placeholder corner formula.**
