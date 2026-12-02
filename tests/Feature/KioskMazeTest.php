<?php

namespace Tests\Feature;

use App\Models\MazeAttempt;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class KioskMazeTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_phone_number_can_play_the_maze_only_once(): void
    {
        $first = $this->postJson('/api/maze/start', [
            'name' => 'سارة',
            'phone' => '9123 4567',
            'marketing' => true,
        ]);

        $first->assertCreated();
        $first->assertJsonPath('attempt.cols', 12);

        $this->assertDatabaseHas('maze_attempts', [
            'phone_normalized' => '91234567',
            'marketing_opt_in' => true,
        ]);

        $second = $this->postJson('/api/maze/start', [
            'name' => 'سارة',
            'phone' => '+968 9123 4567',
            'marketing' => false,
        ]);

        $second->assertConflict();
        $second->assertJsonPath('code', 'already_played');
        $this->assertSame(1, MazeAttempt::query()->count());
    }

    public function test_winners_are_ranked_by_time_then_steps(): void
    {
        $faster = $this->postJson('/api/maze/start', [
            'name' => 'Ali',
            'phone' => '91111111',
            'marketing' => false,
        ])->assertCreated();

        $this->postJson('/api/maze/'.$faster->json('attempt.id').'/finish', [
            'steps' => 20,
            'won' => true,
        ])->assertOk()->assertJsonPath('attempt.rank', 1);

        $slower = $this->postJson('/api/maze/start', [
            'name' => 'Noor',
            'phone' => '92222222',
            'marketing' => false,
        ])->assertCreated();

        MazeAttempt::query()->whereKey($slower->json('attempt.id'))->update([
            'started_unix_ms' => (int) round(microtime(true) * 1000) - 4000,
        ]);

        $this->postJson('/api/maze/'.$slower->json('attempt.id').'/finish', [
            'steps' => 10,
            'won' => true,
        ])->assertOk()->assertJsonPath('attempt.rank', 2);

        $this->getJson('/api/maze/leaderboard')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Ali')
            ->assertJsonPath('data.1.name', 'Noor')
            ->assertJsonMissingPath('data.0.phone');
    }

    public function test_start_accepts_oman_numbers_and_rejects_others(): void
    {
        $accepted = ['9123 4568', '+968 71 234 567', '00968 24 123 456', '٩٨١٢٣٤٥٦'];

        foreach ($accepted as $phone) {
            $this->postJson('/api/maze/start', [
                'name' => 'سالم',
                'phone' => $phone,
                'marketing' => false,
            ])->assertCreated();
        }

        $rejected = ['966512345678', '971501234567', '12345678', '80012345', '73234567', '912345'];

        foreach ($rejected as $phone) {
            $this->postJson('/api/maze/start', [
                'name' => 'سالم',
                'phone' => $phone,
                'marketing' => false,
            ])->assertUnprocessable()
                ->assertJsonPath('errors.phone.0', 'phone_invalid');
        }
    }

    public function test_start_requires_a_name_and_a_usable_phone(): void
    {
        $this->postJson('/api/maze/start', [
            'name' => 'ا',
            'phone' => '123',
            'marketing' => false,
        ])->assertUnprocessable()
            ->assertJsonPath('errors.name.0', 'name_required')
            ->assertJsonPath('errors.phone.0', 'phone_invalid');
    }

    public function test_monthly_prices_use_the_goldcom_history_api(): void
    {
        Http::preventStrayRequests();
        Http::fake([
            'https://api.goldcom.om/api/prices/spot/all' => Http::response([
                'isSuccess' => true,
                'data' => [[
                    'metalTypeId' => 1,
                    'metalName' => 'Gold',
                    'metalCode' => 'AU',
                    'symbol' => 'Au',
                    'currency' => 5,
                    'timestamp' => '2026-12-01T18:00:00+04:00',
                    'source' => 'MetalPriceAPI-test',
                    'purities' => [[
                        'label' => '24K',
                        'fineness' => 0.9999,
                        'bidPricePerGram' => 44.5,
                        'askPricePerGram' => 45.2,
                    ]],
                ]],
            ]),
            'https://api.goldcom.om/api/prices/history*' => Http::response([
                'isSuccess' => true,
                'data' => [
                    'dataPoints' => [[
                        'timestamp' => '2026-11-15T00:00:00+04:00',
                        'bidPrice' => 46,
                        'askPrice' => 46.5,
                    ]],
                ],
            ]),
        ]);

        $this->getJson('/api/prices/monthly?from=2026-11')
            ->assertOk()
            ->assertJsonPath('currency', 'OMR')
            ->assertJsonPath('now.ask', 45.2)
            ->assertJsonPath('months.0.ask', 46.5);
    }
}
