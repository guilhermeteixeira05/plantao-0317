import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CACHE_TTL_MS,
  conditionFromCode,
  fetchWeather,
  getWeatherWithCache,
  searchCity,
  type WeatherCache,
} from '../services/weatherService';
import { STORAGE_KEY, defaultSave, loadSave, migrate, recordRun, resetProgress, writeSave } from '../services/storage';
import { buildShareText } from '../services/shareService';
import { emptyStats } from '../game/systems/ShiftController';
import { offlineWeather } from '../services/weatherService';
import type { RunResult } from '../types/game';

const city = { name: 'Recife', country: 'Brasil', latitude: -8.05389, longitude: -34.88111 };

function jsonResponse(body: unknown, ok = true, status = 200) {
  return Promise.resolve({ ok, status, json: () => Promise.resolve(body) } as Response);
}

describe('Open-Meteo: códigos WMO', () => {
  it('mapeia condições', () => {
    expect(conditionFromCode(0)).toBe('clear');
    expect(conditionFromCode(2)).toBe('cloudy');
    expect(conditionFromCode(45)).toBe('fog');
    expect(conditionFromCode(53)).toBe('drizzle');
    expect(conditionFromCode(63)).toBe('rain');
    expect(conditionFromCode(81)).toBe('rain');
    expect(conditionFromCode(95)).toBe('storm');
    expect(conditionFromCode(null)).toBe('unknown');
  });
});

describe('Open-Meteo: requisições', () => {
  it('geocodificação monta a URL e normaliza resultados', async () => {
    const fetcher = vi.fn((_url: string) => jsonResponse({ results: [{ id: 1, name: 'São Paulo', latitude: -23.5, longitude: -46.6, country: 'Brasil', admin1: 'SP', extra: 1 }] }));
    const res = await searchCity('São Paulo', fetcher as unknown as typeof fetch);
    expect(fetcher.mock.calls[0][0]).toContain('geocoding-api.open-meteo.com/v1/search?name=S%C3%A3o%20Paulo');
    expect(fetcher.mock.calls[0][0]).toContain('language=pt');
    expect(res).toEqual([{ id: 1, name: 'São Paulo', latitude: -23.5, longitude: -46.6, country: 'Brasil', admin1: 'SP' }]);
    expect(await searchCity('a', fetcher as unknown as typeof fetch)).toEqual([]);
  });
  it('previsão "current" vira contexto do jogo marcado como dado real', async () => {
    const fetcher = vi.fn((_url: string) => jsonResponse({ current: { temperature_2m: 26.3, precipitation: 1.2, weather_code: 63, wind_speed_10m: 12 } }));
    const w = await fetchWeather(city, fetcher as unknown as typeof fetch);
    const url = String(fetcher.mock.calls[0][0]);
    expect(url).toContain('api.open-meteo.com/v1/forecast');
    expect(url).toContain('current=temperature_2m%2Cprecipitation%2Crain%2Cweather_code%2Cwind_speed_10m');
    expect(w).toMatchObject({ source: 'live', city: 'Recife', condition: 'rain', temperatureC: 26.3, precipitationMm: 1.2 });
  });
  it('erro HTTP e resposta incompleta viram WeatherError', async () => {
    await expect(fetchWeather(city, (() => jsonResponse({}, false, 500)) as unknown as typeof fetch)).rejects.toMatchObject({ kind: 'http' });
    await expect(fetchWeather(city, (() => jsonResponse({ current: {} })) as unknown as typeof fetch)).rejects.toMatchObject({ kind: 'parse' });
    await expect(fetchWeather(city, (() => Promise.reject(new TypeError('net'))) as unknown as typeof fetch)).rejects.toMatchObject({ kind: 'offline' });
  });
});

describe('Open-Meteo: cache e modo offline', () => {
  const live = { current: { temperature_2m: 20, precipitation: 0, weather_code: 0, wind_speed_10m: 3 } };
  it('usa o cache válido sem chamar a API', async () => {
    const fetcher = vi.fn((_url: string) => jsonResponse(live));
    const first = await getWeatherWithCache(city, null, 1000, fetcher as unknown as typeof fetch);
    expect(first.weather.source).toBe('live');
    const second = await getWeatherWithCache(city, first.cache, 1000 + CACHE_TTL_MS - 1, fetcher as unknown as typeof fetch);
    expect(second.weather.source).toBe('cache');
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it('API fora do ar: usa cache antigo (identificado) ou cai no clima fictício', async () => {
    const failing = (() => Promise.reject(new TypeError('down'))) as unknown as typeof fetch;
    const old: WeatherCache = { key: '-8.05,-34.88', savedAt: 0, data: { ...offlineWeather(), source: 'live', city: 'Recife', condition: 'rain', label: 'chuva' } };
    const withCache = await getWeatherWithCache(city, old, CACHE_TTL_MS * 10, failing);
    expect(withCache.weather.source).toBe('cache');
    expect(withCache.error).toBeTruthy();
    const none = await getWeatherWithCache(city, null, 0, failing);
    expect(none.weather.source).toBe('offline');
    expect(none.weather.label).toContain('fictício');
  });
});

class MemoryStorage {
  data = new Map<string, string>();
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
}

function result(patch: Partial<RunResult> = {}): RunResult {
  return {
    outcome: 'victory',
    capturedBy: null,
    mode: 'daily',
    seed: 'DIARIO-2026-11-30',
    dateKey: '2026-11-30',
    difficulty: 2,
    score: 1500,
    scoreBreakdown: [],
    rating: { id: 'employee', title: 'Funcionário do Mês', blurb: '' },
    survivedSeconds: 280,
    shiftSeconds: 345,
    clockAtEnd: '05:29',
    stats: { ...emptyStats(), tasksCompleted: 8, tasksTotal: 8, customersServed: 4 },
    events: [
      { id: 'blackout', emoji: '⚡', title: 'Apagão!', at: '04:30', resolved: true },
      { id: 'fridge_open', emoji: '🧊', title: 'Geladeira', at: '04:50', resolved: false },
    ],
    weather: offlineWeather(),
    influence: null,
    lossExplanation: null,
    tips: [],
    unlockedAchievements: [],
    finishedAt: 1764460800000,
    ...patch,
  };
}

describe('Persistência (LocalStorage)', () => {
  beforeEach(() => {
    (globalThis as unknown as { localStorage: MemoryStorage }).localStorage = new MemoryStorage();
  });
  it('salva e carrega sem perder dados', () => {
    const s = defaultSave();
    s.settings.masterVolume = 0.3;
    expect(writeSave(s)).toBe(true);
    expect(loadSave().settings.masterVolume).toBe(0.3);
  });
  it('JSON corrompido volta ao padrão sem quebrar', () => {
    localStorage.setItem(STORAGE_KEY, '{quebrado');
    expect(loadSave().records.bestScore).toBe(0);
  });
  it('migração preenche campos novos', () => {
    const m = migrate({ settings: { muted: true }, records: { bestScore: 99 } });
    expect(m.settings.muted).toBe(true);
    expect(m.settings.textScale).toBe(1);
    expect(m.records.bestScore).toBe(99);
    expect(m.records.shiftsWon).toBe(0);
  });
  it('registra recordes, histórico, conquistas e melhor resultado do diário', () => {
    let s = recordRun(defaultSave(), result(), ['first-shift']);
    s = recordRun(s, result({ score: 900, outcome: 'time' }), []);
    expect(s.records.bestScore).toBe(1500);
    expect(s.records.shiftsWon).toBe(1);
    expect(s.records.shiftsPlayed).toBe(2);
    expect(s.history).toHaveLength(2);
    expect(s.daily['2026-11-30'].score).toBe(1500);
    expect(s.achievements['first-shift']).toBeGreaterThan(0);
  });
  it('reiniciar progresso preserva configurações', () => {
    const s = recordRun(defaultSave(), result(), ['first-shift']);
    s.settings.difficulty = 5;
    const r = resetProgress(s);
    expect(r.records.shiftsPlayed).toBe(0);
    expect(r.achievements).toEqual({});
    expect(r.settings.difficulty).toBe(5);
  });
});

describe('Compartilhamento', () => {
  it('texto traz data, tarefas, eventos, título e link', () => {
    const t = buildShareText(result(), 'https://exemplo/?desafio=2026-11-30');
    expect(t).toContain('30/11/2026');
    expect(t).toContain('Tarefas 8/8');
    expect(t).toContain('⚡✅ 🧊❌');
    expect(t).toContain('Funcionário do Mês');
    expect(t).toContain('?desafio=2026-11-30');
  });
});
