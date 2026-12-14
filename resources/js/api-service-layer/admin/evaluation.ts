/**
 * @file api-service-layer/admin/evaluation.ts
 * Admin Evaluation module — Overview metrics, Trainer/Seminar question bank
 * CRUD, and the evaluation-access-override toggle. Mirrors
 * api-service-layer/admin/behavioral-ratings.ts.
 */

import type {
    EvaluationBatchOption,
    EvaluationBatchProgress,
    EvaluationOverrideCandidate,
    EvaluationOverviewMetrics,
    EvaluationReminderCandidate,
    EvaluationRespondent,
    EvaluationSeminarProgress,
    EvaluationSeminarQuestion,
    EvaluationTrainerCategories,
    EvaluationTrainerQuestion,
} from '@/types/modules/evaluation/evaluation';
import { http, unwrap } from '../client';
import { createCrudResource } from '../http';

export type EvaluationQuestionInput = Partial<
    Pick<
        EvaluationTrainerQuestion,
        | 'question'
        | 'section'
        | 'type'
        | 'order'
        | 'is_critical'
        | 'status'
        | 'academic_industry_id'
    >
> & { category?: string };

const trainerCrud = createCrudResource<
    EvaluationTrainerQuestion,
    EvaluationQuestionInput
>({
    baseUrl: '/evaluation/trainer-questionnaire',
});

const seminarCrud = createCrudResource<
    EvaluationSeminarQuestion,
    EvaluationQuestionInput
>({
    baseUrl: '/evaluation/seminar-questionnaire',
});

export const evaluationTrainerQuestionsService = {
    create: trainerCrud.create,
    update: trainerCrud.update,
    archive: trainerCrud.archive,
    restore: trainerCrud.restore,
    delete: trainerCrud.delete,
};

export const evaluationSeminarQuestionsService = {
    create: seminarCrud.create,
    update: seminarCrud.update,
    archive: seminarCrud.archive,
    restore: seminarCrud.restore,
    delete: seminarCrud.delete,
};

export const evaluationOverviewService = {
    metrics: async (): Promise<EvaluationOverviewMetrics> =>
        unwrap<EvaluationOverviewMetrics>(
            await http.get('/evaluation/overview/metrics'),
        ),
    archiveRecord: async (
        type: 'trainer' | 'seminar',
        id: number,
    ): Promise<void> =>
        unwrap<void>(
            await http.patch(
                `/evaluation/overview/records/${type}/${id}/archive`,
            ),
        ),
    deleteRecord: async (
        type: 'trainer' | 'seminar',
        id: number,
    ): Promise<void> =>
        unwrap<void>(
            await http.delete(`/evaluation/overview/records/${type}/${id}`),
        ),
    batchProgress: async (): Promise<EvaluationBatchProgress[]> =>
        unwrap<EvaluationBatchProgress[]>(
            await http.get('/evaluation/overview/batch-progress'),
        ),
    seminarProgress: async (): Promise<EvaluationSeminarProgress[]> =>
        unwrap<EvaluationSeminarProgress[]>(
            await http.get('/evaluation/overview/seminar-progress'),
        ),
    respondents: async (
        type: 'batch' | 'seminar',
        id: number,
    ): Promise<EvaluationRespondent[]> =>
        unwrap<EvaluationRespondent[]>(
            await http.get('/evaluation/overview/respondents', {
                params: { type, id },
            }),
        ),
    reminders: async (): Promise<EvaluationReminderCandidate[]> =>
        unwrap<EvaluationReminderCandidate[]>(
            await http.get('/evaluation/overview/reminders'),
        ),
    notifyReminders: async (payload: {
        trainee_ids?: number[];
        email: boolean;
        chat: boolean;
    }): Promise<{ notified: number }> =>
        unwrap<{ notified: number }>(
            await http.post('/evaluation/overview/reminders/notify', payload),
        ),
};

export const evaluationQuestionCategoriesService = {
    trainerCategories: async (): Promise<EvaluationTrainerCategories> =>
        unwrap<EvaluationTrainerCategories>(
            await http.get('/evaluation/trainer-questionnaire/categories'),
        ),
    seminarCategories: async (): Promise<string[]> =>
        unwrap<string[]>(
            await http.get('/evaluation/seminar-questionnaire/categories'),
        ),
    trainerForCategory: async (params: {
        academic_industry_id: number;
        batch_id?: number;
        search?: string;
        status?: string;
    }): Promise<EvaluationTrainerQuestion[]> =>
        unwrap<EvaluationTrainerQuestion[]>(
            await http.get('/evaluation/trainer-questionnaire/for-category', {
                params,
            }),
        ),
    seminarForCategory: async (params: {
        category: string;
        search?: string;
        status?: string;
    }): Promise<EvaluationSeminarQuestion[]> =>
        unwrap<EvaluationSeminarQuestion[]>(
            await http.get('/evaluation/seminar-questionnaire/for-category', {
                params,
            }),
        ),
};

export const evaluationAccessOverrideService = {
    candidates: async (search = ''): Promise<EvaluationOverrideCandidate[]> =>
        unwrap<EvaluationOverrideCandidate[]>(
            await http.get(
                `/trainees/evaluation-override-candidates${search ? `?search=${encodeURIComponent(search)}` : ''}`,
            ),
        ),
    toggle: async (traineeId: number, override: boolean): Promise<void> =>
        unwrap<void>(
            await http.patch(`/trainees/${traineeId}/evaluation-override`, {
                override,
            }),
        ),
};

const TRAINER_BASE = '/evaluation/trainer-questionnaire';

/** Per-batch question switches and the batch → program assignment. */
export const evaluationBatchConfigService = {
    batches: async (q = ''): Promise<EvaluationBatchOption[]> =>
        unwrap<EvaluationBatchOption[]>(
            await http.get(`${TRAINER_BASE}/batches`, { params: { q } }),
        ),
    toggle: async (
        questionId: number,
        batchId: number,
        enabled: boolean,
    ): Promise<void> =>
        unwrap<void>(
            await http.patch(`${TRAINER_BASE}/${questionId}/batch-toggle`, {
                batch_id: batchId,
                enabled,
            }),
        ),
    toggleAll: async (
        academicIndustryId: number,
        batchId: number,
        enabled: boolean,
    ): Promise<void> =>
        unwrap<void>(
            await http.post(`${TRAINER_BASE}/batch-toggle-all`, {
                academic_industry_id: academicIndustryId,
                batch_id: batchId,
                enabled,
            }),
        ),
    setProgram: async (
        batchId: number,
        academicIndustryId: number,
    ): Promise<EvaluationBatchOption> =>
        unwrap<EvaluationBatchOption>(
            await http.patch(`${TRAINER_BASE}/batch-program`, {
                batch_id: batchId,
                academic_industry_id: academicIndustryId,
            }),
        ),
};
