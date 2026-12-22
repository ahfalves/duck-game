import Phaser from 'phaser';
import { WORLD } from './sim/config';
import { PlayScene } from './game/PlayScene';

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: WORLD.width,
  height: WORLD.height,
  backgroundColor: '#2b1d3a',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 3 },
  scene: PlayScene,
});
