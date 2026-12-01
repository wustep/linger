import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Deck, type DeckItem } from '../components/Deck';
import { TriviaBack, TriviaFront } from '../components/Faces';
import { ArrowRight, ChevronLeft } from '../components/Icons';
import { PlayerList } from '../components/Players';
import { TRIVIA_CATEGORIES, TRIVIA_CAT_BY_ID } from '../data/trivia/cats';
import type { TriviaCard, TriviaCatId } from '../data/trivia/schema';
import { formatAnswer, leaders, type Player, scores, type TriviaSession, toggleWinner } from '../lib/trivia';
import { triviaDeckCard } from '../lib/visual';
import type { Transition } from '../three/DeckScene';
import { HomeFrame, type Mode, Resume } from './Home';

/* ── Setup ───────────────────────────────────────────────── */

export function TriviaHome({
  players,
  onAddPlayer,
  onRemovePlayer,
  cats,
  setCats,
  session,
  onStart,
  onContinue,
  onMode,
}: {
  players: Player[];
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  cats: TriviaCatId[] | 'all';
  setCats: (c: TriviaCatId[] | 'all') => void;
  session: TriviaSession | null;
  onStart: () => void;
  onContinue: () => void;
  onMode: (m: Mode) => void;
}) {
  const toggle = (id: TriviaCatId) => {
    const cur = cats === 'all' ? [] : cats;
    const next = cur.includes(id) ? cur.filter((c) => c !== id) : [...cur, id];
    setCats(next.length ? next : 'all');
  };
  const inProgress = !!session && session.pos < session.order.length && session.pos > 0;
  const s = session ? scores(players, session.wins) : {};
  const lead = session ? leaders(players, session.wins) : [];
  const leadNames = lead.map((id) => players.find((p) => p.id === id)?.name).join(' & ');

  return (
    <HomeFrame
      mode="trivia"
      onMode={onMode}
      tagline="Guess out loud. Closest wins."
      mascot={{ id: 'trivia', ink: TRIVIA_CAT_BY_ID.science.ink }}
      bar={
        <button className="btn btn-primary press" onClick={onStart}>
          {inProgress ? 'New game' : 'Start'}
        </button>
      }
    >
      {inProgress && session && (
        <Resume
          title={`Question ${session.pos + 1}`}
          sub={lead.length ? `${leadNames} ${lead.length > 1 ? 'lead' : 'leads'} with ${s[lead[0]!]}` : 'No points yet'}
          progress={session.pos / session.order.length}
          onClick={onContinue}
        />
      )}

      <h2 className="label">
        Players <span>{players.length ? '' : 'optional'}</span>
      </h2>
      <PlayerList
        players={players}
        onAdd={onAddPlayer}
        onRemove={onRemovePlayer}
        badge={session ? (p) => <b className="player-score">{s[p.id] ?? 0}</b> : undefined}
      />

      <h2 className="label">Topics</h2>
      <div className="chips" role="group" aria-label="Topics">
        <button className="chip press" aria-pressed={cats === 'all'} onClick={() => setCats('all')}>
          All
        </button>
        {TRIVIA_CATEGORIES.map((c) => (
          <button
            key={c.id}
            className="chip press"
            style={{ '--c': c.ink } as CSSProperties}
            aria-pressed={cats !== 'all' && cats.includes(c.id)}
            onClick={() => toggle(c.id)}
          >
            <i className="dot" aria-hidden="true" />
            {c.name}
          </button>
        ))}
      </div>
    </HomeFrame>
  );
}

/* ── Play ────────────────────────────────────────────────── */

export function TriviaPlay({
  session,
  setSession,
  byId,
  players,
  prefer3d,
  markSeen,
  onExit,
  onNewGame,
}: {
  session: TriviaSession;
  setSession: (s: TriviaSession) => void;
  byId: ReadonlyMap<string, TriviaCard>;
  players: Player[];
  prefer3d: boolean;
  markSeen: (id: string) => void;
  onExit: () => void;
  onNewGame: () => void;
}) {
  const [anim, setAnim] = useState<{ t: Transition; dir: -1 | 1; tick: number }>({ t: 'init', dir: -1, tick: 0 });
  const act = (t: Transition, dir: -1 | 1 = -1) => setAnim((a) => ({ t, dir, tick: a.tick + 1 }));
  const id = session.order[session.pos];
  const card = id ? byId.get(id) : undefined;
  const done = !card;
  const revealed = session.revealed && !done;
  const winners = (id && session.wins[id]) || [];
  const s = scores(players, session.wins);
  const lead = leaders(players, session.wins);
  const sessionRef = useRef(session);
  sessionRef.current = session;

  useEffect(() => {
    if (id) markSeen(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const next = useCallback(
    (dir: -1 | 1 = -1) => {
      const cur = sessionRef.current;
      if (cur.pos >= cur.order.length) return;
      act('next', dir);
      setSession({ ...cur, pos: cur.pos + 1, revealed: false });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [setSession],
  );
  const reveal = useCallback(
    (v?: boolean) => {
      const cur = sessionRef.current;
      if (cur.pos >= cur.order.length) return;
      act('flip');
      setSession({ ...cur, revealed: v ?? !cur.revealed });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [setSession],
  );
  const win = (playerId: string) => id && setSession({ ...session, wins: toggleWinner(session.wins, id, playerId) });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el?.closest('input, textarea')) return;
      if ((e.key === ' ' || e.key === 'Enter') && el?.closest('button')) return;
      if (e.key === 'ArrowRight' || e.key === 'Enter') next(-1);
      else if (e.key === ' ' || e.key === 'f' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        reveal();
      } else if (/^[1-8]$/.test(e.key) && sessionRef.current.revealed) {
        const p = players[Number(e.key) - 1];
        if (p) win(p.id);
      } else if (e.key === 'Escape') onExit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const top: DeckItem | null = useMemo(() => {
    if (!card) return null;
    const cat = TRIVIA_CAT_BY_ID[card.cat];
    return {
      ...triviaDeckCard(card),
      front: <TriviaFront card={card} ink={cat.ink} catName={cat.name} />,
      back: <TriviaBack card={card} ink={cat.ink} />,
    };
  }, [card]);
  const pile = useMemo(
    () =>
      session.order
        .slice(session.pos + 1, session.pos + 5)
        .map((x) => byId.get(x))
        .filter((c): c is TriviaCard => !!c)
        .map(triviaDeckCard),
    [session.order, session.pos, byId],
  );

  const answer = card ? formatAnswer(card) : null;
  const label = card ? (revealed ? `Answer: ${answer?.value} ${answer?.unit ?? ''}` : card.q) : 'End of the game';
  const ranked = [...players].sort((a, b) => (s[b.id] ?? 0) - (s[a.id] ?? 0));

  return (
    <div className="play">
      <header className="play-head">
        <button className="icon-btn" onClick={onExit} aria-label="Back to trivia setup">
          <ChevronLeft />
        </button>
        <p className="where">
          Trivia
          <span>{done ? 'Final scores' : `${session.pos + 1} of ${session.order.length}`}</span>
        </p>
        <span />
      </header>

      <main className="stage">
        <Deck
          prefer3d={prefer3d}
          top={top}
          pile={pile}
          flipped={revealed}
          transition={anim.t}
          dir={anim.dir}
          tick={anim.tick}
          onSwipe={(d) => next(d)}
          onTap={() => reveal()}
          label={label}
          empty={
            <div className="end">
              <h2>{lead.length ? `${lead.map((x) => players.find((p) => p.id === x)?.name).join(' & ')} ${lead.length > 1 ? 'tie' : 'wins'}.` : 'That’s every question.'}</h2>
              {ranked.length > 0 && (
                <ol className="final">
                  {ranked.map((p) => (
                    <li key={p.id} data-lead={lead.includes(p.id)}>
                      <span>{p.name}</span>
                      <b>{s[p.id] ?? 0}</b>
                    </li>
                  ))}
                </ol>
              )}
              <button className="btn btn-primary press" onClick={onNewGame}>
                New game
              </button>
              <button className="btn btn-text press" onClick={onExit}>
                Back to setup
              </button>
            </div>
          }
        />
        <div className="sr-only" aria-live="polite">
          {label}
        </div>
      </main>

      <footer className="play-foot">
        {done ? null : !revealed ? (
          <div className="actions two">
            <button className="btn btn-quiet press" onClick={() => next(-1)}>
              Skip
            </button>
            <button className="btn btn-primary press" onClick={() => reveal(true)}>
              Reveal
            </button>
          </div>
        ) : (
          <>
            {players.length > 0 && (
              <div className="board" role="group" aria-label="Who was closest?">
                <p className="board-label">Who was closest?</p>
                <div className="board-names" data-count={players.length}>
                  {players.map((p) => {
                    const on = winners.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        className="board-name press"
                        aria-pressed={on}
                        data-lead={lead.includes(p.id)}
                        onClick={() => win(p.id)}
                      >
                        <span>{p.name}</span>
                        <b>{on ? '+1' : (s[p.id] ?? 0)}</b>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <button className="btn btn-primary press" onClick={() => next(-1)}>
              Next <ArrowRight />
            </button>
          </>
        )}
      </footer>
    </div>
  );
}
