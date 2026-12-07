<?php

namespace App\Http\Controllers\v1\Developer\Settings\Import;

use App\Http\Controllers\v1\Controller;
use App\Models\CertificateCitation;
use App\Support\Import\ImportLogging;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Facades\DB;

/**
 * Phase 6 — legacy lcssv2_citation onto app_certificate_citations, as
 * standalone TEMPLATES only (the legacy schema has no per-trainee issued
 * certificate to import). Legacy's industry+program-type scoping has no
 * matching columns here, so it's folded into a synthesized title. Legacy
 * placeholder tokens like "(School name)" are carried over as-is — they
 * don't match this app's {{token}} syntax and need a manual touch-up.
 */
class CitationImportController extends Controller implements HasMiddleware
{
    use ImportLogging;

    public static function middleware(): array
    {
        return [new Middleware(['auth', 'role:admin|developer', 'throttle:60,1'])];
    }

    /** rows: [{industry, program_type, message}] */
    public function import(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'file_name' => ['nullable', 'string'],
            'rows' => ['required', 'array', 'min:1'],
<<<<<<< HEAD
            'rows.*.industry' => ['required', 'string'],
            'rows.*.program_type' => ['required', 'string'],
            'rows.*.message' => ['required', 'string'],
        ]);

=======
        ]);

        $rowRules = array_merge([
            'industry' => ['required', 'string'],
            'program_type' => ['required', 'string'],
            'message' => ['required', 'string'],
        ], $this->timestampRowRules());

>>>>>>> 7319bfe45d3b4647f65d540a49f9a4bbf6a8518a
        $errors = [];
        $warnings = ['Imported citation templates carry legacy "(Placeholder)" tokens as-is — rewrite them to this app\'s {{token}} syntax before issuing certificates from them.'];
        $successCount = 0;
        $createdIds = [];

        foreach ($validated['rows'] as $i => $row) {
            $rowNum = $i + 2;
<<<<<<< HEAD
            $body = trim($row['message']);
            if ($body === '') {
                $errors[] = "Row {$rowNum}: message is required.";
=======
            if ($error = $this->validateRow($row, $rowRules)) {
                $errors[] = "Row {$rowNum}: {$error}";

                continue;
            }
            $body = trim($row['message']);
            if ($body === '') {
                $errors[] = "Row {$rowNum}: message is required.";

                continue;
            }

            $title = "{$row['industry']} – {$row['program_type']} (imported)";
            if (CertificateCitation::where('title', $title)->exists()) {
                $errors[] = "Row {$rowNum}: duplicate citation template \"{$title}\" — skipped.";

>>>>>>> 7319bfe45d3b4647f65d540a49f9a4bbf6a8518a
                continue;
            }

            try {
<<<<<<< HEAD
                $citation = DB::transaction(fn () => CertificateCitation::create([
                    'title' => "{$row['industry']} – {$row['program_type']} (imported)",
                    'applies_to' => 'trainee',
                    'body_text' => $body,
                    'status' => 'active',
                    'critical' => false,
                    'created_by' => auth()->id(),
                ]));
=======
                $citation = DB::transaction(function () use ($title, $body, $row) {
                    $citation = new CertificateCitation([
                        'title' => $title,
                        'applies_to' => 'trainee',
                        'body_text' => $body,
                        'status' => 'active',
                        'critical' => false,
                        'created_by' => auth()->id(),
                    ]);
                    $this->saveWithImportTimestamps($citation, $row);

                    return $citation;
                });
>>>>>>> 7319bfe45d3b4647f65d540a49f9a4bbf6a8518a
                $createdIds[] = ['model' => CertificateCitation::class, 'id' => $citation->id];
                $successCount++;
            } catch (\Throwable $e) {
                $errors[] = "Row {$rowNum}: {$e->getMessage()}";
            }
        }

        return $this->finishImport('citations', $validated['file_name'] ?? 'import.csv', count($validated['rows']), $successCount, $errors, $warnings, $createdIds);
    }
}
