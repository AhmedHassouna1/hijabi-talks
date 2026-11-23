<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\EventStatus;
use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Requests\Events\StoreEventRequest;
use App\Http\Requests\Events\StoreEventScheduleRequest;
use App\Http\Requests\Events\UpdateEventRequest;
use App\Http\Requests\Events\UpdateEventStatusRequest;
use App\Http\Resources\EventResource;
use App\Http\Resources\EventScheduleResource;
use App\Models\Event;
use App\Models\EventSchedule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminEventController extends BaseApiController
{
    /**
     * Get all events with filter and counts for admin table.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Event::query()->with(['schedules', 'media'])->latest('start_date');

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        if ($request->filled('category')) {
            $query->where('category', $request->query('category'));
        }

        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('title_ar', 'like', "%{$search}%")
                  ->orWhere('title_en', 'like', "%{$search}%")
                  ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        $perPage = min((int) $request->query('per_page', 15), 100);
        $events = $query->paginate($perPage);

        // Stats summary
        $stats = [
            'total' => Event::count(),
            'published' => Event::where('status', EventStatus::Published->value)->count(),
            'draft' => Event::where('status', EventStatus::Draft->value)->count(),
            'completed' => Event::where('status', EventStatus::Completed->value)->count(),
        ];

        return $this->successResponse([
            'events' => EventResource::collection($events->items()),
            'pagination' => [
                'total' => $events->total(),
                'per_page' => $events->perPage(),
                'current_page' => $events->currentPage(),
                'last_page' => $events->lastPage(),
            ],
            'stats' => $stats,
        ], 'Admin events list retrieved successfully');
    }

    /**
     * Store a newly created event.
     */
    public function store(StoreEventRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $validated['created_by'] = $request->user()?->id;
        $validated['status'] = $validated['status'] ?? EventStatus::Draft->value;

        $event = DB::transaction(function () use ($validated) {
            return Event::create($validated);
        });

        $event->load(['schedules', 'media']);

        return $this->successResponse(
            new EventResource($event),
            'تم إنشاء الفعالية بنجاح / Event created successfully',
            201
        );
    }

    /**
     * Get single event for editing.
     */
    public function show(Event $event): JsonResponse
    {
        $event->load(['schedules', 'media', 'creator']);

        return $this->successResponse(
            new EventResource($event),
            'Event details retrieved successfully'
        );
    }

    /**
     * Update an event.
     */
    public function update(UpdateEventRequest $request, Event $event): JsonResponse
    {
        DB::transaction(function () use ($request, $event) {
            $event->update($request->validated());
        });

        $event->load(['schedules', 'media']);

        return $this->successResponse(
            new EventResource($event),
            'تم تحديث بيانات الفعالية بنجاح / Event updated successfully'
        );
    }

    /**
     * Delete an event.
     */
    public function destroy(Event $event): JsonResponse
    {
        DB::transaction(function () use ($event) {
            $event->delete();
        });

        return $this->successResponse(
            null,
            'تم حذف الفعالية بنجاح / Event deleted successfully'
        );
    }

    /**
     * Add a schedule item to an event.
     */
    public function storeSchedule(StoreEventScheduleRequest $request, Event $event): JsonResponse
    {
        $validated = $request->validated();
        $validated['event_id'] = $event->id;
        $validated['order'] = $validated['order'] ?? ($event->schedules()->max('order') + 1);

        $schedule = $event->schedules()->create($validated);

        return $this->successResponse(
            new EventScheduleResource($schedule),
            'تم إضافة جلسة البرنامج بنجاح / Schedule item created successfully',
            201
        );
    }

    /**
     * Delete a schedule item.
     */
    public function destroySchedule(EventSchedule $schedule): JsonResponse
    {
        $schedule->delete();

        return $this->successResponse(
            null,
            'تم حذف جلسة البرنامج بنجاح / Schedule item deleted successfully'
        );
    }

    /**
     * Update event status (publish, draft, complete, cancel).
     */
    public function updateStatus(UpdateEventStatusRequest $request, Event $event): JsonResponse
    {
        $event->update(['status' => $request->validated()['status']]);
        $event->load(['schedules', 'media']);

        return $this->successResponse(
            new EventResource($event),
            'تم تحديث حالة الفعالية بنجاح / Event status updated successfully'
        );
    }
}
