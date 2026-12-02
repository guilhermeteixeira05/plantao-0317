import { useState, type FormEvent } from 'react';
import type { WeatherContext } from '../../types/game';
import { ScreenFrame } from '../../components/ScreenFrame';
import { useAppStore } from '../../hooks/useAppStore';
import type { WeatherStatus } from '../../hooks/useWeather';
import { CONDITION_LABEL, gameplayEffect, searchCity, type GeoResult } from '../../services/weatherService';

interface Props {
  weather: WeatherContext;
  status: WeatherStatus;
  error: string | null;
  onReload: () => void;
  onBack: () => void;
}

/** Busca de cidade (geocodificação) + clima atual real via Open-Meteo. */
export function WeatherPanel({ weather, status, error, onReload, onBack }: Props) {
  const { save, updateSettings } = useAppStore();
  const [query, setQuery] = useState(save.settings.weatherCity?.name ?? '');
  const [results, setResults] = useState<GeoResult[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSearching(true);
    setSearchError(null);
    setResults(null);
    try {
      const r = await searchCity(query);
      setResults(r);
      if (r.length === 0) setSearchError('Nenhuma cidade encontrada. Confira a grafia.');
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Falha na busca.');
    } finally {
      setSearching(false);
    }
  };

  const choose = (g: GeoResult) => {
    updateSettings({ weatherCity: { name: g.name, country: g.country, latitude: g.latitude, longitude: g.longitude }, weatherEnabled: true });
    setResults(null);
  };

  const live = weather.source !== 'offline';
  return (
    <ScreenFrame title="Clima da sua cidade" onBack={onBack}>
      <div className="grid-2">
        <section className="panel" aria-labelledby="w-now" aria-busy={status === 'loading'}>
          <h2 id="w-now">Agora lá fora</h2>
          {status === 'loading' ? (
            <p role="status">⏳ Consultando a Open-Meteo…</p>
          ) : live ? (
            <>
              <p style={{ fontSize: '1.3rem' }}>
                {CONDITION_LABEL[weather.condition].emoji} <strong>{weather.city}</strong>
                {weather.country ? `, ${weather.country}` : ''}: {weather.label}
              </p>
              <ul>
                <li>Temperatura: {weather.temperatureC !== null ? `${weather.temperatureC.toFixed(1)} °C` : '—'}</li>
                <li>Precipitação: {weather.precipitationMm !== null ? `${weather.precipitationMm} mm` : '—'}</li>
                <li>Vento: {weather.windKmh !== null ? `${Math.round(weather.windKmh)} km/h` : '—'}</li>
                <li>
                  Fonte: {weather.source === 'live' ? 'dados reais consultados agora' : 'dados reais do cache (até 30 min)'}
                  {weather.fetchedAt ? ` · ${new Date(weather.fetchedAt).toLocaleTimeString('pt-BR', { timeStyle: 'short' })}` : ''}
                </li>
              </ul>
              <p className="panel" style={{ background: 'var(--panel-2)' }}>
                <strong>No jogo:</strong> {gameplayEffect(weather)}
                <br />
                <small className="muted">No desafio diário o clima é só ambientação: a sequência de eventos é a mesma para todos.</small>
              </p>
            </>
          ) : (
            <p>
              <strong>Modo offline:</strong> o jogo usa um <em>clima fictício neutro</em>, que <strong>não</strong> representa dados reais. ({weather.city})
            </p>
          )}
          {error && (
            <p role="alert" style={{ color: 'var(--warn)' }}>
              ⚠ {error} {live ? 'Mostrando o último dado salvo.' : 'O jogo continua funcionando normalmente.'}
            </p>
          )}
          <div className="row">
            <button type="button" className="btn btn-sm" onClick={onReload} disabled={!save.settings.weatherCity || status === 'loading'}>
              ↻ Atualizar
            </button>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => updateSettings({ weatherEnabled: !save.settings.weatherEnabled })}
              aria-pressed={!save.settings.weatherEnabled}
            >
              {save.settings.weatherEnabled ? 'Jogar sem clima real' : 'Voltar a usar clima real'}
            </button>
          </div>
        </section>

        <section className="panel" aria-labelledby="w-search">
          <h2 id="w-search">Escolher cidade</h2>
          <form onSubmit={submit}>
            <div className="field">
              <label htmlFor="city">Nome da cidade</label>
              <div className="row">
                <input
                  id="city"
                  className="input grow"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ex.: Salvador"
                  autoComplete="address-level2"
                  minLength={2}
                  required
                />
                <button type="submit" className="btn btn-cyan" disabled={searching}>
                  {searching ? 'Buscando…' : 'Buscar'}
                </button>
              </div>
            </div>
          </form>
          <div aria-live="polite">
            {searchError && <p style={{ color: 'var(--bad)' }}>{searchError}</p>}
            {results && results.length > 0 && (
              <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 6 }} aria-label="Resultados da busca">
                {results.map((g) => (
                  <li key={g.id}>
                    <button type="button" className="btn btn-block" style={{ justifyContent: 'flex-start' }} onClick={() => choose(g)}>
                      📍 {g.name}
                      {g.admin1 ? `, ${g.admin1}` : ''}
                      {g.country ? ` — ${g.country}` : ''}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="muted" style={{ fontSize: '0.9rem' }}>
            Privacidade: só o nome digitado e as coordenadas da cidade escolhida são enviados à Open-Meteo. Não usamos sua localização.
          </p>
          <p style={{ fontSize: '0.9rem' }}>
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
              Weather data by Open-Meteo.com
            </a>{' '}
            — licença{' '}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
              CC BY 4.0
            </a>
            .
          </p>
        </section>
      </div>
    </ScreenFrame>
  );
}
