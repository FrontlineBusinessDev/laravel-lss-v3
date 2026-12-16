export type CertificateAppliesTo = 'trainee' | 'seminar' | 'both';
export type CertificateStatus = 'active' | 'inactive';
export type CertificateType = 'trainee' | 'seminar';

export interface CertificateCitation {
  id: number;
  title: string;
  applies_to: CertificateAppliesTo;
  body_text: string;
  status: CertificateStatus;
  critical: boolean;
  created_by?: number | null;
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
}

/** `pattern` is a background decoration; its kind (dots, lines, grid, rings, guilloche) lives in `text`, stroke colour in `color`. */
export type TemplateElementType = 'text' | 'image' | 'qr' | 'line' | 'outcomes' | 'shape' | 'signature' | 'pattern';
export type TemplateAlign = 'left' | 'center' | 'right';
export type TemplateShapeKind = 'rectangle' | 'circle';

export interface TemplateElement {
  id: string;
  type: TemplateElementType;
  token?: string;
  text?: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  /** Degrees, clockwise. Defaults to 0 when unset. */
  rotation?: number;
  /** Image URL for `type: 'image'`/`type: 'signature'` elements — pasted, not uploaded (v1). May be a data URL after cropping. */
  src?: string;
  fontSize?: number;
  fontWeight?: 'normal' | 'bold';
  /** Font family for `type: 'text'` elements — a curated Google/web-safe list. Unset = default sans-serif. */
  fontFamily?: string;
  align?: TemplateAlign;
  color?: string;
  /** Column count for `type: 'outcomes'` elements — defaults to 2. */
  columns?: number;
  /** Rectangle or circle for `type: 'shape'` elements. */
  shape?: TemplateShapeKind;
  /** Fill color for `type: 'shape'` elements. */
  fill?: string;
  /** Stroke width for `type: 'shape'`/`type: 'line'` elements. */
  strokeWidth?: number;
}

export interface CertificateTemplate {
  id: number;
  certificate_type: CertificateType;
  name: string;
  layout: TemplateElement[];
  page_size: 'a4' | 'letter';
  orientation: 'portrait' | 'landscape';
  is_default: boolean;
  background_color?: string | null;
  border_color?: string | null;
  status: CertificateStatus;
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
}

interface IssuedCertificate {
  id: number;
  certificate_no: string;
  issued_at: string | null;
  citation?: { id: number; title: string; body_text?: string } | null;
  template?: CertificateTemplate | null;
  issued_by?: { id: number; name: string } | null;
  learning_outcomes_snapshot?: { id: number; title: string }[] | null;
  verification_url?: string | null;
}

export interface TraineeCertificateRow {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  required_hours: string;
  completed_hours: string;
  batch?: { id: number; batch_code: string } | null;
  school?: { id: number; school_name: string } | null;
  academic_program?: { id: number; name: string } | null;
  certificate?: IssuedCertificate | null;
  [key: string]: unknown;
}

export interface SeminarCertificateRow {
  id: number;
  name: string;
  email: string;
  seminar?: { id: number; topic: string } | null;
  certificate?: IssuedCertificate | null;
  [key: string]: unknown;
}

export function traineeCertName(row: TraineeCertificateRow): string {
  return `${row.first_name} ${row.last_name}`.trim();
}

export type TraineeCertStatus = 'issued' | 'not_issued' | 'not_eligible';
export type SeminarCertStatus = 'issued' | 'not_issued';

export function traineeCertStatus(row: TraineeCertificateRow): TraineeCertStatus {
  if (row.certificate?.issued_at) return 'issued';
  if (Number(row.completed_hours) >= Number(row.required_hours)) return 'not_issued';
  return 'not_eligible';
}

export function seminarCertStatus(row: SeminarCertificateRow): SeminarCertStatus {
  return row.certificate?.issued_at ? 'issued' : 'not_issued';
}
