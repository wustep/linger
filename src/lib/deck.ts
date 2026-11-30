import type { Card, CardType, CategoryId, Depth, Scope } from '../data/schema';
import { CARD_TYPES, SCOPES } from '../data/schema';
import { type Rng, rngFor, shuffle } from './random';

export type DepthSetting = 'ramp' | 'light' | 'medium' | 'deep';
export const DEPTH_SETTINGS: DepthSetting[] = ['ramp', 'light', 'medium', 'deep'];
export const DEPTH_OF: Record<Exclude<DepthSetting, 'ramp'>, Depth> = { light: 1, medium: 2, deep: 3 };

export interface Filters {
  /** Which decks to draw from. 'all' is Shuffle all. */
  cats: CategoryId[] | 'all';
  types: CardType[];
  /** Only applies to predict cards. */
  scopes: Scope[];
  depth: DepthSetting;
}

export const DEFAULT_FILTERS: Filters = {
  cats: 'all',
  types: [...CARD_TYPES],
  scopes: [...SCOPES],
  depth: 'ramp',
};

export function matches(card: Card, f: Filters): boolean {
  if (f.cats !== 'all' && !card.cats.some((c) => (f.cats as CategoryId[]).includes(c))) return false;
  if (!f.types.includes(card.type)) return false;
  if (card.type === 'predict' && !f.scopes.includes(card.scope)) return false;
  if (f.depth !== 'ramp' && card.depth !== DEPTH_OF[f.depth]) return false;
  return true;
}

export function filterCards(cards: readonly Card[], f: Filters): Card[] {
  return cards.filter((c) => matches(c, f));
}

/**
 * Ramp ordering: light cards land in the first half, medium in the middle,
 * deep in the second half, with soft overlap so the shift isn't a hard cut.
 */
const RAMP_WINDOW: Record<Depth, [number, number]> = {
  1: [0, 0.5],
  2: [0.25, 0.8],
  3: [0.55, 1],
};

export function rampOrder(cards: readonly Card[], rng: Rng): Card[] {
  const keyed = cards.map((card) => {
    const [lo, hi] = RAMP_WINDOW[card.depth];
    return { card, key: lo + rng() * (hi - lo) };
  });
  keyed.sort((x, y) => x.key - y.key);
  return keyed.map((k) => k.card);
}

/** Share of a fixed-length ramped deck that each depth should fill. */
export const RAMP_QUOTA: Record<Depth, number> = { 1: 0.35, 2: 0.4, 3: 0.25 };

/** Pick `limit` cards with depth quotas, falling back to neighbors when a tier runs dry. */
export function pickWithQuota(pool: readonly Card[], limit: number): Card[] {
  if (pool.length <= limit) return pool.slice();
  const tiers: Record<Depth, Card[]> = { 1: [], 2: [], 3: [] };
  for (const c of pool) tiers[c.depth].push(c);
  const want: Record<Depth, number> = {
    1: Math.round(limit * RAMP_QUOTA[1]),
    2: Math.round(limit * RAMP_QUOTA[2]),
    3: 0,
  };
  want[3] = limit - want[1] - want[2];
  const picked: Card[] = [];
  for (const d of [1, 2, 3] as Depth[]) picked.push(...tiers[d].splice(0, want[d]));
  // Top up from whatever tiers still have cards, nearest-to-medium first.
  for (const d of [2, 1, 3] as Depth[]) {
    while (picked.length < limit && tiers[d].length) picked.push(tiers[d].shift() as Card);
  }
  return picked;
}

/**
 * Keep the same non-talk type from landing twice in a row (two rank cards
 * back to back feels like a quiz). Swaps with a nearby card so the ramp holds.
 */
export function spreadTypes(cards: readonly Card[], window = 6): Card[] {
  const out = cards.slice();
  for (let i = 1; i < out.length; i++) {
    const prev = out[i - 1] as Card;
    const cur = out[i] as Card;
    if (cur.type === 'talk' || cur.type !== prev.type) continue;
    for (let j = i + 1; j < Math.min(out.length, i + 1 + window); j++) {
      const cand = out[j] as Card;
      if (cand.type !== prev.type) {
        out[i] = cand;
        out[j] = cur;
        break;
      }
    }
  }
  return out;
}

export interface BuildOptions {
  seed: string | number;
  /** Cap the deck (tonight's deck). Undefined means every matching card. */
  limit?: number;
  /** Ids already played on this device; they go to the back. */
  seen?: ReadonlySet<string>;
  /** Ids to leave out entirely (e.g. already shown this session). */
  exclude?: ReadonlySet<string>;
}

export function buildDeck(cards: readonly Card[], f: Filters, opts: BuildOptions): Card[] {
  const rng = rngFor(opts.seed);
  const pool = shuffle(
    filterCards(cards, f).filter((c) => !opts.exclude?.has(c.id)),
    rng,
  );
  const seen = opts.seen ?? new Set<string>();
  const fresh = pool.filter((c) => !seen.has(c.id));
  const stale = pool.filter((c) => seen.has(c.id));

  const order = (list: Card[]) => (f.depth === 'ramp' ? rampOrder(list, rng) : list);

  if (opts.limit !== undefined) {
    const chosen =
      f.depth === 'ramp'
        ? pickWithQuota([...fresh, ...stale], opts.limit)
        : [...fresh, ...stale].slice(0, opts.limit);
    return spreadTypes(order(chosen));
  }
  return [...spreadTypes(order(fresh)), ...spreadTypes(order(stale))];
}

/** Count matching cards per category, for the picker. */
export function countByCategory(cards: readonly Card[], f: Omit<Filters, 'cats'>) {
  const counts = new Map<CategoryId | 'all', number>();
  let all = 0;
  for (const card of cards) {
    if (!matches(card, { ...f, cats: 'all' })) continue;
    all++;
    for (const c of card.cats) counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  counts.set('all', all);
  return counts;
}
