// Tipos centrais compartilhados entre o motor (Phaser), os sistemas puros e a interface (React).

export type DifficultyId = 1 | 2 | 3 | 4 | 5;
export type GameMode = 'daily' | 'free' | 'seed';
export type ThreatId = 'mascot' | 'freezer' | 'shadow' | 'faceless';
export type Outcome = 'victory' | 'captured' | 'chaos' | 'time';
export type ProductCategory = 'biscoitos' | 'limpeza' | 'enlatados' | 'higiene';
export type ChaosTier = 0 | 1 | 2 | 3 | 4;

export type WeatherCondition =
  | 'clear'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'storm'
  | 'snow'
  | 'unknown';

/** Origem do dado de clima: 'live' = API agora, 'cache' = API anteriormente, 'offline' = fictício. */
export type WeatherSource = 'live' | 'cache' | 'offline';

export interface WeatherContext {
  source: WeatherSource;
  city: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  temperatureC: number | null;
  precipitationMm: number | null;
  windKmh: number | null;
  weatherCode: number | null;
  condition: WeatherCondition;
  label: string;
  fetchedAt: number | null;
}

/**
 * Influência do clima na JOGABILIDADE (pesos de eventos, poça extra).
 * Fica separada da exibição do clima real para poder ir no link
 * compartilhado: o amigo joga exatamente o mesmo turno.
 */
export interface WeatherInfluence {
  condition: WeatherCondition;
  hot: boolean;
}

export interface SessionConfig {
  mode: GameMode;
  seed: string;
  /** Data (AAAA-MM-DD) do desafio diário, quando aplicável. */
  dateKey: string | null;
  difficulty: DifficultyId;
  weather: WeatherContext;
  /** Null no desafio diário: lá o clima é só ambientação (sequência fixa). */
  influence: WeatherInfluence | null;
}

export type CarryItem =
  | { kind: 'product'; category: ProductCategory; misplaced?: boolean }
  | { kind: 'mop' }
  | { kind: 'keys' }
  | { kind: 'mystery' };

export interface ObjectiveView {
  id: string;
  label: string;
  detail?: string;
  done: boolean;
  progress: number;
  target: number;
  mandatory: boolean;
  locked?: boolean;
}

/** "Próximo passo" para vencer, sempre visível no HUD (heurísticas 1 e 10). */
export interface NextStepView {
  stage: 'tasks' | 'keys' | 'thermostat' | 'backDoor' | 'frontDoor';
  /** Frase completa (computador). */
  title: string;
  /** Versão curta para telas pequenas. */
  short: string;
  detail?: string;
}

export interface ActiveEventView {
  key: string;
  title: string;
  hint: string;
  urgent: boolean;
  threat?: boolean;
}

export interface HudSnapshot {
  clock: string;
  progress: number;
  secondsLeft: number;
  chaos: number;
  chaosTier: ChaosTier;
  objectives: ObjectiveView[];
  carrying: string | null;
  activeEvents: ActiveEventView[];
  customersWaiting: number;
  score: number;
  lightsOut: boolean;
  closingUnlocked: boolean;
  nextStep: NextStepView;
  forgivesLeft: number;
}

export interface PromptView {
  label: string;
  /** Texto curto exibido no botão de toque. */
  short: string;
  enabled: boolean;
  reason?: string;
}

export type ToastTone = 'info' | 'good' | 'bad' | 'scare' | 'event';

export interface ToastMessage {
  id: number;
  text: string;
  tone: ToastTone;
  /** Lido imediatamente por leitores de tela (assertive). */
  urgent?: boolean;
}

export interface EventLogEntry {
  id: string;
  emoji: string;
  title: string;
  at: string;
  resolved: boolean;
}

export interface RunStats {
  customersServed: number;
  customersLost: number;
  perfectChange: number;
  tasksCompleted: number;
  tasksTotal: number;
  spillsCleaned: number;
  /** Sujeiras que ficaram no chão no fim do turno. */
  spillsLeft: number;
  restocksDone: number;
  stockChecksDone: number;
  eventsTriggered: number;
  eventsResolved: number;
  blackoutsSurvived: number;
  mistakes: number;
  capturesForgiven: number;
  peakChaos: number;
  secondsAtMaxTier: number;
  facelessHelped: boolean;
  phoneAnswered: number;
  maxWaitSeconds: number;
}

export interface RunResult {
  outcome: Outcome;
  capturedBy: ThreatId | null;
  mode: GameMode;
  seed: string;
  dateKey: string | null;
  difficulty: DifficultyId;
  score: number;
  scoreBreakdown: { label: string; value: number }[];
  rating: { id: string; title: string; blurb: string };
  survivedSeconds: number;
  shiftSeconds: number;
  clockAtEnd: string;
  stats: RunStats;
  events: EventLogEntry[];
  weather: WeatherContext;
  influence: WeatherInfluence | null;
  lossExplanation: string | null;
  tips: string[];
  unlockedAchievements: string[];
  finishedAt: number;
}
