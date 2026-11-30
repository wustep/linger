import { hashId } from '../dsl';
import type { TriviaCard, TriviaCatId } from './schema';

type FactOpts = { unit?: string; display?: string; source: string; note?: string };
export type Fact = Omit<TriviaCard, 'id' | 'cat'>;

/**
 *   fact('How many keys are on a standard piano?', 88, { unit: 'keys', source: 'Steinway & Sons' })
 */
export const fact = (q: string, answer: number, opts: FactOpts): Fact => ({ q, answer, ...opts });

/** Attach a category and a stable id (derived from the question text). */
export function trivia(cat: TriviaCatId, facts: Fact[]): TriviaCard[] {
  return facts.map((f) => ({ ...f, cat, id: `tri-${cat.slice(0, 3)}-${hashId(f.q)}` }));
}
