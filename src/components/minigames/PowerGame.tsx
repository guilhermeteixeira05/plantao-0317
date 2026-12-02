import type { MinigameResult } from '../../game/minigames/types';

/** Quadro de luz: um único botão religa a energia. */
export function PowerGame({ onDone }: { onDone: (r: MinigameResult) => void }) {
  return (
    <div>
      <p>A energia caiu. O disjuntor geral fica aqui no quadro.</p>
      <button type="button" className="btn btn-primary btn-block power-btn" onClick={() => onDone({ type: 'power', success: true, mistakes: 0 })} data-autofocus>
        ⚡ Religar a energia
      </button>
    </div>
  );
}
