import type { CategoryId } from './schema';

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  /** Two or three words, shown small under the name. */
  blurb: string;
  /** Ink color on card stock. */
  ink: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'friends', name: 'Friends', blurb: 'the people here', ink: '#cf4a26' },
  { id: 'fun', name: 'Fun', blurb: 'easy laughs', ink: '#c98a0c' },
  { id: 'deep', name: 'Deep', blurb: 'the inner life', ink: '#2e3f8f' },
  { id: 'dating', name: 'Dating', blurb: 'love, mostly', ink: '#c23a5f' },
  { id: 'origins', name: 'Origins', blurb: 'where you’re from', ink: '#6b7a22' },
  { id: 'work', name: 'Work & Craft', blurb: 'what you make', ink: '#13716d' },
  { id: 'beliefs', name: 'Beliefs', blurb: 'big ideas', ink: '#6a4494' },
  { id: 'stages', name: 'Life Stages', blurb: 'every decade', ink: '#a5642a' },
  { id: 'house', name: 'The House', blurb: 'living together', ink: '#963b2b' },
  { id: 'taste', name: 'Taste', blurb: 'songs, books, places', ink: '#ad3a83' },
  { id: 'money', name: 'Money & Risk', blurb: 'bets and stakes', ink: '#2c7043' },
  { id: 'futures', name: 'Futures', blurb: 'call your shot', ink: '#2766a8' },
];

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<
  CategoryId,
  CategoryMeta
>;
