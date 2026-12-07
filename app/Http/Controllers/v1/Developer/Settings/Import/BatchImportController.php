<?php

namespace App\Http\Controllers\v1\Developer\Settings\Import;

use App\Http\Controllers\v1\Controller;
use App\Models\AcademicIndustry;
use App\Models\AcademicProgramType;
use App\Models\Batches;
use App\Support\Import\ImportLogging;
use App\Support\Statuses;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Phase 3 — legacy lcssv2_batch onto app_batches. Reuses the legacy
 * `batch_number` verbatim as batch_code (legacy occupied 1..75; the live
 * generator in BatchesController never emits below 76, so no collision risk
<<<<<<< HEAD
 * — see BatchesController::BATCH_SEQUENCE_START).
=======
 * — see BatchesController::BATCH_SEQUENCE_START). A row's industry/program
 * type that has no matching reference row yet is created on the fly —
 * left `inactive` for an admin to review — instead of rejecting the row.
>>>>>>> 7319bfe45d3b4647f65d540a49f9a4bbf6a8518a
 */
class BatchImportController extends Controller implements HasMiddleware
{
    use ImportLogging;

    /** Mirrors BatchesController::BATCH_SEQUENCE_START — codes at/above this are reserved for live auto-generation. */
<<<<<<< HEAD
    private const RESERVED_SEQUENCE_START = 76;
=======
    private const RESERVED_SEQUENCE_START = 77;
>>>>>>> 7319bfe45d3b4647f65d540a49f9a4bbf6a8518a

    public static function middleware(): array
    {
        return [new Middleware(['auth', 'role:admin|developer', 'throttle:60,1'])];
    }

    /** POST /settings/import/batches — rows: [{batch_code, setup, industry, program_type, date_started, projected_end_date?, is_open, is_completed, is_dissolved}] */
    public function import(Request $request): JsonResponse
    {
<<<<<<< HEAD
        $validated = $request->validate([
            'file_name' => ['nullable', 'string'],
            'rows' => ['required', 'array', 'min:1'],
            'rows.*.batch_code' => ['required', 'string', 'max:50'],
            'rows.*.setup' => ['required', 'string', 'in:f2f,online'],
            'rows.*.industry' => ['required', 'string'],
            'rows.*.program_type' => ['required', 'string'],
            'rows.*.date_started' => ['required', 'date'],
            'rows.*.projected_end_date' => ['nullable', 'date'],
            'rows.*.is_open' => ['nullable'],
            'rows.*.is_completed' => ['nullable'],
            'rows.*.is_dissolved' => ['nullable'],
        ]);

=======
        $this->nullifyBlankRowFields($request, ['projected_end_date']);
        $this->normalizeDateRowFields($request, ['date_started', 'projected_end_date']);

        $validated = $request->validate([
            'file_name' => ['nullable', 'string'],
            'rows' => ['required', 'array', 'min:1'],
        ]);

        $rowRules = array_merge([
            'batch_code' => ['required', 'string', 'max:50'],
            'setup' => ['required', 'string', 'in:f2f,online'],
            'industry' => ['required', 'string'],
            'program_type' => ['required', 'string'],
            'date_started' => ['required', 'date'],
            'projected_end_date' => ['nullable', 'date'],
            'is_open' => ['nullable'],
            'is_completed' => ['nullable'],
            'is_dissolved' => ['nullable'],
        ], $this->timestampRowRules());

>>>>>>> 7319bfe45d3b4647f65d540a49f9a4bbf6a8518a
        $errors = [];
        $warnings = [];
        $successCount = 0;
        $createdIds = [];

        foreach ($validated['rows'] as $i => $row) {
            $rowNum = $i + 2;
<<<<<<< HEAD
=======
            if ($error = $this->validateRow($row, $rowRules)) {
                $errors[] = "Row {$rowNum}: {$error}";
                continue;
            }
>>>>>>> 7319bfe45d3b4647f65d540a49f9a4bbf6a8518a
            $code = trim($row['batch_code']);

            if (Batches::where('batch_code', $code)->exists()) {
                $errors[] = "Row {$rowNum}: batch_code \"{$code}\" already exists — skipped.";
                continue;
            }

            if (preg_match('/(\d+)$/', $code, $m) && (int) $m[1] >= self::RESERVED_SEQUENCE_START) {
                $warnings[] = "Row {$rowNum}: batch_code \"{$code}\" is at/above the reserved auto-generation threshold ({$this->reservedStartLabel()}) — may collide with a future system-generated batch.";
            }

<<<<<<< HEAD
            $industry = AcademicIndustry::whereRaw('LOWER(name) = ?', [mb_strtolower(trim($row['industry']))])->first();
            $programType = AcademicProgramType::whereRaw('LOWER(name) = ?', [mb_strtolower(trim($row['program_type']))])->first();
            if (! $industry) {
                $errors[] = "Row {$rowNum}: industry \"{$row['industry']}\" not found — run the Academic Reference Data import first.";
                continue;
            }
            if (! $programType) {
                $errors[] = "Row {$rowNum}: program type \"{$row['program_type']}\" not found — run the Academic Reference Data import first.";
                continue;
            }

            try {
                $batch = DB::transaction(fn () => Batches::create([
                    'status' => $this->resolveStatus($row),
                    'batch_code' => $code,
                    'public_registration_url_id' => (string) Str::ulid(),
                    'is_public_url_enable' => false,
                    'date_started' => $row['date_started'],
                    'projected_end_date' => $row['projected_end_date'] ?? null,
                    'setup' => $row['setup'],
                    'academic_industry_id' => $industry->id,
                    'academic_program_type_id' => $programType->id,
                ]));
=======
            $industryName = trim($row['industry']);
            $industry = AcademicIndustry::whereRaw('LOWER(name) = ?', [mb_strtolower($industryName)])->first();
            if (! $industry) {
                $industry = new AcademicIndustry(['status' => Statuses::INACTIVE, 'name' => $industryName]);
                $this->saveWithImportTimestamps($industry, $row);
                $createdIds[] = ['model' => AcademicIndustry::class, 'id' => $industry->id];
            }

            $programTypeName = trim($row['program_type']);
            $programType = AcademicProgramType::whereRaw('LOWER(name) = ?', [mb_strtolower($programTypeName)])->first();
            if (! $programType) {
                $programType = new AcademicProgramType(['status' => Statuses::INACTIVE, 'name' => $programTypeName]);
                $this->saveWithImportTimestamps($programType, $row);
                $createdIds[] = ['model' => AcademicProgramType::class, 'id' => $programType->id];
            }

            try {
                $batch = DB::transaction(function () use ($row, $code, $industry, $programType) {
                    $batch = new Batches([
                        'status' => $this->resolveStatus($row),
                        'batch_code' => $code,
                        'public_registration_url_id' => (string) Str::ulid(),
                        'is_public_url_enable' => false,
                        'date_started' => $row['date_started'],
                        'projected_end_date' => $row['projected_end_date'] ?? null,
                        'setup' => $row['setup'],
                        'academic_industry_id' => $industry->id,
                        'academic_program_type_id' => $programType->id,
                    ]);
                    $this->saveWithImportTimestamps($batch, $row);

                    return $batch;
                });
>>>>>>> 7319bfe45d3b4647f65d540a49f9a4bbf6a8518a
                $createdIds[] = ['model' => Batches::class, 'id' => $batch->id];
                $successCount++;
            } catch (\Throwable $e) {
                $errors[] = "Row {$rowNum}: {$e->getMessage()}";
            }
        }

        return $this->finishImport('batches', $validated['file_name'] ?? 'import.csv', count($validated['rows']), $successCount, $errors, $warnings, $createdIds);
    }

<<<<<<< HEAD
    /** Collapses legacy's 3 booleans onto the current single status string. Dissolved wins, then completed, then open/default active. */
    private function resolveStatus(array $row): string
    {
        if ($this->truthy($row['is_dissolved'] ?? null)) {
            return Statuses::TERMINATED;
        }
        if ($this->truthy($row['is_completed'] ?? null)) {
=======
    /**
     * Collapses legacy's 3 booleans onto the current single status string. `terminated` is a
     * separate, harsher lifecycle end-state than archiving (see BatchesController::terminate())
     * and isn't something a legacy record can assert on its own — both is_completed and
     * is_dissolved just mean the batch is no longer active, i.e. archived (`inactive`).
     */
    private function resolveStatus(array $row): string
    {
        if ($this->truthy($row['is_completed'] ?? null) || $this->truthy($row['is_dissolved'] ?? null)) {
>>>>>>> 7319bfe45d3b4647f65d540a49f9a4bbf6a8518a
            return Statuses::INACTIVE;
        }

        return Statuses::ACTIVE;
    }

    private function truthy(mixed $value): bool
    {
        return in_array(is_string($value) ? strtolower(trim($value)) : $value, [1, '1', true, 'true', 'yes'], true);
    }

    private function reservedStartLabel(): string
    {
        return 'FBS-' . str_pad((string) self::RESERVED_SEQUENCE_START, 3, '0', STR_PAD_LEFT);
    }
}
