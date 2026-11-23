<?php

namespace App\Http\Controllers\Api\V1\System;

use App\Http\Controllers\Api\V1\BaseApiController;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UiConfigController extends BaseApiController
{
    /**
     * Get system UI configuration, brand identity, and role-based navigation menus.
     */
    public function config(Request $request): JsonResponse
    {
        $user = $request->user('sanctum') ?? $request->user();
        $role = $user ? $user->role->value : 'guest';

        // 1. Brand Identity Metadata
        $brand = [
            'name' => 'Hijabi Talks',
            'tagline_ar' => 'المنصة الرسمية لإدارة الفعاليات وحجز التذاكر',
            'tagline_en' => 'Official Events Management & E-Ticketing Platform',
            'logo' => '/logo.svg',
            'contact_email' => 'contact@hijabitalks.com',
            'social_links' => [
                'instagram' => 'https://instagram.com/hijabitalks',
                'twitter' => 'https://x.com/hijabitalks',
                'linkedin' => 'https://linkedin.com/company/hijabitalks',
            ],
            'copyright_ar' => 'جميع الحقوق محفوظة © Hijabi Talks',
            'copyright_en' => 'All rights reserved © Hijabi Talks',
        ];

        // 2. Public Navigation Links (Guest & General)
        $publicMenu = [
            ['key' => 'home', 'label_ar' => 'الرئيسية', 'label_en' => 'Home', 'path' => '/'],
            ['key' => 'events', 'label_ar' => 'الفعاليات', 'label_en' => 'Events', 'path' => '/events'],
            ['key' => 'about', 'label_ar' => 'من نحن', 'label_en' => 'About Us', 'path' => '/about'],
            ['key' => 'join', 'label_ar' => 'انضم للفريق', 'label_en' => 'Join Team', 'path' => '/join'],
            ['key' => 'donate', 'label_ar' => 'التبرع', 'label_en' => 'Donate', 'path' => '/donate'],
            ['key' => 'contact', 'label_ar' => 'تواصل معنا', 'label_en' => 'Contact', 'path' => '/contact'],
            ['key' => 'design_system', 'label_ar' => 'نظام التصميم', 'label_en' => 'Design System', 'path' => '/design-system'],
        ];

        // 3. Dynamic Dashboard Navigation by Role
        $dashboardMenu = match ($role) {
            'admin' => [
                [
                    'section_ar' => 'نظرة عامة',
                    'section_en' => 'Overview',
                    'items' => [
                        ['key' => 'dashboard', 'label_ar' => 'لوحة التحكم', 'label_en' => 'Dashboard', 'path' => '/dashboard', 'icon' => 'LayoutDashboard'],
                        ['key' => 'reports', 'label_ar' => 'التقارير والإحصائيات', 'label_en' => 'Reports & Analytics', 'path' => '/admin/reports', 'icon' => 'BarChart3'],
                    ],
                ],
                [
                    'section_ar' => 'الفعاليات والتذاكر',
                    'section_en' => 'Events & Ticketing',
                    'items' => [
                        ['key' => 'events_mgmt', 'label_ar' => 'إدارة الفعاليات', 'label_en' => 'Events Management', 'path' => '/admin/events', 'icon' => 'Calendar'],
                        ['key' => 'tickets_mgmt', 'label_ar' => 'التذاكر والمبيعات', 'label_en' => 'Tickets & Sales', 'path' => '/admin/tickets', 'icon' => 'Ticket'],
                        ['key' => 'donations', 'label_ar' => 'سجل التبرعات', 'label_en' => 'Donations', 'path' => '/admin/donations', 'icon' => 'HeartHandshake'],
                    ],
                ],
                [
                    'section_ar' => 'الفريق والتنظيم',
                    'section_en' => 'Team & Coordination',
                    'items' => [
                        ['key' => 'team_mgmt', 'label_ar' => 'إدارة فريق العمل', 'label_en' => 'Team Members', 'path' => '/admin/team', 'icon' => 'Users'],
                        ['key' => 'tasks_mgmt', 'label_ar' => 'إدارة المهام', 'label_en' => 'Task Management', 'path' => '/admin/tasks', 'icon' => 'CheckSquare'],
                        ['key' => 'recruitment', 'label_ar' => 'طلبات التوظيف والإنشاء', 'label_en' => 'Recruitment Forms', 'path' => '/admin/recruitment', 'icon' => 'UserPlus'],
                    ],
                ],
                [
                    'section_ar' => 'المحتوى والواجهة',
                    'section_en' => 'Content & CMS',
                    'items' => [
                        ['key' => 'cms_settings', 'label_ar' => 'إعدادات المحتوى والصفحات', 'label_en' => 'Site Content & CMS', 'path' => '/admin/cms/settings', 'icon' => 'FileText'],
                        ['key' => 'cms_partners', 'label_ar' => 'شركاء النجاح', 'label_en' => 'Partners', 'path' => '/admin/cms/partners', 'icon' => 'Handshake'],
                        ['key' => 'cms_messages', 'label_ar' => 'رسائل التواصل', 'label_en' => 'Contact Messages', 'path' => '/admin/cms/messages', 'icon' => 'Mail'],
                    ],
                ],
            ],
            'team_member' => [
                [
                    'section_ar' => 'مساحة الفريق',
                    'section_en' => 'Team Workspace',
                    'items' => [
                        ['key' => 'dashboard', 'label_ar' => 'لوحة المهام', 'label_en' => 'My Workspace', 'path' => '/dashboard', 'icon' => 'LayoutDashboard'],
                        ['key' => 'team_events', 'label_ar' => 'الفعاليات المكلف بها', 'label_en' => 'Assigned Events', 'path' => '/team/events', 'icon' => 'Calendar'],
                        ['key' => 'team_tasks', 'label_ar' => 'المهام والتنفيذ', 'label_en' => 'My Tasks', 'path' => '/team/tasks', 'icon' => 'CheckSquare'],
                        ['key' => 'qr_scanner', 'label_ar' => 'فحص تذاكر QR', 'label_en' => 'QR Check-in', 'path' => '/team/scanner', 'icon' => 'QrCode'],
                    ],
                ],
            ],
            'visitor' => [
                [
                    'section_ar' => 'حسابي',
                    'section_en' => 'My Account',
                    'items' => [
                        ['key' => 'dashboard', 'label_ar' => 'الملف الشخصي', 'label_en' => 'Account Overview', 'path' => '/dashboard', 'icon' => 'User'],
                        ['key' => 'my_tickets', 'label_ar' => 'تذاكري المحجوزة', 'label_en' => 'My Tickets', 'path' => '/my-tickets', 'icon' => 'Ticket'],
                        ['key' => 'saved_events', 'label_ar' => 'الفعاليات المفضلة', 'label_en' => 'Saved Events', 'path' => '/saved-events', 'icon' => 'Bookmark'],
                    ],
                ],
            ],
            default => [],
        };

        // 4. Feature Flags
        $featureFlags = [
            'ticketing_active' => true,
            'donations_enabled' => true,
            'recruitment_open' => true,
            'qr_checkin_enabled' => true,
        ];

        return $this->successResponse([
            'brand' => $brand,
            'public_menu' => $publicMenu,
            'dashboard_menu' => $dashboardMenu,
            'feature_flags' => $featureFlags,
            'user_role' => $role,
            'supported_locales' => ['ar', 'en'],
            'default_locale' => 'ar',
        ], 'UI configuration retrieved successfully');
    }
}
