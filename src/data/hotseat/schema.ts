import type { Depth } from '../schema';

/**
 * Hot Seat cards. One person sits in the seat; someone reads each card to
 * them out loud. "You" is always the person in the seat.
 *
 *   ask    a question for the seat, depth 1 light · 2 medium · 3 deep
 *   quick  a lightning round: five short prompts, answered fast
 *
 * The last card of every turn is the room's own question. It isn't data;
 * the game adds it (see `ROOM` in lib/hotseat.ts).
 */

export interface AskCard {
  id: string;
  kind: 'ask';
  depth: Depth;
  text: string;
}

export interface QuickCard {
  id: string;
  kind: 'quick';
  depth: Depth;
  items: string[];
}

export type HotSeatCard = AskCard | QuickCard;

/** The seat heats up: card ink by depth. */
export const HOT_INK: Record<Depth, string> = {
  1: '#d06a2a',
  2: '#c8402c',
  3: '#a32640',
};

/** The seat card that names who's up. */
export const SEAT_INK = '#c8402c';

/** The room's question, printed in reverse like a wild card. */
export const ROOM_INK = '#8a2448';
