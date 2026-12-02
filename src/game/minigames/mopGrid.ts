import type { Rng } from '../../utils/rng';

/**
 * Limpeza: uma grade de piso com manchas. O rodo percorre a grade
 * (setas/toque); cada passagem reduz a sujeira da célula. Manchas
 * "grudentas" precisam de duas passagens.
 */
export interface MopGrid {
  cols: number;
  rows: number;
  dirt: number[]; // 0 limpo, 1 sujo, 2 grudento
  cursor: number;
}

export function createMopGrid(rng: Rng, stickyChance = 0.3, cols = 5, rows = 4): MopGrid {
  const dirt = new Array<number>(cols * rows).fill(0);
  const cells = rng.shuffle([...Array(cols * rows).keys()]).slice(0, rng.int(6, 9));
  for (const c of cells) dirt[c] = rng.chance(stickyChance) ? 2 : 1;
  const cursor = 0;
  // Célula inicial já limpa pela primeira passada.
  dirt[cursor] = Math.max(0, dirt[cursor] - 1);
  return { cols, rows, dirt, cursor };
}

export function moveMop(grid: MopGrid, dx: number, dy: number): MopGrid {
  const x = (grid.cursor % grid.cols) + dx;
  const y = Math.floor(grid.cursor / grid.cols) + dy;
  if (x < 0 || y < 0 || x >= grid.cols || y >= grid.rows) return grid;
  return wipeAt(grid, y * grid.cols + x);
}

/** Leva o rodo direto até uma célula (toque/clique) — limpa a célula de destino. */
export function wipeAt(grid: MopGrid, index: number): MopGrid {
  const dirt = grid.dirt.slice();
  dirt[index] = Math.max(0, dirt[index] - 1);
  return { ...grid, dirt, cursor: index };
}

export function remainingDirt(grid: MopGrid): number {
  return grid.dirt.reduce((s, d) => s + d, 0);
}

export function isClean(grid: MopGrid): boolean {
  return remainingDirt(grid) === 0;
}
