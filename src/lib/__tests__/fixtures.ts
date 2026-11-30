import { deck, predict, rank, talk, wild, wyr } from '../../data/dsl';
import type { Card } from '../../data/schema';

export const FIXTURE: Card[] = [
  ...deck('friends', [
    talk(1, 'Light friends one?'),
    talk(1, 'Light friends two?'),
    talk(2, 'Medium friends one?'),
    talk(3, 'Deep friends one?', { also: ['deep'] }),
    wild(1, 'Everyone points at someone.'),
    predict('group', 2, 'Will this group still travel together in ten years?', {
      p: 'this group still takes a yearly trip in 10 years',
    }),
  ]),
  ...deck('futures', [
    predict('world', 1, 'Will a major AI lab announce AGI before 2030?', { p: 'a major lab declares AGI before 2030' }),
    predict('self', 2, 'How many people at this table will be at your 40th?', { e: 'people from this table at your 40th' }),
    talk(2, 'What will 2060 find barbaric about now?'),
  ]),
  ...deck('fun', [
    wyr(1, 'Fly', 'Be invisible'),
    wyr(1, 'Always early', 'Always late'),
    rank(1, 'Best snack', ['Chips', 'Fruit', 'Candy', 'Cheese']),
    rank(2, 'Best season', ['Spring', 'Summer', 'Fall', 'Winter']),
    talk(3, 'Deep fun?'),
  ]),
];

/** A larger synthetic deck for distribution tests. */
export function bigDeck(n = 300): Card[] {
  const types = ['talk', 'talk', 'talk', 'wyr', 'rank', 'wild'] as const;
  return Array.from({ length: n }, (_, i) => {
    const depth = ((i % 3) + 1) as 1 | 2 | 3;
    const type = types[i % types.length]!;
    const id = `big-${i}`;
    const cats = [(['friends', 'fun', 'deep'] as const)[i % 3]];
    switch (type) {
      case 'talk':
      case 'wild':
        return { id, cats, depth, type, text: `Card ${i}?` } as Card;
      case 'wyr':
        return { id, cats, depth, type, a: `A${i}`, b: `B${i}` } as Card;
      case 'rank':
        return { id, cats, depth, type, prompt: `P${i}`, items: ['a', 'b', 'c', 'd'] } as Card;
    }
  });
}
