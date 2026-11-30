import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Card, CardType, CategoryId, Scope } from '../data/schema';
import { CARD_TYPES, CATEGORY_IDS, SCOPES } from '../data/schema';
import { DEPTH_SETTINGS, type DepthSetting } from './deck';
import { INTRO_ID, type Session } from './session';

const NS = 'linger:';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(NS + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(NS + key, JSON.stringify(value));
  } catch {
    // private mode or full storage: the game still works, it just forgets
  }
}

type SetState<T> = (next: T | ((prev: T) => T)) => void;

export function usePersistent<T>(key: string, initial: T, clean?: (raw: T) => T): [T, SetState<T>] {
  const [value, setValue] = useState<T>(() => {
    const raw = read(key, initial);
    return clean ? clean(raw) : raw;
  });
  useEffect(() => write(key, value), [key, value]);
  return [value, setValue];
}

/* ── Preferences ─────────────────────────────────────────── */

export interface Prefs {
  types: CardType[];
  scopes: Scope[];
  depth: DepthSetting;
  /** Probabilistic thinking: P(x) / E[x] phrasing on predictions. */
  prob: boolean;
  /** 3D WebGL cards (falls back to flat cards automatically). */
  three: boolean;
}

export const DEFAULT_PREFS: Prefs = {
  types: [...CARD_TYPES],
  scopes: [...SCOPES],
  depth: 'ramp',
  prob: false,
  three: true,
};

export function cleanPrefs(raw: Partial<Prefs> | null | undefined): Prefs {
  const p = raw ?? {};
  const types = (Array.isArray(p.types) ? p.types : []).filter((t): t is CardType => CARD_TYPES.includes(t));
  const scopes = (Array.isArray(p.scopes) ? p.scopes : []).filter((s): s is Scope => SCOPES.includes(s));
  return {
    types: types.length ? types : DEFAULT_PREFS.types,
    scopes: scopes.length ? scopes : DEFAULT_PREFS.scopes,
    depth: DEPTH_SETTINGS.includes(p.depth as DepthSetting) ? (p.depth as DepthSetting) : 'ramp',
    prob: typeof p.prob === 'boolean' ? p.prob : false,
    three: typeof p.three === 'boolean' ? p.three : true,
  };
}

/* ── Tonight's deck ──────────────────────────────────────── */

export const TONIGHT_LENGTHS = [20, 40, 60] as const;
export type TonightLength = (typeof TONIGHT_LENGTHS)[number];

export interface TonightConfig {
  cats: CategoryId[];
  length: TonightLength;
}

export function cleanTonight(raw: TonightConfig | null): TonightConfig | null {
  if (!raw || !Array.isArray(raw.cats)) return null;
  const cats = raw.cats.filter((c) => CATEGORY_IDS.includes(c));
  const length = TONIGHT_LENGTHS.includes(raw.length) ? raw.length : 40;
  return cats.length ? { cats, length } : null;
}

/* ── Sessions ────────────────────────────────────────────── */

/**
 * Drop ids that no longer exist (cards get edited between deploys) and keep
 * the position pointing at the same moment in the game.
 */
export function cleanSession(s: Session, byId: ReadonlyMap<string, Card>): Session | null {
  if (!s || !Array.isArray(s.order) || typeof s.pos !== 'number') return null;
  const keep = (id: string) => id === INTRO_ID || byId.has(id);
  const pos = s.order.slice(0, s.pos).filter(keep).length;
  const order = s.order.filter(keep);
  if (!order.length) return null;
  return { ...s, order, pos: Math.min(pos, order.length), owed: (s.owed ?? []).filter(keep) };
}

/* ── Seen cards ──────────────────────────────────────────── */

const SEEN_CAP = 4000;

export function useSeen(key = 'seen') {
  const [list, setList] = usePersistent<string[]>(key, [], (r) => (Array.isArray(r) ? r : []));
  const set = useMemo(() => new Set(list), [list]);
  const mark = useCallback(
    (id: string) =>
      setList((prev) => (prev.includes(id) ? prev : [...prev, id].slice(-SEEN_CAP))),
    [setList],
  );
  const reset = useCallback(() => setList([]), [setList]);
  return { seen: set, mark, reset, count: list.length };
}

/* ── Hash routing ────────────────────────────────────────── */

const currentHash = () => window.location.hash.replace(/^#/, '') || '/';

export function useRoute(): [string, (to: string, opts?: { replace?: boolean }) => void] {
  const [route, setRoute] = useState(currentHash);
  useEffect(() => {
    const on = () => setRoute(currentHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = useCallback((to: string, opts?: { replace?: boolean }) => {
    if (opts?.replace) {
      history.replaceState(null, '', `#${to}`);
      setRoute(to);
    } else {
      window.location.hash = to;
    }
  }, []);
  return [route, go];
}
