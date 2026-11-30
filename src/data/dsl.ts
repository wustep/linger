import type { Authored, Card, CategoryId, Depth, Prob, Scope } from './schema';

/**
 * A tiny authoring DSL so card files read like a list of questions.
 *
 *   talk(2, "What's a risk you didn't take that still bugs you?")
 *   predict('self', 2, 'Will you live in SF in five years?', { p: 'you live in SF in 5 years' })
 *   wyr(1, 'Always know when someone is lying', 'Always get away with lying')
 *   rank(1, 'Best part of a road trip', ['Snacks', 'Playlist', 'Talks', 'Getting lost'])
 *   wild(1, 'Everyone points at who here would win a reality show.')
 *
 * Pass `{ also: ['deep'] }` as the last argument to list a card in more decks.
 */

type Also = { also?: CategoryId[] };

export const talk = (depth: Depth, text: string, opts: Also = {}): Authored => ({
  type: 'talk',
  depth,
  text,
  ...opts,
});

export const predict = (
  scope: Scope,
  depth: Depth,
  text: string,
  prob: Prob & Also,
): Authored => {
  const { also, ...rest } = prob;
  return { type: 'predict', scope, depth, text, prob: rest as Prob, ...(also ? { also } : {}) };
};

export const wyr = (depth: Depth, a: string, b: string, opts: Also = {}): Authored => ({
  type: 'wyr',
  depth,
  a,
  b,
  ...opts,
});

export const rank = (
  depth: Depth,
  prompt: string,
  items: [string, string, string, string],
  opts: Also = {},
): Authored => ({ type: 'rank', depth, prompt, items, ...opts });

export const wild = (depth: Depth, text: string, opts: Also = {}): Authored => ({
  type: 'wild',
  depth,
  text,
  ...opts,
});

/** The text that identifies a card (used for its id and duplicate checks). */
export function cardKey(card: Authored | Card): string {
  switch (card.type) {
    case 'talk':
    case 'wild':
    case 'predict':
      return card.text;
    case 'wyr':
      return `${card.a} / ${card.b}`;
    case 'rank':
      return `${card.prompt}: ${card.items.join(', ')}`;
  }
}

/** FNV-1a, base36. Stable across runs and platforms. */
export function hashId(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

/** Attach ids and categories to a category file's cards. */
export function deck(cat: CategoryId, cards: Authored[]): Card[] {
  return cards.map((input) => {
    const { also, ...card } = input;
    const cats: CategoryId[] = [cat, ...(also ?? []).filter((c) => c !== cat)];
    return { ...card, cats, id: `${cat.slice(0, 3)}-${hashId(cardKey(input))}` } as Card;
  });
}
