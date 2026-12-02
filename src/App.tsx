import { useCallback, useEffect, useState } from 'react';
import type { DifficultyId, RunResult, SessionConfig } from './types/game';
import { useAppStore } from './hooks/useAppStore';
import { useWeather } from './hooks/useWeather';
import { audio } from './services/audioService';
import { todayKey } from './utils/date';
import { randomSeedCode } from './utils/rng';
import { AchievementsScreen } from './features/achievements/AchievementsScreen';
import { dailySession, freeSession, parseLaunchParams, type LaunchParams } from './features/daily-challenge/dailyChallenge';
import { GameScreen } from './features/game/GameScreen';
import { HowToPlay } from './features/howto/HowToPlay';
import { MainMenu, type MenuTarget } from './features/menu/MainMenu';
import { ResultsScreen } from './features/results/ResultsScreen';
import { RecordsScreen } from './features/scoreboard/RecordsScreen';
import { SettingsScreen } from './features/settings/SettingsScreen';
import { WeatherPanel } from './features/weather/WeatherPanel';

type View =
  | { name: 'menu' }
  | { name: MenuTarget }
  | { name: 'game'; session: SessionConfig; key: number }
  | { name: 'results'; result: RunResult; session: SessionConfig };

export function App() {
  const { save, commitRun } = useAppStore();
  const settings = save.settings;
  const weather = useWeather();
  const [view, setView] = useState<View>({ name: 'menu' });
  const [launch, setLaunch] = useState<LaunchParams>(() => parseLaunchParams(window.location.search));
  const today = todayKey();

  // Preferências visuais aplicadas ao documento inteiro.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.motion = settings.reducedMotion ? 'reduced' : 'full';
    root.dataset.contrast = settings.highContrast ? 'high' : 'normal';
    root.style.setProperty('--text-scale', String(settings.textScale));
  }, [settings.reducedMotion, settings.highContrast, settings.textScale]);

  useEffect(() => {
    audio.setVolumes({
      master: settings.masterVolume,
      music: settings.musicVolume,
      sfx: settings.sfxVolume,
      muted: settings.muted,
      gentle: settings.gentleScares,
    });
  }, [settings.masterVolume, settings.musicVolume, settings.sfxVolume, settings.muted, settings.gentleScares]);

  // Navegadores só liberam áudio depois de um gesto do usuário.
  useEffect(() => {
    const unlock = () => audio.unlock();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const clearLaunch = useCallback(() => {
    setLaunch(null);
    if (window.location.search) window.history.replaceState(null, '', window.location.pathname);
  }, []);

  const start = useCallback(
    (session: SessionConfig) => {
      audio.unlock();
      clearLaunch();
      setView({ name: 'game', session, key: Date.now() });
    },
    [clearLaunch],
  );

  const back = useCallback(() => setView({ name: 'menu' }), []);

  let content: JSX.Element;
  switch (view.name) {
    case 'game':
      content = (
        <GameScreen
          key={view.key}
          session={view.session}
          settings={settings}
          onFinish={(result) => {
            const unlocked = commitRun(result);
            setView({ name: 'results', result: { ...result, unlockedAchievements: unlocked }, session: view.session });
          }}
          onRestart={() => setView({ name: 'game', session: view.session, key: Date.now() })}
          onQuit={back}
        />
      );
      break;
    case 'results':
      content = <ResultsScreen result={view.result} onPlayAgain={() => start(view.session)} onMenu={back} />;
      break;
    case 'howto':
      content = <HowToPlay onBack={back} />;
      break;
    case 'records':
      content = <RecordsScreen onBack={back} />;
      break;
    case 'achievements':
      content = <AchievementsScreen onBack={back} />;
      break;
    case 'settings':
      content = <SettingsScreen onBack={back} />;
      break;
    case 'weather':
      content = <WeatherPanel weather={weather.weather} status={weather.status} error={weather.error} onReload={weather.reload} onBack={back} />;
      break;
    default:
      content = (
        <MainMenu
          today={today}
          weather={weather.weather}
          weatherStatus={weather.status}
          launch={launch}
          onDismissLaunch={clearLaunch}
          onPlayDaily={(d) => start(dailySession(d, weather.weather))}
          onPlayFree={(d: DifficultyId) => start(freeSession(randomSeedCode(), d, weather.weather))}
          onPlaySeed={(code, d, influence) => start(freeSession(code, d, weather.weather, true, influence ?? null))}
          onOpen={(t) => setView({ name: t })}
        />
      );
  }

  return (
    <>
      {view.name !== 'game' && (
        <a className="skip-link" href="#conteudo">
          Pular para o conteúdo
        </a>
      )}
      {content}
    </>
  );
}
