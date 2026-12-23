<?php

use App\Mail\MissingDocumentsReminderMail;
use App\Models\TraineeDocument;
use Database\Seeders\RoleSeeder;
use Illuminate\Support\Facades\Mail;

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    Mail::fake();
});

function giveDocument(int $traineeId, string $type): void
{
    TraineeDocument::create([
        'status' => 'active',
        'trainee_id' => $traineeId,
        'document_type' => $type,
        'url_link' => 'https://drive.example.com/file.pdf',
    ]);
}

test('reminder emails the trainee only the required documents still missing', function () {
    $trainee = makeTrainee(['status' => 'active']);
    giveDocument($trainee->id, 'resume');
    giveDocument($trainee->id, 'moa');

    $this->actingAs(userWithRole('admin'))
        ->postJson(route('documents.checklist.remind', $trainee->id))
        ->assertOk()
        ->assertJsonPath('data.missing', ['Liability Waiver', 'Scanned Evaluations']);

    Mail::assertQueued(MissingDocumentsReminderMail::class, fn ($mail) => $mail->hasTo($trainee->email)
        && $mail->missing === ['Liability Waiver', 'Scanned Evaluations']);
});

test('reminder is refused when only the optional endorsement letter is missing', function () {
    $trainee = makeTrainee(['status' => 'active']);

    foreach (['resume', 'moa', 'liability-waiver', 'scanned-evaluations'] as $type) {
        giveDocument($trainee->id, $type);
    }

    $admin = userWithRole('admin');

    $this->actingAs($admin)
        ->getJson(route('documents.checklist'))
        ->assertJsonPath('data.rows.0.canRemind', false);

    $this->actingAs($admin)
        ->postJson(route('documents.checklist.remind', $trainee->id))
        ->assertStatus(422);

    Mail::assertNothingQueued();
});

test('trainers cannot send document reminders', function () {
    $trainee = makeTrainee(['status' => 'active']);

    $this->actingAs(userWithRole('trainer'))
        ->postJson(route('documents.checklist.remind', $trainee->id))
        ->assertForbidden();

    Mail::assertNothingQueued();
});
