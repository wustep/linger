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
 *
 * A front says three things at most: whose deck it is, how deep it goes,
 * and the question. Everything else stays off the card.
 */

export function lenClass(text: string) {
  const n = text.length;
  return n <= 48 ? 's' : n <= 88 ? 'm' : n <= 125 ? 'l' : 'xl';
}

export function Pips({ depth }: { depth: Depth }) {
  return (
    <span className="pips" role="img" aria-label={`Depth ${depth} of 3`}>
      {[1, 2, 3].map((n) => (
        <i key={n} className={n <= depth ? 'on' : ''} />
      ))}
    </span>
  );
}

/** The corner mark that says there is something on the other side. */
function FlipCue() {
  return (
    <span className="flip-cue" aria-hidden="true">
      <Flip width={15} height={15} />
    </span>
  );
}

function Front({
  ink,
  className = '',
  top,
  bottom,
  children,
}: {
  ink: string;
  className?: string;
  top?: ReactNode;
  bottom?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={`face front ${className}`} style={{ '--c': ink } as CSSProperties}>
      <div className="face-top">{top}</div>
      <div className="face-body">{children}</div>
      <div className="face-bottom">
        {bottom}
        <FlipCue />
      </div>
    </div>
  );
}

/** A turned card: the illustration is printed on it, the words sit below. */
function Back({ ink, label, children, foot }: { ink: string; label?: string; children: ReactNode; foot?: ReactNode }) {
  return (
    <div className="face back" style={{ '--c': ink } as CSSProperties}>
      <div className="back-text">
        {label && <p className="back-label">{label}</p>}
        {children}
      </div>
      {foot}
    </div>
  );
}

/** Plain question, or P(…) / E[…]. One small switch, on the card it changes. */
function ProbChip({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      className="prob-chip"
      aria-pressed={on}
      aria-label="Probabilistic phrasing"
      data-interactive
      onClick={() => onChange(!on)}
    >
      <span className="math">P</span>(x)
    </button>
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
  return (
    <Front
      ink={cat.ink}
      className={card.type === 'wild' ? 'is-ink' : ''}
      top={
        <>
          <span>{cat.name}</span>
          <Pips depth={card.depth} />
        </>
      }
      bottom={card.type === 'predict' ? <ProbChip on={prob} onChange={onProb} /> : null}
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
          <p className="kicker">Wild card</p>
          <p className="q" data-len={lenClass(card.text)}>
            {card.text}
          </p>
        </>
      )}
    </Front>
  );
}

export function CardBack({ card }: { card: Card }) {
  const cat = CATEGORY_BY_ID[card.cats[0]!];
  const follow = followUpFor(card);
  return (
    <Back ink={cat.ink} label={follow ? 'Then ask' : 'Wild card'}>
      <p className="back-q">{follow ?? 'Everyone plays. No passing on this one.'}</p>
    </Back>
  );
}

export function IntroFront() {
  return (
    <Front ink={INTRO_INK} className="intro" top={<span>How to play</span>} bottom={<span>Swipe to start</span>}>
      <ol className="rules">
        <li>Read the card out loud, then answer it.</li>
        <li>Tap for a follow-up. Swipe for the next.</li>
        <li>Pass if you must. You’ll owe one.</li>
      </ol>
    </Front>
  );
}

export function IntroBack() {
  return (
    <Back ink={INTRO_INK} label="The only rule">
      <p className="back-q">Stay curious about each other.</p>
    </Back>
  );
}

export function TriviaFront({ card, ink, catName }: { card: TriviaCard; ink: string; catName: string }) {
  return (
    <Front ink={ink} top={<span>{catName}</span>}>
      <p className="q" data-len={lenClass(card.q)}>
        {card.q}
      </p>
    </Front>
  );
}

export function TriviaBack({ card, ink }: { card: TriviaCard; ink: string }) {
  const { value, unit } = formatAnswer(card);
  return (
    <Back ink={ink} foot={<p className="source">{card.source}</p>}>
      <p className="answer-value">
        {value}
        {unit && <span className="answer-unit"> {unit}</span>}
      </p>
      {card.note && <p className="answer-note">{card.note}</p>}
    </Back>
  );
}

/* ── Hot Seat ────────────────────────────────────────────── */

export function SeatFront({ name, length }: { name: string; length: number }) {
  return (
    <div className="face front is-ink seat" style={{ '--c': SEAT_INK } as CSSProperties}>
      <span className="seat-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: artSvg('hotseat', SEAT_INK) }} />
      <p className="seat-label">In the seat</p>
      <p className="seat-name" data-len={name.length > 9 ? 'l' : 's'}>
        {name}
      </p>
      <p className="seat-terms">
        {length} questions · 1 pass
      </p>
    </div>
  );
}

export function SeatBack({ name }: { name: string }) {
  return (
    <Back ink={SEAT_INK} label="How it goes">
      <ol className="seat-rules">
        <li>Someone reads each card to {name}.</li>
        <li>One pass per turn.</li>
        <li>The room asks the last one.</li>
      </ol>
    </Back>
  );
}

export function HotFront({ card, name }: { card: HotSeatCard; name: string }) {
  return (
    <Front
      ink={HOT_INK[card.depth]}
      top={
        <>
          <span className="for">For {name}</span>
          <Pips depth={card.depth} />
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
    </Front>
  );
}

export function HotBack({ card }: { card: HotSeatCard }) {
  return (
    <Back ink={HOT_INK[card.depth]} label={card.kind === 'quick' ? 'Then' : 'Follow up'}>
      <p className="back-q">{card.kind === 'quick' ? QUICK_BACK : hotFollowUp(card.id)}</p>
    </Back>
  );
}

export function RoomFront({ name }: { name: string }) {
  return (
    <Front ink={ROOM_INK} className="is-ink" top={<span className="for">For {name}</span>}>
      <p className="kicker">From the room</p>
      <p className="q" data-len="m">
        Anyone asks {name} one question. Anything.
      </p>
    </Front>
  );
}

export function RoomBack({ n }: { n: number }) {
  return (
    <Back ink={ROOM_INK} label="Stuck?">
      <p className="back-q">{roomNudge(n)}</p>
    </Back>
  );
}
