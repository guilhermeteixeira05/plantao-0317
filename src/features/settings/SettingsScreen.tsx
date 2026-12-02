import { useState } from 'react';
import type { DifficultyId } from '../../types/game';
import type { TextScale, TouchControlsMode } from '../../types/settings';
import { ConfirmDialog } from '../../components/Modal';
import { ScreenFrame } from '../../components/ScreenFrame';
import { DIFFICULTY_LIST } from '../../data/difficulties';
import { useAppStore } from '../../hooks/useAppStore';
import { audio } from '../../services/audioService';

export function SettingsScreen({ onBack }: { onBack: () => void }) {
  const { save, updateSettings, resetAll, storageOk } = useAppStore();
  const s = save.settings;
  const [confirm, setConfirm] = useState(false);
  const [msg, setMsg] = useState('');

  const slider = (id: string, label: string, value: number, key: 'masterVolume' | 'musicVolume' | 'sfxVolume') => (
    <div className="field">
      <label htmlFor={id}>
        {label}: {Math.round(value * 100)}%
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={value}
        onChange={(e) => updateSettings({ [key]: Number(e.target.value) })}
        onPointerUp={() => {
          audio.unlock();
          audio.play('click');
        }}
      />
    </div>
  );

  return (
    <ScreenFrame title="Configurações" onBack={onBack}>
      {!storageOk && (
        <p className="panel" role="alert" style={{ borderColor: 'var(--warn)' }}>
          ⚠ O navegador bloqueou o armazenamento local (modo privado?). As configurações valem só até fechar a página.
        </p>
      )}
      <div className="grid-2">
        <fieldset className="panel">
          <legend>🔊 Áudio</legend>
          {slider('vol-master', 'Volume geral', s.masterVolume, 'masterVolume')}
          {slider('vol-music', 'Música ambiente', s.musicVolume, 'musicVolume')}
          {slider('vol-sfx', 'Efeitos sonoros', s.sfxVolume, 'sfxVolume')}
          <label className="toggle">
            <input type="checkbox" checked={s.muted} onChange={(e) => updateSettings({ muted: e.target.checked })} /> Silenciar tudo
          </label>
        </fieldset>

        <fieldset className="panel">
          <legend>♿ Acessibilidade</legend>
          <label className="toggle">
            <input type="checkbox" checked={s.reducedMotion} onChange={(e) => updateSettings({ reducedMotion: e.target.checked })} />
            Reduzir efeitos e animações (sem tremor, piscadas ou relâmpagos)
          </label>
          <label className="toggle">
            <input type="checkbox" checked={s.gentleScares} onChange={(e) => updateSettings({ gentleScares: e.target.checked })} />
            Sustos suaves (sons de susto mais baixos, sem tremor de tela)
          </label>
          <label className="toggle">
            <input type="checkbox" checked={s.highContrast} onChange={(e) => updateSettings({ highContrast: e.target.checked })} />
            Alto contraste nos menus e no HUD
          </label>
          <label className="toggle">
            <input type="checkbox" checked={s.showHints} onChange={(e) => updateSettings({ showHints: e.target.checked })} />
            Mostrar dicas nos minigames
          </label>
          <fieldset style={{ border: 0, padding: 0 }}>
            <legend>Tamanho do texto</legend>
            <div className="row">
              {([1, 1.15, 1.3] as TextScale[]).map((v) => (
                <label key={v} className="toggle">
                  <input type="radio" name="text-scale" checked={s.textScale === v} onChange={() => updateSettings({ textScale: v })} />
                  {v === 1 ? 'Normal' : v === 1.15 ? 'Grande' : 'Muito grande'}
                </label>
              ))}
            </div>
          </fieldset>
        </fieldset>

        <fieldset className="panel">
          <legend>🎮 Controles e jogo</legend>
          <div className="field">
            <label htmlFor="touch-mode">Controles de toque</label>
            <select id="touch-mode" className="input" value={s.touchControls} onChange={(e) => updateSettings({ touchControls: e.target.value as TouchControlsMode })}>
              <option value="auto">Automático (aparece em telas de toque)</option>
              <option value="always">Sempre mostrar</option>
              <option value="never">Nunca mostrar</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="def-diff">Dificuldade padrão do turno livre</label>
            <select id="def-diff" className="input" value={s.difficulty} onChange={(e) => updateSettings({ difficulty: Number(e.target.value) as DifficultyId })}>
              {DIFFICULTY_LIST.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.id}. {d.name}
                </option>
              ))}
            </select>
          </div>
          <label className="toggle">
            <input type="checkbox" checked={s.weatherEnabled} onChange={(e) => updateSettings({ weatherEnabled: e.target.checked })} />
            Usar clima real (Open-Meteo) na ambientação
          </label>
        </fieldset>

        <fieldset className="panel">
          <legend>💾 Dados</legend>
          <p className="muted">
            Recordes, conquistas, histórico e desafios ficam salvos só neste navegador (LocalStorage). Nada é enviado para servidores.
          </p>
          <button type="button" className="btn btn-danger" onClick={() => setConfirm(true)}>
            🗑 Apagar todo o progresso
          </button>
          <p role="status" className="muted">
            {msg}
          </p>
        </fieldset>
      </div>
      {confirm && (
        <ConfirmDialog
          title="Apagar todo o progresso?"
          message="Recordes, histórico, conquistas e desafios diários concluídos serão apagados. As configurações continuam. Isso não pode ser desfeito."
          confirmLabel="Apagar tudo"
          danger
          onCancel={() => setConfirm(false)}
          onConfirm={() => {
            resetAll();
            setConfirm(false);
            setMsg('Progresso apagado.');
          }}
        />
      )}
    </ScreenFrame>
  );
}
