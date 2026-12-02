import { useState } from 'react';
import { CARD_SYMBOLS, CARD_SYMBOL_NAMES, THERMO_MAX, THERMO_MIN, inRange, padlockOpen, thermostatOk } from '../../game/minigames/closing';
import type { DecisionDialog, MinigameRequest, MinigameResult } from '../../game/minigames/types';

type Done = (r: MinigameResult) => void;

// ---------------- Termostato ----------------
export function ThermostatGame({ req, onDone }: { req: Extract<MinigameRequest, { type: 'thermostat' }>; onDone: Done }) {
  const [fridges, setFridges] = useState(req.fridges);
  const ok = thermostatOk(fridges);
  const adjust = (i: number, delta: number) => setFridges((fs) => fs.map((f, j) => (j === i ? { ...f, temp: f.temp + delta } : f)));
  return (
    <div>
      <p>
        Antes de fechar, deixe todas as geladeiras entre <strong>{THERMO_MIN} °C e {THERMO_MAX} °C</strong>.
      </p>
      {fridges.map((f, i) => {
        const good = inRange(f.temp);
        return (
          <div className="thermo-row" key={f.id}>
            <span id={`th-${f.id}`}>{f.label}</span>
            <button type="button" className="btn btn-sm" aria-label={`Diminuir temperatura: ${f.label}`} onClick={() => adjust(i, -1)} data-autofocus={i === 0 ? true : undefined}>
              −
            </button>
            <span className={`temp ${good ? 'ok' : 'bad'}`} aria-live="polite">
              <span className="sr-only">{f.label}: </span>
              {f.temp} °C {good ? '✔ OK' : '✖ FORA'}
            </span>
            <button type="button" className="btn btn-sm" aria-label={`Aumentar temperatura: ${f.label}`} onClick={() => adjust(i, 1)}>
              +
            </button>
          </div>
        );
      })}
      <div className="modal-actions">
        <button type="button" className="btn btn-sm" onClick={() => onDone({ type: 'thermostat', success: false, cancelled: true, mistakes: 0 })}>
          Depois (Esc)
        </button>
        <button type="button" className="btn btn-primary" disabled={!ok} onClick={() => onDone({ type: 'thermostat', success: true, mistakes: 0 })}>
          {ok ? 'Confirmar temperaturas' : 'Ajuste todas para confirmar'}
        </button>
      </div>
    </div>
  );
}

// ---------------- Cadeado ----------------
export function PadlockGame({ req, onDone }: { req: Extract<MinigameRequest, { type: 'padlock' }>; onDone: Done }) {
  const [wheels, setWheels] = useState(req.start);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState('');
  const spin = (i: number, d: number) => setWheels((w) => w.map((v, j) => (j === i ? (v + d + 10) % 10 : v)));
  const open = () => {
    if (padlockOpen(wheels, req.code)) {
      onDone({ type: 'padlock', success: true, mistakes });
    } else {
      setMistakes((m) => m + 1);
      setMsg('O cadeado não abriu. Confira a etiqueta do chaveiro.');
    }
  };
  return (
    <div>
      <p>
        A etiqueta do chaveiro diz: <strong style={{ fontSize: '1.4rem', letterSpacing: 4 }}>{req.code.join(' - ')}</strong>
      </p>
      <div className="row" style={{ justifyContent: 'center', gap: 16 }} role="group" aria-label="Rodas do cadeado">
        {wheels.map((v, i) => (
          <div className="wheel" key={i}>
            <button type="button" className="btn btn-sm" aria-label={`Roda ${i + 1}: aumentar`} onClick={() => spin(i, 1)} data-autofocus={i === 0 ? true : undefined}>
              ▲
            </button>
            <div className="wheel-value" aria-live="polite">
              <span className="sr-only">Roda {i + 1}: </span>
              {v}
            </div>
            <button type="button" className="btn btn-sm" aria-label={`Roda ${i + 1}: diminuir`} onClick={() => spin(i, -1)}>
              ▼
            </button>
          </div>
        ))}
      </div>
      <p className="mg-status bad" role="status">
        {msg}
      </p>
      <div className="modal-actions">
        <button type="button" className="btn btn-sm" onClick={() => onDone({ type: 'padlock', success: false, cancelled: true, mistakes: 0 })}>
          Depois (Esc)
        </button>
        <button type="button" className="btn btn-primary" onClick={open}>
          Trancar e encerrar o turno
        </button>
      </div>
    </div>
  );
}

// ---------------- Maquininha ----------------
export function CardMachineGame({ req, onDone }: { req: Extract<MinigameRequest, { type: 'cardMachine' }>; onDone: Done }) {
  const [pos, setPos] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState('');
  const press = (s: string) => {
    if (req.sequence[pos] === s) {
      const next = pos + 1;
      setPos(next);
      setMsg('');
      if (next === req.sequence.length) setTimeout(() => onDone({ type: 'cardMachine', success: true, mistakes }), 250);
    } else {
      setMistakes((m) => m + 1);
      setPos(0);
      setMsg('ERRO 0317 — sequência reiniciada. Comece do primeiro símbolo.');
    }
  };
  return (
    <div>
      <p>Digite o código de reinicialização na ordem mostrada pelo manual colado no caixa.</p>
      <div className="seq" role="img" aria-label={`Código: ${req.sequence.map((s) => CARD_SYMBOL_NAMES[s]).join(', ')}`}>
        {req.sequence.map((s, i) => (
          <span key={i} className={i < pos ? 'done' : i === pos ? 'next' : ''} aria-hidden="true">
            {s}
          </span>
        ))}
      </div>
      <p className="mg-status" role="status">
        {msg || `Próximo: ${req.sequence[pos] ? CARD_SYMBOL_NAMES[req.sequence[pos]] : '—'} (${pos}/${req.sequence.length})`}
      </p>
      <div className="row" style={{ justifyContent: 'center' }} role="group" aria-label="Teclas da maquininha">
        {CARD_SYMBOLS.map((s, i) => (
          <button key={s} type="button" className="btn symbol-btn" onClick={() => press(s)} aria-label={CARD_SYMBOL_NAMES[s]} data-autofocus={i === 0 ? true : undefined}>
            {s}
          </button>
        ))}
      </div>
      <div className="modal-actions">
        <button type="button" className="btn btn-sm" onClick={() => onDone({ type: 'cardMachine', success: false, cancelled: true, mistakes: 0 })}>
          Depois (Esc)
        </button>
      </div>
    </div>
  );
}

// ---------------- Decisões ----------------
export function DecisionGame({ dialog, onDone }: { dialog: DecisionDialog; onDone: Done }) {
  return (
    <div>
      <div className="speech">
        <span className="who">{dialog.speaker}:</span> <span>{dialog.text}</span>
      </div>
      <div className="choice-list" role="group" aria-label="Escolha uma resposta">
        {dialog.options.map((o, i) => (
          <button
            key={o.id}
            type="button"
            className="btn choice"
            onClick={() => onDone({ type: 'decision', success: true, mistakes: 0, choice: o.id })}
            data-autofocus={i === 0 ? true : undefined}
          >
            <span>{o.label}</span>
            {o.description && <small>{o.description}</small>}
          </button>
        ))}
      </div>
    </div>
  );
}
