<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Requests\SubmitApplicationRequest;
use App\Http\Resources\RecruitmentApplicationResource;
use App\Http\Resources\RecruitmentFormResource;
use App\Services\RecruitmentService;
use Illuminate\Http\JsonResponse;
use InvalidArgumentException;

class RecruitmentController extends BaseApiController
{
    public function __construct(protected RecruitmentService $recruitmentService)
    {
    }

    public function form(): JsonResponse
    {
        $form = $this->recruitmentService->getActiveForm();

        return $this->successResponse(
            new RecruitmentFormResource($form),
            'Recruitment form retrieved successfully'
        );
    }

    public function apply(SubmitApplicationRequest $request): JsonResponse
    {
        $rawAnswers = $request->input('answers', []);
        if (is_string($rawAnswers)) {
            $decoded = json_decode($rawAnswers, true);
            $rawAnswers = is_array($decoded) ? $decoded : [];
        }

        $files = $request->file('files', []);
        if (! is_array($files)) {
            $files = [];
        }

        $payload = $request->validated();
        $payload['answers'] = $rawAnswers;

        try {
            $application = $this->recruitmentService->submitApplication(
                $payload,
                $files
            );
        } catch (InvalidArgumentException $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }

        return $this->successResponse(
            new RecruitmentApplicationResource($application),
            'Application submitted successfully',
            201
        );
    }
}
