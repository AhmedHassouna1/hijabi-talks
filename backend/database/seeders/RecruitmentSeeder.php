<?php

namespace Database\Seeders;

use App\Enums\ApplicationStatus;
use App\Models\RecruitmentApplication;
use App\Models\RecruitmentForm;
use Illuminate\Database\Seeder;

class RecruitmentSeeder extends Seeder
{
    public function run(): void
    {
        $form = RecruitmentForm::updateOrCreate(
            ['id' => 1],
            [
                'title_ar' => 'انضمي إلى فريق عمل Hijabi Talks',
                'title_en' => 'Join the Hijabi Talks Team',
                'description_ar' => 'نبحث عن شابات مبدعات للمساهمة في تنظيم الفعاليات، صناعة المحتوى، والتنسيق الميداني.',
                'description_en' => 'We are looking for passionate women to join our event operations, media, and coordination teams.',
                'closed_message_ar' => 'باب التقديم مغلق حالياً. نرجو متابعتنا للإعلان عن الدفعة القادمة!',
                'closed_message_en' => 'Applications are currently closed. Follow us for our next recruitment cycle!',
                'is_open' => true,
                'fields' => [
                    [
                        'id' => 'fld_interest',
                        'key' => 'preferred_track',
                        'type' => 'select',
                        'label_ar' => 'المجال المفضل للانضمام',
                        'label_en' => 'Preferred Team Track',
                        'placeholder_ar' => 'اختاري المجال',
                        'placeholder_en' => 'Select a track',
                        'required' => true,
                        'options' => [
                            ['value' => 'operations', 'label_ar' => 'التنظيم والعمليات الميدانية', 'label_en' => 'Event Operations'],
                            ['value' => 'media', 'label_ar' => 'الإعلام والتوثيق', 'label_en' => 'Media & Content'],
                            ['value' => 'reception', 'label_ar' => 'الاستقبال وإدارة البوابات', 'label_en' => 'Reception & Guest Care'],
                            ['value' => 'marketing', 'label_ar' => 'التسويق والشراكات', 'label_en' => 'Marketing & Partnerships'],
                        ],
                        'order' => 1,
                    ],
                    [
                        'id' => 'fld_experience',
                        'key' => 'experience_summary',
                        'type' => 'textarea',
                        'label_ar' => 'نبذة عن خبراتك السابقة أو التطوعية',
                        'label_en' => 'Brief Summary of Your Experience',
                        'placeholder_ar' => 'تحدثي عن مشاركاتك ومهاراتك...',
                        'placeholder_en' => 'Tell us about your background and skills...',
                        'required' => true,
                        'options' => [],
                        'order' => 2,
                    ],
                    [
                        'id' => 'fld_availability',
                        'key' => 'availability',
                        'type' => 'radio',
                        'label_ar' => 'مدى التفرغ الأسبوعي',
                        'label_en' => 'Weekly Availability',
                        'placeholder_ar' => '',
                        'placeholder_en' => '',
                        'required' => true,
                        'options' => [
                            ['value' => 'part_time', 'label_ar' => 'جزئي (4-8 ساعات أسبوعياً)', 'label_en' => 'Part-time (4-8 hrs/week)'],
                            ['value' => 'event_days', 'label_ar' => 'أيام الفعاليات فقط', 'label_en' => 'Event days only'],
                        ],
                        'order' => 3,
                    ],
                    [
                        'id' => 'fld_cv',
                        'key' => 'cv_file',
                        'type' => 'file',
                        'label_ar' => 'السيرة الذاتية أو ملف الأعمال (اختياري)',
                        'label_en' => 'CV or Portfolio (Optional)',
                        'placeholder_ar' => '',
                        'placeholder_en' => '',
                        'required' => false,
                        'options' => [],
                        'order' => 4,
                    ],
                ],
            ]
        );

        $samples = [
            [
                'application_number' => 'APP-2026-SEED01',
                'applicant_name' => 'مريم السالم',
                'applicant_email' => 'mariam.salem@example.com',
                'applicant_phone' => '+966502223344',
                'answers' => [
                    'preferred_track' => 'operations',
                    'experience_summary' => 'نظمت 4 مؤتمرات طلابية وأشرفت على فرق المتطوعات.',
                    'availability' => 'part_time',
                ],
                'status' => ApplicationStatus::ACCEPTED,
            ],
            [
                'application_number' => 'APP-2026-SEED02',
                'applicant_name' => 'Hanaa Zayed',
                'applicant_email' => 'hanaa.zayed@example.com',
                'applicant_phone' => '+966551119988',
                'answers' => [
                    'preferred_track' => 'media',
                    'experience_summary' => 'Content creator and photographer for community initiatives.',
                    'availability' => 'event_days',
                ],
                'status' => ApplicationStatus::PENDING,
            ],
        ];

        foreach ($samples as $sample) {
            RecruitmentApplication::updateOrCreate(
                ['application_number' => $sample['application_number']],
                array_merge($sample, ['recruitment_form_id' => $form->id])
            );
        }
    }
}
