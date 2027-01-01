import Phaser from 'phaser';
import { WORLD } from './sim/config';
import { RES } from './art/paint';
import { PlayScene } from './game/PlayScene';
import { visibleField } from './view/screen';

const field = visibleField();

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: (field.right - field.left) * RES,
  height: WORLD.height * RES,
  backgroundColor: '#231a4a',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 3 },
  scene: PlayScene,
});
