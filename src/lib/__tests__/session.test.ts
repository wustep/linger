import { describe, expect, it } from 'vitest';
import { DEFAULT_FILTERS } from '../deck';
import { INTRO_ID, OWE_GAP, back, currentId, isDone, next, pass, redeal, remaining, startSession } from '../session';
import { bigDeck } from './fixtures';

const cards = bigDeck(60);
const start = (intro = false) => startSession(cards, { key: 'all', filters: DEFAULT_FILTERS, seed: 's', intro });

describe('session', () => {
  it('walks forward and back', () => {
    let s = start();
    const first = currentId(s);
    s = next(next(s));
    expect(s.pos).toBe(2);
    s = back(s);
    s = back(s);
    expect(currentId(s)).toBe(first);
    expect(back(s)).toBe(s);
  });

  it('puts the rules card first on a first game', () => {
    const s = start(true);
    expect(currentId(s)).toBe(INTRO_ID);
    expect(s.order).toHaveLength(cards.length + 1);
  });

  it('pass: the card comes back a few cards later, marked owed', () => {
    let s = next(start());
    const passed = currentId(s)!;
    const after = s.order[s.pos + 1];
    s = pass(s);
    expect(currentId(s)).toBe(after);
    expect(s.order.indexOf(passed)).toBe(s.pos + OWE_GAP);
    expect(s.owed).toEqual([passed]);
    expect(s.order).toHaveLength(cards.length);
    // passing it again doesn't double-count
    while (currentId(s) !== passed) s = next(s);
    s = pass(s);
    expect(s.owed).toEqual([passed]);
  });

  it('answering an owed card pays it off', () => {
    let s = pass(next(start()));
    const owed = s.owed[0]!;
    while (currentId(s) !== owed) s = next(s);
    s = next(s);
    expect(s.owed).toEqual([]);
  });

  it('pass on the last card ends the deck with it owed', () => {
    let s = start();
    while (remaining(s) > 1) s = next(s);
    const last = currentId(s)!;
    s = pass(s);
    expect(isDone(s)).toBe(true);
    expect(s.owed).toContain(last);
  });

  it('never marks the rules card as owed', () => {
    expect(pass(start(true)).owed).toEqual([]);
  });

  it('redeal keeps history and swaps in the new depth', () => {
    let s = start();
    s = next(next(next(s)));
    const played = s.order.slice(0, 3);
    const r = redeal(cards, s, { ...DEFAULT_FILTERS, depth: 'deep' }, { seed: 't' });
    expect(r.order.slice(0, 3)).toEqual(played);
    expect(r.pos).toBe(3);
    const rest = r.order.slice(3).map((id) => cards.find((c) => c.id === id)!);
    expect(rest.length).toBeGreaterThan(0);
    expect(rest.every((c) => c.depth === 3)).toBe(true);
    expect(rest.some((c) => played.includes(c.id))).toBe(false);
  });

  it('redeal keeps a fixed-length deck the same length', () => {
    let s = startSession(cards, { key: 'tonight', filters: DEFAULT_FILTERS, seed: 'n', limit: 20 });
    s = next(next(s));
    const r = redeal(cards, s, { ...DEFAULT_FILTERS, depth: 'light' }, { seed: 'u' });
    expect(r.order).toHaveLength(20);
  });
});
