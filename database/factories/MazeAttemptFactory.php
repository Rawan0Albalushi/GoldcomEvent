<?php

namespace Database\Factories;

use App\Models\MazeAttempt;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<MazeAttempt>
 */
class MazeAttemptFactory extends Factory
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
        ];
    }
}
