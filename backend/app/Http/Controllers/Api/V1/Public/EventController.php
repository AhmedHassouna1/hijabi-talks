<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Enums\EventStatus;
use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Resources\EventResource;
use App\Models\Event;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EventController extends BaseApiController
{
    /**
     * Get published upcoming events list with filtering.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Event::published()->upcoming()->with(['schedules', 'media']);

        // Filter by category
        if ($request->filled('category')) {
            $query->where('category', $request->query('category'));
        }

        // Search in titles & summaries
        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('title_ar', 'like', "%{$search}%")
                  ->orWhere('title_en', 'like', "%{$search}%")
                  ->orWhere('summary_ar', 'like', "%{$search}%")
                  ->orWhere('summary_en', 'like', "%{$search}%");
            });
        }

        $perPage = min((int) $request->query('per_page', 9), 50);
        $events = $query->orderBy('start_date', 'asc')->paginate($perPage);

        return $this->successResponse([
            'events' => EventResource::collection($events->items()),
            'pagination' => [
                'total' => $events->total(),
                'per_page' => $events->perPage(),
                'current_page' => $events->currentPage(),
                'last_page' => $events->lastPage(),
            ],
        ], 'Upcoming published events retrieved successfully');
    }

    /**
     * Get featured event for hero spotlight.
     */
    public function featured(Request $request): JsonResponse
    {
        $event = Event::published()->featured()->upcoming()->with(['schedules', 'media'])->first()
            ?? Event::published()->upcoming()->with(['schedules', 'media'])->first();

        return $this->successResponse(
            $event ? new EventResource($event) : null,
            'Featured event retrieved successfully'
        );
    }

    /**
     * Get archived / past completed events.
     */
    public function archive(Request $request): JsonResponse
    {
        $perPage = min((int) $request->query('per_page', 12), 50);

        $events = Event::archived()
            ->with(['media'])
            ->orderBy('start_date', 'desc')
            ->paginate($perPage);

        return $this->successResponse([
            'events' => EventResource::collection($events->items()),
            'pagination' => [
                'total' => $events->total(),
                'per_page' => $events->perPage(),
                'current_page' => $events->currentPage(),
                'last_page' => $events->lastPage(),
            ],
        ], 'Past events archive retrieved successfully');
    }

    /**
     * Get single event details by slug.
     */
    public function show(Request $request, string $slug): JsonResponse
    {
        $event = Event::where('slug', $slug)
            ->with(['schedules', 'media'])
            ->first();

        if (!$event) {
            return $this->errorResponse('الفعالية المطلوبة غير موجودة / Event not found', 404);
        }

        // Guests cannot view drafts
        if ($event->status === EventStatus::Draft) {
            $user = $request->user('sanctum');
            if (!$user || !$user->isAdmin()) {
                return $this->errorResponse('هذه الفعالية غير منشورة حالياً / This event is not published', 404);
            }
        }

        return $this->successResponse(
            new EventResource($event),
            'Event details retrieved successfully'
        );
    }
}
