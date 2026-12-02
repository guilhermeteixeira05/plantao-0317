import { useRef, useState } from 'react';
import type { PromptView } from '../types/game';
import type { VirtualInput } from '../game/core/bridge';

interface Props {
  input: VirtualInput;
  prompt: PromptView | null;
  onInteract: () => void;
}

const RADIUS = 50;

/** Joystick virtual + botão de interação (alvos ≥ 44 px, sem sobrepor o HUD). */
export function TouchControls({ input, prompt, onInteract }: Props) {
  const baseRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const pointer = useRef<number | null>(null);

  const update = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    let dx = clientX - (r.left + r.width / 2);
    let dy = clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > RADIUS) {
      dx = (dx / d) * RADIUS;
      dy = (dy / d) * RADIUS;
    }
    setKnob({ x: dx, y: dy });
    input.x = dx / RADIUS;
    input.y = dy / RADIUS;
    input.active = true;
  };

  const release = () => {
    pointer.current = null;
    setKnob({ x: 0, y: 0 });
    input.x = 0;
    input.y = 0;
    input.active = false;
  };

  return (
    <div className="touch">
      <div
        ref={baseRef}
        className="joystick"
        role="application"
        aria-label="Joystick virtual: arraste para andar. Inclinar pouco = andar devagar e em silêncio."
        onPointerDown={(e) => {
          pointer.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          update(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (pointer.current === e.pointerId) update(e.clientX, e.clientY);
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
      >
        <div className="joystick-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
      </div>
      <button
        type="button"
        className="touch-interact"
        aria-disabled={!prompt?.enabled}
        aria-label={prompt ? `Interagir: ${prompt.label}` : 'Interagir (nada por perto)'}
        tabIndex={-1}
        onPointerDown={(e) => {
          e.preventDefault();
          onInteract();
        }}
        onClick={(e) => {
          // Ativação por tecnologia assistiva (sem ponteiro) gera click com detail 0.
          if (e.detail === 0) onInteract();
        }}
      >
        <span className="big" aria-hidden="true">
          E
        </span>
        <span aria-hidden="true">{prompt?.enabled ? prompt.short : '—'}</span>
      </button>
    </div>
  );
}
