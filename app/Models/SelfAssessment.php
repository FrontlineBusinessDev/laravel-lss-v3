<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** A trainee's submitted self-assessment for their batch. */
class SelfAssessment extends Model
{
    protected $table = 'app_self_assessments';

    protected $guarded = [];

    protected $casts = [
        'total_score' => 'float',
        'submitted_at' => 'datetime',
    ];

    public function batch(): BelongsTo
    {
        return $this->belongsTo(Batches::class, 'batch_id');
    }

    public function trainee(): BelongsTo
    {
        return $this->belongsTo(Trainees::class, 'trainee_id');
    }

    public function answers(): HasMany
    {
        return $this->hasMany(SelfAssessmentAnswer::class, 'self_assessment_id');
    }
}
