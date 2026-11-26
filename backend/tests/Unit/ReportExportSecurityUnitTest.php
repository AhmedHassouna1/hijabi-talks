<?php

namespace Tests\Unit;

use App\Services\AnalyticsService;
use App\Services\ReportExportService;
use ReflectionMethod;
use Tests\TestCase;

class ReportExportSecurityUnitTest extends TestCase
{
    public function test_sanitize_csv_cell_neutralizes_formula_injection_prefixes(): void
    {
        $exportService = new ReportExportService(new AnalyticsService());
        $method = new ReflectionMethod(ReportExportService::class, 'sanitizeCsvCell');
        $method->setAccessible(true);

        $this->assertEquals("'=CMD()", $method->invoke($exportService, '=CMD()'));
        $this->assertEquals("'+1+1", $method->invoke($exportService, '+1+1'));
        $this->assertEquals("'-1+1", $method->invoke($exportService, '-1+1'));
        $this->assertEquals("'@SUM(A1)", $method->invoke($exportService, '@SUM(A1)'));
        $this->assertEquals("'\tTAB", $method->invoke($exportService, "\tTAB"));
        $this->assertEquals("Normal Name", $method->invoke($exportService, 'Normal Name'));
        $this->assertEquals("", $method->invoke($exportService, ''));
    }
}
