import { ScreenFrame } from '../../components/ScreenFrame';
import { THREAT_LOSS } from '../../data/tips';

/** Conteúdo de ajuda (reutilizado na tela "Como jogar" e na pausa). */
export function HowToContent({ compact }: { compact?: boolean }) {
  return (
    <div className={compact ? '' : 'grid-2'}>
      <section className={compact ? '' : 'panel'}>
        <h3>🎯 Objetivo</h3>
        <p>
          Seu turno vai de <strong>03:17 até 06:00</strong> (de 5 a 6 minutos reais). Cumpra as tarefas obrigatórias, depois faça o <strong>fechamento</strong> e
          tranque a porta da frente antes das 06:00.
        </p>
        <h3>🎮 Controles</h3>
        <table className="stats-table">
          <tbody>
            <tr><th scope="row">Andar</th><td>WASD ou setas · joystick no celular</td></tr>
            <tr><th scope="row">Andar em silêncio</th><td>Segure Shift · incline pouco o joystick</td></tr>
            <tr><th scope="row">Interagir</th><td>E, Espaço ou Enter · botão amarelo</td></tr>
            <tr><th scope="row">Pausar</th><td>Esc ou P · botão ⏸</td></tr>
            <tr><th scope="row">Fechar minigame</th><td>Esc ou “Depois” (o relógio não para)</td></tr>
          </tbody>
        </table>
      </section>
      <section className={compact ? '' : 'panel'}>
        <h3>🧾 Tarefas</h3>
        <ul>
          <li><strong>Caixa:</strong> monte o troco certo com cédulas e moedas. Troco com o mínimo de peças = bônus.</li>
          <li><strong>Reposição:</strong> pegue o fardo no Estoque, leve à gôndola certa e organize por validade (vence antes vai na frente).</li>
          <li><strong>Limpeza:</strong> pegue o rodo no balde (canto do caixa) e esfregue as manchas. Poças são escorregadias!</li>
          <li><strong>Conferência:</strong> na mesa do Estoque, ache as caixas com código idêntico ao da nota.</li>
          <li><strong>Energia:</strong> no apagão, vá ao quadro de luz no Depósito e aperte o botão para religar a energia.</li>
          <li><strong>Fechamento:</strong> ache as chaves, ajuste as geladeiras (2–5 °C), tranque a porta dos fundos e, por último, a da frente.</li>
        </ul>
      </section>
      <section className={compact ? '' : 'panel'}>
        <h3>👁 Ameaças (e como escapar)</h3>
        <ul>
          {Object.values(THREAT_LOSS).map((t) => (
            <li key={t.name}>
              <strong>{t.name}:</strong> {t.tip}
            </li>
          ))}
        </ul>
        <p className="muted">Enquanto um minigame está aberto, as ameaças ficam paradas.</p>
      </section>
      <section className={compact ? '' : 'panel'}>
        <h3>🌀 Caos</h3>
        <p>
          Sobe com clientes esperando, eventos ignorados, sujeira extra e erros. Desce quando você resolve coisas. Em 100% o turno acaba. Quanto maior o caos,
          mais rápidas as ameaças e mais as luzes piscam.
        </p>
        <h3>🏁 Vitória e derrota</h3>
        <p>
          <strong>Vence</strong> quem tranca a porta da frente. <strong>Perde</strong> quem é capturado (nas dificuldades fáceis você pode desmaiar e voltar), quem
          deixa o caos chegar a 100% ou quem chega às 06:00 sem fechar a loja. A tela final explica o que aconteceu e dá uma dica. Durante o turno, a linha 🎯 <strong>próximo passo</strong> no alto da tela mostra o que fazer agora.
        </p>
      </section>
    </div>
  );
}

export function HowToPlay({ onBack }: { onBack: () => void }) {
  return (
    <ScreenFrame title="Como jogar" onBack={onBack}>
      <HowToContent />
    </ScreenFrame>
  );
}
