import Phaser from 'phaser';
import { CATEGORIES } from '../../data/products';
import type { ProductCategory } from '../../types/game';
import {
  CUSTOMER_PALETTES,
  FACELESS_PALETTE,
  FREEZER_MAP,
  FREEZER_PALETTE,
  HUMAN_FRAMES,
  KEYS_MAP,
  KEYS_PALETTE,
  MASCOT_DEFLATED,
  MASCOT_MAP,
  MASCOT_PALETTE,
  PLAYER_PALETTE,
  SHADOW_MAP,
  SHADOW_PALETTE,
  type Palette,
  type PixelMap,
} from './sprites';

type Ctx = CanvasRenderingContext2D;

/** Gerador determinístico simples para ruído de textura (sempre igual). */
function noise(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function canvasTexture(scene: Phaser.Scene, key: string, w: number, h: number, draw: (ctx: Ctx) => void) {
  if (scene.textures.exists(key)) return scene.textures.get(key) as Phaser.Textures.CanvasTexture;
  const tex = scene.textures.createCanvas(key, w, h)!;
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  tex.refresh();
  return tex;
}

function rect(ctx: Ctx, color: string, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function drawPixelMap(ctx: Ctx, map: PixelMap, palette: Palette, ox = 0, oy = 0, scale = 2) {
  map.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const color = palette[row[x]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(ox + x * scale, oy + y * scale, scale, scale);
    }
  });
}

export const HUMAN_FRAME_NAMES = ['down0', 'down1', 'up0', 'up1', 'side0', 'side1'] as const;

/** Folha de sprites de personagem (6 quadros de 32×32). */
function humanSheet(scene: Phaser.Scene, key: string, palette: Palette) {
  const tex = canvasTexture(scene, key, 32 * HUMAN_FRAME_NAMES.length, 32, (ctx) => {
    HUMAN_FRAME_NAMES.forEach((name, i) => drawPixelMap(ctx, HUMAN_FRAMES[name], palette, i * 32, 0));
  });
  HUMAN_FRAME_NAMES.forEach((name, i) => {
    if (!tex.has(name)) tex.add(name, 0, i * 32, 0, 32, 32);
  });
  for (const dir of ['down', 'up', 'side']) {
    const animKey = `${key}-walk-${dir}`;
    if (!scene.anims.exists(animKey)) {
      scene.anims.create({
        key: animKey,
        frames: [{ key, frame: `${dir}0` }, { key, frame: `${dir}1` }],
        frameRate: 7,
        repeat: -1,
      });
    }
  }
}

const CATEGORY_COLORS: Record<ProductCategory, string[]> = {
  biscoitos: ['#ffb347', '#e8743b', '#ffd166', '#c97b3a', '#fff1c1'],
  limpeza: ['#4dd0ff', '#2e86de', '#a3f7bf', '#ffffff', '#54a0ff'],
  enlatados: ['#ff5e5e', '#c0392b', '#f6e58d', '#e17055', '#d63031'],
  higiene: ['#b388ff', '#f8a5c2', '#ffffff', '#7ed6df', '#e056fd'],
};

function drawShelf(ctx: Ctx, cat: ProductCategory, variant: number) {
  const r = noise(variant * 31 + cat.length * 7);
  rect(ctx, '#2c3140', 0, 0, 32, 32);
  rect(ctx, '#596178', 0, 0, 32, 2);
  rect(ctx, '#596178', 0, 30, 32, 2);
  rect(ctx, '#3d4457', 15, 0, 2, 32); // divisória central da gôndola dupla
  const colors = CATEGORY_COLORS[cat];
  for (let y = 3; y < 29; y += 7) {
    for (let x = 1; x < 31; x += 5) {
      if (x > 12 && x < 18) continue;
      if (r() < 0.1) continue; // espaço vazio na prateleira
      const c = colors[Math.floor(r() * colors.length)];
      rect(ctx, c, x, y, 4, 6);
      rect(ctx, 'rgba(255,255,255,0.35)', x, y, 4, 1);
      rect(ctx, 'rgba(0,0,0,0.25)', x + 3, y + 1, 1, 5);
    }
  }
}

function blob(ctx: Ctx, color: string, highlight: string, seed: number, alpha = 0.85) {
  const r = noise(seed);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(10 + r() * 12, 10 + r() * 12, 5 + r() * 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.6;
  ctx.fillStyle = highlight;
  ctx.fillRect(10 + Math.floor(r() * 6), 9 + Math.floor(r() * 4), 4, 2);
  ctx.fillRect(18, 18, 2, 2);
  ctx.globalAlpha = 1;
}

function wallBase(ctx: Ctx) {
  rect(ctx, '#251b38', 0, 0, 32, 32);
  rect(ctx, '#3a2d58', 0, 0, 32, 4);
  ctx.fillStyle = '#1d152c';
  for (let y = 8; y < 32; y += 8) ctx.fillRect(0, y, 32, 1);
  for (let y = 4, o = 0; y < 32; y += 8, o ^= 1) for (let x = o * 8; x < 32; x += 16) ctx.fillRect(x, y, 1, 8);
}

/** Gera TODAS as texturas do jogo. Chamado uma vez na BootScene. */
export function generateTextures(scene: Phaser.Scene, onProgress?: (p: number) => void) {
  const steps: (() => void)[] = [];

  // ---------- Pisos e paredes ----------
  steps.push(() =>
    canvasTexture(scene, 'floor', 32, 32, (ctx) => {
      const r = noise(7);
      rect(ctx, '#cfc9ba', 0, 0, 32, 32);
      rect(ctx, '#b3ab99', 16, 0, 16, 16);
      rect(ctx, '#b3ab99', 0, 16, 16, 16);
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(0, 0, 32, 1);
      ctx.fillRect(0, 0, 1, 32);
      for (let i = 0; i < 10; i++) rect(ctx, 'rgba(90,80,70,0.25)', Math.floor(r() * 32), Math.floor(r() * 32), 1, 1);
    }),
  );
  steps.push(() =>
    canvasTexture(scene, 'floor2', 32, 32, (ctx) => {
      const r = noise(13);
      rect(ctx, '#57525e', 0, 0, 32, 32);
      for (let i = 0; i < 26; i++) rect(ctx, r() < 0.5 ? '#4b4652' : '#68626f', Math.floor(r() * 32), Math.floor(r() * 32), 2, 1);
      rect(ctx, 'rgba(0,0,0,0.15)', 0, 31, 32, 1);
    }),
  );
  steps.push(() => canvasTexture(scene, 'wall', 32, 32, wallBase));
  steps.push(() =>
    canvasTexture(scene, 'window', 32, 32, (ctx) => {
      wallBase(ctx);
      const g = ctx.createLinearGradient(0, 4, 0, 30);
      g.addColorStop(0, '#0e1a33');
      g.addColorStop(1, '#22446b');
      ctx.fillStyle = g;
      ctx.fillRect(2, 6, 28, 22);
      rect(ctx, 'rgba(255,255,255,0.18)', 6, 8, 2, 12);
      rect(ctx, 'rgba(255,61,129,0.45)', 2, 26, 28, 2);
      rect(ctx, '#8a8fa0', 2, 5, 28, 1);
    }),
  );
  steps.push(() =>
    canvasTexture(scene, 'door_front', 32, 32, (ctx) => {
      rect(ctx, '#5f6678', 0, 0, 32, 32);
      rect(ctx, '#1c3350', 3, 4, 26, 26);
      rect(ctx, 'rgba(255,255,255,0.2)', 6, 6, 2, 16);
      rect(ctx, '#c0c0c0', 26, 16, 2, 6);
      rect(ctx, '#3dfcff', 3, 2, 26, 1);
    }),
  );
  steps.push(() =>
    canvasTexture(scene, 'door_front_open', 32, 32, (ctx) => {
      rect(ctx, '#5f6678', 0, 0, 32, 32);
      rect(ctx, '#05080f', 3, 4, 26, 26);
      ctx.fillStyle = 'rgba(120,180,255,0.6)';
      for (let i = 0; i < 9; i++) ctx.fillRect(4 + i * 3, 6 + ((i * 7) % 14), 1, 6);
    }),
  );
  steps.push(() =>
    canvasTexture(scene, 'door_back', 32, 32, (ctx) => {
      rect(ctx, '#596273', 0, 0, 32, 32);
      rect(ctx, '#8a93a5', 4, 14, 24, 3);
      rect(ctx, '#3e4554', 0, 0, 32, 2);
      ctx.fillStyle = '#b8c0cc';
      for (const [x, y] of [[4, 4], [26, 4], [4, 26], [26, 26]]) ctx.fillRect(x, y, 2, 2);
    }),
  );

  // ---------- Móveis ----------
  for (const cat of CATEGORIES) {
    steps.push(() => {
      canvasTexture(scene, `shelf_${cat}_0`, 32, 32, (ctx) => drawShelf(ctx, cat, 1));
      canvasTexture(scene, `shelf_${cat}_1`, 32, 32, (ctx) => drawShelf(ctx, cat, 2));
    });
  }
  const fridgeBase = (ctx: Ctx, open: boolean) => {
    rect(ctx, '#aab3c5', 0, 0, 32, 32);
    rect(ctx, '#7c869a', 0, 0, 3, 32);
    if (!open) {
      rect(ctx, '#7fe9ff', 4, 2, 26, 28);
      const bottles = ['#3b1f0e', '#2ecc71', '#ff9f1a', '#e84393', '#f5f6fa'];
      for (let y = 4; y < 28; y += 9) for (let x = 6, i = y; x < 28; x += 5, i++) rect(ctx, bottles[i % bottles.length], x, y, 3, 7);
      rect(ctx, 'rgba(255,255,255,0.4)', 6, 3, 1, 26);
    } else {
      rect(ctx, '#dffaff', 4, 2, 26, 28);
      rect(ctx, '#8ab4c8', 4, 2, 8, 28);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 6; i++) ctx.fillRect(12 + ((i * 5) % 16), 4 + i * 4, 6, 2);
    }
  };
  steps.push(() => canvasTexture(scene, 'fridge', 32, 32, (ctx) => fridgeBase(ctx, false)));
  steps.push(() => canvasTexture(scene, 'fridge_open', 32, 32, (ctx) => fridgeBase(ctx, true)));
  steps.push(() =>
    canvasTexture(scene, 'counter', 32, 32, (ctx) => {
      rect(ctx, '#8a5a33', 0, 0, 32, 32);
      rect(ctx, '#a8703f', 0, 0, 32, 4);
      rect(ctx, '#6b4226', 0, 26, 32, 6);
      rect(ctx, 'rgba(0,0,0,0.15)', 0, 12, 32, 1);
    }),
  );
  steps.push(() =>
    canvasTexture(scene, 'box', 32, 32, (ctx) => {
      rect(ctx, '#7a5126', 0, 0, 32, 32);
      rect(ctx, '#b07a3c', 1, 1, 14, 14);
      rect(ctx, '#a06d34', 17, 1, 14, 14);
      rect(ctx, '#b88444', 1, 17, 30, 14);
      rect(ctx, '#e0b66a', 7, 1, 2, 14);
      rect(ctx, '#e0b66a', 1, 23, 30, 2);
      rect(ctx, '#ffffff', 20, 4, 8, 4);
    }),
  );
  steps.push(() =>
    canvasTexture(scene, 'table', 32, 32, (ctx) => {
      rect(ctx, '#4a321d', 0, 0, 32, 32);
      rect(ctx, '#6b4a2b', 1, 1, 30, 28);
      ctx.fillStyle = '#5a3d23';
      for (let x = 8; x < 32; x += 8) ctx.fillRect(x, 1, 1, 28);
      rect(ctx, '#f5f5f5', 6, 8, 10, 12); // prancheta/papéis
      rect(ctx, '#9e9e9e', 8, 11, 6, 1);
      rect(ctx, '#9e9e9e', 8, 14, 6, 1);
    }),
  );
  steps.push(() =>
    canvasTexture(scene, 'locker', 32, 32, (ctx) => {
      rect(ctx, '#3d4452', 0, 0, 32, 32);
      rect(ctx, '#5b6475', 1, 1, 30, 30);
      ctx.fillStyle = '#3d4452';
      for (let y = 5; y < 14; y += 3) ctx.fillRect(8, y, 16, 1);
      rect(ctx, '#c9ced8', 25, 16, 2, 6);
    }),
  );
  steps.push(() =>
    canvasTexture(scene, 'panel', 32, 32, (ctx) => {
      wallBase(ctx);
      rect(ctx, '#4a4f5c', 4, 4, 24, 26);
      rect(ctx, '#646b7a', 6, 6, 20, 22);
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.moveTo(16, 9);
      ctx.lineTo(24, 23);
      ctx.lineTo(8, 23);
      ctx.closePath();
      ctx.fill();
      rect(ctx, '#111', 15, 13, 2, 6);
      rect(ctx, '#111', 15, 20, 2, 2);
    }),
  );
  steps.push(() =>
    canvasTexture(scene, 'phone_wall', 32, 32, (ctx) => {
      wallBase(ctx);
      rect(ctx, '#7a1010', 9, 8, 14, 18);
      rect(ctx, '#c62828', 10, 9, 12, 16);
      rect(ctx, '#1b1b1b', 11, 6, 10, 4);
      rect(ctx, '#ffe0e0', 13, 14, 6, 6);
    }),
  );

  // ---------- Objetos ----------
  steps.push(() =>
    canvasTexture(scene, 'register', 32, 32, (ctx) => {
      rect(ctx, '#2a2d36', 6, 8, 20, 18);
      rect(ctx, '#3a3d46', 7, 9, 18, 16);
      rect(ctx, '#0f3d22', 9, 10, 14, 6);
      rect(ctx, '#39ff88', 10, 11, 12, 4);
      ctx.fillStyle = '#9aa0aa';
      for (let y = 18; y < 24; y += 3) for (let x = 9; x < 24; x += 3) ctx.fillRect(x, y, 2, 2);
    }),
  );
  steps.push(() =>
    canvasTexture(scene, 'register_err', 32, 32, (ctx) => {
      rect(ctx, '#2a2d36', 6, 8, 20, 18);
      rect(ctx, '#3a3d46', 7, 9, 18, 16);
      rect(ctx, '#3d0f0f', 9, 10, 14, 6);
      rect(ctx, '#ff3b3b', 10, 11, 12, 4);
      rect(ctx, '#ffffff', 12, 12, 2, 2);
      rect(ctx, '#ffffff', 16, 12, 2, 2);
      ctx.fillStyle = '#9aa0aa';
      for (let y = 18; y < 24; y += 3) for (let x = 9; x < 24; x += 3) ctx.fillRect(x, y, 2, 2);
    }),
  );
  steps.push(() =>
    canvasTexture(scene, 'bucket', 32, 32, (ctx) => {
      rect(ctx, '#c8a165', 20, 2, 2, 22);
      rect(ctx, '#e8e8e8', 16, 22, 10, 6);
      rect(ctx, '#1f5fbf', 4, 14, 14, 14);
      rect(ctx, '#2f80ed', 5, 15, 12, 12);
      rect(ctx, '#7ec8ff', 6, 16, 10, 2);
      rect(ctx, '#ffd23f', 8, 20, 6, 3);
    }),
  );
  for (const cat of CATEGORIES) {
    const color = CATEGORY_COLORS[cat][0];
    steps.push(() => {
      canvasTexture(scene, `pallet_${cat}`, 32, 32, (ctx) => {
        rect(ctx, '#7a5126', 2, 26, 28, 4);
        rect(ctx, '#9c6b3a', 2, 28, 28, 2);
        rect(ctx, '#b07a3c', 3, 6, 12, 20);
        rect(ctx, '#a06d34', 16, 10, 13, 16);
        rect(ctx, color, 5, 12, 8, 5);
        rect(ctx, color, 18, 15, 9, 5);
        rect(ctx, '#e0b66a', 3, 6, 12, 2);
      });
      canvasTexture(scene, `item_${cat}`, 16, 16, (ctx) => {
        rect(ctx, '#3b2a14', 1, 3, 14, 12);
        rect(ctx, '#b07a3c', 2, 4, 12, 10);
        rect(ctx, color, 4, 6, 8, 5);
        rect(ctx, '#ffffff', 5, 7, 3, 1);
      });
    });
  }
  steps.push(() =>
    canvasTexture(scene, 'item_mystery', 16, 16, (ctx) => {
      rect(ctx, '#2a0a33', 1, 2, 14, 13);
      rect(ctx, '#9c27b0', 2, 3, 12, 11);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('?', 5, 12);
    }),
  );
  steps.push(() =>
    canvasTexture(scene, 'item_mop', 16, 16, (ctx) => {
      rect(ctx, '#c8a165', 7, 0, 2, 11);
      rect(ctx, '#e8e8e8', 3, 10, 10, 5);
      rect(ctx, '#bdbdbd', 3, 14, 10, 1);
    }),
  );
  steps.push(() =>
    canvasTexture(scene, 'radio', 32, 32, (ctx) => {
      rect(ctx, '#888', 22, 2, 1, 12);
      rect(ctx, '#4a2a17', 6, 12, 22, 14);
      rect(ctx, '#6b3e26', 7, 13, 20, 12);
      ctx.fillStyle = '#2a170b';
      ctx.beginPath();
      ctx.arc(13, 19, 4, 0, Math.PI * 2);
      ctx.fill();
      rect(ctx, '#ffe14d', 20, 16, 5, 2);
    }),
  );
  steps.push(() => canvasTexture(scene, 'keys', 32, 32, (ctx) => drawPixelMap(ctx, KEYS_MAP, KEYS_PALETTE)));
  steps.push(() =>
    canvasTexture(scene, 'blower', 32, 32, (ctx) => {
      rect(ctx, '#3c4150', 6, 10, 20, 18);
      rect(ctx, '#7d8597', 7, 11, 18, 16);
      ctx.strokeStyle = '#1b1e26';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(16, 19, 6, 0, Math.PI * 2);
      ctx.stroke();
      rect(ctx, '#39ff88', 22, 12, 2, 2);
    }),
  );
  const spillDefs: [string, string, string, number][] = [
    ['spill_water', '#4fc3f7', '#e1f5fe', 0.75],
    ['spill_juice', '#ffa726', '#fff3e0', 0.85],
    ['spill_coffee', '#6d4c41', '#bcaaa4', 0.9],
    ['spill_slime', '#76ff03', '#f4ff81', 0.85],
    ['ice', '#d6f6ff', '#ffffff', 0.7],
  ];
  spillDefs.forEach(([key, c, h, a], i) => steps.push(() => canvasTexture(scene, key, 32, 32, (ctx) => blob(ctx, c, h, 101 + i * 17, a))));

  // ---------- Personagens e ameaças ----------
  steps.push(() => humanSheet(scene, 'player', PLAYER_PALETTE));
  CUSTOMER_PALETTES.forEach((pal, i) => steps.push(() => humanSheet(scene, `cust${i}`, pal)));
  steps.push(() => humanSheet(scene, 'faceless', FACELESS_PALETTE));
  steps.push(() => {
    canvasTexture(scene, 'mascot', 32, 48, (ctx) => drawPixelMap(ctx, MASCOT_MAP, MASCOT_PALETTE));
    canvasTexture(scene, 'mascot_flat', 32, 48, (ctx) => drawPixelMap(ctx, MASCOT_DEFLATED, MASCOT_PALETTE));
  });
  steps.push(() => canvasTexture(scene, 'freezer', 32, 32, (ctx) => drawPixelMap(ctx, FREEZER_MAP, FREEZER_PALETTE)));
  steps.push(() => canvasTexture(scene, 'shadow', 32, 32, (ctx) => drawPixelMap(ctx, SHADOW_MAP, SHADOW_PALETTE)));

  // ---------- Luz e partículas ----------
  steps.push(() =>
    canvasTexture(scene, 'light', 256, 256, (ctx) => {
      const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.45, 'rgba(255,255,255,0.75)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    }),
  );
  steps.push(() =>
    canvasTexture(scene, 'cone', 320, 240, (ctx) => {
      const half = (36 * Math.PI) / 180;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 120);
      ctx.lineTo(320, 120 - Math.tan(half) * 320);
      ctx.lineTo(320, 120 + Math.tan(half) * 320);
      ctx.closePath();
      ctx.clip();
      const g = ctx.createRadialGradient(0, 120, 0, 0, 120, 320);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.6, 'rgba(255,255,255,0.7)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 320, 240);
      ctx.restore();
    }),
  );
  steps.push(() => {
    canvasTexture(scene, 'px', 4, 4, (ctx) => rect(ctx, '#ffffff', 0, 0, 4, 4));
    canvasTexture(scene, 'drop', 2, 8, (ctx) => rect(ctx, '#9fd3ff', 0, 0, 2, 8));
    canvasTexture(scene, 'mist', 24, 24, (ctx) => {
      const g = ctx.createRadialGradient(12, 12, 0, 12, 12, 12);
      g.addColorStop(0, 'rgba(230,250,255,0.9)');
      g.addColorStop(1, 'rgba(230,250,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 24, 24);
    });
    canvasTexture(scene, 'marker', 16, 16, (ctx) => {
      rect(ctx, '#0b0614', 0, 0, 16, 16);
      rect(ctx, '#ffe14d', 1, 1, 14, 14);
      ctx.fillStyle = '#0b0614';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('E', 4, 12);
    });
    canvasTexture(scene, 'alert', 16, 16, (ctx) => {
      rect(ctx, '#0b0614', 0, 0, 16, 16);
      rect(ctx, '#ff3d81', 1, 1, 14, 14);
      rect(ctx, '#ffffff', 7, 3, 2, 7);
      rect(ctx, '#ffffff', 7, 12, 2, 2);
    });
  });

  steps.forEach((step, i) => {
    step();
    onProgress?.((i + 1) / steps.length);
  });
}
