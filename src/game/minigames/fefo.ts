import type { ProductCategory } from '../../types/game';
import type { Rng } from '../../utils/rng';
import { PRODUCT_NAMES } from '../../data/products';

/**
 * Reposição "PVPS" (Primeiro que Vence, Primeiro que Sai — prática real de varejo):
 * o jogador coloca na frente da prateleira os produtos que vencem antes.
 */
export interface FefoItem {
  id: string;
  name: string;
  /** Dias até vencer (para ordenar). */
  days: number;
  label: string;
}

export function createFefo(rng: Rng, category: ProductCategory, count = 4): FefoItem[] {
  const names = rng.shuffle(PRODUCT_NAMES[category]);
  const days = rng.shuffle([3, 9, 17, 26, 41, 58, 73]).slice(0, count);
  const base = new Date(2026, 0, 1);
  return days.map((d, i) => {
    const dt = new Date(base.getTime() + d * 86_400_000);
    return {
      id: `fefo-${i}`,
      name: names[i % names.length],
      days: d,
      label: `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}`,
    };
  });
}

/** A próxima escolha correta é o item (ainda não colocado) que vence primeiro. */
export function nextCorrect(items: readonly FefoItem[], placed: readonly string[]): FefoItem | null {
  const remaining = items.filter((it) => !placed.includes(it.id));
  if (remaining.length === 0) return null;
  return remaining.reduce((a, b) => (a.days <= b.days ? a : b));
}
