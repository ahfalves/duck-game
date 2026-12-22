/** Turns input into intent and draws the Run. The rules live in ../sim. */
import Phaser from 'phaser';
import { FLIGHT, WORLD } from '../sim/config';
import { createRun, step, type Intent, type Point, type Run } from '../sim/run';
import { drawBackground, drawRun } from './draw';
import { listenToKeys } from './keys';

const BUTTON = { x: 318, y: 520, r: 30 };

export class PlayScene extends Phaser.Scene {
  private run!: Run;
  private art!: Phaser.GameObjects.Graphics;
  private hud!: Phaser.GameObjects.Graphics;
  private eggText!: Phaser.GameObjects.Text;
  private overText!: Phaser.GameObjects.Text;
  private keys = listenToKeys(window);
  private touch = window.matchMedia('(pointer: coarse)').matches;
  private drag?: { id: number; from: Point; goose: Point };
  private target?: Point;
  private flightPressed = false;
  private overFor = 0;

  constructor() {
    super('play');
  }

  create() {
    drawBackground(this.add.graphics());
    this.art = this.add.graphics();
    this.hud = this.add.graphics();
    const style = { fontFamily: 'system-ui, sans-serif', color: '#fff', align: 'center' };
    this.eggText = this.add.text(12, 10, '', { ...style, fontSize: '18px' });
    this.add.text(BUTTON.x, BUTTON.y, 'FLY', { ...style, fontSize: '16px' }).setOrigin(0.5).setDepth(1);
    this.overText = this.add.text(WORLD.width / 2, 260, '', { ...style, fontSize: '26px' }).setOrigin(0.5);
    this.input.mouse?.disableContextMenu();
    this.input.on('pointerdown', this.down, this);
    this.input.on('pointermove', this.move, this);
    this.input.on('pointerup', this.up, this);
    this.input.on('pointerupoutside', this.up, this);
    this.restart();
  }

  private restart() {
    this.run = createRun();
    this.drag = this.target = undefined;
    this.overFor = 0;
    this.overText.setText('');
  }

  private down(p: Phaser.Input.Pointer) {
    this.touch = p.wasTouch;
    if (this.run.over) {
      if (this.overFor > 0.8) this.restart();
    } else if (Math.hypot(p.worldX - BUTTON.x, p.worldY - BUTTON.y) <= BUTTON.r + 8) {
      this.flightPressed = true;
    } else if (p.wasTouch && !this.drag) {
      this.drag = { id: p.id, from: { x: p.worldX, y: p.worldY }, goose: { ...this.run.goose } };
    }
  }

  private move(p: Phaser.Input.Pointer) {
    if (this.drag?.id !== p.id) return;
    this.target = { x: this.drag.goose.x + p.worldX - this.drag.from.x, y: this.drag.goose.y + p.worldY - this.drag.from.y };
  }

  private up(p: Phaser.Input.Pointer) {
    if (this.drag?.id !== p.id) return;
    this.drag = this.target = undefined;
  }

  private intent(): Intent {
    const mouse = this.input.mousePointer;
    const onButton = Math.hypot(mouse.worldX - BUTTON.x, mouse.worldY - BUTTON.y) <= BUTTON.r + 8;
    const intent: Intent = {
      move: this.keys.move(),
      target: this.target,
      flight: this.keys.takeFlight() || this.flightPressed,
      autoFire: this.touch,
    };
    if (!this.touch && mouse.leftButtonDown() && !onButton) {
      intent.aim = { x: mouse.worldX, y: mouse.worldY };
      intent.shoot = true;
    }
    this.flightPressed = false;
    return intent;
  }

  update(time: number, delta: number) {
    const dt = Math.min(delta / 1000, 1 / 20);
    if (this.run.over) this.overFor += dt;
    else step(this.run, this.intent(), dt);
    drawRun(this.art, this.run, time);
    this.drawHud();
  }

  private drawHud() {
    const left = this.run.eggs.filter((e) => e.at !== 'lost').length;
    this.eggText.setText(`Golden Eggs: ${left}`);
    const { flight } = this.run;
    const ready = flight.left === 0 && flight.recharge === 0;
    const part = flight.left > 0 ? flight.left / FLIGHT.lasts : 1 - flight.recharge / FLIGHT.recharge;
    this.hud.clear();
    this.hud.fillStyle(0x000000, 0.35).fillCircle(BUTTON.x, BUTTON.y, BUTTON.r);
    this.hud.lineStyle(5, ready ? 0xffd34d : 0xffffff, ready ? 1 : 0.5).beginPath();
    this.hud.arc(BUTTON.x, BUTTON.y, BUTTON.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * part).strokePath();
    if (this.run.over) this.overText.setText('The eggs are gone!\n\nTap or click to play again');
  }
}
