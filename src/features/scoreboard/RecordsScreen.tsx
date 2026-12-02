import { ScreenFrame } from '../../components/ScreenFrame';
import { DIFFICULTIES } from '../../data/difficulties';
import { useAppStore } from '../../hooks/useAppStore';
import { formatDateKey, formatScore, formatSeconds } from '../../utils/format';

const OUTCOME: Record<string, string> = { victory: '✔ Venceu', captured: '✖ Capturado', chaos: '✖ Caos 100%', time: '✖ Tempo esgotado' };

export function RecordsScreen({ onBack }: { onBack: () => void }) {
  const { save } = useAppStore();
  const r = save.records;
  const daily = Object.entries(save.daily).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 10);
  return (
    <ScreenFrame title="Recordes" onBack={onBack}>
      <div className="grid-2">
        <section className="panel" aria-labelledby="rec-title">
          <h2 id="rec-title">🏆 Seus recordes</h2>
          <table className="stats-table">
            <tbody>
              <tr><th scope="row">Melhor pontuação</th><td>{formatScore(r.bestScore)} pts</td></tr>
              <tr><th scope="row">Maior tempo sobrevivido</th><td>{formatSeconds(r.longestSurvival)}</td></tr>
              <tr><th scope="row">Mais tarefas em um turno</th><td>{r.mostTasks}</td></tr>
              <tr><th scope="row">Turnos vencidos</th><td>{r.shiftsWon}</td></tr>
              <tr><th scope="row">Turnos jogados</th><td>{r.shiftsPlayed}</td></tr>
              <tr><th scope="row">Clientes atendidos (total)</th><td>{r.customersServed}</td></tr>
              <tr><th scope="row">Apagões sobrevividos</th><td>{r.blackoutsSurvived}</td></tr>
              <tr><th scope="row">Conquistas</th><td>{Object.keys(save.achievements).length}</td></tr>
            </tbody>
          </table>
        </section>
        <section className="panel" aria-labelledby="daily-hist">
          <h2 id="daily-hist">📅 Desafios diários</h2>
          {daily.length === 0 ? (
            <p className="muted">Nenhum desafio diário jogado ainda.</p>
          ) : (
            <table className="stats-table">
              <thead>
                <tr><th scope="col">Data</th><th scope="col">Resultado</th><th scope="col">Pontos</th></tr>
              </thead>
              <tbody>
                {daily.map(([k, v]) => (
                  <tr key={k}>
                    <td>{formatDateKey(k)}</td>
                    <td>{v.won ? '✔' : '✖'} {v.rating}</td>
                    <td>{formatScore(v.score)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
      <section className="panel" style={{ marginTop: 16 }} aria-labelledby="hist">
        <h2 id="hist">🕘 Últimas partidas</h2>
        {save.history.length === 0 ? (
          <p className="muted">Jogue um turno para ver o histórico aqui.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="stats-table">
              <thead>
                <tr>
                  <th scope="col">Quando</th>
                  <th scope="col">Modo</th>
                  <th scope="col">Resultado</th>
                  <th scope="col">Avaliação</th>
                  <th scope="col">Tarefas</th>
                  <th scope="col">Pontos</th>
                </tr>
              </thead>
              <tbody>
                {save.history.slice(0, 15).map((h) => (
                  <tr key={h.finishedAt}>
                    <td>{new Date(h.finishedAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</td>
                    <td>{h.mode === 'daily' && h.dateKey ? `Diário ${formatDateKey(h.dateKey)}` : `${DIFFICULTIES[h.difficulty].name}${h.mode === 'seed' ? ` · ${h.seed}` : ''}`}</td>
                    <td>{OUTCOME[h.outcome]}</td>
                    <td>{h.rating}</td>
                    <td>
                      {h.tasksCompleted}/{h.tasksTotal}
                    </td>
                    <td>{formatScore(h.score)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </ScreenFrame>
  );
}
