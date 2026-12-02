import Phaser from 'phaser';
import { TILE } from '../maps/storeMap';
import { findPath, toCell, type Cell } from '../systems/pathfinding';

/**
 * Movimento por caminho na grade (BFS). Usado por clientes e ameaças —
 * eles não precisam de física, só seguem waypoints entre centros de tiles.
 */
export class Walker {
  path: Cell[] = [];
  private index = 0;

  constructor(public readonly obj: Phaser.GameObjects.Components.Transform) {}

  get cell(): Cell {
    return toCell(this.obj.x, this.obj.y);
  }

  setTarget(target: Cell): boolean {
    const p = findPath(this.cell, target);
    if (!p) return false;
    this.path = p;
    this.index = p.length > 1 ? 1 : 0;
    return true;
  }

  get arrived(): boolean {
    return this.index >= this.path.length;
  }

  /** Move em direção ao próximo waypoint. Retorna o vetor de movimento. */
  step(speed: number, dt: number): { dx: number; dy: number } {
    if (this.arrived) return { dx: 0, dy: 0 };
    const wp = this.path[this.index];
    const tx = wp.col * TILE + TILE / 2;
    const ty = wp.row * TILE + TILE / 2;
    const dx = tx - this.obj.x;
    const dy = ty - this.obj.y;
    const d = Math.hypot(dx, dy);
    const move = speed * dt;
    if (d <= move) {
      this.obj.x = tx;
      this.obj.y = ty;
      this.index++;
    } else {
      this.obj.x += (dx / d) * move;
      this.obj.y += (dy / d) * move;
    }
    return { dx, dy };
  }

  /** Move diretamente (sem caminho) — usado para recuar da lanterna. */
  nudge(dx: number, dy: number, isFree: (x: number, y: number) => boolean): void {
    const nx = this.obj.x + dx;
    const ny = this.obj.y + dy;
    if (isFree(nx, this.obj.y)) this.obj.x = nx;
    if (isFree(this.obj.x, ny)) this.obj.y = ny;
  }

  clear(): void {
    this.path = [];
    this.index = 0;
  }
}

/** Escolhe o quadro de animação de caminhada a partir do vetor de movimento. */
export function walkAnim(sprite: Phaser.GameObjects.Sprite, key: string, dx: number, dy: number): void {
  if (dx === 0 && dy === 0) {
    sprite.anims.stop();
    return;
  }
  let dir = 'down';
  if (Math.abs(dx) > Math.abs(dy)) {
    dir = 'side';
    sprite.setFlipX(dx < 0);
  } else {
    dir = dy < 0 ? 'up' : 'down';
    sprite.setFlipX(false);
  }
  sprite.anims.play(`${key}-walk-${dir}`, true);
}
