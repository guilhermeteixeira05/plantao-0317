import { describe, expect, it } from 'vitest';
import { createRng, hashString, isValidSeedCode, randomSeedCode } from '../utils/rng';
import { clockFromProgress, formatMoney } from '../utils/format';
import { isValidDateKey, toDateKey } from '../utils/date';
import { buildEventSchedule, EventDirector } from '../game/events/EventDirector';
import { EVENT_CATALOG, EVENT_IDS } from '../game/events/eventCatalog';
import { EVENT_HANDLERS } from '../game/events/eventHandlers';
import { createShiftPlan } from '../game/core/shiftPlan';
import { dailySession, freeSession, parseLaunchParams, seedLink } from '../features/daily-challenge/dailyChallenge';
import { offlineWeather } from '../services/weatherService';
import type { WeatherContext } from '../types/game';

const rain: WeatherContext = { ...offlineWeather(), source: 'live', city: 'Belém', condition: 'rain', label: 'chuva', temperatureC: 24, weatherCode: 63 };
const storm: WeatherContext = { ...rain, condition: 'storm', weatherCode: 95 };

describe('RNG determinístico', () => {
  it('mesma semente gera a mesma sequência', () => {
    const a = createRng('DIARIO-2026-11-30');
    const b = createRng('DIARIO-2026-11-30');
    expect(Array.from({ length: 20 }, () => a.next())).toEqual(Array.from({ length: 20 }, () => b.next()));
  });
  it('sementes diferentes geram sequências diferentes', () => {
    expect(createRng('A').next()).not.toEqual(createRng('B').next());
    expect(hashString('2026-11-30')).not.toEqual(hashString('2026-12-01'));
  });
  it('int/range respeitam limites e fork é independente', () => {
    const r = createRng('x');
    for (let i = 0; i < 500; i++) {
      const v = r.int(2, 5);
      expect(v).toBeGreaterThanOrEqual(2);
      expect(v).toBeLessThanOrEqual(5);
    }
    const base = createRng('y');
    const f1 = base.fork('events').next();
    base.next();
    expect(base.fork('events').next()).toEqual(f1);
  });
  it('códigos de semente são legíveis e válidos', () => {
    const code = randomSeedCode(6, createRng('k').next);
    expect(isValidSeedCode(code)).toBe(true);
    expect(code).not.toMatch(/[01OI]/);
    expect(isValidSeedCode('ab')).toBe(false);
  });
});

describe('Formatação', () => {
  it('relógio vai de 03:17 a 06:00', () => {
    expect(clockFromProgress(0)).toBe('03:17');
    expect(clockFromProgress(1)).toBe('06:00');
    expect(clockFromProgress(0.5)).toBe('04:38');
  });
  it('dinheiro em reais', () => {
    expect(formatMoney(1249)).toBe('R$ 12,49');
    expect(formatMoney(5)).toBe('R$ 0,05');
  });
  it('datas do desafio', () => {
    expect(toDateKey(new Date(2026, 10, 30))).toBe('2026-11-30');
    expect(isValidDateKey('2026-02-30')).toBe(false);
    expect(isValidDateKey('2026-11-30')).toBe(true);
  });
});

describe('Sistema de eventos', () => {
  it('todo evento do catálogo tem implementação', () => {
    for (const id of EVENT_IDS) expect(EVENT_HANDLERS[id]).toBeDefined();
    expect(EVENT_IDS.length).toBeGreaterThanOrEqual(10);
  });
  it('agenda é determinística para a mesma semente', () => {
    const mk = () => buildEventSchedule({ rng: createRng('S1'), difficulty: 3, eventCount: 9, influence: null });
    expect(mk()).toEqual(mk());
  });
  it('agenda respeita quantidade, ordem temporal, apagão garantido e sem repetição seguida', () => {
    for (let d = 1 as 1 | 2 | 3 | 4 | 5; d <= 5; d = (d + 1) as 1 | 2 | 3 | 4 | 5) {
      for (let s = 0; s < 40; s++) {
        const sch = buildEventSchedule({ rng: createRng(`seed-${s}`), difficulty: d, eventCount: 5 + d * 2, influence: null });
        expect(sch).toHaveLength(5 + d * 2);
        for (let i = 1; i < sch.length; i++) {
          expect(sch[i].at).toBeGreaterThan(sch[i - 1].at);
          expect(sch[i].id).not.toBe(sch[i - 1].id);
        }
        const blackouts = sch.filter((e) => e.id === 'blackout').length;
        expect(blackouts).toBeGreaterThanOrEqual(1);
        expect(blackouts).toBeLessThanOrEqual(d >= 4 ? 2 : 1);
        for (const e of sch) {
          expect(EVENT_CATALOG[e.id].minDifficulty).toBeLessThanOrEqual(d);
          expect(e.at).toBeLessThan(0.87);
        }
        if (d === 1) expect(sch.some((e) => e.id === 'impossible_product')).toBe(false);
        if (d === 5) break;
      }
      if (d === 5) break;
    }
  });
  it('clima real muda os pesos no modo livre (chuva → mais porta aberta pela chuva)', () => {
    let neutral = 0;
    let rainy = 0;
    for (let s = 0; s < 200; s++) {
      neutral += buildEventSchedule({ rng: createRng(`w${s}`), difficulty: 3, eventCount: 9, influence: null }).filter((e) => e.id === 'storm_door').length;
      rainy += buildEventSchedule({ rng: createRng(`w${s}`), difficulty: 3, eventCount: 9, influence: { condition: 'storm', hot: false } }).filter((e) => e.id === 'storm_door').length;
    }
    expect(rainy).toBeGreaterThan(neutral * 2);
  });
  it('o diretor adia a fila inteira sem mudar a ordem', () => {
    const dir = new EventDirector([
      { at: 0.1, id: 'radio' },
      { at: 0.2, id: 'fridge_open' },
      { at: 0.25, id: 'phone_call' },
    ]);
    expect(dir.due(0.15).map((e) => e.id)).toEqual(['radio']);
    // ameaça bloqueada: nada sai e a fila é empurrada
    expect(dir.due(0.3, (e) => e.id !== 'fridge_open')).toEqual([]);
    expect(dir.delay).toBeGreaterThan(0);
    const later = dir.due(0.4);
    expect(later.map((e) => e.id)).toEqual(['fridge_open', 'phone_call']);
    expect(dir.remaining).toBe(0);
  });
});

describe('Desafio diário', () => {
  it('mesmo dia = mesmo turno, independente do clima', () => {
    const a = createShiftPlan(dailySession('2026-11-30', offlineWeather()));
    const b = createShiftPlan(dailySession('2026-11-30', storm));
    expect(a).toEqual(b);
    expect(dailySession('2026-11-30', rain).influence).toBeNull();
  });
  it('dias diferentes = turnos diferentes', () => {
    const a = createShiftPlan(dailySession('2026-11-30', offlineWeather()));
    const b = createShiftPlan(dailySession('2026-12-01', offlineWeather()));
    expect(a.events).not.toEqual(b.events);
  });
  it('no modo livre a chuva real adiciona uma poça na entrada', () => {
    const dry = createShiftPlan(freeSession('ABCD23', 2, offlineWeather()));
    const wet = createShiftPlan(freeSession('ABCD23', 2, rain));
    expect(wet.initialSpills.length).toBe(dry.initialSpills.length + 1);
  });
  it('semente compartilhada usa a influência do link, não o clima local (amigos jogam igual)', () => {
    const mine = freeSession('K7QZP3', 3, rain); // eu joguei com chuva real
    const link = seedLink('K7QZP3', 3, mine.influence);
    const p = parseLaunchParams(link.slice(link.indexOf('?')));
    expect(p).toMatchObject({ type: 'seed', influence: { condition: 'rain', hot: false } });
    if (p?.type !== 'seed') throw new Error('link inválido');
    const friend = freeSession(p.code, p.difficulty, storm, true, p.influence); // amigo com tempestade local
    expect(createShiftPlan(friend)).toEqual(createShiftPlan(mine));
    expect(freeSession('K7QZP3', 3, rain, true).influence).toBeNull();
  });
  it('lê links de desafio e de semente', () => {
    expect(parseLaunchParams('?desafio=2026-11-30')).toEqual({ type: 'daily', dateKey: '2026-11-30' });
    expect(parseLaunchParams('?semente=k7qzp3&dif=4')).toEqual({ type: 'seed', code: 'K7QZP3', difficulty: 4, influence: null });
    expect(parseLaunchParams('?semente=K7QZP3&dif=2&clima=lava')).toMatchObject({ influence: null });
    expect(parseLaunchParams('?desafio=ontem')).toBeNull();
    expect(parseLaunchParams('')).toBeNull();
  });
  it('plano gera clientes, sujeiras e reposições conforme a dificuldade', () => {
    const p = createShiftPlan(freeSession('ZZZZ', 4, offlineWeather()));
    expect(p.customers).toHaveLength(7);
    expect(p.initialSpills).toHaveLength(3);
    expect(new Set(p.restock).size).toBe(3);
    expect(p.padlockCode).toHaveLength(3);
  });
});
