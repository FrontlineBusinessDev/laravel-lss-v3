import { zodResolver } from '@hookform/resolvers/zod';
import { MessageSquarePlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
    evaluationSelfQuestionsService,
    evaluationSeminarQuestionsService,
    evaluationTrainerQuestionsService,
} from '@/api-service-layer/admin/evaluation';
import type { EvaluationQuestionInput } from '@/api-service-layer/admin/evaluation';
import { errorInputCls, Field, softInputCls } from '@/components/form/Field';
import { Modal } from '@/components/Modal';
import { useToast } from '@/components/Toast';
import {
    PILL_PRIMARY,
    PILL_SECONDARY,
} from '@/pages/developer/batches/ui/BatchDetailParts';
import type {
    EvaluationSeminarQuestion,
    EvaluationTrainerQuestion,
} from '@/types/modules/evaluation/evaluation';
import { TYPE_LABEL } from './QuestionRow';

export { TYPE_LABEL };

// Mirrors EvaluationTrainerQuestionnaire::storeRules().
const schema = z.object({
    question: z.string().trim().min(1, 'Question is required.'),
    type: z.enum(['rating', 'text']),
    section: z.string().trim().max(255, 'Max 255 characters.'),
    is_critical: z.boolean(),
    order: z.string().regex(/^\d*$/, 'Whole number only.'),
});

type FormValues = z.infer<typeof schema>;

interface Props {
    category: 'Trainer' | 'Self' | 'Seminar';
    /** The currently-selected set's value — every new question is created under it. */
    categoryValue: number | string | null;
    /** Name of that set, shown in the subtitle. */
    setName: string;
    open: boolean;
    onClose: () => void;
    row: EvaluationTrainerQuestion | EvaluationSeminarQuestion | null;
}

function defaults(row: Props['row']): FormValues {
    return {
        question: row?.question ?? '',
        type: row?.type ?? 'rating',
        section: row?.section ?? '',
        is_critical: row?.is_critical ?? false,
        order: row ? String(row.order ?? 0) : '',
    };
}

export default function EvaluationQuestionModal({
    category,
    categoryValue,
    setName,
    open,
    onClose,
    row,
}: Props) {
    const { showToast } = useToast();
    const [saving, setSaving] = useState(false);
    const isEdit = row !== null;
    const service = {
        Trainer: evaluationTrainerQuestionsService,
        Self: evaluationSelfQuestionsService,
        Seminar: evaluationSeminarQuestionsService,
    }[category];

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: defaults(row),
    });

    useEffect(() => {
        if (open) {
            reset(defaults(row));
        }
    }, [open, row, reset]);

    async function onSubmit(values: FormValues) {
        const payload: EvaluationQuestionInput = {
            question: values.question,
            type: values.type,
            section: values.section || 'General',
            is_critical: values.is_critical,
            ...(isEdit && values.order !== ''
                ? { order: Number(values.order) }
                : {}),
            ...(category !== 'Seminar'
                ? { academic_industry_id: Number(categoryValue) }
                : { category: String(categoryValue) }),
        };

        setSaving(true);

        try {
            await (isEdit && row
                ? service.update(row.id, payload)
                : service.create(payload));
            showToast(
                isEdit ? 'Question updated.' : 'Question added.',
                'success',
            );
            onClose();
        } catch (error) {
            showToast(
                error instanceof Error
                    ? error.message
                    : 'Failed to save the question.',
                'error',
            );
        } finally {
            setSaving(false);
        }
    }

    const cls = (key: keyof FormValues) =>
        `${softInputCls} ${errors[key] ? errorInputCls : ''}`;

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={isEdit ? 'Edit question' : 'Add question'}
            description={`${isEdit ? 'In' : 'Added to'} "${setName}"`}
            maxWidth={520}
            variant="soft"
            icon={<MessageSquarePlus size={20} />}
        >
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex flex-col gap-1"
                noValidate
            >
                <Field
                    soft
                    label="Question"
                    required
                    error={errors.question?.message}
                >
                    <input
                        {...register('question')}
                        placeholder={
                            {
                                Trainer: 'e.g. The trainer explains topics clearly',
                                Self: 'e.g. I complete my tasks on time',
                                Seminar:
                                    'e.g. The resource speaker was knowledgeable and engaging',
                            }[category]
                        }
                        className={cls('question')}
                    />
                </Field>
                <div className="grid grid-cols-1 gap-x-3.5 sm:grid-cols-2">
                    <Field soft label="Answer type" required>
                        <select {...register('type')} className={softInputCls}>
                            <option value="rating">{TYPE_LABEL.rating}</option>
                            <option value="text">{TYPE_LABEL.text}</option>
                        </select>
                    </Field>
                    <Field
                        soft
                        label="Category"
                        error={errors.section?.message}
                    >
                        <input
                            {...register('section')}
                            placeholder="General"
                            className={cls('section')}
                        />
                    </Field>
                </div>
                {isEdit && (
                    <Field soft label="Order" error={errors.order?.message}>
                        <input
                            {...register('order')}
                            inputMode="numeric"
                            className={cls('order')}
                        />
                    </Field>
                )}
                <label className="mb-3 flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-semibold text-ink">
                    <input
                        type="checkbox"
                        {...register('is_critical')}
                        className="h-[18px] w-[18px] accent-brand-500"
                    />
                    Mark as critical
                </label>
                <div className="flex gap-2.5">
                    <button
                        type="button"
                        onClick={onClose}
                        className={`${PILL_SECONDARY} flex-1 justify-center`}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={saving}
                        className={`${PILL_PRIMARY} flex-1 justify-center disabled:opacity-50`}
                    >
                        {isEdit ? 'Save changes' : 'Add question'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
