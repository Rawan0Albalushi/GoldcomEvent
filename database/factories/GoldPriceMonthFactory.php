<?php

namespace Database\Factories;

use App\Models\GoldPriceMonth;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<GoldPriceMonth>
 */
class GoldPriceMonthFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'year' => 2024,
            'month' => 1,
            'ask' => 20,
            'bid' => 19.8,
            'source' => 'Goldcom /prices/history',
            'manual' => false,
        ];
    }
}
