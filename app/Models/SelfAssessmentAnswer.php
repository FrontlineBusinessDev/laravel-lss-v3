<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SelfAssessmentAnswer extends Model
{
    protected $table = 'app_self_assessment_answers';

    protected $guarded = [];

    public function selfAssessment(): BelongsTo
    {
        return $this->belongsTo(SelfAssessment::class, 'self_assessment_id');
    }

    public function question(): BelongsTo
    {
        return $this->belongsTo(EvaluationTrainerQuestion::class, 'question_id');
    }
}
