import type { DifficultyId, Outcome, RunResult } from '../types/game';
import type { Settings } from '../types/settings';

/**
 * Persistência em LocalStorage com versão de esquema, validação e
 * tolerância a falhas (modo privado, cota cheia, JSON corrompido).
 */
export const STORAGE_KEY = 'plantao317:save';
export const SCHEMA_VERSION = 1;

export interface RunSummary {
  finishedAt: number;
  outcome: Outcome;
  score: number;
  difficulty: DifficultyId;
  mode: RunResult['mode'];
  dateKey: string | null;
  seed: string;
  rating: string;
  survivedSeconds: number;
  tasksCompleted: number;
  tasksTotal: number;
}

export interface Records {
  bestScore: number;
  longestSurvival: number;
  mostTasks: number;
  shiftsWon: number;
  shiftsPlayed: number;
  customersServed: number;
  blackoutsSurvived: number;
}

export interface SaveData {
  version: number;
  settings: Settings;
  records: Records;
  history: RunSummary[];
  achievements: Record<string, number>;
  daily: Record<string, { score: number; won: boolean; rating: string; finishedAt: number }>;
  weatherCache: unknown | null;
}

export const DEFAULT_SETTINGS: Settings = {
  masterVolume: 0.8,
  musicVolume: 0.5,
  sfxVolume: 0.8,
  muted: false,
  reducedMotion: false,
  gentleScares: false,
  highContrast: false,
  textScale: 1,
  touchControls: 'auto',
  difficulty: 2,
  showHints: true,
  weatherCity: null,
  weatherEnabled: true,
};

export const EMPTY_RECORDS: Records = {
  bestScore: 0,
  longestSurvival: 0,
  mostTasks: 0,
  shiftsWon: 0,
  shiftsPlayed: 0,
  customersServed: 0,
  blackoutsSurvived: 0,
};

export function defaultSave(prefersReducedMotion = false): SaveData {
  return {
    version: SCHEMA_VERSION,
    settings: { ...DEFAULT_SETTINGS, reducedMotion: prefersReducedMotion },
    records: { ...EMPTY_RECORDS },
    history: [],
    achievements: {},
    daily: {},
    weatherCache: null,
  };
}

function safeStorage(): Storage | null {
  try {
    const s = globalThis.localStorage;
    const probe = '__plantao_probe__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

/** Mescla dados salvos com os padrões (campos novos ganham valor padrão). */
export function migrate(raw: unknown, prefersReducedMotion = false): SaveData {
  const base = defaultSave(prefersReducedMotion);
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<SaveData>;
  return {
    version: SCHEMA_VERSION,
    settings: { ...base.settings, ...(r.settings ?? {}) },
    records: { ...base.records, ...(r.records ?? {}) },
    history: Array.isArray(r.history) ? r.history.slice(0, 30) : [],
    achievements: r.achievements && typeof r.achievements === 'object' ? r.achievements : {},
    daily: r.daily && typeof r.daily === 'object' ? r.daily : {},
    weatherCache: r.weatherCache ?? null,
  };
}

export function loadSave(prefersReducedMotion = false): SaveData {
  const s = safeStorage();
  if (!s) return defaultSave(prefersReducedMotion);
  try {
    const text = s.getItem(STORAGE_KEY);
    return migrate(text ? JSON.parse(text) : null, prefersReducedMotion);
  } catch {
    return defaultSave(prefersReducedMotion);
  }
}

export function writeSave(data: SaveData): boolean {
  const s = safeStorage();
  if (!s) return false;
  try {
    s.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

/** Apaga o progresso (recordes, histórico, conquistas, desafios) mantendo as configurações. */
export function resetProgress(data: SaveData): SaveData {
  return { ...defaultSave(), settings: data.settings, weatherCache: data.weatherCache };
}

/** Registra uma partida: atualiza recordes, histórico e desafio diário. */
export function recordRun(data: SaveData, result: RunResult, unlocked: string[]): SaveData {
  const won = result.outcome === 'victory';
  const rec = data.records;
  const records: Records = {
    bestScore: Math.max(rec.bestScore, result.score),
    longestSurvival: Math.max(rec.longestSurvival, result.survivedSeconds),
    mostTasks: Math.max(rec.mostTasks, result.stats.tasksCompleted),
    shiftsWon: rec.shiftsWon + (won ? 1 : 0),
    shiftsPlayed: rec.shiftsPlayed + 1,
    customersServed: rec.customersServed + result.stats.customersServed,
    blackoutsSurvived: rec.blackoutsSurvived + result.stats.blackoutsSurvived,
  };
  const summary: RunSummary = {
    finishedAt: result.finishedAt,
    outcome: result.outcome,
    score: result.score,
    difficulty: result.difficulty,
    mode: result.mode,
    dateKey: result.dateKey,
    seed: result.seed,
    rating: result.rating.title,
    survivedSeconds: result.survivedSeconds,
    tasksCompleted: result.stats.tasksCompleted,
    tasksTotal: result.stats.tasksTotal,
  };
  const achievements = { ...data.achievements };
  for (const id of unlocked) if (!achievements[id]) achievements[id] = result.finishedAt;
  const daily = { ...data.daily };
  if (result.mode === 'daily' && result.dateKey) {
    const prev = daily[result.dateKey];
    if (!prev || result.score > prev.score) {
      daily[result.dateKey] = { score: result.score, won, rating: result.rating.title, finishedAt: result.finishedAt };
    }
  }
  return { ...data, records, history: [summary, ...data.history].slice(0, 30), achievements, daily };
}
