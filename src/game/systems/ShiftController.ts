import type { DifficultyId, NextStepView, ObjectiveView, Outcome, ProductCategory, RunStats } from '../../types/game';
import { DIFFICULTIES, type DifficultyDef } from '../../data/difficulties';
import { CATEGORY_INFO } from '../../data/products';
import { clockFromProgress } from '../../utils/format';
import { clamp } from '../../utils/math';
import { ChaosMeter, pressurePerSecond, type ChaosPressure } from './ChaosSystem';
import { computeScore } from './ScoreSystem';

export interface ClosingState {
  keys: boolean;
  thermostat: boolean;
  backDoor: boolean;
  frontDoor: boolean;
}

export const CHAOS_COST = {
  mistake: 6,
  customerLost: 10,
  captureForgiven: 15,
} as const;

export const CHAOS_RELIEF = {
  task: 6,
  customer: 4,
  event: 7,
  spill: 2,
} as const;

export function emptyStats(): RunStats {
  return {
    customersServed: 0,
    customersLost: 0,
    perfectChange: 0,
    tasksCompleted: 0,
    tasksTotal: 0,
    spillsCleaned: 0,
    spillsLeft: 0,
    restocksDone: 0,
    stockChecksDone: 0,
    eventsTriggered: 0,
    eventsResolved: 0,
    blackoutsSurvived: 0,
    mistakes: 0,
    capturesForgiven: 0,
    peakChaos: 0,
    secondsAtMaxTier: 0,
    facelessHelped: false,
    phoneAnswered: 0,
    maxWaitSeconds: 0,
  };
}

/**
 * Regras do turno, independentes do Phaser: relógio, caos, objetivos,
 * contadores e condições de vitória/derrota. A cena apenas informa o que
 * aconteceu no mundo e consulta o estado.
 */
export class ShiftController {
  readonly diff: DifficultyDef;
  readonly chaos: ChaosMeter;
  readonly stats: RunStats = emptyStats();
  readonly closing: ClosingState = { keys: false, thermostat: false, backDoor: false, frontDoor: false };
  readonly restockPending: ProductCategory[];
  elapsed = 0;
  forgivesLeft: number;

  constructor(difficulty: DifficultyId, restockCategories: ProductCategory[]) {
    this.diff = DIFFICULTIES[difficulty];
    this.chaos = new ChaosMeter(5, this.diff.chaosGain);
    this.restockPending = restockCategories.slice(0, this.diff.restockTarget);
    this.forgivesLeft = this.diff.forgivenCaptures;
  }

  // ---------- tempo ----------
  get duration(): number {
    return this.diff.shiftSeconds;
  }
  get progress(): number {
    return clamp(this.elapsed / this.duration, 0, 1);
  }
  get secondsLeft(): number {
    return Math.max(0, this.duration - this.elapsed);
  }
  get clock(): string {
    return clockFromProgress(this.progress);
  }

  /** Avança o turno. Retorna o desfecho se o turno terminou. */
  tick(dt: number, pressure: Omit<ChaosPressure, 'pendingObjectives' | 'progress'>): Outcome | null {
    this.elapsed += dt;
    const rate = pressurePerSecond({ ...pressure, pendingObjectives: this.pendingMandatoryCount(), progress: this.progress });
    this.chaos.tick(dt, rate);
    this.stats.peakChaos = Math.round(this.chaos.peak);
    this.stats.secondsAtMaxTier = Math.round(this.chaos.secondsAtMaxTier);
    if (this.chaos.maxed) return 'chaos';
    if (this.elapsed >= this.duration) return 'time';
    return null;
  }

  // ---------- objetivos ----------
  get serveDone(): boolean {
    return this.stats.customersServed >= this.diff.serveTarget;
  }
  get restockDone(): boolean {
    return this.restockPending.length === 0;
  }
  get cleanDone(): boolean {
    return this.stats.spillsCleaned >= this.diff.cleanTarget;
  }
  get stockDone(): boolean {
    return this.stats.stockChecksDone >= this.diff.stockTarget;
  }

  mandatoryDone(): boolean {
    return this.serveDone && this.restockDone && this.cleanDone && this.stockDone;
  }

  pendingMandatoryCount(): number {
    return [this.serveDone, this.restockDone, this.cleanDone, this.stockDone].filter((d) => !d).length;
  }

  closingUnlocked(): boolean {
    return this.mandatoryDone();
  }

  canLockFrontDoor(): boolean {
    return this.closing.keys && this.closing.thermostat && this.closing.backDoor;
  }

  closingSteps(): number {
    return Object.values(this.closing).filter(Boolean).length;
  }

  needsRestock(cat: ProductCategory): boolean {
    return this.restockPending.includes(cat);
  }

  // ---------- ações ----------
  customerServed(perfect: boolean, waitSeconds: number): void {
    this.stats.customersServed++;
    if (perfect) this.stats.perfectChange++;
    this.stats.maxWaitSeconds = Math.max(this.stats.maxWaitSeconds, Math.round(waitSeconds));
    this.chaos.relieve(CHAOS_RELIEF.customer);
  }

  customerLost(waitSeconds: number): void {
    this.stats.customersLost++;
    this.stats.maxWaitSeconds = Math.max(this.stats.maxWaitSeconds, Math.round(waitSeconds));
    this.chaos.add(CHAOS_COST.customerLost);
  }

  restocked(cat: ProductCategory): boolean {
    const idx = this.restockPending.indexOf(cat);
    if (idx < 0) return false;
    this.restockPending.splice(idx, 1);
    this.stats.restocksDone++;
    this.chaos.relieve(CHAOS_RELIEF.task);
    return true;
  }

  spillCleaned(): void {
    this.stats.spillsCleaned++;
    this.chaos.relieve(CHAOS_RELIEF.spill);
  }

  stockChecked(): void {
    this.stats.stockChecksDone++;
    this.chaos.relieve(CHAOS_RELIEF.task);
  }

  mistake(extraChaos: number = CHAOS_COST.mistake): void {
    this.stats.mistakes++;
    this.chaos.add(extraChaos);
  }

  eventTriggered(): void {
    this.stats.eventsTriggered++;
  }

  eventResolved(): void {
    this.stats.eventsResolved++;
    this.chaos.relieve(CHAOS_RELIEF.event);
  }

  /** Retorna true se a captura foi perdoada (jogador desmaia e continua). */
  capture(): boolean {
    if (this.forgivesLeft > 0) {
      this.forgivesLeft--;
      this.stats.capturesForgiven++;
      this.chaos.add(CHAOS_COST.captureForgiven);
      return true;
    }
    return false;
  }

  completeClosing(step: keyof ClosingState): void {
    if (!this.closing[step]) {
      this.closing[step] = true;
      this.chaos.relieve(CHAOS_RELIEF.task / 2);
    }
  }

  // ---------- leitura ----------
  objectiveViews(): ObjectiveView[] {
    const d = this.diff;
    const locked = !this.closingUnlocked();
    const pendingRestock = this.restockPending.map((c) => `${CATEGORY_INFO[c].label} (${CATEGORY_INFO[c].shelf})`);
    return [
      {
        id: 'serve',
        label: 'Atender clientes no caixa',
        done: this.serveDone,
        progress: Math.min(this.stats.customersServed, d.serveTarget),
        target: d.serveTarget,
        mandatory: true,
      },
      {
        id: 'restock',
        label: 'Repor prateleiras',
        detail: pendingRestock.length ? `Falta: ${pendingRestock.join(', ')}` : undefined,
        done: this.restockDone,
        progress: d.restockTarget - this.restockPending.length,
        target: d.restockTarget,
        mandatory: true,
      },
      {
        id: 'clean',
        label: 'Limpar sujeiras',
        detail: 'Pegue o rodo no balde perto do caixa',
        done: this.cleanDone,
        progress: Math.min(this.stats.spillsCleaned, d.cleanTarget),
        target: d.cleanTarget,
        mandatory: true,
      },
      {
        id: 'stock',
        label: 'Conferir estoque',
        detail: 'Mesa de conferência no Estoque',
        done: this.stockDone,
        progress: Math.min(this.stats.stockChecksDone, d.stockTarget),
        target: d.stockTarget,
        mandatory: true,
      },
      { id: 'keys', label: 'Achar as chaves', done: this.closing.keys, progress: +this.closing.keys, target: 1, mandatory: true, locked },
      {
        id: 'thermostat',
        label: 'Verificar geladeiras',
        detail: 'Termostato entre 2 °C e 5 °C',
        done: this.closing.thermostat,
        progress: +this.closing.thermostat,
        target: 1,
        mandatory: true,
        locked,
      },
      {
        id: 'backDoor',
        label: 'Trancar porta dos fundos',
        detail: 'Depósito (precisa das chaves)',
        done: this.closing.backDoor,
        progress: +this.closing.backDoor,
        target: 1,
        mandatory: true,
        locked,
      },
      {
        id: 'frontDoor',
        label: 'Trancar a porta da frente',
        detail: 'Último passo: encerra o turno',
        done: this.closing.frontDoor,
        progress: +this.closing.frontDoor,
        target: 1,
        mandatory: true,
        locked: locked || !this.canLockFrontDoor(),
      },
    ];
  }

  /** Tarefas obrigatórias que ainda faltam, em forma curta (ex.: "caixa 1/3"). */
  missingTasks(): string[] {
    const d = this.diff;
    const count = (done: number, target: number) => (target > 1 ? ` ${Math.min(done, target)}/${target}` : '');
    const list: [boolean, string][] = [
      [this.serveDone, `caixa${count(this.stats.customersServed, d.serveTarget)}`],
      [this.restockDone, `prateleiras${count(d.restockTarget - this.restockPending.length, d.restockTarget)}`],
      [this.cleanDone, `sujeiras${count(this.stats.spillsCleaned, d.cleanTarget)}`],
      [this.stockDone, `estoque${count(this.stats.stockChecksDone, d.stockTarget)}`],
    ];
    return list.filter(([done]) => !done).map(([, text]) => text);
  }

  /** O que fazer agora para vencer: primeiro as tarefas, depois o fechamento, na ordem. */
  nextStep(): NextStepView {
    if (!this.closingUnlocked()) {
      const missing = this.missingTasks();
      const n = missing.length;
      const left = n === 1 ? 'falta 1' : `faltam ${n}`;
      return {
        stage: 'tasks',
        title: `Termine as tarefas da lista (${left}) e depois feche a loja`,
        short: `Tarefas: ${left} · depois fechar a loja`,
        detail: `Falta: ${missing.join(' · ')}`,
      };
    }
    if (!this.closing.keys)
      return { stage: 'keys', title: 'Fechamento liberado! Ache as chaves da loja', short: 'Ache as chaves da loja', detail: 'Elas foram esquecidas em algum canto da loja' };
    if (!this.closing.thermostat)
      return { stage: 'thermostat', title: 'Verifique as geladeiras', short: 'Verifique as geladeiras', detail: 'Em qualquer geladeira: termostato entre 2 °C e 5 °C' };
    if (!this.closing.backDoor)
      return { stage: 'backDoor', title: 'Tranque a porta dos fundos', short: 'Tranque a porta dos fundos', detail: 'Fica no Depósito' };
    return { stage: 'frontDoor', title: 'Tranque a porta da frente para vencer!', short: 'Tranque a porta da frente!', detail: 'Último passo: encerra o turno' };
  }

  tasksSummary(): { done: number; total: number } {
    const views = this.objectiveViews();
    return { done: views.filter((v) => v.done).length, total: views.length };
  }

  /** Pontuação parcial exibida no HUD (sem bônus de fim de turno). */
  liveScore(): number {
    const { total } = computeScore({
      stats: this.stats,
      outcome: 'time',
      difficulty: this.diff.id,
      closingSteps: this.closingSteps(),
      survivedFraction: 0,
      secondsLeft: 0,
    });
    return total;
  }
}
