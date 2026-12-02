import Phaser from 'phaser';
import type { ThreatId } from '../../../types/game';
import type { Rng } from '../../../utils/rng';
import { TILE, isWalkable } from '../../maps/storeMap';
import { toCell, type Cell } from '../../systems/pathfinding';
import { Walker } from '../Walker';

/** O que uma ameaça pode saber/consultar sobre o mundo a cada quadro. */
export interface ThreatContext {
  dt: number;
  player: { x: number; y: number; facing: number; moving: boolean; sneaking: boolean };
  /** O jogador está olhando para este ponto (cone da lanterna + linha de visão)? */
  isObserved(x: number, y: number): boolean;
  hasLineOfSight(x: number, y: number): boolean;
  /** Célula livre aleatória entre min e max tiles do jogador, fora da visão dele. */
  hiddenCellNear(minTiles: number, maxTiles: number): Cell | null;
  speedMult: number;
  rng: Rng;
}

export const isFreePixel = (x: number, y: number) => isWalkable(Math.floor(x / TILE), Math.floor(y / TILE));

/**
 * Base das ameaças. Cada ameaça tem um comportamento PRÓPRIO
 * (ver subclasses) — não são só sustos visuais.
 */
export abstract class Threat {
  abstract readonly id: ThreatId;
  readonly walker: Walker;
  protected repathIn = 0;
  /** Ameaças "dormentes" não capturam (ex.: boneco murcho). */
  dangerous = true;

  constructor(
    protected readonly scene: Phaser.Scene,
    readonly sprite: Phaser.GameObjects.Image | Phaser.GameObjects.Sprite,
  ) {
    this.walker = new Walker(sprite);
    sprite.setDepth(10 + sprite.y / 1000);
  }

  get x(): number {
    return this.sprite.x;
  }
  get y(): number {
    return this.sprite.y;
  }
  get cell(): Cell {
    return toCell(this.sprite.x, this.sprite.y);
  }

  /** Recalcula o caminho até o alvo de tempos em tempos (não a cada quadro). */
  protected chase(target: Cell, speed: number, dt: number, every = 0.5): { dx: number; dy: number } {
    this.repathIn -= dt;
    if (this.repathIn <= 0 || this.walker.arrived) {
      this.walker.setTarget(target);
      this.repathIn = every;
    }
    return this.walker.step(speed, dt);
  }

  abstract update(ctx: ThreatContext): void;

  destroy(): void {
    this.sprite.destroy();
  }
}
