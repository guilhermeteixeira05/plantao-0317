import Phaser from 'phaser';
import type { CarryItem } from '../../types/game';

export const PLAYER_SPEED = 150;
export const SNEAK_SPEED = 85;

export interface MoveInput {
  x: number;
  y: number;
  sneak: boolean;
}

/** O plantonista: movimento livre (8 direções), lanterna, item na mão e chaveiro. */
export class Player {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  private readonly carryIcon: Phaser.GameObjects.Image;
  private readonly keysIcon: Phaser.GameObjects.Image;
  facing = Math.PI / 2;
  moving = false;
  sneaking = false;
  frozen = false;
  carry: CarryItem | null = null;
  hasKeys = false;
  private vx = 0;
  private vy = 0;
  private dir: 'down' | 'up' | 'side' = 'down';

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.sprite = scene.physics.add.sprite(x, y, 'player', 'down0');
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(16, 10);
    body.setOffset(8, 21);
    body.setCollideWorldBounds(true);
    this.carryIcon = scene.add.image(x, y - 22, 'item_mop').setVisible(false).setDepth(950);
    this.keysIcon = scene.add.image(x + 10, y + 4, 'keys').setScale(0.45).setVisible(false).setDepth(950);
  }

  get x(): number {
    return this.sprite.body ? (this.sprite.body as Phaser.Physics.Arcade.Body).center.x : this.sprite.x;
  }
  get y(): number {
    return this.sprite.body ? (this.sprite.body as Phaser.Physics.Arcade.Body).center.y : this.sprite.y;
  }

  /** traction: 1 = chão seco; perto de 0 = escorregadio (poça/gelo). */
  update(dt: number, input: MoveInput, traction: number): void {
    let ix = input.x;
    let iy = input.y;
    const len = Math.hypot(ix, iy);
    if (this.frozen || len < 0.15) {
      ix = 0;
      iy = 0;
    } else if (len > 1) {
      ix /= len;
      iy /= len;
    }
    this.sneaking = input.sneak || (len > 0.15 && len < 0.6);
    const speed = this.sneaking ? SNEAK_SPEED : PLAYER_SPEED;
    const tx = ix * speed;
    const ty = iy * speed;
    if (traction >= 1) {
      this.vx = tx;
      this.vy = ty;
    } else {
      const k = 1 - Math.pow(1 - traction, dt * 60);
      this.vx += (tx - this.vx) * k;
      this.vy += (ty - this.vy) * k;
    }
    this.sprite.setVelocity(this.vx, this.vy);
    this.moving = Math.hypot(this.vx, this.vy) > 12;

    if (ix !== 0 || iy !== 0) {
      this.facing = Math.atan2(iy, ix);
      if (Math.abs(ix) > Math.abs(iy) + 0.1) {
        this.dir = 'side';
        this.sprite.setFlipX(ix < 0);
      } else {
        this.dir = iy < 0 ? 'up' : 'down';
        this.sprite.setFlipX(false);
      }
    }
    if (this.moving) this.sprite.anims.play(`player-walk-${this.dir}`, true);
    else {
      this.sprite.anims.stop();
      this.sprite.setFrame(`${this.dir}0`);
    }
    this.sprite.setDepth(10 + this.sprite.y / 1000);
    this.carryIcon.setPosition(this.sprite.x, this.sprite.y - 24);
    this.keysIcon.setPosition(this.sprite.x + 11, this.sprite.y + 6);
  }

  stop(): void {
    this.vx = 0;
    this.vy = 0;
    this.sprite.setVelocity(0, 0);
  }

  setCarry(item: CarryItem | null): void {
    this.carry = item;
    if (!item) {
      this.carryIcon.setVisible(false);
      return;
    }
    const key = item.kind === 'product' ? `item_${item.category}` : item.kind === 'mop' ? 'item_mop' : 'item_mystery';
    this.carryIcon.setTexture(key).setVisible(item.kind !== 'keys');
  }

  setKeys(has: boolean): void {
    this.hasKeys = has;
    this.keysIcon.setVisible(has);
  }

  teleport(x: number, y: number): void {
    this.stop();
    this.sprite.setPosition(x, y);
  }
}
