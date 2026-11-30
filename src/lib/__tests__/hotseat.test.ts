import { describe, expect, it } from 'vitest';
import { HOT_SEAT_BY_ID, HOT_SEAT_CARDS } from '../../data/hotseat/cards';
import {
  ROOM,
  advance,
  canPass,
  chooseSeat,
  cleanHotSeat,
  currentCard,
  nextUp,
  passCard,
  retreat,
  roundOf,
  startHotSeat,
  turnDepths,
  type HotSeatGame,
} from '../hotseat';
import type { Player } from '../trivia';

const players: Player[] = ['Maya', 'Theo', 'Priya', 'Sam'].map((name, i) => ({ id: `p${i}`, name }));
const start = (over: Partial<Parameters<typeof startHotSeat>[2]> = {}) =>
  startHotSeat(HOT_SEAT_CARDS, players, { seed: 'test', length: 3, depth: 'ramp', ...over });

/** Play straight through `turns` turns. */
function play(g: HotSeatGame, turns: number) {
  for (let t = 0; t < turns; t++) {
    const n = g.n;
    while (g.n === n) g = advance(g, HOT_SEAT_BY_ID, players);
  }
  return g;
}

describe('turn depths', () => {
  it('ramp from light to deep inside a turn', () => {
    expect(turnDepths(2, 'ramp')).toEqual([1, 3]);
    expect(turnDepths(4, 'ramp')).toEqual([1, 2, 2, 3]);
    expect(turnDepths(6, 'ramp')).toEqual([1, 1, 2, 2, 3, 3]);
  });
  it('hold steady at a fixed depth', () => {
    expect(turnDepths(4, 'deep')).toEqual([3, 3, 3, 3]);
    expect(turnDepths(2, 'light')).toEqual([1, 1]);
  });
});

describe('a hot seat game', () => {
  it('starts on a seat card with a turn dealt and the room last', () => {
    const g = start();
    expect(g.turn.pos).toBe(-1);
    expect(players.map((p) => p.id)).toContain(g.turn.player);
    expect(g.turn.cards).toHaveLength(3);
    expect(g.turn.cards.at(-1)).toBe(ROOM);
    const depths = g.turn.cards.slice(0, -1).map((id) => HOT_SEAT_BY_ID.get(id)!.depth);
    expect(depths).toEqual([1, 3]);
  });

  it('deals the right number of cards for each turn length', () => {
    for (const length of [3, 5, 7] as const) expect(start({ length }).turn.cards).toHaveLength(length);
  });

  it('is reproducible from its seed', () => {
    expect(start().turn).toEqual(start().turn);
  });

  it('walks the turn, then hands the seat to the next person around the circle', () => {
    let g = start({ seed: 'walk' });
    const first = g.turn.player;
    g = advance(g, HOT_SEAT_BY_ID, players);
    expect(g.turn.pos).toBe(0);
    g = advance(advance(g, HOT_SEAT_BY_ID, players), HOT_SEAT_BY_ID, players);
    expect(currentCard(g)).toBe(ROOM);
    g = advance(g, HOT_SEAT_BY_ID, players);
    expect(g.n).toBe(2);
    expect(g.turn.pos).toBe(-1);
    expect(g.sat[first]).toBe(1);
    const i = players.findIndex((p) => p.id === first);
    expect(g.turn.player).toBe(players[(i + 1) % players.length]!.id);
  });

  it('gives everyone a turn before anyone goes twice', () => {
    const g = play(start(), players.length);
    expect(players.map((p) => g.sat[p.id])).toEqual([1, 1, 1, 1]);
    expect(roundOf(players, g.sat)).toBe(2);
  });

  it('never repeats a question until the deck runs dry', () => {
    let g = start({ length: 7 });
    const seen: string[] = [];
    const turns = Math.floor(HOT_SEAT_CARDS.length / 6) - 4;
    for (let t = 0; t < turns; t++) {
      seen.push(...g.turn.cards.filter((x) => x !== ROOM));
      g = play(g, 1);
    }
    expect(new Set(seen).size).toBe(seen.length);
  });

  it('keeps dealing after the whole deck has been played', () => {
    const g = play(start({ length: 7 }), 60);
    expect(g.turn.cards).toHaveLength(7);
  });

  it('deals at most one lightning round per turn', () => {
    let g = start({ length: 7, depth: 'light' });
    for (let t = 0; t < 12; t++) {
      const quick = g.turn.cards.filter((id) => HOT_SEAT_BY_ID.get(id)?.kind === 'quick');
      expect(quick.length).toBeLessThanOrEqual(1);
      g = play(g, 1);
    }
  });

  it('back steps through the turn as far as the seat card', () => {
    let g = advance(start(), HOT_SEAT_BY_ID, players);
    g = retreat(g);
    expect(g.turn.pos).toBe(-1);
    expect(retreat(g)).toBe(g);
  });
});

describe('passing', () => {
  it('swaps the card for a fresh one at the same depth, once per turn', () => {
    let g = advance(start(), HOT_SEAT_BY_ID, players);
    const before = currentCard(g)!;
    expect(canPass(g)).toBe(true);
    g = passCard(g, HOT_SEAT_BY_ID);
    const after = currentCard(g)!;
    expect(after).not.toBe(before);
    expect(HOT_SEAT_BY_ID.get(after)!.depth).toBe(HOT_SEAT_BY_ID.get(before)!.depth);
    expect(g.turn.cards).toHaveLength(3);
    expect(canPass(g)).toBe(false);
    expect(passCard(g, HOT_SEAT_BY_ID)).toBe(g);
  });

  it('on the room’s question, uses the pass and keeps the card', () => {
    let g = start();
    while (currentCard(g) !== ROOM) g = advance(g, HOT_SEAT_BY_ID, players);
    g = passCard(g, HOT_SEAT_BY_ID);
    expect(currentCard(g)).toBe(ROOM);
    expect(g.turn.passed).toBe(true);
  });

  it('is not available on the seat card, and comes back next turn', () => {
    let g = start();
    expect(canPass(g)).toBe(false);
    g = passCard(advance(g, HOT_SEAT_BY_ID, players), HOT_SEAT_BY_ID);
    g = play(g, 1);
    g = advance(g, HOT_SEAT_BY_ID, players);
    expect(canPass(g)).toBe(true);
  });
});

describe('the seat', () => {
  it('can go to someone else before the turn starts, not during', () => {
    let g = start();
    const other = players.find((p) => p.id !== g.turn.player)!.id;
    g = chooseSeat(g, other);
    expect(g.turn.player).toBe(other);
    const mid = advance(g, HOT_SEAT_BY_ID, players);
    expect(chooseSeat(mid, g.turn.player === 'p0' ? 'p1' : 'p0')).toBe(mid);
  });

  it('next up is the next person around the circle with the fewest turns', () => {
    expect(nextUp(players, {}, 'p1')).toBe('p2');
    expect(nextUp(players, {}, 'p3')).toBe('p0');
    expect(nextUp(players, { p1: 1, p2: 1 }, 'p2')).toBe('p3');
    // someone who joined late goes this round
    expect(nextUp(players, { p0: 1, p1: 1, p2: 1 }, 'p1')).toBe('p3');
    // the person in the seat left the game
    expect(nextUp(players, {}, 'gone')).toBe('p0');
    expect(nextUp([], {}, 'p0')).toBe(null);
  });
});

describe('saved games', () => {
  it('survive cards being removed between deploys', () => {
    const g = advance(start(), HOT_SEAT_BY_ID, players);
    const byId = new Map(HOT_SEAT_BY_ID);
    byId.delete(g.turn.cards[0]!);
    const clean = cleanHotSeat(JSON.parse(JSON.stringify(g)), byId)!;
    expect(clean.turn.cards.at(-1)).toBe(ROOM);
    expect(clean.turn.cards).not.toContain(g.turn.cards[0]);
    expect(clean.turn.pos).toBeLessThan(clean.turn.cards.length);
    expect(cleanHotSeat(null, byId)).toBe(null);
  });
});
