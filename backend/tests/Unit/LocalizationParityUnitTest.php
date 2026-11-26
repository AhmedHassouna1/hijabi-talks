<?php

namespace Tests\Unit;

use Tests\TestCase;

class LocalizationParityUnitTest extends TestCase
{
    public function test_arabic_and_english_locale_files_have_identical_key_structure(): void
    {
        $arPath = base_path('../frontend/src/locales/ar.json');
        $enPath = base_path('../frontend/src/locales/en.json');

        $this->assertFileExists($arPath);
        $this->assertFileExists($enPath);

        $ar = json_decode(file_get_contents($arPath), true);
        $en = json_decode(file_get_contents($enPath), true);

        $this->assertIsArray($ar);
        $this->assertIsArray($en);

        $arKeys = $this->flattenKeys($ar);
        $enKeys = $this->flattenKeys($en);

        $missingInEn = array_values(array_diff($arKeys, $enKeys));
        $missingInAr = array_values(array_diff($enKeys, $arKeys));

        $this->assertEmpty($missingInEn, 'Keys present in ar.json but missing in en.json: ' . implode(', ', $missingInEn));
        $this->assertEmpty($missingInAr, 'Keys present in en.json but missing in ar.json: ' . implode(', ', $missingInAr));
    }

    private function flattenKeys(array $array, string $prefix = ''): array
    {
        $keys = [];
        foreach ($array as $k => $v) {
            $fullKey = $prefix === '' ? (string) $k : "{$prefix}.{$k}";
            if (is_array($v)) {
                $keys = array_merge($keys, $this->flattenKeys($v, $fullKey));
            } else {
                $keys[] = $fullKey;
            }
        }

        return $keys;
    }
}
