<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EventMedia extends Model
{
    use HasFactory;

    protected $fillable = [
        'event_id',
        'media_type',
        'file_url',
        'caption_ar',
        'caption_en',
        'display_order',
    ];

    protected $casts = [
        'display_order' => 'integer',
    ];

    /**
     * Parent event relationship.
     */
    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    /**
     * Localized caption.
     */
    public function getLocalizedCaption(?string $locale = null): ?string
    {
        $locale = $locale ?: app()->getLocale();
        return $locale === 'en' && !empty($this->caption_en) ? $this->caption_en : $this->caption_ar;
    }
}
