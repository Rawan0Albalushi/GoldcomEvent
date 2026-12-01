<?php

namespace Tests\Feature;

use App\Models\ActivityEvent;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_requires_an_administrator(): void
    {
        $this->getJson('/api/admin/stats')->assertUnauthorized();

        $admin = User::factory()->create([
            'email' => 'admin@goldcom.om',
            'password' => 'Goldcom#2026',
        ]);

        $this->postJson('/api/admin/login', [
            'email' => 'admin@goldcom.om',
            'password' => 'wrong-password',
        ])->assertUnprocessable()->assertJsonPath('errors.email.0', 'invalid_login');

        $this->postJson('/api/admin/login', [
            'email' => $admin->email,
            'password' => 'Goldcom#2026',
        ])->assertOk();

        ActivityEvent::factory()->create(['visitor_id' => 'visitor-1', 'type' => 'home']);
        ActivityEvent::factory()->create(['visitor_id' => 'visitor-1', 'type' => 'home']);
        ActivityEvent::factory()->create(['visitor_id' => 'visitor-2', 'type' => 'journey']);

        $this->getJson('/api/admin/stats')
            ->assertOk()
            ->assertJsonPath('visitors', 1)
            ->assertJsonPath('homeViews', 2)
            ->assertJsonPath('journeyUses', 1);

        $this->get('/api/admin/participants/export')
            ->assertOk()
            ->assertHeader('content-disposition', 'attachment; filename="goldcom-participants.xls"');
    }
}
