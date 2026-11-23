<?php

namespace Database\Seeders;

use App\Enums\ContactMessageStatus;
use App\Enums\SettingGroup;
use App\Models\ContactMessage;
use App\Models\Partner;
use App\Models\SiteSetting;
use Illuminate\Database\Seeder;

class CmsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Site Settings
        $settings = [
            // Hero
            [
                'group' => SettingGroup::Hero->value,
                'key' => 'hero_badge',
                'type' => 'text',
                'value' => [
                    'ar' => '✨ المؤتمر السنوي الأكبر للفتيات المحجبات 2026',
                    'en' => '✨ The Premier Annual Hijabi Conference 2026',
                ],
            ],
            [
                'group' => SettingGroup::Hero->value,
                'key' => 'hero_title',
                'type' => 'text',
                'value' => [
                    'ar' => 'إلهام، تمكين، ومجتمع يصنع الفرق',
                    'en' => 'Inspiring, Empowering, and Building Community',
                ],
            ],
            [
                'group' => SettingGroup::Hero->value,
                'key' => 'hero_subtitle',
                'type' => 'textarea',
                'value' => [
                    'ar' => 'منصة رائدة تحتضن فعاليات تفاعلية، ورش عمل قيادية، وحوارات ملهمة لكل فتاة تبحث عن التأثير والتميز بهويتها وأصالتها.',
                    'en' => 'A leading platform hosting interactive events, leadership workshops, and inspiring talks for every woman striving for impact and distinction with her identity.',
                ],
            ],
            [
                'group' => SettingGroup::Hero->value,
                'key' => 'hero_cta_primary_text',
                'type' => 'text',
                'value' => [
                    'ar' => 'استكشف الفعاليات',
                    'en' => 'Explore Events',
                ],
            ],
            [
                'group' => SettingGroup::Hero->value,
                'key' => 'hero_cta_primary_url',
                'type' => 'text',
                'value' => [
                    'ar' => '/events',
                    'en' => '/events',
                ],
            ],
            [
                'group' => SettingGroup::Hero->value,
                'key' => 'hero_cta_secondary_text',
                'type' => 'text',
                'value' => [
                    'ar' => 'ساهم بالتبرع',
                    'en' => 'Support with Donation',
                ],
            ],
            [
                'group' => SettingGroup::Hero->value,
                'key' => 'hero_cta_secondary_url',
                'type' => 'text',
                'value' => [
                    'ar' => '/donate',
                    'en' => '/donate',
                ],
            ],
            [
                'group' => SettingGroup::Hero->value,
                'key' => 'hero_image_url',
                'type' => 'text',
                'value' => [
                    'ar' => '/assets/hero.png',
                    'en' => '/assets/hero.png',
                ],
            ],

            // Stats
            [
                'group' => SettingGroup::Stats->value,
                'key' => 'events_count',
                'type' => 'text',
                'value' => [
                    'ar' => '+35 فعالية ملهمة',
                    'en' => '+35 Inspiring Events',
                ],
            ],
            [
                'group' => SettingGroup::Stats->value,
                'key' => 'attendees_count',
                'type' => 'text',
                'value' => [
                    'ar' => '+12,000 حاضرة',
                    'en' => '+12,000 Attendees',
                ],
            ],
            [
                'group' => SettingGroup::Stats->value,
                'key' => 'satisfaction_rate',
                'type' => 'text',
                'value' => [
                    'ar' => '98% نسبة الرضا',
                    'en' => '98% Satisfaction Rate',
                ],
            ],
            [
                'group' => SettingGroup::Stats->value,
                'key' => 'volunteers_count',
                'type' => 'text',
                'value' => [
                    'ar' => '+250 متطوعة وقائدة',
                    'en' => '+250 Volunteers & Leaders',
                ],
            ],

            // About
            [
                'group' => SettingGroup::About->value,
                'key' => 'tagline',
                'type' => 'text',
                'value' => [
                    'ar' => 'صوت الفتاة المسلمة ومساحتها نحو الريادة والإبداع',
                    'en' => 'The Voice and Space for Muslim Women Towards Leadership & Creativity',
                ],
            ],
            [
                'group' => SettingGroup::About->value,
                'key' => 'summary',
                'type' => 'textarea',
                'value' => [
                    'ar' => 'انطلقت مبادرة Hijabi Talks لتكون المساحة الآمنة والملهمة التي تجمع الفتيات الرائدات لمشاركة تجاربهن، بناء شبكات علاقات متينة، وتنمية مهاراتهن في مجالات القيادة، التقنية، الفن، وريادة الأعمال.',
                    'en' => 'Hijabi Talks launched to be the safe, inspiring space bringing together pioneering women to share journeys, forge lasting networks, and develop skills across leadership, technology, art, and entrepreneurship.',
                ],
            ],
            [
                'group' => SettingGroup::About->value,
                'key' => 'story_short',
                'type' => 'textarea',
                'value' => [
                    'ar' => 'بدأنا كحلقات نقاشية شبابية ملهمة، ونمت المبادرة لتصبح ملتقى إقليمياً ودولياً يجمع آلاف الحاضرات سنوياً من مختلف التخصصات والخلفيات لصناعة أثر ملموس.',
                    'en' => 'We began as youthful discussion circles, growing into an impactful forum gathering thousands of attendees annually from diverse backgrounds to drive lasting impact.',
                ],
            ],
            [
                'group' => SettingGroup::About->value,
                'key' => 'vision',
                'type' => 'textarea',
                'value' => [
                    'ar' => 'أن نكون المنصة العالمية الأولى في تمكين المرأة المسلمة وتأهيلها لتكون رائدة فاعلة ومؤثرة في مجتمعها مع الحفاظ على هويتها وقيمها الأصيلة.',
                    'en' => 'To be the premier global platform empowering Muslim women to lead, inspire, and shape their societies while staying grounded in their identity and values.',
                ],
            ],
            [
                'group' => SettingGroup::About->value,
                'key' => 'mission',
                'type' => 'textarea',
                'value' => [
                    'ar' => 'تنظيم فعاليات ومؤتمرات وورش عمل بمعايير احترافية تعزز الثقة بالنفس، تصقل المهارات القيادية، وتتيح فرصاً حقيقية للتواصل والنمو الشخصي والمهني.',
                    'en' => 'Delivering world-class events, conferences, and workshops that build self-confidence, sharpen leadership, and provide meaningful opportunities for connection and growth.',
                ],
            ],
            [
                'group' => SettingGroup::About->value,
                'key' => 'values',
                'type' => 'text',
                'value' => [
                    'ar' => 'الأصالة • التمكين • الأثر • الأخوة • التميز والإتقان',
                    'en' => 'Authenticity • Empowerment • Impact • Sisterhood • Excellence',
                ],
            ],

            // Contact
            [
                'group' => SettingGroup::Contact->value,
                'key' => 'email',
                'type' => 'text',
                'value' => [
                    'ar' => 'contact@hijabitalks.com',
                    'en' => 'contact@hijabitalks.com',
                ],
            ],
            [
                'group' => SettingGroup::Contact->value,
                'key' => 'phone',
                'type' => 'text',
                'value' => [
                    'ar' => '+966 50 123 4567',
                    'en' => '+966 50 123 4567',
                ],
            ],
            [
                'group' => SettingGroup::Contact->value,
                'key' => 'location',
                'type' => 'text',
                'value' => [
                    'ar' => 'الرياض، المملكة العربية السعودية',
                    'en' => 'Riyadh, Kingdom of Saudi Arabia',
                ],
            ],
            [
                'group' => SettingGroup::Contact->value,
                'key' => 'working_hours',
                'type' => 'text',
                'value' => [
                    'ar' => 'الأحد - الخميس: 9:00 ص - 5:00 م',
                    'en' => 'Sun - Thu: 9:00 AM - 5:00 PM',
                ],
            ],

            // Social Links
            [
                'group' => SettingGroup::Social->value,
                'key' => 'instagram',
                'type' => 'text',
                'value' => [
                    'ar' => 'https://instagram.com/hijabitalks',
                    'en' => 'https://instagram.com/hijabitalks',
                ],
            ],
            [
                'group' => SettingGroup::Social->value,
                'key' => 'twitter',
                'type' => 'text',
                'value' => [
                    'ar' => 'https://x.com/hijabitalks',
                    'en' => 'https://x.com/hijabitalks',
                ],
            ],
            [
                'group' => SettingGroup::Social->value,
                'key' => 'linkedin',
                'type' => 'text',
                'value' => [
                    'ar' => 'https://linkedin.com/company/hijabitalks',
                    'en' => 'https://linkedin.com/company/hijabitalks',
                ],
            ],
            [
                'group' => SettingGroup::Social->value,
                'key' => 'youtube',
                'type' => 'text',
                'value' => [
                    'ar' => 'https://youtube.com/@hijabitalks',
                    'en' => 'https://youtube.com/@hijabitalks',
                ],
            ],
        ];

        foreach ($settings as $item) {
            SiteSetting::updateOrCreate(
                ['key' => $item['key']],
                $item
            );
        }

        // 2. Partners
        $partners = [
            [
                'name_ar' => 'مؤسسة التمكين النسائي',
                'name_en' => "Women's Empowerment Foundation",
                'logo_url' => 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=200&h=80&fit=crop',
                'website_url' => 'https://example.com/partner-1',
                'display_order' => 1,
                'is_active' => true,
            ],
            [
                'name_ar' => 'أكاديمية الريادة والإبداع',
                'name_en' => 'Leadership & Innovation Academy',
                'logo_url' => 'https://images.unsplash.com/photo-1516876437184-593fda40c7ce?w=200&h=80&fit=crop',
                'website_url' => 'https://example.com/partner-2',
                'display_order' => 2,
                'is_active' => true,
            ],
            [
                'name_ar' => 'ملتقى القيادات الشابة',
                'name_en' => 'Youth Leaders Forum',
                'logo_url' => 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=200&h=80&fit=crop',
                'website_url' => 'https://example.com/partner-3',
                'display_order' => 3,
                'is_active' => true,
            ],
            [
                'name_ar' => 'مركز الأثر الاجتماعي',
                'name_en' => 'Social Impact Center',
                'logo_url' => 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=200&h=80&fit=crop',
                'website_url' => 'https://example.com/partner-4',
                'display_order' => 4,
                'is_active' => true,
            ],
        ];

        foreach ($partners as $partner) {
            Partner::updateOrCreate(
                ['name_en' => $partner['name_en']],
                $partner
            );
        }

        // 3. Sample Contact Messages
        $messages = [
            [
                'name' => 'سارة المنصور',
                'email' => 'sara@example.com',
                'phone' => '+966501112233',
                'subject' => 'استفسار عن رعاية الفعالية القادمة',
                'message' => 'السلام عليكم ورحمة الله، نود الاستفسار عن باقات الرعاية المتاحة للمؤتمر السنوي 2026 وإمكانية عقد اجتماع تنسيقي.',
                'status' => ContactMessageStatus::Unread,
                'ip_address' => '127.0.0.1',
            ],
            [
                'name' => 'Layla Roberts',
                'email' => 'layla@example.com',
                'phone' => '+15552345678',
                'subject' => 'Speaker Opportunity Inquiry',
                'message' => 'Hello team, I would love to contribute as a keynote speaker on leadership and technology in your upcoming edition.',
                'status' => ContactMessageStatus::Read,
                'ip_address' => '127.0.0.1',
                'admin_notes' => 'Reviewed profile, awaiting conference agenda finalization.',
            ],
        ];

        foreach ($messages as $msg) {
            ContactMessage::updateOrCreate(
                ['email' => $msg['email'], 'subject' => $msg['subject']],
                $msg
            );
        }
    }
}
