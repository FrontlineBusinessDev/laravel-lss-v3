export type PatternPrimitive =
  | { t: 'c'; x: number; y: number; r: number }
  | { t: 'l'; p: [number, number, number, number] };

export const PATTERN_KINDS = ['guilloche', 'dots', 'lines', 'grid', 'rings'];

/** Background-pattern strokes in a w×h design space, shared by the HTML preview and the Konva export. */
export function patternPrimitives(kind: string, w: number, h: number): PatternPrimitive[] {
  const out: PatternPrimitive[] = [];

  if (kind === 'dots') {
    for (let x = 20; x < w; x += 40) {
      for (let y = 20; y < h; y += 40) {
        out.push({ t: 'c', x, y, r: 1.6 });
      }
    }
  } else if (kind === 'lines') {
    for (let x = -h; x < w; x += 36) {
      out.push({ t: 'l', p: [x, h, x + h, 0] });
    }
  } else if (kind === 'grid') {
    for (let x = 0; x <= w; x += 30) {
      out.push({ t: 'l', p: [x, 0, x, h] });
    }

    for (let y = 0; y <= h; y += 30) {
      out.push({ t: 'l', p: [0, y, w, y] });
    }
  } else if (kind === 'rings' || kind === 'guilloche') {
    const centers = kind === 'rings' ? [[w / 2, h / 2]] : [[w / 2 - w / 7, h / 2], [w / 2 + w / 7, h / 2], [w / 2, h / 2]];
    const step = kind === 'rings' ? 60 : 70;

    for (const [x, y] of centers) {
      for (let r = step; r < Math.max(w, h); r += step) {
        out.push({ t: 'c', x, y, r });
      }
    }
  }

  return out;
}

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** Blends `a` toward `b` by `k` (0..1) and returns a #rrggbb string. */
export function mixColor(a: string, b: string, k: number): string {
  const [x, y] = [hex(a), hex(b)];

  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
}
