import { describe, expect, it } from 'vitest';
import type { PredictCard } from '../../data/schema';
import { PROB_HINT, cardToString, phrasePrediction, phraseToString } from '../phrasing';
import { FIXTURE } from './fixtures';

const predicts = FIXTURE.filter((c): c is PredictCard => c.type === 'predict');
const agi = predicts.find((c) => c.scope === 'world')!;
const fortieth = predicts.find((c) => c.prob.e)!;

describe('probabilistic rewrite', () => {
  it('shows the plain question when the toggle is off', () => {
    const p = phrasePrediction(agi, false);
    expect(p).toMatchObject({ mode: 'plain', text: agi.text });
    expect(phraseToString(p)).toBe('Will a major AI lab announce AGI before 2030?');
  });

  it('rewrites events into P(...) plus explain why', () => {
    const p = phrasePrediction(agi, true);
    expect(p).toMatchObject({ mode: 'prob', op: 'P', open: '(', close: ')', body: 'a major lab declares AGI before 2030' });
    expect(phraseToString(p)).toBe(`P(a major lab declares AGI before 2030) = ? ${PROB_HINT}`);
    expect(p.hint).toMatch(/explain why/i);
  });

  it('rewrites quantities into E[...]', () => {
    const p = phrasePrediction(fortieth, true);
    expect(p).toMatchObject({ mode: 'prob', op: 'E', open: '[', close: ']', body: 'people from this table at your 40th' });
    expect(phraseToString(p)).toMatch(/^E\[people from this table at your 40th\]/);
  });

  it('leaves non-predict cards alone', () => {
    const talk = FIXTURE.find((c) => c.type === 'talk')!;
    expect(cardToString(talk, true)).toBe(cardToString(talk, false));
    const wyr = FIXTURE.find((c) => c.type === 'wyr')!;
    expect(cardToString(wyr, true)).toBe('Would you rather: Fly, or Be invisible?');
  });
});
