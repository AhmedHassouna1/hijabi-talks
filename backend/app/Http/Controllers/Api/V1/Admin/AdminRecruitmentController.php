<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\ApplicationStatus;
use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Requests\PromoteApplicantRequest;
use App\Http\Requests\UpdateApplicationStatusRequest;
use App\Http\Requests\UpdateRecruitmentFormRequest;
use App\Http\Resources\RecruitmentApplicationResource;
use App\Http\Resources\RecruitmentFormResource;
use App\Models\RecruitmentApplication;
use App\Services\RecruitmentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use InvalidArgumentException;

class AdminRecruitmentController extends BaseApiController
{
    public function __construct(protected RecruitmentService $recruitmentService)
    {
    }

    public function getForm(): JsonResponse
    {
        $form = $this->recruitmentService->getActiveForm();

        return $this->successResponse(
            new RecruitmentFormResource($form),
            'Recruitment form configuration retrieved successfully'
        );
    }

    public function updateForm(UpdateRecruitmentFormRequest $request): JsonResponse
    {
        $form = $this->recruitmentService->updateForm($request->validated(), $request->user());

        return $this->successResponse(
            new RecruitmentFormResource($form),
            'Recruitment form updated successfully'
        );
    }

    public function toggleStatus(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'is_open' => ['required', 'boolean'],
        ]);

        $form = $this->recruitmentService->toggleOpenStatus((bool) $validated['is_open'], $request->user());

        return $this->successResponse(
            new RecruitmentFormResource($form),
            'Recruitment status updated successfully'
        );
    }

    public function index(Request $request): JsonResponse
    {
        $query = RecruitmentApplication::with(['reviewedBy', 'promotedUser'])->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('search')) {
            $search = '%' . $request->string('search') . '%';
            $query->where(function ($q) use ($search) {
                $q->where('application_number', 'like', $search)
                    ->orWhere('applicant_name', 'like', $search)
                    ->orWhere('applicant_email', 'like', $search);
            });
        }

        $perPage = min(100, max(5, $request->integer('per_page', 15)));
        $applications = $query->paginate($perPage);

        return $this->successResponse([
            'applications' => RecruitmentApplicationResource::collection($applications->items()),
            'pagination' => [
                'total' => $applications->total(),
                'per_page' => $applications->perPage(),
                'current_page' => $applications->currentPage(),
                'last_page' => $applications->lastPage(),
            ],
            'stats' => $this->recruitmentService->getAdminStats(),
        ], 'Recruitment applications retrieved successfully');
    }

    public function show(RecruitmentApplication $application): JsonResponse
    {
        $application->load(['reviewedBy', 'promotedUser']);

        return $this->successResponse(
            new RecruitmentApplicationResource($application),
            'Application details retrieved successfully'
        );
    }

    public function updateStatus(UpdateApplicationStatusRequest $request, RecruitmentApplication $application): JsonResponse
    {
        try {
            $updated = $this->recruitmentService->updateApplicationStatus(
                $application,
                ApplicationStatus::from($request->validated('status')),
                $request->validated('admin_notes'),
                $request->user()
            );
        } catch (InvalidArgumentException $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }

        return $this->successResponse(
            new RecruitmentApplicationResource($updated),
            'Application status updated successfully'
        );
    }

    public function promote(PromoteApplicantRequest $request, RecruitmentApplication $application): JsonResponse
    {
        try {
            $promoted = $this->recruitmentService->promoteToTeamMember(
                $application,
                $request->validated(),
                $request->user()
            );
        } catch (InvalidArgumentException $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }

        return $this->successResponse(
            new RecruitmentApplicationResource($promoted),
            'Applicant promoted to team member successfully'
        );
    }
}
