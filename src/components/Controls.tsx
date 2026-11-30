import { type ReactNode, useEffect, useRef } from 'react';
import type { CardType, Scope } from '../data/schema';
import { CARD_TYPES, SCOPES } from '../data/schema';
import type { DepthSetting } from '../lib/deck';
import { DEPTH_SETTINGS } from '../lib/deck';

/* Segmented control with a sliding thumb. */
export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
  className = '',
}: {
  value: T;
  options: { value: T; label: ReactNode; aria?: string }[];
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  const i = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <div className={`seg ${className}`} role="radiogroup" aria-label={label}>
      <span
        className="seg-thumb"
        aria-hidden="true"
        style={{
          width: `calc((100% - 8px) / ${options.length})`,
          transform: `translateX(${i * 100}%)`,
        }}
      />
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          aria-label={o.aria}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export const DEPTH_NAMES: Record<DepthSetting, string> = {
  ramp: 'Ramp',
  light: 'Light',
  medium: 'Medium',
  deep: 'Deep',
};

function RampGlyph() {
  return (
    <span className="ramp-glyph" aria-hidden="true">
      <i style={{ height: 3 }} />
      <i style={{ height: 5 }} />
      <i style={{ height: 7 }} />
    </span>
  );
}

function DepthPips({ n }: { n: number }) {
  return (
    <span className="pips" aria-hidden="true">
      {[1, 2, 3].map((k) => (
        <i key={k} className={k <= n ? 'on' : ''} />
      ))}
    </span>
  );
}

/** Light / medium / deep, plus Ramp: start light, end deep. */
export function DepthDial({ value, onChange }: { value: DepthSetting; onChange: (d: DepthSetting) => void }) {
  return (
    <Segmented
      label="Depth"
      className="depth-dial"
      value={value}
      onChange={onChange}
      options={DEPTH_SETTINGS.map((d, i) => ({
        value: d,
        aria: d === 'ramp' ? 'Ramp: starts light, gets deeper' : DEPTH_NAMES[d],
        label: (
          <>
            {d === 'ramp' ? <RampGlyph /> : <DepthPips n={i} />}
            <span>{DEPTH_NAMES[d]}</span>
          </>
        ),
      }))}
    />
  );
}

export const TYPE_NAMES: Record<CardType, string> = {
  talk: 'Talk',
  predict: 'Predict',
  wyr: 'Would you rather',
  rank: 'Rank it',
  wild: 'Wild cards',
};

export function TypeChips({ value, onChange }: { value: CardType[]; onChange: (t: CardType[]) => void }) {
  return (
    <div className="chips" role="group" aria-label="Card types">
      {CARD_TYPES.map((t) => {
        const on = value.includes(t);
        return (
          <button
            key={t}
            type="button"
            className="chip press"
            aria-pressed={on}
            onClick={() => {
              const next = on ? value.filter((x) => x !== t) : [...value, t];
              if (next.length) onChange(CARD_TYPES.filter((x) => next.includes(x)));
            }}
          >
            <span className="dot" aria-hidden="true" />
            {TYPE_NAMES[t]}
          </button>
        );
      })}
    </div>
  );
}

export const SCOPE_NAMES: Record<Scope, string> = { world: 'World', self: 'You', group: 'Us' };

export function ScopeChips({ value, onChange }: { value: Scope[]; onChange: (s: Scope[]) => void }) {
  return (
    <div className="chips" role="group" aria-label="Predictions about">
      {SCOPES.map((s) => {
        const on = value.includes(s);
        return (
          <button
            key={s}
            type="button"
            className="chip chip-sm press"
            aria-pressed={on}
            onClick={() => {
              const next = on ? value.filter((x) => x !== s) : [...value, s];
              if (next.length) onChange(SCOPES.filter((x) => next.includes(x)));
            }}
          >
            {SCOPE_NAMES[s]}
          </button>
        );
      })}
    </div>
  );
}

export function Switch({ on, onChange, children }: { on: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={on} className="switch" onClick={() => onChange(!on)}>
      {children}
      <span className="track" aria-hidden="true">
        <span className="knob" />
      </span>
    </button>
  );
}

export function ProbLabel() {
  return (
    <span>
      <span className="math">P</span>(x) thinking
    </span>
  );
}

/** Bottom sheet with a scrim. Escape and scrim-tap close it. */
export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);
  return (
    <>
      <div className="scrim" data-open={open} onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        className="sheet"
        data-open={open}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        aria-hidden={!open}
        tabIndex={-1}
        inert={!open}
      >
        <div className="sheet-inner">
          <div className="grabber" aria-hidden="true" />
          {children}
        </div>
      </div>
    </>
  );
}
