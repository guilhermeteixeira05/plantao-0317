import { useEffect, useRef, useState } from 'react';
import type { RunResult } from '../../types/game';
import { ACHIEVEMENTS } from '../../data/achievements';
import { DIFFICULTIES } from '../../data/difficulties';
import { buildShareText, copyText, shareResult } from '../../services/shareService';
import { formatDateKey, formatScore, formatSeconds } from '../../utils/format';
import { dailyLink, seedLink } from '../daily-challenge/dailyChallenge';
import { renderShareCard } from './shareCard';

interface Props {
  result: RunResult;
  onPlayAgain: () => void;
  onMenu: () => void;
}

/** Tela de vitória/derrota + relatório + compartilhamento. */
export function ResultsScreen({ result: r, onPlayAgain, onMenu }: Props) {
  const won = r.outcome === 'victory';
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [image, setImage] = useState<Blob | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const link = r.mode === 'daily' && r.dateKey ? dailyLink(r.dateKey) : seedLink(r.seed, r.difficulty, r.influence);
  const text = buildShareText(r, link);

  useEffect(() => {
    headingRef.current?.focus();
    let url: string | null = null;
    renderShareCard(r).then((b) => {
      if (!b) return;
      setImage(b);
      url = URL.createObjectURL(b);
      setImageUrl(url);
    });
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [r]);

  const share = async () => {
    const out = await shareResult(text, image);
    setStatus(
      out === 'shared' ? 'Compartilhado!' : out === 'copied' ? 'Seu navegador não compartilha direto — o texto foi copiado.' : out === 'cancelled' ? 'Compartilhamento cancelado.' : 'Não foi possível compartilhar.',
    );
  };

  const unlocked = ACHIEVEMENTS.filter((a) => r.unlockedAchievements.includes(a.id));

  return (
    <main className="screen" id="conteudo">
      <div className="screen-inner">
        <section className="panel result-hero" aria-labelledby="res-title">
          <p className="muted" style={{ margin: 0 }}>
            {r.mode === 'daily' && r.dateKey ? `Desafio diário de ${formatDateKey(r.dateKey)}` : `Turno livre · ${DIFFICULTIES[r.difficulty].name}`}
            {r.mode !== 'daily' && ` · semente ${r.seed}`}
          </p>
          <h1 id="res-title" ref={headingRef} tabIndex={-1} className={`result-outcome ${won ? 'win' : 'lose'}`}>
            {won ? '🔒 LOJA FECHADA!' : r.outcome === 'captured' ? '😱 CAPTURADO!' : r.outcome === 'chaos' ? '🌪️ CAOS TOTAL!' : '⏰ DEU 06:00!'}
          </h1>
          <p className="rating">“{r.rating.title}”</p>
          <p>{r.rating.blurb}</p>
          <p className="score-big" aria-label={`${formatScore(r.score)} pontos`}>
            {formatScore(r.score)} pts
          </p>
          <p className="muted">
            Horário final {r.clockAtEnd} · sobreviveu {formatSeconds(r.survivedSeconds)} de {formatSeconds(r.shiftSeconds)}
          </p>
        </section>

        {!won && (
          <section className="panel" style={{ marginTop: 16, borderColor: 'var(--warn)' }} aria-labelledby="why">
            <h2 id="why">🤔 Por que perdi?</h2>
            <p>{r.lossExplanation}</p>
            <ul>
              {r.tips.map((t) => (
                <li key={t}>💡 {t}</li>
              ))}
            </ul>
          </section>
        )}

        <div className="grid-2" style={{ marginTop: 16 }}>
          <section className="panel" aria-labelledby="sb">
            <h2 id="sb">📊 Pontuação</h2>
            <table className="stats-table">
              <tbody>
                {r.scoreBreakdown
                  .filter((b) => b.value !== 0)
                  .map((b) => (
                    <tr key={b.label}>
                      <th scope="row">{b.label}</th>
                      <td className={b.value < 0 ? 'neg' : ''}>
                        {b.value > 0 ? '+' : ''}
                        {formatScore(b.value)}
                      </td>
                    </tr>
                  ))}
                <tr>
                  <th scope="row">Total</th>
                  <td>
                    <strong>{formatScore(r.score)}</strong>
                  </td>
                </tr>
              </tbody>
            </table>
            <h3>Resumo</h3>
            <table className="stats-table">
              <tbody>
                <tr><th scope="row">Tarefas concluídas</th><td>{r.stats.tasksCompleted}/{r.stats.tasksTotal}</td></tr>
                <tr><th scope="row">Clientes atendidos / perdidos</th><td>{r.stats.customersServed} / {r.stats.customersLost}</td></tr>
                <tr><th scope="row">Eventos resolvidos</th><td>{r.stats.eventsResolved} de {r.stats.eventsTriggered}</td></tr>
                <tr><th scope="row">Erros</th><td>{r.stats.mistakes}</td></tr>
                <tr><th scope="row">Caos máximo</th><td>{r.stats.peakChaos}%</td></tr>
                <tr><th scope="row">Desmaios</th><td>{r.stats.capturesForgiven}</td></tr>
              </tbody>
            </table>
          </section>

          <section className="panel" aria-labelledby="ev">
            <h2 id="ev">🕯️ O que aconteceu</h2>
            {r.events.length === 0 ? (
              <p className="muted">Nenhum evento estranho. Suspeito.</p>
            ) : (
              <ol>
                {r.events.map((e, i) => (
                  <li key={i}>
                    <span aria-hidden="true">{e.emoji}</span> {e.at} — {e.title} {e.resolved ? '✅ resolvido' : '❌ não resolvido'}
                  </li>
                ))}
              </ol>
            )}
            {unlocked.length > 0 && (
              <>
                <h3>🎖️ Conquistas desbloqueadas</h3>
                <ul>
                  {unlocked.map((a) => (
                    <li key={a.id}>
                      <span aria-hidden="true">{a.icon}</span> <strong>{a.title}</strong> — {a.description}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className="muted" style={{ fontSize: '0.9rem' }}>
              Clima: {r.weather.source === 'offline' ? 'fictício (sem dados reais)' : `${r.weather.city}, ${r.weather.label} — Weather data by Open-Meteo.com (CC BY 4.0)`}
              {r.influence ? ` · influência no turno: ${r.influence.condition}${r.influence.hot ? ', calor' : ''}` : ''}
            </p>
          </section>
        </div>

        <section className="panel" style={{ marginTop: 16 }} aria-labelledby="share">
          <h2 id="share">📣 Compartilhar o relatório</h2>
          <div className="grid-2">
            <div>
              {imageUrl ? (
                <img className="share-preview" src={imageUrl} alt={`Cartão do resultado: ${won ? 'loja fechada' : 'turno perdido'}, ${formatScore(r.score)} pontos, avaliação ${r.rating.title}.`} />
              ) : (
                <p className="muted">Gerando imagem…</p>
              )}
            </div>
            <div>
              <label htmlFor="share-text" style={{ fontWeight: 700 }}>
                Texto para redes sociais
              </label>
              <textarea id="share-text" className="input" readOnly value={text} rows={8} style={{ width: '100%', fontFamily: 'var(--font-hud)', fontSize: '1.1rem' }} />
              <div className="row" style={{ marginTop: 8 }}>
                <button type="button" className="btn btn-primary" onClick={share}>
                  📤 Compartilhar
                </button>
                <button type="button" className="btn" onClick={async () => setStatus((await copyText(text)) ? 'Texto copiado!' : 'Não foi possível copiar.')}>
                  📋 Copiar texto
                </button>
                <button type="button" className="btn" onClick={async () => setStatus((await copyText(link)) ? 'Link do mesmo turno copiado!' : 'Não foi possível copiar.')}>
                  🔗 Copiar link do turno
                </button>
                {imageUrl && (
                  <a className="btn" href={imageUrl} download={`plantao-0317-${r.dateKey ?? r.seed}.png`}>
                    🖼 Baixar imagem
                  </a>
                )}
              </div>
              <p role="status" aria-live="polite" className="muted">
                {status}
              </p>
            </div>
          </div>
        </section>

        <div className="row" style={{ justifyContent: 'center', marginTop: 16 }}>
          <button type="button" className="btn btn-primary" onClick={onPlayAgain}>
            ↻ Jogar de novo
          </button>
          <button type="button" className="btn" onClick={onMenu}>
            ⌂ Menu principal
          </button>
        </div>
      </div>
    </main>
  );
}
