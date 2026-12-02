import { useCallback } from 'react';
import type { MinigameRequest, MinigameResult } from '../../game/minigames/types';
import { Modal } from '../Modal';
import { ChangeGame } from './ChangeGame';
import { CardMachineGame, DecisionGame, PadlockGame, ThermostatGame } from './ClosingGames';
import { FefoGame } from './FefoGame';
import { LightsOutGame } from './LightsOutGame';
import { MopGame } from './MopGame';
import { StockGame } from './StockGame';

const TITLES: Record<MinigameRequest['type'], string> = {
  change: 'Caixa — troco',
  fefo: 'Reposição de prateleira',
  mop: 'Limpeza',
  lightsOut: 'Quadro de luz',
  stock: 'Conferência de estoque',
  thermostat: 'Termostatos',
  padlock: 'Cadeado da porta da frente',
  cardMachine: 'Maquininha travada',
  decision: 'Decisão',
};

/**
 * Minigames em HTML semântico (acessíveis por teclado, toque e leitor de tela)
 * sobre o canvas do Phaser. O mundo continua: o relógio anda, mas as ameaças
 * ficam congeladas enquanto o minigame está aberto.
 */
export function MinigameHost({ req, showHints, onDone }: { req: MinigameRequest; showHints: boolean; onDone: (r: MinigameResult) => void }) {
  const cancel = useCallback(() => onDone({ type: req.type, success: false, cancelled: true, mistakes: 0 }), [onDone, req.type]);
  const title = req.type === 'decision' ? req.dialog.title : TITLES[req.type];
  return (
    <Modal title={title} onClose={cancel} tone={req.type === 'decision' ? 'pink' : 'cyan'}>
      {req.type === 'change' && <ChangeGame req={req} showHints={showHints} onDone={onDone} />}
      {req.type === 'fefo' && <FefoGame req={req} onDone={onDone} />}
      {req.type === 'mop' && <MopGame req={req} onDone={onDone} />}
      {req.type === 'lightsOut' && <LightsOutGame req={req} showHints={showHints} onDone={onDone} />}
      {req.type === 'stock' && <StockGame req={req} onDone={onDone} />}
      {req.type === 'thermostat' && <ThermostatGame req={req} onDone={onDone} />}
      {req.type === 'padlock' && <PadlockGame req={req} onDone={onDone} />}
      {req.type === 'cardMachine' && <CardMachineGame req={req} onDone={onDone} />}
      {req.type === 'decision' && <DecisionGame dialog={req.dialog} onDone={onDone} />}
      <p className="muted" style={{ fontSize: '0.85rem', marginBottom: 0 }}>
        ⏱ O relógio continua andando. As ameaças ficam paradas enquanto esta janela está aberta.
      </p>
    </Modal>
  );
}
