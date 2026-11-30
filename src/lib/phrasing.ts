import type { Card, PredictCard } from '../data/schema';

/**
 * How a prediction reads on the card.
 *
 * Plain:          "Will you still live in SF five years from now?"
 * Probabilistic:  P(you live in SF in 5 years)   — explain why.
 *                 E[people from this table at your 40th]
 *
 * Both phrasings live in the card data; this module only decides which one
 * to show and wraps the probabilistic one in its notation.
 */
export type Phrase =
  | { mode: 'plain'; text: string; hint: string }
  | { mode: 'prob'; op: 'P' | 'E'; open: '(' | '['; body: string; close: ')' | ']'; hint: string };

export const PLAIN_HINT = 'Make the call.';
export const PROB_HINT = 'Put a number on it. Explain why.';

export function phrasePrediction(card: PredictCard, probabilistic: boolean): Phrase {
  if (!probabilistic) return { mode: 'plain', text: card.text, hint: PLAIN_HINT };
  if (card.prob.e !== undefined) {
    return { mode: 'prob', op: 'E', open: '[', body: card.prob.e, close: ']', hint: PROB_HINT };
  }
  return { mode: 'prob', op: 'P', open: '(', body: card.prob.p, close: ')', hint: PROB_HINT };
}

/** One-line string form, handy for tests, sharing and screen readers. */
export function phraseToString(phrase: Phrase): string {
  if (phrase.mode === 'plain') return phrase.text;
  return `${phrase.op}${phrase.open}${phrase.body}${phrase.close} = ? ${phrase.hint}`;
}

/** The words read aloud / announced for any card, honoring the toggle. */
export function cardToString(card: Card, probabilistic: boolean): string {
  switch (card.type) {
    case 'talk':
    case 'wild':
      return card.text;
    case 'predict':
      return phraseToString(phrasePrediction(card, probabilistic));
    case 'wyr':
      return `Would you rather: ${card.a}, or ${card.b}?`;
    case 'rank':
      return `Rank: ${card.prompt}. ${card.items.join(', ')}.`;
  }
}
