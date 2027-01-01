/** One Sky Goblin: flapping ears, dangling legs and a stolen hat. */
import type Phaser from 'phaser';
import { NEST, WORLD } from '../sim/config';
import type { Goblin, GoblinKind } from '../sim/run';
import { HAT_COUNT, type Mood } from '../art/goblins';
import { picture, UNIT } from '../art/paint';
import { DEPTH, ease } from './stage';

type Image = Phaser.GameObjects.Image;
/** Small differences in skin, so that a crowd is not made of copies. */
const SKINS = [0xffffff, 0xfff0b8, 0xd4f4e4, 0xffe2d0];
/** Each kind is told apart by its size, skin and headgear. */
const LOOKS: Record<GoblinKind, { size: number; skin?: number; hat?: string }> = {
  regular: { size: 1 },
  swift: { size: 0.8, skin: 0x9fe4ff, hat: 'goblin-band' },
  armored: { size: 1.22, skin: 0xc4c9a8, hat: 'goblin-pot' },
  boss: { size: 2.5, skin: 0xffae8c, hat: 'goblin-crown' },
};

export class GoblinRig {
  readonly root: Phaser.GameObjects.Container;
  private ears: Image[];
  private arms: Image[];
  private legs: Image[];
  private head: Phaser.GameObjects.Container;
  private face: Image;
  private beat = Math.random() * 6;
  readonly hat: Image;
  readonly size: number;

  constructor(scene: Phaser.Scene, id: number, kind: GoblinKind = 'regular') {
    const look = LOOKS[kind];
    const skin = look.skin ?? SKINS[id % SKINS.length];
    this.size = look.size;
    this.ears = [picture(scene, 'goblin-ear', -12, -4).setFlipX(true), picture(scene, 'goblin-ear', 12, -4)];
    this.ears[0].setOrigin(1 - this.ears[1].originX, this.ears[1].originY);
    this.legs = [picture(scene, 'goblin-leg', -4, 15).setFlipX(true), picture(scene, 'goblin-leg', 4, 15)];
    this.legs[0].setOrigin(1 - this.legs[1].originX, this.legs[1].originY);
    this.arms = [picture(scene, 'goblin-arm', -7, 8), picture(scene, 'goblin-arm', 7, 8)];
    this.face = picture(scene, 'goblin-sly');
    for (const part of [...this.ears, ...this.legs, ...this.arms, this.face]) part.setTint(skin);
    this.hat = picture(scene, look.hat ?? `goblin-hat${(id * 7) % HAT_COUNT}`, 0, -10);
    this.head = scene.add.container(0, 0, [...this.ears, this.face, this.hat]);
    this.root = scene.add.container(0, 0, [...this.legs, picture(scene, 'goblin-body', 0, 9), ...this.arms, this.head]).setScale(look.size);
  }

  pose(mood: Mood, { hugging = 0, reaching = 0, pace = 1 }, time: number) {
    const t = time / 1000 + this.beat;
    const flap = Math.sin(t * 13 * pace);
    this.face.setTexture(`goblin-${mood}`);
    this.ears.forEach((ear, i) => {
      const side = i ? 1 : -1;
      ear.setRotation(side * (flap * 0.55 - 0.1)).setScale(UNIT, UNIT * (1 - Math.max(0, flap) * 0.25));
    });
    this.head.setPosition(0, -flap * 1.1).setRotation(Math.sin(t * 2.1) * 0.09);
    this.legs.forEach((leg, i) => leg.setRotation(Math.sin(t * 5 + i * 2) * 0.35));
    this.arms.forEach((arm, i) => {
      const side = i ? 1 : -1;
      const idle = -side * (0.5 + Math.sin(t * 4 + i) * 0.2);
      const grab = side * Math.sin(t * 16 + i * 2) * 0.35;
      arm.setRotation(hugging ? side * 0.55 : idle * (1 - reaching) + grab * reaching);
    });
    return flap;
  }
}

export class GoblinView {
  readonly rig: GoblinRig;
  private shadow: Image;
  private halo: Image;
  private alert: Image;
  private lean = 0;
  private lastX: number;
  x: number;
  y: number;
  private hits: number;
  private flinch = 0;

  constructor(scene: Phaser.Scene, readonly goblin: Goblin) {
    this.hits = goblin.hits;
    this.x = this.lastX = goblin.x;
    this.y = goblin.y;
    this.shadow = picture(scene, 'shadow').setDepth(DEPTH.shadow);
    this.halo = picture(scene, 'glow').setDepth(DEPTH.goblins - 1).setBlendMode('ADD').setVisible(false);
    this.rig = new GoblinRig(scene, goblin.id, goblin.kind);
    this.alert = picture(scene, 'alert').setDepth(DEPTH.goblins + 90).setVisible(false);
  }

  /** Returns true when it has just taken a hit. */
  update(time: number, dt: number) {
    const { x, y, egg, kind, hits } = this.goblin;
    const struck = hits < this.hits;
    this.hits = hits;
    this.flinch = struck ? 1 : ease(this.flinch, 0, 12, dt);
    const { size, hat } = this.rig;
    // An Armored Goblin loses its pot before the last hit.
    if (kind === 'armored') hat.setVisible(hits > 1);
    this.x = x;
    this.y = y;
    if (dt > 0) this.lean = ease(this.lean, Math.max(-0.35, Math.min(0.35, ((x - this.lastX) / dt) * 0.006)), 6, dt);
    this.lastX = x;
    const close = Math.max(0, 1 - Math.hypot(x - NEST.x, y - NEST.y) / 90);
    const flap = this.rig.pose(this.flinch > 0.3 ? 'oof' : egg ? 'glee' : 'sly', { hugging: egg ? 1 : 0, reaching: close, pace: egg ? 1.7 : 1 }, time);
    this.rig.root.setScale(size * (1 + this.flinch * 0.12), size * (1 - this.flinch * 0.1)).setPosition(x, y - flap * 1.6).setRotation(this.lean).setDepth(DEPTH.goblins + y / 10);

    // The shadow on the grass tells how near the ground it is.
    const near = Math.max(0, Math.min(1, (y - 330) / 140));
    this.shadow.setPosition(x, Math.max(y + 24, WORLD.groundTop + 14)).setScale(UNIT * (0.45 + near * 0.35) * size).setAlpha(near * 0.6);

    const pulse = Math.sin(time / 90);
    this.halo.setVisible(!!egg).setPosition(x, y + 12).setScale(UNIT * (1.35 + pulse * 0.15));
    this.alert.setVisible(!!egg).setPosition(x + 25, Math.max(30, y - 13)).setScale(UNIT * (1 + pulse * 0.1));
    return struck;
  }

  /** Hands the body over for its fall, and clears the rest. */
  release() {
    this.shadow.destroy();
    this.halo.destroy();
    this.alert.destroy();
    return this.rig;
  }

  destroy() {
    this.release().root.destroy();
  }
}
