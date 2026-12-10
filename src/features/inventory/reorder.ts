// Reorder links: send an agency to its sign supplier's own shop to buy more.
// Front end only. No order is placed in YardCard Elite and nothing is stored;
// the link opens the supplier's public site in a new tab.
// See docs/features/REORDER.md.
import type { Sign } from './types'

export const REORDER_SUPPLIER = {
  name: 'Victory',
  /** The yard card section of the supplier's public shop */
  shopUrl: 'https://www.victorystore.com/collections/yard-greetings-decorations',
  /** The shop's own search page (a Shopify store: /search?q=) */
  searchUrl: 'https://www.victorystore.com/search',
} as const

/** Tags every reorder visit, so the supplier can see the traffic came from us */
const TRACKING = { utm_source: 'yardcardelite', utm_medium: 'app', utm_campaign: 'reorder' }

function withTracking(base: string, extra: Record<string, string> = {}) {
  const url = new URL(base)
  for (const [k, v] of Object.entries({ ...extra, ...TRACKING })) url.searchParams.set(k, v)
  return url.toString()
}

/** What to search the supplier's shop for, from one of our signs */
export function reorderQuery(sign: Pick<Sign, 'name' | 'category'>): string {
  const category = sign.category?.trim().toLowerCase()
  if (category === 'letters') return 'yard letters'
  if (category === 'numbers') return 'yard numbers'
  // "Soccer ball (Victory)" -> "soccer ball yard"
  const name = sign.name.replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim().toLowerCase()
  return name ? `${name} yard` : 'yard cards'
}

/** The supplier's search results for this sign */
export function reorderUrl(sign: Pick<Sign, 'name' | 'category'>): string {
  return withTracking(REORDER_SUPPLIER.searchUrl, { q: reorderQuery(sign) })
}

/** The supplier's yard card section, for a general restock */
export function reorderShopUrl(): string {
  return withTracking(REORDER_SUPPLIER.shopUrl)
}
