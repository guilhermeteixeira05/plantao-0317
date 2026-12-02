import Phaser from 'phaser';
import { audio } from '../../../services/audioService';
import { MASCOT_HOME, tileCenter } from '../../maps/storeMap';
import { toCell } from '../../systems/pathfinding';
import { Threat, type ThreatContext } from './Threat';

/**
 * Seu Biruta, o boneco de posto inflável.
 * COMPORTAMENTO: só se move quando NÃO está sendo observado. Se o jogador
 * olha para ele (lanterna + linha de visão), congela. Contra-ataque:
 * desligar o soprador perto da entrada (ele murcha).
 */
export class MascotThreat extends Threat {
  readonly id = 'mascot' as const;
  awake = false;
  deflated = false;
  private wobble = 0;
  private reinflateIn = 0;
  private squeakIn = 0;
  /** Velocidade base (px/s). Mesmo no pior caso (Impossível + caos máximo ≈ 149) fica abaixo do jogador (150). */
  static readonly BASE_SPEED = 100;

  constructor(scene: Phaser.Scene) {
    const p = tileCenter(MASCOT_HOME.col, MASCOT_HOME.row);
    super(scene, scene.add.image(p.x, p.y - 8, 'mascot').setOrigin(0.5, 0.75));
    this.dangerous = false;
  }

  wake(): void {
    if (this.deflated) return;
    this.awake = true;
    this.dangerous = true;
  }

  /** Volta a dormir (fim do evento). */
  sleep(): void {
    this.awake = false;
    this.dangerous = false;
    this.walker.clear();
  }

  deflate(): void {
    this.deflated = true;
    this.sleep();
    (this.sprite as Phaser.GameObjects.Image).setTexture('mascot_flat');
    this.sprite.setRotation(0);
    this.reinflateIn = 12;
  }

  update(ctx: ThreatContext): void {
    this.sprite.setDepth(10 + this.sprite.y / 1000);
    if (this.deflated) {
      this.reinflateIn -= ctx.dt;
      // Reinfla em casa quando ninguém está vendo.
      if (this.reinflateIn <= 0 && !ctx.isObserved(this.x, this.y)) {
        this.deflated = false;
        (this.sprite as Phaser.GameObjects.Image).setTexture('mascot');
        const home = tileCenter(MASCOT_HOME.col, MASCOT_HOME.row);
        this.sprite.setPosition(home.x, home.y - 8);
      }
      return;
    }
    this.wobble += ctx.dt * (this.awake ? 9 : 2.2);
    if (!this.awake) {
      this.sprite.setRotation(Math.sin(this.wobble) * 0.08);
      return;
    }
    if (ctx.isObserved(this.x, this.y)) {
      // Congelado — mas treme de leve, para o jogador perceber que está "vivo".
      this.sprite.setRotation(Math.sin(this.wobble * 3) * 0.02);
      return;
    }
    this.sprite.setRotation(Math.sin(this.wobble) * 0.25);
    this.chase(toCell(ctx.player.x, ctx.player.y), MascotThreat.BASE_SPEED * ctx.speedMult, ctx.dt, 0.4);
    // Aviso sonoro justo: dá para OUVIR o boneco se aproximando pelas costas.
    this.squeakIn -= ctx.dt;
    if (this.squeakIn <= 0) {
      this.squeakIn = 1.2;
      audio.play('squeak');
    }
  }

  /** Quando o evento acaba sem o jogador desligar o soprador, ele volta escondido para casa. */
  returnHomeIfHidden(ctx: ThreatContext): boolean {
    if (ctx.isObserved(this.x, this.y)) return false;
    const home = tileCenter(MASCOT_HOME.col, MASCOT_HOME.row);
    this.sprite.setPosition(home.x, home.y - 8);
    this.sprite.setRotation(0);
    return true;
  }
}
