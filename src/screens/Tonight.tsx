import { type CSSProperties, useMemo, useState } from 'react';
import { Segmented } from '../components/Controls';
import { Check, ChevronLeft } from '../components/Icons';
import { CATEGORIES } from '../data/categories';
import type { Card, CategoryId } from '../data/schema';
import { filterCards } from '../lib/deck';
import { type Prefs, TONIGHT_LENGTHS, type TonightConfig, type TonightLength } from '../lib/store';
import { Art } from './Home';

const LENGTH_NAME: Record<TonightLength, string> = { 20: '1 hour', 40: '2 hours', 60: 'All night' };

export function Tonight({
  cards,
  prefs,
  initial,
  onDeal,
  onBack,
}: {
  cards: readonly Card[];
  prefs: Prefs;
  initial: TonightConfig | null;
  onDeal: (c: TonightConfig) => void;
  onBack: () => void;
}) {
  const [cats, setCats] = useState<CategoryId[]>(initial?.cats ?? ['friends', 'fun', 'deep']);
  const [length, setLength] = useState<TonightLength>(initial?.length ?? 40);
  // the button says what you'll actually get: filters can leave fewer cards than asked for
  const dealt = useMemo(
    () => Math.min(length, filterCards(cards, { cats, types: prefs.types, scopes: prefs.scopes, depth: 'ramp' }).length),
    [cards, cats, length, prefs.types, prefs.scopes],
  );
  const toggle = (id: CategoryId) =>
    setCats((cs) => (cs.includes(id) ? cs.filter((c) => c !== id) : [...cs, id]));

  return (
    <div className="home builder">
      <header className="top">
        <button className="icon-btn" onClick={onBack} aria-label="Back">
          <ChevronLeft />
        </button>
      </header>
      <h1 className="title">Tonight’s deck</h1>
      <p className="tagline">Pick a few. It starts light and ends deep.</p>

      <div className="shelf">
        {CATEGORIES.map((c) => {
          const on = cats.includes(c.id);
          return (
            <button
              key={c.id}
              className="deck"
              style={{ '--c': c.ink } as CSSProperties}
              aria-pressed={on}
              aria-label={c.name}
              onClick={() => toggle(c.id)}
            >
              <Art id={c.id} ink={c.ink} />
              <span className="deck-name">{c.name}</span>
              <span className="tick" aria-hidden="true">
                <Check width={14} height={14} strokeWidth={2.4} />
              </span>
            </button>
          );
        })}
      </div>

      <div className="bar">
        <div className="bar-inner stacked">
          <Segmented<TonightLength>
            label="How long"
            value={length}
            onChange={setLength}
            options={TONIGHT_LENGTHS.map((n) => ({ value: n, label: LENGTH_NAME[n] }))}
          />
          <button className="btn btn-primary press" disabled={!dealt} onClick={() => onDeal({ cats, length })}>
            {dealt ? `Deal ${dealt} cards` : 'Pick a deck'}
          </button>
        </div>
      </div>
    </div>
  );
}
