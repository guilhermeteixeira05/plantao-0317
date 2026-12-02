import type { HudSnapshot, PromptView, RunResult, ToastMessage } from '../../types/game';
import type { Settings } from '../../types/settings';
import type { MinigameRequest, MinigameResult } from '../minigames/types';

type Handler<T> = (payload: T) => void;

/** Emissor de eventos tipado e minúsculo (sem dependências). */
export class Emitter<Events extends Record<string, unknown>> {
  private handlers = new Map<keyof Events, Set<Handler<never>>>();

  on<K extends keyof Events>(key: K, handler: Handler<Events[K]>): () => void {
    let set = this.handlers.get(key);
    if (!set) {
      set = new Set();
      this.handlers.set(key, set);
    }
    set.add(handler as Handler<never>);
    return () => set!.delete(handler as Handler<never>);
  }

  emit<K extends keyof Events>(key: K, payload: Events[K]): void {
    this.handlers.get(key)?.forEach((h) => (h as Handler<Events[K]>)(payload));
  }

  clear(): void {
    this.handlers.clear();
  }
}

/** Mensagens do jogo → interface. */
export interface GameToUi extends Record<string, unknown> {
  hud: HudSnapshot;
  prompt: PromptView | null;
  toast: Omit<ToastMessage, 'id'>;
  minigame: MinigameRequest;
  gameover: RunResult;
  boot: number;
  ready: undefined;
  scare: { intensity: number };
  zone: string;
}

/** Comandos da interface → jogo. */
export interface UiToGame extends Record<string, unknown> {
  minigameResult: MinigameResult;
  pause: undefined;
  resume: undefined;
  interact: undefined;
  settings: Settings;
}

/** Estado de entrada compartilhado (teclado é lido no Phaser; toque escreve aqui). */
export interface VirtualInput {
  x: number;
  y: number;
  active: boolean;
}

/**
 * Ponte entre Phaser (canvas) e React (HTML acessível). Mantém os dois
 * mundos desacoplados: nenhum lado importa componentes do outro.
 */
export class GameBridge {
  readonly toUi = new Emitter<GameToUi>();
  readonly toGame = new Emitter<UiToGame>();
  readonly virtualInput: VirtualInput = { x: 0, y: 0, active: false };

  dispose(): void {
    this.toUi.clear();
    this.toGame.clear();
  }
}
