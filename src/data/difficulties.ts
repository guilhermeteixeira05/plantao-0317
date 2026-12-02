import type { DifficultyId } from '../types/game';

/**
 * Configuração de cada nível de dificuldade. Tudo o que muda entre níveis está
 * aqui (dados), e não espalhado pelo código — facilita balancear e documentar.
 */
export interface DifficultyDef {
  id: DifficultyId;
  name: string;
  tagline: string;
  /** Duração real do turno em segundos (03:17 → 06:00). */
  shiftSeconds: number;
  customers: number;
  serveTarget: number;
  restockTarget: number;
  cleanTarget: number;
  stockTarget: number;
  /** Quantidade de eventos agendados no turno. */
  eventCount: number;
  /** Paciência do cliente na fila (s). */
  patienceSeconds: number;
  /** Chance de um cliente ser "estranho". */
  strangeCustomerChance: number;
  threatSpeed: number;
  chaosGain: number;
  /** Capturas "perdoadas" (desmaio) antes da derrota. */
  forgivenCaptures: number;
  /** Segundos para fechar a geladeira antes do Friozinho sair. */
  fridgeGraceSeconds: number;
  scoreMultiplier: number;
}

export const DIFFICULTIES: Record<DifficultyId, DifficultyDef> = {
  1: {
    id: 1,
    name: 'Calmo',
    tagline: 'Só uns barulhinhos. Ideal para o primeiro plantão.',
    shiftSeconds: 360,
    customers: 4,
    serveTarget: 3,
    restockTarget: 2,
    cleanTarget: 2,
    stockTarget: 1,
    eventCount: 5,
    patienceSeconds: 75,
    strangeCustomerChance: 0.2,
    threatSpeed: 0.72,
    chaosGain: 0.65,
    forgivenCaptures: 2,
    fridgeGraceSeconds: 18,
    scoreMultiplier: 0.8,
  },
  2: {
    id: 2,
    name: 'Estranho',
    tagline: 'O mascote parece ter se mexido. Parece.',
    shiftSeconds: 345,
    customers: 5,
    serveTarget: 4,
    restockTarget: 2,
    cleanTarget: 3,
    stockTarget: 1,
    eventCount: 7,
    patienceSeconds: 62,
    strangeCustomerChance: 0.3,
    threatSpeed: 0.85,
    chaosGain: 0.85,
    forgivenCaptures: 1,
    fridgeGraceSeconds: 15,
    scoreMultiplier: 1,
  },
  3: {
    id: 3,
    name: 'Caótico',
    tagline: 'Tudo acontece ao mesmo tempo. Inclusive o que não devia.',
    shiftSeconds: 330,
    customers: 6,
    serveTarget: 4,
    restockTarget: 3,
    cleanTarget: 3,
    stockTarget: 1,
    eventCount: 9,
    patienceSeconds: 52,
    strangeCustomerChance: 0.4,
    threatSpeed: 1,
    chaosGain: 1,
    forgivenCaptures: 1,
    fridgeGraceSeconds: 12,
    scoreMultiplier: 1.25,
  },
  4: {
    id: 4,
    name: 'Pânico',
    tagline: 'O freezer tem planos. O telefone também.',
    shiftSeconds: 315,
    customers: 7,
    serveTarget: 5,
    restockTarget: 3,
    // Rebalanceado após as partidas automáticas (docs/evidencias-testes.md, seção 3.1).
    cleanTarget: 3,
    stockTarget: 1,
    eventCount: 10,
    patienceSeconds: 45,
    strangeCustomerChance: 0.5,
    threatSpeed: 1.1,
    chaosGain: 1.15,
    forgivenCaptures: 0,
    fridgeGraceSeconds: 10,
    scoreMultiplier: 1.5,
  },
  5: {
    id: 5,
    name: 'Madrugada Impossível',
    tagline: 'Ninguém fecha essa loja. Prove o contrário.',
    // Rebalanceado após as partidas automáticas: com 300 s e 13 eventos faltavam ~20% de tempo
    // mesmo jogando bem (docs/evidencias-testes.md, seção 3.1).
    shiftSeconds: 315,
    customers: 8,
    serveTarget: 5,
    restockTarget: 3,
    cleanTarget: 3,
    stockTarget: 1,
    eventCount: 11,
    patienceSeconds: 40,
    strangeCustomerChance: 0.6,
    threatSpeed: 1.2,
    chaosGain: 1.3,
    forgivenCaptures: 0,
    fridgeGraceSeconds: 8,
    scoreMultiplier: 2,
  },
};

export const DIFFICULTY_LIST = [1, 2, 3, 4, 5].map((id) => DIFFICULTIES[id as DifficultyId]);

/** Dificuldade fixa do desafio diário (mesma para todos). */
export const DAILY_DIFFICULTY: DifficultyId = 2;
