<?php

namespace App\Support\Reports;

use App\Models\Batches;
use App\Models\BiometricRecord;
use App\Models\Task;
use Illuminate\Support\Collection;

/**
 * Data for the single-batch report page. Attendance is derived from biometric
 * records: a day is "late" when its remarks mention "late", "absent" when there
 * is no time-in and no approved leave, otherwise "on time".
 */
class BatchReportBuilder
{
    private const BUCKETS = [[0, 25, '0–25%'], [25, 50, '25–50%'], [50, 75, '50–75%'], [75, 100, '75–99%'], [100, PHP_INT_MAX, '100%+']];

    public static function build(Batches $batch): array
    {
        $trainees = $batch->trainees()->with('school')->withCompletedHours()->get();
        $ids = $trainees->pluck('id');
        $tasks = Task::query()->where('status', 'completed')->where('batch_id', $batch->id)->get(['trainee_id', 'date', 'priority']);
        $records = BiometricRecord::query()->whereIn('trainee_id', $ids)->get();
        $fin = BatchFinancialsCalculator::forTrainees($trainees);
        $attendance = self::attendance($records);

        return [
            'batch' => [
                'id' => $batch->id,
                'code' => $batch->batch_code,
                'program' => $batch->academicProgramType?->name ?? '—',
                'track' => $batch->academicIndustry?->name ?? '—',
                'status' => $batch->status,
                'started' => $batch->date_started?->format('M j, Y') ?? '',
                'end' => $batch->projected_end_date?->format('M j, Y') ?? '',
            ],
            'tiles' => [
                'trainees' => $trainees->count(),
                'activities' => $tasks->count(),
                'hours' => round((float) $trainees->sum('completed_hours'), 1),
                'received' => $fin['totalReceived'],
                'balance' => $fin['totalBalance'],
            ],
            'traineeStatus' => $trainees->countBy('status')->map(fn($n, $s) => ['label' => (string) $s, 'value' => $n])->values(),
            'attendance' => $attendance['totals'],
            'payments' => ['received' => $fin['totalReceived'], 'balance' => $fin['totalBalance']],
            'perWeek' => self::perWeek($batch, $tasks),
            'hours' => self::histogram($trainees),
            'byPriority' => $tasks->groupBy(fn($t) => $t->priority ?: 'none')
                ->map(fn(Collection $g, $k) => ['label' => ucfirst($k), 'value' => $g->count()])->values(),
            'trainees' => $trainees->map(fn($t) => [
                'id' => $t->id,
                'name' => trim("{$t->first_name} {$t->last_name}"),
                'school' => $t->school?->school_name ?? '—',
                'completedHrs' => round((float) ($t->completed_hours ?? 0), 2),
                'requiredHrs' => (float) $t->required_hours,
                'attendance' => $attendance['rates'][$t->id] ?? null,
                'status' => $t->status,
                'received' => (float) $t->total_paid,
                'balance' => max(0, (float) $t->outstanding_balance),
            ])->values(),
        ];
    }

    private static function attendance(Collection $records): array
    {
        $totals = ['onTime' => 0, 'late' => 0, 'absent' => 0];
        $rates = [];

        foreach ($records->groupBy('trainee_id') as $id => $days) {
            $present = 0;
            foreach ($days as $r) {
                $kind = self::classify($r);
                $totals[$kind]++;
                $present += $kind === 'absent' ? 0 : 1;
            }
            $rates[$id] = (int) round($present / $days->count() * 100);
        }

        return ['totals' => $totals, 'rates' => $rates];
    }

    private static function classify(BiometricRecord $r): string
    {
        if (! $r->on_leave && ! $r->morning_time_in && ! $r->afternoon_time_in) {
            return 'absent';
        }

        return preg_match('/\blate\b/i', (string) $r->remarks) ? 'late' : 'onTime';
    }

    private static function perWeek(Batches $batch, Collection $tasks): Collection
    {
        $start = $batch->date_started?->copy()->startOfWeek();

        $end = $batch->projected_end_date;

        return $tasks->filter(fn($t) => $t->date && $start && $t->date >= $batch->date_started && (! $end || $t->date <= $end))
            ->groupBy(fn($t) => max(1, (int) floor($start->diffInDays($t->date->copy()->startOfWeek(), false) / 7) + 1))
            ->sortKeys()
            ->map(fn(Collection $g, $w) => ['label' => "W{$w}", 'value' => $g->count()])
            ->values();
    }

    private static function histogram(Collection $trainees): array
    {
        return array_map(fn(array $b) => [
            'label' => $b[2],
            'value' => $trainees->filter(function ($t) use ($b) {
                $pct = (float) $t->required_hours > 0 ? (float) ($t->completed_hours ?? 0) / (float) $t->required_hours * 100 : 0;

                return $pct >= $b[0] && $pct < $b[1];
            })->count(),
        ], self::BUCKETS);
    }
}
