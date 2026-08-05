import { groveSofa, haldenLoveseat, ilsaArmchair } from '@/core/geometry/fixtures/apartment-4b';
import type { Item } from '@/core/geometry';

export type SampleItem = { id: string; name: string; retailer: string; price: string; item: Item };

/** Same numbers as the Apartment 4B regression fixture, with display metadata for the Add Item screen. */
export const SAMPLE_ITEMS: SampleItem[] = [
  { id: 'sofa', name: 'Grove 3-Seat Sofa', retailer: 'Article', price: '$1,299', item: groveSofa },
  { id: 'love', name: 'Halden Loveseat', retailer: 'Joybird', price: '$899', item: haldenLoveseat },
  { id: 'chair', name: 'Ilsa Armchair', retailer: 'Wayfair', price: '$449', item: ilsaArmchair },
];
