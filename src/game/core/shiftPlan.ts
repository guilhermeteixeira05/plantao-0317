import type { ProductCategory, SessionConfig } from '../../types/game';
import { CUSTOMER_PROFILES, type CustomerKind } from '../../data/customers';
import { DIFFICULTIES } from '../../data/difficulties';
import { CATEGORIES } from '../../data/products';
import { createRng } from '../../utils/rng';
import { buildEventSchedule, type ScheduledEvent } from '../events/EventDirector';
import { ENTRANCE_PUDDLES, KEY_SPOTS, SPILL_SPOTS } from '../maps/storeMap';

export type SpillKind = 'water' | 'juice' | 'coffee' | 'slime';

export interface CustomerPlan {
  at: number;
  kind: CustomerKind;
  name: string;
  line: string;
  look: number;
}

export interface ShiftPlan {
  events: ScheduledEvent[];
  customers: CustomerPlan[];
  initialSpills: { col: number; row: number; kind: SpillKind }[];
  keySpot: number;
  restock: ProductCategory[];
  padlockCode: number[];
}

/** Semente efetiva: o diário usa a data; partidas livres usam um código. */
export function seedFor(session: Pick<SessionConfig, 'mode' | 'seed' | 'difficulty'>): string {
  return `${session.seed}|d${session.difficulty}`;
}

/**
 * Tudo o que é sorteado no INÍCIO do turno sai daqui, a partir da semente.
 * Mesma semente + mesma dificuldade = mesmo turno (eventos, clientes,
 * sujeiras, chaves, código do cadeado). O clima só entra se a sessão permitir.
 */
export function createShiftPlan(session: SessionConfig): ShiftPlan {
  const root = createRng(seedFor(session));
  const diff = DIFFICULTIES[session.difficulty];

  const events = buildEventSchedule({
    rng: root.fork('events'),
    difficulty: session.difficulty,
    eventCount: diff.eventCount,
    influence: session.influence,
  });

  const cRng = root.fork('customers');
  const customers: CustomerPlan[] = [];
  const start = 0.02;
  const end = 0.8;
  const slot = (end - start) / diff.customers;
  for (let i = 0; i < diff.customers; i++) {
    const strange = cRng.chance(diff.strangeCustomerChance);
    const pool = CUSTOMER_PROFILES.filter((p) => p.strange === strange);
    const profile = cRng.pick(pool);
    customers.push({
      at: Number((start + slot * i + cRng.range(0.05, 0.75) * slot).toFixed(4)),
      kind: profile.kind,
      name: cRng.pick(profile.names),
      line: cRng.pick(profile.lines),
      look: cRng.int(0, 5),
    });
  }

  const lRng = root.fork('layout');
  const spillKinds: SpillKind[] = ['water', 'juice', 'coffee', 'slime'];
  const spots = lRng.shuffle(SPILL_SPOTS).slice(0, diff.cleanTarget);
  const initialSpills = spots.map((s) => ({ ...s, kind: lRng.pick(spillKinds) }));
  if (session.influence && ['rain', 'storm', 'drizzle'].includes(session.influence.condition)) {
    // Noite chuvosa (dado real): pé molhado na entrada = uma poça extra.
    initialSpills.push({ ...ENTRANCE_PUDDLES[0], kind: 'water' });
  }

  return {
    events,
    customers,
    initialSpills,
    keySpot: lRng.int(0, KEY_SPOTS.length - 1),
    restock: lRng.shuffle(CATEGORIES).slice(0, diff.restockTarget),
    padlockCode: [lRng.int(0, 9), lRng.int(0, 9), lRng.int(0, 9)],
  };
}
