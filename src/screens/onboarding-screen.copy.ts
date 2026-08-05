export type OnboardingFact = { k: string; v: string };
export type OnboardingPage = { title: string; body: string; facts: OnboardingFact[]; cta: string };

// Note: PRD v0.3 flags the prototype's "58% of returns" / "28% purchase
// hesitancy" onboarding stats as unverified secondary-source citations —
// AGENTS.md is explicit they must not ship. This copy keeps the prototype's
// structure and tone but swaps those two facts for unverified-stat-free
// framing. The "5cm wiggle room" fact is the one confirmed figure (Barker &
// Stonehouse, PRD source [5]) and is kept.
export const ONBOARDING_PAGES: OnboardingPage[] = [
  {
    title: 'Before it arrives, know it gets in.',
    body: 'Most furniture that goes back does not go back because it was ugly. It goes back because it would not turn the corner.',
    facts: [
      { k: 'IN', v: 'the truck-to-room path — lobby, elevator, hallway, the last doorway.' },
      { k: 'NOT', v: 'whether it looks good in the room.' },
    ],
    cta: 'Start',
  },
  {
    title: 'Measure the route once.',
    body: 'Front door, elevator, the hallway corner, the doorway at the end. We keep all of it. Next time you buy a sofa there is nothing left to measure.',
    facts: [
      { k: '5cm', v: 'is the wiggle room the trade recommends. Below that we call it tight.' },
      { k: 'SAVED', v: 'to this device — measure your home once, check every item after.' },
    ],
    cta: 'Next',
  },
  {
    title: 'Then we tell you plainly.',
    body: "FITS, TIGHT, or WON'T FIT — and which single measurement is the one standing in your way.",
    facts: [
      { k: 'WHY', v: 'every verdict names the blocker, the shortfall, and the tilt angle.' },
      { k: 'FIX', v: 'legs off, door off hinges, cushions out — with the inches each buys you.' },
    ],
    cta: 'Set up my home',
  },
];
