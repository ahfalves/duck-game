/** The farm at dusk: sky, clouds, hills, barn, windmill and meadow. */
import type Phaser from 'phaser';
import { WORLD } from '../sim/config';
import { PAINTED } from '../view/screen';
import { bake, dice, down, glow, INK, oval, shape, stroke, type Brush } from './paint';

const { width: W, height: H } = WORLD;
/** Painted past every edge, so that a camera shake never shows a gap. */
const BLEED = 10;
const LEFT = PAINTED.left - BLEED;
const RIGHT = PAINTED.right + BLEED;
const WIDE = RIGHT - LEFT;
/** The farm is strewn in stretches one phone wide; the one in the middle is the phone's. */
const STRETCHES = PAINTED.left < 0 ? [-2, -1, 1, 2, 0] : [0];
/** Where the meadow starts, a little behind the line the goose can walk to. */
export const HORIZON = 448;
export const SUN = { x: 168, y: 398 };
export const MILL = { x: 62, y: 352 };
export const CHIMNEY = { x: -113, y: 372 };

/** The page around the game continues the same sky and meadow. */
export const SKY = ['#231a4a', '#3f2a6b', '#7a3f86', '#c65b87', '#f28b72', '#ffc27a', '#ffe3a1'];

/** Stars and long dry-brush clouds over one stretch of sky. */
function streaks(c: Brush, left: number, seed: number) {
  const r = dice(seed);
  for (let i = 0; i < 46; i++) {
    const y = r(4, 200);
    oval(c, left + r(0, W), y, r(0.4, 1.1), r(0.4, 1.1), `rgba(255,244,214,${(1 - y / 230) * r(0.4, 1)})`);
  }
  // Long dry-brush streaks, warmer towards the sun.
  for (let i = 0; i < 70; i++) {
    const y = r(120, HORIZON - 30);
    const warm = y / HORIZON;
    c.globalAlpha = r(0.03, 0.12);
    oval(c, left + r(-20, W + 20), y, r(30, 110), r(1, 5), warm > 0.6 ? '#fff0c0' : '#ff9fae', 0, r(-0.03, 0.03));
  }
  c.globalAlpha = 1;
}

function sky(c: Brush) {
  c.fillStyle = down(c, 0, HORIZON, ...SKY);
  c.fillRect(LEFT, -BLEED, WIDE, H + 2 * BLEED);
  for (const n of STRETCHES) streaks(c, n * W, 7 + n);
  c.globalAlpha = 1;
  c.fillStyle = glow(c, SUN.x, SUN.y, 190, 'rgba(255,240,180,.95)', 'rgba(255,205,120,.5)', 'rgba(255,150,110,.16)', 'rgba(255,150,110,0)');
  c.fillRect(SUN.x - 190, 0, 380, H);
  if (WIDE > 2 * W) {
    // The band of light along a wide horizon
    c.save();
    c.translate(SUN.x, SUN.y + 20);
    c.scale(4.2, 1);
    c.fillStyle = glow(c, 0, 0, 170, 'rgba(255,226,150,.5)', 'rgba(255,180,120,.2)', 'rgba(255,150,110,0)');
    c.fillRect(-170, -170, 340, 340);
    c.restore();
  }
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
  c.moveTo(LEFT - 99, H + BLEED);
  c.lineTo(LEFT - 99, points[1]);
  for (let i = 0; i < points.length - 2; i += 2) {
    const mx = (points[i] + points[i + 2]) / 2;
    c.quadraticCurveTo(points[i], points[i + 1], mx, (points[i + 1] + points[i + 3]) / 2);
  }
  c.lineTo(RIGHT + 99, points[points.length - 1]);
  c.lineTo(RIGHT + 99, H + BLEED);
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

function farmhouse(c: Brush) {
  c.save();
  c.translate(-130, 434);
  shape(c, () => c.rect(12, -58, 9, 22), '#a5637a', 1.3);
  shape(c, () => c.rect(10, -61, 13, 4), '#6c4a72', 1.2);
  // Porch wing, then the house
  shape(c, () => c.rect(24, -20, 30, 22), down(c, -20, 2, '#f0cfae', '#bf8f98'), 1.4);
  shape(c, () => { c.moveTo(22, -19); c.lineTo(27, -31); c.lineTo(52, -31); c.lineTo(58, -19); c.closePath(); }, '#5a3358', 1.4);
  shape(c, () => { c.moveTo(-26, 2); c.lineTo(-26, -30); c.lineTo(0, -52); c.lineTo(26, -30); c.lineTo(26, 2); c.closePath(); }, down(c, -50, 2, '#ffe6c2', '#cf9fa0'), 1.5);
  shape(c, () => { c.moveTo(-33, -24); c.lineTo(0, -55); c.lineTo(33, -24); c.lineTo(27, -24); c.lineTo(0, -48); c.lineTo(-27, -24); c.closePath(); }, '#6d3f6a', 1.4);
  for (const [x, y] of [[-16, -21], [6, -21], [-5, -39], [33, -15]]) {
    shape(c, () => c.rect(x, y, 10, 10), '#ffe08a', 1.2);
    stroke(c, [x + 5, y, x + 5, y + 10], INK, 0.9);
    stroke(c, [x, y + 5, x + 10, y + 5], INK, 0.9);
  }
  shape(c, () => { c.moveTo(-5, 2); c.lineTo(-5, -5); c.arc(0, -5, 5, Math.PI, 0); c.lineTo(5, 2); }, '#b5444c', 1.2);
  c.restore();
}

function sheep(c: Brush, x: number, y: number, side: number) {
  c.save();
  c.translate(x, y);
  c.scale(side, 1);
  for (const lx of [-4, -1, 3, 6]) stroke(c, [lx, -3, lx, 2], INK, 1.6);
  for (const [dx, dy, r] of [[-5, -6, 4], [0, -8, 4.6], [5, -6.5, 4.2], [0, -4.5, 4.5]]) oval(c, dx, dy, r, r * 0.9, INK);
  for (const [dx, dy, r] of [[-5, -6, 3], [0, -8, 3.6], [5, -6.5, 3.2], [0, -4.5, 3.6]]) oval(c, dx, dy, r, r * 0.9, '#fff0e0');
  oval(c, 10, -6.5, 3, 2.4, '#5a3350', 0.8, 0.5);
  c.restore();
}

function scarecrow(c: Brush, x: number, y: number) {
  c.save();
  c.translate(x, y);
  stroke(c, [0, 2, 0, -30], INK, 3.6);
  stroke(c, [0, 2, 0, -30], '#a5653a', 1.8);
  shape(c, () => { c.moveTo(-17, -26); c.lineTo(17, -24); c.lineTo(16, -19); c.lineTo(6, -19); c.lineTo(7, -5); c.lineTo(-7, -5); c.lineTo(-6, -20); c.lineTo(-17, -21); c.closePath(); }, '#4f7fa0', 1.4);
  shape(c, () => c.rect(-4, -14, 5, 5), '#f09a62', 0.9);
  for (const side of [-1, 1]) for (const d of [-2, 0, 2]) stroke(c, [side * 17, -23, side * 22, -23 + d], '#f3c873', 1.2);
  oval(c, 0, -32, 6, 6, '#f6d79a', 1.4);
  oval(c, -2, -33, 0.9, 1, INK);
  oval(c, 2.4, -33, 0.9, 1, INK);
  stroke(c, [-3, -29.5, 0, -28, 3, -29.5], INK, 1);
  oval(c, 0, -36.5, 10, 2.4, '#8a4a3a', 1.2);
  shape(c, () => { c.moveTo(-5.5, -37); c.lineTo(-3, -45); c.lineTo(4, -44); c.lineTo(5.5, -37); c.closePath(); }, '#8a4a3a', 1.2);
  c.restore();
}

function sunflowers(c: Brush, from: number, to: number) {
  const r = dice(17);
  for (let row = 0; row < 3; row++) {
    for (let x = from + row * 4; x < to; x += 11) {
      const top = 424 + row * 5 - r(6, 11);
      stroke(c, [x, 446, x, top], '#3f6040', 1.6);
      oval(c, x + 3, top + 9, 3, 1.4, '#4f7a46', 0, 0.5);
      for (let i = 0; i < 9; i++) {
        const a = (i * Math.PI * 2) / 9;
        oval(c, x + Math.cos(a) * 3.6, top + Math.sin(a) * 3.6, 2.2, 1.3, '#ffc83d', 0, a);
      }
      oval(c, x, top, 2.5, 2.5, '#6b3b33');
    }
  }
}

function pond(c: Brush, x: number, y: number) {
  oval(c, x, y, 62, 8.5, '#6f5a70');
  oval(c, x, y + 0.5, 58, 7, down(c, y - 7, y + 7, '#ffd08a', '#e0809a', '#6a5a9a'));
  for (const [dx, dy, l] of [[-28, -2, 16], [6, 1, 24], [-10, 4, 14], [34, -1, 10]]) stroke(c, [x + dx, y + dy, x + dx + l, y + dy], 'rgba(255,246,214,.75)', 1);
  for (const [dx, h] of [[-56, 16], [-51, 21], [-46, 14], [50, 18], [55, 13]]) {
    stroke(c, [x + dx, y + 4, x + dx + 1, y + 4 - h], '#3f6040', 1.4);
    oval(c, x + dx + 1, y + 3 - h, 1.5, 3.6, '#7a4634', 0.7);
  }
}

/** A broad oak with a swing. */
function oak(c: Brush, x: number, y: number) {
  c.save();
  c.translate(x, y);
  shape(c, () => { c.moveTo(-9, 2); c.quadraticCurveTo(-4, -16, -6, -36); c.lineTo(7, -36); c.quadraticCurveTo(4, -16, 10, 2); c.closePath(); }, down(c, -36, 2, '#8a5548', '#5a3350'), 1.5);
  for (const sx of [18, 27]) stroke(c, [sx, -36, sx, -7], '#e8c08a', 1);
  stroke(c, [16, -7, 29, -7], INK, 3);
  const crown = [[-26, -42, 16], [26, -42, 17], [-14, -62, 19], [14, -64, 19], [0, -46, 20]];
  for (const [dx, dy, r] of crown) oval(c, dx, dy, r + 1.3, r + 1.3, '#33303f');
  for (const [dx, dy, r] of crown) oval(c, dx, dy, r, r, '#4d5a4a');
  for (const [dx, dy, r] of [[-28, -47, 9], [-15, -68, 11], [14, -71, 11], [28, -48, 9], [0, -50, 10]]) oval(c, dx, dy, r, r * 0.75, '#7c8a4e');
  for (const [dx, dy] of [[-20, -38], [-5, -60], [10, -44], [25, -36], [20, -62]]) oval(c, dx, dy, 2.2, 2.2, '#e2574f');
  c.restore();
}

/** What a wide window adds on both sides of the phone's farm. */
function sides(c: Brush) {
  for (const [x, y, s] of [[-20, 430, 0.9], [-44, 432, 1.1], [-190, 432, 1.1], [-214, 430, 0.9], [-392, 432, 1], [-412, 433, 0.8], [-520, 430, 1.1], [-545, 430, 0.9], [376, 434, 0.9], [596, 434, 0.9], [700, 430, 1.1], [722, 428, 0.9], [860, 432, 1], [884, 433, 1.2]]) tree(c, x, y, s);
  farmhouse(c);
  sunflowers(c, -366, -244);
  scarecrow(c, -226, 444);
  pond(c, 482, 440);
  oak(c, 650, 440);
  for (const [x, y, side] of [[-70, 440, 1], [-470, 441, -1], [-446, 438, 1], [392, 441, -1], [414, 437, 1], [570, 441, -1], [760, 438, 1], [786, 441, -1]]) sheep(c, x, y, side);
}

function land(c: Brush) {
  ridge(c, [-700, 380, -560, 356, -430, 384, -300, 392, -190, 364, -90, 378, 0, 392, 60, 372, 130, 404, 200, 396, 270, 366, 330, 380, 400, 368, 500, 388, 600, 396, 710, 360, 830, 380, 960, 364, 1060, 376], down(c, 366, 440, '#b9698f', '#e39a86'));
  ridge(c, [-700, 404, -580, 410, -460, 396, -340, 414, -220, 402, -100, 412, 0, 412, 50, 402, 120, 420, 190, 424, 260, 404, 320, 408, 400, 402, 500, 418, 620, 402, 740, 416, 860, 400, 980, 412, 1060, 404], down(c, 396, 450, '#7d5a78', '#a87a6c'));
  // Ploughed rows on the near hill
  ridge(c, [-700, 424, -560, 418, -420, 430, -280, 420, -140, 426, 0, 420, 70, 416, 150, 434, 230, 432, 300, 424, 400, 428, 520, 436, 660, 430, 780, 420, 900, 430, 1060, 424], down(c, 412, 460, '#8a8a4e', '#728a48'));
  for (let i = 0; i < 9; i++) stroke(c, [100 + i * 9, 452, 122 + i * 6, 440, 140 + i * 4, 431], 'rgba(255,214,130,.35)', 1.4);
  for (const [x, y, s] of [[16, 424, 0.9], [100, 428, 0.7], [226, 431, 0.8], [244, 434, 1], [344, 432, 1.1]]) tree(c, x, y, s);
  mill(c);
  barn(c);
  if (PAINTED.left < 0) sides(c);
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
    stroke(c, [LEFT, y + rail, RIGHT, y + rail + 1], INK, 4);
    stroke(c, [LEFT, y + rail, RIGHT, y + rail + 1], '#c69a86', 2);
  }
  for (let x = 8 - 26 * Math.ceil((8 - LEFT) / 26); x < RIGHT; x += 26) {
    shape(c, () => { c.moveTo(x - 3, y + 2); c.lineTo(x - 3, y - 16); c.lineTo(x, y - 20); c.lineTo(x + 3, y - 16); c.lineTo(x + 3, y + 2); c.closePath(); }, down(c, y - 20, y, '#f0cdb0', '#a5788a'), 1.2);
  }
}

/** Broad gouache strokes */
function grass(c: Brush, left: number, seed: number) {
  const r = dice(seed);
  for (let i = 0; i < 150; i++) {
    const y = r(HORIZON + 6, H);
    c.globalAlpha = r(0.05, 0.16);
    oval(c, left + r(-10, W + 10), y, r(14, 52), r(1.5, 5), r() > 0.45 ? '#ffe48a' : '#1f4a4a', 0, r(-0.06, 0.06));
  }
  c.globalAlpha = 1;
}

function plants(c: Brush, left: number, seed: number) {
  const r = dice(seed);
  for (let i = 0; i < 64; i++) {
    const y = r(HORIZON + 14, 630);
    const x = left + r(0, W);
    if (Math.hypot(x - 180, (y - 582) * 1.6) < 62) continue;
    if (i % 3) tuft(c, x, y, 0.55 + (y - HORIZON) / 330, i % 2 ? '#3d7049' : '#a9bd5c');
    else flower(c, x, y, ['#fff3e0', '#ff9fb0', '#c7a2f0'][((i % 9) / 3) | 0], 0.7 + (y - HORIZON) / 400);
  }
}

function meadow(c: Brush) {
  const r = dice(21);
  ridge(c, [0, HORIZON, 90, HORIZON - 3, 180, HORIZON + 2, 270, HORIZON - 3, 360, HORIZON], down(c, HORIZON, H, '#b6b654', '#7fa04e', '#4f8450', '#2f5f4c'));
  for (const n of STRETCHES) grass(c, n * W, 21 + n);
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
  c.fillRect(SUN.x - 170, HORIZON - 4, 340, H);
  fence(c);
  haystack(c, 28, HORIZON + 14, 0.85);
  pumpkin(c, 58, HORIZON + 15, 0.8);
  pumpkin(c, 72, HORIZON + 18, 0.6);
  pumpkin(c, 346, HORIZON + 16, 0.9);
  for (const [x, size] of [[-330, 0.8], [-296, 1], [520, 0.95], [556, 0.75], [800, 1]]) haystack(c, x, HORIZON + 14, size);
  for (const [x, size] of [[-130, 0.9], [-114, 0.65], [-420, 0.8], [486, 0.7], [690, 0.9], [706, 0.7]]) pumpkin(c, x, HORIZON + 17, size);
  for (const n of STRETCHES) plants(c, n * W, 40 + n);
}

function foreground(c: Brush) {
  const r = dice(5);
  for (let x = LEFT; x < RIGHT; x += 3.4) {
    // Lower in the middle, so it frames the Nest instead of hiding it.
    const edge = Math.min(1, Math.abs(x - W / 2) / (W / 2));
    const h = r(5, 10) + edge * edge * r(8, 22);
    stroke(c, [x, 30 + BLEED, x + r(-2, 2), 30 - h * 0.6, x + r(-6, 6), 30 - h], r() > 0.5 ? '#1f4445' : '#2b5648', 2.4);
  }
  for (const n of STRETCHES) for (const [x, y] of [[14, 14], [34, 20], [338, 12], [350, 19], [322, 21]]) flower(c, x + n * W, y, '#ffb0a0', 1.5);
}

export function bakeScenery(scene: Phaser.Scene) {
  const page = { w: WIDE, h: H + 2 * BLEED, px: -LEFT, py: BLEED };
  bake(scene, 'sky', page, sky);
  bake(scene, 'land', page, (c) => { land(c); meadow(c); });
  bake(scene, 'foreground', { w: WIDE, h: 30 + BLEED, px: -LEFT, py: 30 }, (c) => { c.translate(0, -30); foreground(c); });
  bake(scene, 'sails', { w: 72, h: 72 }, sails);
  bake(scene, 'cloud0', { w: 130, h: 64 }, (c) => cloud(c, [[-38, 8, 14], [-18, -4, 19], [8, -8, 22], [32, 4, 17], [48, 11, 10], [6, 10, 16], [-20, 12, 13]]));
  bake(scene, 'cloud1', { w: 100, h: 50 }, (c) => cloud(c, [[-28, 6, 11], [-10, -3, 15], [12, 0, 14], [30, 7, 10], [4, 9, 11]]));
  bake(scene, 'cloud2', { w: 76, h: 36 }, (c) => cloud(c, [[-20, 5, 8], [-4, -1, 11], [14, 4, 9], [26, 7, 5]]));
  bake(scene, 'vignette', { w: W, h: H }, (c) => {
    const g = c.createRadialGradient(0, H * 0.02, H * 0.34, 0, H * 0.02, H * 0.66);
    g.addColorStop(0, 'rgba(35,16,58,0)');
    g.addColorStop(1, 'rgba(35,16,58,.42)');
    c.fillStyle = g;
    c.fillRect(-W / 2, -H / 2, W, H);
  });
}
