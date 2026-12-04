import { useState } from 'react';
import { ConfirmDialog, Modal } from '../../components/Modal';
import { useAppStore } from '../../hooks/useAppStore';
import { HowToContent } from '../howto/HowToPlay';
import { WinRules } from './GoalBriefing';

interface Props {
  touch: boolean;
  onResume: () => void;
  onRestart: () => void;
  onQuit: () => void;
}

/** Pausa: continuar, ajuda, ajustes rápidos, reiniciar e sair (com confirmação). */
export function PauseMenu({ touch, onResume, onRestart, onQuit }: Props) {
  const { save, updateSettings } = useAppStore();
  const s = save.settings;
  const [view, setView] = useState<'main' | 'help' | 'goal'>('main');
  const [confirm, setConfirm] = useState<'restart' | 'quit' | null>(null);

  if (confirm) {
    return (
      <ConfirmDialog
        title={confirm === 'restart' ? 'Reiniciar o turno?' : 'Sair para o menu?'}
        message="O progresso deste turno será perdido. Recordes e conquistas já salvos continuam."
        confirmLabel={confirm === 'restart' ? 'Reiniciar' : 'Sair'}
        danger
        onCancel={() => setConfirm(null)}
        onConfirm={confirm === 'restart' ? onRestart : onQuit}
      />
    );
  }

  if (view === 'goal') {
    return (
      <Modal title="🎯 Como vencer o turno" onClose={() => setView('main')}>
        <WinRules touch={touch} />
        <div className="modal-actions">
          <button type="button" className="btn btn-primary" onClick={() => setView('main')} data-autofocus>
            Voltar
          </button>
        </div>
      </Modal>
    );
  }

  if (view === 'help') {
    return (
      <Modal title="Como jogar" onClose={() => setView('main')}>
        <HowToContent compact />
        <div className="modal-actions">
          <button type="button" className="btn btn-primary" onClick={() => setView('main')} data-autofocus>
            Voltar
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title="PAUSADO" onClose={onResume}>
      <p className="muted">O relógio da madrugada está parado. Respire.</p>
      <div className="menu-actions">
        <button type="button" className="btn btn-primary btn-block" onClick={onResume} data-autofocus>
          ▶ Continuar (Esc)
        </button>
        <button type="button" className="btn btn-block" onClick={() => setView('goal')}>
          🎯 Como vencer
        </button>
        <button type="button" className="btn btn-block" onClick={() => setView('help')}>
          ❓ Como jogar
        </button>
      </div>
      <fieldset className="panel" style={{ marginTop: 12 }}>
        <legend>Ajustes rápidos</legend>
        <div className="field">
          <label htmlFor="p-vol">Volume geral: {Math.round(s.masterVolume * 100)}%</label>
          <input id="p-vol" type="range" min={0} max={1} step={0.05} value={s.masterVolume} onChange={(e) => updateSettings({ masterVolume: Number(e.target.value) })} />
        </div>
        <label className="toggle">
          <input type="checkbox" checked={s.muted} onChange={(e) => updateSettings({ muted: e.target.checked })} /> Silenciar tudo
        </label>
        <label className="toggle">
          <input type="checkbox" checked={s.reducedMotion} onChange={(e) => updateSettings({ reducedMotion: e.target.checked })} /> Reduzir efeitos e animações
        </label>
        <label className="toggle">
          <input type="checkbox" checked={s.gentleScares} onChange={(e) => updateSettings({ gentleScares: e.target.checked })} /> Sustos suaves
        </label>
      </fieldset>
      <div className="modal-actions">
        <button type="button" className="btn btn-sm" onClick={() => setConfirm('restart')}>
          ↻ Reiniciar turno
        </button>
        <button type="button" className="btn btn-sm btn-danger" onClick={() => setConfirm('quit')}>
          ⏏ Sair para o menu
        </button>
      </div>
    </Modal>
  );
}
