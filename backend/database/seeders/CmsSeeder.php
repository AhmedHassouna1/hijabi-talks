<?php

namespace Database\Seeders;

use App\Enums\ContactMessageStatus;
use App\Enums\SettingGroup;
use App\Models\ContactMessage;
use App\Models\HeroSlide;
use App\Models\Partner;
use App\Models\SiteSetting;
use Illuminate\Database\Seeder;

class CmsSeeder extends Seeder
{

    public function run(): void
    {

        $settings = [

            [
                'group' => SettingGroup::General->value,
                'key' => 'payment_provider',
                'type' => 'text',
                'value' => [
                    'ar' => 'zeffy',
                    'en' => 'zeffy',
                ],
            ],
            [
                'group' => SettingGroup::General->value,
                'key' => 'default_currency',
                'type' => 'text',
                'value' => [
                    'ar' => 'CAD',
                    'en' => 'CAD',
                ],
            ],
            [
                'group' => SettingGroup::General->value,
                'key' => 'zeffy_donation_form_url',
                'type' => 'text',
                'value' => [
                    'ar' => '',
                    'en' => '',
                ],
            ],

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
                    'ar' => '/assets/hero.jpg',
                    'en' => '/assets/hero.jpg',
                ],
            ],
            [
                'group' => SettingGroup::Hero->value,
                'key' => 'hero_show_featured_event',
                'type' => 'boolean',
                'value' => [
                    'ar' => true,
                    'en' => true,
                ],
            ],
            [
                'group' => SettingGroup::Hero->value,
                'key' => 'hero_featured_event_badge',
                'type' => 'text',
                'value' => [
                    'ar' => 'الحدث الأبرز القادم',
                    'en' => 'Featured Upcoming Event',
                ],
            ],
            [
                'group' => SettingGroup::Hero->value,
                'key' => 'hero_featured_event_year',
                'type' => 'text',
                'value' => [
                    'ar' => '2026',
                    'en' => '2026',
                ],
            ],
            [
                'group' => SettingGroup::Hero->value,
                'key' => 'hero_featured_event_title',
                'type' => 'text',
                'value' => [
                    'ar' => 'المؤتمر السنوي الأكبر للفتيات المحجبات 2026',
                    'en' => 'The Premier Annual Hijabi Conference 2026',
                ],
            ],
            [
                'group' => SettingGroup::Hero->value,
                'key' => 'hero_featured_event_desc',
                'type' => 'textarea',
                'value' => [
                    'ar' => 'أيام حافلة باللقاءات الملهمة، ورش العمل التخصصية، ومساحات التواصل القيادية.',
                    'en' => 'Days filled with inspiring talks, specialized workshops, and leadership networking spaces.',
                ],
            ],
            [
                'group' => SettingGroup::Hero->value,
                'key' => 'hero_featured_event_cta_text',
                'type' => 'text',
                'value' => [
                    'ar' => 'احجز تذكرتك الآن',
                    'en' => 'Book Your Ticket Now',
                ],
            ],
            [
                'group' => SettingGroup::Hero->value,
                'key' => 'hero_featured_event_cta_url',
                'type' => 'text',
                'value' => [
                    'ar' => '/events',
                    'en' => '/events',
                ],
            ],

            [
                'group' => SettingGroup::Stats->value,
                'key' => 'events_count',
                'type' => 'text',
                'value' => [
                    'ar' => '+35',
                    'en' => '+35',
                ],
            ],
            [
                'group' => SettingGroup::Stats->value,
                'key' => 'attendees_count',
                'type' => 'text',
                'value' => [
                    'ar' => '+12,000',
                    'en' => '+12,000',
                ],
            ],
            [
                'group' => SettingGroup::Stats->value,
                'key' => 'satisfaction_rate',
                'type' => 'text',
                'value' => [
                    'ar' => '98%',
                    'en' => '98%',
                ],
            ],
            [
                'group' => SettingGroup::Stats->value,
                'key' => 'volunteers_count',
                'type' => 'text',
                'value' => [
                    'ar' => '+250',
                    'en' => '+250',
                ],
            ],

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

        $heroSlides = [
            [
                'image_url' => '/images/hero/hijabi-hero-1.jpg',
                'caption_ar' => 'حوارات ملهمة ومنصات قيادية للمرأة المسلمة',
                'caption_en' => 'Inspiring talks and leadership stages for Muslim women',
                'display_order' => 1,
                'is_active' => true,
            ],
            [
                'image_url' => '/images/hero/hijabi-hero-2.jpg',
                'caption_ar' => 'ورش عمل تفاعلية ومساحات تعاون وإبداع نسائي',
                'caption_en' => 'Interactive workshops and collaborative creative spaces',
                'display_order' => 2,
                'is_active' => true,
            ],
            [
                'image_url' => '/images/hero/hijabi-hero-3.jpg',
                'caption_ar' => 'هوية أصيلة وحضور واثق يصنع الأثر في المجتمع',
                'caption_en' => 'Authentic identity and confident presence shaping community impact',
                'display_order' => 3,
                'is_active' => true,
            ],
        ];

        foreach ($heroSlides as $slide) {
            HeroSlide::updateOrCreate(
                ['image_url' => $slide['image_url']],
                $slide
            );
        }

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
