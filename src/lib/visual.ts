import { useEffect, useState } from 'react';
import { type ArtId, art } from '../art/illustrations';
import { CATEGORY_BY_ID } from '../data/categories';
import type { Card } from '../data/schema';
import type { TriviaCard } from '../data/trivia/schema';
import { TRIVIA_CAT_BY_ID } from '../data/trivia/cats';
import { HOT_INK, type HotSeatCard, ROOM_INK, SEAT_INK } from '../data/hotseat/schema';
import type { DeckCard } from '../three/DeckScene';

const svgCache = new Map<string, string>();
export function artSvg(id: ArtId, ink: string) {
  const key = `${id}|${ink}`;
  let s = svgCache.get(key);
  if (!s) {
    s = art(id, { ink });
    svgCache.set(key, s);
  }
  return s;
}

export const INTRO_INK = '#d6532a';

export function convDeckCard(card: Card): DeckCard {
  const cat = CATEGORY_BY_ID[card.cats[0]!];
  return {
    id: card.id,
    ink: cat.ink,
    art: artSvg(cat.id, cat.ink),
    face: card.type === 'wild' ? 'ink' : 'paper',
    label: 'linger',
  };
}

export const INTRO_DECK_CARD: DeckCard = {
  id: 'intro',
  ink: INTRO_INK,
  art: null, // filled lazily below so the import stays cheap
  face: 'paper',
  label: 'linger',
};
INTRO_DECK_CARD.art = artSvg('intro', INTRO_INK);

export function triviaDeckCard(card: TriviaCard): DeckCard {
  const ink = TRIVIA_CAT_BY_ID[card.cat].ink;
  return { id: card.id, ink, art: artSvg('trivia', ink), face: 'paper', label: 'linger · trivia' };
}

const HOT_LABEL = 'linger · hot seat';

export function hotDeckCard(card: HotSeatCard): DeckCard {
  const ink = HOT_INK[card.depth];
  return { id: card.id, ink, art: artSvg('hotseat', ink), face: 'paper', label: HOT_LABEL };
}

/** The seat card that names who's up. Keyed by turn so each one is its own card. */
export function seatDeckCard(n: number): DeckCard {
  return { id: `seat-${n}`, ink: SEAT_INK, art: artSvg('hotseat', SEAT_INK), face: 'ink', label: HOT_LABEL };
}

/** The room's question, printed in reverse. */
export function roomDeckCard(n: number): DeckCard {
  return { id: `room-${n}`, ink: ROOM_INK, art: artSvg('hotseat', ROOM_INK), face: 'ink', label: HOT_LABEL };
}

export function useMedia(query: string) {
  const [match, setMatch] = useState(() => window.matchMedia?.(query).matches ?? false);
  useEffect(() => {
    const m = window.matchMedia?.(query);
    if (!m) return;
    const on = () => setMatch(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [query]);
  return match;
}
