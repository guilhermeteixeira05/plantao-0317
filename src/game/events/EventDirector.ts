import type { DifficultyId, WeatherInfluence } from '../../types/game';
import type { Rng } from '../../utils/rng';
import { EVENT_CATALOG, EVENT_IDS, type EventDef, type EventId } from './eventCatalog';

export interface ScheduledEvent {
  /** Momento do turno (0..1) em que o evento dispara. */
  at: number;
  id: EventId;
}

export interface ScheduleOptions {
  rng: Rng;
  difficulty: DifficultyId;
  eventCount: number;
  /** Clima que influencia pesos. Null = neutro (desafio diário). */
  influence: WeatherInfluence | null;
}

const WINDOW_START = 0.07;
const WINDOW_END = 0.86;
/** O apagão é garantido perto da metade do turno (todo jogador vê o minigame elétrico). */
const GUARANTEED_BLACKOUT_AT = 0.45;
/** Quanto a fila inteira de eventos é empurrada quando um evento precisa esperar. */
export const POSTPONE_STEP = 0.03;

/** Multiplicador de peso por clima. Só é usado fora do desafio diário. */
export function weatherMultiplier(def: EventDef, influence: WeatherInfluence | null): number {
  if (!influence || !def.weather) return 1;
  let mult = 1;
  const byCondition = def.weather.conditions?.[influence.condition];
  if (byCondition) mult *= byCondition;
  if (def.weather.hot && influence.hot) mult *= def.weather.hot;
  return mult;
}

export function maxOccurrences(def: EventDef, difficulty: DifficultyId): number {
  // Em dificuldades altas, a loja pode apagar duas vezes.
  if (def.id === 'blackout' && difficulty >= 4) return 2;
  return def.maxPerShift;
}

/**
 * Gera a agenda completa de eventos do turno a partir da semente.
 * A agenda é estratificada (um evento por janela de tempo) para evitar
 * acúmulo injusto e repetições seguidas.
 */
export function buildEventSchedule(opts: ScheduleOptions): ScheduledEvent[] {
  const { rng, difficulty, eventCount, influence } = opts;
  const n = Math.max(1, eventCount);
  const slot = (WINDOW_END - WINDOW_START) / n;
  const blackoutSlot = Math.min(n - 1, Math.max(0, Math.floor((GUARANTEED_BLACKOUT_AT - WINDOW_START) / slot)));
  const counts = new Map<EventId, number>();
  const out: ScheduledEvent[] = [];
  let prev: EventDef | null = null;

  for (let i = 0; i < n; i++) {
    const at = WINDOW_START + slot * i + rng.range(0.15, 0.85) * slot;
    let chosen: EventDef | null;
    if (i === blackoutSlot) {
      chosen = EVENT_CATALOG.blackout;
    } else {
      const eligible = EVENT_IDS.map((id) => EVENT_CATALOG[id]).filter((def) => {
        const used = counts.get(def.id) ?? 0;
        return (
          // Um segundo apagão (dificuldades altas) só pode vir DEPOIS do garantido.
          !(def.id === 'blackout' && i < blackoutSlot) &&
          def.minDifficulty <= difficulty &&
          def.minProgress <= at &&
          used < maxOccurrences(def, difficulty) &&
          def.id !== prev?.id
        );
      });
      chosen = rng.weighted(eligible, (def) => {
        let w = def.weight * weatherMultiplier(def, influence);
        // Evita duas ameaças em sequência (justiça).
        if (prev?.kind === 'threat' && def.kind === 'threat') w *= 0.25;
        return w;
      });
      if (!chosen) chosen = EVENT_CATALOG.flicker;
    }
    counts.set(chosen.id, (counts.get(chosen.id) ?? 0) + 1);
    out.push({ at: Number(at.toFixed(4)), id: chosen.id });
    prev = chosen;
  }
  return out;
}

/**
 * Entrega os eventos da agenda conforme o turno avança. Se um evento não
 * pode começar agora (ex.: já existe uma ameaça ativa), TODA a fila restante
 * é empurrada um pouco — a ORDEM nunca muda, o que mantém o desafio diário
 * igual para todos.
 */
export class EventDirector {
  private cursor = 0;
  private offset = 0;

  constructor(public readonly schedule: readonly ScheduledEvent[]) {}

  due(progress: number, canStart: (ev: ScheduledEvent) => boolean = () => true): ScheduledEvent[] {
    const ready: ScheduledEvent[] = [];
    while (this.cursor < this.schedule.length) {
      const ev = this.schedule[this.cursor];
      if (ev.at + this.offset > progress) break;
      if (!canStart(ev)) {
        this.offset += POSTPONE_STEP;
        break;
      }
      ready.push(ev);
      this.cursor++;
    }
    return ready;
  }

  get delivered(): number {
    return this.cursor;
  }

  get remaining(): number {
    return this.schedule.length - this.cursor;
  }

  get delay(): number {
    return this.offset;
  }
}
