import type { ProductCategory, ThreatId, ToastTone } from '../../types/game';
import type { Rng } from '../../utils/rng';
import { CATEGORIES, CATEGORY_INFO, IMPOSSIBLE_PRODUCTS } from '../../data/products';
import type { SfxName } from '../../services/audioService';
import type { SpillKind } from '../core/shiftPlan';
import { AISLE_OF, ENTRANCE_PUDDLES } from '../maps/storeMap';
import type { ShiftController } from '../systems/ShiftController';
import type { Cell } from '../systems/pathfinding';
import type { EventDef } from './eventCatalog';
import { EVENT_CATALOG, type EventId } from './eventCatalog';

export interface ActiveEvent {
  key: string;
  def: EventDef;
  startedAt: number;
  done: boolean;
  data: {
    fridge?: number;
    grace?: number;
    spills?: number[];
    category?: ProductCategory;
    ringIn?: number;
    shadowIn?: number;
    asked?: boolean;
    patience?: number;
    hostileFor?: number;
    product?: string;
    puddleIn?: number;
    searching?: boolean;
  };
}

/** O que os eventos podem fazer no mundo. Implementado pela ShiftScene. */
export interface ShiftWorld {
  readonly rng: Rng;
  readonly ctrl: ShiftController;
  readonly difficulty: number;
  readonly reducedMotion: boolean;
  setBlackout(on: boolean): void;
  setFridgeOpen(index: number, open: boolean): void;
  isFridgeOpen(index: number): boolean;
  spawnSpill(col: number, row: number, kind: SpillKind): number;
  spawnGhost(target: Cell, category: ProductCategory, eventKey: string): void;
  spawnThreat(id: ThreatId, opts?: { fridge?: number }): void;
  despawnThreat(id: ThreatId): void;
  threatActive(id: ThreatId): boolean;
  makeFacelessHostile(): void;
  wakeMascot(on: boolean): void;
  setFrontDoorOpen(open: boolean): void;
  setRegisterError(on: boolean): void;
  setRadio(on: boolean): void;
  setNoisyBox(on: boolean): void;
  flicker(seconds: number): void;
  playerDistanceTo(cell: Cell): number;
  toast(text: string, tone: ToastTone, urgent?: boolean): void;
  sfx(name: SfxName): void;
  scare(intensity: number): void;
  finishEvent(ev: ActiveEvent, credited: boolean, message?: string): void;
}

export interface EventHandler {
  start(world: ShiftWorld, ev: ActiveEvent): void;
  update?(world: ShiftWorld, ev: ActiveEvent, dt: number, elapsed: number): void;
  /** Limpeza quando o evento termina (resolvido ou expirado). */
  end?(world: ShiftWorld, ev: ActiveEvent): void;
}

/** Pontos de surgimento da Sombra — a cena escolhe o mais longe do jogador (justiça). */
export const SHADOW_SPAWNS: Cell[] = [
  { col: 15, row: 3 },
  { col: 5, row: 4 },
  { col: 20, row: 19 },
  { col: 27, row: 13 },
];

/** Implementação de cada evento do catálogo (efeito no mundo). */
export const EVENT_HANDLERS: Record<EventId, EventHandler> = {
  blackout: {
    start(w, ev) {
      w.setBlackout(true);
      w.sfx('powerdown');
      w.scare(0.6);
      w.toast('⚡ APAGÃO! O quadro de luz fica no Depósito.', 'scare', true);
      ev.data.shadowIn = w.difficulty >= 2 ? 3 : -1;
    },
    update(w, ev, dt) {
      if (ev.data.shadowIn === undefined || ev.data.shadowIn < 0) return;
      ev.data.shadowIn -= dt;
      if (ev.data.shadowIn <= 0) {
        ev.data.shadowIn = -1;
        w.spawnThreat('shadow');
        w.sfx('whisper');
        w.toast('Algo se move no escuro... Aponte a lanterna para ele.', 'scare', true);
      }
    },
    end(w) {
      w.setBlackout(false);
      w.despawnThreat('shadow');
      w.sfx('powerup');
    },
  },
  fridge_open: {
    start(w, ev) {
      const closed = [0, 1, 2].filter((i) => !w.isFridgeOpen(i));
      const i = closed.length ? w.rng.pick(closed) : 0;
      ev.data.fridge = i;
      ev.data.grace = w.ctrl.diff.fridgeGraceSeconds;
      w.setFridgeOpen(i, true);
      w.sfx('fridge');
      w.toast(`🧊 A geladeira ${i + 1} abriu sozinha! Feche antes que algo saia.`, 'event', true);
    },
    update(w, ev, dt) {
      if (ev.data.grace === undefined || ev.data.grace < 0) return;
      ev.data.grace -= dt;
      if (ev.data.grace <= 0) {
        ev.data.grace = -1;
        w.spawnThreat('freezer', { fridge: ev.data.fridge });
        w.sfx('freeze');
        w.scare(0.8);
        w.toast('O FRIOZINHO saiu da geladeira! Feche a porta para puxá-lo de volta.', 'scare', true);
      }
    },
    end(w, ev) {
      if (ev.data.fridge !== undefined) w.setFridgeOpen(ev.data.fridge, false);
      w.despawnThreat('freezer');
    },
  },
  ghost_customer: {
    start(w, ev) {
      const cat = w.rng.pick(CATEGORIES);
      const aisle = AISLE_OF[w.rng.pick(CATEGORIES)];
      ev.data.category = cat;
      w.sfx('bell');
      w.spawnGhost({ col: aisle.col, row: w.rng.int(aisle.rows[0], aisle.rows[1]) }, cat, ev.key);
      w.toast('🔔 Alguém entrou na loja...', 'event');
    },
  },
  phone_call: {
    start(w, ev) {
      ev.data.ringIn = 0;
      w.toast('📞 O telefone da Área de Funcionários está tocando.', 'event', true);
    },
    update(w, ev, dt, elapsed) {
      ev.data.ringIn = (ev.data.ringIn ?? 0) - dt;
      if (ev.data.ringIn <= 0) {
        ev.data.ringIn = 2.4;
        w.sfx('phone');
      }
      if (ev.def.timeoutSeconds && elapsed - ev.startedAt > ev.def.timeoutSeconds) {
        w.finishEvent(ev, false, 'O telefone parou de tocar. Isso é pior.');
      }
    },
  },
  products_fall: {
    start(w, ev) {
      const cat = w.rng.pick(CATEGORIES);
      const aisle = AISLE_OF[cat];
      const kinds: SpillKind[] = ['juice', 'coffee', 'slime'];
      const r1 = w.rng.int(aisle.rows[0], aisle.rows[1] - 2);
      ev.data.spills = [w.spawnSpill(aisle.col, r1, w.rng.pick(kinds)), w.spawnSpill(aisle.col + 1, r1 + 2, w.rng.pick(kinds))];
      ev.data.category = cat;
      w.sfx('crash');
      w.scare(0.3);
      w.toast(`🫙 CRASH! Produtos caíram perto da gôndola de ${CATEGORY_INFO[cat].label}.`, 'event');
    },
  },
  mascot_moves: {
    start(w) {
      w.wakeMascot(true);
      w.sfx('squeak');
      w.toast('🎈 Seu Biruta, o boneco inflável, mudou de lugar... Não dê as costas pra ele.', 'scare', true);
    },
    update(w, ev, _dt, elapsed) {
      if (ev.def.timeoutSeconds && elapsed - ev.startedAt > ev.def.timeoutSeconds) {
        w.finishEvent(ev, true, 'Seu Biruta voltou para a entrada. Como se nada tivesse acontecido.');
      }
    },
    end(w) {
      w.wakeMascot(false);
    },
  },
  stock_noise: {
    start(w) {
      w.setNoisyBox(true);
      w.sfx('whisper');
      w.toast('📦 Uma caixa no fundo do Estoque está se mexendo.', 'event');
    },
    end(w) {
      w.setNoisyBox(false);
    },
  },
  impossible_product: {
    start(w, ev) {
      ev.data.product = w.rng.pick(IMPOSSIBLE_PRODUCTS);
      ev.data.asked = false;
      ev.data.patience = 30;
      ev.data.hostileFor = 0;
      w.spawnThreat('faceless');
      w.sfx('bell');
      w.toast('❔ Um freguês... sem rosto... espera no caixa.', 'scare', true);
    },
    update(w, ev, dt) {
      const hostile = w.threatActive('faceless');
      if (!ev.data.asked) {
        ev.data.patience = (ev.data.patience ?? 0) - dt;
        if (ev.data.patience <= 0 && !hostile) {
          ev.data.asked = true;
          w.makeFacelessHostile();
          w.scare(0.8);
          w.toast('O Freguês Sem Rosto cansou de esperar. Ele está vindo até você.', 'scare', true);
        }
      }
      if (hostile) {
        ev.data.hostileFor = (ev.data.hostileFor ?? 0) + dt;
        if (ev.data.hostileFor > 40) w.finishEvent(ev, false, 'O Freguês Sem Rosto sumiu. Por enquanto.');
      }
    },
    end(w) {
      w.despawnThreat('faceless');
    },
  },
  storm_door: {
    start(w, ev) {
      w.setFrontDoorOpen(true);
      w.sfx('thunder');
      w.scare(0.4);
      ev.data.spills = ENTRANCE_PUDDLES.map((p) => w.spawnSpill(p.col, p.row, 'water'));
      ev.data.puddleIn = 14;
      w.toast('🌧️ O vento abriu a porta da frente! A chuva está entrando.', 'event', true);
    },
    update(w, ev, dt) {
      ev.data.puddleIn = (ev.data.puddleIn ?? 14) - dt;
      if (ev.data.puddleIn <= 0 && (ev.data.spills?.length ?? 0) < 4) {
        ev.data.puddleIn = 14;
        ev.data.spills?.push(w.spawnSpill(w.rng.int(4, 9), w.rng.int(18, 20), 'water'));
      }
    },
    end(w) {
      w.setFrontDoorOpen(false);
    },
  },
  card_machine: {
    start(w) {
      w.setRegisterError(true);
      w.sfx('error');
      w.toast('💳 A maquininha travou com "ERRO 0317". Reinicie no caixa.', 'event');
    },
    end(w) {
      w.setRegisterError(false);
    },
  },
  radio: {
    start(w) {
      w.setRadio(true);
      w.toast('📻 O rádio da copa ligou sozinho. Forró... ao contrário?', 'event');
    },
    end(w) {
      w.setRadio(false);
    },
  },
  flicker: {
    start(w, ev) {
      w.flicker(ev.def.timeoutSeconds ?? 5);
      w.sfx('whisper');
      w.toast('💡 As luzes piscaram. Tinha MAIS gente no corredor?', 'scare');
    },
    update(w, ev, _dt, elapsed) {
      if (elapsed - ev.startedAt > (ev.def.timeoutSeconds ?? 5)) w.finishEvent(ev, false);
    },
  },
};

export function createActiveEvent(id: EventId, key: string, startedAt: number): ActiveEvent {
  return { key, def: EVENT_CATALOG[id], startedAt, done: false, data: {} };
}

