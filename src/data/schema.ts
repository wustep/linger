/**
 * Card schema. Everything a card can be lives here.
 *
 * Authoring happens in `src/data/cards/<category>.ts` through the tiny DSL in
 * `dsl.ts`. Ids are derived from the text, so you never write one by hand.
 */

export type Depth = 1 | 2 | 3; // 1 light · 2 medium · 3 deep

export const CATEGORY_IDS = [
  'friends',
  'fun',
  'deep',
  'dating',
  'origins',
  'work',
  'beliefs',
  'stages',
  'house',
  'taste',
  'money',
  'futures',
] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

export const CARD_TYPES = ['talk', 'predict', 'wyr', 'rank', 'wild'] as const;
export type CardType = (typeof CARD_TYPES)[number];

/** Who a prediction is about. */
export const SCOPES = ['world', 'self', 'group'] as const;
export type Scope = (typeof SCOPES)[number];

/**
 * The probabilistic phrasing of a prediction. Exactly one of:
 *  - `p`: an event, rendered as P(event)
 *  - `e`: a quantity, rendered as E[quantity]
 * Write it lowercase, no trailing punctuation, digits for numbers.
 */
export type Prob = { p: string; e?: never } | { e: string; p?: never };

interface Base {
  id: string;
  depth: Depth;
  /** First entry is the home category (sets the card's color). */
  cats: CategoryId[];
}

export interface TalkCard extends Base {
  type: 'talk';
  text: string;
}

export interface PredictCard extends Base {
  type: 'predict';
  scope: Scope;
  /** Plain-language version, shown when probabilistic thinking is off. */
  text: string;
  prob: Prob;
}

export interface WyrCard extends Base {
  type: 'wyr';
  a: string;
  b: string;
}

export interface RankCard extends Base {
  type: 'rank';
  prompt: string;
  items: [string, string, string, string];
}

export interface WildCard extends Base {
  type: 'wild';
  text: string;
}

export type Card = TalkCard | PredictCard | WyrCard | RankCard | WildCard;

/** A card as authored, before ids and categories are attached. */
export type CardInput =
  | Omit<TalkCard, 'id' | 'cats'>
  | Omit<PredictCard, 'id' | 'cats'>
  | Omit<WyrCard, 'id' | 'cats'>
  | Omit<RankCard, 'id' | 'cats'>
  | Omit<WildCard, 'id' | 'cats'>;

export type Authored = CardInput & { also?: CategoryId[] };
