<?php

namespace App\Http\Controllers\v1\Developer\Report;

use App\Http\Controllers\v1\BaseController;
use App\Models\Batches;
use App\Support\Reports\BatchReportBuilder;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;

/** Single-batch report: the page shell plus its JSON data. */
class BatchReportController extends BaseController
{
    public function page(int $batch): Response
    {
        return Inertia::render('developer/reports/batch/report', ['batchId' => $batch])->asCsr();
    }

    public function data(int $batch): JsonResponse
    {
        return response()->json(BatchReportBuilder::build(Batches::with(['academicProgramType', 'academicIndustry'])->findOrFail($batch)));
    }
}

