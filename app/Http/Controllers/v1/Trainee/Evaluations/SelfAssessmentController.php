<?php

namespace App\Http\Controllers\v1\Trainee\Evaluations;

use App\Http\Controllers\v1\ApiController;
use App\Http\Controllers\v1\Concerns\ScopedToCurrentTrainee;
use App\Models\Batches;
use App\Models\EvaluationTrainerQuestion;
use App\Models\SelfAssessment;
use App\Support\Statuses;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Trainee-facing Self Assessment (prefix /trainee/evaluations/self-assessment).
 * One submission per trainee per batch, answered from the admin-managed
 * self-assessment question bank (kind = 'self') of the trainee's own
 * program, minus questions switched off for the batch.
 */
class SelfAssessmentController extends ApiController
{
    use ScopedToCurrentTrainee;

    /** Whether the trainee already submitted, plus the questions still to answer. */
    public function show(): JsonResponse
    {
        $trainee = $this->currentTrainee();
        $batch = $this->currentBatch($trainee->batch_id);

        $submitted = $batch
            ? SelfAssessment::where('batch_id', $batch->id)->where('trainee_id', $trainee->id)->whereNotNull('submitted_at')->first()
            : null;

        $questions = EvaluationTrainerQuestion::where('kind', 'self')
            ->where('status', Statuses::ACTIVE)
            ->where('academic_industry_id', $batch?->academic_industry_id)
            ->enabledForBatch($batch?->id)
            ->orderBy('order')
            ->get(['id', 'section', 'question', 'type', 'order']);

        return response()->json([
            'data' => [
                'has_batch' => $batch !== null,
                'submitted' => $submitted !== null,
                'submitted_at' => $submitted?->submitted_at,
                'total_score' => $submitted?->total_score,
                'questions' => $submitted ? [] : $questions,
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $trainee = $this->currentTrainee();
        $batch = $this->currentBatch($trainee->batch_id);
        abort_if(! $batch, 422, 'You are not assigned to a batch.');

        $validated = $request->validate([
            'remarks' => ['nullable', 'string'],
            'answers' => ['required', 'array', 'min:1'],
            'answers.*.question_id' => ['required', 'integer', 'exists:app_evaluation_trainer_questions,id'],
            'answers.*.score' => ['nullable', 'integer', 'between:1,5'],
            'answers.*.text_answer' => ['nullable', 'string'],
        ]);

        /** @var array<int, array{question_id: int, score?: int|null, text_answer?: string|null}> $answers */
        $answers = $validated['answers'];

        $allowed = EvaluationTrainerQuestion::where('kind', 'self')
            ->where('academic_industry_id', $batch->academic_industry_id)
            ->enabledForBatch($batch->id)
            ->pluck('id');
        abort_if(
            collect($answers)->pluck('question_id')->diff($allowed)->isNotEmpty(),
            422,
            'One or more questions are not part of your self-assessment.',
        );

        $already = SelfAssessment::where('batch_id', $batch->id)
            ->where('trainee_id', $trainee->id)
            ->whereNotNull('submitted_at')
            ->exists();
        abort_if($already, 422, 'You have already submitted your self-assessment.');

        try {
            $assessment = DB::transaction(function () use ($validated, $answers, $trainee, $batch) {
                $scores = collect($answers)->pluck('score')->filter(fn ($score) => $score !== null);

                $assessment = SelfAssessment::create([
                    'batch_id' => $batch->id,
                    'trainee_id' => $trainee->id,
                    'remarks' => $validated['remarks'] ?? null,
                    'total_score' => $scores->isNotEmpty() ? round($scores->avg(), 1) : null,
                    'submitted_at' => now(),
                ]);

                $assessment->answers()->createMany(array_map(
                    fn (array $answer) => [
                        'question_id' => $answer['question_id'],
                        'score' => $answer['score'] ?? null,
                        'text_answer' => $answer['text_answer'] ?? null,
                    ],
                    $answers,
                ));

                return $assessment;
            });
        } catch (QueryException) {
            abort(422, 'You have already submitted your self-assessment.');
        }

        return response()->json(['data' => $assessment->load('answers')], 201);
    }

    private function currentBatch(?int $batchId): ?Batches
    {
        return $batchId ? Batches::query()->whereKey($batchId)->first() : null;
    }
}
