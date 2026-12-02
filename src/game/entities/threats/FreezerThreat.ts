import Phaser from 'phaser';
import { TILE } from '../../maps/storeMap';
import { toCell, type Cell } from '../../systems/pathfinding';
import { Threat, type ThreatContext } from './Threat';

/**
 * Friozinho, a coisa do freezer.
 * COMPORTAMENTO: sai de uma geladeira deixada aberta. Persegue quando vê o
 * jogador (ou está muito perto), senão vagueia. Deixa GELO no chão
 * (escorregadio). Contra-ataque: fechar a geladeira de onde ele saiu.
 */
export class FreezerThreat extends Threat {
  readonly id = 'freezer' as const;
  private wanderIn = 0;
  private iceIn = 1.5;
  private bob = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    readonly fridgeIndex: number,
    private readonly onIce: (col: number, row: number) => void,
  ) {
    super(scene, scene.add.image(x, y, 'freezer'));
    this.sprite.setScale(0.2);
    scene.tweens.add({ targets: this.sprite, scale: 1, duration: 700, ease: 'Back.Out' });
  }

  update(ctx: ThreatContext): void {
    this.bob += ctx.dt * 6;
    this.sprite.setDepth(10 + this.sprite.y / 1000);
    (this.sprite as Phaser.GameObjects.Image).setAngle(Math.sin(this.bob) * 6);
    const d = Math.hypot(ctx.player.x - this.x, ctx.player.y - this.y);
    const sees = d < TILE * 3 || (d < TILE * 7 && ctx.hasLineOfSight(this.x, this.y));
    if (sees) {
      this.chase(toCell(ctx.player.x, ctx.player.y), 80 * ctx.speedMult, ctx.dt, 0.45);
    } else {
      this.wanderIn -= ctx.dt;
      if (this.wanderIn <= 0 || this.walker.arrived) {
        const c = this.cell;
        const target: Cell = { col: c.col + ctx.rng.int(-4, 4), row: c.row + ctx.rng.int(-4, 4) };
        this.walker.setTarget(target);
        this.wanderIn = 3;
      }
      this.walker.step(42 * ctx.speedMult, ctx.dt);
    }
    this.iceIn -= ctx.dt;
    if (this.iceIn <= 0) {
      this.iceIn = 2.2;
      const c = this.cell;
      this.onIce(c.col, c.row);
    }
  }
}
