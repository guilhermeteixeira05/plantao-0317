import Phaser from 'phaser';
import type { CustomerPlan } from '../core/shiftPlan';
import { tileCenter, type QUEUE_SPOTS } from '../maps/storeMap';
import type { Cell } from '../systems/pathfinding';
import { Walker, walkAnim } from './Walker';

export type CustomerState = 'walking' | 'waiting' | 'leaving' | 'gone';

/** Cliente: entra, vai para a fila do caixa, espera (paciência) e sai. */
export class Customer {
  readonly sprite: Phaser.GameObjects.Sprite;
  readonly walker: Walker;
  private readonly bar: Phaser.GameObjects.Graphics;
  private readonly alert: Phaser.GameObjects.Image;
  state: CustomerState = 'walking';
  waited = 0;
  queueIndex = -1;
  angry = false;
  voucherDone = false;
  private onArrive: (() => void) | null = null;

  constructor(
    scene: Phaser.Scene,
    readonly plan: CustomerPlan,
    readonly patience: number,
    readonly textureKey: string,
    spawn: Cell,
  ) {
    const p = tileCenter(spawn.col, spawn.row);
    this.sprite = scene.add.sprite(p.x, p.y, textureKey, 'up0');
    this.walker = new Walker(this.sprite);
    this.bar = scene.add.graphics().setDepth(950);
    this.alert = scene.add.image(p.x, p.y - 26, 'alert').setDepth(951).setVisible(false);
    if (plan.kind === 'whisper') this.sprite.setAlpha(0.85);
  }

  /** Fração da paciência já usada (0..1). */
  get patienceUsed(): number {
    return Math.min(1, this.waited / this.patience);
  }

  goTo(cell: Cell, onArrive?: () => void): void {
    this.walker.setTarget(cell);
    this.onArrive = onArrive ?? null;
  }

  moveToQueue(index: number, spots: typeof QUEUE_SPOTS): void {
    this.queueIndex = index;
    const spot = spots[Math.min(index, spots.length - 1)];
    this.state = this.state === 'waiting' ? 'waiting' : 'walking';
    this.goTo(spot, () => {
      this.state = 'waiting';
      this.sprite.setFrame('up0');
    });
  }

  leave(exit: Cell, angry: boolean): void {
    this.state = 'leaving';
    this.angry = angry;
    this.queueIndex = -1;
    this.goTo(exit, () => {
      this.state = 'gone';
    });
  }

  update(dt: number): void {
    if (this.state === 'gone') return;
    const speed = this.state === 'leaving' ? (this.angry ? 110 : 80) : 75;
    const { dx, dy } = this.walker.step(speed, dt);
    if (!this.walker.arrived) walkAnim(this.sprite, this.textureKey, dx, dy);
    else {
      this.sprite.anims.stop();
      if (this.onArrive) {
        const cb = this.onArrive;
        this.onArrive = null;
        cb();
      }
    }
    if (this.state === 'waiting' || (this.state === 'walking' && this.queueIndex >= 0)) this.waited += dt;
    this.sprite.setDepth(10 + this.sprite.y / 1000);
    this.drawBar();
  }

  private drawBar(): void {
    this.bar.clear();
    const show = this.state === 'waiting' || (this.state === 'walking' && this.queueIndex >= 0);
    this.alert.setVisible(show && this.patienceUsed > 0.7);
    this.alert.setPosition(this.sprite.x + 14, this.sprite.y - 26);
    if (!show) return;
    const left = 1 - this.patienceUsed;
    const x = this.sprite.x - 14;
    const y = this.sprite.y - 24;
    this.bar.fillStyle(0x0b0614, 0.9).fillRect(x - 1, y - 1, 30, 6);
    const color = left > 0.5 ? 0x39ff88 : left > 0.25 ? 0xffd23f : 0xff3d81;
    this.bar.fillStyle(color, 1).fillRect(x, y, Math.max(1, 28 * left), 4);
  }

  destroy(): void {
    this.sprite.destroy();
    this.bar.destroy();
    this.alert.destroy();
  }
}
