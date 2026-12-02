import Phaser from 'phaser';
import { CATEGORIES, CATEGORY_INFO } from '../../data/products';
import { COLS, MAP_ROWS, ROWS, SOLID_TILES, STATIC_INTERACTABLES, TILE, tileCenter } from './storeMap';

export interface MapObjects {
  solids: Phaser.Physics.Arcade.StaticGroup;
  fridgeTiles: Phaser.GameObjects.Image[][];
  frontDoor: Phaser.GameObjects.Image[];
  register: Phaser.GameObjects.Image;
  radio: Phaser.GameObjects.Image;
  noisyBox: Phaser.GameObjects.Image;
  blower: Phaser.GameObjects.Image;
}

const FONT = '"VT323", "Courier New", monospace';

/** Desenha o mapa a partir da grade de texto e cria as colisões. */
export function buildMap(scene: Phaser.Scene): MapObjects {
  const fridgeTiles: Phaser.GameObjects.Image[][] = [[], [], []];
  const frontDoor: Phaser.GameObjects.Image[] = [];
  const shelfCat = (col: number) => (col <= 10 ? 'biscoitos' : col <= 14 ? 'limpeza' : col <= 18 ? 'enlatados' : 'higiene');

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const ch = MAP_ROWS[r][c];
      const x = c * TILE;
      const y = r * TILE;
      const backroom = r <= 6 || ch === ',' || (ch === 'd' && r === 7);
      if (!['#', 'W', 'E', 'R', 'P', 'H'].includes(ch)) {
        scene.add.image(x, y, backroom ? 'floor2' : 'floor').setOrigin(0).setDepth(0);
      }
      let key: string | null = null;
      switch (ch) {
        case '#':
          key = 'wall';
          break;
        case 'W':
          key = 'window';
          break;
        case 'E':
          key = 'door_front';
          break;
        case 'R':
          key = 'door_back';
          break;
        case 'P':
          key = 'panel';
          break;
        case 'H':
          key = 'phone_wall';
          break;
        case 'S':
          key = `shelf_${shelfCat(c)}_${(r + c) % 2}`;
          break;
        case 'F':
          key = 'fridge';
          break;
        case 'C':
          key = 'counter';
          break;
        case 'B':
          key = 'box';
          break;
        case 'T':
          key = 'table';
          break;
        case 'L':
          key = 'locker';
          break;
      }
      if (key) {
        const img = scene.add.image(x, y, key).setOrigin(0).setDepth(1);
        if (ch === 'F') fridgeTiles[r <= 11 ? 0 : r <= 14 ? 1 : 2].push(img);
        if (ch === 'E') frontDoor.push(img);
      }
    }
  }

  // Colisões: une tiles sólidos consecutivos de cada linha em um retângulo.
  const solids = scene.physics.add.staticGroup();
  for (let r = 0; r < ROWS; r++) {
    let start = -1;
    for (let c = 0; c <= COLS; c++) {
      const solid = c < COLS && SOLID_TILES.has(MAP_ROWS[r][c]);
      if (solid && start < 0) start = c;
      if (!solid && start >= 0) {
        const w = (c - start) * TILE;
        const zone = scene.add.zone(start * TILE + w / 2, r * TILE + TILE / 2, w, TILE);
        solids.add(zone);
        start = -1;
      }
    }
  }

  // Objetos decorativos/interativos.
  const reg = tileCenter(2, 14);
  const register = scene.add.image(reg.x + 16, reg.y - 4, 'register').setDepth(2);
  const mop = tileCenter(1, 8);
  scene.add.image(mop.x, mop.y, 'bucket').setDepth(2);
  for (const def of STATIC_INTERACTABLES.filter((d) => d.kind === 'pallet')) {
    const p = tileCenter(def.x, def.y);
    scene.add.image(p.x, p.y, `pallet_${def.category}`).setDepth(2);
  }
  const radioPos = tileCenter(26, 3);
  const radio = scene.add.image(radioPos.x + 16, radioPos.y - 2, 'radio').setDepth(2);
  const nb = tileCenter(19, 5);
  const noisyBox = scene.add.image(nb.x + 16, nb.y, 'box').setDepth(2);
  const bl = tileCenter(9, 20);
  const blower = scene.add.image(bl.x, bl.y, 'blower').setDepth(2);

  // Placas e letreiros (texto do mundo).
  const label = (text: string, x: number, y: number, color: string, size = 18) =>
    scene.add
      .text(x, y, text, { fontFamily: FONT, fontSize: `${size}px`, color, stroke: '#0b0614', strokeThickness: 4, resolution: 2 })
      .setOrigin(0.5)
      .setDepth(3);
  CATEGORIES.forEach((cat, i) => {
    const col = 9 + i * 4;
    const color = '#' + CATEGORY_INFO[cat].color.toString(16).padStart(6, '0');
    label(`${i + 1} ${CATEGORY_INFO[cat].label.toUpperCase()}`, (col + 1) * TILE, 9.55 * TILE, color, 16);
  });
  label('DEPÓSITO', 4.5 * TILE, 6.5 * TILE, '#b8b3c4', 16);
  label('ESTOQUE', 15.5 * TILE, 6.5 * TILE, '#b8b3c4', 16);
  label('FUNCIONÁRIOS', 26.5 * TILE, 6.5 * TILE, '#b8b3c4', 16);
  label('CAIXA', 3 * TILE, 12.6 * TILE, '#39ff88', 16);
  label('GELADEIRAS', 27.5 * TILE, 8.5 * TILE, '#7fe9ff', 16);
  label('OFERTA! R$ 4,99', 15.5 * TILE, 17.6 * TILE, '#ffe14d', 16);
  const neon = label('ABERTO 24H', 7 * TILE, 20.45 * TILE, '#ff3d81', 22);
  neon.setDepth(960); // o letreiro neon brilha acima da escuridão
  scene.add
    .text(26.5 * TILE, 1.5 * TILE, '"SORRIA, VOCÊ ESTÁ\nSENDO OBSERVADO"', {
      fontFamily: FONT,
      fontSize: '12px',
      color: '#8f87a3',
      align: 'center',
      resolution: 2,
    })
    .setOrigin(0.5)
    .setDepth(3);

  return { solids, fridgeTiles, frontDoor, register, radio, noisyBox, blower };
}
