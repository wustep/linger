import { type ReactNode, createContext, useContext, useEffect, useState } from 'react';
import { CARD_TYPES, type CardType, SCOPES, type Scope } from '../data/schema';
import type { Prefs } from '../lib/store';
import { Chips, DepthDial, Field, Sheet, Switch } from './Controls';
import { ChevronLeft, ChevronRight } from './Icons';

/*
 * One sheet holds everything you rarely touch. Each screen puts its own
 * controls at the top; the same two rows sit at the bottom everywhere.
 */

export interface AppMenu {
  three: boolean;
  setThree: (v: boolean) => void;
  /** Cards this device has shown, across all three games. */
  played: number;
  forget: () => void;
}

export const AppMenuContext = createContext<AppMenu>({ three: true, setThree: () => {}, played: 0, forget: () => {} });

export const TYPE_NAMES: Record<CardType, string> = {
  talk: 'Talk',
  predict: 'Predict',
  wyr: 'Would you rather',
  rank: 'Rank it',
  wild: 'Wild cards',
};

export const SCOPE_NAMES: Record<Scope, string> = { world: 'The world', self: 'You', group: 'Us' };

/** True when the deck has been narrowed from the defaults. */
export function isTuned(p: Prefs) {
  return p.depth !== 'ramp' || p.types.length < CARD_TYPES.length || p.scopes.length < SCOPES.length;
}

/** Depth, card types and how predictions read. Shared by home and play. */
export function DeckOptions({ prefs, onChange }: { prefs: Prefs; onChange: (patch: Partial<Prefs>) => void }) {
  return (
    <>
      <Field label="Depth" hint={prefs.depth === 'ramp' ? 'Starts light, gets deeper' : undefined}>
        <DepthDial value={prefs.depth} onChange={(depth) => onChange({ depth })} />
      </Field>
      <Field label="Cards">
        <Chips label="Card types" options={CARD_TYPES} names={TYPE_NAMES} value={prefs.types} onChange={(types) => onChange({ types })} />
      </Field>
      {prefs.types.includes('predict') && (
        <Field label="Predictions about">
          <Chips label="Predictions about" options={SCOPES} names={SCOPE_NAMES} value={prefs.scopes} onChange={(scopes) => onChange({ scopes })} />
        </Field>
      )}
    </>
  );
}

function Help({ onBack }: { onBack: () => void }) {
  const app = useContext(AppMenuContext);
  return (
    <div className="help">
      <button className="help-back press" onClick={onBack}>
        <ChevronLeft width={18} height={18} /> Options
      </button>
      <h2>How to play</h2>
      <dl>
        <dt>Conversation</dt>
        <dd>Read the card out loud and answer. Tap it for a follow-up, swipe for the next. Pass and you owe one.</dd>
        <dt>Hot Seat</dt>
        <dd>One person answers a short run of questions. One pass a turn. The room asks the last one.</dd>
        <dt>Trivia</dt>
        <dd>Everyone guesses out loud. Reveal, then tap whoever was closest. Tap two for a tie.</dd>
      </dl>
      <p className="keys" aria-hidden="true">
        <kbd>→</kbd> next <kbd>←</kbd> back <kbd>F</kbd> flip <kbd>P</kbd> pass
      </p>
      <p className="fine">
        Nothing leaves this device.
        {app.played > 0 && (
          <>
            {' '}
            {app.played} cards played here.{' '}
            <button className="link-btn" onClick={app.forget}>
              Forget them
            </button>
          </>
        )}
      </p>
    </div>
  );
}

export function OptionsSheet({
  open,
  onClose,
  children,
  prob,
  actions,
}: {
  open: boolean;
  onClose: () => void;
  /** This screen's own controls. */
  children?: ReactNode;
  /** P(x) phrasing, where predictions are in play. */
  prob?: { on: boolean; onChange: (v: boolean) => void };
  /** Extra rows, like Reshuffle. */
  actions?: ReactNode;
}) {
  const app = useContext(AppMenuContext);
  const [help, setHelp] = useState(false);
  // back to the first page once the sheet has slid away
  useEffect(() => {
    if (open) return;
    const t = window.setTimeout(() => setHelp(false), 300);
    return () => window.clearTimeout(t);
  }, [open]);

  return (
    <Sheet open={open} onClose={onClose} title={help ? 'How to play' : 'Options'}>
      {help ? (
        <Help onBack={() => setHelp(false)} />
      ) : (
        <>
          {children}
          <div className="rows">
            {prob && (
              <Switch on={prob.on} onChange={prob.onChange}>
                <span className="math">P</span>(x) phrasing
                <small>Predictions ask for a number, and why.</small>
              </Switch>
            )}
            <Switch on={app.three} onChange={app.setThree}>
              3D cards
            </Switch>
            {actions}
            <button type="button" className="row" onClick={() => setHelp(true)}>
              <span>How to play</span>
              <ChevronRight width={18} height={18} />
            </button>
          </div>
        </>
      )}
    </Sheet>
  );
}
