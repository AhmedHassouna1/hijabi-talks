<?php

namespace App\Models;

use App\Enums\EventCategory;
use App\Enums\EventStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Event extends Model
{
    use HasFactory;

    protected $fillable = [
        'slug',
        'title_ar',
        'title_en',
        'summary_ar',
        'summary_en',
        'description_ar',
        'description_en',
        'category',
        'cover_image',
        'location_name_ar',
        'location_name_en',
        'address_ar',
        'address_en',
        'google_maps_url',
        'start_date',
        'end_date',
        'capacity',
        'is_featured',
        'status',
        'created_by',
    ];

    protected $casts = [
        'status' => EventStatus::class,
        'category' => EventCategory::class,
        'start_date' => 'datetime',
        'end_date' => 'datetime',
        'capacity' => 'integer',
        'is_featured' => 'boolean',
    ];

    /**
     * Boot model logic: generate unique slug if not provided.
     */
    protected static function boot(): void
    {
        parent::boot();

        static::creating(function (Event $event) {
            if (empty($event->slug)) {
                $baseSlug = Str::slug($event->title_en ?: $event->title_ar);
                if (empty($baseSlug)) {
                    $baseSlug = 'event-' . Str::random(6);
                }

                $slug = $baseSlug;
                $counter = 1;
                while (static::where('slug', $slug)->exists()) {
                    $slug = "{$baseSlug}-{$counter}";
                    $counter++;
                }

                $event->slug = $slug;
            }
        });
    }

    /**
     * Event schedules relationship.
     */
    public function schedules(): HasMany
    {
        return $this->hasMany(EventSchedule::class)->orderBy('day_number')->orderBy('order');
    }

    /**
     * Event media gallery relationship.
     */
    public function media(): HasMany
    {
        return $this->hasMany(EventMedia::class)->orderBy('display_order');
    }

    /**
     * Event ticket tiers relationship.
     */
    public function ticketTiers(): HasMany
    {
        return $this->hasMany(TicketTier::class)->orderBy('sort_order');
    }

    /**
     * Event bookings relationship.
     */
    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }

    /**
     * Event gate check-in logs.
     */
    public function checkins(): HasMany
    {
        return $this->hasMany(TicketCheckin::class);
    }

    /**
     * Event creator.
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Scope for published events.
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', EventStatus::Published->value);
    }

    /**
     * Scope for featured events.
     */
    public function scopeFeatured(Builder $query): Builder
    {
        return $query->where('is_featured', true);
    }

    /**
     * Scope for upcoming events.
     */
    public function scopeUpcoming(Builder $query): Builder
    {
        return $query->where('end_date', '>=', now()->startOfDay());
    }

    /**
     * Scope for past/completed archive events.
     */
    public function scopeArchived(Builder $query): Builder
    {
        return $query->where(function ($q) {
            $q->where('status', EventStatus::Completed->value)
              ->orWhere(function ($sub) {
                  $sub->where('end_date', '<', now())
                      ->where('status', '!=', EventStatus::Draft->value);
              });
        });
    }

    /**
     * Localized title.
     */
    public function getLocalizedTitle(?string $locale = null): string
    {
        $locale = $locale ?: app()->getLocale();
        return $locale === 'en' && !empty($this->title_en) ? $this->title_en : $this->title_ar;
    }

    /**
     * Localized summary.
     */
    public function getLocalizedSummary(?string $locale = null): ?string
    {
        $locale = $locale ?: app()->getLocale();
        return $locale === 'en' && !empty($this->summary_en) ? $this->summary_en : $this->summary_ar;
    }

    /**
     * Localized description.
     */
    public function getLocalizedDescription(?string $locale = null): string
    {
        $locale = $locale ?: app()->getLocale();
        return $locale === 'en' && !empty($this->description_en) ? $this->description_en : $this->description_ar;
    }

    /**
     * Localized location name.
     */
    public function getLocalizedLocationName(?string $locale = null): string
    {
        $locale = $locale ?: app()->getLocale();
        return $locale === 'en' && !empty($this->location_name_en) ? $this->location_name_en : $this->location_name_ar;
    }

    /**
     * Localized address.
     */
    public function getLocalizedAddress(?string $locale = null): ?string
    {
        $locale = $locale ?: app()->getLocale();
        return $locale === 'en' && !empty($this->address_en) ? $this->address_en : $this->address_ar;
    }

    /**
     * Team members assigned to this event.
     */
    public function teamMembers(): \Illuminate\Database\Eloquent\Relations\BelongsToMany
    {
        return $this->belongsToMany(User::class, 'event_team_members')
            ->withPivot(['role_in_event', 'notes', 'assigned_by', 'assigned_at'])
            ->withTimestamps();
    }

    /**
     * Event team member pivot records.
     */
    public function eventTeamMembers(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(EventTeamMember::class);
    }

    /**
     * Tasks associated with this event.
     */
    public function tasks(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Task::class);
    }
}
