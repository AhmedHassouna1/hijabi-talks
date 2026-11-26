<?php

namespace Database\Seeders;

use App\Enums\DonationStatus;
use App\Models\Donation;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DonationSeeder extends Seeder
{
    public function run(): void
    {
        $samples = [
            [
                'donation_number' => 'DON-2026-SEED01',
                'donor_name' => 'سارة المنصور',
                'donor_email' => 'sara.mansour@example.com',
                'donor_phone' => '+966501112233',
                'is_anonymous' => false,
                'message' => 'دعمكم وتمكينكم للمرأة ملهم جداً، بالتوفيق دائماً.',
                'amount' => 250.00,
                'status' => DonationStatus::COMPLETED,
                'completed_at' => now()->subDays(5),
                'receipt_sent_at' => now()->subDays(5),
            ],
            [
                'donation_number' => 'DON-2026-SEED02',
                'donor_name' => 'Amina Khalil',
                'donor_email' => 'amina.khalil@example.com',
                'donor_phone' => null,
                'is_anonymous' => true,
                'message' => 'Happy to support upcoming community workshops.',
                'amount' => 100.00,
                'status' => DonationStatus::COMPLETED,
                'completed_at' => now()->subDays(2),
                'receipt_sent_at' => now()->subDays(2),
            ],
            [
                'donation_number' => 'DON-2026-SEED03',
                'donor_name' => 'ليلى العتيبي',
                'donor_email' => 'layla.otaibi@example.com',
                'donor_phone' => '+966559988776',
                'is_anonymous' => false,
                'message' => null,
                'amount' => 50.00,
                'status' => DonationStatus::COMPLETED,
                'completed_at' => now()->subHours(10),
                'receipt_sent_at' => now()->subHours(10),
            ],
            [
                'donation_number' => 'DON-2026-SEED04',
                'donor_name' => 'Nour Al-Hasan',
                'donor_email' => 'nour.hasan@example.com',
                'donor_phone' => null,
                'is_anonymous' => false,
                'message' => 'Keep going!',
                'amount' => 25.00,
                'status' => DonationStatus::PENDING,
                'completed_at' => null,
                'receipt_sent_at' => null,
            ],
        ];

        foreach ($samples as $sample) {
            Donation::updateOrCreate(
                ['donation_number' => $sample['donation_number']],
                array_merge($sample, [
                    'currency' => 'USD',
                    'payment_method' => 'stripe',
                    'stripe_session_id' => 'cs_seed_' . Str::lower(Str::random(16)),
                    'stripe_payment_intent_id' => 'pi_seed_' . Str::lower(Str::random(16)),
                ])
            );
        }
    }
}
