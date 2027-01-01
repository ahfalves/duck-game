/** Egg sign, FLY button and the page that closes a Run. */
import type Phaser from 'phaser';
import { FLIGHT, WORLD } from '../sim/config';
import { bossHits, isBossWave } from '../sim/waves';
import type { Field, Point, Run } from '../sim/run';
import { picture, RES, UNIT } from '../art/paint';
import { GoblinRig } from './GoblinView';
import { PAINTED } from './screen';
import { DEPTH, ease } from './stage';

const FONT = '"Palatino Linotype", Palatino, "Book Antiqua", "Iowan Old Style", Georgia, serif';

export class Hud {
  private sign: Phaser.GameObjects.Container;
  private eggs: Phaser.GameObjects.Image[];
  private button: Phaser.GameObjects.Container;
  private charge: Phaser.GameObjects.Graphics;
  private dim: Phaser.GameObjects.Rectangle;
  private page: Phaser.GameObjects.Container;
  private thief: GoblinRig;
  private wave: Phaser.GameObjects.Text;
  private banner: Phaser.GameObjects.Text;
  private reached: Phaser.GameObjects.Text;
  private health: Phaser.GameObjects.Graphics;
  private announced = '';
  private showFor = 0;
  private shown = 0;
  private pop = 0;
  private wasReady = true;

  constructor(private scene: Phaser.Scene, private at: Point & { r: number }) {
    this.eggs = [0, 1, 2].map((i) => picture(scene, 'egg', (i - 1) * 26, 20));
    this.sign = scene.add.container(62, 0, [picture(scene, 'egg-sign', 0, -6), ...this.eggs]).setDepth(DEPTH.hud);

    this.charge = scene.add.graphics();
    this.button = scene.add.container(at.x, at.y, [picture(scene, 'fly-button'), this.charge, this.text(0, 14, 'FLY', 11, '#fff1c8')]).setDepth(DEPTH.hud);

    const outline = (text: Phaser.GameObjects.Text) => text.setStroke('#35193f', 5).setDepth(DEPTH.hud);
    this.wave = outline(this.text(WORLD.width / 2, 18, '', 17, '#fff1c8'));
    this.banner = outline(this.text(WORLD.width / 2, 250, '', 28, '#ffe08a'));
    this.health = scene.add.graphics().setDepth(DEPTH.hud);
    this.reached = this.text(0, 12, '', 14, '#8a4a50');

    this.dim = scene.add.rectangle(WORLD.width / 2, WORLD.height / 2, PAINTED.right - PAINTED.left + 40, WORLD.height + 40, 0x24123f).setDepth(DEPTH.page);
    this.thief = new GoblinRig(scene, 0);
    this.thief.root.setPosition(0, -103).setScale(1.7);
    this.page = scene.add.container(WORLD.width / 2, 300, [
      this.thief.root,
      picture(scene, 'egg', 0, -76).setScale(UNIT * 1.5),
      picture(scene, 'page'),
      this.text(0, -20, 'The eggs are gone!', 27, '#5b2242'),
      this.reached,
      this.text(0, 40, 'Tap or click to play again', 16, '#8a4a50'),
    ]).setDepth(DEPTH.page + 1);
  }

  private text(x: number, y: number, words: string, size: number, color: string) {
    return this.scene.add.text(x, y, words, { fontFamily: FONT, fontStyle: 'bold', fontSize: `${size}px`, color, align: 'center' }).setOrigin(0.5).setResolution(RES);
  }

  /** Keeps the sign and the button at the sides of the window. */
  layout(field: Field) {
    this.sign.x = field.left + 62;
    this.button.x = this.at.x;
  }

  update(run: Run, time: number, dt: number) {
    run.eggs.forEach((egg, i) => {
      const image = this.eggs[i];
      const danger = egg.at === 'goblin';
      const away = danger || egg.at === 'falling' || egg.at === 'fallen';
      image.setTexture(egg.at === 'lost' ? 'egg-lost' : 'egg');
      image.setRotation(danger ? Math.sin(time / 45) * 0.22 : 0);
      image.setTint(danger && Math.sin(time / 110) > 0 ? 0xff8a7a : 0xffffff).setAlpha(away && !danger ? 0.65 : 1);
    });

    this.updateWave(run, dt);

    const { flight } = run;
    const ready = flight.left === 0 && flight.recharge === 0;
    if (ready && !this.wasReady) this.pop = 1;
    this.wasReady = ready;
    this.pop = ease(this.pop, 0, 6, dt);
    const part = flight.left > 0 ? flight.left / FLIGHT.lasts : 1 - flight.recharge / FLIGHT.recharge;
    const { r } = this.at;
    const top = -Math.PI / 2;
    this.charge.clear();
    this.charge.lineStyle(4.5, 0x35193f, 0.75).strokeCircle(0, 0, r - 3);
    this.charge.lineStyle(4, ready ? 0xffd75a : flight.left > 0 ? 0xffffff : 0xf0946a, 1).beginPath();
    this.charge.arc(0, 0, r - 3, top, top + Math.PI * 2 * part).strokePath();
    // Lets the goose be seen when it walks behind the button.
    const behind = Math.hypot(run.goose.x - this.at.x, run.goose.y - this.at.y) < r + 22;
    this.button.setScale(1 + this.pop * 0.2).setAlpha(ease(this.button.alpha, behind ? 0.45 : ready ? 1 : 0.85, 10, dt));

    this.shown = run.over ? ease(this.shown, 1, 7, dt) : 0;
    this.dim.setVisible(run.over).setAlpha(this.shown * 0.55);
    this.page.setVisible(run.over).setY(300 - (1 - this.shown) * 420);
    if (run.over) this.thief.pose('glee', { hugging: 1 }, time);
  }

  /** The Wave number, the sign that announces each one, and the Boss's health. */
  private updateWave(run: Run, dt: number) {
    const { number, rest } = run.wave;
    const words = rest > 0 ? `Wave ${number} cleared!` : isBossWave(number) ? `Wave ${number}\nThe Boss Goblin!` : `Wave ${number}`;
    if (words !== this.announced) {
      this.announced = words;
      this.showFor = 2;
      this.banner.setText(words);
    }
    this.showFor = Math.max(0, this.showFor - dt);
    this.banner.setVisible(!run.over && this.showFor > 0).setAlpha(Math.min(1, this.showFor * 2));
    this.wave.setText(`Wave ${number}`);
    this.reached.setText(`You reached Wave ${number}`);

    const boss = run.goblins.find((g) => g.kind === 'boss');
    this.health.clear();
    if (!boss) return;
    const full = bossHits(number);
    const left = WORLD.width / 2 - 65;
    this.health.fillStyle(0x35193f, 0.85).fillRoundedRect(left - 3, 35, 136, 13, 6);
    this.health.fillStyle(0xe8565f, 1).fillRoundedRect(left, 38, Math.max(6, (130 * boss.hits) / full), 7, 3);
  }
}
