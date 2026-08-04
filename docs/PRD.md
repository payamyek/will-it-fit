# Will It Fit — Product Requirements Document

**Version 0.3 (Sourced) · August 4, 2026 · Owner: Payam · Status: Pre-build**

> Mirror of the canonical Google Doc:
> https://docs.google.com/document/d/1lffAN5uq9MEcqw0uN2oG_y_UQQYVN6K4UolnXLGxamA/edit
>
> This supersedes v0.1 and v0.2. Every quantitative claim carries a source.
> Claims marked `[UNVERIFIED]` are **hypotheses, not findings** — do not put
> them in shipped copy, marketing, or code comments without checking first.

---

## 1. Problem

People buy large furniture and it doesn't fit — not through the front door, not around the hallway corner, not into the elevator.

- Size and space mismatch drives **~58%** of furniture returns, ahead of colour/material gap (~44%) and transit damage (~31%). [1]
- Base return rate is contested: published figures span 8%–23%. **19–23%** is the reasonable model for an online-first furniture brand; 22.7% a working midpoint. [1] The source itself calls the spread "wide enough to be useless."
- One large furniture return costs the retailer **$55–$108** all-in. Reverse logistics on a sofa runs **100–150%** of the original delivery charge — a single return can erase 50–100% of gross margin. [1]
- uShip study of US adults who bought an oversized item in the past year: 21% arrived damaged, 15% never arrived, **28% hesitant** to buy oversized items online. [2]

### Why existing options fail

| Option | Why it falls short |
|---|---|
| Web calculators (ItemFits et al.) | Manual entry, no route awareness, desktop-bound at the exact moment the user is in a hallway with a tape measure. **See Risk 3 — stronger competitor than v0.1 assumed.** [3] |
| Retailer AR (IKEA Place, Wayfair 3D Room Planner) | Answers "does it look right in the room," not "can it physically get there." Single-catalogue. |
| Retailer PDF guides | Static, math left to the customer. Joybird's guide asks buyers to measure every internal door, handrails, doorknobs, trim, hinges, gates, porches, lobbies. [4] Barker and Stonehouse advise 5–10cm wiggle room and walking the full route. [5] |

`[UNVERIFIED]` v0.2 attributed a "4 inches of clearance" rule to Wayfair and a non-refundable delivery fee policy to Arhaus. Neither confirmed. The **5–10cm** figure from Barker and Stonehouse [5] is confirmed and is the substitute for the TIGHT threshold.

---

## 2. Target users

**Primary (v1) — homeowners and renters mid-purchase**

- Trigger: about to buy a large item, or already bought and panicking pre-delivery
- High intent, short window, actively seeking reassurance
- Frequency: 2–6x/year if we capture the whole home rather than one sofa

**Secondary (v2+) — the trade**

- Movers, delivery crews, interior designers, stagers, estate liquidators
- **STATUS: UNVALIDATED.** Zero interviews conducted. Every claim about this segment is an assumption. See Risk 7.

---

## 3. The product

A mobile app that answers one question with confidence: **WILL IT FIT?**

1. **Capture the route** — front door, hallway, corner, stairwell, elevator, destination room
2. **Add the item** — paste a product URL, or enter dimensions manually
3. **Get a verdict** — FITS / TIGHT / WON'T FIT
4. **Understand why** — which measurement is the blocker, required tilt angle, workarounds (door off hinges, cushions out, legs removed)

The differentiator is not measurement. It is **the geometry engine and the plain-English verdict.**

---

## 4. Scope

**V1 — MVP**

- Manual dimension entry
- Doorway fit check including tilt-angle math
- Hallway corner pivot check
- Saved Home Profile — doorways, corners, rooms persist between purchases
- Product URL → dimension extraction (3–5 retailers to start)
- Verdict screen with reasoning and workarounds
- iOS + Android

**NOT in v1:** LiDAR, AR, 3D visualisation, room layout planning.

**V2** — LiDAR scanning via Apple RoomPlan, wrapped as a custom Expo Module in Swift. iOS Pro devices only. Premium convenience, not the core product.

**V3** — Pro tier: multi-property profiles, client-shareable PDF reports, team seats. Gated on Risk 7 validation.

---

## 5. Technical approach

**Framework: Expo (React Native)**

- **OTA updates.** Bug fixes ship in minutes vs. an App Store review cycle. Critical when the product is a correctness engine.
- **Shared geometry engine.** TypeScript core also runs on web.
- **Android is one build command** in v1, since manual entry has no hardware dependency.

RoomPlan is a Swift API using camera + LiDAR to create a 3D floor plan including dimensions and furniture types. [6] Any React Native path wraps that same native code. A community wrapper exists (`expo-roomplan`, exposing a `useRoomPlan` hook) [7]; a custom Expo Module is the more controllable option.

### Hardware constraints

- **LiDAR availability** — iPhone 12 Pro / 12 Pro Max / 13 Pro / 13 Pro Max and later, plus LiDAR iPad Pros. Requires iOS 16+. [8] RoomPlan does not work at all without LiDAR. [9]
- **Simulator** — LiDAR is exposed through ARKit/RoomPlan, not as a raw sensor; no public Android equivalent. [10] Scan development requires a tethered physical device. iPhone 14 Pro Max on hand qualifies.
- **Session cap** — RoomPlan scan sessions should not exceed **five minutes**. [9]
- **Precision** — true 3D depth map to ~5m, cm-level accuracy on walls and doors. [10] A 2-inch (5cm) decision is at the edge of the sensor's comfort. **Build in margin.**
- **Dev machine** — MacBook Air M5, 10-core CPU, 16GB base. [11][12] Sufficient; EAS Build handles native compilation.

---

## 6. Pricing

| Tier | Price | Includes |
|---|---|---|
| Free | $0 | One full check and verdict |
| **Lifetime** | **$4.99 one-time** | Unlimited checks, saved Home Profile |
| Pro | $19/mo | Multi-property, client PDF reports, team seats `[UNVALIDATED]` |

**Reasoning**

- **Not paid-at-install.** ~3% of US store installs are paid-upfront vs. ~75% freemium + IAP and 20% subscription. [13] A paid listing starves ASO ranking and review volume. Paid-upfront works where value is legible before opening the app [14] — but combined with LiDAR device restrictions, users would pay, open, and discover incompatibility.
- **Paywall lands on the verdict.** 50% of all paid conversions happen on Day 0. [15]
- **Not $2.99/mo.** Episodic usage means 1–2 billing cycles before cancel. Median LTV is $10.69/user/year for low-priced apps vs. $62.19 for high-priced — a 5.8x gap from pricing alone. [16]
- **Do not rely on forgotten subscriptions.** ~72% of annual subscribers cancelled within year one in 2026, up from ~56% in 2025. [17]
- **If any monthly plan ships, anchor annual.** Annual retains 44.1% at 12 months; monthly 17.5%; weekly 3.4%. [18]
- **Hybrid is normal.** 63.5% of apps are subscription-only; 23.2% run subscriptions plus a lifetime purchase. [19]

Net per $4.99 sale ≈ **$4.24** under Apple's Small Business Program (15%).

---

## 7. Success metrics

**First 90 days**

- Verdict paywall conversion: **>8%**
- Check completion rate: **>60%**
- Refund rate: **<2%**
- Verdict accuracy complaints: **<0.5%** of checks

**Gate to build V2 (LiDAR):** 1,000+ lifetime unlocks **AND** qualitative evidence that manual-entry friction is the top complaint. If manual entry converts poorly, LiDAR will not save it.

---

## 8. Risk register

### Risk 1 — Geometry engine correctness `[HIGHEST]`

The general form is a famous open problem. The **moving sofa problem** (Moser, 1966) asks for the planar shape of maximal area that can move around a right-angled corner in a unit-width hallway; unsolved until Jineon Baek's 2024 proof. [20]

**Why that does not block us:** the open problem concerns finding an *optimal arbitrary shape*. Our case is the tractable special case — a **known rectangle of given length and depth through a corner of two known corridor widths**. That has a closed-form solution.

**Where the real danger is:** the literature assumes the sofa stays **flat**. Real movers tilt. Our engine must handle 3D tilt, and that is precisely where no clean published solution exists.

**Mitigations:** ship a confidence band, never a bare binary; use 5–10cm [5] as the TIGHT threshold; build a physical test suite of **30+ real doorways and corners measured by hand** before launch; treat full 3D tilt as v1.5.

### Risk 2 — LiDAR addressable market `[CORRECTED]`

v0.1 said "roughly a fifth of iPhone users." v0.2 revised to 35–45% on TelemetryDeck device-share data that could not be independently verified. **Treat addressable share as UNKNOWN** pending a proper device-share pull. Confirmed: the feature is Pro-only from iPhone 12 Pro forward. [8]

### Risk 3 — SEO competition `[WORSE THAN v0.1 ASSUMED — material]`

ItemFits is not a simple calculator. It is a built-out programmatic SEO site already occupying our planned territory:

- A doorway calculator segmented by size (28/30/32/36 inch) returning fits/tight/won't-fit **plus the exact tilt angle**. [3]
- A corner-pivot page running the same four-variable model we described as core IP — corner pivot math, inside wall clearance, outside wall clearance, furniture sliders. [21]
- A room fit calculator covering door swing radius, window/radiator obstructions, walking-path clearance. [22]

**Implication:** the free web calculator is not a cheap SEO wedge. Our defensible edge is the mobile-native part — you are physically standing in the hallway. ItemFits cannot capture your route, save a Home Profile, or scan.

### Risk 4 — Retailers ship this natively `[LOW]`

Retailer AR optimises for placement aesthetics, not delivery route. No single retailer will go cross-catalogue, which is our structural advantage. `[UNVERIFIED — v0.2 cited IKEA Place accuracy and Wayfair 3D Room Planner behaviour not independently confirmed.]`

### Risk 5 — Product dimension data `[SOLVABLE BUT FRAGILE]`

Third-party scraping intermediaries expose furniture measurements but are unofficial, carry ToS exposure, and break when sites change. **Recommendation:** curate a hand-verified database of the top ~500 large-furniture SKUs across 5 retailers. Slower, but an asset we own and a moat ItemFits lacks. Manual entry + AI text parsing as universal fallback.

### Risk 6 — Seasonality `[reframe as launch timing]`

`[UNVERIFIED]` v0.2 claimed 60%+ of US moves happen May–September with peaks June 30, July 31, August 1. Directionally consistent with industry knowledge, specific figures unconfirmed. Planning implication stands: **launch February–March 2027** to have spring for correctness bugs before the summer window.

### Risk 7 — Pro tier unvalidated `[OPEN]`

No interviews conducted. $19/mo is an assumption wearing a price tag. Only confirmed: Business is among the purest subscription categories at 76.5% subscription-only. [19] That says nothing about movers. **Do not build this tier before talking to 5+ movers or delivery crews.**

### Risk 8 — Liability `[MANAGEABLE]`

Precedent exists in the parking-sign app category: apps state outright that they help interpret rules but are not a legal guarantee. Adopt equivalent language: **"Guidance, not a guarantee."** Needs real legal review, not a copy-paste.

---

## 9. Next steps

1. **Build and test the geometry engine standalone in TypeScript. No UI.** Validate against 30+ physically measured doorways and corners. **This is the product.**
2. Decide the ItemFits question — is the web calculator still worth building, or does the budget go to ASO? Decide before any code.
3. Interview 5 movers to validate or kill the Pro tier.
4. Start the curated dimension database — top 500 SKUs, hand-verified.
5. Build the Expo app. Target launch **February–March 2027**.

---

## 10. What changed from v0.2, and why

- **CORRECTED** — "1 in 5 furniture returns come down to measuring mistakes." Came from a furniture retailer's own blog with no citation. Replaced with the better-sourced 58% size/space mismatch figure and the 19–23% base return rate. [1] The corrected number is *stronger* for us.
- **DOWNGRADED** — Risk 2 LiDAR market share. v0.2's 35–45% rested on an unverifiable TelemetryDeck figure. Now marked unknown.
- **FLAGGED** — Wayfair 4" clearance, Arhaus non-refundable fees, IKEA Place 98% accuracy, moving-season percentages. All appeared in v0.2 without verification. Marked `[UNVERIFIED]` rather than deleted, because they may well be true — they just are not confirmed.

**Note on source quality:** much of the app-market data comes from vendor blogs and consultancies rather than primary research, and several quote the same underlying RevenueCat dataset. Where possible go to [19] directly rather than the secondary write-ups.

---

## Sources

1. Eightx — "Furniture and Home Return Rate Benchmarks" — https://eightx.co/blog/average-furniture-and-home-return-rate-benchmarks (58% figure from RocketReturns 2025 category analysis, per this source)
2. Retail Dive, citing uShip study — https://www.retaildive.com/news/21-of-oversized-online-purchases-arrived-damaged/530969/
3. ItemFits doorway calculator — https://itemfits.com/fit/door
4. Joybird Furniture Fit Guide — https://joybird.com/fit-guide/
5. Barker and Stonehouse "Will It Fit" guide — https://www.barkerandstonehouse.co.uk/will-it-fit
6. Apple ML Research — "3D Parametric Room Representation with RoomPlan" — https://machinelearning.apple.com/research/roomplan
7. expo-roomplan — https://github.com/fordat/expo-roomplan
8. Volpis — "Apple's RoomPlan overview" (2026) — https://volpis.com/blog/apple-roomplan-overview/
9. iTechCraft — "Apple RoomPlan: How-to Guide for Practical Use" — https://itechcraft.com/blog/your-101-guide-to-using-apple-roomplan-api-for-your-next-app/
10. Newly — "LiDAR Scanner in Mobile Apps" — https://newly.app/sensors/lidar-scanner-mobile-apps
11. Apple — MacBook Air Tech Specs — https://www.apple.com/macbook-air/specs/
12. Macworld — "Apple M5 MacBook Air 2026 complete guide" — https://www.macworld.com/article/2655094/m5-macbook-air-design-display-specs-release-price.html
13. FWC Tecnologia — "Paid App Business Model 2026" — https://fwctecnologia.com/en/blog/post/paid-app-business-model-2026
14. NicheMetric — "How to Price Your App: The Complete Guide for 2026" — https://www.nichemetric.com/blog/how-to-price-your-app-complete-guide-2026
15. BuildMVPFast, summarising RevenueCat State of Subscription Apps 2026 — https://www.buildmvpfast.com/blog/hard-paywall-vs-free-trial-revenuecat-indie-app-2026
16. TheSwiftKit — "iOS Subscription Pricing Strategy (2026)" — https://theswiftk.it.com/blog/ios-subscription-pricing-strategy-2026
17. RevenueCat — "The State of Subscription Apps in 10 minutes" — https://www.revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026/
18. Airbridge — "Subscription App Pricing by Category: 2026 Benchmarks" — https://www.airbridge.io/en/blog/subscription-app-pricing-by-category-2026-benchmark
19. RevenueCat — State of Subscription Apps (primary dataset, 115,000+ apps) — https://www.revenuecat.com/state-of-subscription-apps
20. Moving sofa problem / Baek 2024 proof — `[UNVERIFIED in this pass; carried over from v0.2. Confirm before citing publicly.]`
21. ItemFits corner pivot calculator — https://itemfits.com/fit/hallway/couch-corner
22. ItemFits room fit calculator — https://itemfits.com/fit/room

---

*v0.3 — Sourced August 4, 2026. Anything marked `[UNVERIFIED]` or `[UNVALIDATED]` is a hypothesis, not a finding.*
