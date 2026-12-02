import type { ProductCategory } from '../../types/game';
import type { ChangePuzzle } from './changeMaking';
import type { FefoItem } from './fefo';
import type { MopGrid } from './mopGrid';
import type { StockPuzzle } from './stockCheck';
import type { Fridge } from './closing';

export interface DecisionOption {
  id: string;
  label: string;
  description?: string;
}

export interface DecisionDialog {
  id: string;
  title: string;
  speaker: string;
  text: string;
  options: DecisionOption[];
}

/** Pedido de minigame enviado pelo motor (Phaser) para a interface (React). */
export type MinigameRequest =
  | { type: 'change'; customerName: string; line: string; puzzle: ChangePuzzle; reversed?: boolean; showChange?: boolean }
  | { type: 'fefo'; category: ProductCategory; items: FefoItem[] }
  | { type: 'mop'; grid: MopGrid; spillLabel: string }
  | { type: 'lightsOut'; board: boolean[] }
  | { type: 'stock'; puzzle: StockPuzzle; impossible?: string }
  | { type: 'thermostat'; fridges: Fridge[] }
  | { type: 'padlock'; code: number[]; start: number[] }
  | { type: 'cardMachine'; sequence: string[] }
  | { type: 'decision'; dialog: DecisionDialog };

export type MinigameType = MinigameRequest['type'];

export interface MinigameResult {
  type: MinigameType;
  success: boolean;
  /** Jogador fechou o minigame sem concluir (pode tentar de novo). */
  cancelled?: boolean;
  mistakes: number;
  perfect?: boolean;
  choice?: string;
  /** Minigame da conferência: o jogador abriu a caixa estranha. */
  openedWeird?: boolean;
}
