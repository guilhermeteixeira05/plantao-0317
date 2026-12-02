import { useState } from 'react';
import { DENOMINATIONS, evaluateChange } from '../../game/minigames/changeMaking';
import type { MinigameRequest, MinigameResult } from '../../game/minigames/types';
import { formatMoney } from '../../utils/format';

type Req = Extract<MinigameRequest, { type: 'change' }>;
const MAX_TRIES = 3;

/** Caixa: monte o troco com cédulas e moedas do Real. */
export function ChangeGame({ req, showHints, onDone }: { req: Req; showHints: boolean; onDone: (r: MinigameResult) => void }) {
  const { puzzle } = req;
  const [given, setGiven] = useState<number[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [status, setStatus] = useState<{ text: string; tone: '' | 'good' | 'bad' }>({ text: '', tone: '' });
  const sum = given.reduce((s, c) => s + c, 0);
  const showChange = req.showChange || (showHints && mistakes > 0);

  const deliver = () => {
    const ev = evaluateChange(given, puzzle.changeCents);
    if (ev.correct) {
      setStatus({ text: ev.perfect ? 'Troco perfeito!' : 'Troco certo!', tone: 'good' });
      onDone({ type: 'change', success: true, mistakes, perfect: ev.perfect });
      return;
    }
    const m = mistakes + 1;
    setMistakes(m);
    if (m >= MAX_TRIES) {
      onDone({ type: 'change', success: false, mistakes: m });
      return;
    }
    setStatus({
      text: `Errado: você entregou ${formatMoney(ev.givenCents)}. ${ev.givenCents > puzzle.changeCents ? 'Troco a mais!' : 'Troco a menos!'} Tentativas restantes: ${MAX_TRIES - m}.`,
      tone: 'bad',
    });
  };

  return (
    <div>
      <div className="speech">
        <span className="who">{req.customerName}:</span> <span>{req.line}</span>
      </div>
      <div className="receipt" aria-label="Cupom da compra">
        {puzzle.items.map((it, i) => (
          <div className="line" key={i}>
            <span>{it.name}</span>
            <span>{formatMoney(it.cents)}</span>
          </div>
        ))}
        <div className="line total">
          <span>TOTAL</span>
          <span>{formatMoney(puzzle.totalCents)}</span>
        </div>
        <div className="line">
          <span>Cliente pagou</span>
          <span>{formatMoney(puzzle.paidCents)}</span>
        </div>
        {showChange && (
          <div className="line">
            <span>Troco devido (dica)</span>
            <span>{formatMoney(puzzle.changeCents)}</span>
          </div>
        )}
      </div>
      <p className="mg-status" aria-live="polite">
        Troco montado: <strong>{formatMoney(sum)}</strong> ({given.length} {given.length === 1 ? 'peça' : 'peças'})
      </p>
      <div className="money-grid" role="group" aria-label="Cédulas e moedas">
        {DENOMINATIONS.map((d) => (
          <button
            key={d}
            type="button"
            className={`money ${d >= 200 ? 'bill' : 'coin'}`}
            onClick={() => setGiven((g) => [...g, d])}
            aria-label={`${d >= 100 ? `R$${d / 100}` : `${d}¢`} (adicionar ${d >= 100 ? `${d / 100} ${d === 100 ? 'real' : 'reais'}` : `${d} centavos`})`}
          >
            {d >= 100 ? `R$${d / 100}` : `${d}¢`}
          </button>
        ))}
      </div>
      <p className={`mg-status ${status.tone}`} role="status">
        {status.text}
      </p>
      <div className="modal-actions">
        <button type="button" className="btn btn-sm" onClick={() => onDone({ type: 'change', success: false, cancelled: true, mistakes: 0 })}>
          Depois (Esc)
        </button>
        <button type="button" className="btn btn-sm" onClick={() => setGiven((g) => g.slice(0, -1))} disabled={!given.length}>
          Desfazer
        </button>
        <button type="button" className="btn btn-sm" onClick={() => setGiven([])} disabled={!given.length}>
          Limpar
        </button>
        <button type="button" className="btn btn-primary" onClick={deliver} data-autofocus>
          Entregar troco
        </button>
      </div>
    </div>
  );
}
