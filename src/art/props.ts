/** The Nest, the Golden Eggs, effects and signs. */
import type Phaser from 'phaser';
import { bake, dice, down, glow, INK, oval, shape, stroke, type Brush } from './paint';

function egg(c: Brush) {
  const path = () => { c.moveTo(0, -10.5); c.bezierCurveTo(6, -10.5, 8.6, -1, 8.3, 3); c.bezierCurveTo(8, 12, -8, 12, -8.3, 3); c.bezierCurveTo(-8.6, -1, -6, -10.5, 0, -10.5); };
  shape(c, path, glow(c, -2.5, -4, 15, '#fffbd0', '#ffdc58', '#f4a62a', '#b9602c'), 0);
  c.save();
  c.beginPath();
  path();
  c.clip();
  // Painted like a festival egg
  stroke(c, [-9, 3, 0, 7, 9, 3], 'rgba(190,90,40,.6)', 1.3);
  stroke(c, [-9, 0, 0, 4, 9, 0], 'rgba(255,250,200,.75)', 1);
  c.restore();
  shape(c, path, undefined, 1.6, '#8a4128');
  oval(c, -3, -4.5, 1.8, 3, 'rgba(255,255,245,.95)', 0, 0.35);
  oval(c, -4.6, 0.4, 0.8, 1.1, 'rgba(255,255,245,.8)');
}

function straw(c: Brush, rx: number, ry: number, from: number, to: number, seed: number) {
  const r = dice(seed);
  const colours = ['#8a5233', '#b97a3f', '#d9a052', '#f3c873', '#a5653a'];
  for (let i = 0; i < 90; i++) {
    const a = r(from, to);
    const k = r(0.86, 1.1);
    const x = Math.cos(a) * rx * k;
    const y = Math.sin(a) * ry * k;
    const slant = a + Math.PI / 2 + r(-0.35, 0.35);
    const l = r(5, 11);
    stroke(c, [x - Math.cos(slant) * l, y - Math.sin(slant) * l * 0.5, x + Math.cos(slant) * l, y + Math.sin(slant) * l * 0.5], colours[(r() * 5) | 0], r(1.2, 2.2));
  }
}

function nestBack(c: Brush) {
  oval(c, 0, 0, 43, 19, '#6b3b33', 1.8);
  oval(c, 0, 1, 33, 12, down(c, -10, 12, '#3f2033', '#74422f'));
  straw(c, 38, 15, Math.PI, Math.PI * 2, 11);
}

function nestFront(c: Brush) {
  shape(c, () => { c.moveTo(-44, -1); c.bezierCurveTo(-41, 27, 41, 27, 44, -1); c.bezierCurveTo(28, 13, -28, 13, -44, -1); }, down(c, -2, 22, '#cf9048', '#7a4634'), 1.8);
  c.save();
  c.translate(0, 3);
  straw(c, 38, 13, 0.08, Math.PI - 0.08, 12);
  c.restore();
  for (const p of [[-46, -4, -38, 6, -27, 9], [47, -6, 38, 5, 25, 9], [-30, 18, -40, 20, -47, 16], [31, 18, 41, 21, 48, 17]]) stroke(c, p, '#f3c873', 1.6);
  flowerSprig(c, -30, 8);
}

function flowerSprig(c: Brush, x: number, y: number) {
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    oval(c, x + Math.cos(a) * 3, y + Math.sin(a) * 2.6, 2.4, 2, '#fff3e0', 0.8);
  }
  oval(c, x, y, 1.7, 1.5, '#ff9f4a', 0.7);
}

function star(c: Brush, points: number, outer: number, inner: number) {
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points - Math.PI / 2;
    const r = i % 2 ? inner : outer;
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  c.closePath();
}

/** Planks with visible grain, for the signs. */
function planks(c: Brush, x: number, y: number, w: number, h: number, rows: number, seed: number) {
  const r = dice(seed);
  const each = h / rows;
  for (let i = 0; i < rows; i++) {
    const nudge = r(-2, 2);
    shape(c, () => c.roundRect(x + nudge, y + i * each, w, each - 0.5, 3), down(c, y + i * each, y + (i + 1) * each, '#c98d5c', '#9c5f48'), 1.6);
    for (let g = 0; g < w / 16; g++) {
      const gx = x + r(6, w - 24);
      const gy = y + i * each + r(4, each - 4);
      stroke(c, [gx, gy, gx + 8, gy + r(-1.5, 1.5), gx + r(12, 20), gy], 'rgba(80,36,48,.35)', 1);
    }
    for (const nx of [x + 5, x + w - 5]) oval(c, nx + nudge, y + i * each + each / 2, 1.2, 1.2, '#5a3044');
  }
}

function wingIcon(c: Brush) {
  shape(c, () => {
    c.moveTo(-13, 6);
    c.bezierCurveTo(-10, -9, 2, -14, 15, -13);
    c.quadraticCurveTo(13, -8, 9, -6);
    c.quadraticCurveTo(13, -6, 14, -5);
    c.quadraticCurveTo(11, 0, 6, 0);
    c.quadraticCurveTo(9, 1, 9, 2);
    c.quadraticCurveTo(3, 9, -13, 6);
  }, down(c, -14, 8, '#fff8d8', '#ffd35c'), 1.6);
  stroke(c, [9, -6, 1, -4, -5, 0], 'rgba(150,72,40,.6)', 1.2);
  stroke(c, [6, 0, 0, 1, -5, 3], 'rgba(150,72,40,.6)', 1.2);
}

export function bakeProps(scene: Phaser.Scene) {
  bake(scene, 'egg', { w: 22, h: 26, py: 13 }, egg);
  bake(scene, 'egg-lost', { w: 22, h: 26, py: 13 }, (c) => {
    c.setLineDash([3, 3]);
    shape(c, () => { c.moveTo(0, -10); c.bezierCurveTo(6, -10, 8.6, -1, 8, 3); c.bezierCurveTo(8, 11, -8, 11, -8, 3); c.bezierCurveTo(-8.6, -1, -6, -10, 0, -10); }, 'rgba(67,32,60,.4)', 1.4, '#5a3044');
  });
  bake(scene, 'nest-back', { w: 100, h: 50 }, nestBack);
  bake(scene, 'nest-front', { w: 106, h: 50, py: 16 }, nestFront);
  bake(scene, 'glow', { w: 64, h: 64 }, (c) => {
    c.fillStyle = glow(c, 0, 0, 32, 'rgba(255,226,130,.9)', 'rgba(255,190,90,.35)', 'rgba(255,170,80,0)');
    c.fillRect(-32, -32, 64, 64);
  });
  bake(scene, 'shadow', { w: 60, h: 20 }, (c) => {
    c.scale(1, 1 / 3);
    c.fillStyle = glow(c, 0, 0, 29, 'rgba(38,16,56,.75)', 'rgba(38,16,56,.5)', 'rgba(38,16,56,0)');
    c.fillRect(-30, -30, 60, 60);
  });
  bake(scene, 'spark', { w: 16, h: 16 }, (c) => shape(c, () => star(c, 4, 7.5, 1.8), '#fff6c8', 0));
  bake(scene, 'star', { w: 16, h: 16 }, (c) => shape(c, () => star(c, 5, 6.4, 3), '#ffe062', 1.3));
  bake(scene, 'puff', { w: 22, h: 22 }, (c) => {
    for (const [x, y, r] of [[-3, 2, 6], [4, 2, 5], [0, -3, 6]]) oval(c, x, y, r, r, '#fff0dc');
    stroke(c, [-7, 4, 0, 10, 7, 4], 'rgba(214,140,150,.6)', 1.6);
  });
  bake(scene, 'down', { w: 14, h: 8 }, (c) => {
    shape(c, () => { c.moveTo(-6, 0); c.quadraticCurveTo(0, -5, 6, -1); c.quadraticCurveTo(1, 4, -6, 0); }, '#ffdd66', 0.8, '#b5662f');
  });
  bake(scene, 'ring', { w: 64, h: 64 }, (c) => shape(c, () => c.arc(0, 0, 29, 0, Math.PI * 2), undefined, 3, '#fff0a8'));
  bake(scene, 'firefly', { w: 12, h: 12 }, (c) => {
    c.fillStyle = glow(c, 0, 0, 6, '#fffbd0', 'rgba(255,232,120,.5)', 'rgba(255,220,100,0)');
    c.fillRect(-6, -6, 12, 12);
  });
  bake(scene, 'alert', { w: 24, h: 28, py: 24 }, (c) => {
    shape(c, () => { c.moveTo(0, 2); c.lineTo(-4, -5); c.bezierCurveTo(-13, -6, -11, -21, 0, -21); c.bezierCurveTo(11, -21, 13, -6, 4, -5); c.closePath(); }, '#fff6e2', 1.5);
    stroke(c, [0, -17.5, 0, -12], '#d63a4a', 3);
    oval(c, 0, -8.3, 1.6, 1.6, '#d63a4a');
  });
  bake(scene, 'egg-sign', { w: 112, h: 56, px: 56, py: 6 }, (c) => {
    for (const x of [-38, 38]) {
      stroke(c, [x, -8, x, 14], INK, 3.4);
      stroke(c, [x, -8, x, 14], '#e8c08a', 1.6);
    }
    planks(c, -48, 10, 96, 32, 1, 4);
  });
  bake(scene, 'fly-button', { w: 68, h: 68 }, (c) => {
    oval(c, 1, 3, 30, 30, 'rgba(38,16,56,.35)');
    oval(c, 0, 0, 30, 30, down(c, -30, 30, '#8a5a86', '#553366'), 2);
    oval(c, 0, 0, 23.5, 23.5, down(c, -24, 24, '#6a4378', '#7d5088'), 1.2);
    c.translate(0, -4);
    wingIcon(c);
  });
  bake(scene, 'page', { w: 300, h: 190 }, (c) => {
    oval(c, 0, 88, 130, 8, 'rgba(38,16,56,.4)');
    planks(c, -138, -78, 276, 156, 4, 9);
    const r = dice(2);
    shape(c, () => {
      c.moveTo(-122, -62);
      for (let x = -122; x <= 122; x += 12) c.lineTo(x, -62 + r(-2, 2));
      for (let y = -62; y <= 62; y += 12) c.lineTo(122 + r(-2, 2), y);
      for (let x = 122; x >= -122; x -= 12) c.lineTo(x, 62 + r(-2, 2));
      for (let y = 62; y >= -62; y -= 12) c.lineTo(-122 + r(-2, 2), y);
      c.closePath();
    }, down(c, -62, 62, '#ffeccb', '#f5cfa4'), 1.5);
    for (const [x, y] of [[-116, -56], [116, -56], [-116, 56], [116, 56]]) oval(c, x, y, 2, 2, '#b5533f', 1);
  });
}
