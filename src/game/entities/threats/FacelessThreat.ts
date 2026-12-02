import Phaser from 'phaser';
import { TILE, tileCenter } from '../../maps/storeMap';
import { toCell } from '../../systems/pathfinding';
import { walkAnim } from '../Walker';
import { Threat, type ThreatContext } from './Threat';

/**
 * O Freguês Sem Rosto.
 * COMPORTAMENTO: começa PASSIVO, parado ao lado do caixa com um pedido
 * impossível (decisão do jogador). Se for negado/ignorado vira PERSEGUIDOR:
 * anda devagar até o jogador e, quando fica longe, "pula" para um ponto
 * escuro fora da visão. Contra-ataque: entregar o produto impossível
 * (achado na mesa de conferência) no caixa.
 */
export class FacelessThreat extends Threat {
  readonly id = 'faceless' as const;
  hostile = false;
  private blinkIn = 6;

  constructor(scene: Phaser.Scene, col: number, row: number) {
    const p = tileCenter(col, row);
    super(scene, scene.add.sprite(p.x, p.y, 'faceless', 'up0').setAlpha(0));
    scene.tweens.add({ targets: this.sprite, alpha: 1, duration: 900 });
    this.dangerous = false;
  }

  turnHostile(): void {
    this.hostile = true;
    this.dangerous = true;
    this.blinkIn = 3;
  }

  update(ctx: ThreatContext): void {
    const sprite = this.sprite as Phaser.GameObjects.Sprite;
    sprite.setDepth(10 + sprite.y / 1000);
    if (!this.hostile) {
      sprite.setFrame('up0');
      return;
    }
    const d = Math.hypot(ctx.player.x - this.x, ctx.player.y - this.y);
    this.blinkIn -= ctx.dt;
    if (this.blinkIn <= 0) {
      this.blinkIn = 6;
      if (d > TILE * 5 && !ctx.isObserved(this.x, this.y)) {
        const cell = ctx.hiddenCellNear(3, 5);
        if (cell) {
          const p = tileCenter(cell.col, cell.row);
          sprite.setPosition(p.x, p.y);
          sprite.setAlpha(0.2);
          this.scene.tweens.add({ targets: sprite, alpha: 1, duration: 500 });
          this.walker.clear();
        }
      }
    }
    const { dx, dy } = this.chase(toCell(ctx.player.x, ctx.player.y), 60 * ctx.speedMult, ctx.dt, 0.5);
    walkAnim(sprite, 'faceless', dx, dy);
  }
}
