import { type CSSProperties, useMemo, useState } from 'react';
import { Segmented } from '../components/Controls';
import { Check, ChevronLeft } from '../components/Icons';
import { CATEGORIES } from '../data/categories';
import type { Card, CategoryId } from '../data/schema';
import { countByCategory } from '../lib/deck';
import { type Prefs, TONIGHT_LENGTHS, type TonightConfig, type TonightLength } from '../lib/store';
import { Art } from './Home';

const LENGTH_SUB: Record<TonightLength, string> = { 20: '~1 hour', 40: '~2 hours', 60: 'all night' };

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
  const counts = useMemo(
    () => countByCategory(cards, { types: prefs.types, scopes: prefs.scopes, depth: 'ramp' }),
    [cards, prefs.types, prefs.scopes],
  );
  const toggle = (id: CategoryId) =>
    setCats((cs) => (cs.includes(id) ? cs.filter((c) => c !== id) : [...cs, id]));

  return (
    <div className="builder">
      <div className="builder-head">
        <button className="icon-btn press" onClick={onBack} aria-label="Back">
          <ChevronLeft />
        </button>
      </div>
      <h1>Tonight’s deck</h1>
      <p className="lede">Pick a few decks. It starts light and ends deep.</p>

      <div className="decks">
        {CATEGORIES.map((c) => {
          const on = cats.includes(c.id);
          return (
            <button
              key={c.id}
              className="deck press"
              style={{ '--c': c.ink } as CSSProperties}
              aria-pressed={on}
              onClick={() => toggle(c.id)}
            >
              <div>
                <div className="deck-name">{c.name}</div>
              </div>
              <div className="deck-foot">
                <span>{counts.get(c.id) ?? 0}</span>
                <span className="tick" aria-hidden="true">
                  {on && <Check width={16} height={16} />}
                </span>
              </div>
              <Art id={c.id} ink={c.ink} className="small" />
            </button>
          );
        })}
      </div>

      <div className="tray-spacer short" />
      <div className="tray">
        <div className="tray-inner builder-foot">
          <Segmented<TonightLength>
            label="How many cards"
            value={length}
            onChange={setLength}
            options={TONIGHT_LENGTHS.map((n) => ({
              value: n,
              label: (
                <>
                  <span>{n} cards</span>
                  <span className="length-sub">{LENGTH_SUB[n]}</span>
                </>
              ),
            }))}
          />
          <button className="btn btn-ember press" disabled={!cats.length} onClick={() => onDeal({ cats, length })}>
            {cats.length ? `Deal ${length} cards` : 'Pick a deck or two'}
          </button>
        </div>
      </div>
    </div>
  );
}
