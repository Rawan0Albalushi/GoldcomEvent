<?php

namespace Tests\Feature;

use App\Models\ActivityEvent;
use App\Models\DeletedParticipant;
use App\Models\MazeAttempt;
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

    public function test_deleting_a_participant_keeps_their_record_and_frees_their_phone(): void
    {
        $attempt = MazeAttempt::factory()->create([
            'name' => 'سارة',
            'phone' => '91234567',
            'phone_normalized' => '91234567',
            'finished_at' => now(),
            'steps' => 12,
            'time_ms' => 1500,
            'won' => true,
        ]);

        $this->deleteJson('/api/admin/participants/'.$attempt->id)->assertUnauthorized();
        $this->getJson('/api/admin/participants/history')->assertUnauthorized();

        $admin = User::factory()->create([
            'email' => 'admin@goldcom.om',
            'password' => 'Goldcom#2026',
        ]);

        $this->postJson('/api/admin/login', [
            'email' => $admin->email,
            'password' => 'Goldcom#2026',
        ])->assertOk();

        $this->deleteJson('/api/admin/participants/'.$attempt->id)
            ->assertOk()
            ->assertJsonPath('ok', true);

        $this->assertDatabaseMissing('maze_attempts', ['id' => $attempt->id]);
        $this->assertDatabaseHas('deleted_participants', [
            'maze_attempt_id' => $attempt->id,
            'name' => 'سارة',
            'phone' => '91234567',
            'phone_normalized' => '91234567',
            'steps' => 12,
            'time_ms' => 1500,
            'won' => true,
            'rank' => 1,
            'deleted_by' => $admin->id,
        ]);

        $this->getJson('/api/admin/participants/history?q=سارة')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'سارة')
            ->assertJsonPath('data.0.phone', '91234567')
            ->assertJsonPath('data.0.steps', 12)
            ->assertJsonPath('data.0.timeMs', 1500)
            ->assertJsonPath('data.0.won', true)
            ->assertJsonPath('data.0.rank', 1)
            ->assertJsonPath('data.0.attemptId', $attempt->id)
            ->assertJsonPath('summary.current', 0)
            ->assertJsonPath('summary.winners', 0)
            ->assertJsonPath('summary.deleted', 1);

        $this->assertSame(1, DeletedParticipant::query()->count());

        $this->postJson('/api/maze/start', [
            'name' => 'سارة',
            'phone' => '91234567',
            'marketing' => false,
        ])->assertCreated();
    }
}
