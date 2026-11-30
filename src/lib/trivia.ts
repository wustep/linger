import type { TriviaCard, TriviaCatId } from '../data/trivia/schema';
import { rngFor, shuffle } from './random';

/** How the answer reads on the back of the card. */
export function formatAnswer(card: Pick<TriviaCard, 'answer' | 'unit' | 'display'>): { value: string; unit?: string } {
  if (card.display) return { value: card.display, unit: card.unit };
  const isYear = !card.unit && Number.isInteger(card.answer) && card.answer >= 1000 && card.answer <= 2100;
  const value = isYear ? String(card.answer) : new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(card.answer);
  return { value, unit: card.unit };
}

export function buildTriviaDeck(cards: readonly TriviaCard[], cats: TriviaCatId[] | 'all', seed: string, seen?: ReadonlySet<string>) {
  const pool = cards.filter((c) => cats === 'all' || cats.includes(c.cat));
  const shuffled = shuffle(pool, rngFor(seed));
  // fresh questions first; nobody wants a repeat while others are still unplayed
  const fresh = shuffled.filter((c) => !seen?.has(c.id));
  const stale = shuffled.filter((c) => seen?.has(c.id));
  return [...fresh, ...stale].map((c) => c.id);
}

/* ── Scoreboard ──────────────────────────────────────────── */

export interface Player {
  id: string;
  name: string;
}

export const MAX_PLAYERS = 8;

export function addPlayer(players: Player[], name: string, id: string): Player[] {
  const clean = name.trim().replace(/\s+/g, ' ').slice(0, 16);
  if (!clean || players.length >= MAX_PLAYERS) return players;
  if (players.some((p) => p.name.toLowerCase() === clean.toLowerCase())) return players;
  return [...players, { id, name: clean }];
}

export function removePlayer(players: Player[], id: string): Player[] {
  return players.filter((p) => p.id !== id);
}

/**
 * "Who won?" for one question. Tap a name to give them the point, tap again
 * to take it back, tap a second name for a tie (both score).
 */
export function toggleWinner(wins: Record<string, string[]>, qid: string, playerId: string): Record<string, string[]> {
  const cur = wins[qid] ?? [];
  const next = cur.includes(playerId) ? cur.filter((w) => w !== playerId) : [...cur, playerId];
  const out = { ...wins };
  if (next.length) out[qid] = next;
  else delete out[qid];
  return out;
}

/** One point per question won. Derived, so undoing a call is always exact. */
export function scores(players: readonly Player[], wins: Record<string, string[]>): Record<string, number> {
  const out: Record<string, number> = Object.fromEntries(players.map((p) => [p.id, 0]));
  for (const ids of Object.values(wins)) for (const id of ids) if (id in out) out[id]! += 1;
  return out;
}

export function leaders(players: readonly Player[], wins: Record<string, string[]>): string[] {
  const s = scores(players, wins);
  const top = Math.max(0, ...Object.values(s));
  return top === 0 ? [] : players.filter((p) => s[p.id] === top).map((p) => p.id);
}

export interface TriviaSession {
  cats: TriviaCatId[] | 'all';
  seed: string;
  order: string[];
  pos: number;
  revealed: boolean;
  /** Winners per question id. */
  wins: Record<string, string[]>;
}
