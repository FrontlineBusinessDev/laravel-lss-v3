import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { Upload } from 'lucide-react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { ApiError } from '@/api-service-layer/client';
import { documentsService } from '@/api-service-layer/developer/documents';
import { errorInputCls, Field, softInputCls } from '@/components/form/Field';
import { Modal } from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { AsyncSelectField } from '@/hooks/use-async-select-field';
import { cn } from '@/lib/utils';
import { PILL_PRIMARY, PILL_SECONDARY } from '@/pages/developer/batches/ui/BatchDetailParts';
import { DOCUMENT_TYPE_FILTER_PAIRS } from '@/types/modules/developer/documents';
import { loadLookupOptions } from '@/types/reusable/fields';

const MAX_MB = 5;
const EXT = /\.(pdf|docx?|png|jpe?g)$/i;

// Mirrors TraineeDocumentsController::uploadDocument(): known type, pdf/doc/docx/jpg/png file up to 5 MB.
const schema = z.object({
    traineeId: z.string().min(1, 'Choose a trainee.'),
    type: z.string().min(1, 'Choose a document type.'),
    file: z.custom<File | null>().superRefine((f, ctx) => {
        if (!(f instanceof File)) {
return ctx.addIssue({ code: 'custom', message: 'Attach a file to upload.' });
}

        if (!EXT.test(f.name)) {
ctx.addIssue({ code: 'custom', message: 'Use a PDF, Word or image file.' });
}

        if (f.size > MAX_MB * 1024 * 1024) {
ctx.addIssue({ code: 'custom', message: `File is larger than ${MAX_MB} MB.` });
}
    }),
});
type Values = z.infer<typeof schema>;

const TYPES = DOCUMENT_TYPE_FILTER_PAIRS.filter((p) => p.value);

export function UploadDocumentModal({ open, onClose, }: { open: boolean; onClose: () => void }) {
    const { showToast } = useToast();
    const queryClient = useQueryClient();
    const { control, register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<Values>({
        resolver: zodResolver(schema),
        defaultValues: { traineeId: '', type: '', file: null },
    });
    const file = useWatch({ control, name: 'file' });
    const close = () => {
 reset(); onClose(); 
};

    const submit = handleSubmit(async (v) => {
        const body = new FormData();
        body.append('document_type', v.type);
        body.append('file', v.file as File);

        try {
            await documentsService.upload(Number(v.traineeId), body);
            // The table's list query key is [[apiQueryKey], params] (see use-crud.ts), hence the nested array.
            await Promise.all([[['documents']], ['documents-overview'], ['documents-checklist']].map((queryKey) => queryClient.invalidateQueries({ queryKey })));
            showToast('Document uploaded', 'success');
            close();
        } catch (err) {
            setError('root', { message: err instanceof ApiError ? err.message : 'Upload failed. Please try again.' });
        }
    });

    return (
        <Modal open={open} onClose={close} title="Upload document" variant="soft" maxWidth={520} icon={<Upload size={20} />}>
            <form onSubmit={submit} className="flex flex-col gap-3.5">
                <Field soft label="Trainee" required error={errors.traineeId?.message}>
                    <Controller control={control} name="traineeId" render={({ field }) => (
                        <AsyncSelectField value={field.value} onChange={(v) => field.onChange(String(v ?? ''))} loadOptions={(q) => loadLookupOptions('/trainees', q, 'first_name')} placeholder="Select trainee…" error={errors.traineeId?.message} />
                    )} />
                </Field>
                <Field soft label="Document type" required error={errors.type?.message}>
                    <select {...register('type')} className={cn(softInputCls, errors.type && errorInputCls)}>
                        <option value="">Select document type…</option>
                        {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                </Field>
                <Field soft label="File" required error={errors.file?.message}>
                    <Controller control={control} name="file" render={({ field }) => (
                        <label className={cn('relative flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed bg-neutral-50 p-3.5 text-center', errors.file ? 'border-danger-400' : 'border-neutral-200')}>
                            <input type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" className="sr-only" onChange={(e) => field.onChange(e.target.files?.[0] ?? null)} />
                            <Upload size={18} className="text-brand-600" />
                            <span className="text-sm font-bold break-all text-ink">{file instanceof File ? file.name : 'Choose a file'}</span>
                            <span className="text-xs text-neutral-500">{file instanceof File ? 'Choose a different file' : `PDF, Word or image · up to ${MAX_MB} MB`}</span>
                        </label>
                    )} />
                </Field>
                {errors.root && <p className="text-xs text-danger-600">{errors.root.message}</p>}
                <div className="mt-1.5 flex justify-end gap-2">
                    <button type="button" onClick={close} className={PILL_SECONDARY}>Cancel</button>
                    <button type="submit" disabled={isSubmitting} className={PILL_PRIMARY}>{isSubmitting ? 'Uploading…' : 'Upload'}</button>
                </div>
            </form>
        </Modal>
    );
}
