import type { CSSProperties, ReactNode } from 'react';
import { CATEGORY_BY_ID } from '../data/categories';
import { HOT_INK, type HotSeatCard, ROOM_INK, SEAT_INK } from '../data/hotseat/schema';
import type { Card, Depth, PredictCard } from '../data/schema';
import type { TriviaCard } from '../data/trivia/schema';
import { followUpFor } from '../lib/followups';
import { QUICK_BACK, followUpFor as hotFollowUp, roomNudge } from '../lib/hotseat';
import { phrasePrediction } from '../lib/phrasing';
import { formatAnswer } from '../lib/trivia';
import { INTRO_INK, artSvg } from '../lib/visual';
import { Flip } from './Icons';

/*
 * The words on a card. In 3D these ride on the WebGL card as an HTML layer
 * (so text stays crisp); in the flat fallback they sit on a CSS card.
 */

const TYPE_LABEL: Record<Card['type'], string> = {
  talk: 'Talk',
  predict: 'Predict',
  wyr: 'Would you rather',
  rank: 'Rank it',
  wild: 'Wild card',
};
const SCOPE_LABEL = { world: 'World', self: 'You', group: 'Us' } as const;

export function typeLabel(card: Card) {
  return card.type === 'predict' ? `${TYPE_LABEL.predict} · ${SCOPE_LABEL[card.scope]}` : TYPE_LABEL[card.type];
}

export function lenClass(text: string) {
  const n = text.length;
  return n <= 48 ? 's' : n <= 88 ? 'm' : n <= 125 ? 'l' : 'xl';
}

export function Pips({ depth, label = true }: { depth: Depth; label?: boolean }) {
  return (
    <span className="pips" role={label ? 'img' : undefined} aria-label={label ? `Depth ${depth} of 3` : undefined}>
      {[1, 2, 3].map((n) => (
        <i key={n} className={n <= depth ? 'on' : ''} />
      ))}
    </span>
  );
}

function Shell({
  ink,
  className = '',
  top,
  bottom,
  children,
}: {
  ink: string;
  className?: string;
  top: ReactNode;
  bottom: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={`face ${className}`} style={{ '--c': ink } as CSSProperties}>
      <div className="face-top">{top}</div>
      <div className="face-body">{children}</div>
      <div className="face-bottom">{bottom}</div>
    </div>
  );
}

function ProbToggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <span className="card-toggle" role="radiogroup" aria-label="Probabilistic thinking" data-interactive>
      <button type="button" role="radio" aria-checked={!on} onClick={() => onChange(false)}>
        Plain
      </button>
      <button type="button" role="radio" aria-checked={on} onClick={() => onChange(true)}>
        <span className="math">P</span>(x)
      </button>
    </span>
  );
}

function PredictBody({ card, prob }: { card: PredictCard; prob: boolean }) {
  const p = phrasePrediction(card, prob);
  if (p.mode === 'plain') {
    return (
      <>
        <p className="q" data-len={lenClass(p.text)}>
          {p.text}
        </p>
        <p className="hint">{p.hint}</p>
      </>
    );
  }
  return (
    <>
      <p className="prob" data-len={lenClass(p.body)}>
        <span className="op">{p.op}</span>
        <span className="br">{p.open}</span>
        {p.body}
        <span className="br">{p.close}</span>
        <span className="eq">= ?</span>
      </p>
      <p className="hint">{p.hint}</p>
    </>
  );
}

export function CardFront({
  card,
  prob,
  onProb,
  owed,
}: {
  card: Card;
  prob: boolean;
  onProb: (v: boolean) => void;
  owed: boolean;
}) {
  const cat = CATEGORY_BY_ID[card.cats[0]!];
  const wild = card.type === 'wild';
  return (
    <Shell
      ink={cat.ink}
      className={`front ${wild ? 'is-wild' : ''}`}
      top={
        <>
          <span>{cat.name}</span>
          <Pips depth={card.depth} />
        </>
      }
      bottom={
        <>
          <span>{typeLabel(card)}</span>
          {card.type === 'predict' ? (
            <ProbToggle on={prob} onChange={onProb} />
          ) : (
            <span className="flip-cue" aria-hidden="true">
              <Flip width={15} height={15} />
            </span>
          )}
        </>
      }
    >
      {owed && <span className="stamp">Owed</span>}
      {card.type === 'talk' && (
        <p className="q" data-len={lenClass(card.text)}>
          {card.text}
        </p>
      )}
      {card.type === 'predict' && <PredictBody card={card} prob={prob} />}
      {card.type === 'wyr' && (
        <>
          <p className="kicker">Would you rather</p>
          <div className="wyr">
            <p className="opt">{card.a}</p>
            <p className="or">or</p>
            <p className="opt">{card.b}</p>
          </div>
          <p className="hint">Then name who’d pick the other.</p>
        </>
      )}
      {card.type === 'rank' && (
        <>
          <p className="kicker">Rank these</p>
          <p className="rank-prompt">{card.prompt}</p>
          <ul className="rank-list">
            {card.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="hint">Defend your first and last.</p>
        </>
      )}
      {card.type === 'wild' && (
        <>
          <p className="wild-mark">Wild card</p>
          <p className="q" data-len={lenClass(card.text)}>
            {card.text}
          </p>
        </>
      )}
    </Shell>
  );
}

export function CardBack({ card }: { card: Card }) {
  const cat = CATEGORY_BY_ID[card.cats[0]!];
  const follow = followUpFor(card);
  return (
    <Shell
      ink={cat.ink}
      className="back"
      top={<span>{cat.name}</span>}
      bottom={<span>Tap to turn back</span>}
    >
      <div className="back-text">
        <p className="eyebrow-ink">{follow ? 'Then ask' : 'Wild card'}</p>
        <p className="back-q">{follow ?? 'Everyone plays. No passing on this one.'}</p>
      </div>
    </Shell>
  );
}

export function IntroFront() {
  return (
    <Shell
      ink={INTRO_INK}
      className="front intro"
      top={<span>How to play</span>}
      bottom={
        <>
          <span>Swipe to start</span>
          <span className="flip-cue" aria-hidden="true">
            <Flip width={15} height={15} />
          </span>
        </>
      }
    >
      <ol className="rules">
        <li>Whoever holds the phone reads the card out loud and answers.</li>
        <li>Everyone else gets one follow-up. Tap the card for one.</li>
        <li>Swipe for the next card, then pass the phone.</li>
        <li>Pass if you must, but you owe one. It comes back.</li>
      </ol>
    </Shell>
  );
}

export function IntroBack() {
  return (
    <Shell ink={INTRO_INK} className="back" top={<span>linger</span>} bottom={<span>Tap to turn back</span>}>
      <div className="back-text">
        <p className="eyebrow-ink">The only rule</p>
        <p className="back-q">Stay curious about each other.</p>
      </div>
    </Shell>
  );
}

export function TriviaFront({ card, ink, catName }: { card: TriviaCard; ink: string; catName: string }) {
  return (
    <Shell
      ink={ink}
      className="front trivia"
      top={
        <>
          <span>{catName}</span>
          <span>Trivia</span>
        </>
      }
      bottom={<span>Guess out loud · closest wins</span>}
    >
      <p className="q" data-len={lenClass(card.q)}>
        {card.q}
      </p>
    </Shell>
  );
}

export function TriviaBack({ card, ink, catName }: { card: TriviaCard; ink: string; catName: string }) {
  const { value, unit } = formatAnswer(card);
  return (
    <Shell ink={ink} className="back trivia" top={<span>{catName}</span>} bottom={<span className="source">Source: {card.source}</span>}>
      <div className="back-text answer">
        <p className="eyebrow-ink">Answer</p>
        <p className="answer-value">
          {value}
          {unit && <span className="answer-unit"> {unit}</span>}
        </p>
        {card.note && <p className="answer-note">{card.note}</p>}
      </div>
    </Shell>
  );
}

/* ── Hot Seat ────────────────────────────────────────────── */

export function SeatFront({ name, length, round }: { name: string; length: number; round: number }) {
  return (
    <Shell
      ink={SEAT_INK}
      className="front is-wild seat"
      top={
        <>
          <span>Hot seat</span>
          <span>Round {round}</span>
        </>
      }
      bottom={
        <>
          <span>
            {length} questions · 1 pass
          </span>
          <span className="flip-cue" aria-hidden="true">
            <Flip width={15} height={15} />
          </span>
        </>
      }
    >
      <span className="seat-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: artSvg('hotseat', SEAT_INK) }} />
      <p className="seat-eyebrow">In the seat</p>
      <p className="seat-name" data-len={name.length > 9 ? 'l' : 's'}>
        {name}
      </p>
    </Shell>
  );
}

export function SeatBack({ name }: { name: string }) {
  return (
    <Shell ink={SEAT_INK} className="back" top={<span>Hot seat</span>} bottom={<span>Tap to turn back</span>}>
      <div className="back-text">
        <p className="eyebrow-ink">How it goes</p>
        <ol className="seat-rules">
          <li>Someone reads each card to {name}.</li>
          <li>One pass per turn.</li>
          <li>The room asks the last one.</li>
        </ol>
      </div>
    </Shell>
  );
}

export function HotFront({
  card,
  name,
  step,
  of,
}: {
  card: HotSeatCard;
  name: string;
  step: number;
  of: number;
}) {
  return (
    <Shell
      ink={HOT_INK[card.depth]}
      className="front hot"
      top={
        <>
          <span className="for">For {name}</span>
          <Pips depth={card.depth} />
        </>
      }
      bottom={
        <>
          <span>
            Hot seat · {step} of {of}
          </span>
          <span className="flip-cue" aria-hidden="true">
            <Flip width={15} height={15} />
          </span>
        </>
      }
    >
      {card.kind === 'ask' ? (
        <p className="q" data-len={lenClass(card.text)}>
          {card.text}
        </p>
      ) : (
        <>
          <p className="kicker">Lightning round</p>
          <ul className="rank-list quick-list">
            {card.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="hint">Fast. No explaining.</p>
        </>
      )}
    </Shell>
  );
}

export function HotBack({ card }: { card: HotSeatCard }) {
  const ink = HOT_INK[card.depth];
  return (
    <Shell ink={ink} className="back" top={<span>Hot seat</span>} bottom={<span>Tap to turn back</span>}>
      <div className="back-text">
        <p className="eyebrow-ink">{card.kind === 'quick' ? 'Then' : 'Follow up'}</p>
        <p className="back-q">{card.kind === 'quick' ? QUICK_BACK : hotFollowUp(card.id)}</p>
      </div>
    </Shell>
  );
}

export function RoomFront({ name, step, of }: { name: string; step: number; of: number }) {
  return (
    <Shell
      ink={ROOM_INK}
      className="front is-wild room"
      top={<span className="for">For {name}</span>}
      bottom={
        <>
          <span>
            Last one · {step} of {of}
          </span>
          <span className="flip-cue" aria-hidden="true">
            <Flip width={15} height={15} />
          </span>
        </>
      }
    >
      <p className="wild-mark">From the room</p>
      <p className="q" data-len="m">
        Anyone asks {name} one question. Anything.
      </p>
    </Shell>
  );
}

export function RoomBack({ n }: { n: number }) {
  return (
    <Shell ink={ROOM_INK} className="back" top={<span>Hot seat</span>} bottom={<span>Tap to turn back</span>}>
      <div className="back-text">
        <p className="eyebrow-ink">Stuck?</p>
        <p className="back-q">{roomNudge(n)}</p>
      </div>
    </Shell>
  );
}
