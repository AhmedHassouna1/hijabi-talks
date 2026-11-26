<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Requests\ReportFilterRequest;
use App\Services\AnalyticsService;
use App\Services\ReportExportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class AdminReportController extends BaseApiController
{
    public function __construct(
        protected AnalyticsService $analyticsService,
        protected ReportExportService $exportService
    ) {
    }

    public function overview(ReportFilterRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $data = $this->analyticsService->getOverview(
            $validated['date_from'] ?? null,
            $validated['date_to'] ?? null
        );

        return $this->successResponse($data, 'Analytics overview retrieved successfully');
    }

    public function export(ReportFilterRequest $request): Response
    {
        $validated = $request->validated();
        $type = $validated['type'] ?? 'events';

        $csv = $this->exportService->generateCsv(
            $type,
            $validated['date_from'] ?? null,
            $validated['date_to'] ?? null
        );

        $filename = "hijabi-talks-{$type}-report-" . now()->format('Y-m-d') . '.csv';

        return response($csv, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Cache-Control' => 'no-store, no-cache',
        ]);
    }
}
