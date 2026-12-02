import type { DifficultyId, Outcome, RunStats, ThreatId } from '../../types/game';
import { DIFFICULTIES } from '../../data/difficulties';

export const POINTS = {
  customer: 80,
  perfectChange: 20,
  restock: 90,
  spill: 40,
  stockCheck: 100,
  closingStep: 50,
  eventResolved: 60,
  mistake: -40,
  customerLost: -60,
  survivalMax: 300,
  victory: 600,
  perSecondLeft: 3,
  calmPerPoint: 3,
} as const;

export interface ScoreInput {
  stats: RunStats;
  outcome: Outcome;
  difficulty: DifficultyId;
  closingSteps: number;
  survivedFraction: number;
  secondsLeft: number;
}

export function computeScore(input: ScoreInput): { total: number; breakdown: { label: string; value: number }[] } {
  const { stats, outcome, difficulty, closingSteps, survivedFraction, secondsLeft } = input;
  const won = outcome === 'victory';
  const breakdown: { label: string; value: number }[] = [
    { label: 'Clientes atendidos', value: stats.customersServed * POINTS.customer },
    { label: 'Troco perfeito', value: stats.perfectChange * POINTS.perfectChange },
    { label: 'Reposições', value: stats.restocksDone * POINTS.restock },
    { label: 'Sujeiras limpas', value: stats.spillsCleaned * POINTS.spill },
    { label: 'Conferências de estoque', value: stats.stockChecksDone * POINTS.stockCheck },
    { label: 'Etapas de fechamento', value: closingSteps * POINTS.closingStep },
    { label: 'Eventos resolvidos', value: stats.eventsResolved * POINTS.eventResolved },
    { label: 'Sobrevivência', value: won ? POINTS.victory : Math.round(survivedFraction * POINTS.survivalMax) },
    { label: 'Tempo restante', value: won ? Math.round(secondsLeft * POINTS.perSecondLeft) : 0 },
    { label: 'Calma sob pressão', value: won ? Math.max(0, Math.round((90 - stats.peakChaos) * POINTS.calmPerPoint)) : 0 },
    { label: 'Erros', value: stats.mistakes * POINTS.mistake },
    { label: 'Clientes perdidos', value: stats.customersLost * POINTS.customerLost },
  ];
  const subtotal = breakdown.reduce((s, b) => s + b.value, 0);
  const mult = DIFFICULTIES[difficulty].scoreMultiplier;
  const total = Math.max(0, Math.round(subtotal * mult));
  breakdown.push({ label: `Multiplicador ${DIFFICULTIES[difficulty].name} (×${mult})`, value: total - subtotal });
  return { total, breakdown };
}

export interface RatingInput {
  outcome: Outcome;
  capturedBy: ThreatId | null;
  stats: RunStats;
  difficulty: DifficultyId;
}

interface RatingRule {
  id: string;
  title: string;
  blurb: string;
  when: (r: RatingInput) => boolean;
}

/** Avaliações finais (a primeira regra verdadeira vence). */
export const RATING_RULES: RatingRule[] = [
  {
    id: 'legend',
    title: 'Lenda do Turno da Madrugada',
    blurb: 'Zero erros, zero clientes perdidos e a loja fechada. Contam histórias sobre você.',
    when: (r) => r.outcome === 'victory' && r.stats.mistakes === 0 && r.stats.customersLost === 0 && r.difficulty >= 3,
  },
  {
    id: 'accident',
    title: 'Sobreviveu por Acidente',
    blurb: 'O caos passou dos 85% e mesmo assim a porta foi trancada. Ninguém entende como.',
    when: (r) => r.outcome === 'victory' && r.stats.peakChaos >= 85,
  },
  {
    id: 'employee',
    title: 'Funcionário do Mês',
    blurb: 'Seu retrato vai para a parede, ao lado do extintor.',
    when: (r) => r.outcome === 'victory' && r.stats.mistakes <= 2,
  },
  {
    id: 'survivor',
    title: 'Plantonista Raiz',
    blurb: 'Teve tropeço, teve susto, mas a loja fechou. Missão cumprida.',
    when: (r) => r.outcome === 'victory',
  },
  {
    id: 'freezer',
    title: 'Demitido pelo Freezer',
    blurb: 'O Friozinho assumiu o seu cargo. Ele não pede vale-transporte.',
    when: (r) => r.capturedBy === 'freezer',
  },
  {
    id: 'mascot',
    title: 'Abraçado pelo Boneco de Posto',
    blurb: 'Seu Biruta finalmente conseguiu o abraço que tanto queria.',
    when: (r) => r.capturedBy === 'mascot',
  },
  {
    id: 'shadow',
    title: 'Engolido pelo Apagão',
    blurb: 'A lanterna estava na sua mão o tempo todo.',
    when: (r) => r.capturedBy === 'shadow',
  },
  {
    id: 'faceless',
    title: 'Atendeu o Cliente Errado',
    blurb: 'O freguês não tinha rosto, mas tinha muita paciência.',
    when: (r) => r.capturedBy === 'faceless',
  },
  {
    id: 'worst',
    title: 'Pior Plantonista da História',
    blurb: 'O caos chegou a 100%. A loja agora é ponto turístico paranormal.',
    when: (r) => r.outcome === 'chaos',
  },
  {
    id: 'still-closing',
    title: 'Ainda Está Fechando a Loja',
    blurb: 'São 06:00. O gerente chegou. Você ainda procura as chaves.',
    when: (r) => r.outcome === 'time',
  },
];

export function rateRun(input: RatingInput): { id: string; title: string; blurb: string } {
  const rule = RATING_RULES.find((r) => r.when(input)) ?? RATING_RULES[RATING_RULES.length - 1];
  return { id: rule.id, title: rule.title, blurb: rule.blurb };
}
