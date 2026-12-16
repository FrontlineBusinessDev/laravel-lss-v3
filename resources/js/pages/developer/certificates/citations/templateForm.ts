import type { CertificateTemplate, CertificateType, TemplateElement } from '../types';

export interface TemplateSignatory {
  n: string;
  r: string;
  img: string;
}

export interface TemplateFormState {
  name: string;
  sub: string;
  head: string;
  lead: string;
  themeId: string;
  main: string;
  accent: string;
  headFont: string;
  nameFont: string;
  outcomes: boolean;
  qr: boolean;
  sigs: TemplateSignatory[];
}

export const CUSTOM_THEME = 'custom';

export const THEMES = [
  { id: 'royal', label: 'Royal blue', main: '#1E40AF', accent: '#B8912F' },
  { id: 'navy', label: 'Navy', main: '#0B3D66', accent: '#B8912F' },
  { id: 'burgundy', label: 'Burgundy', main: '#7F1D1D', accent: '#B8912F' },
  { id: 'forest', label: 'Forest', main: '#14532D', accent: '#B8912F' },
  { id: 'teal', label: 'Teal', main: '#0F766E', accent: '#B45309' },
  { id: 'purple', label: 'Purple', main: '#5B21B6', accent: '#B8912F' },
  { id: 'rose', label: 'Rose', main: '#9F1239', accent: '#B8912F' },
  { id: 'charcoal', label: 'Charcoal', main: '#111827', accent: '#6B7280' },
];

export const HEAD_FONTS = [
  { label: 'Serif', value: 'Georgia, serif' },
  { label: 'Sans', value: 'Inter, Arial, sans-serif' },
];

export const NAME_FONTS = [
  { label: 'Serif', value: 'Georgia, serif' },
  { label: 'Sans', value: 'Inter, Arial, sans-serif' },
  { label: 'Script', value: "'Brush Script MT', cursive" },
];

export const SAMPLE_SIGNATURE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 60"><path d="M8 40 C20 5 30 55 44 28 S62 8 70 34 S92 50 100 22 S128 40 152 24" fill="none" stroke="#1f2937" stroke-width="3" stroke-linecap="round"/></svg>',
  );

export const maxSignatories = (type: CertificateType) => (type === 'trainee' ? 3 : 2);

export function defaultForm(type: CertificateType): TemplateFormState {
  return {
    name: '',
    sub: type === 'trainee' ? 'of Completion' : 'of Attendance',
    head: 'Certificate',
    lead: '',
    themeId: 'royal',
    main: THEMES[0].main,
    accent: THEMES[0].accent,
    headFont: HEAD_FONTS[0].value,
    nameFont: NAME_FONTS[2].value,
    outcomes: true,
    qr: true,
    sigs: [
      { n: 'Program Director', r: 'Program Director', img: '' },
      { n: 'Training Coordinator', r: 'Training Coordinator', img: '' },
    ].slice(0, maxSignatories(type)),
  };
}

const DEFAULT_LEAD = 'This certificate is proudly presented to';
const MUTED = '#4b5563';

type Pos = [number, number];

/** Positions as [portrait, landscape] pairs, in percent of the page. */
function at(v: [number, number], landscape: boolean): number {
  return v[landscape ? 1 : 0];
}

export function buildLayout(f: TemplateFormState, type: CertificateType): TemplateElement[] {
  const ls = type === 'seminar';
  const y = (p: Pos) => at(p, ls);
  const text = (id: string, ty: Pos, t: Partial<TemplateElement>): TemplateElement => ({
    id, type: 'text', x: 10, y: y(ty), width: 80, align: 'center', ...t,
  });
  const els: TemplateElement[] = [
    text('f-title', [11, 11], { text: f.head.toUpperCase(), fontSize: 36, fontWeight: 'bold', color: f.main, fontFamily: f.headFont }),
    text('f-sub', [18.5, 21], { text: f.sub, fontSize: 15, color: f.accent, fontFamily: f.headFont }),
    text('f-lead', [24.5, 29], { text: f.lead.trim() || DEFAULT_LEAD, fontSize: 11, color: MUTED }),
    text('f-name', [29.5, 34], { token: 'recipientName', fontSize: 28, fontWeight: 'bold', color: '#111827', fontFamily: f.nameFont }),
    text('f-org', [38, 45], { token: 'subtitle', fontSize: 11, color: MUTED }),
    text('f-cit', [41, 50], { token: 'citationText', fontSize: 12, color: '#1f2937', x: ls ? 20 : 15, width: ls ? 60 : 70 }),
  ];

  if (f.outcomes) {
    els.push({ id: 'f-out', type: 'outcomes', x: ls ? 20 : 12, y: y([52, 60]), width: ls ? 60 : 76, height: ls ? 14 : 20, fontSize: 10, columns: 2, color: '#1f2937' });
  }

  const n = f.sigs.length;
  const w = 24;

  f.sigs.forEach((s, i) => {
    const x = ((i + 1) * 100) / (n + 1) - w / 2;
    const base = y([80, 74]);
    const id = `f-sig${i}`;

    if (s.img) {
els.push({ id: `${id}-img`, type: 'signature', x: x + 4, y: base, width: w - 8, height: ls ? 8 : 5.5, src: s.img });
}

    els.push({ id: `${id}-line`, type: 'line', x, y: base + (ls ? 9 : 6.2), width: w, color: f.main, strokeWidth: 1 });
    els.push(text(`${id}-name`, [base + 7, base + 10] as Pos, { x, width: w, text: s.n, fontSize: 10, fontWeight: 'bold', color: '#111827' }));
    els.push(text(`${id}-role`, [base + 9.6, base + 13] as Pos, { x, width: w, text: s.r, fontSize: 9, color: MUTED }));
  });

  if (f.qr) {
els.push({ id: 'f-qr', type: 'qr', x: 6, y: y([90, 80]), width: ls ? 8.5 : 12, height: ls ? 12 : 8.5 });
}

  els.push(text('f-no', [92, 90], { token: 'certificateNo', x: 64, width: 30, align: 'right', fontSize: 8, color: MUTED }));
  els.push(text('f-date', [94, 93.5], { token: 'issuedDate', x: 64, width: 30, align: 'right', fontSize: 8, color: MUTED }));

  return els;
}

/** True when the saved layout was produced by this form (so it can be edited by it). */
export const isFormLayout = (layout: TemplateElement[]) => layout.some((e) => e.id === 'f-title');

export function parseForm(t: CertificateTemplate | null, type: CertificateType): TemplateFormState {
  const base = defaultForm(type);

  if (!t) {
return base;
}

  const el = (id: string) => t.layout.find((e) => e.id === id);
  const main = t.border_color || base.main;
  const theme = THEMES.find((x) => x.main.toLowerCase() === main.toLowerCase());
  const form: TemplateFormState = { ...base, name: t.name, main, themeId: theme?.id ?? CUSTOM_THEME, accent: theme?.accent ?? base.accent };

  if (!isFormLayout(t.layout)) {
return form;
}

  const lead = el('f-lead')?.text;
  const sigs: TemplateSignatory[] = [];

  for (let i = 0; el(`f-sig${i}-name`); i++) {
    sigs.push({ n: el(`f-sig${i}-name`)?.text ?? '', r: el(`f-sig${i}-role`)?.text ?? '', img: el(`f-sig${i}-img`)?.src ?? '' });
  }

  return {
    ...form,
    sub: el('f-sub')?.text ?? form.sub,
    head: toTitle(el('f-title')?.text ?? form.head),
    lead: lead === DEFAULT_LEAD ? '' : (lead ?? ''),
    accent: el('f-sub')?.color ?? form.accent,
    headFont: el('f-title')?.fontFamily ?? form.headFont,
    nameFont: el('f-name')?.fontFamily ?? form.nameFont,
    outcomes: !!el('f-out'),
    qr: !!el('f-qr'),
    sigs,
  };
}

const toTitle = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
