<?php

namespace App\Models;

use App\Enums\SettingGroup;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SiteSetting extends Model
{
    use HasFactory;

    protected $fillable = [
        'group',
        'key',
        'type',
        'value',
    ];

    protected $casts = [
        'value' => 'array',
        'group' => SettingGroup::class,
    ];

    public function getLocalizedValue(?string $locale = null): mixed
    {
        $locale = $locale ?: app()->getLocale();

        if (is_array($this->value)) {
            if (array_key_exists($locale, $this->value)) {
                return $this->value[$locale];
            }
            if (array_key_exists('ar', $this->value)) {
                return $this->value['ar'];
            }
            if (array_key_exists('en', $this->value)) {
                return $this->value['en'];
            }
        }

        return $this->value;
    }

    public static function getGroupValues(SettingGroup|string $group, ?string $locale = null): array
    {
        $groupValue = $group instanceof SettingGroup ? $group->value : $group;
        $settings = self::where('group', $groupValue)->get();

        $result = [];
        foreach ($settings as $setting) {
            $result[$setting->key] = $locale !== null ? $setting->getLocalizedValue($locale) : $setting->value;
        }

        return $result;
    }
}
