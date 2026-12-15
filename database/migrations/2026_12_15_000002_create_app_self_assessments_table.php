<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('app_self_assessments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('batch_id')->constrained('app_batches')->restrictOnDelete();
            $table->foreignId('trainee_id')->constrained('app_trainees')->restrictOnDelete();
            $table->decimal('total_score', 5, 2)->nullable();
            $table->text('remarks')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamps();

            // One self-assessment per trainee per batch.
            $table->unique(['batch_id', 'trainee_id'], 'app_self_assessments_unique');
        });

        Schema::create('app_self_assessment_answers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('self_assessment_id')->constrained('app_self_assessments')->cascadeOnDelete();
            $table->foreignId('question_id')->constrained('app_evaluation_trainer_questions')->restrictOnDelete();
            $table->unsignedTinyInteger('score')->nullable();
            $table->text('text_answer')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('app_self_assessment_answers');
        Schema::dropIfExists('app_self_assessments');
    }
};
