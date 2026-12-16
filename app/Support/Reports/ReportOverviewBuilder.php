<?php

namespace App\Support\Reports;

use App\Models\Batches;
use App\Models\Task;
use Illuminate\Support\Collection;

/**
 * Chart data for the Reports page, computed over an already-filtered set of
 * batches: per-period series (year buckets for all-time, month buckets inside
 * a single year), splits by program type / track, and the biggest unpaid
 * balances.
 */
class ReportOverviewBuilder
{
    private const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    /** @param Collection<int, Batches> $batches */
    public static function build(Collection $batches, bool $byYear): array
    {
        $activities = Task::query()
            ->where('status', 'completed')
            ->whereIn('batch_id', $batches->pluck('id'))
            ->selectRaw('batch_id, count(*) as total')
            ->groupBy('batch_id')
            ->pluck('total', 'batch_id');

        $rows = $batches->map(function (Batches $batch) use ($activities) {
            $trainees = $batch->trainees()->withCompletedHours()->get();
            $fin = BatchFinancialsCalculator::forTrainees($trainees);

            return [
                'id' => $batch->id,
                'code' => $batch->batch_code,
                'program' => $batch->academicProgramType?->name ?? '—',
                'track' => $batch->academicIndustry?->name ?? '—',
                'status' => $batch->status,
                'date' => $batch->date_started,
                'trainees' => $fin['traineeCount'],
                'received' => $fin['totalReceived'],
                'balance' => $fin['totalBalance'],
                'activities' => (int) ($activities[$batch->id] ?? 0),
            ];
        });

        return [
            'totals' => self::totals($rows),
            'periods' => self::periods($rows, $byYear),
            'byProgram' => self::group($rows, 'program'),
            'byTrack' => self::group($rows, 'track'),
            'topBalances' => $rows->where('balance', '>', 0)->sortByDesc('balance')->take(5)
                ->map(fn(array $r) => ['id' => $r['id'], 'label' => $r['code'], 'sub' => $r['program'], 'balance' => $r['balance']])
                ->values(),
        ];
    }

    private static function totals(Collection $rows): array
    {
        return [
            'batches' => $rows->count(),
            'active' => $rows->where('status', 'active')->count(),
            'trainees' => $rows->sum('trainees'),
            'received' => $rows->sum('received'),
            'balance' => $rows->sum('balance'),
            'activities' => $rows->sum('activities'),
        ];
    }

    private static function periods(Collection $rows, bool $byYear): Collection
    {
        $key = fn(array $r) => $byYear ? $r['date']->format('Y') : (int) $r['date']->format('n');
        $labels = $byYear
            ? $rows->map(fn(array $r) => $r['date']->format('Y'))->unique()->sort()->values()->all()
            : range(1, 12);

        return collect($labels)->map(function ($label) use ($rows, $key, $byYear) {
            $in = $rows->filter(fn(array $r) => $key($r) === $label);

            return [
                'label' => $byYear ? (string) $label : self::MONTHS[$label - 1],
                'received' => $in->sum('received'),
                'balance' => $in->sum('balance'),
                'trainees' => $in->sum('trainees'),
                'batches' => $in->count(),
                'activities' => $in->sum('activities'),
            ];
        })->values();
    }

    private static function group(Collection $rows, string $field): Collection
    {
        return $rows->groupBy($field)->map(fn(Collection $in, string $label) => [
            'label' => $label,
            'trainees' => $in->sum('trainees'),
            'activities' => $in->sum('activities'),
        ])->sortByDesc('trainees')->values();
    }
}
