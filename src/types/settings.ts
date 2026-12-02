import type { DifficultyId } from './game';

export type TouchControlsMode = 'auto' | 'always' | 'never';
export type TextScale = 1 | 1.15 | 1.3;

export interface Settings {
  masterVolume: number; // 0..1
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  muted: boolean;
  reducedMotion: boolean;
  /** Suaviza sustos: sem tremor de tela, sem piscadas fortes, sons de susto mais baixos. */
  gentleScares: boolean;
  highContrast: boolean;
  textScale: TextScale;
  touchControls: TouchControlsMode;
  difficulty: DifficultyId;
  showHints: boolean;
  /** Cidade escolhida para o clima (Open-Meteo). */
  weatherCity: { name: string; country?: string; latitude: number; longitude: number } | null;
  weatherEnabled: boolean;
}
