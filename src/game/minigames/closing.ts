import type { Rng } from '../../utils/rng';

// ---------- Termostato das geladeiras ----------
export const THERMO_MIN = 2;
export const THERMO_MAX = 5;

export interface Fridge {
  id: string;
  label: string;
  temp: number;
}

export function createThermostat(rng: Rng): Fridge[] {
  const labels = ['Geladeira de bebidas', 'Geladeira de laticínios', 'Freezer'];
  return labels.map((label, i) => {
    let temp = rng.int(-6, 12);
    if (temp >= THERMO_MIN && temp <= THERMO_MAX) temp = rng.chance(0.5) ? THERMO_MIN - rng.int(2, 5) : THERMO_MAX + rng.int(2, 6);
    return { id: `fridge-${i}`, label, temp };
  });
}

export const inRange = (t: number) => t >= THERMO_MIN && t <= THERMO_MAX;
export const thermostatOk = (fridges: readonly Fridge[]) => fridges.every((f) => inRange(f.temp));

// ---------- Cadeado da porta da frente ----------
export function createPadlockCode(rng: Rng, digits = 3): number[] {
  return Array.from({ length: digits }, () => rng.int(0, 9));
}

export function createPadlockStart(rng: Rng, code: readonly number[]): number[] {
  return code.map((d) => (d + rng.int(3, 7)) % 10);
}

export const padlockOpen = (wheels: readonly number[], code: readonly number[]) => wheels.every((w, i) => w === code[i]);

// ---------- Maquininha travada ----------
export const CARD_SYMBOLS = ['▲', '●', '■', '◆'] as const;
export const CARD_SYMBOL_NAMES: Record<string, string> = { '▲': 'triângulo', '●': 'círculo', '■': 'quadrado', '◆': 'losango' };

export function createCardSequence(rng: Rng, length = 5): string[] {
  return Array.from({ length }, () => rng.pick(CARD_SYMBOLS));
}
