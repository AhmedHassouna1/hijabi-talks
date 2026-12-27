<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HeroSlide extends Model
{
    use HasFactory;

    protected $fillable = [
        'image_url',
        'caption_ar',
        'caption_en',
        'display_order',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'display_order' => 'integer',
    ];

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('display_order', 'asc')->orderBy('id', 'asc');
    }

    public function getLocalizedCaption(?string $locale = null): ?string
    {
        $locale = $locale ?: app()->getLocale();

        if ($locale === 'en') {
            return ! empty($this->caption_en) ? $this->caption_en : $this->caption_ar;
        }

        return ! empty($this->caption_ar) ? $this->caption_ar : $this->caption_en;
    }

    public function getResolvedImageUrl(): string
    {
        if (str_starts_with($this->image_url, 'http://') || str_starts_with($this->image_url, 'https://')) {
            return $this->image_url;
        }

        return url(ltrim($this->image_url, '/'));
    }
}
