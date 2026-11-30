import { useCallback, useEffect, useMemo, useState } from 'react';
import { Sheet } from './components/Controls';
import { CATEGORY_BY_ID } from './data/categories';
import { ALL_CARDS } from './data/cards';
import { CATEGORY_IDS, type CategoryId } from './data/schema';
import { HOT_SEAT_BY_ID, HOT_SEAT_CARDS } from './data/hotseat/cards';
import { ALL_TRIVIA } from './data/trivia/cards';
import type { TriviaCatId } from './data/trivia/schema';
import {
  DEFAULT_HOT_SEAT_SETTINGS,
  type HotSeatGame,
  type HotSeatSettings,
  cleanHotSeat,
  cleanHotSeatSettings,
  startHotSeat,
} from './lib/hotseat';
import { newSeed } from './lib/random';
import { type Session, isDone, startSession } from './lib/session';
import {
  DEFAULT_PREFS,
  type TonightConfig,
  cleanPrefs,
  cleanSession,
  cleanTonight,
  usePersistent,
  useRoute,
  useSeen,
} from './lib/store';
import { type Player, type TriviaSession, addPlayer, buildTriviaDeck, removePlayer } from './lib/trivia';
import { Home, type Mode } from './screens/Home';
import { HotSeatHome, HotSeatPlay } from './screens/HotSeat';
import { Play } from './screens/Play';
import { Tonight } from './screens/Tonight';
import { TriviaHome, TriviaPlay } from './screens/Trivia';

const BY_ID = new Map(ALL_CARDS.map((c) => [c.id, c]));
const TRIVIA_BY_ID = new Map(ALL_TRIVIA.map((c) => [c.id, c]));

function titleFor(key: string) {
  if (key === 'all') return 'Shuffle all';
  if (key === 'tonight') return 'Tonight';
  const id = key.replace(/^cat:/, '') as CategoryId;
  return CATEGORY_BY_ID[id]?.name ?? 'linger';
}

function cleanSessions(raw: Record<string, Session>) {
  const out: Record<string, Session> = {};
  if (raw && typeof raw === 'object') {
    for (const [k, s] of Object.entries(raw)) {
      const c = cleanSession(s, BY_ID);
      if (c) out[k] = c;
    }
  }
  return out;
}

function cleanTrivia(raw: TriviaSession | null): TriviaSession | null {
  if (!raw || !Array.isArray(raw.order)) return null;
  const order = raw.order.filter((id) => TRIVIA_BY_ID.has(id));
  if (!order.length) return null;
  return { ...raw, order, pos: Math.min(raw.pos ?? 0, order.length), wins: raw.wins ?? {}, revealed: !!raw.revealed };
}

export function App() {
  const [route, go] = useRoute();
  const [prefs, setPrefs] = usePersistent('prefs', DEFAULT_PREFS, cleanPrefs);
  const [sessions, setSessions] = usePersistent<Record<string, Session>>('sessions', {}, cleanSessions);
  const [currentKey, setCurrentKey] = usePersistent<string | null>('current', null);
  const [tonight, setTonight] = usePersistent<TonightConfig | null>('tonight', null, cleanTonight);
  const [playedOnce, setPlayedOnce] = usePersistent('played', false);
  const seen = useSeen();

  const [players, setPlayers] = usePersistent<Player[]>('players', [], (r) => (Array.isArray(r) ? r : []));
  const [trivia, setTrivia] = usePersistent<TriviaSession | null>('trivia', null, cleanTrivia);
  const [triviaCats, setTriviaCats] = usePersistent<TriviaCatId[] | 'all'>('trivia-cats', 'all');
  const triviaSeen = useSeen('trivia-seen');
  const [hotSeat, setHotSeat] = usePersistent<HotSeatGame | null>('hotseat', null, (r) => cleanHotSeat(r, HOT_SEAT_BY_ID));
  const [hotSettings, setHotSettings] = usePersistent<HotSeatSettings>(
    'hotseat-settings',
    DEFAULT_HOT_SEAT_SETTINGS,
    cleanHotSeatSettings,
  );
  const hotSeen = useSeen('hotseat-seen');
  const [help, setHelp] = useState(false);

  // warm up the 3D deck while people are still picking, so the first deal is instant
  useEffect(() => {
    if (!prefs.three) return;
    const warm = () => import('./three/DeckScene').catch(() => undefined);
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    if (ric) ric(warm);
    else setTimeout(warm, 1200);
  }, [prefs.three]);

  const current = currentKey ? sessions[currentKey] : undefined;
  const setCurrent = useCallback(
    (s: Session) => setSessions((all) => ({ ...all, [s.key]: s })),
    [setSessions],
  );

  const start = useCallback(
    (key: string, cats: CategoryId[] | 'all', opts: { limit?: number; depth?: Prefs['depth'] } = {}) => {
      const s = startSession(ALL_CARDS, {
        key,
        filters: { cats, types: prefs.types, scopes: prefs.scopes, depth: opts.depth ?? prefs.depth },
        seed: newSeed(),
        limit: opts.limit,
        seen: seen.seen,
        intro: !playedOnce,
      });
      setSessions((all) => ({ ...all, [key]: s }));
      setCurrentKey(key);
      go('/play');
    },
    [prefs, seen.seen, playedOnce, setSessions, setCurrentKey, go],
  );

  const startTrivia = useCallback(() => {
    const seed = newSeed();
    setTrivia({
      cats: triviaCats,
      seed,
      order: buildTriviaDeck(ALL_TRIVIA, triviaCats, seed, triviaSeen.seen),
      pos: 0,
      revealed: false,
      wins: {},
    });
    go('/trivia/play');
  }, [triviaCats, triviaSeen.seen, setTrivia, go]);

  const startHot = useCallback(() => {
    if (players.length < 2) return;
    setHotSeat(startHotSeat(HOT_SEAT_CARDS, players, { ...hotSettings, seed: newSeed(), seen: hotSeen.seen }));
    go('/hotseat/play');
  }, [players, hotSettings, hotSeen.seen, setHotSeat, go]);

  // deep links: #/deck/friends starts that deck
  useEffect(() => {
    const m = route.match(/^\/deck\/([a-z]+)$/);
    if (!m) return;
    const id = m[1] as CategoryId;
    if (id === ('all' as string)) start('all', 'all');
    else if (CATEGORY_IDS.includes(id)) start(`cat:${id}`, [id]);
    else go('/', { replace: true });
  }, [route, start, go]);

  // land on a screen that can't render? go home
  useEffect(() => {
    if (route === '/play' && !current) go('/', { replace: true });
    if (route === '/trivia/play' && !trivia) go('/trivia', { replace: true });
    if (route === '/hotseat/play' && !hotSeat) go('/hotseat', { replace: true });
  }, [route, current, trivia, hotSeat, go]);

  const tonightSession = sessions.tonight;
  const tonightSummary = useMemo(() => {
    if (!tonightSession || !tonight) return null;
    const total = tonightSession.order.length;
    return {
      label: tonight.cats.map((c) => CATEGORY_BY_ID[c].name).join(' · '),
      progress: total ? tonightSession.pos / total : 0,
      done: isDone(tonightSession),
    };
  }, [tonightSession, tonight]);

  const onMode = (m: Mode) => go(m === 'trivia' ? '/trivia' : m === 'hotseat' ? '/hotseat' : '/');

  let screen: React.ReactNode = null;
  if (route === '/play' && current) {
    screen = (
      <Play
        key={current.key + current.seed}
        title={titleFor(current.key)}
        session={current}
        setSession={setCurrent}
        cards={ALL_CARDS}
        byId={BY_ID}
        prefs={prefs}
        setPrefs={setPrefs}
        seen={seen.seen}
        markSeen={seen.mark}
        onIntroSeen={() => setPlayedOnce(true)}
        onExit={() => go('/')}
        onReshuffle={() =>
          current.key === 'tonight' && tonight
            ? start('tonight', tonight.cats, { limit: tonight.length, depth: 'ramp' })
            : start(current.key, current.filters.cats)
        }
      />
    );
  } else if (route === '/tonight') {
    screen = (
      <Tonight
        cards={ALL_CARDS}
        prefs={prefs}
        initial={tonight}
        onBack={() => go('/')}
        onDeal={(cfg) => {
          setTonight(cfg);
          start('tonight', cfg.cats, { limit: cfg.length, depth: 'ramp' });
        }}
      />
    );
  } else if (route === '/hotseat/play' && hotSeat) {
    screen = (
      <HotSeatPlay
        key={hotSeat.seed}
        game={hotSeat}
        setGame={setHotSeat}
        byId={HOT_SEAT_BY_ID}
        players={players}
        prefer3d={prefs.three}
        markSeen={hotSeen.mark}
        onExit={() => go('/hotseat')}
      />
    );
  } else if (route === '/hotseat') {
    screen = (
      <HotSeatHome
        players={players}
        onAddPlayer={(name) => setPlayers((ps) => addPlayer(ps, name, newSeed()))}
        onRemovePlayer={(id) => setPlayers((ps) => removePlayer(ps, id))}
        settings={hotSettings}
        setSettings={setHotSettings}
        game={hotSeat}
        onStart={startHot}
        onContinue={() => go('/hotseat/play')}
        onMode={onMode}
        onHelp={() => setHelp(true)}
      />
    );
  } else if (route === '/trivia/play' && trivia) {
    screen = (
      <TriviaPlay
        key={trivia.seed}
        session={trivia}
        setSession={setTrivia}
        byId={TRIVIA_BY_ID}
        players={players}
        prefer3d={prefs.three}
        markSeen={triviaSeen.mark}
        onExit={() => go('/trivia')}
        onNewGame={startTrivia}
      />
    );
  } else if (route === '/trivia') {
    screen = (
      <TriviaHome
        cards={ALL_TRIVIA}
        players={players}
        onAddPlayer={(name) => setPlayers((ps) => addPlayer(ps, name, newSeed()))}
        onRemovePlayer={(id) => setPlayers((ps) => removePlayer(ps, id))}
        cats={triviaCats}
        setCats={setTriviaCats}
        session={trivia}
        onStart={startTrivia}
        onContinue={() => go('/trivia/play')}
        onMode={onMode}
        onHelp={() => setHelp(true)}
      />
    );
  } else {
    screen = (
      <Home
        cards={ALL_CARDS}
        prefs={prefs}
        setPrefs={setPrefs}
        onStart={(cat) => (cat === 'all' ? start('all', 'all') : start(`cat:${cat}`, [cat]))}
        tonight={tonightSummary}
        onTonight={() => {
          setCurrentKey('tonight');
          go('/play');
        }}
        onBuildTonight={() => go('/tonight')}
        onMode={onMode}
        onHelp={() => setHelp(true)}
        playedOnce={playedOnce}
      />
    );
  }

  return (
    <>
      {screen}
      <Sheet open={help} onClose={() => setHelp(false)} title="How to play">
        <h2>How to play</h2>
        <div className="help">
          <h3>Conversation</h3>
          <ol>
            <li>Pick a deck. Pass one phone around.</li>
            <li>Whoever holds it reads the card out loud and answers.</li>
            <li>Tap the card for a follow-up. Swipe for the next one.</li>
            <li>Pass if you must — you owe one, and it comes back.</li>
            <li>Turn the depth dial as the night goes on.</li>
          </ol>
          <h3>Hot Seat</h3>
          <ol>
            <li>One person sits in the hot seat. Someone reads each card to them.</li>
            <li>One pass per turn. You get a different question instead.</li>
            <li>The room asks the last question. Then the seat moves on.</li>
          </ol>
          <h3>Trivia</h3>
          <ol>
            <li>The host reads the question. Everyone guesses out loud.</li>
            <li>Tap Reveal. Tap whoever was closest — that’s a point.</li>
          </ol>
          <p className="small">
            Nothing leaves this device. {seen.count} cards played here.{' '}
            {seen.count > 0 && (
              <button className="link-btn" onClick={seen.reset}>
                Forget them
              </button>
            )}
          </p>
        </div>
      </Sheet>
    </>
  );
}

type Prefs = typeof DEFAULT_PREFS;
