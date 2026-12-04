import Phaser from 'phaser';
import type {
  ActiveEventView,
  EventLogEntry,
  Outcome,
  ProductCategory,
  RunResult,
  SessionConfig,
  ThreatId,
  ToastTone,
} from '../../types/game';
import type { Settings } from '../../types/settings';
import { CATEGORY_INFO } from '../../data/products';
import { phoneDialog, facelessDialog, noisyBoxDialog, voucherDialog } from '../../data/dialogs';
import { CHAOS_LOSS, THREAT_LOSS, TIME_LOSS } from '../../data/tips';
import { audio, type SfxName } from '../../services/audioService';
import { createRng, type Rng } from '../../utils/rng';
import { angleDiff, clamp } from '../../utils/math';
import type { GameBridge } from '../core/bridge';
import { createShiftPlan, seedFor, type ShiftPlan, type SpillKind } from '../core/shiftPlan';
import { EVENT_CATALOG, type EventId } from '../events/eventCatalog';
import { EventDirector } from '../events/EventDirector';
import { EVENT_HANDLERS, SHADOW_SPAWNS, createActiveEvent, type ActiveEvent, type ShiftWorld } from '../events/eventHandlers';
import { Customer } from '../entities/Customer';
import { Player } from '../entities/Player';
import { walkAnim } from '../entities/Walker';
import { Walker } from '../entities/Walker';
import { FacelessThreat } from '../entities/threats/FacelessThreat';
import { FreezerThreat } from '../entities/threats/FreezerThreat';
import { MascotThreat } from '../entities/threats/MascotThreat';
import { ShadowThreat } from '../entities/threats/ShadowThreat';
import type { Threat, ThreatContext } from '../entities/threats/Threat';
import { buildMap, type MapObjects } from '../maps/mapRenderer';
import {
  CUSTOMER_EXIT,
  CUSTOMER_SPAWN,
  FACELESS_SPOT,
  KEY_SPOTS,
  LAMPS,
  PLAYER_SPAWN,
  QUEUE_SPOTS,
  STATIC_INTERACTABLES,
  TILE,
  WORLD_H,
  WORLD_W,
  isWalkable,
  tileCenter,
  zoneAt,
  type InteractKind,
} from '../maps/storeMap';
import { createChangePuzzle } from '../minigames/changeMaking';
import { createCardSequence, createPadlockStart, createThermostat } from '../minigames/closing';
import { createFefo } from '../minigames/fefo';
import { createMopGrid } from '../minigames/mopGrid';
import { createStockPuzzle } from '../minigames/stockCheck';
import type { MinigameRequest, MinigameResult } from '../minigames/types';
import { LightingSystem, type LightSource } from '../systems/LightingSystem';
import { computeScore, rateRun } from '../systems/ScoreSystem';
import { ShiftController } from '../systems/ShiftController';
import { hasLineOfSight, toCell, type Cell } from '../systems/pathfinding';

export interface ShiftSceneData {
  bridge: GameBridge;
  session: SessionConfig;
  settings: Settings;
}

interface Interactable {
  id: string;
  kind: InteractKind | 'spill' | 'keys' | 'misplaced';
  rect: Phaser.Geom.Rectangle;
  name: string;
  category?: ProductCategory;
  fridgeIndex?: number;
  spillId?: number;
  eventKey?: string;
}

interface Spill {
  id: number;
  col: number;
  row: number;
  kind: SpillKind;
  img: Phaser.GameObjects.Image;
}

interface Ice {
  col: number;
  row: number;
  life: number;
  img: Phaser.GameObjects.Image;
}

interface Action {
  label: string;
  short: string;
  enabled: boolean;
  reason?: string;
  run?: () => void;
}

const SPILL_LABEL: Record<SpillKind, string> = {
  water: 'poça de água',
  juice: 'suco de maracujá derramado',
  coffee: 'café derramado',
  slime: 'gosma verde fosforescente',
};

const SPILL_EMOJI_TEXTURE: Record<SpillKind, string> = {
  water: 'spill_water',
  juice: 'spill_juice',
  coffee: 'spill_coffee',
  slime: 'spill_slime',
};

/** Cena principal: o turno da madrugada. */
export class ShiftScene extends Phaser.Scene implements ShiftWorld {
  private bridge!: GameBridge;
  private session!: SessionConfig;
  private settings!: Settings;
  private plan!: ShiftPlan;
  ctrl!: ShiftController;
  rng!: Rng;
  private director!: EventDirector;
  private map!: MapObjects;
  private player!: Player;
  private lighting!: LightingSystem;
  private mascot!: MascotThreat;
  private threats: Threat[] = [];
  private customers: Customer[] = [];
  private nextCustomer = 0;
  private spills: Spill[] = [];
  private ice: Ice[] = [];
  private spillSeq = 0;
  private dynamicInteractables: Interactable[] = [];
  private staticInteractables: Interactable[] = [];
  private active: ActiveEvent[] = [];
  private eventLog: EventLogEntry[] = [];
  private eventSeq = 0;
  private keysImg: Phaser.GameObjects.Image | null = null;
  private keyHintRevealed = false;
  private closingAnnounced = false;
  private lightsOut = false;
  private flickerFor = 0;
  private fridgeOpen = [false, false, false];
  private fridgeMist: (Phaser.GameObjects.Particles.ParticleEmitter | null)[] = [null, null, null];
  private misplacedKey: string | null = null;
  private activeMinigame: { req: MinigameRequest; onResult: (r: MinigameResult) => void } | null = null;
  private facelessQuest: 'none' | 'searching' | 'found' = 'none';
  private finished = false;
  private invulnerable = 0;
  private hudIn = 0;
  private stepIn = 0;
  private lastZone = '';
  private lastPromptKey = '';
  private marker!: Phaser.GameObjects.Image;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private unsubs: (() => void)[] = [];
  private rainEmitter: Phaser.GameObjects.Particles.ParticleEmitter | null = null;
  private lightningIn = 8;
  private phantoms: Phaser.GameObjects.Sprite[] = [];

  constructor() {
    super('shift');
  }

  init(data: ShiftSceneData): void {
    this.bridge = data.bridge;
    this.session = data.session;
    this.settings = data.settings;
  }

  get difficulty(): number {
    return this.session.difficulty;
  }
  get reducedMotion(): boolean {
    return this.settings.reducedMotion;
  }

  // =====================================================================
  // CRIAÇÃO
  // =====================================================================
  create(): void {
    this.finished = false;
    this.plan = createShiftPlan(this.session);
    this.ctrl = new ShiftController(this.session.difficulty, this.plan.restock);
    this.rng = createRng(seedFor(this.session)).fork('runtime');
    this.director = new EventDirector(this.plan.events);

    this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);
    this.map = buildMap(this);
    this.drawOutside();

    const spawn = tileCenter(PLAYER_SPAWN.col, PLAYER_SPAWN.row);
    this.player = new Player(this, spawn.x, spawn.y);
    this.physics.add.collider(this.player.sprite, this.map.solids);

    this.mascot = new MascotThreat(this);
    this.threats.push(this.mascot);

    this.staticInteractables = STATIC_INTERACTABLES.map((d) => ({
      id: d.id,
      kind: d.kind,
      rect: new Phaser.Geom.Rectangle(d.x * TILE, d.y * TILE, d.w * TILE, d.h * TILE),
      name: d.name,
      category: d.category,
      fridgeIndex: d.fridgeIndex,
    }));
    for (const s of this.plan.initialSpills) this.spawnSpill(s.col, s.row, s.kind);
    const ks = KEY_SPOTS[this.plan.keySpot];
    const kp = tileCenter(ks.col, ks.row);
    this.keysImg = this.add.image(kp.x, kp.y, 'keys').setDepth(3);
    this.dynamicInteractables.push({ id: 'keys', kind: 'keys', rect: new Phaser.Geom.Rectangle(ks.col * TILE, ks.row * TILE, TILE, TILE), name: 'Chaves da loja' });

    this.marker = this.add.image(0, 0, 'marker').setDepth(955).setVisible(false);
    this.lighting = new LightingSystem(this);

    const cam = this.cameras.main;
    // Margem além das paredes: o HUD (topo) e os controles de toque (base)
    // nunca escondem o personagem quando ele está na borda do mapa.
    cam.setBounds(-96, -200, WORLD_W + 192, WORLD_H + 72 + 400);
    cam.startFollow(this.player.sprite, true, 0.12, 0.12);
    cam.setRoundPixels(true);
    this.applyZoom();
    this.scale.on('resize', this.applyZoom, this);

    const kb = this.input.keyboard!;
    const add = (code: number) => kb.addKey(code, false);
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = {
      up: add(K.UP), down: add(K.DOWN), left: add(K.LEFT), right: add(K.RIGHT),
      w: add(K.W), a: add(K.A), s: add(K.S), d: add(K.D), shift: add(K.SHIFT),
    };
    kb.on('keydown-E', () => this.tryInteract());
    kb.on('keydown-SPACE', () => this.tryInteract());
    kb.on('keydown-ENTER', () => this.tryInteract());

    this.unsubs.push(
      this.bridge.toGame.on('minigameResult', (r) => this.handleMinigameResult(r)),
      this.bridge.toGame.on('pause', () => {
        if (!this.finished) this.scene.pause();
      }),
      this.bridge.toGame.on('resume', () => {
        if (!this.finished) this.scene.resume();
      }),
      this.bridge.toGame.on('interact', () => this.tryInteract()),
      this.bridge.toGame.on('settings', (s) => {
        this.settings = s;
      }),
    );
    this.events.on('shutdown', () => this.cleanup());

    this.setupWeather();
    audio.setLoop('hum', true);
    audio.startMusic();
    this.toast(`03:17 — Seu turno começou. Pode ir para o salão. Dificuldade: ${this.ctrl.diff.name}.`, 'info');
    if (import.meta.env.DEV) (window as unknown as { __plantao: unknown }).__plantao = this;
    this.bridge.toUi.emit('ready', undefined);
    this.emitHud();
  }

  private cleanup(): void {
    this.unsubs.forEach((u) => u());
    this.unsubs = [];
    this.scale.off('resize', this.applyZoom, this);
    audio.setLoop('rain', false);
    audio.setLoop('hum', false);
    audio.setLoop('radio', false);
    audio.stopMusic();
  }

  private applyZoom(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    // Celular em pé mostra ~11 tiles de largura; telas largas, ~16.
    const tilesWide = w < 520 ? 11 : 16;
    const zoom = clamp(Math.min(w / (tilesWide * TILE), h / (10.5 * TILE)), 0.9, 3);
    this.cameras.main.setZoom(zoom);
  }

  /** Calçada e rua do lado de fora (onde a chuva real aparece). */
  private drawOutside(): void {
    const g = this.add.graphics().setDepth(0);
    g.fillStyle(0x34333f, 1).fillRect(0, WORLD_H, WORLD_W, 30);
    g.fillStyle(0x4a4858, 1).fillRect(0, WORLD_H, WORLD_W, 3);
    g.fillStyle(0x15141c, 1).fillRect(0, WORLD_H + 30, WORLD_W, 42);
    g.fillStyle(0xffd23f, 1);
    for (let x = 16; x < WORLD_W; x += 64) g.fillRect(x, WORLD_H + 50, 28, 3);
    this.add.text(WORLD_W - 150, WORLD_H + 8, 'RUA DAS ACÁCIAS', { fontFamily: '"VT323", monospace', fontSize: '14px', color: '#8f87a3', resolution: 2 }).setDepth(1);
  }

  private setupWeather(): void {
    const c = this.session.weather.condition;
    if (c === 'rain' || c === 'storm' || c === 'drizzle') {
      this.rainEmitter = this.add.particles(0, WORLD_H - 40, 'drop', {
        x: { min: 0, max: WORLD_W },
        y: { min: 0, max: 20 },
        lifespan: 700,
        speedY: { min: 380, max: 480 },
        speedX: { min: -40, max: -20 },
        quantity: c === 'drizzle' ? 1 : this.reducedMotion ? 2 : 4,
        frequency: 30,
        alpha: { start: 0.7, end: 0.2 },
      });
      this.rainEmitter.setDepth(905);
      audio.setLoop('rain', true);
    }
    if (c === 'fog') {
      this.add.rectangle(0, WORLD_H, WORLD_W, 72, 0xcfd8dc, 0.18).setOrigin(0).setDepth(906);
    }
  }

  // =====================================================================
  // LAÇO PRINCIPAL
  // =====================================================================
  update(_time: number, deltaMs: number): void {
    if (this.finished) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    const busy = this.activeMinigame !== null;
    if (this.input.keyboard) this.input.keyboard.enabled = !busy;

    // Movimento
    const input = this.readInput();
    this.player.frozen = busy;
    this.player.update(dt, input, this.tractionAt(this.player.x, this.player.y));
    if (this.invulnerable > 0) {
      this.invulnerable -= dt;
      this.player.sprite.setAlpha(this.invulnerable > 0 ? 0.5 + 0.5 * Math.sin(this.invulnerable * 20) : 1);
    }
    if (this.player.moving && !this.player.sneaking) {
      this.stepIn -= dt;
      if (this.stepIn <= 0) {
        this.stepIn = 0.36;
        audio.play('step');
      }
    }

    // Relógio e caos
    const outcome = this.ctrl.tick(dt, this.pressure());
    if (outcome) {
      this.endShift(outcome);
      return;
    }
    audio.setTension(this.ctrl.chaos.tier);

    // Eventos agendados (não começam no meio de um minigame)
    if (!busy) {
      for (const ev of this.director.due(this.ctrl.progress, (e) => this.canStartEvent(e.id))) this.startEvent(ev.id);
    }
    for (const ev of this.active) if (!ev.done) EVENT_HANDLERS[ev.def.id].update?.(this, ev, dt, this.ctrl.elapsed);
    this.active = this.active.filter((e) => !e.done);

    this.updateCustomers(dt);
    this.updateIce(dt);
    if (this.flickerFor > 0) this.flickerFor -= dt;

    // Ameaças congelam durante minigames (justiça)
    if (!busy) {
      const ctx = this.threatContext(dt);
      for (const t of this.threats) t.update(ctx);
      this.checkCaptures();
    }
    if (this.finished) return;

    this.updatePrompt();
    this.updateLighting();
    this.updateWeatherFx(dt);

    const zone = zoneAt(Math.floor(this.player.x / TILE), Math.floor(this.player.y / TILE));
    if (zone !== this.lastZone) {
      this.lastZone = zone;
      this.bridge.toUi.emit('zone', zone);
    }
    this.hudIn -= dt;
    if (this.hudIn <= 0) {
      this.hudIn = 0.15;
      this.emitHud();
    }
  }

  private readInput() {
    const k = this.keys;
    const v = this.bridge.virtualInput;
    let x = (k.right.isDown || k.d.isDown ? 1 : 0) - (k.left.isDown || k.a.isDown ? 1 : 0);
    let y = (k.down.isDown || k.s.isDown ? 1 : 0) - (k.up.isDown || k.w.isDown ? 1 : 0);
    if (v.active && x === 0 && y === 0) {
      x = v.x;
      y = v.y;
    }
    return { x, y, sneak: k.shift.isDown };
  }

  private tractionAt(x: number, y: number): number {
    const c = toCell(x, y);
    if (this.ice.some((i) => i.col === c.col && i.row === c.row)) return 0.05;
    if (this.spills.some((s) => s.col === c.col && s.row === c.row)) return 0.18;
    return 1;
  }

  private pressure() {
    const threatBonus = this.threats.some((t) => t.dangerous) ? 0.15 : 0;
    return {
      events: this.active.reduce((s, e) => s + e.def.chaosPerSecond, 0) + threatBonus,
      waitingCustomers: this.customers.filter((c) => c.queueIndex >= 0).map((c) => c.patienceUsed),
      extraSpills: Math.max(0, this.spills.length - Math.max(0, this.ctrl.diff.cleanTarget - this.ctrl.stats.spillsCleaned)),
    };
  }

  // =====================================================================
  // CLIENTES
  // =====================================================================
  private updateCustomers(dt: number): void {
    const plan = this.plan.customers[this.nextCustomer];
    const inQueue = this.customers.filter((c) => c.queueIndex >= 0).length;
    if (plan && plan.at <= this.ctrl.progress && inQueue < QUEUE_SPOTS.length) {
      this.nextCustomer++;
      const c = new Customer(this, plan, this.ctrl.diff.patienceSeconds, `cust${plan.look}`, CUSTOMER_SPAWN);
      this.customers.push(c);
      c.moveToQueue(inQueue, QUEUE_SPOTS);
      audio.play('bell');
      if (plan.kind !== 'normal') this.toast(`🔔 Entrou um cliente... diferente: ${plan.name}.`, 'event');
      else this.toast(`🔔 Cliente na loja: ${plan.name}. Vá para o caixa.`, 'info');
    }
    for (const c of this.customers) {
      c.update(dt);
      if (c.queueIndex >= 0 && c.waited >= c.patience && (!this.activeMinigame || c.queueIndex > 0)) {
        this.ctrl.customerLost(c.waited);
        this.toast(`😤 ${c.plan.name} cansou de esperar e foi embora. (caos +)`, 'bad');
        audio.play('error');
        c.leave(CUSTOMER_EXIT, true);
        this.reflowQueue();
      }
    }
    for (const c of this.customers.filter((cc) => cc.state === 'gone')) c.destroy();
    this.customers = this.customers.filter((c) => c.state !== 'gone');
  }

  private reflowQueue(): void {
    this.customers
      .filter((c) => c.queueIndex >= 0)
      .sort((a, b) => a.queueIndex - b.queueIndex)
      .forEach((c, i) => {
        if (c.queueIndex !== i) c.moveToQueue(i, QUEUE_SPOTS);
      });
  }

  private frontCustomer(): Customer | undefined {
    return this.customers.find((c) => c.queueIndex === 0);
  }

  // =====================================================================
  // EVENTOS (ShiftWorld)
  // =====================================================================
  private canStartEvent(id: EventId): boolean {
    if (this.active.some((e) => e.def.id === id)) return false;
    if (id === 'fridge_open' && this.fridgeOpen.every(Boolean)) return false;
    const def = EVENT_CATALOG[id];
    if (def.kind === 'threat') {
      const threatBusy = this.active.some((e) => e.def.kind === 'threat') || this.threats.some((t) => t.dangerous);
      if (threatBusy) return false;
    }
    return true;
  }

  private startEvent(id: EventId): void {
    const ev = createActiveEvent(id, `${id}-${++this.eventSeq}`, this.ctrl.elapsed);
    this.active.push(ev);
    this.ctrl.eventTriggered();
    this.eventLog.push({ id, emoji: ev.def.emoji, title: ev.def.title, at: this.ctrl.clock, resolved: false });
    (ev as ActiveEvent & { logIndex: number }).logIndex = this.eventLog.length - 1;
    EVENT_HANDLERS[id].start(this, ev);
  }

  finishEvent(ev: ActiveEvent, credited: boolean, message?: string): void {
    if (ev.done) return;
    ev.done = true;
    EVENT_HANDLERS[ev.def.id].end?.(this, ev);
    if (ev.def.id === 'impossible_product') {
      this.facelessQuest = 'none';
      if (this.player.carry?.kind === 'mystery') this.setCarry(null);
    }
    if (credited) {
      this.ctrl.eventResolved();
      const idx = (ev as ActiveEvent & { logIndex?: number }).logIndex;
      if (idx !== undefined && this.eventLog[idx]) this.eventLog[idx].resolved = true;
    }
    if (message) this.toast(message, credited ? 'good' : 'info');
  }

  private findEvent(id: EventId): ActiveEvent | undefined {
    return this.active.find((e) => e.def.id === id && !e.done);
  }

  setBlackout(on: boolean): void {
    this.lightsOut = on;
    audio.setLoop('hum', !on);
    for (const tiles of this.map.fridgeTiles) for (const t of tiles) t.setTint(on ? 0x445566 : 0xffffff);
    this.map.register.setTint(on ? 0x333333 : 0xffffff);
  }

  setFridgeOpen(index: number, open: boolean): void {
    this.fridgeOpen[index] = open;
    for (const t of this.map.fridgeTiles[index]) t.setTexture(open ? 'fridge_open' : 'fridge');
    if (open && !this.reducedMotion) {
      const p = this.map.fridgeTiles[index][1];
      const e = this.add.particles(p.x, p.y + 16, 'mist', {
        lifespan: 1800,
        speedX: { min: -50, max: -15 },
        speedY: { min: -12, max: 12 },
        alpha: { start: 0.6, end: 0 },
        scale: { start: 0.6, end: 1.6 },
        frequency: 160,
        quantity: 1,
      });
      e.setDepth(899);
      this.fridgeMist[index] = e;
    }
    if (!open) {
      this.fridgeMist[index]?.destroy();
      this.fridgeMist[index] = null;
    }
  }

  isFridgeOpen(index: number): boolean {
    return this.fridgeOpen[index];
  }

  spawnSpill(col: number, row: number, kind: SpillKind): number {
    const existing = this.spills.find((s) => s.col === col && s.row === row);
    if (existing || !isWalkable(col, row)) {
      // procura um vizinho livre
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) {
        const c = col + dc;
        const r = row + dr;
        if (isWalkable(c, r) && !this.spills.some((s) => s.col === c && s.row === r)) return this.spawnSpill(c, r, kind);
      }
      return existing?.id ?? -1;
    }
    const id = ++this.spillSeq;
    const p = tileCenter(col, row);
    const img = this.add.image(p.x, p.y, SPILL_EMOJI_TEXTURE[kind]).setDepth(2).setScale(0.3);
    this.tweens.add({ targets: img, scale: 1, duration: 300, ease: 'Back.Out' });
    if (kind === 'slime' && !this.reducedMotion) this.tweens.add({ targets: img, alpha: 0.6, yoyo: true, repeat: -1, duration: 700 });
    this.spills.push({ id, col, row, kind, img });
    this.dynamicInteractables.push({
      id: `spill-${id}`,
      kind: 'spill',
      rect: new Phaser.Geom.Rectangle(col * TILE, row * TILE, TILE, TILE),
      name: SPILL_LABEL[kind],
      spillId: id,
    });
    return id;
  }

  private removeSpill(id: number): void {
    const s = this.spills.find((sp) => sp.id === id);
    if (!s) return;
    this.tweens.add({ targets: s.img, alpha: 0, scale: 0.2, duration: 250, onComplete: () => s.img.destroy() });
    this.spills = this.spills.filter((sp) => sp.id !== id);
    this.dynamicInteractables = this.dynamicInteractables.filter((d) => d.spillId !== id);
    // Eventos que dependem destas sujeiras (produtos caindo)
    for (const ev of this.active) {
      if (ev.def.id === 'products_fall' && ev.data.spills?.includes(id)) {
        ev.data.spills = ev.data.spills.filter((x) => x !== id);
        if (ev.data.spills.length === 0) this.finishEvent(ev, true, 'Corredor limpo de novo!');
      }
    }
  }

  private onIce = (col: number, row: number): void => {
    if (!isWalkable(col, row) || this.ice.some((i) => i.col === col && i.row === row)) return;
    const p = tileCenter(col, row);
    const img = this.add.image(p.x, p.y, 'ice').setDepth(2).setAlpha(0.9);
    this.ice.push({ col, row, life: 14, img });
  };

  private updateIce(dt: number): void {
    for (const i of this.ice) {
      i.life -= dt;
      i.img.setAlpha(Math.max(0, Math.min(0.9, i.life / 4)));
      if (i.life <= 0) i.img.destroy();
    }
    this.ice = this.ice.filter((i) => i.life > 0);
  }

  spawnGhost(target: Cell, category: ProductCategory, eventKey: string): void {
    const sp = tileCenter(CUSTOMER_SPAWN.col, CUSTOMER_SPAWN.row);
    const ghost = this.add.sprite(sp.x, sp.y, `cust${this.rng.int(0, 5)}`, 'up0').setAlpha(0.55).setTint(0x9fb7ff);
    const walker = new Walker(ghost);
    walker.setTarget(target);
    const tick = (_t: number, d: number) => {
      const { dx, dy } = walker.step(70, d / 1000);
      walkAnim(ghost, ghost.texture.key, dx, dy);
      ghost.setDepth(10 + ghost.y / 1000);
      if (walker.arrived) {
        this.events.off('update', tick);
        ghost.anims.stop();
        audio.play('whisper');
        this.tweens.add({
          targets: ghost,
          alpha: 0,
          scaleY: 1.6,
          duration: 900,
          onComplete: () => {
            ghost.destroy();
            const p = tileCenter(target.col, target.row);
            const img = this.add.image(p.x, p.y, `item_${category}`).setDepth(3);
            this.dynamicInteractables.push({
              id: `misplaced-${eventKey}`,
              kind: 'misplaced',
              rect: new Phaser.Geom.Rectangle(target.col * TILE, target.row * TILE, TILE, TILE),
              name: `${CATEGORY_INFO[category].label} abandonado`,
              category,
              eventKey,
            });
            this.misplacedImgs.set(eventKey, img);
            this.toast(`👻 O cliente... sumiu. Deixou ${CATEGORY_INFO[category].label} no chão.`, 'scare');
          },
        });
      }
    };
    this.events.on('update', tick);
  }
  private misplacedImgs = new Map<string, Phaser.GameObjects.Image>();

  spawnThreat(id: ThreatId, opts?: { fridge?: number }): void {
    if (id === 'shadow') {
      // Surge no ponto MAIS LONGE do jogador (nunca em cima dele).
      const far = SHADOW_SPAWNS.slice().sort((a, b) => this.playerDistanceTo(b) - this.playerDistanceTo(a))[0];
      const p = tileCenter(far.col, far.row);
      this.threats.push(new ShadowThreat(this, p.x, p.y));
    } else if (id === 'freezer') {
      const f = opts?.fridge ?? 0;
      const p = tileCenter(29, 10 + f * 3);
      const t = new FreezerThreat(this, p.x, p.y, f, this.onIce);
      this.threats.push(t);
    } else if (id === 'faceless') {
      if (!this.threats.some((t) => t.id === 'faceless')) this.threats.push(new FacelessThreat(this, FACELESS_SPOT.col, FACELESS_SPOT.row));
    }
  }

  makeFacelessHostile(): void {
    const f = this.threats.find((t): t is FacelessThreat => t.id === 'faceless');
    f?.turnHostile();
  }

  despawnThreat(id: ThreatId): void {
    for (const t of this.threats.filter((tt) => tt.id === id && tt !== this.mascot)) {
      this.tweens.add({ targets: t.sprite, alpha: 0, scale: 0.3, duration: 450, onComplete: () => t.destroy() });
    }
    this.threats = this.threats.filter((t) => t.id !== id || t === this.mascot);
  }

  threatActive(id: ThreatId): boolean {
    return this.threats.some((t) => t.id === id && t.dangerous);
  }

  wakeMascot(on: boolean): void {
    if (on) this.mascot.wake();
    else {
      this.mascot.sleep();
      // volta para casa quando ninguém está olhando (checado no update)
      if (!this.mascot.deflated) this.mascotReturning = true;
    }
  }
  private mascotReturning = false;

  setFrontDoorOpen(open: boolean): void {
    for (const t of this.map.frontDoor) t.setTexture(open ? 'door_front_open' : 'door_front');
    audio.setLoop('rain', open || ['rain', 'storm', 'drizzle'].includes(this.session.weather.condition));
  }

  setRegisterError(on: boolean): void {
    this.map.register.setTexture(on ? 'register_err' : 'register');
  }

  setRadio(on: boolean): void {
    audio.setLoop('radio', on);
    this.map.radio.setTint(on ? 0xffe14d : 0xffffff);
    if (on && !this.reducedMotion) this.tweens.add({ targets: this.map.radio, angle: { from: -6, to: 6 }, yoyo: true, repeat: -1, duration: 120 });
    if (!on) {
      this.tweens.killTweensOf(this.map.radio);
      this.map.radio.setAngle(0);
    }
  }

  setNoisyBox(on: boolean): void {
    if (on && !this.reducedMotion) this.tweens.add({ targets: this.map.noisyBox, x: '+=2', yoyo: true, repeat: -1, duration: 60 });
    if (!on) this.tweens.killTweensOf(this.map.noisyBox);
  }

  flicker(seconds: number): void {
    this.flickerFor = seconds;
    // "Gente demais no corredor": silhuetas que só existem durante a piscada.
    for (let i = 0; i < 3; i++) {
      const col = [11, 15, 19, 23][this.rng.int(0, 3)];
      const p = tileCenter(col, this.rng.int(10, 16));
      const s = this.add.sprite(p.x, p.y, 'faceless', 'down0').setAlpha(0).setTint(0x000000).setDepth(905);
      this.phantoms.push(s);
      this.tweens.add({ targets: s, alpha: 0.85, duration: 200, delay: 400 + i * 700, yoyo: true, hold: 300, onComplete: () => s.destroy() });
    }
  }

  playerDistanceTo(cell: Cell): number {
    const p = tileCenter(cell.col, cell.row);
    return Math.hypot(p.x - this.player.x, p.y - this.player.y);
  }

  toast(text: string, tone: ToastTone, urgent = false): void {
    this.bridge.toUi.emit('toast', { text, tone, urgent });
  }

  sfx(name: SfxName): void {
    audio.play(name);
  }

  scare(intensity: number): void {
    const gentle = this.settings.gentleScares || this.reducedMotion;
    if (!gentle) this.cameras.main.shake(220, 0.004 * intensity);
    this.bridge.toUi.emit('scare', { intensity: gentle ? intensity * 0.3 : intensity });
  }

  // =====================================================================
  // AMEAÇAS
  // =====================================================================
  private isObserved(x: number, y: number): boolean {
    const px = this.player.x;
    const py = this.player.y;
    const d = Math.hypot(x - px, y - py);
    if (d > 270) return false;
    if (d < 20) return true;
    if (angleDiff(this.player.facing, Math.atan2(y - py, x - px)) > 0.62) return false;
    return hasLineOfSight(px, py, x, y);
  }

  private threatContext(dt: number): ThreatContext {
    const tierBoost = 1 + this.ctrl.chaos.tier * 0.06;
    return {
      dt,
      player: { x: this.player.x, y: this.player.y, facing: this.player.facing, moving: this.player.moving, sneaking: this.player.sneaking },
      isObserved: (x, y) => this.isObserved(x, y),
      hasLineOfSight: (x, y) => hasLineOfSight(this.player.x, this.player.y, x, y),
      hiddenCellNear: (min, max) => {
        const pc = toCell(this.player.x, this.player.y);
        for (let i = 0; i < 40; i++) {
          const ang = this.rng.range(0, Math.PI * 2);
          const r = this.rng.range(min, max);
          const c = Math.round(pc.col + Math.cos(ang) * r);
          const rr = Math.round(pc.row + Math.sin(ang) * r);
          const p = tileCenter(c, rr);
          if (isWalkable(c, rr) && !this.isObserved(p.x, p.y)) return { col: c, row: rr };
        }
        return null;
      },
      speedMult: this.ctrl.diff.threatSpeed * tierBoost,
      rng: this.rng,
    };
  }

  private checkCaptures(): void {
    if (this.mascotReturning) {
      if (this.mascot.returnHomeIfHidden(this.threatContext(0))) this.mascotReturning = false;
    }
    if (this.invulnerable > 0) return;
    for (const t of this.threats) {
      if (!t.dangerous) continue;
      const reach = t.id === 'mascot' ? 22 : 20;
      if (Math.hypot(t.x - this.player.x, t.y - this.player.y) < reach) {
        this.capture(t);
        return;
      }
    }
  }

  private capture(t: Threat): void {
    audio.play('scare');
    this.scare(1.4);
    if (this.ctrl.capture()) {
      // Desmaio perdoado: volta para a Área de Funcionários e a ameaça recua.
      const sp = tileCenter(PLAYER_SPAWN.col, PLAYER_SPAWN.row);
      this.player.teleport(sp.x, sp.y);
      this.invulnerable = 3;
      const ev = this.active.find((e) => e.def.threat === t.id);
      if (t.id === 'shadow') {
        const far = SHADOW_SPAWNS.slice().sort((a, b) => this.playerDistanceTo(b) - this.playerDistanceTo(a))[0];
        const p = tileCenter(far.col, far.row);
        t.sprite.setPosition(p.x, p.y);
        t.walker.clear();
      } else if (ev) {
        this.finishEvent(ev, false);
      }
      if (t.id === 'mascot') this.mascotReturning = true;
      const left = this.ctrl.forgivesLeft;
      this.toast(
        `😵 Você desmaiou de susto e acordou na Área de Funcionários. ${left > 0 ? `Mais ${left} desmaio(s) permitido(s).` : 'Próxima vez é demissão!'}`,
        'scare',
        true,
      );
      return;
    }
    this.endShift('captured', t.id);
  }

  // =====================================================================
  // INTERAÇÕES
  // =====================================================================
  private findTarget(): Interactable | null {
    // Ponto de interação: um pouco à frente do centro visual do personagem.
    const fx = this.player.sprite.x + Math.cos(this.player.facing) * 12;
    const fy = this.player.sprite.y + 4 + Math.sin(this.player.facing) * 12;
    let best: Interactable | null = null;
    let bestD = 30;
    const consider = (it: Interactable, bonus: number) => {
      const cx = clamp(fx, it.rect.left, it.rect.right);
      const cy = clamp(fy, it.rect.top, it.rect.bottom);
      const d = Math.hypot(fx - cx, fy - cy) - bonus;
      if (d < bestD) {
        bestD = d;
        best = it;
      }
    };
    for (const it of this.dynamicInteractables) consider(it, 6);
    for (const it of this.staticInteractables) consider(it, 0);
    return best;
  }

  private carryLabel(): string {
    const c = this.player.carry;
    if (!c) return '';
    if (c.kind === 'product') return `fardo de ${CATEGORY_INFO[c.category].label}`;
    if (c.kind === 'mop') return 'rodo';
    if (c.kind === 'mystery') return 'produto impossível';
    return 'chaves';
  }

  private busyHands(): Action | null {
    return this.player.carry ? { label: '', short: '', enabled: false, reason: `Mãos ocupadas: você está com ${this.carryLabel()}.` } : null;
  }

  private actionFor(it: Interactable): Action {
    const ctrl = this.ctrl;
    const carry = this.player.carry;
    const dis = (label: string, reason?: string): Action => ({ label, short: '…', enabled: false, reason: reason ?? label });
    switch (it.kind) {
      case 'register': {
        const faceless = this.threats.find((t): t is FacelessThreat => t.id === 'faceless');
        const fev = this.findEvent('impossible_product');
        if (faceless && fev && carry?.kind === 'mystery') {
          return { label: 'Entregar o produto impossível ao Freguês Sem Rosto', short: 'Entregar', enabled: true, run: () => this.deliverMystery(fev) };
        }
        if (faceless && fev && !faceless.hostile && !fev.data.asked) {
          return { label: 'Falar com o Freguês Sem Rosto', short: 'Falar', enabled: true, run: () => this.talkFaceless(fev) };
        }
        const cm = this.findEvent('card_machine');
        if (cm) return { label: 'Reiniciar a maquininha travada', short: 'Reiniciar', enabled: true, run: () => this.rebootCardMachine(cm) };
        const front = this.frontCustomer();
        if (front && front.state === 'waiting') {
          return { label: `Atender ${front.plan.name} no caixa`, short: 'Atender', enabled: true, run: () => this.serve(front) };
        }
        if (front) return dis('Aguarde o cliente chegar ao caixa');
        return dis('Nenhum cliente no caixa agora');
      }
      case 'mopStation':
        if (carry?.kind === 'mop') return { label: 'Guardar o rodo no balde', short: 'Guardar', enabled: true, run: () => this.setCarry(null) };
        if (carry) return { ...this.busyHands()!, label: 'Pegar o rodo' };
        return { label: 'Pegar o rodo', short: 'Rodo', enabled: true, run: () => { this.setCarry({ kind: 'mop' }); audio.play('pickup'); } };
      case 'pallet': {
        const cat = it.category!;
        if (carry?.kind === 'product' && carry.category === cat && !carry.misplaced)
          return { label: `Devolver o fardo de ${CATEGORY_INFO[cat].label} ao estoque`, short: 'Devolver', enabled: true, run: () => this.setCarry(null) };
        if (carry) return { ...this.busyHands()!, label: it.name };
        if (!ctrl.needsRestock(cat)) return dis(`${it.name}: nenhuma reposição pendente`);
        return {
          label: `Pegar fardo de ${CATEGORY_INFO[cat].label}`,
          short: 'Pegar',
          enabled: true,
          run: () => {
            this.setCarry({ kind: 'product', category: cat });
            audio.play('pickup');
            this.toast(`Leve para a ${CATEGORY_INFO[cat].shelf} (${CATEGORY_INFO[cat].label}).`, 'info');
          },
        };
      }
      case 'shelf': {
        const cat = it.category!;
        if (carry?.kind === 'product') {
          if (carry.category !== cat) {
            return {
              label: `Colocar ${CATEGORY_INFO[carry.category].label} na gôndola de ${CATEGORY_INFO[cat].label}?`,
              short: 'Colocar',
              enabled: true,
              run: () => {
                ctrl.mistake();
                audio.play('error');
                this.toast(`❌ Gôndola errada! Isso é ${CATEGORY_INFO[cat].label}. Procure a de ${CATEGORY_INFO[carry.category].label}.`, 'bad', true);
              },
            };
          }
          if (carry.misplaced) return { label: `Devolver ${CATEGORY_INFO[cat].label} à gôndola`, short: 'Devolver', enabled: true, run: () => this.returnMisplaced() };
          return { label: `Repor ${CATEGORY_INFO[cat].label} (primeiro que vence, primeiro que sai)`, short: 'Repor', enabled: true, run: () => this.restock(cat) };
        }
        return ctrl.needsRestock(cat) ? dis(`${it.name}: precisa de reposição — pegue o fardo no Estoque`) : dis(`${it.name}: abastecida`);
      }
      case 'stockTable': {
        if (this.facelessQuest === 'searching') {
          if (carry) return { ...this.busyHands()!, label: 'Procurar o produto impossível' };
          return { label: 'Procurar o produto impossível nas caixas', short: 'Procurar', enabled: true, run: () => this.searchImpossible() };
        }
        if (ctrl.stockDone) return dis('Estoque conferido ✔');
        return { label: 'Conferir estoque (nota × caixas)', short: 'Conferir', enabled: true, run: () => this.stockCheck() };
      }
      case 'noisyBox': {
        const ev = this.findEvent('stock_noise');
        if (!ev) return dis('Só caixas. Quietas. Por enquanto.');
        return { label: 'Investigar a caixa barulhenta', short: 'Investigar', enabled: true, run: () => this.investigateBox(ev) };
      }
      case 'panel': {
        const ev = this.findEvent('blackout');
        if (!ev) return dis('Quadro de luz funcionando normalmente');
        return { label: 'Religar a energia no quadro de luz', short: 'Religar', enabled: true, run: () => this.fixPower(ev) };
      }
      case 'backDoor':
        if (ctrl.closing.backDoor) return dis('Porta dos fundos trancada ✔');
        if (!ctrl.closingUnlocked()) return dis('Porta dos fundos', `Ainda não: termine as tarefas (falta: ${ctrl.missingTasks().join(', ')}).`);
        if (!this.player.hasKeys) return dis('Porta dos fundos', 'Você precisa das chaves da loja.');
        return {
          label: 'Trancar a porta dos fundos',
          short: 'Trancar',
          enabled: true,
          run: () => {
            ctrl.completeClosing('backDoor');
            audio.play('lock');
            this.toast('🔒 Porta dos fundos trancada.', 'good');
          },
        };
      case 'frontDoor': {
        const storm = this.findEvent('storm_door');
        if (storm) return { label: 'Fechar a porta da frente (está chovendo dentro!)', short: 'Fechar', enabled: true, run: () => this.finishEvent(storm, true, 'Porta fechada. Agora seque as poças.') };
        if (!ctrl.closingUnlocked()) return dis('Porta da frente', `Ainda não: termine as tarefas (falta: ${ctrl.missingTasks().join(', ')}).`);
        if (this.lightsOut) return dis('Porta da frente', 'Religue a energia antes de fechar a loja.');
        if (!ctrl.canLockFrontDoor()) {
          const miss = [!ctrl.closing.keys && 'chaves', !ctrl.closing.thermostat && 'geladeiras', !ctrl.closing.backDoor && 'porta dos fundos'].filter(Boolean);
          return dis('Porta da frente', `Falta: ${miss.join(', ')}.`);
        }
        return { label: 'Trancar a loja e encerrar o turno', short: 'Fechar loja', enabled: true, run: () => this.lockFront() };
      }
      case 'phone': {
        const ev = this.findEvent('phone_call');
        if (!ev) return dis('Telefone mudo. Melhor assim.');
        return { label: 'Atender o telefone', short: 'Atender', enabled: true, run: () => this.answerPhone(ev) };
      }
      case 'radio': {
        const ev = this.findEvent('radio');
        if (!ev) return dis('Rádio desligado');
        return { label: 'Desligar o rádio', short: 'Desligar', enabled: true, run: () => this.finishEvent(ev, true, 'Silêncio. Graças a Deus.') };
      }
      case 'fridge': {
        const i = it.fridgeIndex!;
        if (this.fridgeOpen[i]) {
          const ev = this.active.find((e) => e.def.id === 'fridge_open' && e.data.fridge === i && !e.done);
          return {
            label: `Fechar ${it.name}`,
            short: 'Fechar',
            enabled: true,
            run: () => {
              audio.play('lock');
              const hadThreat = this.threatActive('freezer');
              if (ev) this.finishEvent(ev, true, hadThreat ? '🧊 O Friozinho foi sugado de volta para a geladeira!' : 'Geladeira fechada a tempo.');
              else this.setFridgeOpen(i, false);
            },
          };
        }
        if (ctrl.closingUnlocked() && !ctrl.closing.thermostat)
          return { label: 'Verificar os termostatos das geladeiras', short: 'Verificar', enabled: true, run: () => this.checkThermostat() };
        return dis(ctrl.closing.thermostat ? 'Geladeiras entre 2 °C e 5 °C ✔' : `${it.name}: fechada e gelada`);
      }
      case 'blower': {
        const ev = this.findEvent('mascot_moves');
        if (ev && !this.mascot.deflated)
          return {
            label: 'Desligar o soprador do boneco',
            short: 'Desligar',
            enabled: true,
            run: () => {
              this.mascot.deflate();
              audio.play('squeak');
              this.finishEvent(ev, true, '🎈 Seu Biruta murchou. Ufa.');
            },
          };
        return dis(this.mascot.deflated ? 'Soprador desligado' : 'Soprador do boneco ligado. Vrrrr.');
      }
      case 'spill': {
        if (carry?.kind !== 'mop') return dis(`Limpar ${it.name}`, 'Precisa do rodo (balde no canto do caixa).');
        return { label: `Limpar ${it.name}`, short: 'Limpar', enabled: true, run: () => this.clean(it.spillId!, it.name) };
      }
      case 'keys':
        return {
          label: 'Pegar as chaves da loja',
          short: 'Chaves',
          enabled: true,
          run: () => {
            this.player.setKeys(true);
            ctrl.completeClosing('keys');
            this.keysImg?.destroy();
            this.keysImg = null;
            this.dynamicInteractables = this.dynamicInteractables.filter((d) => d.kind !== 'keys');
            audio.play('pickup');
            this.toast('🔑 Chaves da loja encontradas!', 'good');
          },
        };
      case 'misplaced':
        if (carry) return { ...this.busyHands()!, label: it.name };
        return {
          label: `Pegar ${it.name}`,
          short: 'Pegar',
          enabled: true,
          run: () => {
            this.setCarry({ kind: 'product', category: it.category!, misplaced: true });
            this.misplacedImgs.get(it.eventKey!)?.destroy();
            this.dynamicInteractables = this.dynamicInteractables.filter((d) => d !== it);
            this.misplacedKey = it.eventKey ?? null;
            audio.play('pickup');
          },
        };
    }
    return dis('...');
  }

  private updatePrompt(): void {
    const target = this.activeMinigame ? null : this.findTarget();
    if (!target) {
      this.marker.setVisible(false);
      if (this.lastPromptKey !== '') {
        this.lastPromptKey = '';
        this.bridge.toUi.emit('prompt', null);
      }
      return;
    }
    const a = this.actionFor(target);
    this.marker.setVisible(a.enabled).setPosition(target.rect.centerX, target.rect.top - 6);
    const key = `${target.id}|${a.label}|${a.enabled}|${a.reason ?? ''}`;
    if (key !== this.lastPromptKey) {
      this.lastPromptKey = key;
      this.bridge.toUi.emit('prompt', { label: a.label, short: a.short, enabled: a.enabled, reason: a.reason });
    }
  }

  tryInteract(): void {
    if (this.finished || this.activeMinigame || !this.scene.isActive()) return;
    const target = this.findTarget();
    if (!target) return;
    const a = this.actionFor(target);
    if (a.enabled && a.run) {
      a.run();
      this.lastPromptKey = '';
    } else if (a.reason) {
      audio.play('click');
      this.toast(a.reason, 'info');
    }
  }

  private setCarry(item: Parameters<Player['setCarry']>[0]): void {
    this.player.setCarry(item);
  }

  // =====================================================================
  // MINIGAMES
  // =====================================================================
  private openMinigame(req: MinigameRequest, onResult: (r: MinigameResult) => void): void {
    this.activeMinigame = { req, onResult };
    this.player.stop();
    this.marker.setVisible(false);
    this.bridge.toUi.emit('prompt', null);
    this.lastPromptKey = '';
    this.bridge.toUi.emit('minigame', req);
  }

  private handleMinigameResult(r: MinigameResult): void {
    const m = this.activeMinigame;
    this.activeMinigame = null;
    if (!m || this.finished) return;
    m.onResult(r);
    this.emitHud();
  }

  private penalize(mistakes: number, chaosEach = 3): void {
    for (let i = 0; i < mistakes; i++) this.ctrl.mistake(chaosEach);
  }

  private serve(c: Customer): void {
    const go = () => {
      const puzzle = createChangePuzzle(this.rng, { coins: c.plan.kind === 'coins', hard: this.difficulty >= 3 });
      this.openMinigame({ type: 'change', customerName: c.plan.name, line: c.plan.line, puzzle, reversed: c.plan.kind === 'backwards', showChange: this.difficulty === 1 }, (r) => {
        if (r.cancelled) return;
        this.penalize(r.mistakes, 5);
        if (r.success) {
          this.ctrl.customerServed(!!r.perfect && r.mistakes === 0, c.waited);
          audio.play('register');
          this.toast(r.perfect && r.mistakes === 0 ? `💰 Troco perfeito! ${c.plan.name} saiu feliz.` : `💰 ${c.plan.name} atendido(a).`, 'good');
        } else {
          this.ctrl.customerLost(c.waited);
          audio.play('error');
          this.toast(`😤 Troco errado demais. ${c.plan.name} foi embora reclamando.`, 'bad', true);
        }
        c.leave(CUSTOMER_EXIT, !r.success);
        this.reflowQueue();
      });
    };
    if (c.plan.kind === 'oldVoucher' && !c.voucherDone) {
      this.openMinigame({ type: 'decision', dialog: voucherDialog() }, (r) => {
        if (r.cancelled) return;
        c.voucherDone = true;
        if (r.choice === 'accept') {
          this.ctrl.mistake(8);
          this.ctrl.customerServed(false, c.waited);
          audio.play('error');
          this.toast('📜 Você aceitou o vale de 1998. O caixa vai fechar R$ 23,50 negativo. (erro)', 'bad', true);
          c.leave(CUSTOMER_EXIT, false);
          this.reflowQueue();
        } else {
          this.toast('A senhora suspirou e pagou em dinheiro.', 'info');
          this.time.delayedCall(150, go);
        }
      });
      return;
    }
    go();
  }

  private restock(cat: ProductCategory): void {
    this.openMinigame({ type: 'fefo', category: cat, items: createFefo(this.rng, cat) }, (r) => {
      if (r.cancelled) return;
      this.penalize(r.mistakes);
      if (this.ctrl.restocked(cat)) {
        this.setCarry(null);
        audio.play('success');
        this.toast(`📦 ${CATEGORY_INFO[cat].label} reposto(s)!${r.mistakes ? ` (${r.mistakes} erro(s) de validade)` : ' Sem erros!'}`, 'good');
      }
    });
  }

  private returnMisplaced(): void {
    const key = this.misplacedKey;
    this.misplacedKey = null;
    this.setCarry(null);
    audio.play('success');
    const ev = this.active.find((e) => e.key === key && !e.done);
    if (ev) this.finishEvent(ev, true, '👻 Produto de volta ao lugar. O fantasma agradece (eu acho).');
  }

  private clean(spillId: number, name: string): void {
    const kind = this.spills.find((s) => s.id === spillId)?.kind ?? 'water';
    this.openMinigame({ type: 'mop', grid: createMopGrid(this.rng, kind === 'slime' || kind === 'coffee' ? 0.45 : 0.2), spillLabel: name }, (r) => {
      if (r.cancelled || !r.success) return;
      this.removeSpill(spillId);
      this.ctrl.spillCleaned();
      audio.play('mop');
      this.toast(`🧽 ${name[0].toUpperCase() + name.slice(1)} limpo(a).`, 'good');
    });
  }

  private stockCheck(): void {
    this.openMinigame({ type: 'stock', puzzle: createStockPuzzle(this.rng, this.difficulty >= 4 ? 4 : 3, this.difficulty >= 3 ? 12 : 9) }, (r) => {
      if (r.cancelled) return;
      this.penalize(r.mistakes);
      if (r.openedWeird) this.weirdBox();
      if (r.success) {
        this.ctrl.stockChecked();
        audio.play('success');
        this.toast('📋 Estoque conferido!', 'good');
      }
    });
  }

  private weirdBox(): void {
    const roll = this.rng.int(0, 2);
    if (roll === 0) {
      audio.play('scare');
      this.scare(0.6);
      this.toast('🐦 Um POMBO saiu voando da caixa sem etiqueta! (caos +)', 'scare', true);
      this.ctrl.chaos.add(4);
    } else if (roll === 1) {
      this.toast('🐈 Era só o gato do estoque. Ele te encarou e você se acalmou. (caos −)', 'good');
      this.ctrl.chaos.relieve(6);
    } else {
      audio.play('whisper');
      this.toast('A caixa estava vazia. Mas quente. Por que está quente?', 'scare');
    }
  }

  private searchImpossible(): void {
    const ev = this.findEvent('impossible_product');
    const product = ev?.data.product ?? 'produto impossível';
    this.openMinigame({ type: 'stock', puzzle: createStockPuzzle(this.rng, 1, 9, product), impossible: product }, (r) => {
      if (r.cancelled) return;
      this.penalize(r.mistakes);
      if (r.success) {
        this.facelessQuest = 'found';
        this.setCarry({ kind: 'mystery' });
        audio.play('pickup');
        this.toast(`❔ Você achou: "${product}". Leve ao caixa.`, 'good', true);
      }
    });
  }

  private talkFaceless(ev: ActiveEvent): void {
    this.openMinigame({ type: 'decision', dialog: facelessDialog(ev.data.product ?? '???') }, (r) => {
      if (r.cancelled) return;
      ev.data.asked = true;
      if (r.choice === 'search') {
        this.facelessQuest = 'searching';
        this.toast('Procure o produto na mesa de conferência do Estoque.', 'info', true);
      } else {
        this.makeFacelessHostile();
        this.facelessQuest = 'searching';
        audio.play('scare');
        this.scare(1);
        this.toast('"...Entendo." Ele vai te acompanhar pelo resto do turno. (Ainda dá para achar o produto.)', 'scare', true);
      }
    });
  }

  private deliverMystery(ev: ActiveEvent): void {
    this.setCarry(null);
    this.facelessQuest = 'none';
    this.ctrl.stats.facelessHelped = true;
    audio.play('register');
    this.finishEvent(ev, true, '🙏 O Freguês Sem Rosto pagou com uma moeda de 1817 e sumiu. Satisfeito.');
    this.ctrl.chaos.relieve(10);
  }

  private investigateBox(ev: ActiveEvent): void {
    this.openMinigame({ type: 'decision', dialog: noisyBoxDialog() }, (r) => {
      if (r.cancelled) return;
      if (r.choice === 'open') {
        this.weirdBox();
        this.finishEvent(ev, true);
      } else {
        this.finishEvent(ev, true, 'Mais três voltas de fita. Problema do turno da manhã.');
      }
    });
  }

  private answerPhone(ev: ActiveEvent): void {
    const hint = KEY_SPOTS[this.plan.keySpot].hint;
    const variant = this.rng.int(0, 2);
    this.ctrl.stats.phoneAnswered++;
    this.openMinigame({ type: 'decision', dialog: phoneDialog(variant, hint) }, (r) => {
      if (r.cancelled) return;
      if (r.choice === 'listen' && variant === 0) {
        this.keyHintRevealed = true;
        this.finishEvent(ev, true, `🔑 Dica anotada: as chaves estão ${hint}.`);
      } else if (r.choice === 'ask') {
        this.finishEvent(ev, true, 'A ligação caiu. Você se sente estranhamente educado.');
        this.ctrl.chaos.relieve(3);
      } else {
        this.finishEvent(ev, true, 'Você desligou. O telefone ficou quente na sua mão.');
      }
    });
  }

  private rebootCardMachine(ev: ActiveEvent): void {
    this.openMinigame({ type: 'cardMachine', sequence: createCardSequence(this.rng, this.difficulty >= 3 ? 6 : 5) }, (r) => {
      if (r.cancelled) return;
      this.penalize(r.mistakes, 2);
      if (r.success) {
        audio.play('success');
        this.finishEvent(ev, true, '💳 Maquininha reiniciada. "APROVADO".');
      }
    });
  }

  private fixPower(ev: ActiveEvent): void {
    this.openMinigame({ type: 'power' }, (r) => {
      if (r.cancelled || !r.success) return;
      audio.play('breaker');
      this.ctrl.stats.blackoutsSurvived++;
      this.finishEvent(ev, true, '💡 Energia restaurada! A Sombra se desfez na luz.');
    });
  }

  private checkThermostat(): void {
    this.openMinigame({ type: 'thermostat', fridges: createThermostat(this.rng) }, (r) => {
      if (r.cancelled || !r.success) return;
      this.ctrl.completeClosing('thermostat');
      audio.play('success');
      this.toast('🌡️ Geladeiras entre 2 °C e 5 °C.', 'good');
    });
  }

  private lockFront(): void {
    const code = this.plan.padlockCode;
    this.openMinigame({ type: 'padlock', code, start: createPadlockStart(this.rng, code) }, (r) => {
      if (r.cancelled || !r.success) return;
      this.ctrl.completeClosing('frontDoor');
      audio.play('lock');
      this.endShift('victory');
    });
  }

  // =====================================================================
  // LUZ, CLIMA E HUD
  // =====================================================================
  private updateLighting(): void {
    const tier = this.ctrl.chaos.tier;
    const calm = this.reducedMotion;
    let darkness = this.lightsOut ? 0.95 : 0.62 + tier * 0.03;
    if (this.flickerFor > 0 && !this.lightsOut) darkness = calm ? 0.75 : this.rng.chance(0.35) ? 0.92 : 0.55;
    const lights: LightSource[] = [];
    if (!this.lightsOut) {
      for (const l of LAMPS) {
        let intensity = l.room === 'shop' ? 0.85 : 0.55;
        if (!calm && tier >= 2 && this.rng.chance(0.012 * tier)) intensity = 0.15;
        const p = tileCenter(l.col, l.row);
        lights.push({ x: p.x, y: p.y, radius: l.room === 'shop' ? 150 : 115, intensity });
      }
      this.map.fridgeTiles.forEach((tiles, i) => {
        const t = tiles[1];
        lights.push({ x: t.x - 6, y: t.y + 16, radius: this.fridgeOpen[i] ? 120 : 85, intensity: 0.8 });
      });
      lights.push({ x: 3 * TILE, y: 14 * TILE, radius: 80, intensity: 0.6 });
    }
    lights.push({ x: 7 * TILE, y: 20.6 * TILE, radius: 70, intensity: 0.55 }); // letreiro neon (bateria própria)
    lights.push({ x: this.player.x, y: this.player.y, radius: this.lightsOut ? 48 : 70, intensity: 0.75 });
    this.lighting.render({
      darkness,
      lights,
      flashlight: { x: this.player.x, y: this.player.y, angle: this.player.facing, intensity: this.lightsOut ? 1 : 0.5 },
    });
  }

  private updateWeatherFx(dt: number): void {
    if (this.session.weather.condition !== 'storm' || this.reducedMotion || this.settings.gentleScares) return;
    this.lightningIn -= dt;
    if (this.lightningIn <= 0) {
      this.lightningIn = this.rng.range(12, 25);
      this.cameras.main.flash(120, 200, 210, 255);
      this.time.delayedCall(700, () => audio.play('thunder'));
    }
  }

  private emitHud(): void {
    const ctrl = this.ctrl;
    // Momento-chave para quem está aprendendo: avisar com destaque que o fechamento abriu.
    if (!this.closingAnnounced && ctrl.closingUnlocked()) {
      this.closingAnnounced = true;
      audio.play('success');
      this.toast('🔓 Fechamento liberado! Agora: chaves → geladeiras → porta dos fundos → porta da frente.', 'good', true);
    }
    const activeEvents: ActiveEventView[] = this.active
      .filter((e) => !e.done && e.def.kind !== 'ambience')
      .map((e) => ({
        key: e.key,
        title: `${e.def.emoji} ${e.def.title}`,
        hint: this.eventHint(e),
        urgent: e.def.kind === 'threat',
        threat: !!e.def.threat && this.threatActive(e.def.threat),
      }));
    if (this.keyHintRevealed && !ctrl.closing.keys) {
      activeEvents.push({ key: 'keyhint', title: '🔑 Dica do telefone', hint: `Chaves ${KEY_SPOTS[this.plan.keySpot].hint}`, urgent: false });
    }
    this.bridge.toUi.emit('hud', {
      clock: ctrl.clock,
      progress: ctrl.progress,
      secondsLeft: ctrl.secondsLeft,
      chaos: Math.round(ctrl.chaos.value),
      chaosTier: ctrl.chaos.tier,
      objectives: ctrl.objectiveViews(),
      carrying: this.player.carry ? this.carryLabel() : null,
      activeEvents,
      customersWaiting: this.customers.filter((c) => c.queueIndex >= 0).length,
      score: ctrl.liveScore(),
      lightsOut: this.lightsOut,
      closingUnlocked: ctrl.closingUnlocked(),
      nextStep: ctrl.nextStep(),
      forgivesLeft: ctrl.forgivesLeft,
    });
  }

  private eventHint(e: ActiveEvent): string {
    if (e.def.id === 'impossible_product') {
      if (this.facelessQuest === 'found') return 'Leve o produto impossível até o caixa.';
      if (this.facelessQuest === 'searching') return 'Procure o produto na mesa de conferência (Estoque).';
    }
    if (e.def.id === 'fridge_open' && this.threatActive('freezer')) return `O Friozinho está solto! Feche a geladeira ${(e.data.fridge ?? 0) + 1}.`;
    if (e.def.id === 'products_fall') return `Limpe ${e.data.spills?.length ?? 0} sujeira(s) no corredor (precisa do rodo).`;
    return e.def.hint;
  }

  // =====================================================================
  // FIM DO TURNO
  // =====================================================================
  endShift(outcome: Outcome, capturedBy: ThreatId | null = null): void {
    if (this.finished) return;
    this.finished = true;
    this.player.stop();
    this.physics.pause();
    if (this.activeMinigame) this.activeMinigame = null;
    const ctrl = this.ctrl;
    const won = outcome === 'victory';
    const tasks = ctrl.tasksSummary();
    ctrl.stats.tasksCompleted = tasks.done;
    ctrl.stats.tasksTotal = tasks.total;
    ctrl.stats.spillsLeft = this.spills.length;
    const survivedSeconds = Math.min(ctrl.elapsed, ctrl.duration);
    const { total, breakdown } = computeScore({
      stats: ctrl.stats,
      outcome,
      difficulty: this.session.difficulty,
      closingSteps: ctrl.closingSteps(),
      survivedFraction: survivedSeconds / ctrl.duration,
      secondsLeft: ctrl.secondsLeft,
    });
    const rating = rateRun({ outcome, capturedBy, stats: ctrl.stats, difficulty: this.session.difficulty });
    let lossExplanation: string | null = null;
    const tips: string[] = [];
    if (outcome === 'captured' && capturedBy) {
      lossExplanation = `${THREAT_LOSS[capturedBy].name}: ${THREAT_LOSS[capturedBy].explanation}`;
      tips.push(THREAT_LOSS[capturedBy].tip);
    } else if (outcome === 'chaos') {
      lossExplanation = CHAOS_LOSS.explanation;
      tips.push(CHAOS_LOSS.tip);
    } else if (outcome === 'time') {
      lossExplanation = TIME_LOSS.explanation;
      tips.push(TIME_LOSS.tip);
      const pending = ctrl.objectiveViews().filter((o) => !o.done).map((o) => o.label);
      if (pending.length) tips.push(`Ficou pendente: ${pending.join(', ')}.`);
    }
    if (!won && ctrl.stats.mistakes >= 4) tips.push('Muitos erros aumentam o caos: confira o troco e a gôndola antes de confirmar.');
    if (!won && ctrl.stats.customersLost >= 2) tips.push('Clientes perdidos custam caro: passe no caixa entre uma tarefa e outra.');

    const result: RunResult = {
      outcome,
      capturedBy,
      mode: this.session.mode,
      seed: this.session.seed,
      dateKey: this.session.dateKey,
      difficulty: this.session.difficulty,
      score: total,
      scoreBreakdown: breakdown,
      rating,
      survivedSeconds: Math.round(survivedSeconds),
      shiftSeconds: ctrl.duration,
      clockAtEnd: ctrl.clock,
      stats: { ...ctrl.stats },
      events: this.eventLog.slice(),
      weather: this.session.weather,
      influence: this.session.influence,
      lossExplanation,
      tips,
      unlockedAchievements: [],
      finishedAt: Date.now(),
    };
    audio.setLoop('radio', false);
    audio.setLoop('hum', false);
    audio.stopMusic();
    audio.play(won ? 'win' : 'lose');
    if (!won && !this.reducedMotion) this.cameras.main.fade(900, 10, 0, 20);
    if (won) this.cameras.main.flash(500, 255, 225, 77);
    this.bridge.toUi.emit('prompt', null);
    this.time.delayedCall(won ? 700 : 1000, () => this.bridge.toUi.emit('gameover', result));
  }

  // ---------- ganchos de teste (somente em desenvolvimento) ----------
  /** Completa as tarefas obrigatórias (usado nos testes manuais no navegador). */
  debugCompleteMandatory(): void {
    if (!import.meta.env.DEV) return;
    const ctrl = this.ctrl;
    while (!ctrl.serveDone) ctrl.customerServed(true, 1);
    while (ctrl.restockPending.length) ctrl.restocked(ctrl.restockPending[0]);
    while (!ctrl.cleanDone) ctrl.spillCleaned();
    while (!ctrl.stockDone) ctrl.stockChecked();
  }

  debugTeleport(col: number, row: number): void {
    if (!import.meta.env.DEV) return;
    const p = tileCenter(col, row);
    this.player.teleport(p.x, p.y);
  }

  debugStartEvent(id: EventId): void {
    if (!import.meta.env.DEV) return;
    this.startEvent(id);
  }
}
