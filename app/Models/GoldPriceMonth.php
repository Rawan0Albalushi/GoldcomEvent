<?php

namespace App\Models;

use Database\Factories\GoldPriceMonthFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property int $year
 * @property int $month
 * @property string $ask
 * @property string|null $bid
 * @property string $source
 * @property bool $manual
 */
#[Fillable(['year', 'month', 'ask', 'bid', 'source', 'manual'])]
class GoldPriceMonth extends Model
{
    /** @use HasFactory<GoldPriceMonthFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'manual' => 'boolean',
        ];
    }
}
