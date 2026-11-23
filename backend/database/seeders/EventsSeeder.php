<?php

namespace Database\Seeders;

use App\Enums\EventCategory;
use App\Enums\EventStatus;
use App\Models\Event;
use App\Models\User;
use Illuminate\Database\Seeder;

class EventsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::where('email', 'admin@hijabitalks.com')->first();
        $adminId = $admin?->id;

        // 1. Featured Annual Conference 2026
        $event1 = Event::updateOrCreate(
            ['slug' => 'hijabi-talks-annual-conference-2026'],
            [
                'title_ar' => 'المؤتمر السنوي الأكبر للفتيات المحجبات 2026',
                'title_en' => 'The Premier Annual Hijabi Talks Conference 2026',
                'summary_ar' => 'ثلاثة أيام من الحوارات الملهمة، ورش العمل القيادية، وجلسات التواصل مع نخبة من الرائدات المسلمات في مختلف المجالات.',
                'summary_en' => 'Three days of inspiring talks, leadership workshops, and networking sessions with distinguished Muslim women leaders.',
                'description_ar' => 'ملتقى استثنائي يجمع أكثر من 3,000 فتاة ورائدة من مختلف أنحاء العالم العربي والإسلامي. يركز المؤتمر على تعزيز الثقة بالنفس، تمكين المرأة في مجالات القيادة وريادة الأعمال، وبناء شبكة علاقات مهنية وأخوية مستدامة تدعم طموحات الجيل الصاعد.',
                'description_en' => 'An exceptional summit gathering over 3,000 women and leaders from across the region. Focusing on self-confidence, leadership, entrepreneurship, and building sustainable professional sisterhood networks.',
                'category' => EventCategory::Conference,
                'cover_image' => 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&h=600&fit=crop',
                'location_name_ar' => 'مركز الملك فهد الثقافي',
                'location_name_en' => 'King Fahad Cultural Center',
                'address_ar' => 'الرياض، حي الرفيعة',
                'address_en' => 'Riyadh, Al-Rafia District',
                'google_maps_url' => 'https://maps.google.com',
                'start_date' => now()->addDays(20)->setHour(9)->setMinute(0),
                'end_date' => now()->addDays(22)->setHour(18)->setMinute(0),
                'capacity' => 3000,
                'is_featured' => true,
                'status' => EventStatus::Published,
                'created_by' => $adminId,
            ]
        );

        // Schedules for Event 1
        $event1->schedules()->delete();
        $schedules1 = [
            [
                'day_number' => 1,
                'start_time' => '09:00',
                'end_time' => '10:30',
                'title_ar' => 'الجلسة الافتتاحية: صوت المرأة نحو الريادة',
                'title_en' => 'Opening Keynote: Women’s Voice Towards Leadership',
                'speaker_name_ar' => 'د. منى العبدالله',
                'speaker_name_en' => 'Dr. Mona Al-Abdullah',
                'description_ar' => 'مقدمة ملهمة حول أهمية الأصالة والتمسك بالهوية لصناعة التميز في عالم اليوم.',
                'description_en' => 'An inspiring introduction on the power of authenticity and identity in making a mark in today’s world.',
                'order' => 1,
            ],
            [
                'day_number' => 1,
                'start_time' => '11:00',
                'end_time' => '12:30',
                'title_ar' => 'حلقة نقاش: التوازن بين الطموح المهني والقيم',
                'title_en' => 'Panel: Balancing Career Ambitions with Values',
                'speaker_name_ar' => 'أ. ريم الدوسري & م. سارة العتيبي',
                'speaker_name_en' => 'Reem Al-Dossary & Eng. Sarah Al-Otaibi',
                'description_ar' => 'حوار تفاعلي حول التحديات والفرص أمام الفتاة الطموحة.',
                'description_en' => 'Interactive dialogue on challenges and breakthroughs for ambitious women.',
                'order' => 2,
            ],
            [
                'day_number' => 2,
                'start_time' => '10:00',
                'end_time' => '12:00',
                'title_ar' => 'ورشة عمل: القيادة التنفيذية وإدارة المشاريع الناشئة',
                'title_en' => 'Workshop: Executive Leadership & Startup Management',
                'speaker_name_ar' => 'أ. ليلى الشمري',
                'speaker_name_en' => 'Layla Al-Shammari',
                'description_ar' => 'أدوات عملية لبناء وتوسيع المشاريع الريادية باحترافية.',
                'description_en' => 'Practical tools for launching and scaling entrepreneurial ventures.',
                'order' => 3,
            ],
            [
                'day_number' => 3,
                'start_time' => '16:00',
                'end_time' => '18:00',
                'title_ar' => 'الحفل الختامي وتكريم الرائدات والمشاركات',
                'title_en' => 'Closing Ceremony & Honoring Pioneers',
                'speaker_name_ar' => 'فريق إدارة Hijabi Talks',
                'speaker_name_en' => 'Hijabi Talks Leadership Team',
                'description_ar' => 'إعلان التوصيات والجوائز السنوية وتوزيع شهادات الحضور.',
                'description_en' => 'Announcing resolutions, annual awards, and certificates of attendance.',
                'order' => 4,
            ],
        ];

        foreach ($schedules1 as $sch) {
            $event1->schedules()->create($sch);
        }

        // Media for Event 1
        $event1->media()->delete();
        $event1->media()->createMany([
            [
                'media_type' => 'image',
                'file_url' => 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&h=500&fit=crop',
                'caption_ar' => 'قاعة المؤتمرات الكبرى',
                'caption_en' => 'Main Conference Hall',
                'display_order' => 1,
            ],
            [
                'media_type' => 'image',
                'file_url' => 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&h=500&fit=crop',
                'caption_ar' => 'ورش العمل القيادية التفاعلية',
                'caption_en' => 'Interactive Leadership Workshops',
                'display_order' => 2,
            ],
        ]);

        // 2. Upcoming Workshop
        Event::updateOrCreate(
            ['slug' => 'women-leadership-impact-workshop'],
            [
                'title_ar' => 'ورشة عمل: القيادة الشخصية وصناعة الأثر الإيجابي',
                'title_en' => 'Workshop: Personal Leadership & Driving Positive Impact',
                'summary_ar' => 'برنامج تدريبي تطبيقي يركز على استراتيجيات التخطيط المهني والقيادة التنفيذية الفعالة.',
                'summary_en' => 'Hands-on training program focusing on career planning strategies and effective executive leadership.',
                'description_ar' => 'ورشة عمل مكثفة مصممة خصيصاً للفتيات الراغبات في تطوير مهارات الإلقاء، التفاوض، وإدارة فرق العمل بكفاءة عالية وفق أعلى المعايير المهنية.',
                'description_en' => 'An intensive workshop designed for women aiming to elevate public speaking, negotiation, and high-efficiency team management skills.',
                'category' => EventCategory::Workshop,
                'cover_image' => 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&h=600&fit=crop',
                'location_name_ar' => 'مساحة الإبداع والريادة',
                'location_name_en' => 'Creativity & Innovation Hub',
                'address_ar' => 'جدة، طريق الملك عبد العزيز',
                'address_en' => 'Jeddah, King Abdulaziz Road',
                'google_maps_url' => 'https://maps.google.com',
                'start_date' => now()->addDays(35)->setHour(16)->setMinute(0),
                'end_date' => now()->addDays(35)->setHour(20)->setMinute(0),
                'capacity' => 80,
                'is_featured' => false,
                'status' => EventStatus::Published,
                'created_by' => $adminId,
            ]
        );

        // 3. Draft Seminar
        Event::updateOrCreate(
            ['slug' => 'tech-innovation-seminar-2026'],
            [
                'title_ar' => 'ندوة: المرأة والابتكار في العصر الرقمي والذكاء الاصطناعي',
                'title_en' => 'Seminar: Women & Innovation in the Digital & AI Era',
                'summary_ar' => 'حوار موسع حول دور الكفاءات النسائية في قطاع التكنولوجيا والذكاء الاصطناعي.',
                'summary_en' => 'Broad discussion on the pivotal role of women leaders in technology and artificial intelligence.',
                'description_ar' => 'مسودة ندوة قادمة تحت التحضير تهدف إلى تسليط الضوء على أبرز المبتكرات والمطورات المسلمات واستعراض مشاريعهن الواعدة.',
                'description_en' => 'An upcoming draft seminar under preparation aiming to spotlight prominent female Muslim innovators and developers.',
                'category' => EventCategory::Seminar,
                'cover_image' => 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1200&h=600&fit=crop',
                'location_name_ar' => 'المركز الرقمي للابتكار',
                'location_name_en' => 'Digital Innovation Center',
                'address_ar' => 'الرياض، وادي التقنية',
                'address_en' => 'Riyadh, Tech Valley',
                'google_maps_url' => 'https://maps.google.com',
                'start_date' => now()->addDays(50)->setHour(18)->setMinute(0),
                'end_date' => now()->addDays(50)->setHour(21)->setMinute(0),
                'capacity' => 250,
                'is_featured' => false,
                'status' => EventStatus::Draft,
                'created_by' => $adminId,
            ]
        );

        // 4. Archived Completed Event
        $archived = Event::updateOrCreate(
            ['slug' => 'annual-hijabi-meetup-2025'],
            [
                'title_ar' => 'ملتقى حجابي توكس السنوي 2025 (أرشيف)',
                'title_en' => 'Annual Hijabi Talks Gathering 2025 (Archive)',
                'summary_ar' => 'ملتقى العام الماضي الذي شهد حضور أكثر من 1,500 فتاة ونخبة من الشخصيات المؤثرة.',
                'summary_en' => 'Last year’s summit attended by over 1,500 women and prominent inspirational keynote speakers.',
                'description_ar' => 'توثيق أرشيفي كامل لفعاليات ملتقى 2025، يضم جلسات الحوار، معرض الأسر المنتجة، والتوصيات التي تم تطبيقها خلال العام.',
                'description_en' => 'Full archival record of the 2025 summit, featuring dialogue panels, creative showcases, and community recommendations implemented throughout the year.',
                'category' => EventCategory::Meetup,
                'cover_image' => 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=1200&h=600&fit=crop',
                'location_name_ar' => 'قاعة المؤتمرات الدولية',
                'location_name_en' => 'International Convention Hall',
                'address_ar' => 'الدمام، الكورنيش',
                'address_en' => 'Dammam, Corniche District',
                'google_maps_url' => 'https://maps.google.com',
                'start_date' => now()->subMonths(6)->setHour(10)->setMinute(0),
                'end_date' => now()->subMonths(6)->setHour(18)->setMinute(0),
                'capacity' => 1500,
                'is_featured' => false,
                'status' => EventStatus::Completed,
                'created_by' => $adminId,
            ]
        );

        $archived->media()->delete();
        $archived->media()->createMany([
            [
                'media_type' => 'image',
                'file_url' => 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=800&h=500&fit=crop',
                'caption_ar' => 'حفل افتتاح ملتقى 2025',
                'caption_en' => '2025 Opening Ceremony',
                'display_order' => 1,
            ],
            [
                'media_type' => 'image',
                'file_url' => 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&h=500&fit=crop',
                'caption_ar' => 'معرض رائدات الأعمال المصاحب',
                'caption_en' => 'Entrepreneurs Exhibition',
                'display_order' => 2,
            ],
        ]);
    }
}
