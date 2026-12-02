import { describe, expect, it } from 'vitest';
import { createRng } from '../utils/rng';
import { createChangePuzzle, evaluateChange, minimalPieces } from '../game/minigames/changeMaking';
import { createBoard, isSolved, press, solve } from '../game/minigames/lightsOut';
import { createFefo, nextCorrect } from '../game/minigames/fefo';
import { createMopGrid, isClean, moveMop, wipeAt } from '../game/minigames/mopGrid';
import { createStockPuzzle } from '../game/minigames/stockCheck';
import { createCardSequence, createPadlockStart, createThermostat, inRange, padlockOpen, thermostatOk } from '../game/minigames/closing';
import {
  COLS,
  CUSTOMER_SPAWN,
  KEY_SPOTS,
  MAP_ROWS,
  PLAYER_SPAWN,
  QUEUE_SPOTS,
  SPILL_SPOTS,
  STATIC_INTERACTABLES,
  AISLE_OF,
  isWalkable,
} from '../game/maps/storeMap';
import { findPath, hasLineOfSight, reachable } from '../game/systems/pathfinding';

describe('Minigame do troco', () => {
  it('troco mínimo com cédulas e moedas do Real', () => {
    expect(minimalPieces(265)).toBe(4); // 2 + 0,50 + 0,10 + 0,05
    expect(minimalPieces(3000)).toBe(2); // 20 + 10
    expect(minimalPieces(30)).toBe(2); // 0,25 + 0,05
  });
  it('avalia troco certo, perfeito e errado', () => {
    expect(evaluateChange([200, 50, 10, 5], 265)).toEqual({ correct: true, perfect: true, givenCents: 265 });
    expect(evaluateChange([100, 100, 50, 10, 5], 265).perfect).toBe(false);
    expect(evaluateChange([200], 265).correct).toBe(false);
  });
  it('quebra-cabeças gerados sempre têm troco positivo e múltiplo de 5 centavos', () => {
    const rng = createRng('troco');
    for (let i = 0; i < 300; i++) {
      const p = createChangePuzzle(rng, { coins: i % 3 === 0, hard: i % 2 === 0 });
      expect(p.changeCents).toBeGreaterThan(0);
      expect(p.changeCents % 5).toBe(0);
      expect(Number.isFinite(minimalPieces(p.changeCents))).toBe(true);
    }
  });
});

describe('Quadro de luz (lights out)', () => {
  it('todo tabuleiro gerado tem solução e não começa resolvido', () => {
    for (let s = 0; s < 100; s++) {
      const b = createBoard(createRng(`lo${s}`), 2 + (s % 4));
      expect(isSolved(b)).toBe(false);
      const sol = solve(b)!;
      expect(sol).not.toBeNull();
      expect(isSolved(sol.reduce((acc, i) => press(acc, i), b))).toBe(true);
    }
  });
});

describe('Outros minigames', () => {
  it('PVPS: ordem correta é do vencimento mais próximo ao mais distante', () => {
    const items = createFefo(createRng('f'), 'biscoitos');
    const order: string[] = [];
    let n;
    while ((n = nextCorrect(items, order))) order.push(n.id);
    const days = order.map((id) => items.find((i) => i.id === id)!.days);
    expect(days).toEqual([...days].sort((a, b) => a - b));
  });
  it('rodo limpa a grade (manchas grudentas precisam de 2 passadas)', () => {
    let g = createMopGrid(createRng('m'), 1);
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < g.dirt.length; i++) g = wipeAt(g, i);
    expect(isClean(g)).toBe(true);
    const g2 = moveMop({ cols: 2, rows: 1, dirt: [0, 1], cursor: 0 }, 1, 0);
    expect(g2.dirt[1]).toBe(0);
    expect(moveMop(g2, 1, 0)).toBe(g2); // não sai da grade
  });
  it('conferência: só as caixas pedidas são corretas e as iscas diferem', () => {
    for (let s = 0; s < 50; s++) {
      const p = createStockPuzzle(createRng(`st${s}`), 3, 12);
      expect(p.boxes).toHaveLength(12);
      expect(p.boxes.filter((b) => b.correct)).toHaveLength(3);
      const wanted = new Set(p.requested.map((r) => `${r.product}|${r.code}`));
      for (const b of p.boxes.filter((x) => !x.correct)) expect(wanted.has(`${b.product}|${b.code}`)).toBe(false);
    }
    const imp = createStockPuzzle(createRng('imp'), 1, 9, 'Guaraná sabor segunda-feira');
    expect(imp.requested[0].product).toBe('Guaraná sabor segunda-feira');
  });
  it('fechamento: termostato, cadeado e maquininha', () => {
    const fr = createThermostat(createRng('t'));
    expect(thermostatOk(fr)).toBe(false);
    expect(fr.every((f) => !inRange(f.temp))).toBe(true);
    const code = [4, 7, 1];
    const start = createPadlockStart(createRng('p'), code);
    expect(padlockOpen(start, code)).toBe(false);
    expect(padlockOpen(code, code)).toBe(true);
    expect(createCardSequence(createRng('c'), 6)).toHaveLength(6);
  });
});

describe('Mapa do mercadinho', () => {
  it('grade retangular', () => {
    for (const row of MAP_ROWS) expect(row.length).toBe(COLS);
  });
  it('todas as áreas e objetos são alcançáveis a partir do ponto inicial', () => {
    const reach = reachable(PLAYER_SPAWN);
    const ok = (c: number, r: number) => reach.has(r * COLS + c);
    for (const def of STATIC_INTERACTABLES) {
      let touch = false;
      for (let y = def.y - 1; y <= def.y + def.h; y++) for (let x = def.x - 1; x <= def.x + def.w; x++) if (ok(x, y)) touch = true;
      expect(touch, `${def.name} inacessível`).toBe(true);
    }
    for (const s of [...KEY_SPOTS, ...SPILL_SPOTS, ...QUEUE_SPOTS, CUSTOMER_SPAWN]) {
      expect(isWalkable(s.col, s.row)).toBe(true);
      expect(ok(s.col, s.row)).toBe(true);
    }
    for (const a of Object.values(AISLE_OF)) for (let r = a.rows[0]; r <= a.rows[1]; r++) expect(isWalkable(a.col, r)).toBe(true);
  });
  it('clientes acham caminho da entrada até o caixa', () => {
    const path = findPath(CUSTOMER_SPAWN, QUEUE_SPOTS[0]);
    expect(path).not.toBeNull();
    expect(path![0]).toEqual(CUSTOMER_SPAWN);
    expect(path![path!.length - 1]).toEqual(QUEUE_SPOTS[0]);
  });
  it('paredes bloqueiam a linha de visão', () => {
    expect(hasLineOfSight(16 * 32, 18 * 32, 20 * 32, 18 * 32)).toBe(true);
    expect(hasLineOfSight(15 * 32, 3 * 32, 15 * 32, 12 * 32)).toBe(false);
  });
});
