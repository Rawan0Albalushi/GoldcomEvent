<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class KioskSeeder extends Seeder
{
    /**
     * Seed the exhibition administrator.
     */
    public function run(): void
    {
        User::query()->firstOrCreate(
            ['email' => env('GOLDCOM_ADMIN_EMAIL', 'admin@goldcom.om')],
            [
                'name' => 'Admin',
                'password' => env('GOLDCOM_ADMIN_PASSWORD', 'Goldcom#2026'),
                'email_verified_at' => now(),
            ],
        );
    }
}
