import { useState } from 'react';
import type { MinigameRequest, MinigameResult } from '../../game/minigames/types';

type Req = Extract<MinigameRequest, { type: 'stock' }>;

/** Conferência: ache as caixas exatamente iguais à nota (produto + lote). */
export function StockGame({ req, onDone }: { req: Req; onDone: (r: MinigameResult) => void }) {
  const [found, setFound] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string[]>([]);
  const [weird, setWeird] = useState(false);
  const [msg, setMsg] = useState('');
  const total = req.puzzle.boxes.filter((b) => b.correct).length;

  const choose = (id: string) => {
    const box = req.puzzle.boxes.find((b) => b.id === id)!;
    if (found.includes(id) || wrong.includes(id)) return;
    if (box.weird) {
      setWeird(true);
      setWrong((w) => [...w, id]);
      setMsg('A caixa sem etiqueta se mexeu quando você abriu...');
      return;
    }
    if (!box.correct) {
      setWrong((w) => [...w, id]);
      setMsg(`${box.product} ${box.code} não confere com a nota.`);
      return;
    }
    const next = [...found, id];
    setFound(next);
    setMsg(`Confere: ${box.product} ${box.code}.`);
    if (next.length === total) {
      setTimeout(() => onDone({ type: 'stock', success: true, mistakes: wrong.filter((w) => w !== 'box-weird').length, openedWeird: weird }), 300);
    }
  };

  return (
    <div>
      <div className="receipt" aria-label="Nota fiscal">
        <div className="line">
          <strong>{req.impossible ? 'PEDIDO DO FREGUÊS SEM ROSTO' : 'NOTA DE ENTRADA'}</strong>
        </div>
        {req.puzzle.requested.map((r, i) => (
          <div className="line" key={i}>
            <span>{r.product}</span>
            <span>{r.code}</span>
          </div>
        ))}
      </div>
      <p className="muted">Atenção aos códigos parecidos (8 e B, 5 e S, 2 e Z...).</p>
      <div className="boxes" role="group" aria-label="Caixas do estoque">
        {req.puzzle.boxes.map((b, i) => {
          const state = found.includes(b.id) ? 'found' : wrong.includes(b.id) ? 'wrong' : '';
          return (
            <button
              key={b.id}
              type="button"
              className={`box-btn ${state}`}
              onClick={() => choose(b.id)}
              aria-disabled={!!state}
              data-autofocus={i === 0 ? true : undefined}
            >
              {b.product}
              <code>{b.code}</code>
              {state === 'found' ? ' ✔' : state === 'wrong' ? ' ✖' : ''}
              {/* O nome acessível contém o texto visível (WCAG 2.5.3) + o lote soletrado. */}
              <span className="sr-only">
                {` (lote soletrado: ${b.code.split('').join(' ')})${state === 'found' ? ', conferida' : state === 'wrong' ? ', não confere' : ''}`}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mg-status" role="status">
        {found.length}/{total} encontradas. {msg}
      </p>
      <div className="modal-actions">
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => onDone({ type: 'stock', success: false, cancelled: true, mistakes: 0, openedWeird: weird })}
        >
          Depois (Esc)
        </button>
      </div>
    </div>
  );
}
