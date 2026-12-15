<?php

namespace App\Http\Controllers\v1\Developer\Evaluation;

use App\Http\Controllers\v1\BaseController;
use App\Models\AcademicIndustry;
use App\Models\Batches;
use App\Models\EvaluationTrainerQuestion;
use App\Models\EvaluationTrainerQuestionBatch;
use App\Support\Statuses;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * Trainer Evaluation question bank (Admin only — gated at the route level by
 * permission:manage evaluation, see routes/web.php). Trainees use these
 * questions to assess the trainer(s) who supervised their required hours.
 * Plain BaseController CRUD, mirroring BehavioralQuestionController.
 * Subclassed by EvaluationSelfQuestionnaire, which serves the same bank for
 * trainee self-assessment questions (`kind` = 'self').
 */
class EvaluationTrainerQuestionnaire extends BaseController
{
    protected string $model = EvaluationTrainerQuestion::class;

    protected string $view = 'developer/evaluation/trainer-questionnaire/index';

    /** Which half of the shared question bank this controller serves ('trainer' | 'self'). */
    protected string $kind = 'trainer';

    protected array $searchable = ['question'];

    protected array $filterable = ['section', 'status', 'type'];

    protected array $exactFilters = ['status', 'type'];

    protected array $sortable = ['order', 'id'];

    protected string $sortBy = 'order';

    protected array $activeColumns = ['id', 'question', 'section', 'type', 'order', 'is_critical', 'status'];

    protected array $inUseRelations = ['answers'];

    protected function newQuery(): Builder
    {
        return parent::newQuery()->where('app_evaluation_trainer_questions.kind', $this->kind);
    }

    protected function storeRules(): array
    {
        return [
            'question' => ['required', 'string'],
            'section' => ['required', 'string', 'max:255'],
            'academic_industry_id' => ['required', 'integer', 'exists:app_settings_academic_industry,id'],
            'type' => ['required', Rule::in(['rating', 'text'])],
            'order' => ['nullable', 'integer', 'min:0'],
            'is_critical' => ['nullable', 'boolean'],
            'status' => ['nullable', Rule::in(Statuses::all())],
        ];
    }

    protected function updateRules(Model $model): array
    {
        return $this->storeRules();
    }

    /** Stamps the creating admin on new questions only — never overwritten on update. */
    protected function beforeSave(array $validated, ?Model $model = null): array
    {
        if ($model === null) {
            $validated['created_by'] = auth()->id();
            $validated['kind'] = $this->kind;
        }

        return $validated;
    }

    /**
     * Distinct in-use categories (industries that already have at least one
     * question) plus the full active AcademicIndustry list, so "Add set" can
     * still offer an industry with zero questions yet.
     */
    public function categories(): JsonResponse
    {
        $inUse = $this->newQuery()
            ->whereNotNull('academic_industry_id')
            ->join('app_settings_academic_industry', 'app_settings_academic_industry.id', '=', 'app_evaluation_trainer_questions.academic_industry_id')
            ->distinct()
            ->orderBy('app_settings_academic_industry.name')
            ->get(['app_settings_academic_industry.id', 'app_settings_academic_industry.name']);

        $available = AcademicIndustry::query()
            ->where('status', Statuses::ACTIVE)
            ->orderBy('name')
            ->get(['id', 'name']);

        return response()->json(['data' => ['in_use' => $inUse, 'available' => $available]]);
    }

    /**
     * Full (non-paginated) ordered question list for one Academic Industry —
     * the questionnaire tab groups these by `section` client-side.
     */
    public function forCategory(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'academic_industry_id' => ['required', 'integer'],
            'batch_id' => ['nullable', 'integer', 'exists:app_batches,id'],
            'search' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', Rule::in(Statuses::all())],
        ]);

        $questions = $this->newQuery()
            ->where('academic_industry_id', $validated['academic_industry_id'])
            ->when(
                $validated['search'] ?? null,
                fn($q, $search) => $q->whereLike('question', "%{$search}%"),
            )
            ->when($validated['status'] ?? null, fn($q, $status) => $q->where('status', $status))
            ->with('creator:id,first_name,last_name')
            ->orderBy('order')
            ->get();

        return response()->json([
            'data' => $this->withBatchFlags(
                $questions,
                (int) $validated['academic_industry_id'],
                $validated['batch_id'] ?? null,
            ),
        ]);
    }

    /**
     * Adds `enabled_batches_count` (batches of this program the question is
     * still on for) and, when a batch is selected, `enabled_for_batch`.
     * No override row means enabled.
     */
    private function withBatchFlags($questions, int $industryId, ?int $batchId)
    {
        $batchIds = Batches::query()->where('academic_industry_id', $industryId)->pluck('id');
        $questionIds = $questions->pluck('id');

        $disabled = EvaluationTrainerQuestionBatch::query()
            ->whereIn('question_id', $questionIds)
            ->whereIn('batch_id', $batchIds)
            ->where('enabled', false)
            ->get(['question_id', 'batch_id'])
            ->groupBy('question_id');

        return $questions->map(function ($question) use ($batchIds, $disabled, $batchId) {
            $off = $disabled->get($question->id, collect());
            $question->setAttribute('enabled_batches_count', $batchIds->count() - $off->count());
            $question->setAttribute(
                'enabled_for_batch',
                $batchId === null ? null : ! $off->contains('batch_id', $batchId),
            );

            return $question;
        });
    }

    /** Batches for the "Configure for batch" chips (newest first, optional code search). */
    public function batches(Request $request): JsonResponse
    {
        $validated = $request->validate(['q' => ['nullable', 'string', 'max:50']]);

        $batches = Batches::query()
            ->when($validated['q'] ?? null, fn ($q, $term) => $q->whereLike('batch_code', "%{$term}%"))
            ->orderByDesc('id')
            ->limit(8)
            ->get(['id', 'batch_code', 'status', 'academic_industry_id']);

        return response()->json(['data' => $batches]);
    }

    /** Switch one question on/off for one batch. */
    public function toggleBatch(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'batch_id' => ['required', 'integer', 'exists:app_batches,id'],
            'enabled' => ['required', 'boolean'],
        ]);

        $question = $this->newQuery()->findOrFail($id);

        EvaluationTrainerQuestionBatch::query()->updateOrCreate(
            ['question_id' => $question->id, 'batch_id' => $validated['batch_id']],
            ['enabled' => $validated['enabled']],
        );

        return response()->json(['data' => ['question_id' => $question->id, 'enabled' => $validated['enabled']]]);
    }

    /** Enable all / disable all active questions of one set for one batch. */
    public function toggleAllBatch(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'academic_industry_id' => ['required', 'integer', 'exists:app_settings_academic_industry,id'],
            'batch_id' => ['required', 'integer', 'exists:app_batches,id'],
            'enabled' => ['required', 'boolean'],
        ]);

        $ids = $this->newQuery()
            ->where('academic_industry_id', $validated['academic_industry_id'])
            ->where('status', Statuses::ACTIVE)
            ->pluck('id');

        DB::transaction(function () use ($ids, $validated) {
            foreach ($ids as $questionId) {
                EvaluationTrainerQuestionBatch::query()->updateOrCreate(
                    ['question_id' => $questionId, 'batch_id' => $validated['batch_id']],
                    ['enabled' => $validated['enabled']],
                );
            }
        });

        return response()->json(['data' => ['updated' => $ids->count()]]);
    }

    /** Switch which program (question set) a batch uses. */
    public function setBatchProgram(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'batch_id' => ['required', 'integer', 'exists:app_batches,id'],
            'academic_industry_id' => ['required', 'integer', 'exists:app_settings_academic_industry,id'],
        ]);

        $batch = Batches::query()->findOrFail($validated['batch_id']);
        $batch->update(['academic_industry_id' => $validated['academic_industry_id']]);

        return response()->json(['data' => $batch->only(['id', 'batch_code', 'status', 'academic_industry_id'])]);
    }

    /**
     * Adds is_critical as a permanent blocker on top of the normal
     * relation-count guard — mirrors BehavioralQuestionController.
     *
     * @return array<int, array{label: string, count: int}>
     */
    protected function inUseBlockers(Model $model): array
    {
        $blockers = parent::inUseBlockers($model);

        /** @var EvaluationTrainerQuestion $model */
        if ($model->is_critical) {
            array_unshift($blockers, ['label' => 'Critical question', 'count' => 1]);
        }

        return $blockers;
    }
}
