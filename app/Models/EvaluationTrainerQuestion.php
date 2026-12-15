<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EvaluationTrainerQuestion extends Model
{
    use HasFactory;

    protected $table = 'app_evaluation_trainer_questions';

    protected $guarded = [];

    protected $casts = [
        'is_critical' => 'boolean',
        'order' => 'integer',
    ];

    public function answers(): HasMany
    {
        return $this->hasMany(TrainerEvaluationAnswer::class, 'question_id');
    }

    /** Answers given on this question in trainee self-assessments (kind = 'self'). */
    public function selfAnswers(): HasMany
    {
        return $this->hasMany(SelfAssessmentAnswer::class, 'question_id');
    }

    public function batchSettings(): HasMany
    {
        return $this->hasMany(EvaluationTrainerQuestionBatch::class, 'question_id');
    }

    /** Questions NOT explicitly switched off for the given batch (no row = enabled). */
    public function scopeEnabledForBatch($query, ?int $batchId)
    {
        if ($batchId === null) {
            return $query;
        }

        return $query->whereDoesntHave(
            'batchSettings',
            fn ($q) => $q->where('batch_id', $batchId)->where('enabled', false),
        );
    }

    public function academicIndustry(): BelongsTo
    {
        return $this->belongsTo(AcademicIndustry::class, 'academic_industry_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
