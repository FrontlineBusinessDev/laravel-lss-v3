<?php

use App\Models\AcademicIndustry;
use App\Models\EvaluationTrainerQuestion;
use App\Models\SelfAssessment;
use Database\Seeders\RoleSeeder;

beforeEach(function () {
    $this->seed(RoleSeeder::class);
});

function selfIndustry(): AcademicIndustry
{
    return AcademicIndustry::firstOrCreate(['name' => 'Self Industry'], ['status' => 'active']);
}

function selfQuestion(AcademicIndustry $industry, string $kind = 'self', string $text = 'I meet deadlines'): EvaluationTrainerQuestion
{
    return EvaluationTrainerQuestion::create([
        'kind' => $kind,
        'question' => $text,
        'section' => 'General',
        'academic_industry_id' => $industry->id,
        'type' => 'rating',
        'status' => 'active',
    ]);
}

test('developer can list self questionnaire questions', function () {
    $this->actingAs(userWithRole('developer'))
        ->getJson(route('evaluation.self-questionnaire.pagination-search'))
        ->assertOk()
        ->assertJsonStructure(['data' => ['data', 'meta']]);
});

test('trainer is forbidden from the self questionnaire api', function () {
    $this->actingAs(userWithRole('trainer'))
        ->getJson(route('evaluation.self-questionnaire.pagination-search'))
        ->assertForbidden();
});

test('a question created through the self questionnaire is stored as kind self', function () {
    $industry = selfIndustry();

    $this->actingAs(userWithRole('developer'))
        ->postJson(route('evaluation.self-questionnaire.store'), [
            'question' => 'I ask for help when stuck',
            'section' => 'General',
            'academic_industry_id' => $industry->id,
            'type' => 'rating',
        ])
        ->assertSuccessful();

    expect(EvaluationTrainerQuestion::where('question', 'I ask for help when stuck')->value('kind'))->toBe('self');
});

test('self and trainer questionnaires only see their own questions', function () {
    $industry = selfIndustry();
    selfQuestion($industry, 'self', 'Self only question');
    selfQuestion($industry, 'trainer', 'Trainer only question');

    $self = $this->actingAs(userWithRole('developer'))
        ->getJson(route('evaluation.self-questionnaire.for-category', ['academic_industry_id' => $industry->id]))
        ->assertOk()
        ->json('data');
    $trainer = $this->actingAs(userWithRole('developer'))
        ->getJson(route('evaluation.trainer-questionnaire.for-category', ['academic_industry_id' => $industry->id]))
        ->assertOk()
        ->json('data');

    expect(collect($self)->pluck('question')->all())->toBe(['Self only question']);
    expect(collect($trainer)->pluck('question')->all())->toBe(['Trainer only question']);
});

test('a self question cannot be switched through the trainer questionnaire', function () {
    $industry = selfIndustry();
    $batch = makeBatch(['academic_industry_id' => $industry->id]);
    $question = selfQuestion($industry);

    $response = $this->actingAs(userWithRole('developer'))
        ->patchJson(route('evaluation.trainer-questionnaire.batch-toggle', $question->id), [
            'batch_id' => $batch->id,
            'enabled' => false,
        ]);

    expect($response->status())->toBeGreaterThanOrEqual(400);
    expect($question->batchSettings()->count())->toBe(0);
});

test('trainee gets only active self questions for their batch and can submit once', function () {
    $industry = selfIndustry();
    $batch = makeBatch(['academic_industry_id' => $industry->id]);
    $user = userWithRole('trainee');
    $trainee = makeTrainee(['batch_id' => $batch->id, 'user_id' => $user->id]);
    $kept = selfQuestion($industry, 'self', 'Kept');
    $off = selfQuestion($industry, 'self', 'Switched off');
    selfQuestion($industry, 'trainer', 'Trainer question');

    $this->actingAs(userWithRole('developer'))
        ->patchJson(route('evaluation.self-questionnaire.batch-toggle', $off->id), ['batch_id' => $batch->id, 'enabled' => false])
        ->assertOk();

    $questions = $this->actingAs($user)
        ->getJson(route('trainee.evaluations.self-assessment.show'))
        ->assertOk()
        ->json('data.questions');
    expect(collect($questions)->pluck('id')->all())->toBe([$kept->id]);

    $this->actingAs($user)
        ->postJson(route('trainee.evaluations.self-assessment.store'), [
            'answers' => [['question_id' => $kept->id, 'score' => 4]],
        ])
        ->assertCreated();

    expect(SelfAssessment::where('trainee_id', $trainee->id)->value('total_score'))->toBe(4.0);

    $this->actingAs($user)
        ->postJson(route('trainee.evaluations.self-assessment.store'), [
            'answers' => [['question_id' => $kept->id, 'score' => 5]],
        ])
        ->assertStatus(422);

    $this->actingAs($user)
        ->getJson(route('trainee.evaluations.self-assessment.show'))
        ->assertOk()
        ->assertJsonPath('data.submitted', true);
});

test('trainee cannot answer a question outside their self assessment', function () {
    $industry = selfIndustry();
    $batch = makeBatch(['academic_industry_id' => $industry->id]);
    $user = userWithRole('trainee');
    $trainee = makeTrainee(['batch_id' => $batch->id, 'user_id' => $user->id]);
    $trainerQuestion = selfQuestion($industry, 'trainer');

    $this->actingAs($user)
        ->postJson(route('trainee.evaluations.self-assessment.store'), [
            'answers' => [['question_id' => $trainerQuestion->id, 'score' => 3]],
        ])
        ->assertStatus(422);
});
