/** Shows a Run as a storybook farm at dusk. It only reads the Run: what happened is worked out from what changed. */
import type Phaser from 'phaser';
import { NEST, WORLD } from '../sim/config';
import { airborne } from '../sim/goose';
import type { Egg, Feather, Field, Point, Rock, Run } from '../sim/run';
import { bakeGoblins } from '../art/goblins';
import { bakeGoose } from '../art/goose';
import { picture, UNIT } from '../art/paint';
import { bakeProps } from '../art/props';
import { bakeScenery, CHIMNEY, MILL, SUN } from '../art/scenery';
import { Effects } from './Effects';
import { GoblinView } from './GoblinView';
import { GooseView } from './GooseView';
import { Hud } from './Hud';
import { PAINTED } from './screen';
import { calm, DEPTH } from './stage';

type Image = Phaser.GameObjects.Image;

const CLOUDS = [
  { key: 'cloud1', x: 250, y: 118, speed: 3.2, size: 0.9 },
  { key: 'cloud0', x: 70, y: 176, speed: 5, size: 1.1 },
  { key: 'cloud2', x: 300, y: 214, speed: 2.4, size: 0.9 },
  { key: 'cloud1', x: 200, y: 268, speed: 3.6, size: 0.85 },
  { key: 'cloud2', x: 40, y: 306, speed: 2, size: 0.8 },
  // Over the sides of the farm, for a wide window
  { key: 'cloud0', x: -170, y: 108, speed: 4.2, size: 1.25 },
  { key: 'cloud1', x: -330, y: 196, speed: 3.4, size: 1 },
  { key: 'cloud2', x: -120, y: 250, speed: 2.6, size: 1 },
  { key: 'cloud0', x: -460, y: 282, speed: 2.8, size: 0.8 },
  { key: 'cloud0', x: 520, y: 150, speed: 4.4, size: 1.2 },
  { key: 'cloud2', x: 440, y: 244, speed: 2.4, size: 1 },
  { key: 'cloud1', x: 680, y: 212, speed: 3, size: 1.05 },
  { key: 'cloud2', x: 590, y: 300, speed: 2.2, size: 0.85 },
  { key: 'cloud1', x: 850, y: 128, speed: 3.8, size: 1 },
].filter(({ x }) => x > PAINTED.left && x < PAINTED.right);

export class FarmView {
  private goose: GooseView;
  private hud: Hud;
  private effects: Effects;
  private goblins = new Map<number, GoblinView>();
  private feathers = new Map<Feather, Image>();
  private rocks = new Map<Rock, Image>();
  private eggs: { image: Image; glow: Image; shadow: Image; at: Egg['at'] }[];
  private clouds: { image: Image; speed: number }[];
  private sails: Image;
  private sunlight: Image;
  private vignette: Image;
  private smoke: Image[];
  private nest: Image[];
  private nestBump = 0;
  private wasFlying = false;
  private wasStunned = false;
  private walked = 0;
  private lastGoose: Point = { x: 0, y: 0 };
  private run?: Run;

  constructor(private scene: Phaser.Scene, button: Point & { r: number }) {
    bakeScenery(scene);
    bakeProps(scene);
    bakeGoose(scene);
    bakeGoblins(scene);

    picture(scene, 'sky').setDepth(DEPTH.sky);
    this.clouds = CLOUDS.map(({ key, x, y, speed, size }) => ({ image: picture(scene, key, x, y).setScale(UNIT * size).setAlpha(0.94).setDepth(DEPTH.clouds), speed }));
    picture(scene, 'land').setDepth(DEPTH.land);
    this.sails = picture(scene, 'sails', MILL.x, MILL.y + 4).setDepth(DEPTH.sails);
    this.smoke = [0, 1, 2, 3].map(() => picture(scene, 'puff').setTint(0xe8b9c8).setDepth(DEPTH.clouds + 0.5));
    this.sunlight = picture(scene, 'glow', SUN.x, SUN.y + 14).setBlendMode('ADD').setDepth(DEPTH.sails + 1);
    picture(scene, 'shadow', NEST.x, NEST.y + 17).setScale(UNIT * 2.1, UNIT * 1.6).setDepth(DEPTH.shadow);
    this.nest = [
      picture(scene, 'nest-back', NEST.x, NEST.y - 2).setDepth(DEPTH.ground + NEST.y - 20),
      picture(scene, 'nest-front', NEST.x, NEST.y + 1).setDepth(DEPTH.ground + NEST.y + 14),
    ];
    this.eggs = [0, 1, 2].map(() => ({
      shadow: picture(scene, 'shadow').setScale(UNIT * 0.4).setDepth(DEPTH.shadow),
      glow: picture(scene, 'glow').setBlendMode('ADD'),
      image: picture(scene, 'egg'),
      at: 'nest' as const,
    }));
    this.effects = new Effects(scene);
    this.goose = new GooseView(scene, (x, y) => this.effects.landed(x, y));
    picture(scene, 'foreground', 0, WORLD.height + 2).setDepth(DEPTH.foreground);
    this.vignette = picture(scene, 'vignette', WORLD.width / 2, WORLD.height / 2).setDepth(DEPTH.foreground + 1);
    this.hud = new Hud(scene, button);
  }

  layout(field: Field) {
    this.vignette.setDisplaySize(field.right - field.left + 20, WORLD.height + 20);
    this.hud.layout(field);
  }

  private reset(run: Run) {
    this.run = run;
    for (const view of this.goblins.values()) view.destroy();
    for (const image of this.feathers.values()) image.destroy();
    this.goblins.clear();
    this.feathers.clear();
    for (const image of this.rocks.values()) image.destroy();
    this.rocks.clear();
    this.eggs.forEach((egg) => (egg.at = 'nest'));
    this.goose.reset(run);
    this.lastGoose = { ...run.goose };
    this.wasFlying = this.wasStunned = false;
  }

  update(run: Run, time: number, dt: number) {
    if (this.run !== run) this.reset(run);
    this.updateFeathers(run);
    this.goose.update(run, time, run.over ? 0 : dt);
    this.updateGoblins(run, time, dt);
    this.updateEggs(run, time, dt);
    this.updateRocks(run, dt);
    this.updateGooseEffects(run);
    this.updateFarm(time, dt);
    this.hud.update(run, time, dt);
  }

  private updateFeathers(run: Run) {
    const flying = new Set(run.feathers);
    for (const [feather, image] of this.feathers) {
      if (flying.has(feather)) continue;
      image.destroy();
      this.feathers.delete(feather);
    }
    for (const feather of run.feathers) {
      let image = this.feathers.get(feather);
      if (!image) {
        image = picture(this.scene, 'feather').setDepth(DEPTH.feathers).setRotation(Math.atan2(feather.vy, feather.vx));
        this.feathers.set(feather, image);
        this.goose.shot(feather.vx, feather.vy);
      }
      image.setPosition(feather.x, feather.y);
      if (Math.random() < 0.5) this.effects.glint(feather.x, feather.y);
    }
  }

  private updateGoblins(run: Run, time: number, dt: number) {
    const present = new Set(run.goblins.map((g) => g.id));
    for (const [id, view] of this.goblins) {
      if (present.has(id)) continue;
      this.goblins.delete(id);
      if (view.goblin.egg?.at === 'lost') view.destroy();
      else {
        if (view.goblin.kind === 'boss') this.effects.bossDown(view.x, view.y);
        this.effects.knock(view.release(), view.x, view.y);
      }
    }
    for (const goblin of run.goblins) {
      let view = this.goblins.get(goblin.id);
      if (!view) this.goblins.set(goblin.id, (view = new GoblinView(this.scene, goblin)));
      if (view.update(time, dt)) this.effects.struck(view.x, view.y);
    }
  }

  private updateRocks(run: Run, dt: number) {
    const thrown = new Set(run.rocks);
    for (const [rock, image] of this.rocks) {
      if (thrown.has(rock)) continue;
      this.effects.landed(image.x, image.y);
      image.destroy();
      this.rocks.delete(rock);
    }
    for (const rock of run.rocks) {
      let image = this.rocks.get(rock);
      if (!image) this.rocks.set(rock, (image = picture(this.scene, 'rock').setDepth(DEPTH.feathers)));
      image.setPosition(rock.x, rock.y);
      if (!run.over) image.rotation += dt * 7;
    }
  }

  private updateEggs(run: Run, time: number, dt: number) {
    const t = time / 1000;
    const thief = run.goblins.some((g) => !g.egg && Math.hypot(g.x - NEST.x, g.y - NEST.y) < 95);
    let slot = 0;
    run.eggs.forEach((egg, i) => {
      const view = this.eggs[i];
      const { image, glow, shadow } = view;
      if (view.at !== egg.at) this.eggMoved(view.at, egg);
      view.at = egg.at;
      image.setVisible(egg.at !== 'lost');
      glow.setVisible(egg.at !== 'lost' && egg.at !== 'goblin');
      shadow.setVisible(egg.at === 'fallen' || egg.at === 'falling');
      let turn = 0;
      if (egg.at === 'nest') {
        const place = slot++;
        // The eggs shiver when a goblin is close.
        turn = thief ? Math.sin(t * 38 + place) * 0.09 : Math.sin(t * 1.5 + place * 2) * 0.03;
        image.setPosition(NEST.x + (place - 1) * 18, NEST.y - 5 - (place === 1 ? 3 : 0)).setDepth(DEPTH.ground + NEST.y - 10 + (place === 1 ? -1 : 0));
      } else if (egg.at === 'goose') {
        const { x, y, depth } = this.goose.back;
        image.setPosition(x, y).setDepth(depth);
      } else if (egg.at === 'goblin') {
        const holder = run.goblins.find((g) => g.egg === egg);
        const body = holder && this.goblins.get(holder.id)?.rig.root;
        if (body) image.setPosition(body.x, body.y + 17).setDepth(body.depth + 0.01);
      } else {
        const falling = egg.at === 'falling';
        turn = falling ? t * 9 : Math.sin(t * 5) * 0.12;
        image.setPosition(egg.x, egg.y).setDepth(falling ? DEPTH.goblins + 95 : DEPTH.ground + egg.y + 10);
        shadow.setPosition(egg.x, egg.landY + 10);
        if (falling) this.effects.glint(egg.x, egg.y - 8);
      }
      image.setRotation(turn);
      const beat = egg.at === 'nest' ? 0.75 : 1 + Math.sin(t * 6) * 0.2;
      glow.setPosition(image.x, image.y).setDepth(image.depth - 0.5).setScale(UNIT * beat).setAlpha(egg.at === 'nest' ? 0.45 : 0.8);
    });
    this.nestBump *= Math.exp(-7 * dt);
    this.nest.forEach((part) => part.setScale(UNIT * (1 + this.nestBump * 0.12), UNIT * (1 - this.nestBump * 0.16)));
  }

  private eggMoved(from: Egg['at'], egg: Egg) {
    const holder = this.run!.goblins.find((g) => g.egg === egg);
    if (egg.at === 'goblin' && holder) this.effects.snatched(holder.x, holder.y + 14);
    else if (egg.at === 'falling') this.effects.dropped(egg.x, egg.y);
    else if (egg.at === 'lost') this.effects.lost(egg.x || this.eggs[egg.id].image.x);
    else if (egg.at === 'nest') {
      this.nestBump = 1;
      this.effects.rescued(NEST.x, NEST.y - 8);
      if (from === 'falling') this.effects.rescued(egg.x, egg.y);
    }
  }

  private updateGooseEffects(run: Run) {
    const { x, y } = run.goose;
    const flying = airborne(run);
    const stunned = run.stun.left > 0;
    if (flying && !this.wasFlying) this.effects.tookOff(x, y);
    if (stunned && !this.wasStunned) this.effects.stunned(x, y);
    this.wasFlying = flying;
    this.wasStunned = stunned;
    this.walked += Math.hypot(x - this.lastGoose.x, y - this.lastGoose.y);
    this.lastGoose = { x, y };
    if (this.walked > 24) {
      this.walked = 0;
      if (flying) this.effects.glint(x, y + 10);
      else this.effects.step(x, y + 21);
    }
  }

  private updateFarm(time: number, dt: number) {
    this.sails.rotation += dt * 0.45;
    this.sunlight.setScale(UNIT * (5.2 + (calm ? 0 : Math.sin(time / 1700) * 0.25))).setAlpha(0.32);
    for (const { image, speed } of this.clouds) {
      image.x += speed * dt;
      if (image.x > PAINTED.right + 90) image.x = PAINTED.left - 90;
    }
    this.smoke.forEach((puff, i) => {
      const age = (time / 7000 + i / this.smoke.length) % 1;
      puff.setPosition(CHIMNEY.x + age * 26 + Math.sin(age * 9 + i) * 3, CHIMNEY.y - age * 58).setScale(UNIT * (0.35 + age * 0.8)).setAlpha(Math.min(1, age * 6) * (1 - age) * 0.7);
    });
  }
}
