import { type PointerEvent, type ReactNode, useEffect, useLayoutEffect, useRef } from 'react';
import type { DepthSetting } from '../lib/deck';
import { DEPTH_SETTINGS } from '../lib/deck';

/* Segmented control with a sliding thumb. */
export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
  label: string;
}) {
  const i = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      <span
        className="seg-thumb"
        aria-hidden="true"
        style={{ width: `calc((100% - 8px) / ${options.length})`, transform: `translateX(${i * 100}%)` }}
      />
      {options.map((o) => (
        <button key={String(o.value)} type="button" role="radio" aria-checked={o.value === value} onClick={() => onChange(o.value)}>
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

/** Light / medium / deep, plus Ramp: start light, end deep. */
export function DepthDial({ value, onChange }: { value: DepthSetting; onChange: (d: DepthSetting) => void }) {
  return (
    <Segmented
      label="Depth"
      value={value}
      onChange={onChange}
      options={DEPTH_SETTINGS.map((d) => ({ value: d, label: DEPTH_NAMES[d] }))}
    />
  );
}

/** Pick any, but never none. */
export function Chips<T extends string>({
  label,
  options,
  names,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  names: Record<T, string>;
  value: readonly T[];
  onChange: (v: T[]) => void;
}) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button
            key={o}
            type="button"
            className="chip press"
            aria-pressed={on}
            onClick={() => {
              const next = on ? value.filter((x) => x !== o) : [...value, o];
              if (next.length) onChange(options.filter((x) => next.includes(x)));
            }}
          >
            {names[o]}
          </button>
        );
      })}
    </div>
  );
}

/** A labelled group of controls. */
export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="field">
      <div className="field-label">
        <span>{label}</span>
        {hint && <span className="field-hint">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

/** A full-width row with a switch on the right. */
export function Switch({ on, onChange, children }: { on: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={on} className="row" onClick={() => onChange(!on)}>
      <span>{children}</span>
      <span className="track" aria-hidden="true">
        <span className="knob" />
      </span>
    </button>
  );
}

/** Past the edge, the sheet follows less and less. */
const rubberband = (over: number, dim: number, c = 0.55) => (over * dim * c) / (dim + c * Math.abs(over));

/**
 * Bottom sheet with a scrim. Drag the handle down (or flick it), tap the
 * scrim, or press Escape to close.
 */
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
  const drag = useRef<{ id: number; y0: number; t0: number; hist: { y: number; t: number }[] } | null>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  // After a drag, hand the sheet back to CSS in the same frame the state
  // changes, so it carries on from where the finger left it.
  const settle = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transition = '';
    el.style.transform = '';
  };
  useLayoutEffect(settle, [open]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current || !ref.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, y0: e.clientY, t0: e.timeStamp, hist: [] };
    ref.current.style.transition = 'none';
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = ref.current;
    if (!d || !el || e.pointerId !== d.id) return;
    const dy = e.clientY - d.y0;
    d.hist.push({ y: e.clientY, t: e.timeStamp });
    if (d.hist.length > 6) d.hist.shift();
    el.style.transform = `translateY(${dy > 0 ? dy : rubberband(dy, el.offsetHeight)}px)`;
  };
  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = ref.current;
    if (!d || !el || e.pointerId !== d.id) return;
    drag.current = null;
    const dy = e.clientY - d.y0;
    const a = d.hist.find((p) => e.timeStamp - p.t < 100) ?? { y: d.y0, t: d.t0 };
    const v = (e.clientY - a.y) / Math.max(1, e.timeStamp - a.t); // px per ms, down is positive
    // far enough, or fast enough: a quick flick should do it
    const close = e.type !== 'pointercancel' && (dy > Math.min(el.offsetHeight * 0.25, 140) || (v > 0.4 && dy > 12));
    if (close) onClose();
    else settle();
  };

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
        <div
          className="sheet-grab"
          aria-hidden="true"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
        >
          <i />
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </>
  );
}
