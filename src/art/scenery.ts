/** The farm at dusk: sky, clouds, hills, barn, windmill and meadow. */
import type Phaser from 'phaser';
import { WORLD } from '../sim/config';
import { bake, dice, down, glow, INK, oval, shape, stroke, type Brush } from './paint';

const { width: W, height: H } = WORLD;
/** Painted past every edge, so that a camera shake never shows a gap. */
const BLEED = 10;
/** Where the meadow starts, a little behind the line the goose can walk to. */
export const HORIZON = 448;
export const SUN = { x: 168, y: 398 };
export const MILL = { x: 62, y: 352 };

/** The page around the game continues the same sky and meadow. */
export const SKY = ['#231a4a', '#3f2a6b', '#7a3f86', '#c65b87', '#f28b72', '#ffc27a', '#ffe3a1'];

function sky(c: Brush) {
  c.fillStyle = down(c, 0, HORIZON, ...SKY);
  c.fillRect(-BLEED, -BLEED, W + 2 * BLEED, H + 2 * BLEED);
  const r = dice(7);
  for (let i = 0; i < 46; i++) {
    const y = r(4, 200);
    oval(c, r(0, W), y, r(0.4, 1.1), r(0.4, 1.1), `rgba(255,244,214,${(1 - y / 230) * r(0.4, 1)})`);
  }
  // Long dry-brush streaks, warmer towards the sun.
  for (let i = 0; i < 70; i++) {
    const y = r(120, HORIZON - 30);
    const warm = y / HORIZON;
    c.globalAlpha = r(0.03, 0.12);
    oval(c, r(-20, W + 20), y, r(30, 110), r(1, 5), warm > 0.6 ? '#fff0c0' : '#ff9fae', 0, r(-0.03, 0.03));
  }
  c.globalAlpha = 1;
  c.fillStyle = glow(c, SUN.x, SUN.y, 190, 'rgba(255,240,180,.95)', 'rgba(255,205,120,.5)', 'rgba(255,150,110,.16)', 'rgba(255,150,110,0)');
  c.fillRect(-BLEED, 0, W + 2 * BLEED, H);
  oval(c, SUN.x, SUN.y, 37, 37, '#fff6d2');
  // A thin moon, already up.
  c.save();
  c.translate(318, 62);
  c.rotate(-0.5);
  shape(c, () => {
    c.arc(0, 0, 13, Math.PI * 0.5, Math.PI * 1.5);
    c.ellipse(0, 0, 6, 13, 0, Math.PI * 1.5, Math.PI * 0.5, true);
  }, '#fff1cf', 0);
  c.restore();
}

function cloud(c: Brush, lobes: number[][]) {
  const all = () => lobes.forEach(([x, y, r]) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2); });
  c.beginPath();
  all();
  c.save();
  c.clip();
  c.fillStyle = down(c, -26, 20, '#8d6bab', '#c88bb4', '#ffb79a', '#ffdca6');
  c.fillRect(-80, -50, 160, 100);
  // Puffs: each lobe has a cool crown and a belly lit by the sun below.
  for (const [x, y, r] of lobes) {
    c.fillStyle = glow(c, x - r * 0.15, y - r * 0.35, r, 'rgba(236,196,222,.75)', 'rgba(236,186,214,.35)', 'rgba(236,186,214,0)');
    c.fillRect(x - r, y - r, r * 2, r * 2);
    stroke(c, [x - r * 0.6, y + r * 0.5, x, y + r * 0.95, x + r * 0.65, y + r * 0.45], 'rgba(255,238,196,.55)', 1.6);
  }
  c.restore();
}

function ridge(c: Brush, points: number[], fill: string | CanvasGradient) {
  c.beginPath();
  c.moveTo(-BLEED, H + BLEED);
  c.lineTo(-BLEED, points[1]);
  for (let i = 0; i < points.length - 2; i += 2) {
    const mx = (points[i] + points[i + 2]) / 2;
    c.quadraticCurveTo(points[i], points[i + 1], mx, (points[i + 1] + points[i + 3]) / 2);
  }
  c.lineTo(W + BLEED, points[points.length - 1]);
  c.lineTo(W + BLEED, H + BLEED);
  c.fillStyle = fill;
  c.fill();
}

function tree(c: Brush, x: number, y: number, s: number) {
  stroke(c, [x, y, x, y - 12 * s], '#4a2740', 3 * s);
  for (const [dx, dy, r] of [[-6, -14, 8], [6, -14, 8], [0, -22, 9]]) oval(c, x + dx * s, y + dy * s, r * s, r * s, '#4d5a4a');
  for (const [dx, dy, r] of [[-8, -16, 4], [-2, -26, 4.5], [4, -16, 4]]) oval(c, x + dx * s, y + dy * s, r * s, r * s * 0.8, '#7c8a4e');
}

function barn(c: Brush) {
  c.save();
  c.translate(286, 434);
  // Silo
  shape(c, () => c.rect(27, -46, 16, 48), '#a88aa0', 1.3);
  shape(c, () => { c.moveTo(27, -46); c.quadraticCurveTo(35, -62, 43, -46); }, '#6c4a72', 1.3);
  for (const y of [-34, -20, -7]) stroke(c, [27, y, 43, y], 'rgba(67,32,60,.45)', 1);
  // Walls
  shape(c, () => { c.moveTo(-27, 2); c.lineTo(-27, -28); c.lineTo(0, -52); c.lineTo(27, -28); c.lineTo(27, 2); c.closePath(); }, down(c, -50, 2, '#c8443f', '#96303f'), 1.5);
  for (let x = -21; x < 27; x += 7) stroke(c, [x, -30, x, 1], 'rgba(67,32,60,.25)', 0.9);
  // Gambrel roof
  shape(c, () => { c.moveTo(-32, -25); c.lineTo(-20, -45); c.lineTo(0, -58); c.lineTo(20, -45); c.lineTo(32, -25); c.lineTo(27, -25); c.lineTo(17, -41); c.lineTo(0, -51); c.lineTo(-17, -41); c.lineTo(-27, -25); c.closePath(); }, '#5a3358', 1.3);
  stroke(c, [-31, -27, -20, -45, 0, -58], '#ffb98a', 1.2);
  // Lit loft and doors
  oval(c, 0, -34, 5.5, 5.5, '#ffe08a', 1.2);
  stroke(c, [-5, -34, 5, -34], INK, 0.9);
  stroke(c, [0, -39, 0, -29], INK, 0.9);
  shape(c, () => c.rect(-11, -19, 22, 21), '#f7e2c4', 1.2);
  shape(c, () => c.rect(-9, -17, 18, 19), '#8a2c3b', 0);
  stroke(c, [-9, -17, 9, 2], '#f7e2c4', 1.8);
  stroke(c, [9, -17, -9, 2], '#f7e2c4', 1.8);
  c.restore();
}

function mill(c: Brush) {
  c.save();
  c.translate(MILL.x, 422);
  shape(c, () => { c.moveTo(-15, 0); c.lineTo(-9, -62); c.lineTo(9, -62); c.lineTo(15, 0); c.closePath(); }, down(c, -62, 0, '#f3d3b4', '#b98798'), 1.4);
  shape(c, () => { c.moveTo(-12, -61); c.quadraticCurveTo(0, -86, 12, -61); c.closePath(); }, '#6d3f6a', 1.4);
  shape(c, () => { c.moveTo(-4, 0); c.lineTo(-4, -11); c.arc(0, -11, 4, Math.PI, 0); c.lineTo(4, 0); }, '#5a3358', 1);
  shape(c, () => c.rect(-3, -38, 6, 8), '#ffe08a', 1);
  stroke(c, [9, -60, 14, -2], 'rgba(255,220,160,.7)', 1.4);
  c.restore();
}

function sails(c: Brush) {
  for (let i = 0; i < 4; i++) {
    c.save();
    c.rotate((i * Math.PI) / 2);
    stroke(c, [0, 0, 0, -32], INK, 1.8);
    shape(c, () => c.rect(0.5, -32, 8, 23), 'rgba(255,236,204,.92)', 1.1);
    for (const y of [-26, -20, -14]) stroke(c, [0.5, y, 8.5, y], 'rgba(67,32,60,.5)', 0.8);
    c.restore();
  }
  oval(c, 0, 0, 2.6, 2.6, '#6d3f6a', 1);
}

function land(c: Brush) {
  ridge(c, [0, 392, 60, 372, 130, 404, 200, 396, 270, 366, 330, 380, 360, 372], down(c, 366, 440, '#b9698f', '#e39a86'));
  ridge(c, [0, 412, 50, 402, 120, 420, 190, 424, 260, 404, 320, 408, 360, 398], down(c, 396, 450, '#7d5a78', '#a87a6c'));
  // Ploughed rows on the near hill
  ridge(c, [0, 420, 70, 416, 150, 434, 230, 432, 300, 424, 360, 428], down(c, 412, 460, '#8a8a4e', '#728a48'));
  for (let i = 0; i < 9; i++) stroke(c, [100 + i * 9, 452, 122 + i * 6, 440, 140 + i * 4, 431], 'rgba(255,214,130,.35)', 1.4);
  for (const [x, y, s] of [[16, 424, 0.9], [100, 428, 0.7], [226, 431, 0.8], [244, 434, 1], [344, 432, 1.1]]) tree(c, x, y, s);
  mill(c);
  barn(c);
}

function tuft(c: Brush, x: number, y: number, s: number, ink: string) {
  for (const lean of [-3, -1, 1.2, 3.2]) stroke(c, [x + lean * 0.4 * s, y, x + lean * 0.5 * s, y - 4 * s, x + lean * 1.3 * s, y - 7 * s], ink, 1.2);
}

function flower(c: Brush, x: number, y: number, petal: string, s = 1) {
  stroke(c, [x, y, x, y - 5 * s], '#3f6040', 1);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    oval(c, x + Math.cos(a) * 1.9 * s, y - 6 * s + Math.sin(a) * 1.5 * s, 1.5 * s, 1.2 * s, petal);
  }
  oval(c, x, y - 6 * s, 1.1 * s, 0.9 * s, '#ffcf4a');
}

function haystack(c: Brush, x: number, y: number, s: number) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  oval(c, 3, 1, 27, 5, 'rgba(50,25,60,.3)');
  shape(c, () => { c.moveTo(-22, 0); c.quadraticCurveTo(-22, -30, 0, -34); c.quadraticCurveTo(22, -30, 22, 0); c.quadraticCurveTo(0, 5, -22, 0); }, down(c, -34, 2, '#ffd97c', '#d98f45'), 1.5);
  const r = dice(3);
  for (let i = 0; i < 26; i++) {
    const hx = r(-17, 17);
    const hy = r(-24, -2);
    if (Math.abs(hx) < 21 + hy * 0.35) stroke(c, [hx, hy, hx + r(-3, 3), hy + r(3, 7)], i % 2 ? 'rgba(140,72,46,.45)' : 'rgba(255,240,180,.7)', 1);
  }
  c.restore();
}

function pumpkin(c: Brush, x: number, y: number, s: number) {
  oval(c, x + 1, y + 1, 9 * s, 2.6 * s, 'rgba(50,25,60,.3)');
  for (const [dx, rx] of [[-4.5, 4], [4.5, 4], [0, 4.6]]) oval(c, x + dx * s, y - 5 * s, rx * s, 5.6 * s, dx ? '#d9682f' : '#f0863a', 1.1);
  stroke(c, [x, y - 10 * s, x + 1, y - 13 * s, x + 3 * s, y - 14 * s], '#4f6a3a', 2);
}

function fence(c: Brush) {
  const y = HORIZON + 3;
  for (const rail of [-13, -6]) {
    stroke(c, [-BLEED, y + rail, W + BLEED, y + rail + 1], INK, 4);
    stroke(c, [-BLEED, y + rail, W + BLEED, y + rail + 1], '#c69a86', 2);
  }
  for (let x = 8; x < W; x += 26) {
    shape(c, () => { c.moveTo(x - 3, y + 2); c.lineTo(x - 3, y - 16); c.lineTo(x, y - 20); c.lineTo(x + 3, y - 16); c.lineTo(x + 3, y + 2); c.closePath(); }, down(c, y - 20, y, '#f0cdb0', '#a5788a'), 1.2);
  }
}

function meadow(c: Brush) {
  const r = dice(21);
  ridge(c, [0, HORIZON, 90, HORIZON - 3, 180, HORIZON + 2, 270, HORIZON - 3, 360, HORIZON], down(c, HORIZON, H, '#b6b654', '#7fa04e', '#4f8450', '#2f5f4c'));
  // Broad gouache strokes
  for (let i = 0; i < 150; i++) {
    const y = r(HORIZON + 6, H);
    c.globalAlpha = r(0.05, 0.16);
    oval(c, r(-10, W + 10), y, r(14, 52), r(1.5, 5), r() > 0.45 ? '#ffe48a' : '#1f4a4a', 0, r(-0.06, 0.06));
  }
  c.globalAlpha = 1;
  // Trodden path to the Nest
  c.fillStyle = down(c, HORIZON, 610, 'rgba(240,190,120,.75)', 'rgba(205,146,96,.55)');
  c.beginPath();
  c.moveTo(262, HORIZON);
  c.bezierCurveTo(250, 490, 120, 500, 116, 572);
  c.bezierCurveTo(116, 622, 246, 622, 244, 578);
  c.bezierCurveTo(240, 510, 286, 500, 280, HORIZON);
  c.fill();
  for (let i = 0; i < 26; i++) oval(c, r(130, 232), r(548, 612), r(1, 3), r(0.6, 1.4), i % 2 ? 'rgba(255,226,170,.6)' : 'rgba(110,64,70,.35)');
  // Light the low sun lays over the grass
  c.fillStyle = glow(c, SUN.x, HORIZON - 6, 170, 'rgba(255,226,140,.55)', 'rgba(255,200,120,.18)', 'rgba(255,200,120,0)');
  c.fillRect(-BLEED, HORIZON - 4, W + 2 * BLEED, H);
  fence(c);
  haystack(c, 28, HORIZON + 14, 0.85);
  pumpkin(c, 58, HORIZON + 15, 0.8);
  pumpkin(c, 72, HORIZON + 18, 0.6);
  pumpkin(c, 346, HORIZON + 16, 0.9);
  for (let i = 0; i < 64; i++) {
    const y = r(HORIZON + 14, 630);
    const x = r(0, W);
    if (Math.hypot(x - 180, (y - 582) * 1.6) < 62) continue;
    if (i % 3) tuft(c, x, y, 0.55 + (y - HORIZON) / 330, i % 2 ? '#3d7049' : '#a9bd5c');
    else flower(c, x, y, ['#fff3e0', '#ff9fb0', '#c7a2f0'][i % 9 / 3 | 0], 0.7 + (y - HORIZON) / 400);
  }
}

function foreground(c: Brush) {
  const r = dice(5);
  for (let x = -BLEED; x < W + BLEED; x += 3.4) {
    // Lower in the middle, so it frames the Nest instead of hiding it.
    const edge = Math.abs(x - W / 2) / (W / 2);
    const h = r(5, 10) + edge * edge * r(8, 22);
    stroke(c, [x, 30 + BLEED, x + r(-2, 2), 30 - h * 0.6, x + r(-6, 6), 30 - h], r() > 0.5 ? '#1f4445' : '#2b5648', 2.4);
  }
  for (const [x, y] of [[14, 14], [34, 20], [338, 12], [350, 19], [322, 21]]) flower(c, x, y, '#ffb0a0', 1.5);
}

export function bakeScenery(scene: Phaser.Scene) {
  const page = { w: W + 2 * BLEED, h: H + 2 * BLEED, px: BLEED, py: BLEED };
  bake(scene, 'sky', page, sky);
  bake(scene, 'land', page, (c) => { land(c); meadow(c); });
  bake(scene, 'foreground', { w: W + 2 * BLEED, h: 30 + BLEED, px: BLEED, py: 30 }, (c) => { c.translate(0, -30); foreground(c); });
  bake(scene, 'sails', { w: 72, h: 72 }, sails);
  bake(scene, 'cloud0', { w: 130, h: 64 }, (c) => cloud(c, [[-38, 8, 14], [-18, -4, 19], [8, -8, 22], [32, 4, 17], [48, 11, 10], [6, 10, 16], [-20, 12, 13]]));
  bake(scene, 'cloud1', { w: 100, h: 50 }, (c) => cloud(c, [[-28, 6, 11], [-10, -3, 15], [12, 0, 14], [30, 7, 10], [4, 9, 11]]));
  bake(scene, 'cloud2', { w: 76, h: 36 }, (c) => cloud(c, [[-20, 5, 8], [-4, -1, 11], [14, 4, 9], [26, 7, 5]]));
  bake(scene, 'vignette', page, (c) => {
    const g = c.createRadialGradient(W / 2, H * 0.52, H * 0.34, W / 2, H * 0.52, H * 0.66);
    g.addColorStop(0, 'rgba(35,16,58,0)');
    g.addColorStop(1, 'rgba(35,16,58,.42)');
    c.fillStyle = g;
    c.fillRect(-BLEED, -BLEED, W + 2 * BLEED, H + 2 * BLEED);
  });
}
