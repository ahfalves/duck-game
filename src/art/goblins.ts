/** Sky Goblins: they fly by flapping their own enormous ears. */
import type Phaser from 'phaser';
import { bake, down, INK, oval, shape, stroke, type Brush } from './paint';

const SKIN = ['#c6e36c', '#86bf52', '#4f8f56'];

/** Right ear; the pivot is where it meets the head. */
function ear(c: Brush) {
  shape(c, () => {
    c.moveTo(-3, 5);
    c.bezierCurveTo(-2, -10, 14, -17, 29, -13);
    c.quadraticCurveTo(24, -9, 25, -5);
    c.quadraticCurveTo(18, -4, 18, 1);
    c.quadraticCurveTo(11, 1, 9, 6);
    c.quadraticCurveTo(3, 9, -3, 5);
  }, down(c, -15, 8, ...SKIN), 1.6);
  shape(c, () => { c.moveTo(2, 2); c.bezierCurveTo(4, -7, 13, -11, 22, -11); c.quadraticCurveTo(12, -4, 2, 2); }, '#e58f92', 0);
  stroke(c, [4, 0, 11, -7, 20, -10], 'rgba(120,40,80,.45)', 1);
}

export type Mood = 'sly' | 'glee' | 'oof';

function head(c: Brush, mood: Mood) {
  shape(c, () => {
    c.moveTo(-15, -3);
    c.bezierCurveTo(-15, -15, 15, -15, 15, -3);
    c.bezierCurveTo(15, 6, 8, 11, 0, 11);
    c.bezierCurveTo(-8, 11, -15, 6, -15, -3);
  }, down(c, -13, 12, ...SKIN), 1.7);
  stroke(c, [-11, -7, -7, -11.5, 0, -11.5], 'rgba(244,255,190,.85)', 1.6);
  for (const [x, y] of [[-11, 2], [11.5, 1], [9.5, 4]]) oval(c, x, y, 0.9, 0.8, 'rgba(50,100,60,.6)');
  if (mood === 'glee') {
    stroke(c, [-10, -3, -6.5, -7.5, -3, -3], INK, 1.8);
    stroke(c, [3, -3, 6.5, -7.5, 10, -3], INK, 1.8);
  } else {
    // One eye bigger than the other
    oval(c, -6, -4, 5.4, 5.6, '#fffbe2', 1.4);
    oval(c, 6.5, -3.6, 4.2, 4.5, '#fffbe2', 1.4);
    if (mood === 'oof') {
      for (const [x, r] of [[-6, 3.2], [6.5, 2.5]]) {
        c.beginPath();
        for (let a = 0; a < 11; a += 0.4) c.lineTo(x + Math.cos(a) * r * (a / 11), -3.8 + Math.sin(a) * r * (a / 11));
        c.strokeStyle = INK;
        c.lineWidth = 1.1;
        c.stroke();
      }
    } else {
      oval(c, -5, -2.4, 2.2, 2.4, INK);
      oval(c, 5.8, -2, 1.9, 2.1, INK);
      oval(c, -5.7, -3.3, 0.8, 0.8, '#fff');
      oval(c, 5.2, -2.8, 0.7, 0.7, '#fff');
      // Heavy, scheming lids
      stroke(c, [-11.5, -8.5, -1.5, -6], INK, 2);
      stroke(c, [11, -8, 2.5, -6], INK, 2);
    }
  }
  if (mood === 'oof') oval(c, 0, 7, 2.6, 2.4, '#6b2443', 1.2);
  else {
    shape(c, () => { c.moveTo(-8, 3.5); c.quadraticCurveTo(0, 6, 8.5, 3); c.quadraticCurveTo(6, mood === 'glee' ? 12 : 9.5, 0, mood === 'glee' ? 11 : 9.2); c.quadraticCurveTo(-6, 9, -8, 3.5); }, '#6b2443', 1.3);
    shape(c, () => { c.moveTo(2.5, 4.7); c.lineTo(6, 4.1); c.lineTo(4.6, 8); c.closePath(); }, '#fff6da', 0.8);
  }
  oval(c, 0.5, 1.2, 3.7, 2.9, '#a6cf58', 1.3);
  oval(c, -0.6, 0.2, 1.2, 0.8, 'rgba(250,255,210,.8)');
}

function body(c: Brush) {
  shape(c, () => { c.moveTo(-6, -4); c.lineTo(6, -4); c.quadraticCurveTo(10, 5, 7, 10); c.quadraticCurveTo(0, 13, -7, 10); c.quadraticCurveTo(-10, 5, -6, -4); }, down(c, -4, 12, '#9a6bc2', '#5d3a86'), 1.5);
  shape(c, () => { c.moveTo(0.5, 2); c.lineTo(6, 1.5); c.lineTo(6.5, 6.5); c.lineTo(1, 7); c.closePath(); }, '#f09a62', 1);
  stroke(c, [2, 3, 3, 4.2], INK, 0.8);
  stroke(c, [4.5, 5, 5.6, 6], INK, 0.8);
  oval(c, -4, 0, 1.2, 1.2, '#ffd86b', 0.8);
}

function limb(c: Brush, foot: boolean) {
  stroke(c, [0, 0, 0, 7], INK, 5);
  stroke(c, [0, 0, 0, 7], '#7fb650', 2.8);
  if (foot) oval(c, 1.5, 8.5, 4.2, 2.6, '#8a4a3a', 1.3);
  else oval(c, 0, 8, 2.8, 2.8, '#a3cf5a', 1.3);
}

/** Hats they have clearly taken from somebody. The pivot is the top of the head. */
const HATS: ((c: Brush) => void)[] = [
  // Nightcap
  (c) => {
    shape(c, () => { c.moveTo(-11, 2); c.quadraticCurveTo(-7, -14, 6, -14); c.quadraticCurveTo(17, -13, 18, -3); c.quadraticCurveTo(12, -8, 9, -5); c.lineTo(11, 2); c.closePath(); }, '#e2574f', 1.5);
    for (const p of [[-6, -6, 0, -4, 6, 1], [0, -12, 6, -10, 10, -5]]) stroke(c, p, '#ffe9cf', 2);
    oval(c, 18, -1, 3.2, 3.2, '#fff4dc', 1.3);
    shape(c, () => c.roundRect(-13, -1, 26, 5, 2.5), '#fff4dc', 1.4);
  },
  // Toadstool
  (c) => {
    shape(c, () => { c.moveTo(-15, 2); c.bezierCurveTo(-13, -16, 13, -16, 15, 2); c.quadraticCurveTo(0, 6, -15, 2); }, down(c, -12, 4, '#f7795e', '#b9334d'), 1.5);
    for (const [x, y, r] of [[-7, -3, 2.6], [1, -8, 2.2], [8, -2, 2.8]]) oval(c, x, y, r, r * 0.85, '#fff1dc');
  },
  // Straw hat
  (c) => {
    oval(c, 0, 1, 17, 4.6, '#e9b45a', 1.5);
    shape(c, () => { c.moveTo(-8.5, 1); c.quadraticCurveTo(-8, -10, 0, -10); c.quadraticCurveTo(8, -10, 8.5, 1); c.quadraticCurveTo(0, 4, -8.5, 1); }, '#ffd27a', 1.5);
    stroke(c, [-8, -1, 0, 2, 8, -1], '#4f8fa8', 3);
  },
  // Paper boat
  (c) => {
    shape(c, () => { c.moveTo(-15, -2); c.lineTo(-5, -4); c.lineTo(0, -15); c.lineTo(5, -4); c.lineTo(15, -2); c.lineTo(9, 4); c.lineTo(-9, 4); c.closePath(); }, down(c, -14, 4, '#fffaf0', '#e3cfd8'), 1.5);
    stroke(c, [-5, -4, 0, -1, 5, -4], INK, 1);
    stroke(c, [-7, 1.2, 7, 1.2], 'rgba(67,32,60,.35)', 0.9);
  },
];

export const HAT_COUNT = HATS.length;

/** A cooking pot for a helmet: the mark of an Armored Goblin. */
function pot(c: Brush) {
  shape(c, () => c.roundRect(-20, -4, 8, 4, 2), '#6f7888', 1.4);
  shape(c, () => c.roundRect(12, -4, 8, 4, 2), '#6f7888', 1.4);
  shape(c, () => { c.moveTo(-15, 5); c.lineTo(-13, -11); c.quadraticCurveTo(0, -16, 13, -11); c.lineTo(15, 5); c.quadraticCurveTo(0, 1, -15, 5); }, down(c, -14, 5, '#d3dbe6', '#737d90'), 1.7);
  stroke(c, [-9, -9, -10, -2], 'rgba(255,255,255,.85)', 2);
  for (const x of [-9, 0, 9]) oval(c, x, -0.5, 1, 1, '#4c5466');
}

/** The Boss wears a crown he did not earn. */
function crown(c: Brush) {
  shape(c, () => { c.moveTo(-12, 3); c.lineTo(-14, -11); c.lineTo(-6, -5); c.lineTo(0, -15); c.lineTo(6, -5); c.lineTo(14, -11); c.lineTo(12, 3); c.closePath(); }, down(c, -15, 3, '#fff2a8', '#e59a25'), 1.5);
  oval(c, 0, -2, 2.4, 2.4, '#d63a4a', 0.8);
}

/** A speed band with streaming tails: a Swift Goblin. */
function band(c: Brush) {
  stroke(c, [9, 1, 18, -3, 21, 3], '#e2403f', 3);
  stroke(c, [9, 1, 16, 5, 20, 9], '#e2403f', 3);
  shape(c, () => { c.moveTo(-13, 1); c.quadraticCurveTo(0, -8, 13, 1); c.lineTo(12, 4); c.quadraticCurveTo(0, -3, -12, 4); c.closePath(); }, '#f2574a', 1.3);
}

function rock(c: Brush) {
  shape(c, () => { c.moveTo(-9, -2); c.lineTo(-4, -9); c.lineTo(5, -8); c.lineTo(10, -1); c.lineTo(6, 8); c.lineTo(-5, 9); c.closePath(); }, down(c, -9, 9, '#c3b4c4', '#6a566f'), 1.7);
  stroke(c, [-4, -3, 0, 0, 5, -2], 'rgba(67,32,60,.5)', 1.2);
}

export function bakeGoblins(scene: Phaser.Scene) {
  bake(scene, 'goblin-ear', { w: 38, h: 28, px: 5, py: 17 }, ear);
  for (const mood of ['sly', 'glee', 'oof'] as Mood[]) bake(scene, `goblin-${mood}`, { w: 34, h: 28, px: 17, py: 15 }, (c) => head(c, mood));
  bake(scene, 'goblin-body', { w: 22, h: 20, px: 11, py: 6 }, body);
  bake(scene, 'goblin-leg', { w: 14, h: 18, px: 6, py: 4 }, (c) => limb(c, true));
  bake(scene, 'goblin-arm', { w: 12, h: 18, px: 6, py: 4 }, (c) => limb(c, false));
  for (const [key, paint] of [['pot', pot], ['crown', crown], ['band', band]] as const) bake(scene, `goblin-${key}`, { w: 46, h: 30, px: 22, py: 18 }, paint);
  bake(scene, 'rock', { w: 24, h: 24 }, rock);
  HATS.forEach((hat, i) => bake(scene, `goblin-hat${i}`, { w: 46, h: 26, px: 22, py: 18 }, hat));
}
