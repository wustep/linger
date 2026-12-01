import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '../categories';
import { ALL_CARDS } from '../cards';
import { cardKey } from '../dsl';
import { HOT_SEAT_CARDS } from '../hotseat/cards';
import { CARD_TYPES, CATEGORY_IDS } from '../schema';
import { ALL_TRIVIA } from '../trivia/cards';
import { TRIVIA_CATEGORIES } from '../trivia/cats';
import { TRIVIA_CATS } from '../trivia/schema';

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

describe('conversation cards', () => {
  it('have unique ids and no duplicate text', () => {
    const ids = new Set(ALL_CARDS.map((c) => c.id));
    expect(ids.size).toBe(ALL_CARDS.length);
    const keys = ALL_CARDS.map((c) => norm(cardKey(c)));
    const dupes = keys.filter((k, i) => keys.indexOf(k) !== i);
    expect(dupes).toEqual([]);
  });

  it('every category has metadata and a healthy deck at every depth', () => {
    expect(CATEGORIES.map((c) => c.id).sort()).toEqual([...CATEGORY_IDS].sort());
    for (const cat of CATEGORY_IDS) {
      const deck = ALL_CARDS.filter((c) => c.cats.includes(cat));
      expect(deck.length, cat).toBeGreaterThanOrEqual(55);
      for (const d of [1, 2, 3]) {
        expect(deck.filter((c) => c.depth === d).length, `${cat} depth ${d}`).toBeGreaterThanOrEqual(7);
      }
    }
  });

  it('cover every type', () => {
    for (const t of CARD_TYPES) expect(ALL_CARDS.filter((c) => c.type === t).length, t).toBeGreaterThanOrEqual(40);
  });

  it('stay short enough to read aloud and fit the card', () => {
    const long: string[] = [];
    for (const c of ALL_CARDS) {
      if ((c.type === 'talk' || c.type === 'wild') && c.text.length > 140) long.push(c.text);
      if (c.type === 'predict' && c.text.length > 130) long.push(c.text);
      if (c.type === 'wyr' && (c.a.length > 70 || c.b.length > 70)) long.push(cardKey(c));
      if (c.type === 'rank' && c.items.some((i) => i.length > 30)) long.push(cardKey(c));
    }
    expect(long).toEqual([]);
  });

  it('predictions carry a clean probabilistic phrasing', () => {
    const bad: string[] = [];
    for (const c of ALL_CARDS) {
      if (c.type !== 'predict') continue;
      const phrase = c.prob.p ?? c.prob.e;
      const both = c.prob.p !== undefined && c.prob.e !== undefined;
      if (!phrase || both || phrase.length > 64 || /[.?!]$/.test(phrase) || /^[A-Z]/.test(phrase) && !/^(AI|AGI|SF|US|UK|EU|UN|NYC)\b/.test(phrase)) {
        bad.push(`${c.text} → ${phrase}`);
      }
      if (!/\?$/.test(c.text)) bad.push(`no question mark: ${c.text}`);
    }
    expect(bad).toEqual([]);
  });

  it('rank cards have four items and wyr cards two different options', () => {
    for (const c of ALL_CARDS) {
      if (c.type === 'rank') expect(new Set(c.items).size, c.prompt).toBe(4);
      if (c.type === 'wyr') expect(norm(c.a)).not.toBe(norm(c.b));
    }
  });
});

describe('trivia cards', () => {
  it('have unique ids, real numbers and a source', () => {
    expect(new Set(ALL_TRIVIA.map((c) => c.id)).size).toBe(ALL_TRIVIA.length);
    for (const c of ALL_TRIVIA) {
      expect(Number.isFinite(c.answer), c.q).toBe(true);
      expect(c.source.trim().length, c.q).toBeGreaterThan(1);
      expect(c.q.length, c.q).toBeLessThanOrEqual(110);
      expect(c.q.endsWith('?'), c.q).toBe(true);
    }
  });

  it('every topic has metadata and enough questions', () => {
    expect(TRIVIA_CATEGORIES.map((c) => c.id).sort()).toEqual([...TRIVIA_CATS].sort());
    for (const cat of TRIVIA_CATS) expect(ALL_TRIVIA.filter((c) => c.cat === cat).length, cat).toBeGreaterThanOrEqual(12);
  });

  it('numbers too big for exact display carry a display string', () => {
    for (const c of ALL_TRIVIA) if (Math.abs(c.answer) > Number.MAX_SAFE_INTEGER) expect(c.display, c.q).toBeTruthy();
  });
});

describe('hot seat cards', () => {
  const asks = HOT_SEAT_CARDS.filter((c) => c.kind === 'ask');

  it('have unique ids and no duplicate text, here or in the conversation decks', () => {
    expect(new Set(HOT_SEAT_CARDS.map((c) => c.id)).size).toBe(HOT_SEAT_CARDS.length);
    const conv = new Set(ALL_CARDS.map((c) => norm(cardKey(c))));
    const keys = asks.map((c) => norm(c.text));
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([]);
    expect(keys.filter((k) => conv.has(k))).toEqual([]);
  });

  it('have plenty at every depth', () => {
    for (const d of [1, 2, 3]) expect(asks.filter((c) => c.depth === d).length, `depth ${d}`).toBeGreaterThanOrEqual(40);
    expect(HOT_SEAT_CARDS.filter((c) => c.kind === 'quick').length).toBeGreaterThanOrEqual(10);
  });

  it('read aloud in one breath and fit the card', () => {
    const bad: string[] = [];
    for (const c of HOT_SEAT_CARDS) {
      if (c.kind === 'ask' && (c.text.length > 110 || !/[?.]$/.test(c.text))) bad.push(c.text);
      if (c.kind === 'quick' && (c.items.length !== 5 || c.items.some((i) => i.length > 30) || new Set(c.items).size !== 5)) {
        bad.push(c.items.join(' / '));
      }
    }
    expect(bad).toEqual([]);
  });
});
