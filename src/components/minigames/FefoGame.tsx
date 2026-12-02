import { useState } from 'react';
import { nextCorrect } from '../../game/minigames/fefo';
import type { MinigameRequest, MinigameResult } from '../../game/minigames/types';
import { CATEGORY_INFO } from '../../data/products';

type Req = Extract<MinigameRequest, { type: 'fefo' }>;

/** Reposição: coloque na frente o que vence primeiro (PVPS). */
export function FefoGame({ req, onDone }: { req: Req; onDone: (r: MinigameResult) => void }) {
  const [placed, setPlaced] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState('');

  const pick = (id: string) => {
    const correct = nextCorrect(req.items, placed);
    if (!correct) return;
    if (correct.id !== id) {
      setMistakes((m) => m + 1);
      const it = req.items.find((i) => i.id === id)!;
      setMsg(`Ops: ${it.name} vence em ${it.label}. Tem produto vencendo antes!`);
      return;
    }
    const next = [...placed, id];
    setPlaced(next);
    setMsg(`${correct.name} na posição ${next.length}.`);
    if (next.length === req.items.length) onDone({ type: 'fefo', success: true, mistakes });
  };

  return (
    <div>
      <p>
        Gôndola de <strong>{CATEGORY_INFO[req.category].label}</strong>. Regra do mercado: <strong>primeiro que vence, primeiro que sai</strong>.
        Escolha os produtos do que <em>vence antes</em> para o que vence depois.
      </p>
      <div className="shelf-slots" aria-label="Posições na prateleira (da frente para o fundo)">
        {req.items.map((_, i) => {
          const it = req.items.find((x) => x.id === placed[i]);
          return (
            <div key={i} className={`shelf-slot ${it ? 'filled' : ''}`}>
              {i + 1}º: {it ? `${it.name} (${it.label})` : 'vazio'}
            </div>
          );
        })}
      </div>
      <div className="fefo-list" role="group" aria-label="Produtos no fardo">
        {req.items
          .filter((it) => !placed.includes(it.id))
          .map((it, i) => (
            <button key={it.id} type="button" className="btn fefo-item" onClick={() => pick(it.id)} data-autofocus={i === 0 ? true : undefined}>
              <span>{it.name}</span>
              <span className="date">vence {it.label}</span>
            </button>
          ))}
      </div>
      <p className="mg-status" role="status">
        {msg}
      </p>
      <div className="modal-actions">
        <button type="button" className="btn btn-sm" onClick={() => onDone({ type: 'fefo', success: false, cancelled: true, mistakes: 0 })}>
          Depois (Esc)
        </button>
      </div>
    </div>
  );
}
