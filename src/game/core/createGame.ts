import Phaser from 'phaser';
import { BootScene } from '../scenes/BootScene';
import { ShiftScene, type ShiftSceneData } from '../scenes/ShiftScene';

/** Cria a instância do Phaser dentro de um elemento do React. */
export function createGame(parent: HTMLElement, data: ShiftSceneData): Phaser.Game {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    backgroundColor: '#07030f',
    pixelArt: true,
    roundPixels: true,
    banner: false,
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: Math.max(320, parent.clientWidth),
      height: Math.max(240, parent.clientHeight),
    },
    physics: { default: 'arcade', arcade: { debug: false } },
    input: { keyboard: true, gamepad: false, touch: true },
    // O áudio é sintetizado pelo nosso AudioService (Web Audio API).
    audio: { noAudio: true },
    render: { antialias: false },
  });
  game.scene.add('boot', BootScene, true, data);
  game.scene.add('shift', ShiftScene, false);
  return game;
}
