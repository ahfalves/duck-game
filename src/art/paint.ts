/** The brushes: every picture is painted once on a canvas, then used as a texture. */
import type Phaser from 'phaser';

export type Brush = CanvasRenderingContext2D;

/** Canvas pixels per world unit, so that the art stays sharp on large and dense screens. */
export const RES = Math.min(3, Math.max(2, Math.ceil((window.screen.height * window.devicePixelRatio) / 640)));

/** Scale that brings a painted texture back to world units. */
export const UNIT = 1 / RES;

/** The outline of everything alive: dark plum, never black. */
export const INK = '#43203c';

const pivots = new Map<string, [number, number]>();

interface Sheet { w: number; h: number; /** Where (0, 0) falls on the sheet; the centre if left out. */ px?: number; py?: number }

/** Paints a texture. (0, 0) in `paint` is the pivot the picture is placed and rotated by. */
export function bake(scene: Phaser.Scene, key: string, { w, h, px = w / 2, py = h / 2 }: Sheet, paint: (c: Brush) => void) {
  if (scene.textures.exists(key)) return;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w * RES);
  canvas.height = Math.ceil(h * RES);
  const c = canvas.getContext('2d')!;
  c.scale(RES, RES);
  c.translate(px, py);
  c.lineJoin = c.lineCap = 'round';
  paint(c);
  scene.textures.addCanvas(key, canvas);
  pivots.set(key, [px / w, py / h]);
}

/** Places a baked picture, in world units, by its pivot. */
export function picture(scene: Phaser.Scene, key: string, x = 0, y = 0) {
  const [ox, oy] = pivots.get(key)!;
  return scene.add.image(x, y, key).setOrigin(ox, oy).setScale(UNIT);
}

export function shape(c: Brush, path: () => void, fill?: string | CanvasGradient, line = 1.5, ink = INK) {
  c.beginPath();
  path();
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (line) {
    c.strokeStyle = ink;
    c.lineWidth = line;
    c.stroke();
  }
}

export function oval(c: Brush, x: number, y: number, rx: number, ry: number, fill?: string | CanvasGradient, line = 0, turn = 0) {
  shape(c, () => c.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2), fill, line);
}

export function stroke(c: Brush, points: number[], ink: string, width: number) {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  if (points.length === 6) c.quadraticCurveTo(points[2], points[3], points[4], points[5]);
  else for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.strokeStyle = ink;
  c.lineWidth = width;
  c.stroke();
}

export function down(c: Brush, y0: number, y1: number, ...colours: string[]) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  colours.forEach((colour, i) => g.addColorStop(i / (colours.length - 1), colour));
  return g;
}

export function glow(c: Brush, x: number, y: number, r: number, ...colours: string[]) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  colours.forEach((colour, i) => g.addColorStop(i / (colours.length - 1), colour));
  return g;
}

/** The same "random" numbers on every start, so the farm always looks the same. */
export function dice(seed: number) {
  return (min = 0, max = 1) => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return min + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (max - min);
  };
}
