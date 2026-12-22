<?php

namespace App\Mail;

use App\Models\Trainees;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class MissingDocumentsReminderMail extends Mailable
{
    use Queueable, SerializesModels;

    /** @param  list<string>  $missing  Human-readable names of the documents still to submit. */
    public function __construct(
        public Trainees $trainee,
        public array $missing,
    ) {}

    public function build(): self
    {
        return $this
            ->subject('Reminder: please submit your required documents')
            ->view('emails.documents.missing-documents-reminder')
            ->text('emails.documents.missing-documents-reminder-text')
            ->with(['trainee' => $this->trainee, 'missing' => $this->missing]);
    }
}
