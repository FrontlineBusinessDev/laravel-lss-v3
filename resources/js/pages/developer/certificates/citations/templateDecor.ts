import { mixColor } from '../templatePattern';
import type { TemplateElement } from '../types';
import { PAPERS } from './templateOptions';
import type { DesignKeys, TemplateTheme } from './templateOptions';

const R = Math.SQRT2;

/** Pages are A4 (1:√2), so an equal pixel inset is a different % on each axis. */
const insetBox = (i: number, ls: boolean) => {
  const dy = ls ? i * R : i / R;

  return { x: i, y: dy, width: 100 - 2 * i, height: 100 - 2 * dy };
};

/** The dark theme's light-on-dark palette is unreadable on a light paper, so swap in dark ink and a deeper gold. */
export const readableTheme = (t: TemplateTheme, d: DesignKeys): TemplateTheme =>
  t.id === 'midnight' && d.paper !== 'theme' ? { ...t, main: '#8A6D1F', ink: '#1F2937', muted: '#6B7280' } : t;

export const paperColor = (d: DesignKeys, t: TemplateTheme) => (d.paper === 'theme' ? t.paper : (PAPERS[d.paper] ?? t.paper));

const rect = (id: string, i: number, sw: number, color: string, ls: boolean): TemplateElement =>
  ({ id, type: 'shape', shape: 'rectangle', fill: 'transparent', color, strokeWidth: sw, ...insetBox(i, ls) });

function corners(prefix: string, i: number, size: number, color: string, shape: 'rectangle' | 'circle', ls: boolean): TemplateElement[] {
  const h = ls ? size * R : size / R;
  const off = ls ? i * R : i / R;

  return [[i, off], [100 - i - size, off], [i, 100 - off - h], [100 - i - size, 100 - off - h]].map(([x, y], k) => ({
    id: `${prefix}${k}`, type: 'shape', shape, fill: color, color, strokeWidth: 0, x, y, width: size, height: h,
  }));
}

function borderShapes(style: string, paper: string, t: TemplateTheme, ls: boolean): TemplateElement[] {
  const id = `f-bdr-${style}-${paper}`;
  const m = t.main;
  const a = t.accent;
  const byStyle: Record<string, () => TemplateElement[]> = {
    classic: () => [rect(id, 2.2, 3, m, ls), rect('f-bx1', 4.2, 1, a, ls), ...corners('f-bc', 2.2, 2.4, a, 'rectangle', ls)],
    double: () => [rect(id, 2.2, 2, m, ls), rect('f-bx1', 4.4, 1, m, ls)],
    single: () => [rect(id, 2.5, 3, m, ls)],
    bold: () => [rect(id, 1.6, 14, m, ls)],
    minimal: () => [rect(id, 4, 1, m, ls)],
    ornate: () => [rect(id, 2.5, 2, m, ls), ...corners('f-bc', 1.4, 3, a, 'circle', ls)],
    gold: () => [rect(id, 2.2, 6, a, ls), rect('f-bx1', 4.8, 1, m, ls)],
    inset: () => [rect(id, 2.2, 2, m, ls), rect('f-bx1', 6, 1, m, ls)],
    frame: () => [rect(id, 2.2, 1, a, ls), rect('f-bx1', 4.2, 3, m, ls)],
  };

  return (byStyle[style] ?? byStyle.classic)();
}

const LOGO_W: Record<string, [number, number]> = { s: [14, 12], m: [22, 17], l: [30, 24] };
const LOGO_RATIO = 2000 / 565;

export function buildDecor(d: DesignKeys, t: TemplateTheme, ls: boolean): TemplateElement[] {
  const paper = paperColor(d, t);
  const els: TemplateElement[] = [];

  if (d.bg !== 'none') {
    els.push({ id: `f-pat-${d.bg}`, type: 'pattern', text: d.bg, color: mixColor(t.main, paper, 0.9), x: 0, y: 0, width: 100, height: 100 });
  }

  els.push(...borderShapes(d.border, d.paper, t, ls));

  const w = (LOGO_W[d.logo] ?? LOGO_W.m)[ls ? 1 : 0];
  const dark = t.id === 'midnight' && d.paper === 'theme';
  els.push({
    id: `f-logo-${d.logo}`, type: 'image', src: dark ? '/images/frontline-logo-white.webp' : '/images/frontline-logo.webp',
    x: 50 - w / 2, y: ls ? 5.8 : 5, width: w, height: ls ? (w / LOGO_RATIO) * R : w / LOGO_RATIO / R,
  });

  if (d.seal === 'rosette') {
    const s = 7;
    const h = ls ? s * R : s / R;
    const y = ls ? 86 : 89;
    els.push({ id: 'f-seal', type: 'shape', shape: 'circle', fill: t.accent, color: t.accent, strokeWidth: 2, x: 50 - s / 2, y, width: s, height: h });
    els.push({ id: 'f-seal2', type: 'shape', shape: 'circle', fill: 'transparent', color: paper, strokeWidth: 1.5, x: 50 - s / 2 + 0.8, y: y + (ls ? 1.1 : 0.8), width: s - 1.6, height: h - (ls ? 2.2 : 1.6) });
  }

  return els;
}

export const isDecorId = (id: string) => /^f-(pat|bdr|bx|bc|logo|seal)/.test(id);

/** Form-built templates draw their own border shapes, so the page's default outer border is skipped. */
export const hasOwnBorder = (layout: { id: string }[]) => layout.some((e) => e.id.startsWith('f-bdr-'));
