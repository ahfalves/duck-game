/** Bursts, trails and the little creatures of the evening. */
import type Phaser from 'phaser';
import { picture, UNIT } from '../art/paint';
import type { GoblinRig } from './GoblinView';
import { PAINTED } from './screen';
import { calm, DEPTH } from './stage';

type Emitter = Phaser.GameObjects.Particles.ParticleEmitter;

export class Effects {
  private puffs: Emitter;
  private down: Emitter;
  private sparks: Emitter;
  private stars: Emitter;
  private dust: Emitter;
  private trail: Emitter;

  constructor(private scene: Phaser.Scene) {
    const u = UNIT;
    const make = (key: string, config: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig, depth = DEPTH.effects) =>
      scene.add.particles(0, 0, key, { emitting: false, ...config }).setDepth(depth);
    this.puffs = make('puff', { speed: { min: 20, max: 85 }, lifespan: { min: 260, max: 480 }, scale: { start: u * 1.25, end: 0 }, rotate: { min: 0, max: 360 } });
    this.down = make('down', { speed: { min: 30, max: 120 }, lifespan: { min: 600, max: 1100 }, gravityY: 90, scale: { start: u * 1.1, end: u * 0.6 }, rotate: { start: 0, end: 320 }, alpha: { start: 1, end: 0 } });
    this.sparks = make('spark', { speed: { min: 40, max: 170 }, lifespan: { min: 300, max: 700 }, scale: { start: u * 1.2, end: 0 }, rotate: { min: 0, max: 90 }, blendMode: 'ADD' });
    this.stars = make('star', { speed: { min: 60, max: 130 }, lifespan: { min: 350, max: 600 }, scale: { start: u * 1.1, end: u * 0.2 }, rotate: { start: 0, end: 200 } });
    this.dust = make('puff', { speedX: { min: -35, max: 35 }, speedY: { min: -22, max: -4 }, lifespan: 380, scale: { start: u * 0.6, end: 0 }, alpha: { start: 0.65, end: 0 }, tint: 0xf0d09a }, DEPTH.shadow + 1);
    this.trail = make('spark', { speed: { min: 2, max: 16 }, lifespan: { min: 200, max: 480 }, tint: 0xffdc70, scale: { start: u * 0.75, end: 0 }, blendMode: 'ADD' }, DEPTH.feathers - 1);

    scene.add.particles(0, 0, 'firefly', {
      x: { min: PAINTED.left, max: PAINTED.right }, y: { min: 460, max: 630 }, frequency: (420 * 360) / (PAINTED.right - PAINTED.left), lifespan: 4200, speedX: { min: -9, max: 9 }, speedY: { min: -12, max: 2 },
      scale: { min: u * 0.5, max: u }, alpha: { onEmit: () => 0, onUpdate: (_p, _k, t) => Math.sin(t * Math.PI) * (0.65 + 0.35 * Math.sin(t * 40)) }, blendMode: 'ADD', advance: 4000,
    }).setDepth(DEPTH.effects - 1);
  }

  ring(x: number, y: number, size = 1.4) {
    const ring = picture(this.scene, 'ring', x, y).setDepth(DEPTH.effects).setScale(UNIT * 0.2).setBlendMode('ADD');
    this.scene.tweens.add({ targets: ring, scale: UNIT * size, alpha: 0, duration: 420, ease: 'Cubic.easeOut', onComplete: () => ring.destroy() });
  }

  shake(strength: number, ms: number) {
    if (!calm) this.scene.cameras.main.shake(ms, strength);
  }

  /** The goblin is not hurt: it spins away, sees stars and drops out of the picture. */
  knock(rig: GoblinRig, x: number, y: number) {
    this.puffs.explode(6, x, y);
    this.down.explode(5, x, y);
    this.stars.explode(4, x, y);
    const { root } = rig;
    const side = Math.random() < 0.5 ? -1 : 1;
    rig.pose('oof', {}, 0);
    root.setDepth(DEPTH.goblins - 2);
    const land = Math.max(y + 50, 500);
    this.scene.tweens.add({ targets: root, x: x + side * (30 + Math.random() * 40), duration: 620 });
    this.scene.tweens.add({ targets: root, rotation: side * 7, duration: 620 });
    this.scene.tweens.chain({
      targets: root,
      tweens: [
        { y: y - 20, duration: 160, ease: 'Quad.easeOut' },
        { y: land, scale: 0.55, duration: 460, ease: 'Quad.easeIn' },
      ],
      onComplete: () => {
        this.puffs.explode(5, root.x, root.y);
        root.destroy();
      },
    });
  }

  snatched(x: number, y: number) { this.down.explode(4, x, y); this.puffs.explode(4, x, y); this.shake(0.003, 120); }
  dropped(x: number, y: number) { this.sparks.explode(10, x, y); }
  rescued(x: number, y: number) { this.sparks.explode(22, x, y); this.ring(x, y, 2); this.stars.explode(6, x, y); }
  lost(x: number) { this.sparks.explode(14, x, 6); this.shake(0.007, 260); }
  stunned(x: number, y: number) { this.down.explode(9, x, y); this.stars.explode(3, x, y - 20); this.shake(0.004, 140); }
  tookOff(x: number, y: number) { this.dust.explode(10, x, y + 20); this.down.explode(5, x, y); this.ring(x, y + 16, 1.2); }
  landed(x: number, y: number) { this.dust.explode(9, x, y); }
  step(x: number, y: number) { this.dust.explode(1, x, y); }
  struck(x: number, y: number) { this.sparks.explode(4, x, y); }
  bossDown(x: number, y: number) { this.sparks.explode(40, x, y); this.stars.explode(14, x, y); this.down.explode(16, x, y); this.ring(x, y, 3.5); this.shake(0.012, 420); }
  glint(x: number, y: number) { this.trail.explode(1, x, y); }
}
