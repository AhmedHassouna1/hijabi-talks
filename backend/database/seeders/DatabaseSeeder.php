<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{

    public function run(): void
    {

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

        $this->call(CmsSeeder::class);

        $this->call(EventsSeeder::class);

        $this->call(TicketTiersSeeder::class);
    }
}
