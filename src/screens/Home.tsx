import { type CSSProperties, type ReactNode, useMemo } from 'react';
import { DepthDial, ProbLabel, ScopeChips, Segmented, Switch, TypeChips } from '../components/Controls';
import { ArrowRight, Question } from '../components/Icons';
import { InstallHint } from '../components/InstallHint';
import { CATEGORIES, CATEGORY_BY_ID } from '../data/categories';
import type { Card, CategoryId } from '../data/schema';
import { countByCategory } from '../lib/deck';
import type { Prefs } from '../lib/store';
import { artSvg } from '../lib/visual';

export type Mode = 'talk' | 'hotseat' | 'trivia';

export function HomeHeader({ mode, onMode, onHelp }: { mode: Mode; onMode: (m: Mode) => void; onHelp: () => void }) {
  return (
    <>
      <div className="home-head">
        <h1 className="wordmark">
          linger<b>.</b>
        </h1>
        <button className="icon-btn press" onClick={onHelp} aria-label="How to play">
          <Question />
        </button>
      </div>
      <Segmented<Mode>
        label="Game"
        className="mode-switch"
        value={mode}
        onChange={onMode}
        options={[
          { value: 'talk', label: 'Conversation' },
          { value: 'hotseat', label: 'Hot Seat' },
          { value: 'trivia', label: 'Trivia' },
        ]}
      />
    </>
  );
}

export function Art({ id, ink, className = '' }: { id: Parameters<typeof artSvg>[0]; ink: string; className?: string }) {
  return <span className={`tile-art ${className}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: artSvg(id, ink) }} />;
}

interface Props {
  cards: readonly Card[];
  prefs: Prefs;
  setPrefs: (p: Prefs) => void;
  onStart: (cat: CategoryId | 'all') => void;
  tonight: { label: string; progress: number; done: boolean } | null;
  onTonight: () => void;
  onBuildTonight: () => void;
  onMode: (m: Mode) => void;
  onHelp: () => void;
  playedOnce: boolean;
  footer?: ReactNode;
}

export function Home(p: Props) {
  const { prefs, setPrefs } = p;
  const counts = useMemo(
    () => countByCategory(p.cards, { types: prefs.types, scopes: prefs.scopes, depth: prefs.depth }),
    [p.cards, prefs.types, prefs.scopes, prefs.depth],
  );

  return (
    <div className="home home-talk">
      <HomeHeader mode="talk" onMode={p.onMode} onHelp={p.onHelp} />
      <p className="tagline">Questions for staying up late with friends.</p>

      {p.tonight && !p.tonight.done ? (
        <button className="tonight press" onClick={p.onTonight}>
          <div>
            <span className="eyebrow">Tonight’s deck</span>
            <h2>{p.tonight.label}</h2>
            <div className="tonight-bar" aria-hidden="true">
              <i style={{ width: `${Math.round(p.tonight.progress * 100)}%` }} />
            </div>
            <p>Pick up where you left off.</p>
          </div>
          <span className="go" aria-hidden="true">
            <ArrowRight />
          </span>
        </button>
      ) : (
        <button className="tonight press" onClick={p.onBuildTonight}>
          <div>
            <span className="eyebrow">Hosting?</span>
            <h2>Build tonight’s deck</h2>
            <p>A few decks, one night, light to deep.</p>
          </div>
          <span className="go" aria-hidden="true">
            <ArrowRight />
          </span>
        </button>
      )}
      {p.tonight && !p.tonight.done && (
        <div className="tonight-row">
          <button className="link press" onClick={p.onBuildTonight}>
            Build a new one
          </button>
        </div>
      )}

      <div className="section-head">
        <span className="eyebrow">Pick a deck</span>
      </div>
      <div className="decks">
        <button className="deck deck-all press" onClick={() => p.onStart('all')} data-empty={!counts.get('all')}>
          <div>
            <div className="deck-name">Shuffle all</div>
            <div className="deck-blurb">Every deck, mixed.</div>
          </div>
          <div className="deck-foot">
            <span>{counts.get('all') ?? 0} cards</span>
          </div>
          <span className="fan" aria-hidden="true">
            {(['friends', 'deep', 'futures'] as const).map((id, i) => (
              <i
                key={id}
                style={
                  {
                    background: CATEGORY_BY_ID[id].ink,
                    transform: `rotate(${(i - 1) * 12}deg) translateX(${(i - 1) * 6}px)`,
                    zIndex: i === 1 ? 2 : 1,
                  } as CSSProperties
                }
              >
                {i === 1 && <Art id={id} ink={CATEGORY_BY_ID[id].ink} className="fan-art" />}
              </i>
            ))}
          </span>
        </button>
        {CATEGORIES.map((c) => {
          const n = counts.get(c.id) ?? 0;
          return (
            <button
              key={c.id}
              className="deck press"
              style={{ '--c': c.ink } as CSSProperties}
              onClick={() => n && p.onStart(c.id)}
              data-empty={!n}
              aria-disabled={!n}
            >
              <div>
                <div className="deck-name">{c.name}</div>
                <div className="deck-blurb">{c.blurb}</div>
              </div>
              <div className="deck-foot">
                <span>{n} cards</span>
              </div>
              <Art id={c.id} ink={c.ink} />
            </button>
          );
        })}
      </div>

      {p.playedOnce && <InstallHint />}
      {p.footer}

      <div className="tray-spacer" />
      <div className="tray" role="region" aria-label="Deck settings">
        <div className="tray-inner">
          <div className="tray-row">
            <div className="tray-label">
              <span className="eyebrow">Depth</span>
              <span className="eyebrow tray-note">
                {prefs.depth === 'ramp' ? 'starts light, gets deeper' : ''}
              </span>
            </div>
            <DepthDial value={prefs.depth} onChange={(depth) => setPrefs({ ...prefs, depth })} />
          </div>
          <div className="tray-row">
            <TypeChips value={prefs.types} onChange={(types) => setPrefs({ ...prefs, types })} />
          </div>
          {prefs.types.includes('predict') && (
            <div className="scope-row">
              <ScopeChips value={prefs.scopes} onChange={(scopes) => setPrefs({ ...prefs, scopes })} />
              <Switch on={prefs.prob} onChange={(prob) => setPrefs({ ...prefs, prob })}>
                <ProbLabel />
              </Switch>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
