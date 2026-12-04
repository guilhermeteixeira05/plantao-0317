import type { HudSnapshot, WeatherContext } from '../../types/game';
import { ChaosMeter } from '../../components/ChaosMeter';
import { CONDITION_LABEL } from '../../services/weatherService';
import { formatScore, formatSeconds } from '../../utils/format';

interface Props {
  hud: HudSnapshot;
  zone: string;
  weather: WeatherContext;
  showObjectives: boolean;
  onToggleObjectives: () => void;
  onPause: () => void;
  compact: boolean;
}

/** HUD em HTML (legível por leitores de tela, com texto + ícones + cores). */
export function Hud({ hud, zone, weather, showObjectives, onToggleObjectives, onPause, compact }: Props) {
  const events = compact ? hud.activeEvents.slice(0, 2) : hud.activeEvents;
  return (
    <header className="hud" aria-label="Status do turno">
      <div className="hud-left">
        <div className="hud-box">
          <div className="hud-clock" role="timer" aria-live="off" aria-label={`Horário ${hud.clock}. Turno termina às 06:00.`}>
            {hud.clock}
            {hud.lightsOut && <span style={{ color: 'var(--yellow)', fontSize: '1.1rem' }}> ⚡ SEM LUZ</span>}
          </div>
          <div className="hud-small">
            Fim às 06:00 · {formatSeconds(hud.secondsLeft)} reais restantes
          </div>
          <div className="zone-tag">
            📍 {zone}
            {hud.carrying ? ` · 🖐 ${hud.carrying}` : ''}
          </div>
        </div>
        <div className={`hud-box hud-goal ${hud.nextStep.stage === 'tasks' ? '' : 'closing'} ${showObjectives ? 'with-list' : ''}`} role="status">
          <span className="goal-label">PRÓXIMO PASSO</span>
          <span className="goal-title">
            <span aria-hidden="true">🎯 </span>
            {compact ? hud.nextStep.short : hud.nextStep.title}
          </span>
          {!compact && hud.nextStep.detail && <span className="obj-detail">{hud.nextStep.detail}</span>}
        </div>
        {showObjectives && (
          <section className="hud-box objectives" aria-labelledby="obj-title">
            <h2 id="obj-title">TAREFAS {hud.closingUnlocked ? '· FECHAMENTO LIBERADO' : ''}</h2>
            <ul>
              {hud.objectives.map((o) => (
                <li key={o.id} className={o.done ? 'done' : o.locked ? 'locked' : ''}>
                  <span aria-hidden="true">{o.done ? '✔' : o.locked ? '🔒' : '▢'}</span>
                  <span>
                    <span className="obj-text">
                      {o.label}
                      {o.target > 1 ? ` ${o.progress}/${o.target}` : ''}
                    </span>
                    <span className="sr-only">{o.done ? ' (concluída)' : o.locked ? ' (bloqueada até terminar as obrigatórias)' : ' (pendente)'}</span>
                    {!o.done && !o.locked && o.detail && !compact && <span className="obj-detail">{o.detail}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <div className="hud-right">
        <div className="hud-buttons">
          <button type="button" className="icon-btn" onClick={onToggleObjectives} aria-expanded={showObjectives} aria-label={showObjectives ? 'Ocultar tarefas' : 'Mostrar tarefas'}>
            📋
          </button>
          <button type="button" className="icon-btn" onClick={onPause} aria-label="Pausar o jogo (Esc)">
            ⏸
          </button>
        </div>
        <ChaosMeter value={hud.chaos} tier={hud.chaosTier} />
        <div className="hud-box hud-small" style={{ textAlign: 'right' }}>
          ⭐ {formatScore(hud.score)} pts · 🧍 fila: {hud.customersWaiting}
          {hud.forgivesLeft > 0 && ` · 😵 ${hud.forgivesLeft}`}
          {!compact && (
            <div>
              {CONDITION_LABEL[weather.condition].emoji} {weather.source === 'offline' ? 'clima fictício' : `${weather.city}: ${weather.label} · Weather data by Open-Meteo.com`}
            </div>
          )}
        </div>
        {events.length > 0 && (
          <section className="events-list" aria-label="Eventos ativos">
            {events.map((e) => (
              <div key={e.key} className={`event-item hud-box ${e.urgent ? 'urgent' : ''}`}>
                <strong>
                  {e.urgent ? '⚠ ' : ''}
                  {e.title}
                </strong>
                <div className="hud-small">{e.hint}</div>
              </div>
            ))}
          </section>
        )}
      </div>
    </header>
  );
}
