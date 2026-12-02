import type { Rng } from '../../utils/rng';
import { REGISTER_ITEMS } from '../../data/products';

/** Cédulas e moedas do Real, em centavos. */
export const DENOMINATIONS = [5000, 2000, 1000, 500, 200, 100, 50, 25, 10, 5] as const;

export interface ChangePuzzle {
  items: { name: string; cents: number }[];
  totalCents: number;
  paidCents: number;
  changeCents: number;
}

/** Arredonda o valor do produto para múltiplos de 5 centavos (não existe moeda de 1 centavo em circulação). */
const round5 = (c: number) => Math.round(c / 5) * 5;

export function createChangePuzzle(rng: Rng, opts: { coins?: boolean; hard?: boolean } = {}): ChangePuzzle {
  const count = rng.int(1, opts.hard ? 3 : 2);
  const items = rng.shuffle(REGISTER_ITEMS).slice(0, count).map((it) => ({ ...it, cents: round5(it.cents) }));
  const totalCents = items.reduce((s, it) => s + it.cents, 0);
  let paidCents: number;
  if (opts.coins) {
    // Cliente das moedinhas paga "quebrado": total + alguns centavos.
    paidCents = Math.ceil(totalCents / 100) * 100 + rng.pick([25, 50, 75, 100]);
  } else {
    const bills = [1000, 2000, 5000, 10000].filter((b) => b > totalCents);
    paidCents = bills.length ? rng.pick(bills.slice(0, 2)) : totalCents + 5000;
  }
  return { items, totalCents, paidCents, changeCents: paidCents - totalCents };
}

/** Menor quantidade de cédulas/moedas para formar o valor (programação dinâmica). */
export function minimalPieces(cents: number): number {
  if (cents === 0) return 0;
  const best = new Array<number>(cents + 1).fill(Infinity);
  best[0] = 0;
  for (let v = 5; v <= cents; v += 5) {
    for (const d of DENOMINATIONS) {
      if (d <= v && best[v - d] + 1 < best[v]) best[v] = best[v - d] + 1;
    }
  }
  return best[cents];
}

export function evaluateChange(given: number[], changeCents: number): { correct: boolean; perfect: boolean; givenCents: number } {
  const givenCents = given.reduce((s, c) => s + c, 0);
  const correct = givenCents === changeCents;
  return { correct, perfect: correct && given.length <= minimalPieces(changeCents), givenCents };
}
