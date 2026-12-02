import { useState } from 'react';
import type { DifficultyId, WeatherContext, WeatherInfluence } from '../../types/game';
import { Logo } from '../../components/Logo';
import { DIFFICULTY_LIST, DIFFICULTIES, DAILY_DIFFICULTY } from '../../data/difficulties';
import { useAppStore } from '../../hooks/useAppStore';
import type { WeatherStatus } from '../../hooks/useWeather';
import { copyText } from '../../services/shareService';
import { CONDITION_LABEL } from '../../services/weatherService';
import { formatDateKey, formatScore } from '../../utils/format';
import { isValidSeedCode } from '../../utils/rng';
import { challengeCode, dailyLink, type LaunchParams } from '../daily-challenge/dailyChallenge';

export type MenuTarget = 'howto' | 'records' | 'achievements' | 'settings' | 'weather';

interface Props {
  today: string;
  weather: WeatherContext;
  weatherStatus: WeatherStatus;
  launch: LaunchParams;
  onDismissLaunch: () => void;
  onPlayDaily: (dateKey: string) => void;
  onPlayFree: (difficulty: DifficultyId) => void;
  onPlaySeed: (code: string, difficulty: DifficultyId, influence?: WeatherInfluence | null) => void;
  onOpen: (target: MenuTarget) => void;
}

const skulls = (n: number) => '☠'.repeat(n);

export function MainMenu({ today, weather, weatherStatus, launch, onDismissLaunch, onPlayDaily, onPlayFree, onPlaySeed, onOpen }: Props) {
  const { save, updateSettings } = useAppStore();
  const diff = save.settings.difficulty;
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [copied, setCopied] = useState('');
  const todayResult = save.daily[today];
  const firstTime = save.records.shiftsPlayed === 0;

  const weatherText =
    weatherStatus === 'loading'
      ? 'Consultando o clima…'
      : weather.source === 'offline'
        ? `Clima fictício (${weather.city.toLowerCase()})`
        : `${CONDITION_LABEL[weather.condition].emoji} ${weather.city}: ${weather.label}${weather.temperatureC !== null ? `, ${Math.round(weather.temperatureC)} °C` : ''}${weather.source === 'cache' ? ' (cache)' : ''}`;

  const playCode = () => {
    const c = code.trim().toUpperCase();
    if (!isValidSeedCode(c)) {
      setCodeError('Código inválido: use de 4 a 12 letras/números (sem 0, O, 1 ou I).');
      return;
    }
    setCodeError('');
    onPlaySeed(c, diff);
  };

  return (
    <main className="screen" id="conteudo">
      <div className="screen-inner">
        <Logo />

        {launch && (
          <section className="panel daily-card" style={{ marginBottom: 16 }} aria-labelledby="launch-title">
            <h2 id="launch-title">📨 Você recebeu um desafio!</h2>
            {launch.type === 'daily' ? (
              <p>
                Um amigo quer ver você sobreviver ao turno de <strong>{formatDateKey(launch.dateKey)}</strong> — mesma sequência de eventos.
              </p>
            ) : (
              <p>
                Semente <strong>{launch.code}</strong> na dificuldade <strong>{DIFFICULTIES[launch.difficulty].name}</strong>
                {launch.influence ? ` · com o clima do turno do amigo (${CONDITION_LABEL[launch.influence.condition].text})` : ''}.
              </p>
            )}
            <div className="row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => (launch.type === 'daily' ? onPlayDaily(launch.dateKey) : onPlaySeed(launch.code, launch.difficulty, launch.influence))}
              >
                Aceitar desafio
              </button>
              <button type="button" className="btn btn-ghost" onClick={onDismissLaunch}>
                Agora não
              </button>
            </div>
          </section>
        )}

        <div className="menu-grid">
          <div style={{ display: 'grid', gap: 16 }}>
            <section className="panel daily-card" aria-labelledby="daily-title">
              <h2 id="daily-title">📅 Desafio diário — {formatDateKey(today)}</h2>
              <p className="muted">
                Mesma sequência de eventos para todo mundo hoje · dificuldade {DIFFICULTIES[DAILY_DIFFICULTY].name}.
              </p>
              <p>
                Código do turno: <span className="daily-code">{challengeCode(today)}</span>
              </p>
              {todayResult && (
                <p>
                  Seu melhor hoje: <strong>{formatScore(todayResult.score)} pts</strong> — {todayResult.won ? '✔ venceu' : '✖ não fechou'} · “{todayResult.rating}”
                </p>
              )}
              <div className="row">
                <button type="button" className="btn btn-primary grow" onClick={() => onPlayDaily(today)}>
                  {todayResult ? 'Jogar de novo' : 'Jogar o desafio de hoje'}
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={async () => setCopied((await copyText(dailyLink(today))) ? 'Link copiado!' : 'Não deu para copiar.')}
                >
                  🔗 Copiar link
                </button>
              </div>
              <p className="muted" role="status" aria-live="polite" style={{ minHeight: '1.4em', margin: '6px 0 0' }}>
                {copied}
              </p>
            </section>

            <section className="panel" aria-labelledby="free-title">
              <h2 id="free-title">🎲 Turno livre</h2>
              <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
                <legend className="muted" style={{ marginBottom: 8 }}>
                  Escolha a dificuldade:
                </legend>
                <div className="diff-options">
                  {DIFFICULTY_LIST.map((d) => (
                    <label key={d.id} className="diff-option">
                      <input type="radio" name="difficulty" value={d.id} checked={diff === d.id} onChange={() => updateSettings({ difficulty: d.id })} />
                      <span>
                        <strong>
                          {d.id}. {d.name}
                        </strong>{' '}
                        <span className="diff-skulls" aria-hidden="true">
                          {skulls(d.id)}
                        </span>
                        <br />
                        <small className="muted">
                          {d.tagline} · {Math.round(d.shiftSeconds / 60 * 10) / 10} min · {d.eventCount} eventos
                        </small>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <button type="button" className="btn btn-primary btn-block" style={{ marginTop: 12 }} onClick={() => onPlayFree(diff)}>
                {firstTime ? '▶ Começar meu primeiro plantão' : '▶ Começar turno livre'}
              </button>
              <div className="field" style={{ marginTop: 14 }}>
                <label htmlFor="seed-code">Jogar o código de um amigo</label>
                <div className="row">
                  <input
                    id="seed-code"
                    className="input grow"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="Ex.: K7QZP3"
                    maxLength={12}
                    autoComplete="off"
                    aria-describedby="seed-help seed-error"
                    aria-invalid={!!codeError}
                  />
                  <button type="button" className="btn" onClick={playCode}>
                    Jogar
                  </button>
                </div>
                <small id="seed-help" className="muted">
                  Usa a dificuldade selecionada acima. Links de amigos já trazem a dificuldade certa.
                </small>
                <small id="seed-error" role="alert" style={{ color: 'var(--bad)' }}>
                  {codeError}
                </small>
              </div>
            </section>
          </div>

          <nav className="panel" aria-label="Menu principal">
            <div className="menu-actions">
              <button type="button" className="btn btn-block" onClick={() => onOpen('howto')}>
                ❓ Como jogar
              </button>
              <button type="button" className="btn btn-block" onClick={() => onOpen('records')}>
                🏆 Recordes e histórico
              </button>
              <button type="button" className="btn btn-block" onClick={() => onOpen('achievements')}>
                🎖️ Conquistas ({Object.keys(save.achievements).length})
              </button>
              <button type="button" className="btn btn-block" onClick={() => onOpen('settings')}>
                ⚙️ Configurações e acessibilidade
              </button>
              <button type="button" className="btn btn-block" onClick={() => onOpen('weather')}>
                🌦️ Clima da sua cidade
              </button>
            </div>
            <p style={{ marginTop: 14 }}>
              <span className={`weather-chip ${weather.source === 'offline' ? 'offline' : 'live'}`}>{weatherText}</span>
              {weather.source !== 'offline' && (
                <>
                  <br />
                  <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" style={{ fontSize: '0.85rem' }}>
                    Weather data by Open-Meteo.com
                  </a>
                </>
              )}
            </p>
            <dl className="muted" style={{ fontSize: '0.95rem' }}>
              <dt>Melhor pontuação</dt>
              <dd>{formatScore(save.records.bestScore)} pts</dd>
              <dt>Turnos vencidos</dt>
              <dd>
                {save.records.shiftsWon} de {save.records.shiftsPlayed}
              </dd>
            </dl>
            <p className="muted" style={{ fontSize: '0.85rem' }}>
              Controles: <kbd>WASD</kbd>/setas para andar · <kbd>E</kbd> interagir · <kbd>Shift</kbd> andar em silêncio · <kbd>Esc</kbd> pausar.
            </p>
          </nav>
        </div>

        <footer className="muted" style={{ textAlign: 'center', fontSize: '0.85rem', marginTop: 20 }}>
          Jogo original do Projeto A3 · pixel art e sons gerados por código ·{' '}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
            Dados meteorológicos: Open-Meteo.com (CC BY 4.0)
          </a>
        </footer>
      </div>
    </main>
  );
}
