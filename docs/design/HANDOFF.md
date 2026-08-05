# Handoff: Will It Fit — V1 mobile app

## Overview

"Will It Fit" answers one question for someone mid-furniture-purchase: can this item physically get from the truck to the room? Not "does it look good in the room" — can it pass the lobby door, fit the elevator, pivot the hallway corner, and clear the last doorway.

The V1 scope this handoff covers (per PRD v0.3, Aug 2026):

- Manual dimension entry
- Doorway fit check including tilt-angle math
- Hallway corner pivot check
- Saved Home Profile — doorways, corners, rooms persist between purchases
- Product URL → dimension extraction (3–5 retailers)
- Verdict screen with reasoning and workarounds
- iOS + Android (Expo / React Native is the PRD's chosen framework)

Explicitly **not** in V1: LiDAR, AR, 3D visualisation, room layout planning.

One prototype is included, and it is the design of record:

| File | Direction | Screens |
|---|---|---|
| `Will It Fit FINAL.dc.html` | **Aperture** — dark blueprint. Near-black ground, hairline grid, live tilt dial and to-scale drawings. Complete flow. | 12 |

It covers onboarding, home profile, add checkpoint (door / elevator / corner / stair), item entry (URL + manual tabs), computing, verdict, aperture, why, history, settings and paywall. The centrepiece is the **tilt dial** on the aperture screen.

> **Superseded.** The earlier `Will It Fit V1.dc.html` (Route Ledger, light) and `Will It Fit V2.dc.html` (Aperture, 5 screens) have been removed. Sections below that still describe V1 and V2 side by side predate the FINAL prototype: where they disagree with it, **the FINAL prototype wins**, and the V1 "Route Ledger" light palette is not shipping. These sections have deliberately not been rewritten — the design has not changed, only the reference file.

## About the Design Files

The files in this bundle are **design references created in HTML** — prototypes that show intended look and behaviour. They are **not production code to copy directly**.

They are authored as "Design Components": a single `.dc.html` file per prototype containing a markup template plus a logic class, rendered by a bundled runtime (`support.js`) that maps the template onto React. The device bezel comes from `ios-frame.jsx`. None of that runtime belongs in your app.

The task is to **recreate these designs in the target codebase's environment**, using its established patterns and libraries. Per the PRD that means **Expo / React Native with a shared TypeScript geometry core**. If no environment exists yet, pick the framework appropriate for the project and implement there.

What *is* worth lifting more or less verbatim is the geometry engine described under **Geometry engine** below. In the prototypes it lives in the logic class of each `.dc.html`; in production it should be a standalone, unit-tested TypeScript module with no UI dependency. The PRD is explicit that this module *is* the product.

## Fidelity

**High-fidelity.** Colours, typography, spacing and copy are final-intent. Recreate the UI closely, substituting your codebase's primitives where they exist. Exact values are listed under **Design Tokens**.

Two caveats:

1. **The corner-pivot formula in the prototypes is a placeholder.** See **Geometry engine → Corner**. Do not ship it.
2. **Two statistics in onboarding copy are cited from secondary sources** (58% of returns, 28% purchase hesitancy). PRD sources [1] and [2]. Verify before shipping user-facing copy.

---

## Geometry engine

This is the part that must be correct. Everything else is presentation.

All internal maths is in **inches**. Display conversion to cm happens only at format time (`× 2.54`). Never store cm.

### Item

```ts
type Item = { l: number; d: number; h: number; legs?: number }  // length, depth, height, removable leg height
```

The **minimum cross-section** is what matters for openings, not length:

```ts
const minCross = (it: Item) => Math.min(it.d, it.h)
```

### Checkpoint types

```ts
type Checkpoint =
  | { kind: 'door';   w: number; ht: number }                   // clear width, clear height
  | { kind: 'car';    w: number; dp: number; ceil: number; doorW: number }  // elevator
  | { kind: 'corner'; w1: number; w2: number }                  // two corridor widths
  | { kind: 'stair';  w: number; headroom: number }              // narrowest width, headroom
```

### Doorway

```ts
clearance = cp.w - minCross(item)
```

Orientation guidance:

- `item.d <= cp.w` → goes through upright, no tilt needed
- else if `item.h <= cp.w` → must be turned on end; report the tilt angle
- else → no orientation gets it through

Tilt angle for a diagonal carry, where `hyp = √(d² + h²)`:

```ts
angle = round(acos(min(1, cp.w / hyp)) * 180 / π)
```

**Width presented at an arbitrary tilt `a` (degrees)** — this is what the V2 dial reads out live, and it is genuinely useful maths:

```ts
presented(a) = d · cos(a·π/180) + h · sin(a·π/180)
```

At `a = 0` this is `d`; at `a = 90` it is `h`. The minimum over the sweep is `min(d, h)`, which is why `minCross` is the binding number and why, when `minCross > cp.w`, **no angle works** — a conclusion the UI should state plainly rather than leaving the user to sweep for it.

### Elevator car

```ts
const diag = Math.sqrt(cp.w ** 2 + cp.dp ** 2)
const doorClear = cp.doorW - minCross(item)

if (item.l <= diag) {
  clearance = Math.min(diag - item.l, doorClear)   // lays flat on the diagonal
} else {
  clearance = Math.min(cp.ceil - item.l, doorClear) // must be stood upright
}
```

The upright case is a distinct piece of guidance ("will not lay flat — has to be stood upright in the car") and should surface as such, not just as a number. PRD note: RoomPlan scan sessions cap at five minutes; irrelevant to V1 but relevant to the same screen in V2.

### Corner — ⚠ PLACEHOLDER, DO NOT SHIP

The prototypes use:

```ts
clearance = min(w1, w2) - minCross(item) - max(0, item.l - 72) * 0.1
```

This is a monotone fudge chosen to produce plausible demo numbers. It is not the closed form.

Per PRD Risk 1, the tractable case is a **known rectangle of given length and depth through a right-angled corner of two known corridor widths**, which does have a closed-form solution. (The famous open problem — Moser's moving sofa — concerns finding an *optimal arbitrary shape*, which is not our case.) The real danger the PRD flags: the published literature assumes the sofa stays **flat**, and real movers tilt. 3D tilt through a corner is where no clean published solution exists.

Recommended: implement the flat closed form for V1, validate against physically measured corners, and treat full 3D tilt as v1.5.

### Verdict thresholds

```ts
const TIGHT = 2.0  // inches ≈ 5cm

status =
  clearance < 0     ? "WON'T FIT" :
  clearance < TIGHT ? "TIGHT"     :
                      "FITS"
```

The 2.0 in threshold comes from the 5–10cm wiggle room recommended by Barker and Stonehouse (PRD source [5]) — a confirmed figure. The PRD's v0.2 attribution of a "4 inches" rule to Wayfair was **unverified and should not be used**.

Hand measurements carry **±0.6 in** tolerance. Never ship a bare binary — always a confidence band. This is why anything under 2.0 in is called tight rather than fine, and the UI says so in those words.

### Route verdict

Evaluate every checkpoint. The route verdict is the **worst** checkpoint; the blocker is that checkpoint. Show the whole route regardless — "it gets four checkpoints deep and then stops" is more useful, and more trustworthy, than a single word.

### Demo fixture

The prototype uses this route ("Apartment 4B") and item set, tuned so the story lands: comfortable start, two tight spots, one hard stop at the very last opening.

**Route**

| # | Name | Kind | Dimensions | Note |
|---|---|---|---|---|
| 1 | Building lobby door | door | w 36, ht 84 | Double door, one leaf held open |
| 2 | Service elevator | car | w 48, dp 52, ceil 90, doorW 36 | Pads on request, 5 min hold |
| 3 | Apartment front door | door | w 34, ht 80 | Hinges removable, buys 1.5 in |
| 4 | Hallway corner | corner | w1 40, w2 36 | Right angle, left turn, low ceiling light |
| 5 | Living room doorway | door | w 30, ht 80 | Cased opening — no door to remove |

**Items** (V1 offers all three; V2 uses only the sofa)

| Name | Retailer | L × D × H | legs | Route verdict |
|---|---|---|---|---|
| Grove 3-Seat Sofa | Article | 84 × 38 × 33 | 2.5 | **WON'T FIT** — −3.0 at #5 |
| Halden Loveseat | Joybird | 61 × 34 × 29 | 2 | **TIGHT** — +1.0 at #5 |
| Ilsa Armchair | Wayfair | 30 × 28 × 26 | 1.5 | **FITS** — +4.0 at #5 |

Sofa checkpoint-by-checkpoint: +3.0 FITS · +6.0 FITS (stood upright) · +1.0 TIGHT · +1.8 TIGHT · **−3.0 WON'T FIT**.

Keep this fixture as a regression test.

---

## Design Tokens

### V1 — Route Ledger (light)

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

### V2 — Aperture (dark)

| Token | Value | Use |
|---|---|---|
| Ground | `#0C0B0A` | Screen background |
| Grid | `rgba(242,237,228,.035)` | 26×26px hairline blueprint grid |
| Ivory | `#F2EDE4` | Primary text, primary button fill, dial handle |
| Muted | `#8A8177` | Body copy |
| Faint | `#5C554E` | Labels, captions |
| Terracotta | `#E0714C` | Signal, CTA fill, drawn item outline |
| Terracotta tint | `rgba(224,113,76,.10-.20)` | Selected plan, radial glows |
| Wall | `rgba(242,237,228,.40-.42)` | Drawn architecture |
| Rule | `rgba(242,237,228,.08-.18)` | Separators, secondary borders |
| FITS | `#5FA97F` | — |
| TIGHT | `#E0A94C` | — |
| WON'T FIT | `#F0604A` | — |

Grid is two stacked linear-gradients at 26px:

```css
background-image:
  linear-gradient(rgba(242,237,228,.035) 1px, transparent 1px),
  linear-gradient(90deg, rgba(242,237,228,.035) 1px, transparent 1px);
background-size: 26px 26px;
```

### Typography

Two families throughout, both Google Fonts.

- **Space Grotesk** — all prose and UI labels. Weights 400 / 500 / 700.
- **Space Mono** — every number, unit, code-like label and eyebrow. Weights 400 / 700.

The rule is absolute: **if it is a measurement, it is Space Mono.** This is what makes the app read as an instrument.

| Role | Spec |
|---|---|
| Verdict word (V1) | Grotesk 700, 52px, line-height .95, tracking −.035em |
| Verdict word (V2) | Grotesk 700, 34px, tracking −.03em |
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

Body copy uses `text-wrap: pretty`.

### Geometry, spacing, motion

| Token | Value |
|---|---|
| Radius (V1) | 4px everywhere. 3px on small status pills. Circles only for timeline dots (9px) |
| Radius (V2) | 0. Squared throughout, including buttons |
| Screen padding | 24px horizontal (V1 & V2); 26px on the V2 cover |
| Vertical rhythm | Explicit spacer divs: 4, 5, 6, 7, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30px |
| Button | 17–18px vertical padding, centred, Grotesk 500 16px |
| Row separator | 1px, `rgba(…,.07–.08)`, inset to content |
| Shadows | None in V1 except the V2 dial slab / V1 docket: `0 8px 24px rgba(0,0,0,.5)` and `0 14px 30px rgba(27,25,22,.18)` |
| Dial rotation | `transform .28s cubic-bezier(.32,.72,0,1)` |
| Opening resize | `width .3s ease, margin-left .3s ease` |
| Fake compute delay | 1500ms |

Device frame is 402 × 874 (iPhone), status bar 54px, home indicator 34px.

---

## Screens

### V1 — Route Ledger

Navigation is a single `screen` state. A bottom tab bar (Home / History / Settings) shows on those three screens only.

**1. Onboarding** — three paged panels via a `step` counter, dot indicators (3px × 22px bars, active `#1B1916`). Each panel: terracotta eyebrow, Grotesk 500 34px title, muted body, then a rule with two `key: value` fact rows (mono terracotta key, 30px min-width, Grotesk value). CTA fills; "Skip setup" below in faint. CTAs: Start → Next → Set up my home.

**2. Home Profile** — eyebrow HOME PROFILE + "Edit"; title "Apartment 4B"; "5 checkpoints saved · updated Jul 28"; an inset reassurance note on `#EFE9DF`; then the route as a vertical timeline: 9px hollow circle + 1px connector per row, name left, kind label right in faint mono, spec in terracotta mono, note in faint. Ends with a dashed-circle "Add a checkpoint" row and a filled "Check an item" CTA. Rows are tappable (→ add checkpoint).

**3. Add a checkpoint** — back link; title; a guidance line ("Round down if you are unsure — we would rather warn you twice"); a 4-chip kind picker (Doorway / Hallway corner / Stairwell / Elevator), selected chip inverts to ink fill; two numeric fields in a 2-col grid whose labels change per kind:

| Kind | Field A | Field B | Hint |
|---|---|---|---|
| Doorway | Clear width | Clear height | MEASURE INSIDE THE TRIM |
| Hallway corner | Corridor A | Corridor B | BOTH CORRIDOR WIDTHS |
| Stairwell | Narrowest width | Headroom | AT THE TIGHTEST STEP |
| Elevator | Car depth | Door width | CAR AND DOOR BOTH MATTER |

Focused field gets a terracotta border. Below, a 3-column custom keypad (1–9, `.`, 0, ⌫) writing to the focused field; max 4 significant digits, single decimal point. Primary button is disabled (`#E3DCD1` / `#A39B91`, label "Enter both measurements") until both fields have values.

**4. Add the item** — two tabs, terracotta underline on active.

*Paste a link* — a URL field with a Paste/Clear affordance that fills `article.com/product/grove-3-seat-sofa` and selects the sofa. On paste, an extraction card appears: header strip "PULLED FROM THE PRODUCT PAGE" on `#EFE9DF`, then name, retailer · price, and a 3-column Length / Depth / Height readout in mono 19px. Supported-retailer note names Article, Joybird, Wayfair, West Elm, IKEA. Below, three selectable sample items; selected gets terracotta border + `#EFE9DF` fill. CTA disabled until an item exists.

*Enter dimensions* — 3-column Length / Depth / Height fields, same focus/keypad mechanics, plus the guidance line "Depth is the number that usually decides it, not width." Submitting builds a custom item (converting from cm if the unit toggle is on cm) and runs the check.

**5. Computing** — eyebrow CHECKING, "Walking the route…", then a narrow 220px column listing each checkpoint kind with `ok` / `…` marks. 1500ms, then verdict.

**6. Verdict** — back ("← Change item"); item name + depth as a mono eyebrow; the verdict word at 52px in its status colour; a plain-English subtitle naming the blocker and the shortfall; a bordered confidence chip (status dot + "Confidence high · tolerance ±0.6 in on hand measurements"); then the full checkpoint timeline — dot in status colour, name, status in status colour, the maths line (`Needs 33.0 in · opening 30.0 in −3.0 in`) and the orientation sentence. Primary CTA "Why, and what to do" (or "What to watch for" when the route is clear). Below it, the paywall strip: "Your one free check is used…" + `$4.99`.

**7. Why / fix** — heading THE BLOCKER / THE TIGHT SPOT / THE TIGHTEST POINT in the status colour; blocker name; a 4-row readout card (Opening / Item needs / Short by–Clearance / Verdict at this point) with mono values, the last two in status colour; the tolerance + orientation note; then numbered workarounds (mono terracotta `01`…, Grotesk 500 title, muted body). Copy is generated from the actual numbers — e.g. legs-off gives back exactly `item.legs`, and when that still isn't enough the copy says so. "Save this check" outline button, then the "Guidance, not a guarantee" disclaimer.

**8. History** — four saved checks: name, mono dimensions, date · profile, and an outlined status pill in the verdict colour.

**9. Settings** — an Inches / Centimetres segmented control (active segment inverts to ink) with the note "Everything you have already saved converts. Nothing is re-entered."; a card of rows (Home profiles · 1 saved / Measurement tolerance · ±0.6 in / Warn below · 2.0 in / Retailers we can read · 5); the $4.99 lifetime upsell card on `#F7EDE7`; version footer with the disclaimer.

**10. Paywall** — reached from settings or the verdict strip. Title "One return costs more than this app.", subtitle citing the $55–$108 return cost, then three plans: Free $0, **Lifetime $4.99** (terracotta border, `#EFE9DF` fill, tag WHAT MOST PEOPLE PICK), Pro $19/mo (tag COMING LATER — the PRD marks this tier unvalidated). CTA "Unlock for $4.99"; Restore purchase / Terms / Privacy.

### V2 — Aperture

Five screens: cover → route → aperture → fix → paywall. Units toggle in the top bar of route and aperture.

**Cover** — radial terracotta glow from the top; wordmark and build number; a 196px drawn emblem (a 150×190 opening with terracotta jambs and a 186×132 cross-section rotated −24° behind it); "Measure once. / Never guess again."; the 58% line; ivory CTA "Walk my route"; disclaimer.

**Route** — profile-eyebrow + units chip; item name and mono dimensions; a rule, then the route verdict as a 34px word plus signed delta and a one-line explanation; then the checkpoint list in the **Profile** layout:

- A fixed **100px left gutter** holds the route drawn to scale — one segment per checkpoint, `width = opening × 2.0px`, `box-sizing: border-box`, 2px side rails in the checkpoint's status colour, `rgba(240,96,74,.10)` fill when blocked. Adjacent rows abut so the segments read as one continuously narrowing shaft.
- Text sits in its own column to the right: name, mono spec, and right-aligned signed delta + status. Nothing overlaps the drawing. *(This was an explicit correction: an earlier version centred the text over the rails and was unreadable.)*
- Caption below: "Left column is the route drawn to scale, narrowest last."

Rows tap through to the aperture for that checkpoint, opening at the best angle. Below: terracotta CTA to the fix screen, and an outlined $4.99 row.

**Aperture** — the centrepiece. Header shows CHECKPOINT n OF 5, name, spec. Diagram varies by kind, all drawn at a fixed px-per-inch so they are comparable:

*Doorway (4.4 px/in)* — a 250px stage with centre crosshairs; the item cross-section as a `d × h` rect rotated by the current tilt, transitioning on `.28s cubic-bezier(.32,.72,0,1)`; the opening as two 3px jambs, `box-sizing: border-box`, stopping 26px short of the caption; a 2px horizontal bar showing the presented width. Jamb colour follows status. Caption reads "CROSS-SECTION OVERRUNS THE JAMBS BY 3.0 IN" or "…CLEARS BY…".

Below it: TILT at 44px mono and PRESENTS (`presented(a)`) in the status colour with "into 30.0 in" beneath. Then the **dial** — a 46px pointer-event track (`touch-action: none`, pointer capture on down) mapping x-position to 0–90°, with a terracotta fill to the handle and a 4×30px ivory handle. End labels 0° FLAT / 90° ON END; centred hint reads "BEST ANGLE 90°" or, when nothing clears, **"NO ANGLE CLEARS THIS OPENING"**. Three preset chips (Flat 0° / Tilt 45° / On end 90°), active chip inverts to ivory. A generated note below explains the outcome in words.

*Elevator (2.2 px/in)* — clipped plan view: car floor as a 2px rect, item as a terracotta-outlined `l × d` bar rotated −47°, deliberately overrunning the car to show it will not lay flat. Then the 4-row readout.

*Corner (2.2 px/in)* — plan view of a real turn: outer wall as an L (vertical hairline down the left, horizontal along the bottom), inner wall as the matching L offset by the corridor widths, with the corridor widths labelled. The item bar is centred on the inner corner and rotated −45°, which is where the pivot actually happens. Then the readout.

**Fix** — same structure as V1's Why screen in the dark palette, with each workaround carrying a mono gain line (`BUYS 2.5 IN`, `CLEARS BY 27.0 IN`, `NO ACTION`) colour-coded by whether it helps.

**Paywall** — radial glow, "One return costs more than this app.", the $55–$108 / 150% reverse-logistics line, three plans with Lifetime highlighted, ivory CTA.

---

## Interactions & Behavior

- **Navigation** — a single `screen` string. No router in the prototypes; use your stack navigator.
- **Units** — one `units: 'in' | 'cm'` flag. All maths stays in inches; only the formatter converts (`× 2.54`, 1 decimal for inches, 0 for cm). Toggling re-renders every number on screen at once, including saved data. Manual entry interprets typed values in the current unit and converts on submit.
- **Keypad** — custom, not the OS keyboard. Appends digits to the focused field; `.` inserts a single decimal point (prefixing `0` if empty); `⌫` deletes; cap at 4 significant digits.
- **Field focus** — terracotta 1px border; value colour shifts from placeholder to ink once entered.
- **Disabled CTAs** — every primary action is visibly disabled until its inputs are valid: fill `#E3DCD1`, text `#A39B91`, and the label states what is missing ("Enter both measurements") rather than staying generic.
- **Fake compute** — 1500ms delay with a per-checkpoint progress list. In production this is instant; consider keeping a short beat anyway, since an instant verdict on a high-anxiety question reads as unconsidered.
- **Tilt dial** — pointer down captures the pointer, sets angle from x within the track rect, clamped 0–1 → 0–90 and rounded to whole degrees; move updates while captured; up releases. Every readout and the drawn rotation follow live.
- **Tap targets** — all rows, chips and keys are ≥44px.

## State Management

**V1**

```ts
screen: 'onboard'|'home'|'addcp'|'item'|'computing'|'verdict'|'why'|'history'|'settings'|'paywall'
step: 0|1|2                          // onboarding page
units: 'in'|'cm'
tab: 'url'|'manual'                  // item entry
itemId: string|null                  // selected sample item
pasted: boolean                      // URL field filled
custom: Item|null                    // from manual entry; takes precedence over itemId
cpKind: 'door'|'corner'|'stair'|'elev'
cpA, cpB: string                     // raw keypad strings
cpFocus: 'a'|'b'
manL, manD, manH: string
manFocus: 'l'|'d'|'h'
```

**V2**

```ts
screen: 'cover'|'route'|'aperture'|'fix'|'pay'
units: 'in'|'cm'
cp: number         // selected checkpoint index
angle: number      // 0–90 tilt
dragging: boolean
```

Derived on every render, never stored: the per-checkpoint evaluations, the worst/blocker, the verdict word and colour, the presented width at the current angle, and all workaround copy. Keep it that way — a stale verdict is worse than a slow one.

### Persistence

The prototypes persist nothing. Production needs the **Home Profile** — checkpoints, name, last-updated — saved locally and surviving reinstall where possible, since it is the reason for the $4.99 and the moat against web calculators (PRD Risk 3). Saved checks (history) likewise.

Never clear or overwrite stored measurements without explicit user action.

## Copy notes

Tone is **calm and reassuring**: the user is anxious and mid-purchase. Concrete, specific, quantified — never chirpy, never alarmist.

- Always name the number: "stops 3.0 in short at the living room doorway", not "may not fit".
- Say what a fix is worth: "Legs and back cushions off. Buys 2.5 in."
- Admit when a fix isn't enough: "That still leaves you 0.5 in short, so it is not the answer on its own."
- Offer the way out: the balcony slider, or a size down.
- Every verdict surface carries **"Guidance, not a guarantee."** Per PRD Risk 8 this needs real legal review, not a copy-paste — the precedent cited is the parking-sign app category.

Do not use, without verification: the "4 inches of clearance" rule attributed to Wayfair, the Arhaus non-refundable delivery fee claim, IKEA Place accuracy figures, or the moving-season percentages. All are flagged `[UNVERIFIED]` in PRD v0.3.

## Assets

None. No images, no icon font, no SVG illustration. Every diagram is composed from positioned `div`s with borders and transforms, and all iconography is either absent or replaced by typography. Two Google Font families (Space Grotesk, Space Mono) are the only external dependency.

If your codebase has a brand system, use its fonts and colours instead of these — but keep the mono-for-measurements rule, which is doing real work.

## Files

| File | What it is |
|---|---|
| `Will It Fit FINAL.dc.html` | The prototype — 12 screens, dark Aperture palette, tilt dial. Template + logic class in one file. |
| `ios-frame.jsx` | iPhone bezel, status bar, home indicator. Presentation scaffolding only — do not port. |
| `support.js` | Design Component runtime. Do not port. |

To open the prototype, serve the folder and load `Will It Fit FINAL.dc.html` in a browser. It is self-contained apart from the two files above and the Google Fonts link.

## Next steps, per the PRD

1. Build and test the geometry engine standalone in TypeScript. No UI. Validate against 30+ physically measured doorways and corners. **This is the product.**
2. Decide the ItemFits question — web calculator, or put the budget into ASO. Before any code.
3. Interview 5 movers to validate or kill the Pro tier.
4. Start the curated dimension database — top 500 SKUs, hand-verified.
5. Build the Expo app. Target launch February–March 2027.
