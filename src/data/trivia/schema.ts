/**
 * Trivia: numeric estimation questions with a known, checkable answer.
 * People shout guesses; the closest one wins the point.
 */

export const TRIVIA_CATS = [
  'science',
  'space',
  'body',
  'earth',
  'history',
  'tech',
  'music',
  'food',
  'everyday',
  'animals',
  'sports',
] as const;
export type TriviaCatId = (typeof TRIVIA_CATS)[number];

export interface TriviaCard {
  id: string;
  cat: TriviaCatId;
  /** The question, read aloud. */
  q: string;
  /** The number people are guessing. Years are plain numbers (e.g. 2007). */
  answer: number;
  /** Short unit shown after the number ("keys", "m", "°C"). Omit for years. */
  unit?: string;
  /** Override for how the answer reads when the number alone won't do. */
  display?: string;
  /** Where the figure is published. Shown under the answer. */
  source: string;
  /** Optional one-line bit of context shown with the answer. */
  note?: string;
}
