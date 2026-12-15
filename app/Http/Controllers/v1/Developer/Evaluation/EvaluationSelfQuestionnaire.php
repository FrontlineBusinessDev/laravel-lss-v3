<?php

namespace App\Http\Controllers\v1\Developer\Evaluation;

/**
 * Self Assessment question bank — the trainee-facing questions a trainee
 * answers about themself. Same program-based structure, per-batch switches
 * and CRUD as the trainer bank, stored in the same table under kind = 'self'.
 */
class EvaluationSelfQuestionnaire extends EvaluationTrainerQuestionnaire
{
    protected string $view = 'developer/evaluation/self-questionnaire/index';

    protected string $kind = 'self';

    protected array $inUseRelations = ['selfAnswers'];

    protected array $inUseLabels = ['selfAnswers' => 'Self-assessment answers'];
}
