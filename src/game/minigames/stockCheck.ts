import type { Rng } from '../../utils/rng';
import { CATEGORIES, PRODUCT_NAMES } from '../../data/products';

/**
 * Conferência de estoque: a nota pede itens com código de lote específico.
 * Entre as caixas há "quase iguais" (código com um caractere trocado).
 * O jogador precisa achar as caixas certas.
 */
export interface StockBox {
  id: string;
  product: string;
  code: string;
  correct: boolean;
  /** Caixa especial (susto cômico). */
  weird?: boolean;
}

export interface StockPuzzle {
  requested: { product: string; code: string }[];
  boxes: StockBox[];
}

const CODE_CHARS = 'ABCDEFGHJKLMNPRSTUVWXYZ23456789';
const LOOKALIKE: Record<string, string> = { '8': 'B', B: '8', '5': 'S', S: '5', '2': 'Z', Z: '2', '6': 'G', G: '6', '7': 'T', T: '7' };

function makeCode(rng: Rng): string {
  let s = '';
  for (let i = 0; i < 4; i++) s += rng.pick(CODE_CHARS.split(''));
  return `LT-${s}`;
}

function decoyCode(rng: Rng, code: string): string {
  const chars = code.split('');
  const i = rng.int(3, chars.length - 1);
  const swap = LOOKALIKE[chars[i]] ?? rng.pick(CODE_CHARS.split('').filter((c) => c !== chars[i]));
  chars[i] = swap;
  return chars.join('');
}

export function createStockPuzzle(rng: Rng, requestedCount = 3, totalBoxes = 9, impossible?: string): StockPuzzle {
  const allProducts = CATEGORIES.flatMap((c) => PRODUCT_NAMES[c]);
  const picked = rng.shuffle(allProducts).slice(0, requestedCount);
  const requested = picked.map((product) => ({ product: impossible && product === picked[0] ? impossible : product, code: makeCode(rng) }));
  const boxes: StockBox[] = requested.map((r, i) => ({ id: `box-ok-${i}`, product: r.product, code: r.code, correct: true }));
  let k = 0;
  while (boxes.length < totalBoxes - 1) {
    const base = requested[k % requested.length];
    const sameProduct = rng.chance(0.6);
    boxes.push({
      id: `box-x-${k}`,
      product: sameProduct ? base.product : rng.pick(allProducts),
      code: sameProduct ? decoyCode(rng, base.code) : base.code,
      correct: false,
    });
    k++;
  }
  boxes.push({ id: 'box-weird', product: 'Caixa sem etiqueta', code: '??-????', correct: false, weird: true });
  // Garante que nenhuma isca seja idêntica a um pedido.
  const ok = new Set(requested.map((r) => `${r.product}|${r.code}`));
  for (const b of boxes) {
    while (!b.correct && ok.has(`${b.product}|${b.code}`)) b.code = decoyCode(rng, b.code);
  }
  return { requested, boxes: rng.shuffle(boxes) };
}
