import type { ProductCategory } from '../../types/game';

/**
 * Mapa do mercadinho "Mercadinho Bom Preço 24h" (fictício).
 * Cada caractere é um tile de 32×32 px.
 *
 *  #  parede          .  piso da loja        ,  piso dos fundos
 *  S  gôndola         F  geladeira           C  balcão do caixa
 *  B  caixas          T  mesa                L  armários
 *  P  quadro de luz   H  telefone de parede  R  porta dos fundos
 *  E  porta da frente W  vitrine/janela      d  passagem interna
 */
export const TILE = 32;

export const MAP_ROWS: readonly string[] = [
  '################################',
  '#,,P,,,BB#,B,,B,,B,,B#LLL,,,,,H#',
  '#,,,,,,,,#,,,,,,,,,,,#,,,,,,,,,#',
  '#,,,,,,,,#,,,,,,,,,,,#,,,,TT,,,#',
  '#,,,,,,,,#,,,,TT,,,,,#,,,,,,,,,#',
  'R,,,,,,,,#,,,,,,,,,BB#,,,,,,,,,#',
  '#BB,,,,,,#B,,,,,,,,,,#,,,,,,,,,#',
  '####d##########d##########d#####',
  '#..............................#',
  '#.............................F#',
  '#........SS..SS..SS..SS.......F#',
  '#........SS..SS..SS..SS.......F#',
  '#........SS..SS..SS..SS.......F#',
  '#........SS..SS..SS..SS.......F#',
  '#CCCCC...SS..SS..SS..SS.......F#',
  '#........SS..SS..SS..SS.......F#',
  '#........SS..SS..SS..SS.......F#',
  '#.............................F#',
  '#..............................#',
  '#..............................#',
  '#..............................#',
  '#WW###EE##WWWW##WWWW##WWWW######',
];

export const COLS = MAP_ROWS[0].length;
export const ROWS = MAP_ROWS.length;
export const WORLD_W = COLS * TILE;
export const WORLD_H = ROWS * TILE;

export const SOLID_TILES = new Set(['#', 'S', 'F', 'C', 'B', 'T', 'L', 'P', 'H', 'R', 'E', 'W']);

export function tileAt(col: number, row: number): string {
  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return '#';
  return MAP_ROWS[row][col];
}

export function isWalkable(col: number, row: number): boolean {
  return !SOLID_TILES.has(tileAt(col, row));
}

export const tileCenter = (col: number, row: number) => ({ x: col * TILE + TILE / 2, y: row * TILE + TILE / 2 });

export type InteractKind =
  | 'register'
  | 'mopStation'
  | 'shelf'
  | 'pallet'
  | 'stockTable'
  | 'noisyBox'
  | 'panel'
  | 'backDoor'
  | 'frontDoor'
  | 'phone'
  | 'radio'
  | 'fridge'
  | 'blower';

export interface InteractableDef {
  id: string;
  kind: InteractKind;
  /** Retângulo em tiles. */
  x: number;
  y: number;
  w: number;
  h: number;
  name: string;
  category?: ProductCategory;
  fridgeIndex?: number;
}

export const STATIC_INTERACTABLES: InteractableDef[] = [
  { id: 'register', kind: 'register', x: 2, y: 14, w: 2, h: 1, name: 'Caixa registradora' },
  { id: 'mop', kind: 'mopStation', x: 1, y: 8, w: 1, h: 1, name: 'Balde e rodo' },
  { id: 'shelf-biscoitos', kind: 'shelf', x: 9, y: 10, w: 2, h: 7, name: 'Gôndola 1 — Biscoitos', category: 'biscoitos' },
  { id: 'shelf-limpeza', kind: 'shelf', x: 13, y: 10, w: 2, h: 7, name: 'Gôndola 2 — Limpeza', category: 'limpeza' },
  { id: 'shelf-enlatados', kind: 'shelf', x: 17, y: 10, w: 2, h: 7, name: 'Gôndola 3 — Enlatados', category: 'enlatados' },
  { id: 'shelf-higiene', kind: 'shelf', x: 21, y: 10, w: 2, h: 7, name: 'Gôndola 4 — Higiene', category: 'higiene' },
  { id: 'pallet-biscoitos', kind: 'pallet', x: 11, y: 1, w: 1, h: 1, name: 'Fardos de Biscoitos', category: 'biscoitos' },
  { id: 'pallet-limpeza', kind: 'pallet', x: 14, y: 1, w: 1, h: 1, name: 'Fardos de Limpeza', category: 'limpeza' },
  { id: 'pallet-enlatados', kind: 'pallet', x: 17, y: 1, w: 1, h: 1, name: 'Fardos de Enlatados', category: 'enlatados' },
  { id: 'pallet-higiene', kind: 'pallet', x: 20, y: 1, w: 1, h: 1, name: 'Fardos de Higiene', category: 'higiene' },
  { id: 'stock-table', kind: 'stockTable', x: 14, y: 4, w: 2, h: 1, name: 'Mesa de conferência' },
  { id: 'noisy-box', kind: 'noisyBox', x: 19, y: 5, w: 2, h: 1, name: 'Caixas do fundo' },
  { id: 'panel', kind: 'panel', x: 3, y: 1, w: 1, h: 1, name: 'Quadro de luz' },
  { id: 'back-door', kind: 'backDoor', x: 0, y: 5, w: 1, h: 1, name: 'Porta dos fundos' },
  { id: 'front-door', kind: 'frontDoor', x: 6, y: 21, w: 2, h: 1, name: 'Porta da frente' },
  { id: 'phone', kind: 'phone', x: 30, y: 1, w: 1, h: 1, name: 'Telefone' },
  { id: 'radio', kind: 'radio', x: 26, y: 3, w: 2, h: 1, name: 'Rádio da copa' },
  { id: 'fridge-0', kind: 'fridge', x: 30, y: 9, w: 1, h: 3, name: 'Geladeira 1 (bebidas)', fridgeIndex: 0 },
  { id: 'fridge-1', kind: 'fridge', x: 30, y: 12, w: 1, h: 3, name: 'Geladeira 2 (laticínios)', fridgeIndex: 1 },
  { id: 'fridge-2', kind: 'fridge', x: 30, y: 15, w: 1, h: 3, name: 'Freezer', fridgeIndex: 2 },
  { id: 'blower', kind: 'blower', x: 9, y: 20, w: 1, h: 1, name: 'Soprador do boneco' },
];

export interface Zone {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export const ZONES: Zone[] = [
  { name: 'Depósito', x: 1, y: 1, w: 8, h: 6 },
  { name: 'Estoque', x: 10, y: 1, w: 11, h: 6 },
  { name: 'Área de Funcionários', x: 22, y: 1, w: 9, h: 6 },
  { name: 'Caixa', x: 1, y: 8, w: 7, h: 10 },
  { name: 'Corredores', x: 8, y: 8, w: 16, h: 10 },
  { name: 'Geladeiras', x: 24, y: 8, w: 7, h: 10 },
  { name: 'Entrada', x: 1, y: 18, w: 30, h: 3 },
];

export function zoneAt(col: number, row: number): string {
  return ZONES.find((z) => col >= z.x && col < z.x + z.w && row >= z.y && row < z.y + z.h)?.name ?? 'Loja';
}

export const PLAYER_SPAWN = { col: 26, row: 5 };
export const CUSTOMER_SPAWN = { col: 6, row: 20 };
export const CUSTOMER_EXIT = { col: 7, row: 20 };
export const QUEUE_SPOTS = [
  { col: 3, row: 15 },
  { col: 3, row: 16 },
  { col: 3, row: 17 },
  { col: 3, row: 18 },
];
export const FACELESS_SPOT = { col: 5, row: 15 };
export const MASCOT_HOME = { col: 9, row: 19 };
export const SHADOW_SPAWN = { col: 15, row: 3 };

/** Lugares onde as chaves podem ter sido esquecidas (sorteado pela semente). */
export const KEY_SPOTS = [
  { col: 29, row: 3, hint: 'na Área de Funcionários, perto do telefone' },
  { col: 2, row: 13, hint: 'atrás do balcão do caixa' },
  { col: 12, row: 5, hint: 'no chão do Estoque' },
  { col: 28, row: 10, hint: 'perto das geladeiras' },
  { col: 6, row: 4, hint: 'no Depósito' },
  { col: 25, row: 19, hint: 'no canto da entrada, perto da vitrine' },
  { col: 16, row: 8, hint: 'no começo do corredor 2' },
];

/** Pontos candidatos para sujeiras no piso da loja. */
export const SPILL_SPOTS = [
  { col: 11, row: 11 }, { col: 12, row: 14 }, { col: 15, row: 12 }, { col: 16, row: 15 },
  { col: 19, row: 11 }, { col: 20, row: 13 }, { col: 24, row: 9 }, { col: 26, row: 15 },
  { col: 27, row: 19 }, { col: 14, row: 18 }, { col: 18, row: 19 }, { col: 5, row: 9 },
  { col: 23, row: 12 }, { col: 11, row: 18 }, { col: 7, row: 11 }, { col: 25, row: 13 },
];

/** Corredor ao lado de cada gôndola (para "produtos caindo" e "cliente que sumiu"). */
export const AISLE_OF: Record<ProductCategory, { col: number; rows: [number, number] }> = {
  biscoitos: { col: 11, rows: [10, 16] },
  limpeza: { col: 15, rows: [10, 16] },
  enlatados: { col: 19, rows: [10, 16] },
  higiene: { col: 23, rows: [10, 16] },
};

export const ENTRANCE_PUDDLES = [
  { col: 6, row: 19 },
  { col: 8, row: 20 },
];

/** Lâmpadas (posições em tiles) — iluminação e efeito de piscar. */
export const LAMPS = [
  { col: 4, row: 10, room: 'shop' }, { col: 11, row: 9, room: 'shop' }, { col: 16, row: 9, room: 'shop' },
  { col: 21, row: 9, room: 'shop' }, { col: 26, row: 10, room: 'shop' }, { col: 11, row: 16, room: 'shop' },
  { col: 16, row: 16, room: 'shop' }, { col: 21, row: 16, room: 'shop' }, { col: 26, row: 15, room: 'shop' },
  { col: 4, row: 18, room: 'shop' }, { col: 15, row: 19, room: 'shop' }, { col: 26, row: 19, room: 'shop' },
  { col: 4, row: 3, room: 'back' }, { col: 15, row: 3, room: 'back' }, { col: 26, row: 3, room: 'back' },
] as const;
