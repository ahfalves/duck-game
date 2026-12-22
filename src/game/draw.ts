/** Placeholder art, drawn in code. The storybook look is TRA-202. */
import type Phaser from 'phaser';
import { NEST, WORLD } from '../sim/config';
import { airborne } from '../sim/goose';
import type { Point, Run } from '../sim/run';

type G = Phaser.GameObjects.Graphics;

export function drawBackground(g: G) {
  g.fillGradientStyle(0x2b1d3a, 0x2b1d3a, 0xf29e6d, 0xf29e6d);
  g.fillRect(0, 0, WORLD.width, WORLD.groundTop);
  g.fillStyle(0xffe9b0).fillCircle(290, 390, 34);
  g.fillStyle(0xffffff, 0.25);
  for (const [x, y] of [[60, 110], [250, 190], [130, 290]]) {
    g.fillEllipse(x, y, 80, 26).fillEllipse(x + 30, y - 10, 46, 24);
  }
  g.fillStyle(0x5f8f4e).fillRect(0, WORLD.groundTop - 18, WORLD.width, WORLD.height);
  g.fillStyle(0x4c7a40).fillRect(0, WORLD.groundBottom + 8, WORLD.width, WORLD.height);
}

function egg(g: G, { x, y }: Point) {
  g.fillStyle(0xffcf3f).fillEllipse(x, y, 13, 17);
  g.fillStyle(0xfff3c4).fillEllipse(x - 2, y - 4, 4, 5);
}

function goblin(g: G, { x, y }: Point, carrier: boolean) {
  if (carrier) g.lineStyle(3, 0xff4d4d).strokeCircle(x, y, 21);
  g.fillStyle(0x6cbf4b).fillTriangle(x - 22, y - 12, x - 8, y - 6, x - 10, y + 2);
  g.fillTriangle(x + 22, y - 12, x + 8, y - 6, x + 10, y + 2);
  g.fillCircle(x, y, 14);
  g.fillStyle(0xffffff).fillCircle(x - 5, y - 3, 4).fillCircle(x + 5, y - 3, 4);
  g.fillStyle(0x1b1b1b).fillCircle(x - 5, y - 2, 2).fillCircle(x + 5, y - 2, 2);
  g.fillRect(x - 6, y + 6, 12, 2);
}

function goose(g: G, run: Run, time: number) {
  const { x, y } = run.goose;
  const up = airborne(run);
  if (up) g.fillStyle(0x000000, 0.2).fillEllipse(x, Math.max(y + 40, WORLD.groundTop + 20), 30, 9);
  const flap = up ? Math.sin(time / 40) * 9 : 0;
  g.fillStyle(0xf6b51e).fillEllipse(x - 18, y - flap, 20, 13).fillEllipse(x + 18, y - flap, 20, 13);
  g.fillStyle(0xffd34d).fillEllipse(x, y + 2, 34, 28);
  g.fillCircle(x, y - 18, 11);
  g.fillStyle(0xf0792b).fillTriangle(x - 5, y - 16, x + 5, y - 16, x, y - 8);
  g.fillStyle(0x1b1b1b).fillCircle(x - 4, y - 21, 2).fillCircle(x + 4, y - 21, 2);
  if (run.stun.left > 0) {
    for (let i = 0; i < 3; i++) {
      const a = time / 150 + (i * Math.PI * 2) / 3;
      g.fillStyle(0xffffff).fillCircle(x + Math.cos(a) * 16, y - 32 + Math.sin(a) * 5, 3);
    }
  }
}

export function drawRun(g: G, run: Run, time: number) {
  g.clear();
  g.fillStyle(0x8a5a2b).fillEllipse(NEST.x, NEST.y + 6, 74, 30);
  g.fillStyle(0x6b431f).fillEllipse(NEST.x, NEST.y + 2, 56, 18);
  let slot = 0;
  for (const e of run.eggs) {
    if (e.at === 'nest') egg(g, { x: NEST.x - 15 + 15 * slot++, y: NEST.y - 3 });
    else if (e.at === 'falling' || e.at === 'fallen') egg(g, e);
  }
  for (const f of run.feathers) g.fillStyle(0xfff0a0).fillCircle(f.x, f.y, 4);
  for (const gob of run.goblins) goblin(g, gob, !!gob.egg);
  goose(g, run, time);
  for (const e of run.eggs) if (e.at === 'goose') egg(g, { x: run.goose.x, y: run.goose.y + 4 });
  for (const gob of run.goblins) if (gob.egg) egg(g, { x: gob.x, y: gob.y + 18 });
}
