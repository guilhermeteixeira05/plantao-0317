import { Modal } from '../../components/Modal';

/**
 * Como vencer, em 3 passos. Nasceu do teste com usuários: os dois participantes
 * não entenderam como ganhar na primeira partida (heurísticas 1 e 10).
 */
export function WinRules({ touch }: { touch: boolean }) {
  return (
    <>
      <ol className="win-steps">
        <li>
          <strong>📋 Faça as tarefas da lista:</strong> atender clientes no caixa, repor prateleiras, limpar sujeiras e conferir o estoque.
        </li>
        <li>
          <strong>🔓 Com a lista pronta, o fechamento é liberado:</strong> ache as chaves, verifique as geladeiras e tranque a porta dos fundos.
        </li>
        <li>
          <strong>🚪 Tranque a porta da frente antes das 06:00.</strong> É assim que você vence.
        </li>
      </ol>
      <p>
        ⚠ Você perde se o <strong>caos</strong> chegar a 100%, se der 06:00 com a loja aberta ou se uma ameaça te pegar (nas dificuldades fáceis você
        desmaia e volta algumas vezes).
      </p>
      <p>
        🎯 A linha <strong>“próximo passo”</strong>, no alto da tela, mostra sempre o que fazer agora.
      </p>
      <p className="muted">
        Controles: {touch ? 'joystick para andar · botão E para interagir · ⏸ para pausar' : 'WASD ou setas para andar · E para interagir · Esc para pausar'}.
      </p>
    </>
  );
}

interface Props {
  touch: boolean;
  onStart: () => void;
}

/** Resumo mostrado no início do turno até o jogador vencer pela primeira vez. O relógio fica parado. */
export function GoalBriefing({ touch, onStart }: Props) {
  return (
    <Modal title="🎯 Como vencer o turno" onClose={onStart}>
      <WinRules touch={touch} />
      <p className="muted" style={{ fontSize: '0.95rem' }}>
        O relógio está parado. Este resumo aparece até você vencer o primeiro turno e também fica na pausa.
      </p>
      <div className="modal-actions">
        <button type="button" className="btn btn-primary" onClick={onStart} data-autofocus>
          ▶ Começar o turno
        </button>
      </div>
    </Modal>
  );
}
