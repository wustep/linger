import type { TriviaCatId } from './schema';

export interface TriviaCatMeta {
  id: TriviaCatId;
  name: string;
  /** Ink color; cream type sits on it, so keep it mid-dark. */
  ink: string;
}

export const TRIVIA_CATEGORIES: TriviaCatMeta[] = [
  { id: 'science', name: 'Science', ink: '#1a6f74' },
  { id: 'space', name: 'Space', ink: '#2a3a7a' },
  { id: 'body', name: 'Human Body', ink: '#b63b5a' },
  { id: 'earth', name: 'Planet Earth', ink: '#2f6e3c' },
  { id: 'history', name: 'History', ink: '#7a4b2a' },
  { id: 'tech', name: 'Tech', ink: '#3f5a8c' },
  { id: 'music', name: 'Music', ink: '#9a3378' },
  { id: 'food', name: 'Food & Drink', ink: '#b0562a' },
  { id: 'everyday', name: 'Everyday Things', ink: '#a77a14' },
  { id: 'animals', name: 'Animals', ink: '#5f6b22' },
  { id: 'sports', name: 'Sports', ink: '#b0302c' },
];

export const TRIVIA_CAT_BY_ID = Object.fromEntries(TRIVIA_CATEGORIES.map((c) => [c.id, c])) as Record<
  TriviaCatId,
  TriviaCatMeta
>;
