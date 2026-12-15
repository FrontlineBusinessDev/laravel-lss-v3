<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * `kind` splits the one program-based question bank in two: 'trainer'
     * (trainee evaluates the trainer/program — the original behaviour) and
     * 'self' (trainee assesses themself). Existing rows stay 'trainer'.
     */
    public function up(): void
    {
        Schema::table('app_evaluation_trainer_questions', function (Blueprint $table) {
            $table->string('kind', 20)->default('trainer')->after('id')->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('app_evaluation_trainer_questions', function (Blueprint $table) {
            $table->dropColumn('kind');
        });
    }
};
