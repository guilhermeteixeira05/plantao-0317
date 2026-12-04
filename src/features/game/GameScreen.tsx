import { useCallback, useEffect, useRef, useState } from 'react';
import type Phaser from 'phaser';
import type { HudSnapshot, PromptView, RunResult, SessionConfig, ToastMessage } from '../../types/game';
import type { Settings } from '../../types/settings';
import { GameBridge } from '../../game/core/bridge';
import type { MinigameRequest, MinigameResult } from '../../game/minigames/types';
import { MinigameHost } from '../../components/minigames/MinigameHost';
import { TouchControls } from '../../components/TouchControls';
import { useShowTouch } from '../../hooks/useIsTouch';
import { useAppStore } from '../../hooks/useAppStore';
import { audio } from '../../services/audioService';
import { LoadingScreen } from '../menu/LoadingScreen';
import { GoalBriefing } from './GoalBriefing';
import { Hud } from './Hud';
import { PauseMenu } from './PauseMenu';

interface Props {
  session: SessionConfig;
  settings: Settings;
  onFinish: (result: RunResult) => void;
  onRestart: () => void;
  onQuit: () => void;
}

const VIGNETTE = [
  'none',
  'inset 0 0 80px rgba(255, 210, 63, 0.10)',
  'inset 0 0 110px rgba(255, 138, 61, 0.18)',
  'inset 0 0 140px rgba(255, 61, 129, 0.28)',
  'inset 0 0 180px rgba(255, 0, 60, 0.42)',
];

export function GameScreen({ session, settings, onFinish, onRestart, onQuit }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bridgeRef = useRef<GameBridge>(new GameBridge());
  const gameRef = useRef<Phaser.Game | null>(null);
  const [boot, setBoot] = useState(0);
  const [ready, setReady] = useState(false);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [prompt, setPrompt] = useState<PromptView | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [urgentText, setUrgentText] = useState('');
  const [minigame, setMinigame] = useState<MinigameRequest | null>(null);
  const [paused, setPaused] = useState(false);
  const [zone, setZone] = useState('');
  const [scareKey, setScareKey] = useState(0);
  const [over, setOver] = useState(false);
  // Compacto em telas estreitas (celular em pé) OU baixas (celular deitado).
  const compact = typeof window !== 'undefined' && (window.innerWidth < 700 || window.innerHeight < 520);
  const [showObjectives, setShowObjectives] = useState(!compact);
  const showTouch = useShowTouch(settings.touchControls);
  // Resumo "Como vencer" no início, até a primeira vitória (relógio parado enquanto aberto).
  const { save } = useAppStore();
  const needsBriefing = useRef(save.records.shiftsWon === 0);
  const [briefing, setBriefing] = useState(false);
  const toastId = useRef(0);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  // Cria o Phaser e conecta a ponte.
  useEffect(() => {
    const bridge = bridgeRef.current;
    const offs = [
      bridge.toUi.on('boot', (p) => setBoot(p)),
      bridge.toUi.on('ready', () => setReady(true)),
      bridge.toUi.on('hud', (h) => setHud(h)),
      bridge.toUi.on('prompt', (p) => setPrompt(p)),
      bridge.toUi.on('zone', (z) => setZone(z)),
      bridge.toUi.on('minigame', (m) => setMinigame(m)),
      bridge.toUi.on('scare', () => setScareKey((k) => k + 1)),
      bridge.toUi.on('toast', (t) => {
        const id = ++toastId.current;
        setToasts((list) => [...list.slice(-3), { ...t, id }]);
        if (t.urgent) setUrgentText(t.text);
        window.setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), t.urgent ? 6500 : 4500);
      }),
      bridge.toUi.on('gameover', (r) => {
        setOver(true);
        setMinigame(null);
        onFinish(r);
      }),
    ];
    let cancelled = false;
    (async () => {
      try {
        await Promise.race([document.fonts?.load('16px "VT323"'), new Promise((r) => setTimeout(r, 1500))]);
      } catch {
        /* segue com a fonte reserva */
      }
      const { createGame } = await import('../../game/core/createGame');
      if (cancelled || !containerRef.current) return;
      gameRef.current = createGame(containerRef.current, { bridge, session, settings: settingsRef.current });
    })();
    return () => {
      cancelled = true;
      offs.forEach((o) => o());
      gameRef.current?.destroy(true);
      gameRef.current = null;
      bridge.dispose();
      audio.stopAll();
    };
    // A sessão é fixa durante a vida desta tela (reiniciar = nova montagem).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bridgeRef.current.toGame.emit('settings', settings);
  }, [settings]);

  const pause = useCallback(() => {
    if (over || minigame) return;
    bridgeRef.current.toGame.emit('pause', undefined);
    setPaused(true);
  }, [over, minigame]);

  const resume = useCallback(() => {
    bridgeRef.current.toGame.emit('resume', undefined);
    setPaused(false);
  }, []);

  useEffect(() => {
    if (ready && needsBriefing.current) {
      needsBriefing.current = false;
      bridgeRef.current.toGame.emit('pause', undefined);
      setBriefing(true);
    }
  }, [ready]);

  const startShift = useCallback(() => {
    setBriefing(false);
    bridgeRef.current.toGame.emit('resume', undefined);
    window.setTimeout(() => containerRef.current?.querySelector('canvas')?.focus(), 0);
  }, []);

  // ESC / P pausam; aba oculta pausa automaticamente.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'Escape' || e.key === 'p' || e.key === 'P') && !paused && !minigame && !briefing && ready) {
        e.preventDefault();
        pause();
      }
    };
    const onVis = () => {
      if (document.hidden && ready && !paused && !briefing) pause();
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [pause, paused, minigame, briefing, ready]);

  const finishMinigame = useCallback((r: MinigameResult) => {
    setMinigame(null);
    bridgeRef.current.toGame.emit('minigameResult', r);
    // devolve o foco ao jogo para o teclado voltar a mover o personagem
    window.setTimeout(() => containerRef.current?.querySelector('canvas')?.focus(), 0);
  }, []);

  const reduced = settings.reducedMotion;

  return (
    <div className={`game-root ${showTouch ? 'has-touch' : ''}`}>
      <div
        ref={containerRef}
        className="game-canvas"
        role="img"
        aria-label="Mercadinho visto de cima. Mova-se com WASD ou setas, interaja com E, pause com Esc. As informações do jogo estão no painel de status."
      />
      <div className="chaos-vignette" style={{ boxShadow: hud && !settings.highContrast ? VIGNETTE[hud.chaosTier] : 'none' }} aria-hidden="true" />
      {scareKey > 0 && !reduced && <div key={scareKey} className="scare-flash" aria-hidden="true" />}

      {hud && (
        <Hud
          hud={hud}
          zone={zone}
          weather={session.weather}
          showObjectives={showObjectives}
          onToggleObjectives={() => setShowObjectives((v) => !v)}
          onPause={pause}
          compact={compact}
        />
      )}

      <div className="toasts" role="log" aria-live="polite" aria-relevant="additions" aria-label="Mensagens do turno">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.tone}`}>
            {t.text}
          </div>
        ))}
      </div>
      <div className="sr-only" aria-live="assertive" role="alert">
        {urgentText}
      </div>

      {prompt && !minigame && !paused && !briefing && (
        <div className={`prompt ${prompt.enabled ? '' : 'disabled'}`} aria-live="polite">
          {prompt.enabled ? (
            <>
              <span className="kbd" aria-hidden="true">
                E
              </span>
              {prompt.label}
            </>
          ) : (
            <>{prompt.reason ?? prompt.label}</>
          )}
        </div>
      )}

      {showTouch && ready && !minigame && !paused && !briefing && (
        <TouchControls input={bridgeRef.current.virtualInput} prompt={prompt} onInteract={() => bridgeRef.current.toGame.emit('interact', undefined)} />
      )}

      {minigame && <MinigameHost req={minigame} showHints={settings.showHints} onDone={finishMinigame} />}
      {briefing && <GoalBriefing touch={showTouch} onStart={startShift} />}
      {paused && <PauseMenu touch={showTouch} onResume={resume} onRestart={onRestart} onQuit={onQuit} />}
      {!ready && (
        <div style={{ position: 'absolute', inset: 0 }}>
          <LoadingScreen progress={boot} label="Montando a loja…" />
        </div>
      )}
    </div>
  );
}
