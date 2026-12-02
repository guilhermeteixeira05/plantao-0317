import type { ChaosTier } from '../types/game';
import { CHAOS_TIERS } from '../game/systems/ChaosSystem';

const TIER_COLORS = ['#39ff88', '#c6f24a', '#ffd23f', '#ff8a3d', '#ff3d81'];

/** Medidor de caos: cor + número + nome da faixa + ícone (não depende só de cor). */
export function ChaosMeter({ value, tier }: { value: number; tier: ChaosTier }) {
  const t = CHAOS_TIERS[tier];
  return (
    <div className="hud-box chaos">
      <div className="chaos-label">
        <span id="chaos-label">CAOS</span>
        <span>
          <span aria-hidden="true">{t.icon} </span>
          {t.name} {value}%
        </span>
      </div>
      <div
        className="chaos-track"
        role="meter"
        aria-labelledby="chaos-label"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-valuetext={`${value}% — ${t.name}. ${t.description}`}
      >
        <div className="chaos-fill" style={{ width: `${value}%`, backgroundColor: TIER_COLORS[tier] }} />
        <div className="chaos-ticks" aria-hidden="true" />
      </div>
    </div>
  );
}
