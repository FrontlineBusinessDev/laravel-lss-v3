import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import { evaluationQuestionCategoriesService } from '@/api-service-layer/admin/evaluation';
import type {
    EvaluationBatchOption,
    EvaluationTrainerCategories,
    EvaluationTrainerQuestion,
} from '@/types/modules/evaluation/evaluation';
import type { Question } from './QuestionRow';

export type QuestionnaireCategory = 'Trainer' | 'Self' | 'Seminar';

/** Sets, questions, filters and per-batch derived state for the questionnaire tabs. */
export function useQuestionnaireData(category: QuestionnaireCategory) {
    const queryClient = useQueryClient();
    const isTrainer = category !== 'Seminar';
    const kind = category === 'Self' ? 'self' : 'trainer';
    const [selected, setSelected] = useState<number | string | null>(null);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [batch, setBatch] = useState<EvaluationBatchOption | null>(null);
    const categoriesQuery = useQuery<EvaluationTrainerCategories | string[]>({
        queryKey: ['evaluation-question-categories', category],
        queryFn: () =>
            isTrainer
                ? evaluationQuestionCategoriesService.trainerCategories(kind)
                : evaluationQuestionCategoriesService.seminarCategories(),
    });

    const trainerCats = isTrainer
        ? (categoriesQuery.data as EvaluationTrainerCategories | undefined)
        : undefined;
    const basePills = isTrainer
        ? (trainerCats?.in_use ?? []).map((c) => ({
              value: c.id as number | string,
              label: c.name,
          }))
        : ((categoriesQuery.data as string[] | undefined) ?? []).map((c) => ({
              value: c as number | string,
              label: c,
          }));
    // A just-added set has no questions yet, so it is not in the "in use" list.
    const pending =
        selected !== null && !basePills.some((p) => p.value === selected)
            ? [
                  {
                      value: selected,
                      label: isTrainer
                          ? (trainerCats?.available.find(
                                (a) => a.id === selected,
                            )?.name ?? '')
                          : String(selected),
                  },
              ]
            : [];
    const pills = [...basePills, ...pending];
    const currentSelected = selected ?? pills[0]?.value ?? null;
    const setName = pills.find((p) => p.value === currentSelected)?.label ?? '';

    const questionsQuery = useQuery<Question[]>({
        queryKey: [
            'evaluation-questions-for-category',
            category,
            currentSelected,
            batch?.id ?? null,
        ],
        queryFn: async (): Promise<Question[]> =>
            isTrainer
                ? await evaluationQuestionCategoriesService.trainerForCategory(
                      {
                          academic_industry_id: Number(currentSelected),
                          batch_id: batch?.id,
                      },
                      kind,
                  )
                : await evaluationQuestionCategoriesService.seminarForCategory({
                      category: String(currentSelected),
                  }),
        enabled: currentSelected !== null,
    });

    const all = useMemo(() => questionsQuery.data ?? [], [questionsQuery.data]);
    const shown = useMemo(() => {
        const term = search.trim().toLowerCase();

        return all
            .filter((q) => !status || q.status === status)
            .filter((q) =>
                `${q.question} ${q.creator?.first_name ?? ''} ${q.creator?.last_name ?? ''}`
                    .toLowerCase()
                    .includes(term),
            );
    }, [all, search, status]);
    const sections = useMemo(() => {
        const map = new Map<string, Question[]>();
        [...shown]
            .sort((a, b) => a.section.localeCompare(b.section))
            .forEach((q) =>
                map.set(q.section, [...(map.get(q.section) ?? []), q]),
            );

        return Array.from(map.entries());
    }, [shown]);

    const locked =
        isTrainer && !!batch && batch.academic_industry_id !== currentSelected;
    const activeCount = all.filter((q) => q.status === 'active').length;
    const previewQs = locked
        ? []
        : (all as EvaluationTrainerQuestion[]).filter(
              (q) => q.status === 'active' && q.enabled_for_batch,
          );
    const stepsDone: [boolean, boolean, boolean] = [
        pills.length > 0,
        all.length > 0,
        (all as EvaluationTrainerQuestion[]).some(
            (q) => (q.enabled_batches_count ?? 0) > 0,
        ),
    ];

    const refresh = useCallback(() => {
        void queryClient.invalidateQueries({
            queryKey: ['evaluation-questions-for-category'],
        });
        void queryClient.invalidateQueries({
            queryKey: ['evaluation-question-categories'],
        });
    }, [queryClient]);

    return {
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
        questionsLoading: questionsQuery.isLoading,
        all,
        shown,
        sections,
        locked,
        activeCount,
        previewQs,
        stepsDone,
        refresh,
    };
}
