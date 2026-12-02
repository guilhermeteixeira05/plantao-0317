import type { DifficultyId, SessionConfig, WeatherCondition, WeatherContext, WeatherInfluence } from '../../types/game';
import { DAILY_DIFFICULTY } from '../../data/difficulties';
import { isValidDateKey } from '../../utils/date';
import { isValidSeedCode } from '../../utils/rng';

/**
 * Desafio diário: a semente vem da DATA, então todo mundo que joga o desafio
 * de um dia recebe a mesma sequência de eventos, clientes e sujeiras.
 * O clima real é só ambientação no diário (influence = null).
 */
export function dailySession(dateKey: string, weather: WeatherContext): SessionConfig {
  return {
    mode: 'daily',
    seed: `DIARIO-${dateKey}`,
    dateKey,
    difficulty: DAILY_DIFFICULTY,
    weather,
    influence: null,
  };
}

/** Influência de jogo derivada do clima REAL (só quando o dado é real). */
export function influenceFrom(weather: WeatherContext): WeatherInfluence | null {
  if (weather.source === 'offline' || weather.condition === 'unknown') return null;
  return { condition: weather.condition, hot: (weather.temperatureC ?? 0) >= 28 };
}

/**
 * Partida livre (semente aleatória, clima real influencia) ou de código
 * compartilhado (usa a influência que veio no link — igual à do amigo).
 */
export function freeSession(
  seedCode: string,
  difficulty: DifficultyId,
  weather: WeatherContext,
  shared = false,
  sharedInfluence: WeatherInfluence | null = null,
): SessionConfig {
  return {
    mode: shared ? 'seed' : 'free',
    seed: seedCode,
    dateKey: null,
    difficulty,
    weather,
    influence: shared ? sharedInfluence : influenceFrom(weather),
  };
}

export function challengeCode(dateKey: string): string {
  return `P317-${dateKey.replaceAll('-', '')}`;
}

function baseUrl(): string {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}${window.location.pathname}`;
}

export function dailyLink(dateKey: string): string {
  return `${baseUrl()}?desafio=${dateKey}`;
}

export function seedLink(code: string, difficulty: DifficultyId, influence: WeatherInfluence | null = null): string {
  const extra = influence ? `&clima=${influence.condition}${influence.hot ? '&calor=1' : ''}` : '';
  return `${baseUrl()}?semente=${code}&dif=${difficulty}${extra}`;
}

const CONDITIONS: WeatherCondition[] = ['clear', 'cloudy', 'fog', 'drizzle', 'rain', 'storm', 'snow'];

export type LaunchParams =
  | { type: 'daily'; dateKey: string }
  | { type: 'seed'; code: string; difficulty: DifficultyId; influence: WeatherInfluence | null }
  | null;

/** Lê ?desafio=AAAA-MM-DD ou ?semente=CODIGO&dif=N (links de amigos). */
export function parseLaunchParams(search: string): LaunchParams {
  const p = new URLSearchParams(search);
  const date = p.get('desafio');
  if (date && isValidDateKey(date)) return { type: 'daily', dateKey: date };
  const code = p.get('semente')?.toUpperCase();
  if (code && isValidSeedCode(code)) {
    const d = Number(p.get('dif'));
    const difficulty = (d >= 1 && d <= 5 ? d : 2) as DifficultyId;
    const clima = p.get('clima') as WeatherCondition | null;
    const influence = clima && CONDITIONS.includes(clima) ? { condition: clima, hot: p.get('calor') === '1' } : null;
    return { type: 'seed', code, difficulty, influence };
  }
  return null;
}
