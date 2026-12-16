import type { CertificateTemplate, CertificateType, TemplateElement } from '../types';
import { buildDecor, paperColor, readableTheme } from './templateDecor';
import { customTheme, CUSTOM_THEME, DEFAULT_DESIGN, THEMES } from './templateOptions';
import type { DesignKeys, TemplateTheme } from './templateOptions';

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
  design: DesignKeys;
  outcomes: boolean;
  qr: boolean;
  sigs: TemplateSignatory[];
}

export const SAMPLE_SIGNATURE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 60"><path d="M8 40 C20 5 30 55 44 28 S62 8 70 34 S92 50 100 22 S128 40 152 24" fill="none" stroke="#1f2937" stroke-width="3" stroke-linecap="round"/></svg>',
  );

export const maxSignatories = (type: CertificateType) => (type === 'trainee' ? 3 : 2);

export const themeOf = (f: TemplateFormState): TemplateTheme =>
  f.themeId === CUSTOM_THEME ? customTheme(f.main, f.accent) : (THEMES.find((t) => t.id === f.themeId) ?? THEMES[0]);

/** Page background + container border colours saved on the template row. */
export const templateColors = (f: TemplateFormState) => ({ background: paperColor(f.design, themeOf(f)), border: themeOf(f).main });

export function defaultForm(type: CertificateType): TemplateFormState {
  return {
    name: '',
    sub: type === 'trainee' ? 'of Completion' : 'of Attendance',
    head: 'Certificate',
    lead: '',
    themeId: THEMES[0].id,
    main: THEMES[0].main,
    accent: THEMES[0].accent,
    design: { ...DEFAULT_DESIGN },
    outcomes: true,
    qr: true,
    sigs: [
      { n: 'Program Director', r: 'Program Director', img: '' },
      { n: 'Training Coordinator', r: 'Training Coordinator', img: '' },
    ].slice(0, maxSignatories(type)),
  };
}

const DEFAULT_LEAD = 'This certificate is proudly presented to';

type Pos = [number, number];

const SCRIPT_FONTS = ['Great Vibes', 'Pinyon Script'];

export function buildLayout(f: TemplateFormState, type: CertificateType): TemplateElement[] {
  const ls = type === 'seminar';
  const t = readableTheme(themeOf(f), f.design);
  const y = (p: Pos) => p[ls ? 1 : 0];
  const text = (id: string, ty: Pos, e: Partial<TemplateElement>): TemplateElement => ({
    id, type: 'text', x: 10, y: y(ty), width: 80, align: 'center', ...e,
  });
  const scriptName = SCRIPT_FONTS.some((s) => f.design.nameFont.includes(s));
  const els: TemplateElement[] = [
    ...buildDecor(f.design, t, ls),
    text('f-title', [13.5, 14], { text: f.head.toUpperCase(), fontSize: 36, fontWeight: 'bold', color: t.main, fontFamily: f.design.headFont }),
    text('f-sub', [20.5, 23.5], { text: f.sub, fontSize: 15, color: t.accent, fontFamily: f.design.headFont }),
    text('f-lead', [26, 31], { text: f.lead.trim() || DEFAULT_LEAD, fontSize: 11, color: t.muted }),
    text('f-name', [30.5, 36], { token: 'recipientName', fontSize: scriptName ? 36 : 28, fontWeight: scriptName ? 'normal' : 'bold', color: t.ink, fontFamily: f.design.nameFont }),
    text('f-org', [39.5, 47], { token: 'subtitle', fontSize: 11, color: t.muted }),
    text('f-cit', [43, 52], { token: 'citationText', fontSize: 12, color: t.ink, x: ls ? 20 : 15, width: ls ? 60 : 70 }),
  ];

  if (f.outcomes) {
    els.push({ id: 'f-out', type: 'outcomes', x: ls ? 20 : 12, y: y([54, 61.5]), width: ls ? 60 : 76, height: ls ? 12 : 20, fontSize: 10, columns: 2, color: t.ink });
  }

  const n = f.sigs.length;
  const w = 24;

  f.sigs.forEach((s, i) => {
    const x = ((i + 1) * 100) / (n + 1) - w / 2;
    const base = y([79, 74]);
    const id = `f-sig${i}`;

    if (s.img) {
      els.push({ id: `${id}-img`, type: 'signature', x: x + 4, y: base, width: w - 8, height: ls ? 8 : 5.5, src: s.img });
    }

    els.push({ id: `${id}-line`, type: 'line', x, y: base + (ls ? 9 : 6.2), width: w, color: t.main, strokeWidth: 1 });
    els.push(text(`${id}-name`, [base + 7, base + 10], { x, width: w, text: s.n, fontSize: 10, fontWeight: 'bold', color: t.ink }));
    els.push(text(`${id}-role`, [base + 9.6, base + 13], { x, width: w, text: s.r, fontSize: 9, color: t.muted }));
  });

  if (f.qr) {
    els.push({ id: 'f-qr', type: 'qr', x: 7, y: y([90, 80]), width: ls ? 8.5 : 12, height: ls ? 12 : 8.5 });
  }

  els.push(text('f-no', [92, 90], { token: 'certificateNo', x: 62, width: 30, align: 'right', fontSize: 8, color: t.muted }));
  els.push(text('f-date', [94, 93.5], { token: 'issuedDate', x: 62, width: 30, align: 'right', fontSize: 8, color: t.muted }));

  return els;
}

/** True when the saved layout was produced by this form (so it can be edited by it). */
export const isFormLayout = (layout: TemplateElement[]) => layout.some((e) => e.id === 'f-title');

const toTitle = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

function parseDesign(layout: TemplateElement[], base: DesignKeys): DesignKeys {
  const el = (id: string) => layout.find((e) => e.id === id);
  const bdr = layout.find((e) => /^f-bdr-\w+-\w+$/.test(e.id))?.id.split('-');
  const pat = layout.find((e) => e.id.startsWith('f-pat-'))?.id.slice(6);
  const logo = layout.find((e) => e.id.startsWith('f-logo-'))?.id.slice(7);

  return {
    border: bdr?.[2] ?? base.border,
    paper: bdr?.[3] ?? base.paper,
    bg: pat ?? 'none',
    seal: el('f-seal') ? 'rosette' : 'none',
    logo: logo ?? base.logo,
    headFont: el('f-title')?.fontFamily ?? base.headFont,
    nameFont: el('f-name')?.fontFamily ?? base.nameFont,
  };
}

export function parseForm(t: CertificateTemplate | null, type: CertificateType): TemplateFormState {
  const base = defaultForm(type);

  if (!t) {
    return base;
  }

  const main = t.border_color || base.main;
  const theme = THEMES.find((x) => x.main.toLowerCase() === main.toLowerCase());
  const form: TemplateFormState = { ...base, name: t.name, main, themeId: theme?.id ?? CUSTOM_THEME, accent: theme?.accent ?? base.accent };

  if (!isFormLayout(t.layout)) {
    return form;
  }

  const el = (id: string) => t.layout.find((e) => e.id === id);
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
    design: parseDesign(t.layout, base.design),
    outcomes: !!el('f-out'),
    qr: !!el('f-qr'),
    sigs,
  };
}
