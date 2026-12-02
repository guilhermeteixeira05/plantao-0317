// Pixel art ORIGINAL definida em texto: cada caractere é um pixel e a paleta
// diz a cor. Nada de imagens externas — todos os sprites são gerados em
// tempo de execução (ver textureFactory.ts).

export type PixelMap = readonly string[];
export type Palette = Record<string, string>;

const HEAD_DOWN = [
  '................',
  '.....hhhhhh.....',
  '....hhhhhhhh....',
  '....hssssssh....',
  '....skssssks....',
  '....ssssssss....',
  '.....ssmmss.....',
  '......ssss......',
];
const HEAD_UP = [
  '................',
  '.....hhhhhh.....',
  '....hhhhhhhh....',
  '....hhhhhhhh....',
  '....hhhhhhhh....',
  '....shhhhhhs....',
  '.....ssssss.....',
  '......ssss......',
];
const HEAD_SIDE = [
  '................',
  '.....hhhhhh.....',
  '....hhhhhhhh....',
  '....hhhhhhs.....',
  '....hhssskss....',
  '....hsssssss....',
  '.....sssssm.....',
  '......ssss......',
];
const BODY = [
  '....tttttttt....',
  '...ttrrrrrrtt...',
  '...s.rrnnrr.s...',
  '.....rrrrrr.....',
  '.....pppppp.....',
];
const LEGS_A = ['.....pp..pp.....', '.....pp..pp.....', '.....bb..bb.....'];
const LEGS_B = ['....pp....pp....', '....pp....pp....', '...bb......bb...'];

export const HUMAN_FRAMES: Record<string, PixelMap> = {
  down0: [...HEAD_DOWN, ...BODY, ...LEGS_A],
  down1: [...HEAD_DOWN, ...BODY, ...LEGS_B],
  up0: [...HEAD_UP, ...BODY, ...LEGS_A],
  up1: [...HEAD_UP, ...BODY, ...LEGS_B],
  side0: [...HEAD_SIDE, ...BODY, ...LEGS_A],
  side1: [...HEAD_SIDE, ...BODY, ...LEGS_B],
};

/** Plantonista: camisa verde-água, avental vermelho e crachá amarelo. */
export const PLAYER_PALETTE: Palette = {
  h: '#2b1d14',
  s: '#c98a5a',
  k: '#16101c',
  m: '#7a3b2a',
  t: '#1fb5a8',
  r: '#d7263d',
  n: '#ffe14d',
  p: '#26305a',
  b: '#0e0e14',
};

/** Variações de clientes (tons de pele e roupas diversos). */
export const CUSTOMER_PALETTES: Palette[] = [
  { h: '#111111', s: '#8d5524', k: '#0b0b0b', m: '#4a2414', t: '#f2a541', r: '#f2a541', n: '#f2a541', p: '#3b3b58', b: '#1a1a1a' },
  { h: '#d9a066', s: '#f1c27d', k: '#2a1a0a', m: '#a0522d', t: '#6a4c93', r: '#6a4c93', n: '#6a4c93', p: '#2d3142', b: '#222222' },
  { h: '#4b2e1e', s: '#c68642', k: '#1a0f08', m: '#5c2e12', t: '#2a9d8f', r: '#2a9d8f', n: '#2a9d8f', p: '#264653', b: '#111111' },
  { h: '#aaaaaa', s: '#e0ac69', k: '#2a1a0a', m: '#8b4513', t: '#e76f51', r: '#e76f51', n: '#e76f51', p: '#4a4e69', b: '#2b2b2b' },
  { h: '#1d1d1d', s: '#5c3a21', k: '#000000', m: '#2a160a', t: '#ffffff', r: '#3a86ff', n: '#3a86ff', p: '#1d3557', b: '#0d0d0d' },
  { h: '#7b3f00', s: '#ffdbac', k: '#2a1a0a', m: '#c0392b', t: '#8ac926', r: '#8ac926', n: '#8ac926', p: '#5a189a', b: '#1b1b1b' },
];

/** Freguês Sem Rosto: pele cinza e SEM olhos/boca. */
export const FACELESS_PALETTE: Palette = {
  h: '#202028',
  s: '#a7adb5',
  k: '#a7adb5',
  m: '#a7adb5',
  t: '#1b1b2a',
  r: '#1b1b2a',
  n: '#c1121f',
  p: '#15151f',
  b: '#050505',
};

export const MASCOT_MAP: PixelMap = [
  '......yyyy......',
  '.....yyyyyy.....',
  '....rrrrrrrr....',
  '....rwwrrwwr....',
  '....rwkrrwkr....',
  '....rrrrrrrr....',
  '....rkkkkkkr....',
  '....rrkwwkrr....',
  '.....rrrrrr.....',
  '.rr..rrrrrr..rr.',
  '..rr.rrrrrr.rr..',
  '...rrrrrrrrrr...',
  '.....rrrrrr.....',
  '.....ryyyyr.....',
  '.....rrrrrr.....',
  '.....rrrrrr.....',
  '.....ryyyyr.....',
  '.....rrrrrr.....',
  '.....rrrrrr.....',
  '......rrrr......',
  '.....gggggg.....',
  '....gggggggg....',
  '....gddddddg....',
  '....gggggggg....',
];
export const MASCOT_PALETTE: Palette = { y: '#ffd23f', r: '#ee4266', w: '#ffffff', k: '#1a0a12', g: '#7d8597', d: '#3c4150' };

/** Variante "murcha" (soprador desligado). */
export const MASCOT_DEFLATED: PixelMap = [
  ...Array(16).fill('................'),
  '................',
  '....rr......rr..',
  '...rrrrrrrrrrrr.',
  '..rrwkrrrrrrrr..',
  '.....gggggg.....',
  '....gggggggg....',
  '....gddddddg....',
  '....gggggggg....',
];

export const FREEZER_MAP: PixelMap = [
  '................',
  '......cccc......',
  '....cciiiicc....',
  '...ciiiiiiiic...',
  '..ciiwwiiwwiic..',
  '..ciiwkiiwkiic..',
  '..ciiiiiiiiiic..',
  '..ciiikkkkiiic..',
  '..ciiiiiiiiiic..',
  '..ciiiiiiiiiic..',
  '...ciiiiiiiic...',
  '...cicciiccic...',
  '....c..cc..c....',
  '....c..c...c....',
  '.......c........',
  '................',
];
export const FREEZER_PALETTE: Palette = { c: '#5ec8ff', i: '#d8f6ff', w: '#ffffff', k: '#0b2a4a' };

export const SHADOW_MAP: PixelMap = [
  '......dddd......',
  '.....dddddd.....',
  '....dddddddd....',
  '....deddddde....',
  '....dddddddd....',
  '.....dddddd.....',
  '....dddddddd....',
  '...dddddddddd...',
  '..dddddddddddd..',
  '..dd.dddddd.dd..',
  '..d..dddddd..d..',
  '.....dddddd.....',
  '.....dddddd.....',
  '....dddddddd....',
  '...ddd.dd.ddd...',
  '..dd..d..d..dd..',
];
export const SHADOW_PALETTE: Palette = { d: '#07040d', e: '#ff2a6d' };

export const KEYS_MAP: PixelMap = [
  '................',
  '.....oooo.......',
  '....o....o......',
  '....o....o......',
  '.....oooo.......',
  '......yy........',
  '......yyyyy.....',
  '......yy........',
  '......yyy.......',
  '......yy..g.....',
  '.........ggg....',
  '..........g.....',
  '..........gg....',
  '..........g.....',
  '................',
  '................',
];
export const KEYS_PALETTE: Palette = { o: '#c0c0c0', y: '#ffd23f', g: '#9ad1ff' };
