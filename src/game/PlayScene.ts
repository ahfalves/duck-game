/** Turns input into intent and draws the Run. The rules live in ../sim. */
import Phaser from 'phaser';
import { WORLD } from '../sim/config';
import { createRun, step, type Intent, type Point, type Run } from '../sim/run';
import { RES } from '../art/paint';
import { FarmView } from '../view/FarmView';
import { visibleField } from '../view/screen';
import { listenToKeys } from './keys';

const BUTTON = { x: 318, y: 520, r: 30 };

export class PlayScene extends Phaser.Scene {
  private run!: Run;
  private farm!: FarmView;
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
    // The canvas has RES pixels per world unit; the camera keeps everything else in world units.
    this.farm = new FarmView(this, BUTTON);
    this.input.mouse?.disableContextMenu();
    this.input.on('pointerdown', this.down, this);
    this.input.on('pointermove', this.move, this);
    this.input.on('pointerup', this.up, this);
    this.input.on('pointerupoutside', this.up, this);
    this.restart();
    this.fitWindow();
    window.addEventListener('resize', () => this.fitWindow());
  }

  /** Shows as much farm as the window has room for, also in the middle of a Run. */
  private fitWindow() {
    const field = visibleField();
    const width = (field.right - field.left) * RES;
    const height = WORLD.height * RES;
    this.scale.setGameSize(width, height);
    this.cameras.main.setSize(width, height).setZoom(RES).centerOn(WORLD.width / 2, WORLD.height / 2);
    BUTTON.x = field.right - 42;
    this.run.field = field;
    this.farm.layout(field);
  }

  private restart() {
    // ?wave=5 in the address starts there, to try a later Wave or the Boss.
    const wave = Math.max(1, Math.floor(Number(new URLSearchParams(window.location.search).get('wave')) || 1));
    this.run = createRun({ wave, field: visibleField() });
    this.drag = this.target = undefined;
    this.overFor = 0;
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
    this.farm.update(this.run, time, dt);
  }
}
