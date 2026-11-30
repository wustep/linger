import type { Card } from '../data/schema';
import { type Filters, buildDeck } from './deck';

/** The first card of someone's first game explains the rules. */
export const INTRO_ID = 'intro';

export interface Session {
  /** 'all', 'cat:<id>' or 'tonight'. */
  key: string;
  filters: Filters;
  seed: string;
  /** Card ids in play order. Everything before `pos` has been played. */
  order: string[];
  pos: number;
  /** Ids someone passed on. They come back later stamped "owed". */
  owed: string[];
  /** Fixed length for tonight's deck. */
  limit?: number;
}

export interface StartArgs {
  key: string;
  filters: Filters;
  seed: string;
  limit?: number;
  seen?: ReadonlySet<string>;
  intro?: boolean;
}

export function startSession(cards: readonly Card[], a: StartArgs): Session {
  const deck = buildDeck(cards, a.filters, { seed: a.seed, limit: a.limit, seen: a.seen });
  const order = deck.map((c) => c.id);
  return {
    key: a.key,
    filters: a.filters,
    seed: a.seed,
    order: a.intro ? [INTRO_ID, ...order] : order,
    pos: 0,
    owed: [],
    ...(a.limit !== undefined ? { limit: a.limit } : {}),
  };
}

export const currentId = (s: Session): string | undefined => s.order[s.pos];
export const isDone = (s: Session): boolean => s.pos >= s.order.length;
export const remaining = (s: Session): number => Math.max(0, s.order.length - s.pos);

/** Move on. If the card was owed, answering it pays the debt. */
export function next(s: Session): Session {
  if (isDone(s)) return s;
  const id = currentId(s);
  return { ...s, pos: s.pos + 1, owed: s.owed.filter((o) => o !== id) };
}

export function back(s: Session): Session {
  return s.pos === 0 ? s : { ...s, pos: s.pos - 1 };
}

/** How many cards later a passed card comes back. */
export const OWE_GAP = 5;

/**
 * Pass, but owe one: the current card goes back into the deck a few cards
 * later and is marked owed. On the very last card there's nowhere to tuck it,
 * so the deck simply ends with it owed.
 */
export function pass(s: Session, gap = OWE_GAP): Session {
  const id = currentId(s);
  if (id === undefined) return s;
  const owed = s.owed.includes(id) || id === INTRO_ID ? s.owed : [...s.owed, id];
  if (s.pos === s.order.length - 1) return { ...s, owed, pos: s.pos + 1 };
  const order = s.order.slice();
  order.splice(s.pos, 1);
  const at = Math.min(s.pos + gap, order.length);
  order.splice(at, 0, id);
  return { ...s, order, owed };
}

/**
 * Filters changed mid-game (someone turned the depth dial): keep what has
 * been played, redeal everything after it.
 */
export function redeal(
  cards: readonly Card[],
  s: Session,
  filters: Filters,
  opts: { seed: string; seen?: ReadonlySet<string> },
): Session {
  const played = s.order.slice(0, s.pos);
  const exclude = new Set(played);
  const limit = s.limit !== undefined ? Math.max(0, s.limit - played.filter((id) => id !== INTRO_ID).length) : undefined;
  const deck = buildDeck(cards, filters, { seed: opts.seed, limit, seen: opts.seen, exclude });
  return { ...s, filters, order: [...played, ...deck.map((c) => c.id)] };
}
