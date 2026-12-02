import type { RunResult } from '../types/game';
import type { Records } from '../services/storage';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  /** Conquistas "secretas" só mostram a descrição depois de desbloqueadas. */
  secret?: boolean;
  check: (r: RunResult, records: Records) => boolean;
}

const won = (r: RunResult) => r.outcome === 'victory';

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-shift', icon: '🏪', title: 'Primeiro Plantão', description: 'Feche a loja pela primeira vez.', check: won },
  {
    id: 'no-wait',
    icon: '⏱️',
    title: 'Ninguém Esperou',
    description: 'Vença sem perder clientes e sem ninguém esperar mais de 25 s.',
    check: (r) => won(r) && r.stats.customersLost === 0 && r.stats.maxWaitSeconds <= 25,
  },
  { id: 'blackout', icon: '⚡', title: 'Sobreviveu a um Apagão', description: 'Religue a energia durante um apagão.', check: (r) => r.stats.blackoutsSurvived >= 1 },
  {
    id: 'clean-store',
    icon: '🧽',
    title: 'Loja Brilhando',
    description: 'Vença sem deixar nenhuma sujeira no chão.',
    check: (r) => won(r) && r.stats.spillsLeft === 0,
  },
  {
    id: 'untouched',
    icon: '🛡️',
    title: 'Intocável',
    description: 'Vença no Estranho ou acima sem ser capturado nenhuma vez.',
    check: (r) => won(r) && r.stats.capturesForgiven === 0 && r.difficulty >= 2,
  },
  {
    id: 'max-chaos',
    icon: '🌪️',
    title: 'Caos Máximo, Loja Fechada',
    description: 'Vença depois de o caos passar de 90%.',
    check: (r) => won(r) && r.stats.peakChaos >= 90,
  },
  { id: 'perfect-change', icon: '🧮', title: 'Calculadora Humana', description: 'Dê 4 trocos perfeitos em um turno.', check: (r) => r.stats.perfectChange >= 4 },
  {
    id: 'faceless',
    icon: '❔',
    title: 'Atendimento Impossível',
    description: 'Encontre o produto que não existe.',
    secret: true,
    check: (r) => r.stats.facelessHelped,
  },
  { id: 'daily', icon: '📅', title: 'Turno do Dia', description: 'Vença um desafio diário.', check: (r) => won(r) && r.mode === 'daily' },
  { id: 'legend', icon: '🏆', title: 'Lenda da Madrugada', description: 'Receba a avaliação "Lenda do Turno da Madrugada".', check: (r) => r.rating.id === 'legend' },
  {
    id: 'early-bird',
    icon: '🐓',
    title: 'Saiu Mais Cedo',
    description: 'Feche a loja com pelo menos 60 s de sobra.',
    check: (r) => won(r) && r.shiftSeconds - r.survivedSeconds >= 60,
  },
  { id: 'impossible', icon: '💀', title: 'Madrugada Possível', description: 'Vença na Madrugada Impossível.', check: (r) => won(r) && r.difficulty === 5 },
  {
    id: 'freezer-fired',
    icon: '🧊',
    title: 'Demitido pelo Freezer',
    description: 'Seja pego pelo Friozinho. Acontece.',
    secret: true,
    check: (r) => r.capturedBy === 'freezer',
  },
  { id: 'hello', icon: '📞', title: 'Alô?', description: 'Atenda o telefone da madrugada.', check: (r) => r.stats.phoneAnswered >= 1 },
  { id: 'veteran', icon: '🎖️', title: 'Plantonista Veterano', description: 'Jogue 10 turnos.', check: (_r, rec) => rec.shiftsPlayed >= 10 },
];

/** Avalia quais conquistas a partida desbloqueou (ignora as já desbloqueadas). */
export function evaluateAchievements(result: RunResult, records: Records, unlocked: Record<string, number>): string[] {
  return ACHIEVEMENTS.filter((a) => !unlocked[a.id] && a.check(result, records)).map((a) => a.id);
}
