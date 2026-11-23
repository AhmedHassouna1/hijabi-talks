<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EventSchedule extends Model
{
    use HasFactory;

    protected $fillable = [
        'event_id',
        'day_number',
        'start_time',
        'end_time',
        'title_ar',
        'title_en',
        'speaker_name_ar',
        'speaker_name_en',
        'description_ar',
        'description_en',
        'order',
    ];

    protected $casts = [
        'day_number' => 'integer',
        'order' => 'integer',
    ];

    /**
     * Parent event relationship.
     */
    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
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
     * Localized speaker name.
     */
    public function getLocalizedSpeakerName(?string $locale = null): ?string
    {
        $locale = $locale ?: app()->getLocale();
        return $locale === 'en' && !empty($this->speaker_name_en) ? $this->speaker_name_en : $this->speaker_name_ar;
    }

    /**
     * Localized description.
     */
    public function getLocalizedDescription(?string $locale = null): ?string
    {
        $locale = $locale ?: app()->getLocale();
        return $locale === 'en' && !empty($this->description_en) ? $this->description_en : $this->description_ar;
    }
}
