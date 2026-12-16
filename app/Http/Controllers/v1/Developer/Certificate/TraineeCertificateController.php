<?php

namespace App\Http\Controllers\v1\Developer\Certificate;

use App\Http\Controllers\v1\Controller;
use App\Models\CertificateCitation;
use App\Models\TraineeCertificate;
use App\Models\Trainees;
use App\Models\TrainerEvaluation;
use App\Support\CertificateNumberGenerator;
use App\Support\CertificateTemplateResolver;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TraineeCertificateController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('developer/certificates/trainees/index')->asCsr();
    }

    /**
     * One row per trainee, eager-loading the (nullable) issued certificate.
     * Status is derived (issued / not_issued / not_eligible), not stored, so
     * it's applied via a conditional clause rather than the generic
     * BaseController column-filter mechanism.
     */
    public function paginationSearch(Request $request): JsonResponse
    {
        $query = Trainees::query()
            ->withCompletedHours()
            ->with([
                'batch:id,batch_code',
                'school:id,school_name',
                'academicProgram:id,name',
                'certificate.citation:id,title,body_text',
                'certificate.template',
                'certificate.issuedBy:id,first_name,last_name',
            ]);

        $search = trim((string) $request->input('search', ''));
        if ($search !== '') {
            $query->where(function (Builder $q) use ($search) {
                $q->whereLike('first_name', "%{$search}%")
                    ->orWhereLike('last_name', "%{$search}%")
                    ->orWhereLike('email', "%{$search}%");
            });
        }

        $filters = (array) $request->input('filters', []);

        $batchIds = array_values(array_filter((array) ($filters['batch_id'] ?? []), fn($v) => $v !== '' && $v !== null));
        if (! empty($batchIds)) {
            $query->whereIn('batch_id', $batchIds);
        }

        $schoolIds = array_values(array_filter((array) ($filters['school_id'] ?? []), fn($v) => $v !== '' && $v !== null));
        if (! empty($schoolIds)) {
            $query->whereIn('school_id', $schoolIds);
        }

        $programIds = array_values(array_filter((array) ($filters['academic_program_id'] ?? []), fn($v) => $v !== '' && $v !== null));
        if (! empty($programIds)) {
            $query->whereIn('academic_program_id', $programIds);
        }

        // withSum's aggregate can't be filtered via HAVING here: Laravel wraps
        // paginate()'s count query in a subquery with no GROUP BY, which
        // SQLite (and strict-mode MySQL) reject for a bare HAVING. A
        // correlated subquery in WHERE works in both the row query and the
        // wrapped count query.
        $completedHoursExpr = Trainees::completedHoursSql();

        // Certificate issuance is blocked while this is > 0 (Trainer Evaluation requirement).
        $pendingTrainerEvalExpr = Trainees::pendingTrainerEvalSql();

        $issuedScope = fn(Builder $q) => $q->whereHas('certificate', fn(Builder $c) => $c->whereNotNull('issued_at'));
        $eligibleScope = fn(Builder $q) => $q->whereRaw("{$completedHoursExpr} >= required_hours")
            ->whereRaw("{$pendingTrainerEvalExpr} = 0")
            ->whereDoesntHave('certificate', fn(Builder $c) => $c->whereNotNull('issued_at'));
        $notEligibleScope = fn(Builder $q) => $q->where(function (Builder $w) use ($completedHoursExpr, $pendingTrainerEvalExpr) {
            $w->whereRaw("{$completedHoursExpr} < required_hours")
                ->orWhereRaw("{$pendingTrainerEvalExpr} > 0");
        });

        // Counts honour search + batch/school filters but not the status scope.
        $statusCounts = [
            'all' => (clone $query)->count(),
            'issued' => $issuedScope(clone $query)->count(),
            'not_issued' => $eligibleScope(clone $query)->count(),
            'not_eligible' => $notEligibleScope(clone $query)->count(),
        ];

        $status = is_string($filters['status'] ?? null) ? $filters['status'] : 'all';
        match ($status) {
            'issued' => $query->whereHas('certificate', fn(Builder $q) => $q->whereNotNull('issued_at')),
            'not_issued' => $query->whereRaw("{$completedHoursExpr} >= required_hours")
                ->whereRaw("{$pendingTrainerEvalExpr} = 0")
                ->whereDoesntHave('certificate', fn(Builder $q) => $q->whereNotNull('issued_at')),
            'not_eligible' => $query->where(function (Builder $q) use ($completedHoursExpr, $pendingTrainerEvalExpr) {
                $q->whereRaw("{$completedHoursExpr} < required_hours")
                    ->orWhereRaw("{$pendingTrainerEvalExpr} > 0");
            }),
            default => null,
        };

        $sortable = ['first_name', 'last_name'];
        $sortBy = in_array($request->string('sort_by')->toString(), $sortable, true)
            ? $request->string('sort_by')->toString()
            : 'last_name';
        $sortDir = $request->string('sort_dir', 'asc')->toString() === 'desc' ? 'desc' : 'asc';
        $query->orderBy($sortBy, $sortDir);

        $perPage = max(1, min((int) $request->input('per_page', 10), 100));
        $paginator = $query->paginate($perPage, ['*'], 'page', (int) $request->input('page', 1));

        return response()->json([
            'success' => true,
            'message' => '',
            'data' => [
                'data' => $paginator->items(),
                'meta' => [
                    'current_page' => $paginator->currentPage(),
                    'last_page' => $paginator->lastPage(),
                    'per_page' => $paginator->perPage(),
                    'total' => $paginator->total(),
                    'from' => $paginator->firstItem(),
                    'to' => $paginator->lastItem(),
                ],
                'status_counts' => $statusCounts,
            ],
        ]);
    }

    /**
     * Issues (or re-issues) a trainee's certificate: generates certificate_no
     * on first issue, attaches the chosen citation + template, stamps issued_at.
     */
    public function issue(Request $request, int|string $trainee): JsonResponse
    {
        $traineeModel = Trainees::findOrFail($trainee);

        abort_if(
            $this->hasPendingTrainerEvaluations($traineeModel),
            422,
            'This trainee still has a pending Trainer Evaluation and is not yet eligible for certificate issuance.',
        );

        $validated = $request->validate([
            'citation_id' => [
                'required',
                Rule::exists('app_certificate_citations', 'id')->where(
                    fn($q) => $q->whereIn('applies_to', ['trainee', 'both']),
                ),
            ],
            'template_id' => [
                'nullable',
                Rule::exists('app_certificate_templates', 'id')->where(
                    fn($q) => $q->where('certificate_type', 'trainee'),
                ),
            ],
        ]);

        $certificate = DB::transaction(function () use ($traineeModel, $validated) {
            $existing = TraineeCertificate::where('trainee_id', $traineeModel->id)->first();
            $certificateNo = $existing?->certificate_no ?? CertificateNumberGenerator::next(TraineeCertificate::class, 'CERT-', now()->year);
            $publicId = $existing?->public_id ?? (string) Str::ulid();
            $templateId = $validated['template_id'] ?? CertificateTemplateResolver::defaultTemplateId('trainee');

            return TraineeCertificate::updateOrCreate(
                ['trainee_id' => $traineeModel->id],
                [
                    'certificate_no' => $certificateNo,
                    'public_id' => $publicId,
                    'citation_id' => $validated['citation_id'],
                    'template_id' => $templateId,
                    'issued_at' => now()->toDateString(),
                    'issued_by' => auth()->id(),
                    'learning_outcomes_snapshot' => $this->currentOutcomesSnapshot($traineeModel),
                ],
            );
        });

        return response()->json([
            'success' => true,
            'message' => 'Certificate issued successfully.',
            'data' => $certificate->load('citation', 'template'),
        ]);
    }

    /** True when the trainee has at least one assigned-batch trainer without a submitted evaluation. */
    private function hasPendingTrainerEvaluations(Trainees $trainee): bool
    {
        if (! $trainee->batch_id) {
            return false;
        }

        $assignedTrainerIds = DB::table('app_batch_trainer')->where('batch_id', $trainee->batch_id)->pluck('trainer_id');
        if ($assignedTrainerIds->isEmpty()) {
            return false;
        }

        $evaluatedTrainerIds = TrainerEvaluation::where('trainee_id', $trainee->id)
            ->whereNotNull('submitted_at')
            ->pluck('trainer_id');

        return $assignedTrainerIds->diff($evaluatedTrainerIds)->isNotEmpty();
    }

    /**
     * Freezes the trainee's currently-achieved (active) learning outcomes
     * into the certificate at issue/reissue time. Called on every issue()
     * call, so reissuing always re-captures the trainee's outcomes as of
     * that moment — the only way an already-issued certificate's snapshot
     * changes.
     *
     * @return array<int, array{id: int, title: string}>
     */
    private function currentOutcomesSnapshot(Trainees $trainee): array
    {
        return $trainee->learningOutcomes()
            ->wherePivot('status', 'active')
            ->get(['app_settings_academic_learning_outcomes.id', 'learning_outcomes'])
            ->map(fn($outcome) => ['id' => $outcome->id, 'title' => $outcome->learning_outcomes])
            ->values()
            ->all();
    }

}
