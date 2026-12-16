import { Loader2, Plus, Trash2, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Field, softInputCls } from '@/components/form/Field';
import { Modal } from '@/components/Modal';
import { Switch } from '@/components/Switch';
import { useToast } from '@/components/Toast';
import { apiFetchJson } from '@/lib/apiFetch';
import { cn } from '@/lib/utils';
import { PILL_PRIMARY, PILL_SECONDARY } from '@/pages/developer/batches/ui/BatchDetailParts';
import { CertificateSheet  } from '../CertificatePrint';
import type {CertificateDoc} from '../CertificatePrint';
import type { CertificateTemplate, CertificateType } from '../types';
import { DesignPicker } from './DesignPicker';
import { buildLayout, isFormLayout, maxSignatories, parseForm, SAMPLE_SIGNATURE, templateColors } from './templateForm';
import type { TemplateFormState } from './templateForm';

interface Props {
  open: boolean;
  certificateType: CertificateType;
  initial?: CertificateTemplate | null;
  onClose: () => void;
  onSaved: () => void;
}

const MAX_SIGNATURE_BYTES = 1024 * 1024;
function sampleDoc(type: CertificateType, template: CertificateTemplate): CertificateDoc {
  const trainee = type === 'trainee';

  return {
    key: 'preview',
    recipientName: 'Juan Dela Cruz',
    subtitle: trainee ? 'Sample School — Information Technology' : 'AI Automation for HR',
    citationText: trainee
      ? 'has successfully completed 480 hours of on-the-job training with commendable performance.'
      : 'for actively participating in the seminar.',
    certificateNo: 'PREVIEW-0000',
    issuedDate: 'July 17, 2026',
    achievedOutcomes: ['Design website mockups in Figma', 'Develop responsive web design', 'Apply JavaScript', 'Manage Laravel projects'],
    template,
  };
}

function TemplateFormBody({ certificateType, initial, onClose, onSaved }: Omit<Props, 'open'>) {
  const { showToast } = useToast();
  const [form, setForm] = useState<TemplateFormState>(() => parseForm(initial ?? null, certificateType));
  const [saving, setSaving] = useState(false);
  const legacy = !!initial && !isFormLayout(initial.layout);

  const patch = (p: Partial<TemplateFormState>) => setForm((f) => ({ ...f, ...p }));
  const setSig = (i: number, p: Partial<TemplateFormState['sigs'][number]>) =>
    patch({ sigs: form.sigs.map((s, k) => (k === i ? { ...s, ...p } : s)) });

  const colors = templateColors(form);
  const layout = useMemo(() => buildLayout(form, certificateType), [form, certificateType]);
  const template = useMemo(
    () => ({
      id: initial?.id ?? 0, certificate_type: certificateType, name: form.name, layout, page_size: 'a4', is_default: false,
      orientation: certificateType === 'trainee' ? 'portrait' : 'landscape', background_color: colors.background, border_color: colors.border,
      status: initial?.status ?? 'active', created_at: '', updated_at: '',
    }) as CertificateTemplate,
    [form, layout, certificateType, initial, colors.background, colors.border],
  );
  const doc = useMemo(() => sampleDoc(certificateType, template), [certificateType, template]);

  function upload(i: number, file?: File) {
    if (!file) {
return;
}

    if (!file.type.startsWith('image/') || file.size > MAX_SIGNATURE_BYTES) {
      showToast('Use an image under 1 MB.', 'error');

      return;
    }

    const reader = new FileReader();
    reader.onload = () => setSig(i, { img: String(reader.result) });
    reader.readAsDataURL(file);
  }

  async function save() {
    if (!form.name.trim()) {
return;
}

    setSaving(true);

    try {
      const { orientation, background_color, border_color, page_size } = template;
      const payload = { certificate_type: certificateType, name: form.name.trim(), layout, orientation, page_size, background_color, border_color, status: initial?.status ?? 'active' };
      await apiFetchJson(initial ? `/certificates/templates/${initial.id}` : '/certificates/templates', { method: 'POST', body: JSON.stringify(payload) });
      showToast(`Template "${payload.name}" saved.`, 'success');
      onSaved();
      onClose();
    } catch {
      showToast('Failed to save template.', 'error');
    } finally {
      setSaving(false);
    }
  }

  const toggle = (label: string, on: boolean, set: (v: boolean) => void) => (
    <Switch checked={on} onClick={() => set(!on)} label={<span className="text-sm font-semibold text-ink">{label}</span>} />
  );

  return (
    <Modal open onClose={onClose} variant="soft" title={initial ? 'Edit template' : 'New certificate template'} maxWidth={1080} data-cy="certificate-template-form-modal">
      <div className="mt-4 flex max-h-[calc(90vh-170px)] flex-col gap-5 lg:flex-row">
        <div className="order-2 flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto pr-1 lss-scrollbar lg:order-1 lg:max-w-[360px]">
          {legacy && (
            <p className="rounded-xl border border-warning-100 bg-warning-50 px-3.5 py-2.5 text-[13px] font-semibold text-warning-800">
              This template uses a custom layout. Saving replaces it with the layout built from this form.
            </p>
          )}
          <Field soft label="Template name">
            <input className={softInputCls} value={form.name} onChange={(e) => patch({ name: e.target.value })} placeholder="e.g. Standard OJT Completion" />
          </Field>
          <Field soft label="Heading under “Certificate”">
            <input className={softInputCls} value={form.sub} onChange={(e) => patch({ sub: e.target.value })} />
          </Field>

          <DesignPicker form={form} patch={patch} />

          <Field soft label="Main title">
            <input className={softInputCls} value={form.head} maxLength={28} onChange={(e) => patch({ head: e.target.value })} />
          </Field>
          <Field soft label="Line above the name">
            <input className={softInputCls} value={form.lead} maxLength={40} onChange={(e) => patch({ lead: e.target.value })} placeholder="Default wording" />
          </Field>

          <div className="flex flex-col gap-3">
            {toggle(certificateType === 'trainee' ? 'Show learning outcomes' : 'Show key takeaways', form.outcomes, (v) => patch({ outcomes: v }))}
            {toggle('Show verification QR', form.qr, (v) => patch({ qr: v }))}
          </div>

          <div>
            <div className="mb-2 text-[13px] font-bold text-ink">Signatories</div>
            <div className="flex flex-col gap-2">
              {form.sigs.map((s, i) => (
                <div key={i} className="flex flex-col gap-2 rounded-2xl border border-neutral-200 p-2.5">
                  <div className="flex gap-1.5">
                    <input aria-label="Signatory name" className={cn(softInputCls, 'min-w-0 flex-1')} value={s.n} onChange={(e) => setSig(i, { n: e.target.value })} />
                    <input aria-label="Signatory role" className={cn(softInputCls, 'min-w-0 flex-1')} value={s.r} onChange={(e) => setSig(i, { r: e.target.value })} />
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {s.img && <img src={s.img} alt="" className="h-8 max-w-20 rounded border border-neutral-200 bg-white object-contain" />}
                    <label className={cn(PILL_SECONDARY, 'cursor-pointer')}>
                      <Upload size={14} /> Upload e-signature
                      <input type="file" accept="image/*" className="sr-only" onChange={(e) => {
 upload(i, e.target.files?.[0]); e.target.value = ''; 
}} />
                    </label>
                    <button type="button" className={PILL_SECONDARY} onClick={() => setSig(i, { img: SAMPLE_SIGNATURE })}>Use sample</button>
                    <button type="button" aria-label="Remove signatory" className={cn(PILL_SECONDARY, 'ml-auto')} onClick={() => patch({ sigs: form.sigs.filter((_, k) => k !== i) })}>
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>
              ))}
              {form.sigs.length < maxSignatories(certificateType) && (
                <button type="button" className={cn(PILL_SECONDARY, 'self-start')} onClick={() => patch({ sigs: [...form.sigs, { n: '', r: '', img: '' }] })}>
                  <Plus size={14} /> Add signatory
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="order-1 flex min-w-0 flex-[1.6] flex-col gap-3 overflow-y-auto lss-scrollbar lg:order-2">
          <CertificateSheet variant="preview" doc={doc} maxWidthClass={certificateType === 'trainee' ? 'max-w-sm' : 'max-w-2xl'} />
        </div>
      </div>

      <div className="mt-5 flex gap-2.5">
        <button type="button" className={`${PILL_SECONDARY} flex-1 justify-center`} onClick={onClose}>Cancel</button>
        <button type="button" disabled={!form.name.trim() || saving} className={`${PILL_PRIMARY} flex-[2] justify-center disabled:opacity-60`} onClick={save}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save template
        </button>
      </div>
    </Modal>
  );
}

/** Remounts the body on every open so the form state always starts from the template being edited. */
export function CertificateTemplateForm(props: Props) {
  return props.open ? <TemplateFormBody {...props} /> : null;
}
