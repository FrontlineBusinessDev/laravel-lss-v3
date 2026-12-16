<?php

namespace App\Http\Controllers\v1\Developer\Report;

use App\Support\Reports\ReportOverviewBuilder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Chart data for the Reports page. Uses the same period / program / status /
 * track filters as the summary, totals and export endpoints, so the charts
 * always describe exactly the batches listed below them.
 */
class ReportOverviewController extends ReportController
{
    public function overview(Request $request): JsonResponse
    {
        $filters = $this->filtersFromRequest($request);
        $query = $this->baseQuery($filters);
        $this->applyIndustryFilter($query, $filters);
        $this->applyProgramFilter($query, $filters);

        $from = $filters['date_from'];
        $to = $filters['date_to'];
        $singleYear = $from && $to && substr($from, 0, 4) === substr($to, 0, 4);

        return response()->json(ReportOverviewBuilder::build($query->get(), ! $singleYear));
    }
}
