<?php

namespace App\Http\Controllers\v1\Developer\Documents;

use App\Http\Controllers\v1\BaseController;
use App\Models\TraineeDocument;
use App\Models\Trainees;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Summary tiles, per-type counts and the per-trainee completeness checklist
 * for the Documents page. Only active trainees count toward "missing".
 */
class DocumentsOverviewController extends BaseController
{
    protected string $model = TraineeDocument::class;

    public const TYPES = ['resume', 'endorsement-letter', 'moa', 'liability-waiver', 'scanned-evaluations'];

    public function overview(): JsonResponse
    {
        $traineeIds = Trainees::query()->where('status', 'active')->pluck('id');
        $docs = TraineeDocument::query()->whereIn('trainee_id', $traineeIds)->get(['trainee_id', 'document_type', 'created_at']);
        $have = $docs->groupBy('trainee_id')->map(fn ($g) => $g->pluck('document_type')->unique());
        $complete = $traineeIds->filter(fn ($id) => ($have[$id] ?? collect())->intersect(self::TYPES)->count() === count(self::TYPES))->count();

        return $this->sendResponse([
            'trainees' => $traineeIds->count(),
            'documents' => TraineeDocument::count(),
            'complete' => $complete,
            'missing' => $traineeIds->count() * count(self::TYPES) - $have->sum(fn ($t) => $t->intersect(self::TYPES)->count()),
            'thisMonth' => TraineeDocument::where('created_at', '>=', now()->startOfMonth())->count(),
            'byType' => collect(self::TYPES)->map(fn ($t) => [
                'type' => $t,
                'count' => $docs->where('document_type', $t)->pluck('trainee_id')->unique()->count(),
            ])->all(),
        ], 'ok');
    }

    public function checklist(Request $request): JsonResponse
    {
        $request->validate(['status' => 'nullable|in:all,incomplete,complete', 'per_page' => 'nullable|integer|min:1|max:100']);
        $query = Trainees::query()->where('status', 'active')->with(['batch:id,batch_code', 'documents:id,trainee_id,document_type'])
            ->when($request->search, fn ($q, $s) => $q->where(fn ($w) => $w
                ->where('first_name', 'like', "%{$s}%")->orWhere('last_name', 'like', "%{$s}%")
                ->orWhereHas('batch', fn ($b) => $b->where('batch_code', 'like', "%{$s}%"))));

        $rows = $query->orderBy('last_name')->get()->map(function (Trainees $t) {
            $types = $t->documents->pluck('document_type')->unique()->intersect(self::TYPES)->values();

            return [
                'id' => $t->id,
                'name' => trim($t->first_name.' '.$t->last_name),
                'batch' => $t->batch?->batch_code,
                'types' => $types->all(),
                'count' => $types->count(),
            ];
        });

        $counts = ['all' => $rows->count(), 'complete' => $rows->where('count', count(self::TYPES))->count()];
        $counts['incomplete'] = $counts['all'] - $counts['complete'];
        $status = $request->input('status', 'all');
        $rows = $rows->when($status === 'complete', fn ($r) => $r->where('count', count(self::TYPES)))
            ->when($status === 'incomplete', fn ($r) => $r->where('count', '<', count(self::TYPES)))
            ->sortBy('count')->values();

        $per = (int) $request->input('per_page', 10);
        $page = max(1, (int) $request->input('page', 1));

        return $this->sendResponse([
            'rows' => $rows->forPage($page, $per)->values(),
            'total' => $rows->count(),
            'counts' => $counts,
            'types' => self::TYPES,
        ], 'ok');
    }
}
