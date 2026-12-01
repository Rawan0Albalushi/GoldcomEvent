<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property string $source
 * @property string $currency
 * @property Carbon|null $quoted_at
 * @property array<string, mixed> $payload
 */
#[Fillable(['source', 'currency', 'quoted_at', 'payload'])]
class PriceQuote extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'quoted_at' => 'datetime',
            'payload' => 'array',
        ];
    }
}
