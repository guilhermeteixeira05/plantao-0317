import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { RunResult } from '../types/game';
import type { Settings } from '../types/settings';
import { evaluateAchievements } from '../data/achievements';
import { loadSave, recordRun, resetProgress, writeSave, type SaveData } from '../services/storage';
import type { WeatherCache } from '../services/weatherService';

interface AppStore {
  save: SaveData;
  storageOk: boolean;
  updateSettings: (patch: Partial<Settings>) => void;
  /** Registra a partida e devolve as conquistas desbloqueadas agora. */
  commitRun: (result: RunResult) => string[];
  resetAll: () => void;
  setWeatherCache: (c: WeatherCache | null) => void;
}

const Ctx = createContext<AppStore | null>(null);

const prefersReduced = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [save, setSave] = useState<SaveData>(() => loadSave(prefersReduced()));
  const [storageOk, setStorageOk] = useState(true);
  const saveRef = useRef(save);
  saveRef.current = save;

  useEffect(() => {
    setStorageOk(writeSave(save));
  }, [save]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSave((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  }, []);

  const commitRun = useCallback((result: RunResult) => {
    const current = saveRef.current;
    // Recordes são atualizados primeiro (conquista "veterano" depende deles).
    const afterRecords = recordRun(current, result, []);
    const unlocked = evaluateAchievements(result, afterRecords.records, current.achievements);
    const next = recordRun(current, { ...result, unlockedAchievements: unlocked }, unlocked);
    saveRef.current = next;
    setSave(next);
    return unlocked;
  }, []);

  const resetAll = useCallback(() => setSave((s) => resetProgress(s)), []);
  const setWeatherCache = useCallback((c: WeatherCache | null) => setSave((s) => ({ ...s, weatherCache: c })), []);

  const value = useMemo(
    () => ({ save, storageOk, updateSettings, commitRun, resetAll, setWeatherCache }),
    [save, storageOk, updateSettings, commitRun, resetAll, setWeatherCache],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppStore(): AppStore {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppStore fora do AppStoreProvider');
  return v;
}
