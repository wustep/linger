import { type CSSProperties, type ReactNode, useMemo, useState } from 'react';
import { ChevronRight, Shuffle, Sliders } from '../components/Icons';
import { InstallHint } from '../components/InstallHint';
import { DeckOptions, OptionsSheet, isTuned } from '../components/Options';
import { CATEGORIES } from '../data/categories';
import type { Card, CategoryId } from '../data/schema';
import { countByCategory } from '../lib/deck';
import type { Prefs } from '../lib/store';
import type { ArtId } from '../art/illustrations';
import { artSvg } from '../lib/visual';

export type Mode = 'talk' | 'hotseat' | 'trivia';

const MODES: { id: Mode; name: string }[] = [
  { id: 'talk', name: 'Conversation' },
  { id: 'hotseat', name: 'Hot Seat' },
  { id: 'trivia', name: 'Trivia' },
];

/**
 * The frame every game's front page shares: wordmark, the three games, one
 * line about this one, and a single action bar under the thumb. Everything
 * you rarely touch is behind the one button, top right.
 */
export function HomeFrame({
  mode,
  onMode,
  tagline,
  mascot,
  children,
  bar,
  options,
  prob,
  tuned = false,
}: {
  mode: Mode;
  onMode: (m: Mode) => void;
  tagline: string;
  /** The character from this game's card backs. Conversation has a whole shelf of them instead. */
  mascot?: { id: ArtId; ink: string };
  children: ReactNode;
  /** The action bar: one primary button, at most one quiet one beside it. */
  bar: ReactNode;
  /** This game's own controls, at the top of the options sheet. */
  options?: ReactNode;
  prob?: { on: boolean; onChange: (v: boolean) => void };
  /** Marks the options button when something is set away from its default. */
  tuned?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="home">
      <header className="top">
        <h1 className="wordmark">
          linger<b>.</b>
        </h1>
        <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Options" data-dot={tuned}>
          <Sliders />
        </button>
      </header>
      <nav className="tabs" aria-label="Game">
        {MODES.map((m) => (
          <button key={m.id} className="tab" aria-current={m.id === mode ? 'page' : undefined} onClick={() => onMode(m.id)}>
            {m.name}
          </button>
        ))}
      </nav>
      <div className="intro">
        <p className="tagline">{tagline}</p>
        {mascot && (
          <span className="mascot">
            <Art id={mascot.id} ink={mascot.ink} />
          </span>
        )}
      </div>
      {children}
      <div className="bar">
        <div className="bar-inner">{bar}</div>
      </div>
      <OptionsSheet open={open} onClose={() => setOpen(false)} prob={prob}>
        {options}
      </OptionsSheet>
    </div>
  );
}

/** Pick up where you left off. One row, same in every game. */
export function Resume({
  title,
  sub,
  progress,
  onClick,
}: {
  title: string;
  sub: string;
  progress?: number;
  onClick: () => void;
}) {
  return (
    <button className="resume press" onClick={onClick}>
      <span className="resume-text">
        <strong>{title}</strong>
        <span>{sub}</span>
      </span>
      <ChevronRight width={20} height={20} />
      {progress !== undefined && (
        <span className="resume-bar" aria-hidden="true">
          <i style={{ transform: `scaleX(${Math.max(0.02, Math.min(1, progress))})` }} />
        </span>
      )}
    </button>
  );
}

export function Art({ id, ink }: { id: ArtId; ink: string }) {
  return <span className="art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: artSvg(id, ink) }} />;
}

interface Props {
  cards: readonly Card[];
  prefs: Prefs;
  setPrefs: (p: Prefs) => void;
  onStart: (cat: CategoryId | 'all') => void;
  tonight: { label: string; pos: number; total: number; done: boolean } | null;
  onTonight: () => void;
  onBuildTonight: () => void;
  onMode: (m: Mode) => void;
  playedOnce: boolean;
}

export function Home(p: Props) {
  const { prefs, setPrefs } = p;
  const counts = useMemo(
    () => countByCategory(p.cards, { types: prefs.types, scopes: prefs.scopes, depth: prefs.depth }),
    [p.cards, prefs.types, prefs.scopes, prefs.depth],
  );
  const any = (counts.get('all') ?? 0) > 0;

  return (
    <HomeFrame
      mode="talk"
      onMode={p.onMode}
      tagline="Questions for staying up late with friends."
      tuned={isTuned(prefs)}
      options={<DeckOptions prefs={prefs} onChange={(patch) => setPrefs({ ...prefs, ...patch })} />}
      prob={prefs.types.includes('predict') ? { on: prefs.prob, onChange: (prob) => setPrefs({ ...prefs, prob }) } : undefined}
      bar={
        <>
          <button className="btn btn-quiet press" onClick={p.onBuildTonight}>
            Pick a few
          </button>
          <button className="btn btn-primary press" onClick={() => p.onStart('all')} disabled={!any}>
            <Shuffle width={20} height={20} /> Shuffle all
          </button>
        </>
      }
    >
      {p.tonight && !p.tonight.done && (
        <Resume
          title="Tonight’s deck"
          sub={`${p.tonight.label} · ${p.tonight.pos + 1} of ${p.tonight.total}`}
          progress={p.tonight.total ? p.tonight.pos / p.tonight.total : 0}
          onClick={p.onTonight}
        />
      )}

      <div className="shelf">
        {CATEGORIES.map((c) => {
          const n = counts.get(c.id) ?? 0;
          return (
            <button
              key={c.id}
              className="deck"
              style={{ '--c': c.ink } as CSSProperties}
              onClick={() => n && p.onStart(c.id)}
              aria-label={`${c.name}: ${c.blurb}, ${n} cards`}
              aria-disabled={!n}
            >
              <Art id={c.id} ink={c.ink} />
              <span className="deck-name">{c.name}</span>
            </button>
          );
        })}
      </div>

      {p.playedOnce && <InstallHint />}
    </HomeFrame>
  );
}
