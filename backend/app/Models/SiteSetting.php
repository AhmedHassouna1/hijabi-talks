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

    /**
     * Get the localized value of the setting.
     * If the value is an array with 'ar' and 'en' keys, returns the appropriate language.
     * Otherwise returns the raw value.
     */
    public function getLocalizedValue(?string $locale = null): mixed
    {
        $locale = $locale ?: app()->getLocale();

        if (is_array($this->value)) {
            if (isset($this->value[$locale])) {
                return $this->value[$locale];
            }
            if (isset($this->value['ar'])) {
                return $this->value['ar'];
            }
            if (isset($this->value['en'])) {
                return $this->value['en'];
            }
        }

        return $this->value;
    }

    /**
     * Helper to get all settings of a group as an associative array key => value.
     */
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
