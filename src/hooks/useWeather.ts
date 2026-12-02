import { useCallback, useEffect, useState } from 'react';
import type { WeatherContext } from '../types/game';
import { getWeatherWithCache, offlineWeather, type WeatherCache } from '../services/weatherService';
import { useAppStore } from './useAppStore';

export type WeatherStatus = 'idle' | 'loading' | 'ready' | 'error';

/** Carrega o clima da cidade escolhida (com cache de 30 min e fallback offline). */
export function useWeather() {
  const { save, setWeatherCache } = useAppStore();
  const { weatherCity, weatherEnabled } = save.settings;
  const [weather, setWeather] = useState<WeatherContext>(() =>
    offlineWeather(weatherCity ? 'Carregando clima…' : 'Nenhuma cidade escolhida'),
  );
  const [status, setStatus] = useState<WeatherStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (force = false) => {
      if (!weatherEnabled) {
        setWeather(offlineWeather('Clima desativado nas configurações'));
        setStatus('idle');
        setError(null);
        return;
      }
      if (!weatherCity) {
        setWeather(offlineWeather('Nenhuma cidade escolhida'));
        setStatus('idle');
        setError(null);
        return;
      }
      setStatus('loading');
      const cache = force ? null : ((save.weatherCache as WeatherCache | null) ?? null);
      const res = await getWeatherWithCache(weatherCity, cache);
      setWeather(res.weather);
      setError(res.error);
      setStatus(res.error ? 'error' : 'ready');
      if (res.cache && res.cache !== cache) setWeatherCache(res.cache);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [weatherCity?.latitude, weatherCity?.longitude, weatherEnabled],
  );

  useEffect(() => {
    void load();
  }, [load]);

  return { weather, status, error, reload: () => load(true) };
}
