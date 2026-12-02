import type { ChaosTier } from '../../types/game';
import { clamp } from '../../utils/math';

export const CHAOS_MAX = 100;

/** Faixas do medidor de caos (nome + ícone para não depender só de cor). */
export const CHAOS_TIERS: { min: number; name: string; icon: string; description: string }[] = [
  { min: 0, name: 'Tranquilo', icon: '🙂', description: 'A loja está sob controle.' },
  { min: 25, name: 'Esquisito', icon: '😐', description: 'Coisas estranhas começam a acontecer mais vezes.' },
  { min: 50, name: 'Tenso', icon: '😰', description: 'Ameaças mais rápidas, luzes instáveis.' },
  { min: 75, name: 'Crítico', icon: '😱', description: 'Tudo fica imprevisível. Resolva algo agora!' },
  { min: 90, name: 'Colapso', icon: '💀', description: 'Mais um pouco e o turno acaba mal.' },
];

export function chaosTier(value: number): ChaosTier {
  let tier = 0;
  for (let i = 0; i < CHAOS_TIERS.length; i++) if (value >= CHAOS_TIERS[i].min) tier = i;
  return tier as ChaosTier;
}

/** Fontes de pressão que geram caos por segundo (calculadas pela cena a cada quadro). */
export interface ChaosPressure {
  /** Soma do caos/s dos eventos ativos não resolvidos. */
  events: number;
  /** Clientes na fila e quanto da paciência já gastaram (0..1 cada). */
  waitingCustomers: number[];
  /** Sujeiras no chão além da meta obrigatória. */
  extraSpills: number;
  /** Objetivos obrigatórios ainda pendentes. */
  pendingObjectives: number;
  /** Progresso do turno (0..1). */
  progress: number;
}

export function pressurePerSecond(p: ChaosPressure): number {
  let rate = p.events;
  for (const used of p.waitingCustomers) rate += used < 0.5 ? 0.05 : 0.22;
  rate += p.extraSpills * 0.06;
  // Tarefas ignoradas pesam mais no fim do turno.
  if (p.progress > 0.5) rate += p.pendingObjectives * 0.05 * (p.progress - 0.5) * 2;
  return rate;
}

export class ChaosMeter {
  value: number;
  peak: number;
  secondsAtMaxTier = 0;

  constructor(initial = 5, private readonly gainMultiplier = 1) {
    this.value = initial;
    this.peak = initial;
  }

  /** Soma caos (multiplicado pela dificuldade). */
  add(amount: number): void {
    this.set(this.value + amount * this.gainMultiplier);
  }

  /** Reduz caos (recompensa por resolver algo). */
  relieve(amount: number): void {
    this.set(this.value - amount);
  }

  tick(dt: number, rate: number): void {
    if (rate > 0) this.add(rate * dt);
    else this.relieve(0.35 * dt); // decaimento natural quando nada pressiona
    if (chaosTier(this.value) >= 4) this.secondsAtMaxTier += dt;
  }

  get tier(): ChaosTier {
    return chaosTier(this.value);
  }

  /** Tocou 100% em qualquer momento (mesmo que o decaimento baixe logo depois). */
  get maxed(): boolean {
    return this.reachedMax;
  }

  private reachedMax = false;

  private set(v: number): void {
    this.value = clamp(v, 0, CHAOS_MAX);
    if (this.value > this.peak) this.peak = this.value;
    if (this.value >= CHAOS_MAX) this.reachedMax = true;
  }
}
