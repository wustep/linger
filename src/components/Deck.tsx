import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useMedia } from '../lib/visual';
import { webglAvailable } from '../three/support';
import { createPortal } from 'react-dom';
import type { DeckCard, DeckScene, Transition } from '../three/DeckScene';

export interface DeckItem extends DeckCard {
  front: ReactNode;
  back: ReactNode;
}

export interface DeckProps {
  top: DeckItem | null;
  /** Face-down cards under the top one, next first. Only their backs show. */
  pile: DeckCard[];
  flipped: boolean;
  transition: Transition;
  dir: -1 | 1;
  /** Bumps on every action so the scene re-syncs even if ids didn't change. */
  tick: number;
  onSwipe: (dir: -1 | 1) => void;
  onTap: () => void;
  /** Shown in place of the card when the deck runs out. */
  empty?: ReactNode;
  label: string;
}

/* ── Gestures ────────────────────────────────────────────── */

interface GestureHandlers {
  press: (x: number, y: number) => void;
  drag: (dx: number, dy: number) => void;
  release: (dx: number, vx: number, vy: number) => -1 | 1 | null;
  cancel: () => void;
  tap: () => void;
  hover?: (nx: number | null, ny: number | null) => void;
}

const SLOP = 8; // px of movement before a press becomes a drag

function useCardGesture(h: GestureHandlers) {
  const ref = useRef(h);
  ref.current = h;
  const st = useRef<{
    id: number;
    x0: number;
    y0: number;
    t0: number;
    dragging: boolean;
    hist: { x: number; y: number; t: number }[];
  } | null>(null);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (st.current || (e.pointerType === 'mouse' && e.button !== 0)) return; // one finger at a time
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const r = el.getBoundingClientRect();
    st.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, dragging: false, hist: [] };
    ref.current.press(e.clientX - r.left, e.clientY - r.top);
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const s = st.current;
    if (!s) {
      if (e.pointerType === 'mouse' && ref.current.hover) {
        const r = e.currentTarget.getBoundingClientRect();
        ref.current.hover((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
      }
      return;
    }
    if (e.pointerId !== s.id) return;
    const dx = e.clientX - s.x0;
    const dy = e.clientY - s.y0;
    if (!s.dragging && Math.hypot(dx, dy) > SLOP) s.dragging = true;
    s.hist.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
    if (s.hist.length > 8) s.hist.shift();
    if (s.dragging) ref.current.drag(dx, dy);
  }, []);

  const finish = useCallback((e: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const s = st.current;
    if (!s || e.pointerId !== s.id) return;
    st.current = null;
    if (cancelled) return ref.current.cancel();
    if (s.dragging) {
      const recent = s.hist.filter((p) => e.timeStamp - p.t < 100);
      const a = recent[0] ?? { x: s.x0, y: s.y0, t: s.t0 };
      const dt = Math.max(1, e.timeStamp - a.t);
      ref.current.release(e.clientX - s.x0, (e.clientX - a.x) / dt, (e.clientY - a.y) / dt);
    } else {
      ref.current.cancel();
      if (e.timeStamp - s.t0 < 500) ref.current.tap();
    }
  }, []);

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => finish(e, false),
    onPointerCancel: (e: React.PointerEvent<HTMLDivElement>) => finish(e, true),
    onPointerLeave: (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'mouse' && !st.current) ref.current.hover?.(null, null);
    },
  };
}

/* ── 3D deck ─────────────────────────────────────────────── */

/** Outlives the longest exit in DeckScene (a thrown card, TIMING.flyMax), so words never vanish mid-flight. */
const FACE_LINGER_MS = 1800;

export function Deck3D(props: DeckProps & { onFail: () => void }) {
  const { top, pile, flipped, transition, dir, tick, onSwipe, onTap, onFail } = props;
  const layer = useRef<HTMLDivElement>(null);
  const hit = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState<DeckScene | null>(null);

  // load the scene module lazily so the home screen stays light
  useEffect(() => {
    let alive = true;
    let s: DeckScene | null = null;
    import('../three/DeckScene')
      .then(({ DeckScene: Ctor }) => {
        if (!alive || !layer.current) return;
        s = new Ctor(layer.current);
        s.onContextLost = onFail;
        setScene(s);
      })
      .catch(onFail);
    return () => {
      alive = false;
      s?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // keep the 3D card exactly where the layout puts the hit area
  useLayoutEffect(() => {
    if (!scene || !hit.current || !layer.current) return;
    const measure = () => {
      const r = hit.current!.getBoundingClientRect();
      const v = layer.current!.getBoundingClientRect();
      if (!r.width) return;
      scene.setLayout({ vw: v.width, vh: v.height, cx: r.left + r.width / 2 - v.left, cy: r.top + r.height / 2 - v.top, w: r.width });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(hit.current);
    ro.observe(layer.current);
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(() => scene.redraw());
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [scene]);

  // remember what each card says, so a card that just left keeps its words
  // while it flies off or turns face-down
  const content = useRef(new Map<string, { front: ReactNode; back: ReactNode }>());
  if (top) content.current.set(top.id, { front: top.front, back: top.back });
  const [lingering, setLingering] = useState<string[]>([]);
  const prevTop = useRef<string | null>(null);
  const timers = useRef(new Map<string, number>());
  useEffect(() => {
    const prev = prevTop.current;
    prevTop.current = top?.id ?? null;
    if (!prev || prev === top?.id) return;
    setLingering((l) => [...l.filter((x) => x !== prev), prev]);
    // one timer per card: a card that left, came back and left again keeps the later deadline
    window.clearTimeout(timers.current.get(prev));
    timers.current.set(
      prev,
      window.setTimeout(() => {
        timers.current.delete(prev);
        setLingering((l) => l.filter((x) => x !== prev));
        if (prevTop.current !== prev) content.current.delete(prev);
      }, FACE_LINGER_MS),
    );
  }, [top?.id]);
  useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), []);

  const pileKey = pile.map((p) => p.id).join(',');
  useLayoutEffect(() => {
    scene?.sync({ top, pile, flipped, transition, dir });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, top?.id, pileKey, flipped, tick]);

  const gesture = useCardGesture({
    press: (x, y) => scene?.press(x, y),
    drag: (dx, dy) => scene?.drag(dx, dy),
    release: (dx, vx, vy) => {
      const d = scene?.release(dx, vx, vy) ?? null;
      if (d) onSwipe(d);
      return d;
    },
    cancel: () => scene?.unpress(),
    tap: onTap,
    hover: (nx, ny) => scene?.hover(nx, ny),
  });

  // The card that just stopped being top is still in prevTop until the effect
  // above moves it to `lingering`; listing it here keeps its words mounted
  // through that hand-off instead of unmounting and remounting them.
  const faces = [...new Set([top?.id, prevTop.current, ...lingering].filter((x): x is string => !!x))];

  return (
    <>
      <div className="deck-layer" ref={layer} />
      <div
        ref={hit}
        className="stack hit"
        role="group"
        aria-roledescription="card"
        aria-label={props.label}
        data-empty={!top}
        {...(top ? gesture : {})}
      >
        {!top && props.empty}
      </div>
      {scene &&
        faces.map((id) => {
          const c = content.current.get(id);
          if (!c) return null;
          const h = scene.hosts(id);
          return (
            <PortalPair key={id} front={h.front} back={h.back} leaving={id !== top?.id}>
              {c}
            </PortalPair>
          );
        })}
    </>
  );
}

function PortalPair({
  front,
  back,
  leaving,
  children,
}: {
  front: HTMLElement;
  back: HTMLElement;
  leaving: boolean;
  children: { front: ReactNode; back: ReactNode };
}) {
  useLayoutEffect(() => {
    front.dataset.leaving = String(leaving);
    back.dataset.leaving = String(leaving);
  }, [front, back, leaving]);
  return (
    <>
      {createPortal(children.front, front)}
      {createPortal(children.back, back)}
    </>
  );
}

/* ── Flat fallback (no WebGL, or reduced motion) ─────────── */

export function FlatDeck(props: DeckProps & { reduced: boolean }) {
  const { top, pile, flipped, onSwipe, onTap, reduced } = props;
  const card = useRef<HTMLDivElement>(null);
  const width = () => card.current?.getBoundingClientRect().width ?? 320;

  const setX = (dx: number, animate = false) => {
    const el = card.current;
    if (!el || reduced) return;
    el.style.transition = animate ? 'transform 280ms var(--ease-out)' : 'none';
    el.style.transform = dx ? `translateX(${dx}px) rotate(${dx / 28}deg)` : '';
  };

  const gesture = useCardGesture({
    press: () => {},
    drag: (dx) => setX(dx),
    release: (dx, vx) => {
      const commit = Math.abs(dx) > width() * 0.3 || (Math.abs(vx) > 0.45 && Math.abs(dx) > 16);
      setX(0, true);
      if (!commit) return null;
      const d = (Math.sign(dx) || 1) as -1 | 1;
      onSwipe(d);
      return d;
    },
    cancel: () => setX(0, true),
    tap: onTap,
  });

  return (
    <div className="stack flat" role="group" aria-roledescription="card" aria-label={props.label} data-empty={!top}>
      {pile.slice(0, 2).map((p, i) => (
        <div key={p.id} className="flat-under" data-i={i + 1} style={{ background: p.ink }} />
      ))}
      {top ? (
        <div ref={card} key={top.id} className="flat-card" data-flipped={flipped} data-reduced={reduced} {...gesture}>
          <div className="flat-flip">
            <div className="flat-side flat-front" data-face={top.face} style={{ background: top.face === 'ink' ? top.ink : undefined }}>
              {top.front}
            </div>
            <div className="flat-side flat-back" style={{ background: top.ink }}>
              {top.art && <div className="flat-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: top.art }} />}
              {top.back}
            </div>
          </div>
        </div>
      ) : (
        props.empty
      )}
    </div>
  );
}

/** Picks the 3D deck when it can, the flat one when it should. */
export function Deck(props: DeckProps & { prefer3d: boolean }) {
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const [failed, setFailed] = useState(false);
  const { prefer3d, ...rest } = props;
  if (prefer3d && !reduced && !failed && webglAvailable()) {
    return <Deck3D {...rest} onFail={() => setFailed(true)} />;
  }
  return <FlatDeck {...rest} reduced={reduced} />;
}
