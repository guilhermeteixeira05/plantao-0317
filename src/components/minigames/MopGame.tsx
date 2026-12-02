import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { isClean, moveMop, remainingDirt, wipeAt, type MopGrid } from '../../game/minigames/mopGrid';
import type { MinigameRequest, MinigameResult } from '../../game/minigames/types';

type Req = Extract<MinigameRequest, { type: 'mop' }>;

const DIRT_LABEL = ['limpo', 'sujo', 'muito sujo'];

/** Limpeza: passe o rodo por todas as manchas (setas, clique ou arrastar). */
export function MopGame({ req, onDone }: { req: Req; onDone: (r: MinigameResult) => void }) {
  const [grid, setGrid] = useState<MopGrid>(req.grid);
  const dragging = useRef(false);
  const doneRef = useRef(false);
  const left = remainingDirt(grid);

  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  useEffect(() => {
    // Sem cleanup de propósito: teclas extras depois de limpar não podem cancelar a conclusão.
    if (!doneRef.current && isClean(grid)) {
      doneRef.current = true;
      setTimeout(() => onDoneRef.current({ type: 'mop', success: true, mistakes: 0 }), 250);
    }
  }, [grid]);

  const onKey = (e: KeyboardEvent) => {
    const moves: Record<string, [number, number]> = {
      ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
      w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
    };
    const m = moves[e.key];
    if (m) {
      e.preventDefault();
      setGrid((g) => moveMop(g, m[0], m[1]));
    }
  };

  return (
    <div>
      <p>
        Limpe: <strong>{req.spillLabel}</strong>. Mova o rodo com as <strong>setas</strong> (ou WASD), toque nas manchas ou arraste o dedo.
        Manchas escuras precisam de duas passadas.
      </p>
      <div
        className="mop-grid"
        style={{ gridTemplateColumns: `repeat(${grid.cols}, minmax(0, 1fr))` }}
        role="group"
        aria-label="Piso a limpar. Use as setas para mover o rodo."
        tabIndex={0}
        data-autofocus
        onKeyDown={onKey}
        onPointerDown={() => (dragging.current = true)}
        onPointerUp={() => (dragging.current = false)}
        onPointerLeave={() => (dragging.current = false)}
      >
        {grid.dirt.map((d, i) => (
          <button
            key={i}
            type="button"
            tabIndex={-1}
            className={`mop-cell d${d} ${grid.cursor === i ? 'cursor' : ''}`}
            aria-label={`Linha ${Math.floor(i / grid.cols) + 1}, coluna ${(i % grid.cols) + 1}: ${DIRT_LABEL[d]}${grid.cursor === i ? ', rodo aqui' : ''}`}
            onPointerDown={(e) => {
              // No toque, solta a captura para o "arrastar" passar pelas outras células.
              try {
                (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
              } catch {
                /* ponteiro sem captura ativa */
              }
              setGrid((g) => wipeAt(g, i));
            }}
            onPointerEnter={() => {
              if (dragging.current) setGrid((g) => wipeAt(g, i));
            }}
            onClick={(e) => {
              if (e.detail === 0) setGrid((g) => wipeAt(g, i));
            }}
          >
            <span aria-hidden="true">{grid.cursor === i ? '🧽' : d === 2 ? '●' : d === 1 ? '•' : ''}</span>
          </button>
        ))}
      </div>
      <p className="mg-status" role="status">
        {left === 0 ? 'Brilhando!' : `Sujeira restante: ${left}`}
      </p>
      <div className="modal-actions">
        <button type="button" className="btn btn-sm" onClick={() => onDone({ type: 'mop', success: false, cancelled: true, mistakes: 0 })}>
          Depois (Esc)
        </button>
      </div>
    </div>
  );
}
