<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Per-batch on/off switch for a trainer-evaluation question. A missing
     * row means "enabled" (the default), so new batches and new questions
     * need no backfill — only explicit overrides are stored.
     */
    public function up(): void
    {
        Schema::create('app_evaluation_trainer_question_batches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('question_id')
                ->constrained('app_evaluation_trainer_questions')->cascadeOnDelete();
            $table->foreignId('batch_id')
                ->constrained('app_batches')->cascadeOnDelete();
            $table->boolean('enabled')->default(true);
            $table->timestamps();

            $table->unique(['question_id', 'batch_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('app_evaluation_trainer_question_batches');
    }
};
