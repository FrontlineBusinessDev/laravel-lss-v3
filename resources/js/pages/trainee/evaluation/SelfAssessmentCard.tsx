import { CheckCircle2, ClipboardCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { traineeSelfAssessmentService } from '@/api-service-layer/trainee/evaluations';
import { Button } from '@/components/Button';
import { Modal } from '@/components/Modal';
import { useToast } from '@/components/Toast';
import type { SelfAssessmentState } from '@/types/modules/evaluation/trainer-evaluation';
import { EvaluationQuestionFields } from './EvaluationQuestionFields';

const TEXTAREA =
    'w-full resize-none rounded-md border border-neutral-200 bg-white px-2.5 py-2 text-sm text-ink transition-colors placeholder:text-neutral-400 hover:border-neutral-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none';

/** Trainee self-assessment: status card plus the answer form (one submission per batch). */
export function SelfAssessmentCard() {
    const { showToast } = useToast();
    const [state, setState] = useState<SelfAssessmentState | null>(null);
    const [failed, setFailed] = useState(false);
    const [open, setOpen] = useState(false);
    const [scores, setScores] = useState<Record<string, number>>({});
    const [texts, setTexts] = useState<Record<string, string>>({});
    const [remarks, setRemarks] = useState('');
    const [saving, setSaving] = useState(false);

    function load() {
        traineeSelfAssessmentService
            .show()
            .then(setState)
            .catch(() => setFailed(true));
    }

    useEffect(load, []);

    function openForm() {
        setScores({});
        setTexts({});
        setRemarks('');
        setOpen(true);
    }

    async function submit() {
        const questions = state?.questions ?? [];
        const missing = questions.some((q) =>
            q.type === 'rating' ? !scores[q.id] : !texts[q.id]?.trim(),
        );

        if (missing) {
            showToast('Answer every question before submitting.', 'error');

            return;
        }

        setSaving(true);

        try {
            await traineeSelfAssessmentService.submit({
                remarks: remarks.trim() || null,
                answers: questions.map((q) =>
                    q.type === 'rating'
                        ? { question_id: q.id, score: scores[q.id] }
                        : {
                              question_id: q.id,
                              text_answer: texts[q.id].trim(),
                          },
                ),
            });
            showToast('Self-assessment submitted.', 'success');
            setOpen(false);
            load();
        } catch (error) {
            showToast(
                error instanceof Error
                    ? error.message
                    : 'Failed to submit self-assessment.',
                'error',
            );
        } finally {
            setSaving(false);
        }
    }

    const questions = state?.questions ?? [];
    let status = 'Loading...';

    if (failed) {
        status = 'Unable to load your self-assessment right now.';
    } else if (state && !state.has_batch) {
        status = 'You are not assigned to a batch yet.';
    } else if (state && !state.submitted && questions.length === 0) {
        status =
            'No self-assessment questions are available for your batch yet.';
    } else if (state?.submitted) {
        status = 'Self-assessment submitted. Thank you!';
    } else if (state) {
        status =
            'Rate your own progress, skills and habits during the program.';
    }

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-neutral-200 bg-white shadow-card p-4">
                <div className="flex items-center gap-2.5">
                    {state?.submitted ? (
                        <CheckCircle2 size={18} className="text-success-600" />
                    ) : (
                        <ClipboardCheck
                            size={18}
                            className="text-neutral-400"
                        />
                    )}
                    <div>
                        <div className="text-sm font-semibold text-ink">
                            Self assessment
                        </div>
                        <div className="text-xs text-neutral-500">{status}</div>
                    </div>
                </div>
                {state && !state.submitted && questions.length > 0 && (
                    <Button
                        size="sm"
                        variant="primary"
                        icon={ClipboardCheck}
                        onClick={openForm}
                    >
                        Start
                    </Button>
                )}
            </div>

            <Modal
                open={open}
                onClose={() => setOpen(false)}
                title="Self assessment"
                maxWidth={640}
            >
                <div className="mb-5 flex flex-col gap-5">
                    <EvaluationQuestionFields
                        questions={questions}
                        scores={scores}
                        texts={texts}
                        onScore={(id, v) =>
                            setScores((prev) => ({ ...prev, [id]: v }))
                        }
                        onText={(id, v) =>
                            setTexts((prev) => ({ ...prev, [id]: v }))
                        }
                    />
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold tracking-wide text-neutral-500 uppercase">
                            Additional comments
                        </label>
                        <textarea
                            rows={3}
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                            placeholder="Optional comments about your progress..."
                            className={TEXTAREA}
                        />
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="secondary"
                        className="flex-1"
                        onClick={() => setOpen(false)}
                        disabled={saving}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        className="flex-1"
                        onClick={submit}
                        disabled={saving}
                    >
                        Submit Self-assessment
                    </Button>
                </div>
            </Modal>
        </>
    );
}
