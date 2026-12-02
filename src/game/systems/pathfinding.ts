import { COLS, ROWS, TILE, isWalkable } from '../maps/storeMap';

export interface Cell {
  col: number;
  row: number;
}

const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

/**
 * Busca em largura na grade (4 direções). O mapa é pequeno (32×22), então
 * BFS é suficiente e sempre encontra o menor caminho em passos.
 * `blocked` permite tratar tiles extras como obstáculo (ex.: gelo).
 */
export function findPath(from: Cell, to: Cell, blocked?: (c: number, r: number) => boolean): Cell[] | null {
  if (!isWalkable(to.col, to.row)) return null;
  const key = (c: number, r: number) => r * COLS + c;
  const prev = new Int32Array(COLS * ROWS).fill(-1);
  const seen = new Uint8Array(COLS * ROWS);
  const queue: number[] = [key(from.col, from.row)];
  seen[queue[0]] = 1;
  const target = key(to.col, to.row);
  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    if (cur === target) break;
    const c = cur % COLS;
    const r = Math.floor(cur / COLS);
    for (const [dc, dr] of DIRS) {
      const nc = c + dc;
      const nr = r + dr;
      const k = key(nc, nr);
      if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS || seen[k]) continue;
      if (!isWalkable(nc, nr) || blocked?.(nc, nr)) continue;
      seen[k] = 1;
      prev[k] = cur;
      queue.push(k);
    }
  }
  if (!seen[target]) return null;
  const path: Cell[] = [];
  for (let k = target; k !== -1; k = prev[k]) path.push({ col: k % COLS, row: Math.floor(k / COLS) });
  path.reverse();
  return path;
}

/** Todas as células alcançáveis a partir de uma origem (usado para validar o mapa). */
export function reachable(from: Cell): Set<number> {
  const out = new Set<number>();
  const queue: Cell[] = [from];
  out.add(from.row * COLS + from.col);
  while (queue.length) {
    const { col, row } = queue.shift()!;
    for (const [dc, dr] of DIRS) {
      const nc = col + dc;
      const nr = row + dr;
      const k = nr * COLS + nc;
      if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS || out.has(k) || !isWalkable(nc, nr)) continue;
      out.add(k);
      queue.push({ col: nc, row: nr });
    }
  }
  return out;
}

export const toCell = (x: number, y: number): Cell => ({ col: Math.floor(x / TILE), row: Math.floor(y / TILE) });

/** Linha de visão em pixels: amostra o segmento e verifica paredes/móveis altos. */
export function hasLineOfSight(ax: number, ay: number, bx: number, by: number): boolean {
  const d = Math.hypot(bx - ax, by - ay);
  const steps = Math.ceil(d / 8);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = ax + (bx - ax) * t;
    const y = ay + (by - ay) * t;
    if (!isWalkable(Math.floor(x / TILE), Math.floor(y / TILE))) return false;
  }
  return true;
}
