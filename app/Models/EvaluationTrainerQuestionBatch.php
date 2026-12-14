<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Explicit per-batch enabled flag for a trainer-evaluation question. No row = enabled. */
class EvaluationTrainerQuestionBatch extends Model
{
    protected $table = 'app_evaluation_trainer_question_batches';

    protected $guarded = [];

    protected $casts = ['enabled' => 'boolean'];

    public function question(): BelongsTo
    {
        return $this->belongsTo(EvaluationTrainerQuestion::class, 'question_id');
    }

    public function batch(): BelongsTo
    {
        return $this->belongsTo(Batches::class, 'batch_id');
    }
}
