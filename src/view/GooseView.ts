/** Poses the Golden Goose from what the Run says and how the goose moved since the last frame. */
import type Phaser from 'phaser';
import { WORLD } from '../sim/config';
import { airborne } from '../sim/goose';
import type { Run } from '../sim/run';
import { picture, UNIT } from '../art/paint';
import { DEPTH, ease } from './stage';

type Image = Phaser.GameObjects.Image;

export class GooseView {
  readonly root: Phaser.GameObjects.Container;
  private rig: Phaser.GameObjects.Container;
  private shadow: Image;
  private legs: Image[];
  private body: Image;
  private head: Image;
  private wing: Image;
  private open: Image[];
  private stars: Image[];
  private last = { x: 0, y: 0 };
  private vx = 0;
  private vy = 0;
  private facing = 1;
  private stride = 0;
  private air = 0;
  private kick = 0;
  private squash = 0;
  private aimTilt = 0;
  private wasAirborne = false;

  constructor(scene: Phaser.Scene, private onLand: (x: number, y: number) => void) {
    this.shadow = picture(scene, 'shadow').setDepth(DEPTH.shadow);
    const far = picture(scene, 'goose-open-wing', 3, -5).setTint(0xe0a860);
    const near = picture(scene, 'goose-open-wing', -1, -5);
    this.open = [far, near];
    this.legs = [picture(scene, 'goose-leg', 5, 13).setTint(0xd8b0a0), picture(scene, 'goose-leg', -3, 14)];
    this.body = picture(scene, 'goose-body');
    this.head = picture(scene, 'goose-calm', 13, -7);
    this.wing = picture(scene, 'goose-wing', 3, -4);
    this.rig = scene.add.container(0, 0, [far, ...this.legs, this.head, this.body, this.wing, near]);
    // The neck grows out of the body, so the breast is behind the kerchief.
    this.rig.moveAbove(this.head, this.body);
    this.stars = [0, 1, 2].map(() => picture(scene, 'star').setVisible(false));
    this.root = scene.add.container(0, 0, [this.rig, ...this.stars]);
  }

  reset(run: Run) {
    this.last = { ...run.goose };
    this.vx = this.vy = this.air = this.kick = this.squash = 0;
    this.wasAirborne = false;
  }

  /** A feather has just left in this direction. */
  shot(vx: number, vy: number) {
    this.kick = 1;
    if (Math.abs(vx) > 40) this.facing = Math.sign(vx);
    this.aimTilt = Math.atan2(vy, Math.abs(vx));
  }

  update(run: Run, time: number, dt: number) {
    const { x, y } = run.goose;
    if (dt > 0) {
      this.vx = ease(this.vx, (x - this.last.x) / dt, 14, dt);
      this.vy = ease(this.vy, (y - this.last.y) / dt, 14, dt);
    }
    this.last = { x, y };
    const speed = Math.hypot(this.vx, this.vy);
    const flying = airborne(run);
    const stunned = run.stun.left > 0;
    if (this.wasAirborne && !flying) {
      this.squash = 1;
      this.onLand(x, y + 22);
    }
    this.wasAirborne = flying;
    this.kick = ease(this.kick, 0, 9, dt);
    this.squash = ease(this.squash, 0, 8, dt);
    this.air = ease(this.air, flying ? 1 : 0, 12, dt);
    if (this.kick < 0.05 && Math.abs(this.vx) > 25) this.facing = Math.sign(this.vx);

    const t = time / 1000;
    const walking = flying || stunned ? 0 : Math.min(1, speed / 90);
    this.stride += speed * dt * 0.13;
    const waddle = Math.sin(this.stride) * walking;
    const breath = Math.sin(t * 2.6) * (1 - walking);
    const flap = Math.sin(t * 24);
    const lift = this.air * 9 + Math.abs(Math.cos(this.stride)) * 2.5 * walking;

    this.root.setPosition(x, y).setDepth(flying ? DEPTH.air : DEPTH.ground + y + 22);
    const lean = flying ? Math.max(-0.5, Math.min(0.5, (this.vy / 700) + Math.abs(this.vx) / 1500)) - 0.12 : 0;
    const tumble = stunned ? Math.sin(t * 9) * 0.13 : 0;
    this.rig.setPosition(0, -lift + this.squash * 3 - (flying ? flap * 1.6 : 0));
    this.rig.setRotation((waddle * 0.09 + lean + tumble) * this.facing);
    this.rig.setScale(this.facing * (1 + this.squash * 0.18 + this.kick * 0.03), 1 - this.squash * 0.2 + breath * 0.012);

    // Head: counters the waddle, looks where it shoots, throws itself forward on a shot
    const blinking = t % 3.4 < 0.12;
    this.head.setTexture(stunned ? 'goose-dizzy' : this.kick > 0.45 ? 'goose-honk' : blinking ? 'goose-blink' : 'goose-calm');
    const look = this.kick > 0.03 ? Math.max(-0.55, Math.min(0.3, this.aimTilt * 0.4)) : 0;
    const wobble = stunned ? Math.sin(t * 13) * 0.22 : 0;
    this.head.setRotation(ease(this.head.rotation, look, 16, dt) + wobble * 0.3 - waddle * 0.05);
    this.head.setPosition(13 + this.kick * 2 + Math.sin(this.stride * 2) * 1.6 * walking, -7 + breath * 0.7);

    const spread = this.air > 0.25;
    this.wing.setVisible(!spread).setRotation(this.kick * 0.75 + (stunned ? 0.3 : 0) + breath * 0.03);
    this.open.forEach((wing, i) => {
      const beat = 0.35 + 0.65 * Math.sin(t * 24 - i * 0.5);
      wing.setVisible(spread).setScale(UNIT, UNIT * this.air * beat * 1.05).setRotation(i ? -0.1 : 0.3);
    });
    this.legs.forEach((leg, i) => {
      const swing = Math.sin(this.stride + i * Math.PI) * 0.75 * walking;
      leg.setRotation(this.air > 0.3 ? 1.15 + flap * 0.06 : stunned ? (i ? 0.5 : -0.5) : swing);
    });
    this.root.setAlpha(run.stun.immune > 0 && !stunned && Math.sin(t * 40) > 0 ? 0.55 : 1);

    this.stars.forEach((star, i) => {
      const a = t * 6 + (i * Math.PI * 2) / 3;
      star.setVisible(stunned).setPosition(Math.cos(a) * 15 + this.facing * 22, -43 + Math.sin(a) * 5).setRotation(a);
    });

    const height = Math.max(0, WORLD.groundTop - y);
    this.shadow.setPosition(x, Math.max(y, WORLD.groundTop) + 23).setScale(UNIT * (1.05 - this.air * 0.25 - height / 900)).setAlpha(0.8 - height / 900);
  }

  /** Where a carried egg rides, on the goose's back. */
  get back() {
    return { x: this.root.x - this.facing * 9, y: this.root.y - 17 + this.rig.y, depth: this.root.depth + 0.1 };
  }
}
