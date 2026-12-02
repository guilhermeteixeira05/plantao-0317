import { useState } from 'react';
import { isSolved, press, solve } from '../../game/minigames/lightsOut';
import type { MinigameRequest, MinigameResult } from '../../game/minigames/types';

type Req = Extract<MinigameRequest, { type: 'lightsOut' }>;

/** Quadro de luz: cada disjuntor também inverte os vizinhos. Ligue todos. */
export function LightsOutGame({ req, showHints, onDone }: { req: Req; showHints: boolean; onDone: (r: MinigameResult) => void }) {
  const [board, setBoard] = useState(req.board);
  const [moves, setMoves] = useState(0);
  const [hint, setHint] = useState<number | null>(null);
  const on = board.filter(Boolean).length;

  const toggle = (i: number) => {
    const next = press(board, i);
    setBoard(next);
    setMoves((m) => m + 1);
    setHint(null);
    if (isSolved(next)) setTimeout(() => onDone({ type: 'lightsOut', success: true, mistakes: 0 }), 300);
  };

  return (
    <div>
      <p>
        Ligar ou desligar um disjuntor também inverte os vizinhos (acima, abaixo, esquerda e direita). Deixe <strong>todos LIGADOS</strong>.
      </p>
      <div className="breakers" role="group" aria-label="Disjuntores">
        {board.map((b, i) => (
          <button
            key={i}
            type="button"
            className={`breaker ${b ? 'on' : 'off'}`}
            aria-pressed={b}
            onClick={() => toggle(i)}
            data-autofocus={i === 0 ? true : undefined}
            style={hint === i ? { outline: '4px solid var(--yellow)' } : undefined}
          >
            D{i + 1}
            <br />
            {b ? '▲ LIGADO' : '▼ DESL.'}
          </button>
        ))}
      </div>
      <p className="mg-status" role="status">
        {on}/9 ligados · {moves} movimento(s)
      </p>
      <div className="modal-actions">
        <button type="button" className="btn btn-sm" onClick={() => onDone({ type: 'lightsOut', success: false, cancelled: true, mistakes: 0 })}>
          Depois (Esc)
        </button>
        {showHints && moves >= 4 && (
          <button type="button" className="btn btn-sm btn-cyan" onClick={() => setHint(solve(board)?.[0] ?? null)}>
            Dica
          </button>
        )}
      </div>
    </div>
  );
}
