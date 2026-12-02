import type { Rng } from '../../utils/rng';

/**
 * Quadro de luz 3×3: ligar/desligar um disjuntor também inverte os vizinhos
 * (acima, abaixo, esquerda, direita). Objetivo: todos LIGADOS.
 * O tabuleiro é gerado a partir do estado resolvido, então sempre tem solução.
 */
export const BOARD_SIZE = 3;

export function press(board: readonly boolean[], index: number, size = BOARD_SIZE): boolean[] {
  const next = board.slice();
  const r = Math.floor(index / size);
  const c = index % size;
  const toggle = (rr: number, cc: number) => {
    if (rr >= 0 && rr < size && cc >= 0 && cc < size) next[rr * size + cc] = !next[rr * size + cc];
  };
  toggle(r, c);
  toggle(r - 1, c);
  toggle(r + 1, c);
  toggle(r, c - 1);
  toggle(r, c + 1);
  return next;
}

export function isSolved(board: readonly boolean[]): boolean {
  return board.every(Boolean);
}

export function createBoard(rng: Rng, presses: number, size = BOARD_SIZE): boolean[] {
  let board = new Array<boolean>(size * size).fill(true);
  const cells = rng.shuffle([...Array(size * size).keys()]).slice(0, Math.max(1, presses));
  for (const i of cells) board = press(board, i, size);
  if (isSolved(board)) board = press(board, 4 % (size * size), size);
  return board;
}

/** Menor sequência de cliques que resolve (força bruta: 2^9 combinações). Usado em dicas e testes. */
export function solve(board: readonly boolean[], size = BOARD_SIZE): number[] | null {
  const n = size * size;
  let best: number[] | null = null;
  for (let mask = 0; mask < 1 << n; mask++) {
    let b = board.slice();
    const moves: number[] = [];
    for (let i = 0; i < n; i++) if (mask & (1 << i)) {
      b = press(b, i, size);
      moves.push(i);
    }
    if (isSolved(b) && (!best || moves.length < best.length)) best = moves;
  }
  return best;
}
