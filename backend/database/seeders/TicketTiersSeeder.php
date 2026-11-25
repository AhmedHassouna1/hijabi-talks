<?php

namespace Database\Seeders;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\BookingItem;
use App\Models\Event;
use App\Models\TicketTier;
use App\Models\User;
use Illuminate\Database\Seeder;

class TicketTiersSeeder extends Seeder
{
    /**
     * Run the ticket tiers & sample bookings database seeds.
     */
    public function run(): void
    {
        $events = Event::all();
        $visitor = User::where('email', 'visitor@hijabitalks.com')->first();

        foreach ($events as $event) {
            // Delete existing tiers for clean re-seeding
            $event->ticketTiers()->delete();

            // Tier 1: Standard
            $standard = TicketTier::create([
                'event_id' => $event->id,
                'name_ar' => 'التذكرة العامة (Standard Pass)',
                'name_en' => 'Standard Access Pass',
                'description_ar' => 'حضور كافة الجلسات العامة والوصول إلى المعرض المصاحب والحصول على حقيبة المؤتمر.',
                'description_en' => 'Access to all general sessions, exhibition area, and official conference welcome kit.',
                'price' => 150.00,
                'capacity' => min(500, (int) round($event->capacity * 0.7)),
                'max_per_order' => 5,
                'is_active' => true,
                'sort_order' => 1,
            ]);

            // Tier 2: VIP
            $vip = TicketTier::create([
                'event_id' => $event->id,
                'name_ar' => 'تذكرة كبار الشخصيات (VIP Pass)',
                'name_en' => 'VIP Experience Pass',
                'description_ar' => 'مقاعد أمامية محجوزة، دخول صالة كبار الشخصيات، لقاء خاص مع المتحدثات ووجبة غداء فاخرة.',
                'description_en' => 'Front row reserved seating, VIP lounge access, exclusive speaker meet-and-greet, and executive lunch.',
                'price' => 380.00,
                'capacity' => min(100, (int) round($event->capacity * 0.2)),
                'max_per_order' => 3,
                'is_active' => true,
                'sort_order' => 2,
            ]);

            // Tier 3: Student
            TicketTier::create([
                'event_id' => $event->id,
                'name_ar' => 'تذكرة الطالبات والباحثات (Student Pass)',
                'name_en' => 'Student & Academic Pass',
                'description_ar' => 'خصم خاص للطالبات والباحثات، يشمل حضور جميع الورش التعليمية وشهادة حضور معتمدة.',
                'description_en' => 'Special discounted pass for verified students, includes educational workshops and certificate of attendance.',
                'price' => 75.00,
                'capacity' => min(150, (int) round($event->capacity * 0.1)),
                'max_per_order' => 2,
                'is_active' => true,
                'sort_order' => 3,
            ]);

            // If event is the featured annual conference, seed a sample confirmed booking
            if ($event->slug === 'hijabi-talks-annual-conference-2026') {
                $booking = Booking::create([
                    'event_id' => $event->id,
                    'user_id' => $visitor?->id,
                    'customer_name' => 'سارة أحمد التميمي',
                    'customer_email' => 'sarah.altamimi@example.com',
                    'customer_phone' => '+966551234567',
                    'total_quantity' => 2,
                    'total_amount' => 530.00,
                    'currency' => 'USD',
                    'status' => BookingStatus::CONFIRMED,
                    'expires_at' => null,
                    'notes' => 'حجز تجريبي مؤكد للنظام',
                ]);

                BookingItem::create([
                    'booking_id' => $booking->id,
                    'ticket_tier_id' => $standard->id,
                    'quantity' => 1,
                    'unit_price' => 150.00,
                    'subtotal' => 150.00,
                    'attendee_details' => [
                        ['name' => 'سارة أحمد التميمي', 'email' => 'sarah.altamimi@example.com'],
                    ],
                ]);

                BookingItem::create([
                    'booking_id' => $booking->id,
                    'ticket_tier_id' => $vip->id,
                    'quantity' => 1,
                    'unit_price' => 380.00,
                    'subtotal' => 380.00,
                    'attendee_details' => [
                        ['name' => 'نورة العتيبي', 'email' => 'noura.otb@example.com'],
                    ],
                ]);
            }
        }
    }
}
