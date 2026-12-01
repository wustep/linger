import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Deck, type DeckItem } from '../components/Deck';
import { CardBack, CardFront, IntroBack, IntroFront } from '../components/Faces';
import { ArrowRight, ChevronLeft, Shuffle, Sliders, Undo } from '../components/Icons';
import { DeckOptions, OptionsSheet, isTuned } from '../components/Options';
import type { Card } from '../data/schema';
import type { DepthSetting, Filters } from '../lib/deck';
import { cardToString } from '../lib/phrasing';
import { newSeed } from '../lib/random';
import { INTRO_ID, type Session, back, currentId, isDone, next, pass, redeal } from '../lib/session';
import type { Prefs } from '../lib/store';
import { INTRO_DECK_CARD, convDeckCard } from '../lib/visual';
import type { Transition } from '../three/DeckScene';

const PILE = 4;

interface Props {
  title: string;
  session: Session;
  setSession: (s: Session) => void;
  cards: readonly Card[];
  byId: ReadonlyMap<string, Card>;
  prefs: Prefs;
  setPrefs: (p: Prefs) => void;
  seen: ReadonlySet<string>;
  markSeen: (id: string) => void;
  onIntroSeen: () => void;
  onExit: () => void;
  onReshuffle: () => void;
}

export function Play(p: Props) {
  const { session, setSession, byId, prefs, setPrefs } = p;
  const [flipped, setFlipped] = useState(false);
  const [anim, setAnim] = useState<{ t: Transition; dir: -1 | 1; tick: number }>({ t: 'init', dir: -1, tick: 0 });
  const [sheet, setSheet] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const lastDir = useRef<-1 | 1>(-1);
  const toastTimer = useRef(0);

  const id = currentId(session);
  const card = id && id !== INTRO_ID ? byId.get(id) : undefined;
  const isIntro = id === INTRO_ID;
  const done = isDone(session);

  const act = (t: Transition, dir: -1 | 1 = lastDir.current) =>
    setAnim((a) => ({ t, dir, tick: a.tick + 1 }));

  const say = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 1800);
  }, []);

  /* ── actions ── */
  const goNext = useCallback(
    (dir: -1 | 1 = -1) => {
      if (done) return;
      lastDir.current = dir;
      act('next', dir);
      setFlipped(false);
      setSession(next(session));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [session, done],
  );
  const goBack = useCallback(() => {
    if (session.pos === 0) return;
    act('back', lastDir.current);
    setFlipped(false);
    setSession(back(session));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);
  const goPass = useCallback(() => {
    if (done || isIntro) return goNext(-1);
    act('pass');
    setFlipped(false);
    setSession(pass(session));
    say('Passed. You owe one.');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, done, isIntro, goNext, say]);
  const flip = useCallback(() => {
    if (done) return;
    act('flip');
    setFlipped((f) => !f);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const changeFilters = (patch: Partial<Prefs>) => {
    const nextPrefs = { ...prefs, ...patch };
    setPrefs(nextPrefs);
    if (patch.prob !== undefined && Object.keys(patch).length === 1) return; // phrasing only
    const filters: Filters = {
      ...session.filters,
      types: nextPrefs.types,
      scopes: nextPrefs.scopes,
      depth: nextPrefs.depth,
    };
    act('redeal');
    setFlipped(false);
    setSession(redeal(p.cards, session, filters, { seed: newSeed(), seen: p.seen }));
  };
  const setDepth = (depth: DepthSetting) => {
    if (depth === session.filters.depth) return;
    changeFilters({ depth });
  };

  /* ── bookkeeping ── */
  useEffect(() => {
    if (!id) return;
    if (id === INTRO_ID) p.onIntroSeen();
    else p.markSeen(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (sheet || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el?.closest('input, textarea')) return;
      // a focused button owns Space and Enter; arrows always drive the deck
      if ((e.key === ' ' || e.key === 'Enter') && el?.closest('button')) return;
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        goNext(-1);
      } else if (e.key === 'ArrowLeft') goBack();
      else if (e.key === 'f' || e.key === 'ArrowUp' || e.key === 'ArrowDown') flip();
      else if (e.key === 'p') goPass();
      else if (e.key === 'Escape') p.onExit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goBack, goPass, flip, sheet, p]);

  /* ── what the deck shows ── */
  const owed = !!id && session.owed.includes(id);
  const onProb = useCallback((v: boolean) => setPrefs({ ...prefs, prob: v }), [prefs, setPrefs]);

  const top: DeckItem | null = useMemo(() => {
    if (isIntro) return { ...INTRO_DECK_CARD, front: <IntroFront />, back: <IntroBack /> };
    if (!card) return null;
    return {
      ...convDeckCard(card),
      front: <CardFront card={card} prob={prefs.prob} onProb={onProb} owed={owed} />,
      back: <CardBack card={card} />,
    };
  }, [card, isIntro, prefs.prob, onProb, owed]);

  const pile = useMemo(
    () =>
      session.order
        .slice(session.pos + 1, session.pos + 1 + PILE)
        .map((pid) => (pid === INTRO_ID ? INTRO_DECK_CARD : byId.get(pid)))
        .filter((c): c is Card => !!c && 'cats' in c)
        .map(convDeckCard),
    [session.order, session.pos, byId],
  );

  const total = session.order.filter((x) => x !== INTRO_ID).length;
  const played = session.order.slice(0, session.pos).filter((x) => x !== INTRO_ID).length;
  const owedCount = session.owed.length;
  const deeper: DepthSetting | null =
    session.filters.depth === 'light' ? 'medium' : session.filters.depth === 'medium' ? 'deep' : null;

  const label = card ? cardToString(card, prefs.prob) : isIntro ? 'How to play' : 'End of the deck';
  // the sheet shows this deck's depth: tonight's deck ramps whatever the home setting says
  const tuning: Prefs = { ...prefs, depth: session.filters.depth };

  return (
    <div className="play">
      <header className="play-head">
        <button className="icon-btn" onClick={p.onExit} aria-label="Back to decks">
          <ChevronLeft />
        </button>
        <p className="where">
          {p.title}
          {!isIntro && <span>{done ? 'Done' : `${played + 1} of ${total}`}</span>}
        </p>
        <button className="icon-btn" onClick={() => setSheet(true)} aria-label="Options" data-dot={isTuned(tuning)}>
          <Sliders />
        </button>
      </header>

      <main className="stage">
        <Deck
          prefer3d={prefs.three}
          top={top}
          pile={pile}
          flipped={flipped}
          transition={anim.t}
          dir={anim.dir}
          tick={anim.tick}
          onSwipe={(d) => goNext(d)}
          onTap={flip}
          label={label}
          empty={
            <div className="end">
              <h2>That’s the deck.</h2>
              <p>
                {owedCount
                  ? `${owedCount} still owed. Pay up next time.`
                  : `${total} cards. Nicely done.`}
              </p>
              {deeper && (
                <button className="btn btn-primary press" onClick={() => setDepth(deeper)}>
                  Go deeper
                </button>
              )}
              <button className={`btn press ${deeper ? 'btn-quiet' : 'btn-primary'}`} onClick={p.onReshuffle}>
                Shuffle again
              </button>
              <button className="btn btn-text press" onClick={p.onExit}>
                Pick another deck
              </button>
            </div>
          }
        />
        <div className="sr-only" aria-live="polite">
          {label}
        </div>
        <div className="toast" data-show={!!toast} role="status">
          {toast}
        </div>
      </main>

      <footer className="play-foot">
        {!done && (
          <div className="actions">
            <button className="icon-btn" onClick={goBack} disabled={session.pos === 0} aria-label="Previous card">
              <Undo />
            </button>
            <button className="btn btn-quiet press" onClick={goPass}>
              Pass
              {owedCount > 0 && (
                <span className="count" aria-label={`${owedCount} owed`}>
                  {owedCount}
                </span>
              )}
            </button>
            <button className="btn btn-primary press" onClick={() => goNext(-1)}>
              Next <ArrowRight />
            </button>
          </div>
        )}
      </footer>

      <OptionsSheet
        open={sheet}
        onClose={() => setSheet(false)}
        prob={prefs.types.includes('predict') ? { on: prefs.prob, onChange: (prob) => changeFilters({ prob }) } : undefined}
        actions={
          <button
            type="button"
            className="row"
            onClick={() => {
              setSheet(false);
              p.onReshuffle();
            }}
          >
            <span>Reshuffle</span>
            <Shuffle width={18} height={18} />
          </button>
        }
      >
        <DeckOptions prefs={tuning} onChange={(patch) => (patch.depth ? setDepth(patch.depth) : changeFilters(patch))} />
      </OptionsSheet>
    </div>
  );
}
