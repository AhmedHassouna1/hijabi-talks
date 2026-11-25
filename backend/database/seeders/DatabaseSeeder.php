<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed default user accounts for all roles.
     */
    public function run(): void
    {
        // 1. Administrator Account
        User::updateOrCreate(
            ['email' => 'admin@hijabitalks.com'],
            [
                'name' => 'مدير النظام (Admin)',
                'password' => Hash::make('Admin@123456'),
                'role' => UserRole::Admin,
                'status' => UserStatus::Active,
                'phone' => '+966500000001',
                'email_verified_at' => now(),
            ]
        );

        // 2. Team Member Account
        User::updateOrCreate(
            ['email' => 'team@hijabitalks.com'],
            [
                'name' => 'عضو الفريق (Team Member)',
                'password' => Hash::make('Team@123456'),
                'role' => UserRole::TeamMember,
                'status' => UserStatus::Active,
                'phone' => '+966500000002',
                'email_verified_at' => now(),
            ]
        );

        // 3. Visitor / Buyer Account
        User::updateOrCreate(
            ['email' => 'visitor@hijabitalks.com'],
            [
                'name' => 'زائر تجريبي (Visitor)',
                'password' => Hash::make('Visitor@123456'),
                'role' => UserRole::Visitor,
                'status' => UserStatus::Active,
                'phone' => '+966500000003',
                'email_verified_at' => now(),
            ]
        );

        // 4. Seed CMS and Site Content
        $this->call(CmsSeeder::class);

        // 5. Seed Events, Schedules & Media
        $this->call(EventsSeeder::class);

        // 6. Seed Ticket Tiers & Sample Bookings
        $this->call(TicketTiersSeeder::class);
    }
}
