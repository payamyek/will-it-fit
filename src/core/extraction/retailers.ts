import { extractAllModern } from '@/core/extraction/adapters/allmodern';
import { extractBurrow } from '@/core/extraction/adapters/burrow';
import { extractCastlery } from '@/core/extraction/adapters/castlery';
import { extractDwr } from '@/core/extraction/adapters/dwr';
import { extractEthanAllen } from '@/core/extraction/adapters/ethan-allen';
import { extractFloyd } from '@/core/extraction/adapters/floyd';
import { extractIkea } from '@/core/extraction/adapters/ikea';
import { extractJoybird } from '@/core/extraction/adapters/joybird';
import { extractLaZBoy } from '@/core/extraction/adapters/la-z-boy';
import { extractRoomsToGo } from '@/core/extraction/adapters/rooms-to-go';
import { extractStructube } from '@/core/extraction/adapters/structube';
import { extractWorldMarket } from '@/core/extraction/adapters/world-market';
import type { ExtractedProduct } from '@/core/extraction/parse-product-page';

/**
 * A retailer entry is just a name + the hostnames it's reachable at. `extract`
 * is optional: leave it out and the generic schema.org/JSON-LD reader in
 * parse-product-page.ts handles the page. Only add `extract` for a retailer
 * once its real product page has been checked (many storefronts are
 * client-rendered SPAs with nothing in the raw HTML — see
 * adapters/structube.ts for the pattern of hitting the site's own data API
 * instead) and the generic path verifiably misses something.
 *
 * A retailer with no `extract` isn't necessarily untried — several here were
 * investigated and found to sit behind bot detection (Cloudflare/Akamai/
 * PerimeterX/DataDome) that blocks a plain fetch outright, or to have no
 * recoverable dimension data at all (see per-adapter file comments for the
 * ones that got a real writeup). Re-investigating those without a new way
 * past the block won't change the outcome.
 *
 * To add a retailer: append one entry with its hostname(s). To add a real
 * adapter: drop a file in adapters/ and reference it here. That's the whole
 * extension point.
 */
export type RetailerAdapter = {
  name: string;
  hostnames: string[];
  /**
   * Optional override, given the product page URL, for retailers whose
   * pages don't expose usable schema.org data. Does its own fetching — it
   * doesn't share the generic path's HTML fetch. Only add this against a
   * real verified page from that retailer, not speculatively.
   */
  extract?: (url: string) => Promise<ExtractedProduct | null>;
};

export const RETAILERS: RetailerAdapter[] = [
  { name: 'IKEA', hostnames: ['ikea.com'], extract: extractIkea },
  { name: 'Wayfair', hostnames: ['wayfair.com'] },
  { name: 'Article', hostnames: ['article.com'] },
  { name: 'Joybird', hostnames: ['joybird.com'], extract: extractJoybird },
  { name: 'Arhaus', hostnames: ['arhaus.com'] },
  { name: 'West Elm', hostnames: ['westelm.com'] },
  { name: 'Pottery Barn', hostnames: ['potterybarn.com'] },
  { name: 'Crate & Barrel', hostnames: ['crateandbarrel.com'] },
  { name: 'CB2', hostnames: ['cb2.com'] },
  { name: 'Room & Board', hostnames: ['roomandboard.com'] },
  { name: 'Ashley Furniture', hostnames: ['ashleyfurniture.com'] },
  { name: 'Rooms To Go', hostnames: ['roomstogo.com'], extract: extractRoomsToGo },
  { name: 'La-Z-Boy', hostnames: ['la-z-boy.com'], extract: extractLaZBoy },
  { name: 'Ethan Allen', hostnames: ['ethanallen.com'], extract: extractEthanAllen },
  { name: 'Restoration Hardware', hostnames: ['rh.com'] },
  { name: 'Design Within Reach', hostnames: ['dwr.com'], extract: extractDwr },
  { name: 'Burrow', hostnames: ['burrow.com'], extract: extractBurrow },
  { name: 'Interior Define', hostnames: ['interiordefine.com'] },
  { name: 'AllModern', hostnames: ['allmodern.com'], extract: extractAllModern },
  { name: 'Floyd', hostnames: ['floydhome.com'], extract: extractFloyd },
  { name: 'Living Spaces', hostnames: ['livingspaces.com'] },
  { name: "Bob's Discount Furniture", hostnames: ['mybobs.com'] },
  { name: 'Raymour & Flanigan', hostnames: ['raymourflanigan.com'] },
  { name: 'Havertys', hostnames: ['havertys.com'] },
  { name: 'World Market', hostnames: ['worldmarket.com'], extract: extractWorldMarket },
  { name: 'Target', hostnames: ['target.com'] },
  { name: 'Amazon', hostnames: ['amazon.com'] },
  { name: 'Castlery', hostnames: ['castlery.com'], extract: extractCastlery },
  { name: 'Structube', hostnames: ['structube.com'], extract: extractStructube },
];

/** Strips `www.` and matches a URL's hostname against a retailer's registered domains. */
export function findRetailer(url: string): RetailerAdapter | undefined {
  let hostname: string;
  try {
    hostname = new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return undefined;
  }
  return RETAILERS.find((r) => r.hostnames.some((h) => hostname === h || hostname.endsWith(`.${h}`)));
}
