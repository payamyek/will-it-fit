import { TIGHT, type CheckpointEvaluation, type Item } from '@/core/geometry';
import { formatMeasurement, type Units } from '@/core/units/convert';
import type { ThemeColor } from '@/constants/theme';

export type Workaround = { n: string; title: string; body: string; gain: string; gainColor: ThemeColor };

/** Numbered workarounds, generated from the blocker's actual numbers — never generic filler. */
export function workaroundsFor(blockerName: string, blocker: CheckpointEvaluation, item: Item, units: Units): Workaround[] {
  const fmt = (v: number) => formatMeasurement(v, units);
  const legs = item.legs ?? 2;
  const clear = blocker.clearance;
  const name = blockerName.toLowerCase();

  if (clear < 0) {
    const remainingShort = Math.abs(clear) - legs;
    return [
      {
        n: '01',
        title: 'Strip it down first',
        body:
          remainingShort <= 0
            ? `Legs and back cushions off gives you about ${fmt(legs)} of depth back — enough on its own to clear this checkpoint.`
            : `Legs and back cushions off gives you about ${fmt(legs)} of depth back. That still leaves you ${fmt(remainingShort)} short, so it is not the answer on its own.`,
        gain: `BUYS ${fmt(legs)}`,
        gainColor: 'fits',
      },
      {
        n: '02',
        title: 'You cannot widen this one',
        body: 'This checkpoint has no removable hardware you have noted. Treat the measurement as fixed.',
        gain: 'NO REMOVABLE HARDWARE',
        gainColor: 'faint',
      },
      {
        n: '03',
        title: 'Go around',
        body: 'A balcony slider or service entrance, if you have one, is often wide enough where the front route is not. Worth a look before you rule this out.',
        gain: 'WORTH CHECKING',
        gainColor: 'muted',
      },
      {
        n: '04',
        title: 'Or size down',
        body: 'Even a few inches less depth or height on the same piece can be enough to clear every checkpoint on this route.',
        gain: 'DEPENDS ON SIZE',
        gainColor: 'muted',
      },
    ];
  }

  if (clear < TIGHT) {
    return [
      {
        n: '01',
        title: 'Pull the legs before you start',
        body: `Roughly ${fmt(legs)}, and it takes five minutes in the hallway rather than five minutes wedged in a doorway.`,
        gain: `BUYS ${fmt(legs)}`,
        gainColor: 'fits',
      },
      {
        n: '02',
        title: 'Check for removable hinges or trim',
        body: `If this checkpoint has them, taking them off can buy back an inch or more. At ${fmt(clear)} of clearance you want the margin.`,
        gain: 'IF AVAILABLE',
        gainColor: 'muted',
      },
      {
        n: '03',
        title: 'Pad the trim',
        body: 'At this clearance you will likely brush the frame. A moving blanket taped to the jamb is cheap insurance.',
        gain: 'PROTECTS TRIM',
        gainColor: 'muted',
      },
    ];
  }

  return [
    {
      n: '01',
      title: 'Nothing needs doing',
      body: `Tightest point on the route is the ${name} at ${fmt(clear)} of clearance. That is comfortable for two people carrying.`,
      gain: 'NO ACTION NEEDED',
      gainColor: 'fits',
    },
    {
      n: '02',
      title: 'Still walk it once',
      body: 'Coat hooks, radiators and a hallway table are the things our numbers cannot see. Clear the path the night before.',
      gain: 'CLEAR THE PATH',
      gainColor: 'muted',
    },
  ];
}
