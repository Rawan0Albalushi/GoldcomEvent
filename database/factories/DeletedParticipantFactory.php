<?php

namespace Database\Factories;

use App\Models\DeletedParticipant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<DeletedParticipant>
 */
class DeletedParticipantFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $phone = fake()->unique()->numerify('9#######');

        return [
            'maze_attempt_id' => fake()->unique()->numberBetween(1, 1_000_000),
            'name' => fake()->name(),
            'phone' => $phone,
            'phone_normalized' => $phone,
            'marketing_opt_in' => false,
            'seed' => 1,
            'cols' => 12,
            'rows' => 12,
            'time_limit_seconds' => 180,
            'started_at' => now(),
            'started_unix_ms' => (int) round(microtime(true) * 1000),
            'finished_at' => now(),
            'steps' => 10,
            'time_ms' => 1500,
            'won' => true,
            'rank' => 1,
        ];
    }
}
