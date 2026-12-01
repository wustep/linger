import type { HotSeatCard } from '../data/hotseat/schema';
import type { Depth } from '../data/schema';
import { DEPTH_OF, DEPTH_SETTINGS, type DepthSetting } from './deck';
import { rngFor, shuffle } from './random';
import type { Player } from './trivia';

/*
 * Hot Seat: one person answers a short run of questions, then the seat moves.
 *
 *   the seat card names who's up (pos -1)
 *   the deck asks the first questions, light to deep when ramping
 *   the room asks the last one, its own question
 *   one pass per turn: a passed card is swapped for a fresh one
 *
 * Everything here is pure so the rules are easy to test.
 */

export const TURN_LENGTHS = [3, 5, 7] as const;
export type TurnLength = (typeof TURN_LENGTHS)[number];

/** The room's own question. Always the last card of a turn. */
export const ROOM = 'room';

export interface Turn {
  /** Player id in the seat. */
  player: string;
  /** Card ids for this turn. The last one is always ROOM. */
  cards: string[];
  /** -1 while the seat card is up, then an index into `cards`. */
  pos: number;
  /** One pass per turn. */
  passed: boolean;
}

export interface HotSeatGame {
  seed: string;
  length: TurnLength;
  depth: DepthSetting;
  /** Every card id, shuffled once, fresh ones first. */
  pool: string[];
  /** Ids already dealt this game, so nothing repeats until the deck runs dry. */
  used: string[];
  /** Finished turns per player id. */
  sat: Record<string, number>;
  turn: Turn;
  /** Turns dealt so far, counting this one. Keys the seat cards. */
  n: number;
}

export interface HotSeatSettings {
  length: TurnLength;
  depth: DepthSetting;
}

export const DEFAULT_HOT_SEAT_SETTINGS: HotSeatSettings = { length: 3, depth: 'ramp' };

type ById = ReadonlyMap<string, HotSeatCard>;

/** Depth of each deck question in a turn. Ramping goes light first, deep last. */
export function turnDepths(count: number, setting: DepthSetting): Depth[] {
  if (count <= 0) return [];
  if (setting !== 'ramp') return Array.from({ length: count }, () => DEPTH_OF[setting]);
  if (count === 1) return [2];
  return Array.from({ length: count }, (_, i) => (1 + Math.round((i * 2) / (count - 1))) as Depth);
}

/**
 * The first card in the pool at this depth that isn't taken. Falls back to
 * the nearest depth when a tier runs dry. At most one lightning round a turn.
 */
export function pickCard(
  byId: ById,
  pool: readonly string[],
  taken: ReadonlySet<string>,
  depth: Depth,
  noQuick = false,
): string | null {
  for (const delta of [0, -1, 1, -2, 2]) {
    const d = depth + delta;
    if (d < 1 || d > 3) continue;
    const id = pool.find((x) => {
      const c = byId.get(x);
      return !!c && !taken.has(x) && c.depth === d && !(noQuick && c.kind === 'quick');
    });
    if (id) return id;
  }
  return null;
}

const hasQuick = (byId: ById, ids: readonly string[]) => ids.some((x) => byId.get(x)?.kind === 'quick');

function deal(
  byId: ById,
  pool: readonly string[],
  used: readonly string[],
  player: string,
  s: HotSeatSettings,
): { turn: Turn; used: string[] } {
  let spent = [...used];
  const cards: string[] = [];
  for (const d of turnDepths(s.length - 1, s.depth)) {
    let id = pickCard(byId, pool, new Set([...spent, ...cards]), d, hasQuick(byId, cards));
    if (!id) {
      // played the whole deck: start it over, minus what's in this turn
      spent = [];
      id = pickCard(byId, pool, new Set(cards), d, hasQuick(byId, cards));
    }
    if (id) cards.push(id);
  }
  return { turn: { player, cards: [...cards, ROOM], pos: -1, passed: false }, used: [...spent, ...cards] };
}

/**
 * Who sits next: the next person around the circle (player-list order) who
 * has had the fewest turns. Late arrivals get their turn in the current round.
 */
export function nextUp(players: readonly Player[], sat: Record<string, number>, current: string | null): string | null {
  if (!players.length) return null;
  const min = Math.min(...players.map((p) => sat[p.id] ?? 0));
  const i = players.findIndex((p) => p.id === current);
  for (let k = 1; k <= players.length; k++) {
    const p = players[(i + k + players.length) % players.length]!;
    if ((sat[p.id] ?? 0) === min) return p.id;
  }
  return players[0]!.id;
}

/** Which round the game is on: everyone sits once per round. */
export function roundOf(players: readonly Player[], sat: Record<string, number>): number {
  if (!players.length) return 1;
  return Math.min(...players.map((p) => sat[p.id] ?? 0)) + 1;
}

export function startHotSeat(
  cards: readonly HotSeatCard[],
  players: readonly Player[],
  opts: HotSeatSettings & { seed: string; seen?: ReadonlySet<string> },
): HotSeatGame {
  const rng = rngFor(opts.seed);
  const shuffled = shuffle(cards, rng).map((c) => c.id);
  const fresh = shuffled.filter((id) => !opts.seen?.has(id));
  const stale = shuffled.filter((id) => opts.seen?.has(id));
  const pool = [...fresh, ...stale];
  const first = players.length ? players[Math.floor(rng() * players.length)]!.id : '';
  const byId = new Map(cards.map((c) => [c.id, c]));
  const { turn, used } = deal(byId, pool, [], first, opts);
  return { seed: opts.seed, length: opts.length, depth: opts.depth, pool, used, sat: {}, turn, n: 1 };
}

export const onSeatCard = (g: HotSeatGame) => g.turn.pos < 0;
export const currentCard = (g: HotSeatGame) => (g.turn.pos < 0 ? null : (g.turn.cards[g.turn.pos] ?? null));
export const isLastCard = (g: HotSeatGame) => g.turn.pos === g.turn.cards.length - 1;

/** Next card, or, after the room's question, the next person's seat card. */
export function advance(g: HotSeatGame, byId: ById, players: readonly Player[]): HotSeatGame {
  if (!isLastCard(g)) return { ...g, turn: { ...g.turn, pos: g.turn.pos + 1 } };
  const sat = { ...g.sat, [g.turn.player]: (g.sat[g.turn.player] ?? 0) + 1 };
  const who = nextUp(players, sat, g.turn.player) ?? g.turn.player;
  const { turn, used } = deal(byId, g.pool, g.used, who, g);
  return { ...g, sat, turn, used, n: g.n + 1 };
}

/** Back one card, as far as this turn's seat card. */
export function retreat(g: HotSeatGame): HotSeatGame {
  if (g.turn.pos < 0) return g;
  return { ...g, turn: { ...g.turn, pos: g.turn.pos - 1 } };
}

export const canPass = (g: HotSeatGame) => g.turn.pos >= 0 && !g.turn.passed;

/**
 * Use this turn's pass. A deck card is swapped for a fresh one at the same
 * depth; on the room's question the room just asks something else.
 */
export function passCard(g: HotSeatGame, byId: ById): HotSeatGame {
  if (!canPass(g)) return g;
  const cur = currentCard(g);
  const passed = { ...g, turn: { ...g.turn, passed: true } };
  if (!cur || cur === ROOM) return passed;
  const card = byId.get(cur);
  const others = g.turn.cards.filter((x) => x !== cur);
  const taken = new Set([...g.used, ...g.turn.cards]);
  const id = card ? pickCard(byId, g.pool, taken, card.depth, hasQuick(byId, others)) : null;
  if (!id) return passed;
  const cards = g.turn.cards.map((x, i) => (i === g.turn.pos ? id : x));
  return { ...g, used: [...g.used, id], turn: { ...g.turn, cards, passed: true } };
}

/** Put someone else in the seat. Only before the turn starts. */
export function chooseSeat(g: HotSeatGame, player: string): HotSeatGame {
  if (!onSeatCard(g) || g.turn.player === player) return g;
  return { ...g, turn: { ...g.turn, player } };
}

/** Keep a saved game usable after cards change between deploys. */
export function cleanHotSeat(raw: HotSeatGame | null, byId: ById): HotSeatGame | null {
  if (!raw || !Array.isArray(raw.pool) || !raw.turn || !Array.isArray(raw.turn.cards)) return null;
  const keep = (id: string) => byId.has(id);
  const pool = raw.pool.filter(keep);
  if (!pool.length) return null;
  const cards = raw.turn.cards.filter((id) => id === ROOM || keep(id));
  if (cards[cards.length - 1] !== ROOM) cards.push(ROOM);
  const length = (TURN_LENGTHS as readonly number[]).includes(raw.length) ? raw.length : 3;
  const depth = DEPTH_SETTINGS.includes(raw.depth) ? raw.depth : 'ramp';
  return {
    seed: String(raw.seed ?? ''),
    length,
    depth,
    pool,
    used: (raw.used ?? []).filter(keep),
    sat: raw.sat && typeof raw.sat === 'object' ? raw.sat : {},
    turn: {
      player: String(raw.turn.player ?? ''),
      cards,
      pos: Math.max(-1, Math.min(Number(raw.turn.pos) || 0, cards.length - 1)),
      passed: !!raw.turn.passed,
    },
    n: Number(raw.n) || 1,
  };
}

export function cleanHotSeatSettings(raw: Partial<HotSeatSettings> | null): HotSeatSettings {
  return {
    length: (TURN_LENGTHS as readonly number[]).includes(raw?.length as number)
      ? (raw!.length as TurnLength)
      : DEFAULT_HOT_SEAT_SETTINGS.length,
    depth: DEPTH_SETTINGS.includes(raw?.depth as DepthSetting) ? (raw!.depth as DepthSetting) : 'ramp',
  };
}

/* ── What's on the backs ─────────────────────────────────── */

/** Tap a question to flip it: the back gives the room a follow-up. */
export const HOT_FOLLOW_UPS = [
  'Room: was that the true answer or the safe one?',
  'What happened right after that?',
  'Who here already knew that?',
  'What part of that do you usually leave out?',
  'Give us the answer you almost gave.',
  'Room: what do you think the real reason is?',
  'What would your oldest friend add to that?',
  'Would you have said the same thing a year ago?',
  'What did it feel like at the time?',
  'Who here would answer that the same way?',
  'What’s the smallest detail you remember?',
  'Room: one follow-up each. Go around.',
];

export const QUICK_BACK = 'Room: pick one answer. Now they tell the story.';

/** Stuck for the room's question? The back has a nudge. */
export const ROOM_NUDGES = [
  'Ask about something they said earlier tonight.',
  'Start with “What happened when…”',
  'Ask the one you’d only ask in this seat.',
  'Ask what they’d never bring up on their own.',
  'Ask about a story you’ve only heard half of.',
  'Ask what they’re looking forward to, and why.',
];

const pickFrom = (list: readonly string[], key: string) => list[Math.floor(rngFor(key)() * list.length)]!;

export const followUpFor = (cardId: string) => pickFrom(HOT_FOLLOW_UPS, cardId);
export const roomNudge = (n: number) => pickFrom(ROOM_NUDGES, `room-${n}`);
