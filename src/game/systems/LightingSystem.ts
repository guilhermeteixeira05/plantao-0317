import Phaser from 'phaser';
import { WORLD_H, WORLD_W } from '../maps/storeMap';

export interface LightSource {
  x: number;
  y: number;
  radius: number;
  intensity: number;
}

export interface LightState {
  /** Opacidade da escuridão (0 = tudo claro, 1 = breu). */
  darkness: number;
  lights: LightSource[];
  flashlight: { x: number; y: number; angle: number; intensity: number };
}

/**
 * Iluminação por "camada de escuridão": uma RenderTexture cobre o mundo e as
 * fontes de luz são APAGADAS dela com pincéis em gradiente. Funciona em
 * WebGL e Canvas, sem mapas normais.
 */
export class LightingSystem {
  private readonly rt: Phaser.GameObjects.RenderTexture;
  private readonly brush: Phaser.GameObjects.Image;
  private readonly cone: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene) {
    this.rt = scene.add.renderTexture(0, 0, WORLD_W, WORLD_H).setOrigin(0).setDepth(900);
    this.brush = scene.make.image({ key: 'light', add: false }, false).setPosition(0, 0);
    this.cone = scene.make.image({ key: 'cone', add: false }, false).setOrigin(0, 0.5).setPosition(0, 0);
  }

  render(state: LightState): void {
    const rt = this.rt;
    rt.clear();
    rt.fill(0x070312, state.darkness);
    for (const l of state.lights) {
      if (l.intensity <= 0.01) continue;
      this.brush.setScale(l.radius / 128).setAlpha(Math.min(1, l.intensity));
      rt.erase(this.brush, l.x, l.y);
    }
    const f = state.flashlight;
    if (f.intensity > 0.01) {
      this.cone.setRotation(f.angle).setAlpha(f.intensity);
      rt.erase(this.cone, f.x, f.y);
    }
  }

  destroy(): void {
    this.rt.destroy();
    this.brush.destroy();
    this.cone.destroy();
  }
}
