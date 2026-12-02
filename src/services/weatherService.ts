import type { WeatherCondition, WeatherContext } from '../types/game';

/**
 * Integração com a API pública Open-Meteo (https://open-meteo.com/).
 * - Geocodificação: localizar a cidade digitada.
 * - Previsão (dados "current"): temperatura, chuva, código WMO e vento.
 * Licença dos dados: CC BY 4.0 — atribuição exibida na interface.
 * Não exige chave de API. Nenhum dado pessoal é enviado: só o nome da cidade
 * (geocodificação) e as coordenadas da cidade escolhida (previsão).
 */
export const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
export const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
export const CACHE_TTL_MS = 30 * 60 * 1000;
const TIMEOUT_MS = 8000;

export interface GeoResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
}

export interface WeatherCache {
  key: string;
  savedAt: number;
  data: WeatherContext;
}

export class WeatherError extends Error {
  constructor(
    message: string,
    readonly kind: 'offline' | 'timeout' | 'http' | 'parse' | 'notFound',
  ) {
    super(message);
  }
}

type Fetcher = typeof fetch;

async function getJson(url: string, fetcher: Fetcher): Promise<unknown> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new WeatherError('Sem conexão com a internet.', 'offline');
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), TIMEOUT_MS) : null;
  try {
    const res = await fetcher(url, ctrl ? { signal: ctrl.signal } : undefined);
    if (!res.ok) throw new WeatherError(`O serviço de clima respondeu com erro ${res.status}.`, 'http');
    return await res.json();
  } catch (e) {
    if (e instanceof WeatherError) throw e;
    if ((e as Error)?.name === 'AbortError') throw new WeatherError('O serviço de clima demorou demais para responder.', 'timeout');
    throw new WeatherError('Não foi possível acessar o serviço de clima.', 'offline');
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function searchCity(name: string, fetcher: Fetcher = fetch): Promise<GeoResult[]> {
  const q = name.trim();
  if (q.length < 2) return [];
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(q)}&count=6&language=pt&format=json`;
  const json = (await getJson(url, fetcher)) as { results?: GeoResult[] };
  if (!json || typeof json !== 'object') throw new WeatherError('Resposta inválida da geocodificação.', 'parse');
  return (json.results ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    latitude: r.latitude,
    longitude: r.longitude,
    country: r.country,
    admin1: r.admin1,
  }));
}

/** Converte o código WMO do Open-Meteo em uma condição do jogo. */
export function conditionFromCode(code: number | null): WeatherCondition {
  if (code === null || Number.isNaN(code)) return 'unknown';
  if (code === 0) return 'clear';
  if (code <= 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 51 && code <= 57) return 'drizzle';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95) return 'storm';
  return 'unknown';
}

export const CONDITION_LABEL: Record<WeatherCondition, { text: string; emoji: string }> = {
  clear: { text: 'céu limpo', emoji: '🌙' },
  cloudy: { text: 'nublado', emoji: '☁️' },
  fog: { text: 'neblina', emoji: '🌫️' },
  drizzle: { text: 'garoa', emoji: '🌦️' },
  rain: { text: 'chuva', emoji: '🌧️' },
  storm: { text: 'tempestade', emoji: '⛈️' },
  snow: { text: 'neve', emoji: '❄️' },
  unknown: { text: 'condição desconhecida', emoji: '❔' },
};

/** Efeito do clima real no jogo (texto exibido ao jogador). */
export function gameplayEffect(c: WeatherContext): string {
  switch (c.condition) {
    case 'rain':
    case 'drizzle':
      return 'Noite chuvosa: poça extra na entrada e mais chance de a porta abrir com o vento.';
    case 'storm':
      return 'Tempestade lá fora: mais chance de oscilações de energia (não é garantia de apagão).';
    case 'fog':
      return 'Neblina: a rua some na névoa. Só ambientação.';
    default:
      if (c.temperatureC !== null && c.temperatureC >= 28) return 'Calor: as geladeiras sofrem e abrem mais vezes.';
      return 'Noite tranquila lá fora. O problema está aqui dentro.';
  }
}

export async function fetchWeather(
  city: { name: string; country?: string; latitude: number; longitude: number },
  fetcher: Fetcher = fetch,
): Promise<WeatherContext> {
  const params = new URLSearchParams({
    latitude: city.latitude.toFixed(4),
    longitude: city.longitude.toFixed(4),
    current: 'temperature_2m,precipitation,rain,weather_code,wind_speed_10m',
    timezone: 'auto',
  });
  const json = (await getJson(`${FORECAST_URL}?${params.toString()}`, fetcher)) as {
    current?: { temperature_2m?: number; precipitation?: number; weather_code?: number; wind_speed_10m?: number };
  };
  const cur = json?.current;
  if (!cur || typeof cur.weather_code !== 'number') throw new WeatherError('Resposta de clima incompleta.', 'parse');
  const condition = conditionFromCode(cur.weather_code);
  return {
    source: 'live',
    city: city.name,
    country: city.country,
    latitude: city.latitude,
    longitude: city.longitude,
    temperatureC: typeof cur.temperature_2m === 'number' ? cur.temperature_2m : null,
    precipitationMm: typeof cur.precipitation === 'number' ? cur.precipitation : null,
    windKmh: typeof cur.wind_speed_10m === 'number' ? cur.wind_speed_10m : null,
    weatherCode: cur.weather_code,
    condition,
    label: CONDITION_LABEL[condition].text,
    fetchedAt: Date.now(),
  };
}

export const cacheKey = (city: { latitude: number; longitude: number }) => `${city.latitude.toFixed(2)},${city.longitude.toFixed(2)}`;

/** Clima neutro FICTÍCIO, usado sem internet/sem cidade — sempre identificado como tal. */
export function offlineWeather(reason = 'Sem dados meteorológicos reais'): WeatherContext {
  return {
    source: 'offline',
    city: reason,
    temperatureC: null,
    precipitationMm: null,
    windKmh: null,
    weatherCode: null,
    condition: 'unknown',
    label: 'clima fictício (modo offline)',
    fetchedAt: null,
  };
}

/**
 * Busca com cache: usa o cache se tiver menos de 30 min; se a API falhar,
 * usa o último cache (marcado como 'cache'); sem nada, cai no offline.
 */
export async function getWeatherWithCache(
  city: { name: string; country?: string; latitude: number; longitude: number },
  cache: WeatherCache | null,
  now = Date.now(),
  fetcher: Fetcher = fetch,
): Promise<{ weather: WeatherContext; cache: WeatherCache | null; error: string | null }> {
  const key = cacheKey(city);
  if (cache && cache.key === key && now - cache.savedAt < CACHE_TTL_MS) {
    return { weather: { ...cache.data, source: 'cache' }, cache, error: null };
  }
  try {
    const data = await fetchWeather(city, fetcher);
    const next = { key, savedAt: now, data };
    return { weather: data, cache: next, error: null };
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Falha desconhecida.';
    if (cache && cache.key === key) return { weather: { ...cache.data, source: 'cache' }, cache, error: msg };
    return { weather: offlineWeather(), cache, error: msg };
  }
}
