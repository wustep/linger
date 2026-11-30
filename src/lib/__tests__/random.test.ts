import { describe, expect, it } from 'vitest';
import { mulberry32, rngFor, seedFrom, shuffle } from '../random';

describe('shuffle', () => {
  const items = Array.from({ length: 50 }, (_, i) => i);

  it('is a permutation and does not mutate the input', () => {
    const copy = items.slice();
    const out = shuffle(items, rngFor('a'));
    expect(items).toEqual(copy);
    expect(out.slice().sort((a, b) => a - b)).toEqual(items);
    expect(out).not.toEqual(items);
  });

  it('is deterministic for a seed and differs across seeds', () => {
    expect(shuffle(items, rngFor('tonight'))).toEqual(shuffle(items, rngFor('tonight')));
    expect(shuffle(items, rngFor('tonight'))).not.toEqual(shuffle(items, rngFor('tomorrow')));
  });

  it('is roughly uniform', () => {
    const rng = mulberry32(42);
    const firstCounts = [0, 0, 0, 0];
    for (let i = 0; i < 8000; i++) firstCounts[shuffle([0, 1, 2, 3], rng)[0]!]!++;
    for (const c of firstCounts) expect(c).toBeGreaterThan(1800);
  });

  it('seeds from strings stably', () => {
    expect(seedFrom('linger')).toBe(seedFrom('linger'));
    expect(seedFrom('linger')).not.toBe(seedFrom('Linger'));
  });
});
