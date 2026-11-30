import { describe, expect, it } from 'vitest';
import { ALL_TRIVIA } from '../../data/trivia/cards';
import { addPlayer, buildTriviaDeck, formatAnswer, leaders, removePlayer, scores, toggleWinner } from '../trivia';

describe('trivia scoreboard', () => {
  let players = addPlayer([], ' Maya ', 'a');
  players = addPlayer(players, 'Theo', 'b');
  players = addPlayer(players, 'maya', 'c'); // duplicate name, ignored
  players = addPlayer(players, '   ', 'd'); // blank, ignored

  it('adds trimmed, unique names', () => {
    expect(players.map((p) => p.name)).toEqual(['Maya', 'Theo']);
  });

  it('caps at eight players', () => {
    let ps = players;
    for (let i = 0; i < 10; i++) ps = addPlayer(ps, `P${i}`, `id${i}`);
    expect(ps).toHaveLength(8);
  });

  it('who won: tap gives a point, tap again takes it back, two taps tie', () => {
    let wins = toggleWinner({}, 'q1', 'a');
    expect(scores(players, wins)).toEqual({ a: 1, b: 0 });
    wins = toggleWinner(wins, 'q1', 'a');
    expect(scores(players, wins)).toEqual({ a: 0, b: 0 });
    expect(wins).toEqual({});
    wins = toggleWinner(toggleWinner(wins, 'q2', 'a'), 'q2', 'b');
    expect(scores(players, wins)).toEqual({ a: 1, b: 1 });
    expect(leaders(players, wins)).toEqual(['a', 'b']);
    wins = toggleWinner(wins, 'q3', 'b');
    expect(leaders(players, wins)).toEqual(['b']);
  });

  it('removing a player drops their points from the board', () => {
    const wins = toggleWinner({}, 'q1', 'a');
    expect(scores(removePlayer(players, 'a'), wins)).toEqual({ b: 0 });
  });

  it('no leader before anyone scores', () => {
    expect(leaders(players, {})).toEqual([]);
  });
});

describe('trivia deck', () => {
  it('is a reproducible shuffle of the chosen topics, fresh first', () => {
    const a = buildTriviaDeck(ALL_TRIVIA, ['space', 'music'], 's');
    expect(a).toEqual(buildTriviaDeck(ALL_TRIVIA, ['space', 'music'], 's'));
    const allowed = new Set(ALL_TRIVIA.filter((c) => c.cat === 'space' || c.cat === 'music').map((c) => c.id));
    expect(a.every((id) => allowed.has(id))).toBe(true);
    expect(a).toHaveLength(allowed.size);
    const seen = new Set(a.slice(0, 5));
    const b = buildTriviaDeck(ALL_TRIVIA, ['space', 'music'], 't', seen);
    expect(b.slice(-5).every((id) => seen.has(id))).toBe(true);
  });

  it('formats years, counts and big numbers', () => {
    expect(formatAnswer({ answer: 2007 })).toEqual({ value: '2007', unit: undefined });
    expect(formatAnswer({ answer: 8849, unit: 'm' })).toEqual({ value: '8,849', unit: 'm' });
    expect(formatAnswer({ answer: 4.3e19, display: '~43 quintillion' }).value).toBe('~43 quintillion');
  });
});
