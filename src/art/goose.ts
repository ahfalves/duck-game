/** The Golden Goose, in profile facing right, painted in parts that move on their own. */
import type Phaser from 'phaser';
import { bake, down, glow, INK, oval, shape, stroke, type Brush } from './paint';

const GOLD = ['#fff0a0', '#ffcf45', '#f0a02c', '#c96a2c'];

function body(c: Brush) {
  shape(c, () => {
    c.moveTo(-20, -8);
    c.lineTo(-31, -16);
    c.lineTo(-28, -8);
    c.lineTo(-34, -7);
    c.lineTo(-27, -1);
    c.bezierCurveTo(-23, 13, -8, 18, 4, 17);
    c.bezierCurveTo(18, 16, 25, 5, 21, -6);
    c.bezierCurveTo(18, -13, 8, -13, -2, -11);
    c.bezierCurveTo(-10, -10, -15, -8, -20, -8);
    c.closePath();
  }, down(c, -14, 18, ...GOLD), 1.8);
  // Cream breast and belly
  shape(c, () => { c.moveTo(21, -3); c.bezierCurveTo(24, 6, 16, 15.5, 3, 16); c.bezierCurveTo(9, 10, 15, 4, 21, -3); }, 'rgba(255,248,214,.8)', 0);
  for (const [x, y] of [[-16, 3], [-9, 9], [0, 12], [-20, -2]]) stroke(c, [x - 3, y, x, y + 3.5, x + 3, y], 'rgba(150,72,40,.55)', 1.1);
  stroke(c, [-17, -7, -4, -10, 9, -11], 'rgba(255,253,226,.9)', 1.5);
}

type Look = 'calm' | 'blink' | 'honk' | 'dizzy';

function head(c: Brush, look: Look) {
  // Neck and head in one line, thick at the breast.
  const outline = () => {
    c.moveTo(-9, 4);
    c.bezierCurveTo(-8, -8, -3, -14, -2, -22);
    c.bezierCurveTo(-1, -35, 17, -36, 17, -24);
    c.bezierCurveTo(17, -17, 9, -16, 8, -11);
    c.bezierCurveTo(7, -5, 11, 0, 10, 7);
    c.bezierCurveTo(4, 11, -5, 10, -9, 4);
  };
  // Beak first, so the head overlaps it
  const beak = down(c, -29, -16, '#ffa552', '#e8602c');
  if (look === 'honk') {
    shape(c, () => { c.moveTo(14, -27); c.quadraticCurveTo(23, -33, 29, -30); c.quadraticCurveTo(24, -25, 15, -23); }, beak, 1.5);
    shape(c, () => { c.moveTo(14, -22); c.quadraticCurveTo(21, -21, 25, -17); c.quadraticCurveTo(18, -15, 13, -19); }, beak, 1.5);
  } else {
    shape(c, () => { c.moveTo(14, -29); c.quadraticCurveTo(22, -28, 29, -22); c.quadraticCurveTo(22, -18, 14, -20); }, beak, 1.5);
    stroke(c, [16, -23, 21, -21.5, 26, -22], INK, 1.1);
  }
  shape(c, outline, down(c, -34, 10, '#fff3ac', '#ffd552', '#f7b234'), 0);
  c.beginPath();
  c.moveTo(-9, 4);
  c.bezierCurveTo(-8, -8, -3, -14, -2, -22);
  c.bezierCurveTo(-1, -35, 17, -36, 17, -24);
  c.bezierCurveTo(17, -17, 9, -16, 8, -11);
  c.bezierCurveTo(7, -5, 11, 0, 10, 5);
  c.strokeStyle = INK;
  c.lineWidth = 1.8;
  c.stroke();
  stroke(c, [0, -20, 1, -29, 7, -31.5], 'rgba(255,255,236,.95)', 1.6);
  // Crest
  shape(c, () => { c.moveTo(3, -31); c.quadraticCurveTo(-4, -35, -4, -40); c.quadraticCurveTo(1, -39, 4, -35); c.quadraticCurveTo(5, -41, 10, -41); c.quadraticCurveTo(8, -36, 9, -32); }, '#ffcf45', 1.4);
  oval(c, 12.5, -20.5, 2.6, 1.7, 'rgba(255,120,90,.55)');
  if (look === 'blink') stroke(c, [7.5, -25.5, 10, -23.5, 12.5, -25.5], INK, 1.6);
  else if (look === 'dizzy') {
    stroke(c, [7.5, -28, 12.5, -23.5], INK, 1.6);
    stroke(c, [12.5, -28, 7.5, -23.5], INK, 1.6);
  } else {
    oval(c, 10, -26, 2.7, 3.2, INK);
    oval(c, 11, -27.3, 1, 1.1, '#fff');
    // A brow that means business
    stroke(c, [6.5, -30.5, 13, -29.2], INK, 1.5);
  }
  // Red neckerchief
  shape(c, () => { c.moveTo(-7.5, -5); c.quadraticCurveTo(1, 0, 9.5, -6); c.lineTo(10, -1); c.quadraticCurveTo(1, 5, -8.5, 0); c.closePath(); }, down(c, -6, 5, '#ec5a55', '#b22f48'), 1.5);
  shape(c, () => { c.moveTo(-6, -2); c.quadraticCurveTo(-15, -3, -16, 3); c.quadraticCurveTo(-11, 3, -12, 8); c.quadraticCurveTo(-6, 5, -5, 0); }, '#d9434d', 1.4);
  for (const [x, y] of [[-3, 0], [2, 0.8], [7, -1]]) oval(c, x, y, 0.8, 0.8, '#ffe6c8');
}

/** Folded against the body; the pivot is the shoulder. */
function wing(c: Brush) {
  shape(c, () => {
    c.moveTo(4, -5);
    c.bezierCurveTo(11, 2, 5, 13, -7, 12);
    c.lineTo(-19, 14);
    c.lineTo(-15, 9);
    c.lineTo(-24, 8);
    c.lineTo(-17, 4);
    c.lineTo(-25, 0);
    c.bezierCurveTo(-14, -2, -6, -9, 4, -5);
    c.closePath();
  }, down(c, -8, 14, '#ffe57e', '#f9b939', '#d57a2b'), 1.7);
  for (const p of [[-14, 5, -6, 6, 0, 2], [-12, 9.5, -4, 10, 2, 6], [-16, 0.5, -8, 1, -2, -2]]) stroke(c, p, 'rgba(150,72,40,.6)', 1.1);
  stroke(c, [-9, -3.5, -3, -6, 4, -4], 'rgba(255,253,226,.9)', 1.3);
}

/** Open for Flight, reaching up from the shoulder. */
function openWing(c: Brush) {
  shape(c, () => {
    c.moveTo(6, 2);
    c.bezierCurveTo(12, -14, 6, -30, -4, -42);
    c.quadraticCurveTo(-7, -36, -8, -32);
    c.quadraticCurveTo(-14, -39, -18, -40);
    c.quadraticCurveTo(-18, -33, -17, -28);
    c.quadraticCurveTo(-24, -33, -29, -32);
    c.quadraticCurveTo(-27, -25, -23, -20);
    c.quadraticCurveTo(-30, -22, -34, -19);
    c.quadraticCurveTo(-25, -5, -8, 4);
    c.closePath();
  }, down(c, -42, 4, '#fff6bd', '#ffd75a', '#ee9f30'), 1.8);
  for (const p of [[-8, -30, -2, -18, -1, -8], [-17, -27, -10, -16, -6, -6], [-24, -19, -16, -11, -9, -3]]) stroke(c, p, 'rgba(150,72,40,.55)', 1.2);
  shape(c, () => { c.moveTo(5, 1); c.bezierCurveTo(9, -8, 6, -16, 2, -20); c.bezierCurveTo(-4, -14, -8, -6, -8, 2); c.closePath(); }, 'rgba(255,196,70,.75)', 0);
}

function leg(c: Brush) {
  stroke(c, [0, 0, 0, 8], INK, 4.6);
  stroke(c, [0, 0, 0, 8], '#f0792b', 2.4);
  shape(c, () => { c.moveTo(-3, 9); c.quadraticCurveTo(1, 5, 9, 9.5); c.quadraticCurveTo(3, 11.5, -3, 9); }, '#f58a35', 1.3);
}

function feather(c: Brush) {
  oval(c, -6, 0, 13, 5, glow(c, -6, 0, 13, 'rgba(255,222,110,.65)', 'rgba(255,200,80,0)'));
  shape(c, () => { c.moveTo(12, 0); c.quadraticCurveTo(4, -5.5, -8, -3.6); c.lineTo(-5, -0.8); c.lineTo(-9, 1.6); c.quadraticCurveTo(3, 5.5, 12, 0); }, down(c, -5, 5, '#fffbd6', '#ffd54a'), 1.1, '#a5502c');
  stroke(c, [-13, 0, 8, 0], '#a5502c', 1);
}

export function bakeGoose(scene: Phaser.Scene) {
  bake(scene, 'goose-body', { w: 66, h: 42, px: 38, py: 20 }, body);
  for (const look of ['calm', 'blink', 'honk', 'dizzy'] as Look[]) bake(scene, `goose-${look}`, { w: 52, h: 58, px: 19, py: 45 }, (c) => head(c, look));
  bake(scene, 'goose-wing', { w: 40, h: 28, px: 28, py: 11 }, wing);
  bake(scene, 'goose-open-wing', { w: 52, h: 54, px: 38, py: 46 }, openWing);
  bake(scene, 'goose-leg', { w: 18, h: 18, px: 6, py: 4 }, leg);
  bake(scene, 'feather', { w: 40, h: 16, px: 22, py: 8 }, feather);
}
