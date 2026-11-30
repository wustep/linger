import { describe, expect, it } from 'vitest';
import { CARD_TYPES, SCOPES } from '../../data/schema';
import {
  DEFAULT_FILTERS,
  type Filters,
  buildDeck,
  countByCategory,
  filterCards,
  pickWithQuota,
  rampOrder,
  spreadTypes,
} from '../deck';
import { rngFor } from '../random';
import { FIXTURE, bigDeck } from './fixtures';

const f = (over: Partial<Filters>): Filters => ({ ...DEFAULT_FILTERS, ...over });
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

describe('filtering', () => {
  it('Shuffle all includes everything', () => {
    expect(filterCards(FIXTURE, DEFAULT_FILTERS)).toHaveLength(FIXTURE.length);
  });

  it('filters by category, including secondary categories', () => {
    const deep = filterCards(FIXTURE, f({ cats: ['deep'] }));
    expect(deep.map((c) => c.cats[0])).toEqual(['friends']);
    const many = filterCards(FIXTURE, f({ cats: ['friends', 'fun'] }));
    expect(many.every((c) => c.cats.includes('friends') || c.cats.includes('fun'))).toBe(true);
    expect(many).toHaveLength(11);
  });

  it('filters by type', () => {
    const out = filterCards(FIXTURE, f({ types: ['wyr', 'rank'] }));
    expect(new Set(out.map((c) => c.type))).toEqual(new Set(['wyr', 'rank']));
  });

  it('filters predictions by world / self / group', () => {
    const world = filterCards(FIXTURE, f({ types: ['predict'], scopes: ['world'] }));
    expect(world.map((c) => c.type === 'predict' && c.scope)).toEqual(['world']);
    // scope never hides non-predict cards
    const talkAndWorld = filterCards(FIXTURE, f({ types: ['talk', 'predict'], scopes: ['world'] }));
    expect(talkAndWorld.filter((c) => c.type === 'talk')).toHaveLength(6);
  });

  it('filters by an exact depth', () => {
    expect(filterCards(FIXTURE, f({ depth: 'deep' })).every((c) => c.depth === 3)).toBe(true);
    expect(filterCards(FIXTURE, f({ depth: 'light' })).every((c) => c.depth === 1)).toBe(true);
  });

  it('counts per category respect the other filters', () => {
    const counts = countByCategory(FIXTURE, { types: [...CARD_TYPES], scopes: [...SCOPES], depth: 'deep' });
    expect(counts.get('all')).toBe(2);
    expect(counts.get('deep')).toBe(1);
    expect(counts.get('fun')).toBe(1);
  });
});

describe('ramp', () => {
  it('orders light → deep with soft overlap', () => {
    const cards = bigDeck(300);
    const out = rampOrder(cards, rngFor('ramp'));
    const third = out.length / 3;
    const first = mean(out.slice(0, third).map((c) => c.depth));
    const last = mean(out.slice(-third).map((c) => c.depth));
    expect(first).toBeLessThan(1.6);
    expect(last).toBeGreaterThan(2.4);
    // the very first cards are light, the very last are deep
    expect(out.slice(0, 10).every((c) => c.depth === 1)).toBe(true);
    expect(out.slice(-10).every((c) => c.depth === 3)).toBe(true);
  });

  it('fills a fixed-length deck by depth quota', () => {
    const picked = pickWithQuota(bigDeck(300), 40);
    expect(picked).toHaveLength(40);
    const by = (d: number) => picked.filter((c) => c.depth === d).length;
    expect(by(1)).toBe(14);
    expect(by(2)).toBe(16);
    expect(by(3)).toBe(10);
  });

  it('tops up from other depths when one runs dry', () => {
    const lightOnly = bigDeck(300).filter((c) => c.depth !== 3);
    expect(pickWithQuota(lightOnly, 40)).toHaveLength(40);
  });
});

describe('spreadTypes', () => {
  it('avoids the same non-talk type back to back', () => {
    const cards = bigDeck(60).sort((a, b) => a.type.localeCompare(b.type));
    const out = spreadTypes(cards);
    let repeats = 0;
    for (let i = 1; i < out.length; i++) {
      if (out[i]!.type !== 'talk' && out[i]!.type === out[i - 1]!.type) repeats++;
    }
    expect(repeats).toBeLessThan(
      cards.filter((c, i) => i > 0 && c.type !== 'talk' && c.type === cards[i - 1]!.type).length,
    );
    expect(out.slice().sort((a, b) => a.id.localeCompare(b.id))).toEqual(
      cards.slice().sort((a, b) => a.id.localeCompare(b.id)),
    );
  });

  it('leaves talk runs alone', () => {
    const talks = bigDeck(30).filter((c) => c.type === 'talk');
    expect(spreadTypes(talks)).toEqual(talks);
  });
});

describe('buildDeck', () => {
  const cards = bigDeck(300);

  it('is reproducible from a seed', () => {
    const a = buildDeck(cards, DEFAULT_FILTERS, { seed: 'x' }).map((c) => c.id);
    const b = buildDeck(cards, DEFAULT_FILTERS, { seed: 'x' }).map((c) => c.id);
    expect(a).toEqual(b);
    expect(new Set(a).size).toBe(cards.length);
  });

  it('puts unseen cards first', () => {
    const seen = new Set(cards.slice(0, 200).map((c) => c.id));
    const out = buildDeck(cards, f({ depth: 'medium' }), { seed: 'y', seen });
    const firstSeenAt = out.findIndex((c) => seen.has(c.id));
    expect(out.slice(firstSeenAt).every((c) => seen.has(c.id))).toBe(true);
    expect(out.slice(0, firstSeenAt).every((c) => !seen.has(c.id))).toBe(true);
  });

  it('respects limit, exclude and ramp together', () => {
    const exclude = new Set(cards.slice(0, 10).map((c) => c.id));
    const out = buildDeck(cards, DEFAULT_FILTERS, { seed: 'z', limit: 30, exclude });
    expect(out).toHaveLength(30);
    expect(out.some((c) => exclude.has(c.id))).toBe(false);
    expect(mean(out.slice(0, 10).map((c) => c.depth))).toBeLessThan(mean(out.slice(-10).map((c) => c.depth)));
  });

  it('returns an empty deck when nothing matches', () => {
    expect(buildDeck(FIXTURE, f({ types: ['wild'], depth: 'deep' }), { seed: 1 })).toEqual([]);
  });
});
