import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DepthDial, Segmented } from '../components/Controls';
import { Deck, type DeckItem } from '../components/Deck';
import { HotBack, HotFront, RoomBack, RoomFront, SeatBack, SeatFront } from '../components/Faces';
import { ArrowRight, ChevronLeft, Undo } from '../components/Icons';
import { PlayerList } from '../components/Players';
import type { HotSeatCard } from '../data/hotseat/schema';
import {
  type HotSeatGame,
  type HotSeatSettings,
  ROOM,
  TURN_LENGTHS,
  advance,
  canPass,
  chooseSeat,
  currentCard,
  isLastCard,
  nextUp,
  passCard,
  retreat,
  roundOf,
} from '../lib/hotseat';
import type { Player } from '../lib/trivia';
import { hotDeckCard, roomDeckCard, seatDeckCard } from '../lib/visual';
import type { DeckCard, Transition } from '../three/DeckScene';
import { HomeHeader, type Mode } from './Home';

const nameIn = (players: readonly Player[], id: string) => players.find((p) => p.id === id)?.name ?? 'You';

/* ── Setup ───────────────────────────────────────────────── */

export function HotSeatHome({
  players,
  onAddPlayer,
  onRemovePlayer,
  settings,
  setSettings,
  game,
  onStart,
  onContinue,
  onMode,
  onHelp,
}: {
  players: Player[];
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  settings: HotSeatSettings;
  setSettings: (s: HotSeatSettings) => void;
  game: HotSeatGame | null;
  onStart: () => void;
  onContinue: () => void;
  onMode: (m: Mode) => void;
  onHelp: () => void;
}) {
  const ready = players.length >= 2;
  const inProgress = !!game && (game.n > 1 || game.turn.pos >= 0);

  return (
    <div className="home home-hotseat">
      <HomeHeader mode="hotseat" onMode={onMode} onHelp={onHelp} />
      <p className="tagline">One person in the seat. Everyone else asks.</p>

      {inProgress && game && (
        <button className="tonight press" onClick={onContinue}>
          <div>
            <span className="eyebrow">Game in progress</span>
            <h2>
              Round {roundOf(players, game.sat)} · {nameIn(players, game.turn.player)}
            </h2>
            <p>Pick up where you left off.</p>
          </div>
          <span className="go" aria-hidden="true">
            <ArrowRight />
          </span>
        </button>
      )}

      <div className="section-head">
        <span className="eyebrow">Who’s playing</span>
        <span className="eyebrow">{ready ? `${players.length} players` : 'two or more'}</span>
      </div>
      <PlayerList players={players} onAdd={onAddPlayer} onRemove={onRemovePlayer} />

      <div className="section-head">
        <span className="eyebrow">How it works</span>
      </div>
      <ol className="how">
        <li>Someone reads each card to the person in the seat.</li>
        <li>One pass per turn. You get a new question instead.</li>
        <li>The room asks the last one. Then the seat moves on.</li>
      </ol>

      <div className="hs-settings">
        <div className="tray-row">
          <div className="tray-label">
            <span className="eyebrow">Questions each turn</span>
          </div>
          <Segmented
            label="Questions each turn"
            value={settings.length}
            onChange={(length) => setSettings({ ...settings, length })}
            options={TURN_LENGTHS.map((n) => ({ value: n, label: String(n) }))}
          />
        </div>
        <div className="tray-row">
          <div className="tray-label">
            <span className="eyebrow">Depth</span>
            <span className="eyebrow tray-note">{settings.depth === 'ramp' ? 'each turn ends deep' : ''}</span>
          </div>
          <DepthDial value={settings.depth} onChange={(depth) => setSettings({ ...settings, depth })} />
        </div>
      </div>

      <div className="tray-spacer short" />
      <div className="tray">
        <div className="tray-inner">
          <button className="btn btn-ember press" onClick={onStart} disabled={!ready}>
            {!ready ? 'Add two names to start' : inProgress ? 'New game' : 'Start hot seat'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Play ────────────────────────────────────────────────── */

export function HotSeatPlay({
  game,
  setGame,
  byId,
  players,
  prefer3d,
  markSeen,
  onExit,
}: {
  game: HotSeatGame;
  setGame: (g: HotSeatGame) => void;
  byId: ReadonlyMap<string, HotSeatCard>;
  players: Player[];
  prefer3d: boolean;
  markSeen: (id: string) => void;
  onExit: () => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const [anim, setAnim] = useState<{ t: Transition; dir: -1 | 1; tick: number }>({ t: 'init', dir: -1, tick: 0 });
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef(0);
  const gameRef = useRef(game);
  gameRef.current = game;

  const { turn, n } = game;
  const name = nameIn(players, turn.player);
  const onSeat = turn.pos < 0;
  const cur = currentCard(game);
  const isRoom = cur === ROOM;
  const card = cur && !isRoom ? byId.get(cur) : undefined;
  const step = turn.pos + 1;
  const of = turn.cards.length;
  const round = roundOf(players, game.sat);
  const minSat = players.length ? Math.min(...players.map((p) => game.sat[p.id] ?? 0)) : 0;

  const act = (t: Transition, dir: -1 | 1 = -1) => setAnim((a) => ({ t, dir, tick: a.tick + 1 }));
  const say = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 1800);
  }, []);

  const next = useCallback(
    (dir: -1 | 1 = -1) => {
      act('next', dir);
      setFlipped(false);
      setGame(advance(gameRef.current, byId, players));
    },
    [setGame, byId, players],
  );
  const back = useCallback(() => {
    if (gameRef.current.turn.pos < 0) return;
    act('back');
    setFlipped(false);
    setGame(retreat(gameRef.current));
  }, [setGame]);
  const pass = useCallback(() => {
    const g = gameRef.current;
    if (!canPass(g)) return;
    if (currentCard(g) === ROOM) {
      say('Pass used. Room, ask something else.');
    } else {
      act('pass');
      setFlipped(false);
      say('Passed. Here’s a different one.');
    }
    setGame(passCard(g, byId));
  }, [setGame, byId, say]);
  const flip = useCallback(() => {
    act('flip');
    setFlipped((f) => !f);
  }, []);

  // the person in the seat left the game: hand the seat to whoever's next
  useEffect(() => {
    if (onSeat && players.length && !players.some((p) => p.id === turn.player)) {
      const who = nextUp(players, game.sat, turn.player);
      if (who) setGame(chooseSeat(game, who));
    }
  }, [onSeat, players, turn.player, game, setGame]);

  useEffect(() => {
    if (card) markSeen(card.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card?.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el?.closest('input, textarea')) return;
      if ((e.key === ' ' || e.key === 'Enter') && el?.closest('button')) return;
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        next(-1);
      } else if (e.key === 'ArrowLeft') back();
      else if (e.key === 'f' || e.key === 'ArrowUp' || e.key === 'ArrowDown') flip();
      else if (e.key === 'p') pass();
      else if (e.key === 'Escape') onExit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, back, flip, pass, onExit]);

  const top: DeckItem | null = useMemo(() => {
    if (onSeat) {
      return {
        ...seatDeckCard(n),
        front: <SeatFront name={name} length={of} round={round} />,
        back: <SeatBack name={name} />,
      };
    }
    if (isRoom) return { ...roomDeckCard(n), front: <RoomFront name={name} step={step} of={of} />, back: <RoomBack n={n} /> };
    if (!card) return null;
    return {
      ...hotDeckCard(card),
      front: <HotFront card={card} name={name} step={step} of={of} />,
      back: <HotBack card={card} />,
    };
  }, [onSeat, isRoom, card, n, name, of, round, step]);

  const pile = useMemo(() => {
    const upcoming: DeckCard[] = turn.cards
      .slice(turn.pos + 1)
      .map((id) => (id === ROOM ? roomDeckCard(n) : byId.get(id)))
      .filter((c): c is DeckCard | HotSeatCard => !!c)
      .map((c) => ('kind' in c ? hotDeckCard(c) : c));
    return [...upcoming, seatDeckCard(n + 1)].slice(0, 4);
  }, [turn.cards, turn.pos, n, byId]);

  const label = onSeat
    ? `${name} is in the seat`
    : isRoom
      ? `From the room: anyone asks ${name} one question`
      : card?.kind === 'ask'
        ? card.text
        : card
          ? `Lightning round: ${card.items.join(', ')}`
          : '';

  return (
    <div className="play hotseat-play">
      <header className="play-head">
        <button className="icon-btn press" onClick={onExit} aria-label="Back to hot seat setup">
          <ChevronLeft />
        </button>
        <div className="play-title">
          <strong>Hot Seat</strong>
          <span>{onSeat ? `Round ${round}` : `${name} · ${step} of ${of}`}</span>
        </div>
        <span />
      </header>

      <main className="stage">
        <Deck
          prefer3d={prefer3d}
          top={top}
          pile={pile}
          flipped={flipped}
          transition={anim.t}
          dir={anim.dir}
          tick={anim.tick}
          onSwipe={(d) => next(d)}
          onTap={flip}
          label={label}
        />
        <div className="sr-only" aria-live="polite">
          {label}
        </div>
        <div className="toast" data-show={!!toast} role="status">
          {toast}
        </div>
      </main>

      <footer className="play-foot">
        {onSeat ? (
          <div className="who">
            <div className="who-head">
              <span className="eyebrow">Who’s in the seat?</span>
              {players.length > 2 && <span className="eyebrow">tap to change</span>}
            </div>
            <div className="seat-names">
              {players.map((p) => (
                <button
                  key={p.id}
                  className="seat-pick press"
                  aria-pressed={p.id === turn.player}
                  data-done={(game.sat[p.id] ?? 0) > minSat}
                  onClick={() => setGame(chooseSeat(game, p.id))}
                >
                  {p.name}
                </button>
              ))}
            </div>
            <button className="btn btn-ember press" onClick={() => next(-1)}>
              <span className="btn-label">{name}, take the seat</span> <ArrowRight />
            </button>
          </div>
        ) : (
          <div className="actions">
            <button className="btn btn-ghost round press" onClick={back} aria-label="Previous card">
              <Undo />
            </button>
            <button className="btn btn-ghost press" onClick={pass} disabled={!canPass(game)}>
              {turn.passed ? 'Passed' : 'Pass'}
              {!turn.passed && (
                <span className="owed-count" aria-label="1 pass left">
                  1
                </span>
              )}
            </button>
            <button className="btn btn-primary press" onClick={() => next(-1)}>
              {isLastCard(game) ? 'Next person' : 'Next'} <ArrowRight />
            </button>
          </div>
        )}
        <div className="keys" aria-hidden="true">
          <span>
            <kbd>→</kbd>next
          </span>
          <span>
            <kbd>←</kbd>back
          </span>
          <span>
            <kbd>F</kbd>flip
          </span>
          <span>
            <kbd>P</kbd>pass
          </span>
        </div>
      </footer>
    </div>
  );
}
