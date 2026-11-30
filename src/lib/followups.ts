import type { Card } from '../data/schema';
import { rngFor } from './random';

/**
 * Tap a card to flip it: the back holds a follow-up for the listeners, so a
 * card turns into a conversation instead of a one-line answer.
 */
const FOLLOW_UPS: Record<Card['type'], string[]> = {
  talk: [
    'What happened right after that?',
    'Who else was there, and what would they say?',
    'What part of that story do you usually leave out?',
    'Did that change how you act now?',
    'What would ten-years-younger you think of that answer?',
    'Has anyone here got a version of that?',
    'Was that answer the true one or the safe one?',
    'What did it feel like at the time?',
    'Is there someone you wish knew that?',
    'What would you need for that to change?',
    'Where did you first learn that?',
    'Give the answer you almost gave instead.',
    'What’s the smallest detail you remember?',
    'Would your family give the same answer about you?',
  ],
  predict: [
    'What would move your number the most?',
    'Who here is most overconfident on this one?',
    'Take the other side for thirty seconds.',
    'What do you know that the others might not?',
    'Would you bet a dinner on it?',
    'What’s the first sign we’ll see if you’re right?',
    'Where were you on this a year ago?',
    'Everyone else: higher or lower?',
  ],
  wyr: [
    'Who here would pick the other one?',
    'What would it take to switch your pick?',
    'Which one would you pick for your best friend?',
    'Was it close, or not even close?',
    'Which one would your parents pick for you?',
  ],
  rank: [
    'Defend your last place.',
    'Who here has the most different order?',
    'What’s missing from this list?',
    'Which one used to be higher for you?',
    'Swap your #2 and #3 and argue for it.',
  ],
  wild: [],
};

export function followUpFor(card: Card, salt = ''): string | undefined {
  const list = FOLLOW_UPS[card.type];
  if (!list.length) return undefined;
  const rng = rngFor(card.id + salt);
  return list[Math.floor(rng() * list.length)];
}

export const FOLLOW_UP_COUNTS = Object.fromEntries(
  Object.entries(FOLLOW_UPS).map(([k, v]) => [k, v.length]),
) as Record<Card['type'], number>;
