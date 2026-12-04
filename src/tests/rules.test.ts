import { describe, expect, it } from 'vitest';
import { ChaosMeter, chaosTier, pressurePerSecond } from '../game/systems/ChaosSystem';
import { ShiftController, emptyStats } from '../game/systems/ShiftController';
import { computeScore, rateRun } from '../game/systems/ScoreSystem';
import { evaluateAchievements } from '../data/achievements';
import { EMPTY_RECORDS } from '../services/storage';
import type { RunResult } from '../types/game';
import { offlineWeather } from '../services/weatherService';

const noPressure = { events: 0, waitingCustomers: [], extraSpills: 0 };

describe('Medidor de caos', () => {
  it('faixas com nome', () => {
    expect(chaosTier(0)).toBe(0);
    expect(chaosTier(30)).toBe(1);
    expect(chaosTier(60)).toBe(2);
    expect(chaosTier(80)).toBe(3);
    expect(chaosTier(95)).toBe(4);
  });
  it('sobe com pressão, cai sem pressão e fica entre 0 e 100', () => {
    const m = new ChaosMeter(10);
    m.tick(10, 2);
    expect(m.value).toBeCloseTo(30);
    m.tick(10, 0);
    expect(m.value).toBeCloseTo(26.5);
    m.add(500);
    expect(m.value).toBe(100);
    expect(m.maxed).toBe(true);
    m.relieve(500);
    expect(m.value).toBe(0);
    expect(m.peak).toBe(100);
  });
  it('clientes com pouca paciência e tarefas ignoradas no fim pesam mais', () => {
    const calm = pressurePerSecond({ events: 0, waitingCustomers: [0.2], extraSpills: 0, pendingObjectives: 3, progress: 0.3 });
    const late = pressurePerSecond({ events: 0, waitingCustomers: [0.9], extraSpills: 0, pendingObjectives: 3, progress: 0.9 });
    expect(late).toBeGreaterThan(calm);
  });
  it('dificuldade multiplica o ganho de caos', () => {
    const easy = new ShiftController(1, ['biscoitos', 'limpeza']);
    const hard = new ShiftController(5, ['biscoitos', 'limpeza', 'enlatados']);
    easy.mistake();
    hard.mistake();
    expect(hard.chaos.value).toBeGreaterThan(easy.chaos.value);
  });
});

describe('Regras do turno', () => {
  it('fechamento só libera depois das obrigatórias', () => {
    const c = new ShiftController(2, ['biscoitos', 'limpeza']);
    expect(c.closingUnlocked()).toBe(false);
    for (let i = 0; i < c.diff.serveTarget; i++) c.customerServed(true, 5);
    c.restocked('biscoitos');
    c.restocked('limpeza');
    expect(c.restocked('limpeza')).toBe(false);
    for (let i = 0; i < c.diff.cleanTarget; i++) c.spillCleaned();
    expect(c.closingUnlocked()).toBe(false);
    c.stockChecked();
    expect(c.closingUnlocked()).toBe(true);
    expect(c.canLockFrontDoor()).toBe(false);
    c.completeClosing('keys');
    c.completeClosing('thermostat');
    c.completeClosing('backDoor');
    expect(c.canLockFrontDoor()).toBe(true);
    const views = c.objectiveViews();
    expect(views.find((v) => v.id === 'frontDoor')?.locked).toBe(false);
  });
  it('"próximo passo" guia das tarefas até a porta da frente, na ordem', () => {
    const c = new ShiftController(2, ['biscoitos', 'limpeza']);
    expect(c.nextStep().stage).toBe('tasks');
    expect(c.nextStep().title).toContain('faltam 4');
    expect(c.missingTasks()).toHaveLength(4);
    expect(c.missingTasks()[1]).toBe('prateleiras 0/2');
    for (let i = 0; i < c.diff.serveTarget; i++) c.customerServed(true, 5);
    c.restocked('biscoitos');
    c.restocked('limpeza');
    for (let i = 0; i < c.diff.cleanTarget; i++) c.spillCleaned();
    expect(c.nextStep().title).toContain('falta 1');
    expect(c.missingTasks()[0]).toMatch(/^estoque/);
    for (let i = 0; i < c.diff.stockTarget; i++) c.stockChecked();
    const order: string[] = [];
    for (const step of ['keys', 'thermostat', 'backDoor'] as const) {
      order.push(c.nextStep().stage);
      c.completeClosing(step);
    }
    order.push(c.nextStep().stage);
    expect(order).toEqual(['keys', 'thermostat', 'backDoor', 'frontDoor']);
    expect(c.nextStep().title).toMatch(/porta da frente/);
  });
  it('tempo esgotado e caos máximo encerram o turno', () => {
    const c = new ShiftController(3, ['biscoitos']);
    expect(c.tick(10, noPressure)).toBeNull();
    expect(c.clock).not.toBe('03:17');
    expect(c.tick(c.duration, noPressure)).toBe('time');
    const d = new ShiftController(3, ['biscoitos']);
    expect(d.tick(1, { events: 500, waitingCustomers: [], extraSpills: 0 })).toBe('chaos');
    // Regressão: um erro que leva a 100% perde mesmo se o decaimento baixar no mesmo quadro.
    const e = new ShiftController(3, ['biscoitos']);
    e.chaos.add(200);
    expect(e.tick(0.016, noPressure)).toBe('chaos');
  });
  it('capturas perdoadas dependem da dificuldade', () => {
    const calm = new ShiftController(1, []);
    expect(calm.capture()).toBe(true);
    expect(calm.capture()).toBe(true);
    expect(calm.capture()).toBe(false);
    const panic = new ShiftController(4, []);
    expect(panic.capture()).toBe(false);
  });
});

function fakeResult(patch: Partial<RunResult> = {}, stats: Partial<RunResult['stats']> = {}): RunResult {
  return {
    outcome: 'victory',
    capturedBy: null,
    mode: 'free',
    seed: 'TEST',
    dateKey: null,
    difficulty: 3,
    score: 1000,
    scoreBreakdown: [],
    rating: { id: 'employee', title: 'Funcionário do Mês', blurb: '' },
    survivedSeconds: 250,
    shiftSeconds: 330,
    clockAtEnd: '05:20',
    stats: { ...emptyStats(), ...stats },
    events: [],
    weather: offlineWeather(),
    influence: null,
    lossExplanation: null,
    tips: [],
    unlockedAchievements: [],
    finishedAt: 1,
    ...patch,
  };
}

describe('Pontuação e avaliações', () => {
  it('vitória vale mais que derrota com as mesmas ações', () => {
    const stats = { ...emptyStats(), customersServed: 4, restocksDone: 2, spillsCleaned: 3, stockChecksDone: 1, eventsResolved: 3, peakChaos: 40 };
    const win = computeScore({ stats, outcome: 'victory', difficulty: 2, closingSteps: 4, survivedFraction: 0.8, secondsLeft: 60 });
    const lose = computeScore({ stats, outcome: 'time', difficulty: 2, closingSteps: 1, survivedFraction: 1, secondsLeft: 0 });
    expect(win.total).toBeGreaterThan(lose.total);
    expect(win.breakdown.find((b) => b.label === 'Tempo restante')?.value).toBe(180);
  });
  it('erros descontam e a pontuação nunca é negativa', () => {
    const stats = { ...emptyStats(), mistakes: 50, customersLost: 10 };
    expect(computeScore({ stats, outcome: 'chaos', difficulty: 5, closingSteps: 0, survivedFraction: 0.1, secondsLeft: 0 }).total).toBe(0);
  });
  it('multiplicador da dificuldade', () => {
    const stats = { ...emptyStats(), customersServed: 5 };
    const a = computeScore({ stats, outcome: 'time', difficulty: 2, closingSteps: 0, survivedFraction: 1, secondsLeft: 0 }).total;
    const b = computeScore({ stats, outcome: 'time', difficulty: 5, closingSteps: 0, survivedFraction: 1, secondsLeft: 0 }).total;
    expect(b).toBe(a * 2);
  });
  it('títulos engraçados por desfecho', () => {
    const base = emptyStats();
    expect(rateRun({ outcome: 'captured', capturedBy: 'freezer', stats: base, difficulty: 2 }).title).toBe('Demitido pelo Freezer');
    expect(rateRun({ outcome: 'chaos', capturedBy: null, stats: base, difficulty: 2 }).title).toBe('Pior Plantonista da História');
    expect(rateRun({ outcome: 'victory', capturedBy: null, stats: { ...base, peakChaos: 92, mistakes: 1 }, difficulty: 2 }).title).toBe('Sobreviveu por Acidente');
    expect(rateRun({ outcome: 'victory', capturedBy: null, stats: base, difficulty: 3 }).title).toBe('Lenda do Turno da Madrugada');
    expect(rateRun({ outcome: 'victory', capturedBy: null, stats: base, difficulty: 1 }).title).toBe('Funcionário do Mês');
    expect(rateRun({ outcome: 'time', capturedBy: null, stats: base, difficulty: 1 }).title).toBe('Ainda Está Fechando a Loja');
  });
});

describe('Conquistas', () => {
  it('desbloqueia por situação e não repete as já obtidas', () => {
    const r = fakeResult({}, { blackoutsSurvived: 1, customersLost: 0, maxWaitSeconds: 10, spillsLeft: 0, peakChaos: 95 });
    const got = evaluateAchievements(r, { ...EMPTY_RECORDS, shiftsPlayed: 1 }, {});
    expect(got).toEqual(expect.arrayContaining(['first-shift', 'blackout', 'no-wait', 'clean-store', 'max-chaos', 'untouched']));
    expect(got).not.toContain('veteran');
    const again = evaluateAchievements(r, { ...EMPTY_RECORDS, shiftsPlayed: 10 }, { 'first-shift': 1 });
    expect(again).not.toContain('first-shift');
    expect(again).toContain('veteran');
  });
  it('derrota pelo freezer tem conquista secreta', () => {
    const r = fakeResult({ outcome: 'captured', capturedBy: 'freezer' });
    expect(evaluateAchievements(r, EMPTY_RECORDS, {})).toContain('freezer-fired');
  });
});
