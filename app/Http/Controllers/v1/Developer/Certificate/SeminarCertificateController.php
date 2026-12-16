<?php

namespace App\Http\Controllers\v1\Developer\Certificate;

use App\Http\Controllers\v1\Controller;
use App\Models\SeminarCertificate;
use App\Models\SeminarParticipant;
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

class SeminarCertificateController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('developer/certificates/seminar/index')->asCsr();
    }

    public function paginationSearch(Request $request): JsonResponse
    {
        $query = SeminarParticipant::query()
            ->with([
                'seminar:id,topic',
                'certificate.citation:id,title',
                'certificate.template',
            ]);

        $search = trim((string) $request->input('search', ''));
        if ($search !== '') {
            $query->where(function (Builder $q) use ($search) {
                $q->whereLike('name', "%{$search}%")
                    ->orWhereLike('email', "%{$search}%");
            });
        }

        $filters = (array) $request->input('filters', []);

        $seminarIds = array_values(array_filter((array) ($filters['seminar_id'] ?? []), fn($v) => $v !== '' && $v !== null));
        if (! empty($seminarIds)) {
            $query->whereIn('seminar_id', $seminarIds);
        }

        // Counts honour search + seminar filter but not the status scope.
        $statusCounts = [
            'all' => (clone $query)->count(),
            'issued' => (clone $query)->whereHas('certificate', fn(Builder $q) => $q->whereNotNull('issued_at'))->count(),
            'not_issued' => (clone $query)->whereDoesntHave('certificate', fn(Builder $q) => $q->whereNotNull('issued_at'))->count(),
        ];

        $status = is_string($filters['status'] ?? null) ? $filters['status'] : 'all';
        match ($status) {
            'issued' => $query->whereHas('certificate', fn(Builder $q) => $q->whereNotNull('issued_at')),
            'not_issued' => $query->whereDoesntHave('certificate', fn(Builder $q) => $q->whereNotNull('issued_at')),
            default => null,
        };

        $sortDir = $request->string('sort_dir', 'asc')->toString() === 'desc' ? 'desc' : 'asc';
        $query->orderBy('name', $sortDir);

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

    public function issue(Request $request, int|string $participant): JsonResponse
    {
        $participantModel = SeminarParticipant::findOrFail($participant);

        $validated = $request->validate([
            'citation_id' => [
                'required',
                Rule::exists('app_certificate_citations', 'id')->where(
                    fn($q) => $q->whereIn('applies_to', ['seminar', 'both']),
                ),
            ],
            'template_id' => [
                'nullable',
                Rule::exists('app_certificate_templates', 'id')->where(
                    fn($q) => $q->where('certificate_type', 'seminar'),
                ),
            ],
        ]);

        $certificate = DB::transaction(function () use ($participantModel, $validated) {
            $existing = SeminarCertificate::where('seminar_participant_id', $participantModel->id)->first();
            $certificateNo = $existing?->certificate_no ?? CertificateNumberGenerator::next(SeminarCertificate::class, 'SEM-CERT-', now()->year);
            $publicId = $existing?->public_id ?? (string) Str::ulid();
            $templateId = $validated['template_id'] ?? CertificateTemplateResolver::defaultTemplateId('seminar');

            return SeminarCertificate::updateOrCreate(
                ['seminar_participant_id' => $participantModel->id],
                [
                    'certificate_no' => $certificateNo,
                    'public_id' => $publicId,
                    'citation_id' => $validated['citation_id'],
                    'template_id' => $templateId,
                    'issued_at' => now()->toDateString(),
                    'issued_by' => auth()->id(),
                ],
            );
        });

        return response()->json([
            'success' => true,
            'message' => 'Certificate issued successfully.',
            'data' => $certificate->load('citation', 'template'),
        ]);
    }

}
