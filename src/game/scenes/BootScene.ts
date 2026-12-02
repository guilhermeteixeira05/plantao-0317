import Phaser from 'phaser';
import { generateTextures } from '../assets/textureFactory';
import type { ShiftSceneData } from './ShiftScene';

/** Gera todas as texturas (pixel art procedural) e inicia o turno. */
export class BootScene extends Phaser.Scene {
  private data0!: ShiftSceneData;

  constructor() {
    super('boot');
  }

  init(data: ShiftSceneData): void {
    this.data0 = data;
  }

  create(): void {
    generateTextures(this, (p) => this.data0.bridge.toUi.emit('boot', p));
    this.scene.start('shift', this.data0);
  }
}
