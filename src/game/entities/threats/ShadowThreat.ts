import Phaser from 'phaser';
import { TILE } from '../../maps/storeMap';
import { toCell, type Cell } from '../../systems/pathfinding';
import { Threat, isFreePixel, type ThreatContext } from './Threat';

/**
 * A Sombra do apagão.
 * COMPORTAMENTO: só existe durante o apagão. Caça pelo SOM: segue os passos
 * do jogador (andar devagar/agachado faz menos barulho). Odeia luz: se a
 * lanterna aponta para ela, recua. Contra-ataque: religar a energia.
 */
export class ShadowThreat extends Threat {
  readonly id = 'shadow' as const;
  private lastHeard: Cell | null = null;
  private flicker = 0;
  private wanderIn = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, scene.add.image(x, y, 'shadow').setAlpha(0));
    scene.tweens.add({ targets: this.sprite, alpha: 0.92, duration: 1200 });
  }

  update(ctx: ThreatContext): void {
    this.flicker += ctx.dt * 12;
    this.sprite.setDepth(10 + this.sprite.y / 1000);
    const dx = ctx.player.x - this.x;
    const dy = ctx.player.y - this.y;
    const d = Math.hypot(dx, dy);

    if (d < TILE * 7 && ctx.isObserved(this.x, this.y)) {
      // Iluminada: recua, tremendo.
      this.sprite.setScale(1 + Math.sin(this.flicker) * 0.06);
      const k = (55 * ctx.dt) / Math.max(1, d);
      this.walker.clear();
      this.walker.nudge(-dx * k, -dy * k, isFreePixel);
      return;
    }
    this.sprite.setScale(1);

    // Ouve passos normais em até 12 tiles; passos furtivos só de perto.
    const hearing = ctx.player.sneaking ? TILE * 3.5 : TILE * 12;
    if (ctx.player.moving && d < hearing) this.lastHeard = toCell(ctx.player.x, ctx.player.y);
    if (d < TILE * 2.5) this.lastHeard = toCell(ctx.player.x, ctx.player.y);

    if (this.lastHeard) {
      this.chase(this.lastHeard, 100 * ctx.speedMult, ctx.dt, 0.5);
      if (this.walker.arrived) this.lastHeard = null;
    } else {
      this.wanderIn -= ctx.dt;
      if (this.wanderIn <= 0 || this.walker.arrived) {
        const c = this.cell;
        this.walker.setTarget({ col: c.col + ctx.rng.int(-5, 5), row: c.row + ctx.rng.int(-5, 5) });
        this.wanderIn = 2.5;
      }
      this.walker.step(50 * ctx.speedMult, ctx.dt);
    }
  }
}
