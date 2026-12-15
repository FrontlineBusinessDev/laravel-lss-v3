import { useState } from 'react';
import {
    evaluationBatchConfigService,
    evaluationSelfQuestionsService,
    evaluationSeminarQuestionsService,
    evaluationTrainerQuestionsService,
} from '@/api-service-layer/admin/evaluation';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useToast } from '@/components/Toast';
import type {
    EvaluationSeminarQuestion,
    EvaluationTrainerQuestion,
} from '@/types/modules/evaluation/evaluation';
import { BatchConfigBar } from './BatchConfigBar';
import EvaluationQuestionModal from './EvaluationQuestionModal';
import { QuestionEmptyState } from './QuestionEmptyState';
import { QuestionFilterBar } from './QuestionFilterBar';
import { QuestionnaireHeader } from './QuestionnaireHeader';
import { QuestionPreview } from './QuestionPreview';
import { QuestionRow } from './QuestionRow';
import type { Question } from './QuestionRow';
import { QuestionSections } from './QuestionSections';
import { QuestionSetPicker } from './QuestionSetPicker';
import { SetupProgressSteps } from './SetupProgressSteps';
import { useQuestionnaireData } from './useQuestionnaireData';
import type { QuestionnaireCategory } from './useQuestionnaireData';

interface Props {
    category: QuestionnaireCategory;
}

/**
 * Question bank shared by the Trainer and Seminar Questionnaire tabs: set
 * pills, a section-grouped question list and — for Trainer — setup steps, the
 * per-batch configuration bar, per-question batch switches and a live preview.
 */
export function EvaluationQuestionnaireSetup({ category }: Props) {
    const { showToast } = useToast();
    // "Program-based" banks (Trainer + Self) share sets, per-batch switches and preview.
    const isTrainer = category !== 'Seminar';
    const kind = category === 'Self' ? 'self' : 'trainer';
    const service = {
        Trainer: evaluationTrainerQuestionsService,
        Self: evaluationSelfQuestionsService,
        Seminar: evaluationSeminarQuestionsService,
    }[category];

    const [editRow, setEditRow] = useState<Question | null>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Question | null>(null);
    const {
        selected: currentSelected,
        setSelected,
        search,
        setSearch,
        status,
        setStatus,
        batch,
        setBatch,
        pills,
        trainerCats,
        setName,
        questionsLoading,
        all,
        shown,
        sections,
        locked,
        activeCount,
        previewQs,
        stepsDone,
        refresh,
    } = useQuestionnaireData(category);

    async function act(
        q: Question,
        action: () => Promise<unknown>,
        success: string,
    ) {
        setBusyId(q.id);

        try {
            await action();
            showToast(success, 'success');
            refresh();
        } catch (error) {
            showToast(
                error instanceof Error
                    ? error.message
                    : 'Something went wrong.',
                'error',
            );
        } finally {
            setBusyId(null);
        }
    }

    function openModal(row: Question | null) {
        setEditRow(row);
        setModalOpen(true);
    }

    async function addIdea(text: string) {
        const base = {
            question: text,
            section: 'General',
            type: 'rating' as const,
            is_critical: false,
        };

        try {
            await service.create(
                isTrainer
                    ? { ...base, academic_industry_id: Number(currentSelected) }
                    : { ...base, category: String(currentSelected) },
            );
            refresh();
        } catch (error) {
            showToast(
                error instanceof Error
                    ? error.message
                    : 'Failed to add the question.',
                'error',
            );
        }
    }

    const list = (
        <div className="flex min-w-0 flex-1 basis-[440px] flex-col gap-4">
            {isTrainer && currentSelected !== null && (
                <BatchConfigBar
                    kind={kind}
                    batch={batch}
                    onBatchChange={setBatch}
                    knownPrograms={[
                        ...(trainerCats?.in_use ?? []),
                        ...(trainerCats?.available ?? []),
                    ]}
                    sets={pills.map((p) => ({
                        id: Number(p.value),
                        name: p.label,
                    }))}
                    selectedSetId={Number(currentSelected)}
                    setName={setName}
                    locked={locked}
                    onChanged={refresh}
                />
            )}
            <QuestionFilterBar
                search={search}
                onSearch={setSearch}
                status={status}
                onStatus={setStatus}
                shown={shown.length}
                total={all.length}
            />
            {currentSelected === null && (
                <p className="rounded-[20px] border border-dashed border-neutral-300 bg-white p-7 text-center text-sm text-neutral-500">
                    Add a set to start building this questionnaire.
                </p>
            )}
            {currentSelected !== null &&
                all.length === 0 &&
                !questionsLoading && (
                    <QuestionEmptyState
                        setName={setName}
                        kind={category}
                        onPick={(t) => void addIdea(t)}
                    />
                )}
            <QuestionSections
                sections={sections}
                renderRow={(q) => (
                    <QuestionRow
                        key={q.id}
                        question={q}
                        busy={busyId === q.id}
                        showSwitch={isTrainer}
                        enabled={
                            !!(q as EvaluationTrainerQuestion).enabled_for_batch
                        }
                        locked={locked || !batch}
                        onSwitch={(next) =>
                            void act(
                                q,
                                () =>
                                    evaluationBatchConfigService.toggle(
                                        q.id,
                                        batch!.id,
                                        next,
                                        kind,
                                    ),
                                next
                                    ? 'Question enabled for this batch.'
                                    : 'Question disabled for this batch.',
                            )
                        }
                        onEdit={() => openModal(q)}
                        onToggleArchive={() =>
                            void act(
                                q,
                                () =>
                                    q.status === 'active'
                                        ? service.archive(q.id)
                                        : service.restore(q.id),
                                q.status === 'active'
                                    ? 'Question archived.'
                                    : 'Question restored.',
                            )
                        }
                        onDelete={() => setDeleteTarget(q)}
                    />
                )}
            />
        </div>
    );

    return (
        <div className="flex flex-col gap-4">
            <QuestionnaireHeader
                category={category}
                activeCount={activeCount}
                total={all.length}
                setName={setName}
                canAdd={currentSelected !== null}
                onAdd={() => openModal(null)}
            />
            {isTrainer && <SetupProgressSteps done={stepsDone} />}
            <QuestionSetPicker
                isTrainer={isTrainer}
                pills={pills}
                selected={currentSelected}
                onSelect={setSelected}
                availableIndustries={trainerCats?.available ?? []}
                onAdded={(value) => {
                    setSelected(value);
                    openModal(null);
                }}
            />
            <div className="flex flex-wrap items-start gap-5">
                {list}
                {isTrainer && currentSelected !== null && (
                    <QuestionPreview
                        batchCode={batch?.batch_code ?? ''}
                        questions={previewQs}
                    />
                )}
            </div>

            <EvaluationQuestionModal
                category={category}
                categoryValue={
                    editRow
                        ? isTrainer
                            ? (editRow as EvaluationTrainerQuestion)
                                  .academic_industry_id
                            : (editRow as EvaluationSeminarQuestion).category
                        : currentSelected
                }
                setName={setName}
                open={modalOpen}
                onClose={() => {
                    setModalOpen(false);
                    refresh();
                }}
                row={editRow}
            />
            <ConfirmDialog
                open={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    const q = deleteTarget;
                    setDeleteTarget(null);

                    if (q) {
                        void act(
                            q,
                            () => service.delete(q.id),
                            'Question deleted.',
                        );
                    }
                }}
                title="Delete this question?"
                description="This cannot be undone."
                confirmLabel="Delete"
                tone="danger"
            />
        </div>
    );
}
