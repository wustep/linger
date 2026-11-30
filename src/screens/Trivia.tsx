import { type CSSProperties, type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Deck, type DeckItem } from '../components/Deck';
import { TriviaBack, TriviaFront } from '../components/Faces';
import { ArrowRight, Check, ChevronLeft, Close } from '../components/Icons';
import { TRIVIA_CATEGORIES, TRIVIA_CAT_BY_ID } from '../data/trivia/cats';
import type { TriviaCard, TriviaCatId } from '../data/trivia/schema';
import { formatAnswer, leaders, MAX_PLAYERS, type Player, scores, type TriviaSession, toggleWinner } from '../lib/trivia';
import { triviaDeckCard } from '../lib/visual';
import type { Transition } from '../three/DeckScene';
import { HomeHeader, type Mode } from './Home';

/* ── Setup ───────────────────────────────────────────────── */

export function TriviaHome({
  cards,
  players,
  onAddPlayer,
  onRemovePlayer,
  cats,
  setCats,
  session,
  onStart,
  onContinue,
  onMode,
  onHelp,
}: {
  cards: readonly TriviaCard[];
  players: Player[];
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  cats: TriviaCatId[] | 'all';
  setCats: (c: TriviaCatId[] | 'all') => void;
  session: TriviaSession | null;
  onStart: () => void;
  onContinue: () => void;
  onMode: (m: Mode) => void;
  onHelp: () => void;
}) {
  const [name, setName] = useState('');
  const counts = useMemo(() => {
    const m = new Map<TriviaCatId, number>();
    for (const c of cards) m.set(c.cat, (m.get(c.cat) ?? 0) + 1);
    return m;
  }, [cards]);
  const total = cats === 'all' ? cards.length : cats.reduce((n, c) => n + (counts.get(c) ?? 0), 0);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onAddPlayer(name);
    setName('');
  };
  const toggle = (id: TriviaCatId) => {
    const cur = cats === 'all' ? [] : cats;
    const next = cur.includes(id) ? cur.filter((c) => c !== id) : [...cur, id];
    setCats(next.length ? next : 'all');
  };
  const inProgress = session && session.pos < session.order.length && session.pos > 0;
  const s = session ? scores(players, session.wins) : {};
  const lead = session ? leaders(players, session.wins) : [];

  return (
    <div className="home home-trivia">
      <HomeHeader mode="trivia" onMode={onMode} onHelp={onHelp} />
      <p className="tagline">Numbers you think you know. Guess out loud — closest wins.</p>

      {inProgress && (
        <button className="tonight press" onClick={onContinue}>
          <div>
            <span className="eyebrow">Game in progress</span>
            <h2>Question {session.pos + 1}</h2>
            <p>
              {lead.length
                ? `${lead.map((id) => players.find((p) => p.id === id)?.name).join(' & ')} ${lead.length > 1 ? 'lead' : 'leads'} with ${s[lead[0]!]}`
                : 'No points yet.'}
            </p>
          </div>
          <span className="go" aria-hidden="true">
            <ArrowRight />
          </span>
        </button>
      )}

      <div className="section-head">
        <span className="eyebrow">Players</span>
        <span className="eyebrow">{players.length ? `${players.length} of ${MAX_PLAYERS}` : 'optional'}</span>
      </div>
      <div className="players">
        {players.map((p) => (
          <span key={p.id} className="player-chip">
            {p.name}
            {session && <b className="player-score">{s[p.id] ?? 0}</b>}
            <button className="player-x press" onClick={() => onRemovePlayer(p.id)} aria-label={`Remove ${p.name}`}>
              <Close width={14} height={14} />
            </button>
          </span>
        ))}
        {players.length < MAX_PLAYERS && (
          <form className="add-player" onSubmit={submit}>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={players.length ? 'Add another' : 'Add a name'}
              aria-label="Player name"
              maxLength={16}
              enterKeyHint="done"
              autoCapitalize="words"
              autoComplete="off"
            />
            <button className="btn btn-ghost press" type="submit" disabled={!name.trim()}>
              Add
            </button>
          </form>
        )}
      </div>

      <div className="section-head">
        <span className="eyebrow">Topics</span>
        <button className="eyebrow link-btn" onClick={() => setCats('all')} aria-pressed={cats === 'all'}>
          {cats === 'all' ? 'All topics' : 'Use all'}
        </button>
      </div>
      <div className="decks trivia-decks">
        {TRIVIA_CATEGORIES.map((c) => {
          const on = cats === 'all' || cats.includes(c.id);
          return (
            <button
              key={c.id}
              className="deck press"
              style={{ '--c': c.ink } as CSSProperties}
              aria-pressed={cats !== 'all' && on}
              data-dim={cats !== 'all' && !on}
              onClick={() => toggle(c.id)}
            >
              <div className="deck-name">{c.name}</div>
              <div className="deck-foot">
                <span>{counts.get(c.id) ?? 0}</span>
                {cats !== 'all' && (
                  <span className="tick" aria-hidden="true">
                    {on && <Check width={16} height={16} />}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="tray-spacer short" />
      <div className="tray">
        <div className="tray-inner">
          <button className="btn btn-ember press" onClick={onStart}>
            {inProgress ? 'New game' : 'Start trivia'} · {total} questions
          </button>
        </div>
      </div>
    </div>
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
      back: <TriviaBack card={card} ink={cat.ink} catName={cat.name} />,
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
    <div className="play trivia-play">
      <header className="play-head">
        <button className="icon-btn press" onClick={onExit} aria-label="Back to trivia setup">
          <ChevronLeft />
        </button>
        <div className="play-title">
          <strong>Trivia</strong>
          <span>{done ? 'Final scores' : `Question ${session.pos + 1} of ${session.order.length}`}</span>
        </div>
        <span />
      </header>

      {players.length > 0 && (
        <div className="scores" aria-label="Scores">
          {players.map((p) => (
            <span key={p.id} className="score" data-lead={lead.includes(p.id)}>
              {p.name}
              <b>{s[p.id] ?? 0}</b>
            </span>
          ))}
        </div>
      )}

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
                    <li key={p.id}>
                      <span>{p.name}</span>
                      <b>{s[p.id] ?? 0}</b>
                    </li>
                  ))}
                </ol>
              )}
              <button className="btn btn-ember press" onClick={onNewGame}>
                New game
              </button>
              <button className="btn btn-ghost press" onClick={onExit}>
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
          <div className="actions trivia-actions">
            <button className="btn btn-ghost press" onClick={() => next(-1)}>
              Skip
            </button>
            <button className="btn btn-primary press" onClick={() => reveal(true)}>
              Reveal
            </button>
          </div>
        ) : (
          <div className="who">
            <div className="who-head">
              <span className="eyebrow">{players.length ? 'Who won?' : 'Answer'}</span>
              {players.length > 0 && <span className="eyebrow">tap two for a tie</span>}
            </div>
            {players.length ? (
              <div className="who-names" data-count={players.length}>
                {players.map((p) => {
                  const on = winners.includes(p.id);
                  return (
                    <button key={p.id} className="who-name press" aria-pressed={on} onClick={() => win(p.id)}>
                      <span>{p.name}</span>
                      <b>{on ? '+1' : (s[p.id] ?? 0)}</b>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="who-empty">
                {answer?.value} {answer?.unit} — add players on the setup screen to keep score.
              </p>
            )}
            <button className="btn btn-primary press" onClick={() => next(-1)}>
              {winners.length || !players.length ? 'Next question' : 'No one · next'} <ArrowRight />
            </button>
          </div>
        )}
      </footer>
    </div>
  );
}
