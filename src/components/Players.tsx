import { type FormEvent, type ReactNode, useState } from 'react';
import { MAX_PLAYERS, type Player } from '../lib/trivia';
import { Close, Plus } from './Icons';

/** Tap-to-add names. Shared by Trivia and Hot Seat: same people, same table. */
export function PlayerList({
  players,
  onAdd,
  onRemove,
  badge,
}: {
  players: Player[];
  onAdd: (name: string) => void;
  onRemove: (id: string) => void;
  /** Something small after each name, like a score. */
  badge?: (p: Player) => ReactNode;
}) {
  const [name, setName] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onAdd(name);
    setName('');
  };
  return (
    <div className="players">
      {players.map((p) => (
        <span key={p.id} className="player">
          {p.name}
          {badge?.(p)}
          <button className="player-x" onClick={() => onRemove(p.id)} aria-label={`Remove ${p.name}`}>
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
          <button className="add-btn press" type="submit" disabled={!name.trim()} aria-label="Add player">
            <Plus width={20} height={20} />
          </button>
        </form>
      )}
    </div>
  );
}
